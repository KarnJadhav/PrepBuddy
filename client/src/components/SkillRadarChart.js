import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

const SkillRadarChart = ({ subjectStats }) => {
  return (
    <div className="card" style={{ flex: 1 }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Skill Radar</div>
      <ResponsiveContainer width="100%" height={220}>
        <RadarChart data={subjectStats} outerRadius={80}>
          <PolarGrid />
          <PolarAngleAxis dataKey="subject" />
          <PolarRadiusAxis angle={30} domain={[0, 100]} />
          <Radar name="Score" dataKey="avgScore" stroke="#6366f1" fill="#6366f1" fillOpacity={0.5} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SkillRadarChart;
