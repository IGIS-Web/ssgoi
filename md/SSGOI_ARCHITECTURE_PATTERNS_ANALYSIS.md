# SSGOI 아키텍처 패턴 분석

## 개요

SSGOI 라이브러리는 여러 디자인 패턴과 아키텍처 원칙을 효과적으로 조합하여 프레임워크 독립적이고 확장 가능한 페이지 전환 시스템을 구현했습니다. 이 문서는 사용된 각 패턴의 구현 방식, 사용 이유, 그리고 적용하지 않았을 때의 문제점을 분석합니다.

---

## 1. Strategy Pattern (전략 패턴)

### 🎯 개념적 이해

**Strategy Pattern은 구체적인 구현 형태가 아닌 개념적 설계 패턴입니다.** 핵심은 "런타임에 알고리즘을 선택하고 교체할 수 있게 하는 것"이지, 반드시 `runIn`/`runOut` 형태일 필요는 없습니다.

#### 다양한 Strategy Pattern 구현 예시

```typescript
// 🎯 SSGOI 방식: 상황별 로직 처리
interface TransitionStrategy {
    runIn: (configs) => AnimationSetup;
    runOut: (configs) => AnimationSetup;
}

// 🎯 일반적인 Strategy 패턴: 단일 알고리즘 교체
interface SortStrategy {
    sort: (data: number[]) => number[];
}

class QuickSort implements SortStrategy {
    sort(data: number[]) {
        /* 퀵소트 구현 */
    }
}

class MergeSort implements SortStrategy {
    sort(data: number[]) {
        /* 머지소트 구현 */
    }
}

// 🎯 결제 시스템: 결제 방식 전략
interface PaymentStrategy {
    pay: (amount: number) => Promise<PaymentResult>;
}

class CreditCardPayment implements PaymentStrategy {
    pay(amount) {
        /* 신용카드 결제 */
    }
}

class PayPalPayment implements PaymentStrategy {
    pay(amount) {
        /* 페이팔 결제 */
    }
}

// 🎯 압축 알고리즘: 압축 방식 전략
interface CompressionStrategy {
    compress: (data: Buffer) => Buffer;
    decompress: (data: Buffer) => Buffer;
}
```

### 🎯 SSGOI에서의 Strategy Pattern 구현

```typescript
// packages/core/src/lib/transition-strategy.ts
export interface TransitionStrategy<TAnimationValue = number> {
    runIn: (configs: TransitionConfigs<TAnimationValue>) => Promise<AnimationSetup<TAnimationValue>>;
    runOut: (configs: TransitionConfigs<TAnimationValue>) => Promise<AnimationSetup<TAnimationValue>>;
}

// packages/core/src/lib/create-transition-callback.ts
const strategy = options?.strategy?.(context) || createDefaultStrategy<TAnimationValue>(context);
```

**SSGOI가 특별한 이유**: 일반적인 Strategy는 단일 알고리즘 교체지만, SSGOI는 **상황별 다중 로직 처리**를 한 인터페이스에 담았습니다.

### ✅ 사용했을 때의 장점

1. **애니메이션 로직 교체 가능성**
    - 4가지 시나리오별 전환 로직을 독립적으로 구현
    - 기본 전략 외에 커스텀 전략 주입 가능
    - 복잡한 상태 전환 로직을 캡슐화

2. **상태 중단 시 자연스러운 처리**

    ```typescript
    // IN 애니메이션 중 OUT 트리거 시
    if (currentAnimation && currentAnimation.direction === "in") {
        const currentState = currentAnimation.animator.getCurrentState();
        currentAnimation.animator.stop();
        // 현재 상태에서 역방향으로 자연스럽게 전환
    }
    ```

3. **확장성과 테스트 용이성**
    - 새로운 전략을 쉽게 추가 가능
    - 전략별로 독립적인 단위 테스트 가능

Strategy Pattern의 핵심은 **`runIn`과 `runOut` 내부에서 현재 상태를 감지해 4가지 시나리오를 각각 다르게 처리**하는 것입니다:

#### 🔄 4가지 시나리오와 Strategy의 역할

