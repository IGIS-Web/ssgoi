import { SsgoiTransition } from '@ssgoi/react';
import { Link } from 'react-router-dom';

const SsgoiSecond = () => {
  // Generate different complex content
  const generateTables = () => {
    const tables = [];
    for (let t = 0; t < 3; t++) {
      const rows = [];
      for (let i = 0; i < 20; i++) {
        rows.push(
          <tr key={i}>
            <td>Row {i + 1}</td>
            <td>Data {Math.floor(Math.random() * 1000)}</td>
            <td>Value {Math.floor(Math.random() * 100)}</td>
            <td>Status {i % 2 === 0 ? 'Active' : 'Inactive'}</td>
            <td>
              <button style={{ padding: '0.25rem 0.5rem', margin: '0 0.25rem' }}>
                Edit
              </button>
              <button style={{ padding: '0.25rem 0.5rem', margin: '0 0.25rem' }}>
                Delete
              </button>
            </td>
          </tr>
        );
      }

      tables.push(
        <div key={t} className="content-card">
          <h3>Data Table {t + 1}</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.3)' }}>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>ID</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Data</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Value</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows}
            </tbody>
          </table>
        </div>
      );
    }
    return tables;
  };

  const generateCharts = () => {
    const charts = [];
    for (let i = 0; i < 4; i++) {
      const bars = [];
      for (let j = 0; j < 10; j++) {
        const height = Math.floor(Math.random() * 80) + 20;
        bars.push(
          <div
            key={j}
            style={{
              width: '20px',
              height: `${height}px`,
              backgroundColor: `hsl(${j * 36}, 70%, 60%)`,
              margin: '0 2px',
              display: 'inline-block',
              verticalAlign: 'bottom',
            }}
          />
        );
      }

      charts.push(
        <div key={i} className="content-card">
          <h3>Chart {i + 1}</h3>
          <div style={{ height: '100px', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
            {bars}
          </div>
          <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
            Sample data visualization {i + 1}
          </p>
        </div>
      );
    }
    return charts;
  };

  return (
    <SsgoiTransition id="/ssgoi-second">
      <div className="page ssgoi-second">
        <div className="page-header">
          <h1 className="page-title">SSGOI Second Page</h1>
          <p className="page-subtitle">Complex tables and charts for heavy DOM testing</p>
        </div>

        <div className="page-content">
          {generateTables()}
          {generateCharts()}
        </div>

        <div className="page-stats">
          <div className="stat-item">
            <span className="stat-value">3</span>
            <span className="stat-label">Data Tables</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">60</span>
            <span className="stat-label">Table Rows</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">~1500</span>
            <span className="stat-label">DOM Nodes</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <Link to="/ssgoi-first" className="nav-link">
            ← Back to SSGOI First
          </Link>
        </div>
      </div>
    </SsgoiTransition>
  );
};

export default SsgoiSecond;