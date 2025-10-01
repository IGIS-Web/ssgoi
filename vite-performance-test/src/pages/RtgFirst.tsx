import { Link } from 'react-router-dom';

const RtgFirst = () => {
  // Generate the same complex content as SSGOI for fair comparison
  const generateContent = () => {
    const items = [];
    for (let i = 0; i < 50; i++) {
      items.push(
        <div key={i} className="content-card">
          <h3>Card {i + 1}</h3>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>
          <p>
            Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.
            Nisi ut aliquip ex ea commodo consequat.
          </p>
          <img
            src={`https://picsum.photos/200/150?random=${i}`}
            alt={`Random ${i}`}
            style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px' }}
          />
        </div>
      );
    }
    return items;
  };

  return (
    <div className="page rtg-first">
          <div className="page-header">
            <h1 className="page-title">RTG First Page</h1>
            <p className="page-subtitle">Testing React Transition Group with complex content</p>
          </div>

          <div className="page-content">
            {generateContent()}
          </div>

          <div className="page-stats">
            <div className="stat-item">
              <span className="stat-value">50</span>
              <span className="stat-label">DOM Cards</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">100+</span>
              <span className="stat-label">Images</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">~1000</span>
              <span className="stat-label">DOM Nodes</span>
            </div>
          </div>

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <Link to="/rtg-second" className="nav-link">
          Go to RTG Second →
        </Link>
      </div>
    </div>
  );
};

export default RtgFirst;