```typescript
// createDefaultStrategy 내부 - runIn 함수
runIn: async (configs) => {
  const { currentAnimation } = context;

  // 🎯 Scenario 1: 애니메이션 없음 + IN 트리거
  if (!currentAnimation) {
    const config = await configs.in;
    return {
      config,
      state: { position: 0, velocity: 0 },
      from: 0, to: 1,
      direction: "forward"  // 0 → 1 정방향
    };
  }

  // 🎯 Scenario 4: OUT 애니메이션 실행 중 + IN 트리거
  if (currentAnimation.direction === "out") {
    const currentState = currentAnimation.animator.getCurrentState();
    currentAnimation.animator.stop();

    // 핵심: OUT 설정을 사용하되 역방향으로!
    const outConfig = await configs.out;
    return {
      config: outConfig,
      state: currentState, // 중단된 지점에서 시작
      from: 1, to: 0,
      direction: "backward" // 실제로는 0 → 1로 실행됨 (역방향)
    };
  }
},

// createDefaultStrategy 내부 - runOut 함수
runOut: async (configs) => {
  const { currentAnimation } = context;

  // 🎯 Scenario 2: 애니메이션 없음 + OUT 트리거
  if (!currentAnimation) {
    const config = await configs.out;
    return {
      config,
      state: { position: 1, velocity: 0 },
      from: 1, to: 0,
      direction: "forward"  // 1 → 0 정방향
    };
  }

  // 🎯 Scenario 3: IN 애니메이션 실행 중 + OUT 트리거
  if (currentAnimation.direction === "in") {
    const currentState = currentAnimation.animator.getCurrentState();
    currentAnimation.animator.stop();

    // 핵심: IN 설정을 사용하되 역방향으로!
    const inConfig = await configs.in;
    return {
      config: inConfig,
      state: currentState, // 중단된 지점에서 시작
      from: 0, to: 1,
      direction: "backward" // 실제로는 1 → 0으로 실행됨 (역방향)
    };
  }
}
```

#### 💡 Strategy Pattern이 해결하는 핵심 문제

1. **상태별 다른 로직 처리**
    - 각 시나리오마다 완전히 다른 애니메이션 설정 필요
    - `runIn`과 `runOut`이 현재 상태를 감지해 적절한 전략 선택

2. **자연스러운 애니메이션 중단**
    - Scenario 3, 4에서 **기존 애니메이션 설정을 재활용하되 방향만 뒤집음**
    - 갑작스러운 점프 없이 부드러운 전환

3. **알고리즘 캡슐화**
    - 복잡한 상태 감지와 전환 로직을 Strategy 내부에 캡슐화
    - 외부에서는 단순히 `runIn`/`runOut` 호출만 하면 됨

### ❌ 사용하지 않았을 때의 문제점

Strategy Pattern 없이 직접 처리한다면:

```typescript
// 안티패턴 예시 - 모든 시나리오를 하나의 함수에서 처리
function handleTransition(type: "in" | "out", element: HTMLElement) {
    if (type === "in") {
        // 😱 모든 경우의 수를 하나의 함수에서 처리
        if (currentAnimation && currentAnimation.direction === "out") {
            // Scenario 4: OUT 중 IN - 복잡한 역방향 계산
            const currentState = currentAnimation.animator.getCurrentState();
            stopCurrentAnimation();

            // 😵 OUT 설정을 어떻게 IN으로 변환할지 복잡한 로직
            const reversedConfig = calculateReversedOutToIn(currentState);
            startInAnimation(reversedConfig);
        } else if (currentAnimation && currentAnimation.direction === "in") {
            // Scenario 1: IN 중 IN - 또 다른 복잡한 로직
            restartInAnimation();
        } else {
            // Scenario 1: 일반 IN 시작
            startNormalInAnimation();
        }
    } else {
        // 😱 OUT에 대해서도 동일한 복잡성 반복
        if (currentAnimation && currentAnimation.direction === "in") {
            // Scenario 3: IN 중 OUT - 또 다른 복잡한 역방향 계산
            // ...
        }
        // ...
    }
}

// 😵 각 변환 로직도 별도로 구현해야 함
function calculateReversedOutToIn(state) {
    // OUT 애니메이션의 현재 상태를 IN 애니메이션으로 어떻게 변환?
    // 복잡한 수학적 계산과 설정 변환 필요
}
```

#### 🚨 주요 문제점

1. **거대한 단일 함수**
    - 8가지 경우의 수 (4시나리오 × 2방향)를 하나의 함수에서 처리
    - 함수가 수백 줄로 길어짐

2. **복잡한 상태 변환 로직**
    - OUT → IN, IN → OUT 변환 시 수동으로 계산
    - 실수하기 쉬운 복잡한 수학적 변환

3. **테스트 어려움**
    - 하나의 거대한 함수에 모든 로직이 몰려있음
    - 특정 시나리오만 테스트하기 어려움

4. **확장 불가능**
    - 새로운 전환 방식 추가 시 거대한 함수 전체 수정
    - 기존 코드에 버그 유발 위험

### 🔍 Strategy Pattern을 사용하는 이유

**핵심: `runIn`과 `runOut`이 단순해 보이지만, 내부에서 현재 애니메이션 상태를 감지해 4가지 시나리오를 각각 다르게 처리합니다.**

#### 실제 동작 예시

