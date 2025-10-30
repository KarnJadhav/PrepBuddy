import React from 'react';

const SummaryCards = ({ performance, studySessions }) => {
  const totalTests = performance.length;
  const avgScore = totalTests ? (performance.reduce((a, b) => a + b.score, 0) / totalTests).toFixed(1) : 0;
  const totalTime = performance.reduce((a, b) => a + (b.timeSpent || 0), 0) + studySessions.reduce((a, b) => a + (b.duration || 0), 0);
  const improvement = totalTests > 1 ? (performance[totalTests - 1].score - performance[0].score) : 0;

  return (
    <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
      <div className="card">
        <div>Average Score</div>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{avgScore}%</div>
      </div>
      <div className="card">
        <div>Tests Completed</div>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{totalTests}</div>
      </div>
      <div className="card">
        <div>Improvement</div>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{improvement}%</div>
      </div>
      <div className="card">
        <div>Time Spent</div>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{totalTime} min</div>
      </div>
    </div>
  );
};

export default SummaryCards;
