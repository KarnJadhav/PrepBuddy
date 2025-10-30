import React from 'react';

const WeaknessHighlight = ({ weakest, slowest }) => {
  return (
    <div className="card" style={{ flex: 1, minWidth: 220 }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Insights</div>
      <div style={{ marginBottom: 12 }}>
        <span style={{ color: '#ef4444', fontWeight: 700 }}>Weakest Subject:</span> {weakest?.subject || 'N/A'}
      </div>
      <div>
        <span style={{ color: '#f59e42', fontWeight: 700 }}>Slowest Subject:</span> {slowest?.subject || 'N/A'}
      </div>
    </div>
  );
};

export default WeaknessHighlight;