```typescript
// 사용자가 페이지 A → B로 이동 중 (IN 애니메이션 실행 중)
// 갑자기 뒤로가기 버튼 클릭 (OUT 애니메이션 트리거)

// 1. runOut 호출됨
const result = await strategy.runOut(configs);

// 2. Strategy 내부에서 상태 감지
if (currentAnimation.direction === "in") {
    // Scenario 3 감지!
    // 3. 현재 IN 애니메이션 중단
    const currentState = currentAnimation.animator.getCurrentState();

    // 4. IN 설정을 사용하되 역방향으로 실행
    return {
        config: inConfig, // IN 애니메이션 설정 재사용
        state: currentState, // 중단된 지점에서 시작
        direction: "backward" // 방향만 뒤집음
    };
}
```

#### Strategy Pattern의 진정한 가치

- **상태 감지 + 적절한 전략 선택**을 자동화
- **복잡한 조건부 로직을 캡슐화**
- **각 시나리오별로 최적의 애니메이션 계산**
- **확장 시 기존 코드 수정 없이 새로운 Strategy 추가 가능**

### 🔍 언제 사용해야 하는가?

- **복잡한 상태 기반 로직**이 필요한 경우 (4가지 시나리오 처리)
- **런타임에 동작 방식을 변경**해야 하는 경우 (커스텀 Strategy 주입)
- **여러 알고리즘 중 선택**이 필요한 경우 (시나리오별 다른 처리 방식)

---

## 2. Observer Pattern (관찰자 패턴)

### 🎯 구현 위치

```typescript
// packages/core/src/lib/create-ssgoi-transition-context.ts
type PendingTransition = {
    from?: string;
    to?: string;
    outResolve?: (transition: GetTransitionConfig) => void;
    inResolve?: (transition: GetTransitionConfig) => void;
};

function checkAndResolve() {
    if (pendingTransition?.from && pendingTransition?.to) {
        // 두 조건이 모두 충족되면 동시 실행
        const transition = findMatchingTransition(from, to, transitions);

        if (pendingTransition.outResolve) {
            pendingTransition.outResolve(element => transition.out!(element));
        }
        if (pendingTransition.inResolve) {
            pendingTransition.inResolve(element => transition.in!(element));
        }
    }
}
```

### ✅ 사용했을 때의 장점

1. **OUT/IN 애니메이션 동기화**
    - OUT 애니메이션이 IN 애니메이션을 기다림
    - 두 애니메이션이 정확히 같은 시점에 시작
    - 부드러운 페이지 전환 경험

2. **느슨한 결합**
    - OUT과 IN 애니메이션이 직접적으로 서로를 알 필요 없음
    - 중앙 집중식 조정 메커니즘

3. **비동기 조정**
    ```typescript
    // OUT 애니메이션 등록
    const getTransition = async (path: string, type: "out") => {
        pendingTransition.from = path;
        return new Promise(resolve => {
            pendingTransition.outResolve = resolve; // 나중에 해결됨
            checkAndResolve(); // 조건 확인
        });
    };
    ```

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 직접적인 결합
function startOutAnimation(element: HTMLElement) {
    // OUT 애니메이션 즉시 시작
    animateOut(element);

    // 어딘가에서 IN 애니메이션도 별도로 시작
    // 타이밍이 맞지 않을 가능성
}

function startInAnimation(element: HTMLElement) {
    // IN 애니메이션 즉시 시작 - 타이밍 불일치!
    animateIn(element);
}
```

**문제점:**

- 애니메이션 타이밍 불일치로 인한 부자연스러운 전환
- OUT과 IN 애니메이션 간의 강한 결합
- 조정 로직의 복잡성 증가

### 🔍 언제 사용해야 하는가?

- **여러 독립적인 이벤트의 동기화**가 필요한 경우
- **조건부 실행**이 필요한 경우
- **이벤트 기반 아키텍처**를 구현할 때

---

## 3. Registry Pattern (레지스트리 패턴)

### 🎯 구현 위치

```typescript
// packages/core/src/lib/transition.ts
const transitionDefinitions = new Map<TransitionKey, Transition<any, any>>();
const transitionCallbacks = new Map<TransitionKey, TransitionCallback>();

function registerTransition<TAnimationValue = number>(key: TransitionKey, transition: Transition<undefined, TAnimationValue>): TransitionCallback {
    transitionDefinitions.set(key, transition);
    // ...
}

function unregisterTransition(key: TransitionKey): void {
    transitionDefinitions.delete(key);
    transitionCallbacks.delete(key);
}
```

### ✅ 사용했을 때의 장점

1. **중앙 집중식 관리**
    - 모든 전환 정의를 한 곳에서 관리
    - 메모리 누수 방지를 위한 자동 정리
    - 키 기반 빠른 조회

2. **동적 등록/해제**

    ```typescript
    // 컴포넌트 마운트 시 등록
    const callback = registerTransition(key, transition);

    // 컴포넌트 언마운트 시 자동 해제
    onCleanupEnd: () => unregisterTransition(key);
    ```

3. **재사용성**
    - 같은 키로 여러 요소가 같은 전환 공유
    - 이미 등록된 콜백 재사용으로 성능 최적화

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 개별 인스턴스 관리
class TransitionManager {
    private instances: TransitionInstance[] = [];

    addTransition(element: HTMLElement, config: TransitionConfig) {
        // 각 요소마다 새로운 인스턴스 생성
        const instance = new TransitionInstance(element, config);
        this.instances.push(instance);

        // 정리 로직이 복잡하고 누락 가능성
        element.addEventListener("unmount", () => {
            const index = this.instances.indexOf(instance);
            if (index > -1) {
                this.instances.splice(index, 1);
            }
        });
    }
}
```

