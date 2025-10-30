import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const PerformanceOverTimeChart = ({ performance }) => {
  const data = performance.map((p, i) => ({
    name: p.date ? new Date(p.date).toLocaleDateString() : `Test ${i + 1}`,
    score: p.score
  }));

  return (
    <div className="card" style={{ flex: 1 }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Performance Over Time</div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={3} dot />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceOverTimeChart;
