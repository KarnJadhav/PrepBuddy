import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import SummaryCards from './SummaryCards';
import PerformanceOverTimeChart from './PerformanceOverTimeChart';
import SubjectPerformanceBarChart from './SubjectPerformanceBarChart';
import SkillRadarChart from './SkillRadarChart';
import WeaknessHighlight from './WeaknessHighlight';

const subjects = ['OS', 'DBMS', 'CN', 'AI', 'DSA', 'Web'];

const AnalyticsDashboard = () => {
  const { user } = useAuth();
  const [performance, setPerformance] = useState([]);
  const [studySessions, setStudySessions] = useState([]);

  useEffect(() => {
    if (!user) return;
    const perfRef = collection(db, 'users', user.uid, 'performance');
    const studyRef = collection(db, 'users', user.uid, 'studySessions');
    const perfQuery = query(perfRef, orderBy('date'));
    const unsubPerf = onSnapshot(perfQuery, (snap) => {
      setPerformance(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubStudy = onSnapshot(studyRef, (snap) => {
      setStudySessions(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => {
      unsubPerf();
      unsubStudy();
    };
  }, [user]);

  // Calculate analytics
  const subjectStats = subjects.map(subject => {
    const subjectPerf = performance.filter(p => p.subject === subject);
    const avgScore = subjectPerf.length ? (subjectPerf.reduce((a, b) => a + b.score, 0) / subjectPerf.length) : 0;
    const avgTime = subjectPerf.length ? (subjectPerf.reduce((a, b) => a + b.timeSpent, 0) / subjectPerf.length) : 0;
    return { subject, avgScore, avgTime };
  });

  const weakest = subjectStats.reduce((min, s) => (s.avgScore < min.avgScore ? s : min), subjectStats[0] || { avgScore: 100 });
  const slowest = subjectStats.reduce((max, s) => (s.avgTime > max.avgTime ? s : max), subjectStats[0] || { avgTime: 0 });

  if (!user) {
    return <div style={{ padding: 32, textAlign: 'center' }}>Loading user...</div>;
  }
  if (!performance || !studySessions) {
    return <div style={{ padding: 32, textAlign: 'center' }}>Loading analytics...</div>;
  }
  const hasData = performance.length > 0 || studySessions.length > 0;
  return (
    <div>
      <h2>Analytics</h2>
      {!hasData && (
        <div style={{ padding: 32, textAlign: 'center', color: '#888', fontSize: 18 }}>
          No analytics data yet.<br />
          Complete a test or finish a video to see your progress!
        </div>
      )}
      {hasData && <>
        <SummaryCards performance={performance} studySessions={studySessions} />
        <div style={{ display: 'flex', gap: 24 }}>
          <PerformanceOverTimeChart performance={performance.length ? performance : [{ name: '', score: 0 }]} />
          <SubjectPerformanceBarChart subjectStats={subjectStats.length ? subjectStats : [{ subject: '', avgScore: 0 }]} />
        </div>
        <div style={{ display: 'flex', gap: 24 }}>
          <SkillRadarChart subjectStats={subjectStats.length ? subjectStats : [{ subject: '', avgScore: 0 }]} />
          <WeaknessHighlight weakest={weakest} slowest={slowest} />
        </div>
      </>}
    </div>
  );
};

export default AnalyticsDashboard;