**문제점:**

- 메모리 누수 위험
- 중복 인스턴스 생성으로 인한 성능 저하
- 복잡한 생명주기 관리

### 🔍 언제 사용해야 하는가?

- **다수의 객체를 중앙에서 관리**해야 하는 경우
- **동적으로 생성/삭제되는 리소스**를 다룰 때
- **메모리 누수 방지**가 중요한 경우

---

## 4. Factory Pattern (팩토리 패턴)

### 🎯 구현 위치

```typescript
// packages/core/src/lib/transitions/*.ts
export const fade = (options: FadeOptions = {}): Transition => {
    const {spring = defaultSpring, opacity = 0} = options;

    return {
        in: (element: HTMLElement) => ({
            spring,
            prepare: element => {
                element.style.opacity = opacity.toString();
            },
            tick: progress => {
                element.style.opacity = (opacity + (1 - opacity) * progress).toString();
            }
        }),
        out: (element: HTMLElement) => ({
            spring,
            tick: progress => {
                element.style.opacity = (opacity + (1 - opacity) * progress).toString();
            }
        })
    };
};

// Animator 팩토리
Animator.fromState(setup.state, {
    from: setup.from,
    to: setup.to,
    spring: setup.config.spring
});
```

### ✅ 사용했을 때의 장점

1. **일관된 인터페이스**
    - 모든 전환 효과가 같은 구조 반환
    - 옵션 기반 커스터마이징
    - 기본값 처리 자동화

2. **재사용성과 구성 가능성**

    ```typescript
    // 다양한 설정으로 같은 효과 재사용
    const quickFade = fade({spring: {stiffness: 500, damping: 40}});
    const slowFade = fade({spring: {stiffness: 100, damping: 20}});
    const customFade = fade({opacity: 0.2});
    ```

3. **타입 안전성**
    - TypeScript 지원으로 컴파일 타임 검증
    - 옵션 인터페이스로 명확한 API

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 하드코딩된 전환 효과
function createFadeTransition(element: HTMLElement) {
    return {
        in: () => {
            element.style.opacity = "0"; // 하드코딩된 값

            let progress = 0;
            const interval = setInterval(() => {
                progress += 0.02; // 하드코딩된 속도
                element.style.opacity = progress.toString();

                if (progress >= 1) {
                    clearInterval(interval);
                }
            }, 16);
        }
    };
}
```

**문제점:**

- 커스터마이징 불가능
- 코드 중복 발생
- 유지보수 어려움
- 일관되지 않은 API

### 🔍 언제 사용해야 하는가?

- **유사한 객체를 다양한 설정으로 생성**해야 하는 경우
- **복잡한 생성 로직을 캡슐화**하고 싶을 때
- **일관된 API 제공**이 중요한 경우

---

## 5. Context Pattern (컨텍스트 패턴)

### 🎯 구현 위치

```typescript
// packages/react/src/lib/context.ts
const SsgoiContext = createContext<SsgoiContext | null>(null);

export const SsgoiProvider = ({ children, value }: SsgoiProviderProps) => (
  <SsgoiContext.Provider value={value}>{children}</SsgoiContext.Provider>
);

// packages/react/src/lib/ssgoi.tsx
export const Ssgoi: React.FC<SsgoiProps> = ({ config, children }) => {
  const contextValue = useMemo<SsgoiContext>(
    () => createSggoiTransitionContext(config),
    [config]
  );

  return <SsgoiProvider value={contextValue}>{children}</SsgoiProvider>;
};
```

### ✅ 사용했을 때의 장점

1. **전역 상태 공유**
    - 전환 설정을 하위 모든 컴포넌트에서 접근
    - Props drilling 방지
    - 중앙 집중식 설정 관리

2. **프레임워크 일관성**

    ```typescript
    // 어떤 깊이의 컴포넌트에서도 사용 가능
    const SsgoiTransition = ({ children, id }) => {
      const getTransition = useSsgoi(); // 컨텍스트에서 가져옴
      return <div ref={transition(getTransition(id))}>{children}</div>;
    };
    ```

3. **타입 안전성과 에러 처리**
    ```typescript
    export const useSsgoi = (): SsgoiContext => {
        const context = useContext(SsgoiContext);
        if (!context) {
            throw new Error("useSsgoi must be used within a Ssgoi provider");
        }
        return context;
    };
    ```

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - Props drilling
function App() {
  const transitionConfig = createTransitionConfig();

  return (
    <Router>
      <Layout transitionConfig={transitionConfig}>
        <Routes transitionConfig={transitionConfig}>
          <Route
            path="/"
            element={<HomePage transitionConfig={transitionConfig} />}
          />
          <Route
            path="/about"
            element={<AboutPage transitionConfig={transitionConfig} />}
          />
        </Routes>
      </Layout>
    </Router>
  );
}

// 모든 컴포넌트가 transitionConfig prop을 받아야 함
function HomePage({ transitionConfig }) {
  return (
    <SsgoiTransition config={transitionConfig} id="/">
      <PageContent config={transitionConfig} />
    </SsgoiTransition>
  );
}
```

