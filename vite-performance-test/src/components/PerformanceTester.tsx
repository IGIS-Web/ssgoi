import { useState, useRef } from 'react';

const PerformanceTester = () => {
  const [results, setResults] = useState<any[]>([]);
  const testRunning = useRef(false);

  const measureMemory = () => {
    if (performance.memory) {
      return {
        used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
        total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
      };
    }
    return null;
  };

  const measureDOMNodes = () => {
    return {
      total: document.querySelectorAll('*').length,
      ssgoi: document.querySelectorAll('[data-ssgoi-transition]').length
    };
  };

  const testSSGOI = async () => {
    const beforeMemory = measureMemory();
    const beforeNodes = measureDOMNodes();
    const startTime = performance.now();

    // SSGOI 페이지로 이동
    performance.mark('ssgoi-start');
    window.location.hash = '#ssgoi-test';

    // 전환 완료 대기
    await new Promise(resolve => setTimeout(resolve, 500));

    performance.mark('ssgoi-end');
    performance.measure('ssgoi-transition', 'ssgoi-start', 'ssgoi-end');

    const endTime = performance.now();
    const afterMemory = measureMemory();
    const afterNodes = measureDOMNodes();

    const measure = performance.getEntriesByName('ssgoi-transition')[0];

    return {
      type: 'SSGOI',
      duration: measure?.duration || (endTime - startTime),
      memoryBefore: beforeMemory,
      memoryAfter: afterMemory,
      memoryDiff: afterMemory ? afterMemory.used - beforeMemory.used : 0,
      nodesBefore: beforeNodes,
      nodesAfter: afterNodes,
      nodesDiff: afterNodes.total - beforeNodes.total
    };
  };

  const testRTG = async () => {
    const beforeMemory = measureMemory();
    const beforeNodes = measureDOMNodes();
    const startTime = performance.now();

    // RTG 페이지로 이동
    performance.mark('rtg-start');
    window.location.hash = '#rtg-test';

    // 전환 완료 대기
    await new Promise(resolve => setTimeout(resolve, 500));

    performance.mark('rtg-end');
    performance.measure('rtg-transition', 'rtg-start', 'rtg-end');

    const endTime = performance.now();
    const afterMemory = measureMemory();
    const afterNodes = measureDOMNodes();

    const measure = performance.getEntriesByName('rtg-transition')[0];

    return {
      type: 'RTG',
      duration: measure?.duration || (endTime - startTime),
      memoryBefore: beforeMemory,
      memoryAfter: afterMemory,
      memoryDiff: afterMemory ? afterMemory.used - beforeMemory.used : 0,
      nodesBefore: beforeNodes,
      nodesAfter: afterNodes,
      nodesDiff: afterNodes.total - beforeNodes.total
    };
  };

  const runComparison = async () => {
    if (testRunning.current) return;
    testRunning.current = true;

    setResults([]);

    try {
      // 초기 상태로 리셋
      window.location.hash = '#';
      await new Promise(resolve => setTimeout(resolve, 200));

      // SSGOI 테스트
      const ssgoiResult = await testSSGOI();

      // 잠시 대기
      await new Promise(resolve => setTimeout(resolve, 1000));

      // RTG 테스트
      const rtgResult = await testRTG();

      setResults([ssgoiResult, rtgResult]);
    } catch (error) {
      console.error('테스트 실행 중 오류:', error);
    } finally {
      testRunning.current = false;
    }
  };

  const clearResults = () => {
    setResults([]);
    performance.clearMarks();
    performance.clearMeasures();
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '10px',
      left: '10px',
      background: 'rgba(0, 0, 0, 0.9)',
      color: 'white',
      padding: '1rem',
      borderRadius: '8px',
      fontFamily: 'monospace',
      fontSize: '0.8rem',
      maxWidth: '400px',
      maxHeight: '400px',
      overflow: 'auto',
      zIndex: 1001
    }}>
      <h4 style={{ margin: '0 0 1rem 0' }}>🔬 성능 테스터</h4>

      <div style={{ marginBottom: '1rem' }}>
        <button
          onClick={runComparison}
          disabled={testRunning.current}
          style={{
            padding: '0.5rem 1rem',
            marginRight: '0.5rem',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {testRunning.current ? '테스트 중...' : 'SSGOI vs RTG 비교 테스트'}
        </button>

        <button
          onClick={clearResults}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#6c757d',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          결과 지우기
        </button>
      </div>

      {results.length > 0 && (
        <div>
          <h5 style={{ margin: '0 0 0.5rem 0' }}>📊 테스트 결과:</h5>
          {results.map((result, index) => (
            <div key={index} style={{
              marginBottom: '1rem',
              padding: '0.5rem',
              backgroundColor: result.type === 'SSGOI' ? 'rgba(102, 126, 234, 0.2)' : 'rgba(67, 233, 123, 0.2)',
              borderRadius: '4px'
            }}>
              <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {result.type} 결과:
              </div>
              <div>⏱️ 전환 시간: {result.duration.toFixed(2)}ms</div>
              <div>💾 메모리 변화: {result.memoryDiff > 0 ? '+' : ''}{result.memoryDiff}MB</div>
              <div>🌳 DOM 노드 변화: {result.nodesDiff > 0 ? '+' : ''}{result.nodesDiff}개</div>
              {result.memoryAfter && (
                <div>📈 현재 메모리: {result.memoryAfter.used}MB / {result.memoryAfter.total}MB</div>
              )}
            </div>
          ))}

          {results.length === 2 && (
            <div style={{
              marginTop: '1rem',
              padding: '0.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '4px'
            }}>
              <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>🏆 승부 결과:</div>
              <div>
                ⚡ 더 빠름: {results[0].duration < results[1].duration ? results[0].type : results[1].type}
                ({Math.abs(results[0].duration - results[1].duration).toFixed(2)}ms 차이)
              </div>
              <div>
                💚 메모리 효율: {Math.abs(results[0].memoryDiff) < Math.abs(results[1].memoryDiff) ? results[0].type : results[1].type}
                ({Math.abs(Math.abs(results[0].memoryDiff) - Math.abs(results[1].memoryDiff))}MB 차이)
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PerformanceTester;