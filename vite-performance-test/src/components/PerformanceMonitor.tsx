import { useState, useEffect, useRef } from 'react';

interface PerformanceMetrics {
  memoryUsage: number;
  renderTime: number;
  domNodes: number;
  fps: number;
  transitionTime: number;
}

const PerformanceMonitor = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    memoryUsage: 0,
    renderTime: 0,
    domNodes: 0,
    fps: 0,
    transitionTime: 0,
  });

  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const transitionStartRef = useRef<number | null>(null);

  // Monitor FPS
  const updateFPS = () => {
    const now = performance.now();
    frameCountRef.current++;

    if (now - lastTimeRef.current >= 1000) {
      setMetrics(prev => ({
        ...prev,
        fps: Math.round(frameCountRef.current * 1000 / (now - lastTimeRef.current)),
      }));
      frameCountRef.current = 0;
      lastTimeRef.current = now;
    }

    requestAnimationFrame(updateFPS);
  };

  // Monitor page transitions
  const monitorTransitions = () => {
    // Listen for navigation events
    const handleBeforeUnload = () => {
      transitionStartRef.current = performance.now();
    };

    const handleLoad = () => {
      if (transitionStartRef.current) {
        const transitionTime = performance.now() - transitionStartRef.current;
        setMetrics(prev => ({
          ...prev,
          transitionTime: Math.round(transitionTime),
        }));
        transitionStartRef.current = null;
      }
    };

    // Listen for route changes (SPA navigation)
    const observer = new MutationObserver(() => {
      if (transitionStartRef.current) {
        const transitionTime = performance.now() - transitionStartRef.current;
        setMetrics(prev => ({
          ...prev,
          transitionTime: Math.round(transitionTime),
        }));
        transitionStartRef.current = null;
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-ssgoi-transition'],
    });

    // Listen for link clicks to start timing
    const handleLinkClick = () => {
      transitionStartRef.current = performance.now();
    };

    document.addEventListener('click', (e) => {
      if ((e.target as HTMLElement)?.tagName === 'A') {
        handleLinkClick();
      }
    });

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('load', handleLoad);

    return () => {
      observer.disconnect();
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('load', handleLoad);
    };
  };

  useEffect(() => {
    const updateMetrics = () => {
      // Memory usage (if available)
      const memory = (performance as any).memory;
      if (memory) {
        setMetrics(prev => ({
          ...prev,
          memoryUsage: Math.round(memory.usedJSHeapSize / 1024 / 1024),
        }));
      }

      // DOM nodes count
      const domNodes = document.querySelectorAll('*').length;
      setMetrics(prev => ({
        ...prev,
        domNodes,
      }));

      // Render time (approximate using performance.now())
      const renderStart = performance.now();
      setTimeout(() => {
        const renderTime = performance.now() - renderStart;
        setMetrics(prev => ({
          ...prev,
          renderTime: Math.round(renderTime * 100) / 100,
        }));
      }, 0);
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 1000);

    // Start FPS monitoring
    requestAnimationFrame(updateFPS);

    // Start transition monitoring
    const cleanup = monitorTransitions();

    return () => {
      clearInterval(interval);
      cleanup();
    };
  }, []);

  const formatMemory = (mb: number) => {
    if (mb < 1024) return `${mb}MB`;
    return `${(mb / 1024).toFixed(1)}GB`;
  };

  return (
    <div className="performance-monitor">
      <h4>⚡ Performance Monitor</h4>

      <div className="metric">
        <span>Memory:</span>
        <span className="metric-value">
          {metrics.memoryUsage > 0 ? formatMemory(metrics.memoryUsage) : 'N/A'}
        </span>
      </div>

      <div className="metric">
        <span>DOM Nodes:</span>
        <span className="metric-value">{metrics.domNodes.toLocaleString()}</span>
      </div>

      <div className="metric">
        <span>FPS:</span>
        <span className="metric-value" style={{
          color: metrics.fps >= 50 ? '#4caf50' : metrics.fps >= 30 ? '#ff9800' : '#f44336'
        }}>
          {metrics.fps}
        </span>
      </div>

      <div className="metric">
        <span>Render Time:</span>
        <span className="metric-value">{metrics.renderTime.toFixed(1)}ms</span>
      </div>

      {metrics.transitionTime > 0 && (
        <div className="metric">
          <span>Last Transition:</span>
          <span className="metric-value" style={{
            color: metrics.transitionTime <= 100 ? '#4caf50' : metrics.transitionTime <= 300 ? '#ff9800' : '#f44336'
          }}>
            {metrics.transitionTime}ms
          </span>
        </div>
      )}

      <div style={{ fontSize: '0.7rem', marginTop: '0.5rem', opacity: 0.7 }}>
        💡 Use browser DevTools for detailed profiling
      </div>
    </div>
  );
};

export default PerformanceMonitor;