**문제점:**

- 모든 중간 컴포넌트가 불필요한 props 전달
- 설정 변경 시 모든 컴포넌트 수정 필요
- 코드 복잡성 증가

### 🔍 언제 사용해야 하는가?

- **여러 레벨의 컴포넌트에서 같은 데이터 공유**가 필요한 경우
- **전역 설정이나 상태**를 관리할 때
- **Props drilling을 방지**하고 싶을 때

---

## 6. Adapter Pattern (어댑터 패턴)

### 🎯 구현 위치

```typescript
// packages/react/src/lib/ssgoi-transition.tsx
export const SsgoiTransition = ({ children, id }: { children: ReactNode; id: string }) => {
  const getTransition = useSsgoi();

  return (
    <div ref={transition(getTransition(id))} data-ssgoi-transition={id}>
      {children}
    </div>
  );
};

// packages/svelte/src/lib/transition.ts
export function transition(node: HTMLElement, options: TransitionOptions) {
  // Svelte의 use: 디렉티브 어댑터
  const callback = coreTransition(options);
  callback(node);

  return {
    destroy() {
      // Svelte 생명주기에 맞춘 정리
    }
  };
}

// packages/vue/src/lib/transition.ts
export const vTransition = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    // Vue 디렉티브 어댑터
    const callback = coreTransition(binding.value);
    callback(el);
  },
  unmounted(el: HTMLElement) {
    // Vue 생명주기에 맞춘 정리
  }
};
```

### ✅ 사용했을 때의 장점

1. **프레임워크 독립성**
    - 하나의 코어 로직으로 모든 프레임워크 지원
    - 각 프레임워크의 관례에 맞는 API 제공
    - 코드 중복 최소화

2. **프레임워크별 최적화**

    ```typescript
    // React: useLayoutEffect 사용
    useLayoutEffect(() => {
        runEntrance(elementRef.current);
        return () => runExitTransition(elementRef.current);
    }, []);

    // Svelte: onMount/onDestroy 사용
    onMount(() => {
        runEntrance(node);
        onDestroy(() => runExitTransition(node));
    });
    ```

3. **일관된 사용자 경험**
    - 프레임워크에 관계없이 같은 전환 효과
    - 개발자는 각 프레임워크의 관례대로 사용

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 프레임워크별 별도 구현
// React 전용 구현
class ReactTransitionManager {
    private reactSpecificLogic() {
        // React에 특화된 전환 로직
    }
}

// Vue 전용 구현
class VueTransitionManager {
    private vueSpecificLogic() {
        // Vue에 특화된 전환 로직 (거의 동일하지만 별도로 구현)
    }
}

