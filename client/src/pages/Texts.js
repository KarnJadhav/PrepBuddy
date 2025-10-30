import React from 'react';
import { Box, Typography, Card, CardContent, Button, Chip, Grid } from '@mui/material';
import { CheckCircle, Description, Replay } from '@mui/icons-material';

const mockTests = [
  {
    title: 'OS Fundamentals Test',
    subtitle: 'Operating Systems',
    time: '60 mins',
    questions: 50,
    difficulty: 'Medium',
    status: null,
    action: 'Start Test',
    icon: <Description sx={{ fontSize: 40, color: '#3b82f6' }} />,
  },
  {
    title: 'SQL Mastery Quiz',
    subtitle: 'Database Management',
    time: '45 mins',
    questions: 40,
    difficulty: 'Hard',
    status: null,
    action: 'Start Test',
    icon: <Description sx={{ fontSize: 40, color: '#3b82f6' }} />,
  },
  {
    title: 'Network Protocols Test',
    subtitle: 'Computer Networks',
    time: '50 mins',
    questions: 45,
    difficulty: 'Medium',
    status: { label: 'Completed - 85%', color: 'success' },
    action: 'Retake',
    icon: <CheckCircle sx={{ fontSize: 40, color: '#22c55e' }} />,
  },
  {
    title: 'AI Basics Assessment',
    subtitle: 'Artificial Intelligence',
    time: '70 mins',
    questions: 60,
    difficulty: 'Hard',
    status: null,
    action: 'Start Test',
    icon: <Description sx={{ fontSize: 40, color: '#3b82f6' }} />,
  },
  {
    title: 'DSA Challenge',
    subtitle: 'Data Structures',
    time: '90 mins',
    questions: 50,
    difficulty: 'Hard',
    status: { label: 'Completed - 92%', color: 'success' },
    action: 'Retake',
    icon: <CheckCircle sx={{ fontSize: 40, color: '#22c55e' }} />,
  },
];

const difficultyColor = {
  Medium: 'warning',
  Hard: 'error',
};

export default function Texts() {
  return (
    <Box sx={{ bgcolor: '#f8f9fb', minHeight: '100vh', py: 4 }}>
      <Box sx={{ maxWidth: 900, mx: 'auto', px: 2 }}>
        <Typography variant="h3" fontWeight={700} sx={{ mb: 1 }}>Mock Tests</Typography>
        <Typography variant="subtitle1" sx={{ mb: 3, color: '#555' }}>
          Practice and improve your knowledge
        </Typography>
        <Grid container spacing={3}>
          {mockTests.map((test, idx) => (
            <Grid item xs={12} key={idx}>
              <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px 0 rgba(31,38,135,0.08)', p: 0 }}>
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
                  <Box sx={{ bgcolor: test.status ? '#e6f9f0' : '#eaf2ff', borderRadius: 2, p: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 64, minHeight: 64 }}>
                    {test.icon}
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5 }}>{test.title}</Typography>
                    <Typography variant="body2" sx={{ color: '#666', mb: 1 }}>{test.subtitle}</Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 1 }}>
                      <Typography variant="body2" sx={{ color: '#555' }}>⏱ {test.time}</Typography>
                      <Typography variant="body2" sx={{ color: '#555' }}>📝 {test.questions} questions</Typography>
                      <Chip label={test.difficulty} color={difficultyColor[test.difficulty]} size="small" sx={{ fontWeight: 600 }} />
                    </Box>
                  </Box>
                  {test.status && (
                    <Chip label={test.status.label} color={test.status.color} size="small" sx={{ fontWeight: 600, bgcolor: '#22c55e', color: '#fff', mr: 2 }} />
                  )}
                  <Button
                    variant="contained"
                    color={test.action === 'Retake' ? 'inherit' : 'primary'}
                    startIcon={test.action === 'Retake' ? <Replay /> : null}
                    sx={{ minWidth: 120, fontWeight: 600, bgcolor: test.action === 'Retake' ? '#f3f4f6' : undefined, color: test.action === 'Retake' ? '#23232a' : undefined }}
                  >
                    {test.action === 'Retake' ? 'Retake' : 'Start Test'}
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
