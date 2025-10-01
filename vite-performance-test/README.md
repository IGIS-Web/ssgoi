# SSGOI vs React Transition Group Performance Test

이 프로젝트는 SSGOI와 React Transition Group의 성능을 비교 측정하기 위한 테스트 환경입니다.

## 🚀 시작하기

### 설치 및 실행

```bash
cd vite-performance-test
npm install
npm run dev
```

브라우저에서 `http://localhost:5173`을 열어 테스트를 시작하세요.

## 📊 테스트 구성

### SSGOI 페이지
- **SSGOI First**: 50개의 카드와 이미지가 포함된 복잡한 DOM (약 1,000개 노드)
- **SSGOI Second**: 3개의 데이터 테이블과 차트가 포함된 페이지 (약 1,500개 노드)

### React Transition Group 페이지
- **RTG First**: SSGOI First와 동일한 구조의 콘텐츠
- **RTG Second**: SSGOI Second와 동일한 구조의 콘텐츠

### 성능 모니터
우측 상단의 성능 모니터에서 실시간으로 확인할 수 있는 지표:
- **Memory**: 메모리 사용량 (MB/GB)
- **DOM Nodes**: 현재 DOM 노드 수
- **FPS**: 초당 프레임 수
- **Render Time**: 렌더링 시간 (ms)
- **Last Transition**: 마지막 페이지 전환 시간 (ms)

## 🔍 성능 측정 방법

### 1. 기본 성능 모니터링
- 우측 상단의 성능 모니터를 확인하며 각 페이지 간 전환
- 메모리 사용량과 전환 시간 비교

### 2. 브라우저 개발자 도구 사용

#### Chrome DevTools Performance 탭:
1. F12를 눌러 개발자 도구 열기
2. Performance 탭으로 이동
3. 녹화 시작 (Record 버튼)
4. 페이지 전환 수행
5. 녹화 중지 후 분석

#### 측정 포인트:
- **Scripting**: JavaScript 실행 시간
- **Rendering**: 렌더링 시간
- **Painting**: 페인팅 시간
- **System**: 시스템 오버헤드
- **Idle**: 유휴 시간

#### Memory 탭:
1. Memory 탭으로 이동
2. "Heap snapshot" 선택
3. 페이지 전환 전후로 스냅샷 촬영
4. 메모리 사용량 변화 분석

### 3. Performance Observer API (고급)
브라우저 콘솔에서 다음 코드로 상세한 성능 데이터 수집:

```javascript
// 전환 시간 측정
const observer = new PerformanceObserver((list) => {
  list.getEntries().forEach((entry) => {
    console.log(`${entry.name}: ${entry.duration.toFixed(2)}ms`);
  });
});
observer.observe({ entryTypes: ['measure', 'navigation'] });

// 메모리 사용량 모니터링
setInterval(() => {
  if (performance.memory) {
    console.log(`Memory: ${(performance.memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`);
  }
}, 1000);
```

## 📈 예상 결과

### SSGOI 특성:
- **장점**: 부드러운 스프링 애니메이션, 자연스러운 물리 효과
- **단점**: DOM 복제로 인한 메모리 스파이크, 긴 초기 로딩

### RTG 특성:
- **장점**: 안정적인 성능, GPU 가속 CSS 애니메이션
- **단점**: 제한적인 애니메이션 커스터마이징

### 예상 성능 차이:
| 지표 | SSGOI | RTG | 예상 우위 |
|------|--------|-----|-----------|
| 메모리 사용량 | 일시적 2배 증가 | 안정적 | RTG |
| 전환 시간 | 25-100ms | 5-15ms | RTG |
| 애니메이션 품질 | 우수 | 표준 | SSGOI |
| CPU 사용량 | 높음 | 낮음 | RTG |

## 🛠️ 테스트 커스터마이징

### DOM 복잡도 조정
각 페이지 파일에서 반복 횟수를 조정하여 테스트:

```typescript
// SsgoiFirst.tsx, RtgFirst.tsx
for (let i = 0; i < 50; i++) { // 이 숫자를 변경

// SsgoiSecond.tsx, RtgSecond.tsx
for (let i = 0; i < 20; i++) { // 테이블 행 수 조정
```

### 애니메이션 설정 변경
SSGOI 애니메이션 설정 조정:

```typescript
// App.tsx에서
defaultTransition: slide({
  direction: 'left',
  spring: { stiffness: 300, damping: 30 } // 스프링 설정 조정
})
```

RTG 애니메이션 설정 조정:

```css
/* App.css에서 */
.rtg-page-enter-active {
  transition: opacity 300ms ease, transform 300ms ease; /* 시간 조정 */
}
```

## 📝 테스트 보고서 작성

다음 항목들을 포함하여 성능 비교 보고서를 작성해보세요:

1. **환경 정보**: 브라우저, OS, 하드웨어 스펙
2. **메모리 사용량**: 전환 전후 메모리 변화
3. **전환 시간**: 각 라이브러리별 평균 전환 시간
4. **FPS**: 애니메이션 중 프레임 레이트
5. **사용자 경험**: 주관적 부드러움 평가
6. **결론**: 프로젝트에 적합한 라이브러리 선택 근거

## 🔧 문제 해결

### SSGOI가 작동하지 않는 경우:
1. `@ssgoi/core`와 `@ssgoi/react` 버전 확인
2. 브라우저 콘솔에서 에러 메시지 확인
3. 라우터 설정이 올바른지 확인

### RTG가 작동하지 않는 경우:
1. `react-transition-group` 설치 확인
2. CSS 클래스가 올바르게 적용되는지 확인
3. `nodeRef` 설정이 올바른지 확인

## 📚 추가 자료

- [SSGOI 공식 문서](https://github.com/your-repo/ssgoi)
- [React Transition Group 문서](https://reactcommunity.org/react-transition-group/)
- [Chrome DevTools Performance 가이드](https://developer.chrome.com/docs/devtools/performance/)