// Svelte 전용 구현
class SvelteTransitionManager {
    private svelteSpecificLogic() {
        // Svelte에 특화된 전환 로직 (또 다른 중복)
    }
}
```

**문제점:**

- 코드 중복으로 인한 유지보수 비용 증가
- 버그 수정 시 모든 프레임워크별 코드 수정 필요
- 일관되지 않은 동작 가능성

### 🔍 언제 사용해야 하는가?

- **서로 다른 인터페이스를 통합**해야 하는 경우
- **레거시 시스템과 신규 시스템 연결** 시
- **여러 플랫폼 지원**이 필요한 라이브러리 개발 시

---

## 7. State Machine Pattern (상태 머신 패턴)

### 🎯 구현 위치

```typescript
// packages/core/src/lib/transition-strategy.ts
// 4가지 시나리오별 상태 전환
export const createDefaultStrategy = <TAnimationValue = number>(context: StrategyContext<TAnimationValue>): TransitionStrategy<TAnimationValue> => {
    return {
        runIn: async configs => {
            const {currentAnimation} = context;

            // Scenario 4: OUT animation running + IN trigger
            if (currentAnimation && currentAnimation.direction === "out") {
                const currentState = currentAnimation.animator.getCurrentState();
                currentAnimation.animator.stop();
                // 상태 전환: OUT → IN (역방향)
            }

            // Scenario 1: No animation running + IN trigger
            const config = await configs.in;
            return {
                config,
                state: {position: from, velocity: 0},
                from: 0,
                to: 1,
                direction: "forward"
            };
        },

        runOut: async configs => {
            const {currentAnimation} = context;

            // Scenario 3: IN animation running + OUT trigger
            if (currentAnimation && currentAnimation.direction === "in") {
                const currentState = currentAnimation.animator.getCurrentState();
                currentAnimation.animator.stop();
                // 상태 전환: IN → OUT (역방향)
            }

            // Scenario 2: No animation running + OUT trigger
            const config = await configs.out;
            return {
                config,
                state: {position: from, velocity: 0},
                from: 1,
                to: 0,
                direction: "forward"
            };
        }
    };
};
```

### ✅ 사용했을 때의 장점

1. **명확한 상태 전환**
    - 4가지 시나리오를 명시적으로 정의
    - 각 상태별 허용되는 전환 명확화
    - 예측 가능한 동작

2. **자연스러운 애니메이션 중단**

    ```typescript
    // IN 애니메이션 중 OUT 트리거 시
    if (currentAnimation && currentAnimation.direction === "in") {
        const currentState = currentAnimation.animator.getCurrentState();
        // 현재 위치에서 자연스럽게 역방향으로 전환
        return {
            config: inConfig,
            state: currentState, // 중단된 지점에서 시작
            direction: "backward" // 역방향으로 실행
        };
    }
    ```

3. **버그 감소**
    - 잘못된 상태 전환 방지
    - 각 시나리오별 테스트 가능
    - 명확한 책임 분리

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 상태 관리 없는 애니메이션
let isAnimating = false;
let animationType = null;

function startAnimation(type: "in" | "out", element: HTMLElement) {
    if (isAnimating) {
        // 어떤 애니메이션이 실행 중인지 모름
        // 중단 방법을 모름
        // 자연스러운 전환 불가능
        stopCurrentAnimation(); // 갑작스럽게 중단
    }

    isAnimating = true;
    animationType = type;

    // 애니메이션 시작...
}
```

**문제점:**

- 애니메이션이 갑작스럽게 중단됨
- 부자연스러운 사용자 경험
- 디버깅이 어려운 상태 관리

### 🔍 언제 사용해야 하는가?

- **복잡한 상태 전환**이 필요한 경우
- **상태 간 규칙이 명확**해야 하는 경우
- **예측 가능한 동작**이 중요한 경우

---

## 8. Promise-based Synchronization (프로미스 기반 동기화)

### 🎯 구현 위치

```typescript
// packages/core/src/lib/create-ssgoi-transition-context.ts
const getTransition = async (path: string, type: "out" | "in") => {
    if (!pendingTransition) {
        pendingTransition = {};
    }

    if (type === "out") {
        pendingTransition.from = path;

        return new Promise<GetTransitionConfig>(resolve => {
            pendingTransition!.outResolve = resolve; // 나중에 해결
            checkAndResolve(); // 조건 확인
        });
    } else {
        pendingTransition.to = path;

        return new Promise<GetTransitionConfig>(resolve => {
            pendingTransition!.inResolve = resolve; // 나중에 해결
            checkAndResolve(); // 조건 확인 후 해결
        });
    }
};

function checkAndResolve() {
    if (pendingTransition?.from && pendingTransition?.to) {
        // 조건 충족 시 두 Promise 동시 해결
        if (pendingTransition.outResolve) {
            pendingTransition.outResolve(outTransitionConfig);
        }
        if (pendingTransition.inResolve) {
            pendingTransition.inResolve(inTransitionConfig);
        }
    }
}
```

### ✅ 사용했을 때의 장점

1. **정확한 동기화**
    - OUT과 IN 애니메이션이 정확히 같은 시점에 시작
    - 비동기 조건부 실행
    - 자연스러운 페이지 전환

2. **에러 처리와 타임아웃**

    ```typescript
    // packages/core/src/lib/view-transitions/pinterest.ts
    const hasFromNode = await new Promise<boolean>(resolve => {
        if (fromNode) {
            resolve(true);
        } else {
            resolver = resolve;
            setTimeout(() => {
                resolver = null;
                resolve(false); // 타임아웃 처리
            }, timeout);
        }
    });
    ```

3. **조건부 대기**
    - 필요한 조건이 충족될 때까지 대기
    - 조건 충족 시 즉시 실행

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 콜백 기반 동기화
let outCallback: (() => void) | null = null;
let inCallback: (() => void) | null = null;

function registerOutAnimation(callback: () => void) {
    outCallback = callback;
    tryExecute(); // 매번 체크
}

function registerInAnimation(callback: () => void) {
    inCallback = callback;
    tryExecute(); // 매번 체크
}

function tryExecute() {
    if (outCallback && inCallback) {
        outCallback(); // 타이밍 차이 발생 가능
        inCallback(); // 정확히 동시가 아님

        outCallback = null;
        inCallback = null;
    }
}
```

**문제점:**

- 타이밍 불일치 가능성
- 콜백 헬과 복잡한 상태 관리
- 에러 처리 어려움

### 🔍 언제 사용해야 하는가?

- **여러 비동기 작업의 조정**이 필요한 경우
- **조건부 실행**이 중요한 경우
- **정확한 타이밍 제어**가 필요한 경우

---

## 9. Closure-based State Management (클로저 기반 상태 관리)

### 🎯 구현 위치

```typescript
// packages/core/src/lib/create-transition-callback.ts
export function createTransitionCallback<TAnimationValue = number>(
    getTransition: () => Transition<undefined, TAnimationValue>,
    options?: TransitionOptions
): TransitionCallback {
    // 클로저로 상태 보존
    let currentAnimation: {animator: Animator<TAnimationValue>; direction: "in" | "out"} | null = null;
    let currentClone: HTMLElement | null = null;
    let parentRef: Element | null = null;
    let nextSiblingRef: Element | null = null;

    const runEntrance = async (element: HTMLElement) => {
        // 클로저 변수 접근
        if (currentClone) {
            currentClone.remove();
            currentClone = null;
        }
        // ...
    };

    const runExitTransition = async (element: HTMLElement) => {
        // 클로저 변수 수정
        currentClone = element;
        // ...
    };

    // 클로저 함수 반환
    return (element: HTMLElement | null) => {
        if (!element) return;

        // 클로저 변수 설정
        parentRef = element.parentElement;
        nextSiblingRef = element.nextElementSibling;

        runEntrance(element);

        return () => {
            const cloned = element.cloneNode(true) as HTMLElement;
            runExitTransition(cloned);
        };
    };
}
```

### ✅ 사용했을 때의 장점

1. **캡슐화된 상태**
    - 각 전환 인스턴스별로 독립적인 상태
    - 외부에서 접근할 수 없는 private 상태
    - 상태 오염 방지

2. **메모리 효율성**

    ```typescript
    // 같은 키를 가진 요소들이 콜백 재사용
    let callback = transitionCallbacks.get(key);
    if (callback) {
        return callback; // 이미 생성된 클로저 재사용
    }
    ```

3. **생명주기 관리**
    - 클로저 내부에서 리소스 정리
    - 자동적인 가비지 컬렉션

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 전역 상태 사용
class GlobalTransitionManager {
    private static animations = new Map<string, AnimationState>();
    private static clones = new Map<string, HTMLElement>();

    static startTransition(key: string, element: HTMLElement) {
        // 전역 상태로 인한 문제들
        if (this.animations.has(key)) {
            // 키 충돌 가능성
            this.stopTransition(key);
        }

        this.animations.set(key, new AnimationState());
        // 다른 인스턴스와 상태 공유로 인한 버그 가능성
    }

    static stopTransition(key: string) {
        const animation = this.animations.get(key);
        if (animation) {
            animation.stop();
            this.animations.delete(key);
        }

        const clone = this.clones.get(key);
        if (clone) {
            clone.remove();
            this.clones.delete(key);
        }
    }
}
```

**문제점:**

- 키 충돌로 인한 예상치 못한 동작
- 메모리 누수 위험 (수동 정리 필요)
- 다중 인스턴스 간 상태 공유로 인한 버그

### 🔍 언제 사용해야 하는가?

- **인스턴스별 독립적인 상태**가 필요한 경우
- **캡슐화가 중요**한 경우
- **팩토리 패턴과 함께** 사용할 때

---

## 10. Physics-based Animation (물리 기반 애니메이션)

### 🎯 구현 위치

```typescript
// packages/core/src/lib/animator.ts (Popmotion 래핑)
export class Animator<TAnimationValue = number> {
    static fromState<TAnimationValue = number>(
        state: {position: TAnimationValue; velocity: number | Record<string, number>},
        config: AnimatorConfig<TAnimationValue>
    ): Animator<TAnimationValue> {
        // Popmotion spring 사용
        const springConfig = {
            stiffness: config.spring?.stiffness ?? 300,
            damping: config.spring?.damping ?? 30,
            mass: config.spring?.mass ?? 1
        };

        // 물리 엔진으로 자연스러운 곡선 생성
        return new Animator(springConfig, config);
    }
}

// 사용 예시
const animator = Animator.fromState(setup.state, {
    from: 0,
    to: 1,
    spring: {stiffness: 300, damping: 30}, // 물리적 특성
    onUpdate: progress => {
        // 선형이 아닌 자연스러운 곡선으로 업데이트
        element.style.opacity = progress.toString();
    }
});
```

### ✅ 사용했을 때의 장점

1. **자연스러운 움직임**
    - 선형이 아닌 물리적으로 자연스러운 가속/감속
    - 실제 물리 법칙을 따르는 스프링 모션
    - 사용자에게 친숙한 애니메이션

2. **중단 시 자연스러운 전환**

    ```typescript
    // 애니메이션 중단 시 현재 속도를 보존
    const currentState = currentAnimation.animator.getCurrentState();
    // currentState.velocity를 새 애니메이션에 전달

    const newAnimator = Animator.fromState(
        {
            position: currentState.position,
            velocity: currentState.velocity // 기존 속도 유지
        },
        newConfig
    );
    ```

3. **일관된 애니메이션 품질**
    - 모든 전환이 같은 물리 엔진 사용
    - 설정 가능한 물리 특성
    - 예측 가능한 동작

### ❌ 사용하지 않았을 때의 문제점

```typescript
// 안티패턴 예시 - 선형 애니메이션
function linearFade(element: HTMLElement, duration: number) {
    const start = Date.now();
    const startOpacity = parseFloat(element.style.opacity) || 0;
    const targetOpacity = 1;

    function update() {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1); // 선형 진행

        // 부자연스러운 선형 변화
        element.style.opacity = (startOpacity + (targetOpacity - startOpacity) * progress).toString();

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    update();
}
```

**문제점:**

- 기계적이고 부자연스러운 움직임
- 중단 시 갑작스러운 방향 전환
- 일관되지 않은 애니메이션 품질

### 🔍 언제 사용해야 하는가?

- **자연스러운 사용자 경험**이 중요한 경우
- **애니메이션의 중단과 재시작**이 빈번한 경우
- **일관된 브랜드 경험**을 제공하고 싶을 때

---

## 11. 전체 아키텍처의 시너지 효과

### 🎯 패턴들의 조합

```typescript
// 모든 패턴이 함께 작동하는 예시
export function createSsgoiTransitionContext(options: SsgoiConfig): SsgoiContext {
    // Registry Pattern: 전환 저장소
    const transitions = processSymmetricTransitions(options.transitions);

    // Observer Pattern: 동기화 메커니즘
    let pendingTransition: PendingTransition | null = null;

    function checkAndResolve() {
        if (pendingTransition?.from && pendingTransition?.to) {
            // Factory Pattern: 적절한 전환 생성
            const transition = findMatchingTransition(from, to, transitions);

            // Promise-based Synchronization: 동시 실행
            if (pendingTransition.outResolve) {
                pendingTransition.outResolve(element => {
                    // Strategy Pattern: 전환 전략 적용
                    // Physics-based Animation: 자연스러운 움직임
                    return transition.out!(element);
                });
            }
        }
    }

    // Closure-based State Management: 상태 캡슐화
    return (path: string) => ({
        key: path,
        in: async (element: HTMLElement) => {
            // Context Pattern을 통해 설정 접근
            const transitionConfig = await getTransition(path, "in");
            return transitionConfig(element);
        }
    });
}
```

### ✅ 시너지 효과

1. **완전한 캡슐화**
    - 각 패턴이 담당하는 책임이 명확
    - 상호 의존성 최소화
    - 높은 응집도, 낮은 결합도

2. **확장성과 유지보수성**
    - 새로운 전환 효과 추가 용이
    - 기존 코드 수정 없이 새 기능 추가
    - 버그 수정 시 영향 범위 최소화

3. **성능 최적화**
    - 메모리 누수 방지
    - 리소스 재사용
    - 효율적인 상태 관리

4. **개발자 경험**
    - 일관된 API
    - 타입 안전성
    - 명확한 에러 메시지

## 결론

SSGOI 라이브러리는 여러 아키텍처 패턴을 효과적으로 조합하여 복잡한 페이지 전환 시스템을 우아하게 해결했습니다. 각 패턴은 다음과 같은 핵심 문제를 해결합니다:

- **Strategy Pattern**: 복잡한 상태 전환 로직 관리
- **Observer Pattern**: OUT/IN 애니메이션 동기화
- **Registry Pattern**: 전환 정의의 중앙 집중식 관리
- **Factory Pattern**: 일관된 전환 효과 생성
- **Context Pattern**: 프레임워크별 설정 공유
- **Adapter Pattern**: 다중 프레임워크 지원
- **State Machine Pattern**: 예측 가능한 애니메이션 상태 관리
- **Promise-based Synchronization**: 정확한 타이밍 제어
- **Closure-based State Management**: 인스턴스별 상태 캡슐화
- **Physics-based Animation**: 자연스러운 사용자 경험

이러한 패턴들의 조합은 **기존 라우터를 전혀 수정하지 않고도** 네이티브 앱 수준의 페이지 전환을 가능하게 하며, 개발자에게는 직관적인 API를, 사용자에게는 자연스러운 경험을 제공합니다.
