
import React from 'react';
import { Box, Button, Typography, Grid, Card, CardContent } from '@mui/material';
// import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './LandingPage.css';

const features = [
  {
    icon: '👥',
    title: 'Group Study',
    desc: 'Join study groups and collaborate with peers in real-time',
  },
  {
    icon: '📝',
    title: 'Mock Tests',
    desc: 'Practice with timed tests and get instant feedback',
  },
  {
    icon: '📈',
    title: 'Progress Tracker',
    desc: 'Monitor your improvement with detailed analytics',
  },
];

const steps = [
  { icon: '📚', title: 'Choose Your Course', desc: 'Select from various subjects' },
  { icon: '🎯', title: 'Set Your Goals', desc: 'Define your learning objectives' },
  { icon: '🏆', title: 'Achieve Success', desc: 'Track progress and excel' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f6f8fc'}}>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 4, py: 2, bgcolor: '#fff', boxShadow: '0 2px 8px 0 rgba(31,38,135,0.12)'}}>
          <Typography variant="h5" fontWeight={800} color="#6366f1">PrepBuddy</Typography>
          <Box>
            <Button color="primary" onClick={() => navigate('/login')}>Login</Button>
            <Button variant="contained" sx={{ ml: 2 }} onClick={() => navigate('/register')}>Get Started</Button>
          </Box>
        </Box>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.2 }}>
        <Box sx={{ textAlign: 'center', mt: 6 }}>
          <Button variant="outlined" sx={{ mb: 2, borderRadius: 8, fontWeight: 700, color: '#6366f1', borderColor: '#6366f1' }}>Transform Your Learning Journey</Button>
          <Typography variant="h2" fontWeight={900} color="#7c3aed" sx={{ mb: 1, fontSize: { xs: 36, md: 64 } }}>PrepBuddy</Typography>
          <Typography variant="h4" fontWeight={700} color="#6366f1" sx={{ mb: 2, fontSize: { xs: 22, md: 36 } }}>Study Smarter, <span style={{ color: '#a21caf' }}>Together</span></Typography>
          <Typography sx={{ mb: 3, color: '#444', fontSize: 18 }}>Join thousands of students achieving their dreams through collaborative learning, smart practice, and data-driven insights</Typography>
          <Button variant="contained" size="large" sx={{ borderRadius: 8, fontWeight: 700, px: 4, py: 1.5, fontSize: 18, background: 'linear-gradient(90deg,#6366f1,#a21caf)', boxShadow: 2 }} onClick={() => navigate('/register')}>Join Now - It's Free</Button>
          <Button variant="outlined" sx={{ ml: 2, borderRadius: 8, fontWeight: 700, px: 4, py: 1.5, fontSize: 18 }} onClick={() => navigate('/login')}>Login</Button>
          <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Box sx={{ width: 18, height: 18, bgcolor: '#6366f1', borderRadius: '50%' }} />
              <Box sx={{ width: 18, height: 18, bgcolor: '#a21caf', borderRadius: '50%' }} />
              <Box sx={{ width: 18, height: 18, bgcolor: '#fbbf24', borderRadius: '50%' }} />
            </Box>
            <Typography sx={{ fontWeight: 700, color: '#6366f1' }}>10K+ Students</Typography>
            <Typography sx={{ color: '#fbbf24', fontWeight: 700 }}>★ 4.9 Rating</Typography>
          </Box>
        </Box>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.4 }}>
        <Grid container spacing={3} sx={{ mt: 6, px: { xs: 2, md: 12 } }}>
          {features.map((f, i) => (
            <Grid item xs={12} md={4} key={f.title}>
              <Card sx={{ borderRadius: 4, boxShadow: 2, textAlign: 'center', py: 4 }}>
                <CardContent>
                  <Typography sx={{ fontSize: 48 }}>{f.icon}</Typography>
                  <Typography variant="h6" fontWeight={800} sx={{ mt: 2 }}>{f.title}</Typography>
                  <Typography sx={{ color: '#666', mt: 1 }}>{f.desc}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.6 }}>
        <Box sx={{ mt: 10, textAlign: 'center' }}>
          <Typography variant="h3" fontWeight={800} sx={{ mb: 2 }}>How It Works</Typography>
          <Typography sx={{ mb: 4, color: '#666' }}>Simple steps to start your journey</Typography>
          <Grid container spacing={3} sx={{ justifyContent: 'center', px: { xs: 2, md: 12 } }}>
            {steps.map((s, i) => (
              <Grid item xs={12} sm={6} md={4} key={s.title}>
                <motion.div
                  whileHover={{ y: -12, boxShadow: '0 12px 32px 0 rgba(99,102,241,0.18)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  style={{ borderRadius: 16, minHeight: 180, maxWidth: 260, margin: '0 auto', background: '#fff', overflow: 'hidden' }}
                >
                  {/* Card background image overlay */}
                  <Box sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0.08,
                    background: 'url(/static/landing-card-bg.png) center/cover no-repeat',
                    zIndex: 0,
                  }} />
                  <Box sx={{ position: 'relative', zIndex: 1, textAlign: 'center', py: 2, px: 1 }}>
                    <motion.div
                      whileHover={{ rotate: 720 }}
                      transition={{ duration: 0.8, ease: 'easeInOut' }}
                      style={{ display: 'inline-block' }}
                    >
                      <Typography sx={{ fontSize: 38, mt: 1 }}>{s.icon}</Typography>
                    </motion.div>
                    <Typography variant="h6" fontWeight={800} sx={{ mt: 1 }}>{s.title}</Typography>
                    <Typography sx={{ color: '#666', mt: 0.5, fontSize: 14 }}>{s.desc}</Typography>
                  </Box>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </Box>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.8 }}>
        <Box sx={{ mt: 10, textAlign: 'center', px: { xs: 2, md: 12 } }}>
          <Typography variant="h3" fontWeight={800} sx={{ mb: 2, color: '#23272f', fontSize: { xs: 28, md: 38 } }}>Why Choose PrepBuddy</Typography>
          <Typography sx={{ mb: 4, color: '#666', fontSize: 18 }}>Everything you need to succeed</Typography>
          <Grid container spacing={3} sx={{ justifyContent: 'center', maxWidth: 900, mx: 'auto' }}>
            {/* ...existing code... */}
            {[
              { text: 'Collaborative learning environment' },
              { text: 'Comprehensive mock test library' },
              { text: 'Real-time performance analytics' },
              { text: 'Expert-curated study materials' },
              { text: 'Interactive group discussions' },
              { text: 'Progress tracking dashboard' }
            ].map((f, i) => (
              <Grid item xs={12} sm={6} key={f.text}>
                <Card
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    borderRadius: 3,
                    boxShadow: 1,
                    p: 2,
                    mb: 2,
                    minHeight: 64,
                    bgcolor: '#fff',
                    transition: 'box-shadow 0.2s, border-color 0.2s',
                    border: '2px solid transparent',
                    '&:hover': {
                      boxShadow: 4,
                      borderColor: '#2563eb', // blue-600
                    },
                  }}
                >
                  <Box sx={{
                    width: 40,
                    height: 40,
                    bgcolor: 'linear-gradient(135deg,#22c55e 0%,#38bdf8 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: 2,
                    boxShadow: '0 2px 8px 0 rgba(34,197,94,0.12)'
                  }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="12" fill="#22c55e" />
                      <path d="M17 9.5L11 15.5L7 11.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Box>
                  <Typography sx={{ fontWeight: 500, fontSize: 18, color: '#23272f', textAlign: 'left' }}>{f.text}</Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </motion.div>
      <Box sx={{ mt: 10 }} />
      <footer style={{
        width: '100%',
        background: 'linear-gradient(90deg, #929292ff 0%, #190036ff 100%)',
        color: '#fff',
        fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
        padding: '32px 0 16px 0',
        bottom: 0,
        marginBottom: 0,
        marginTop: 48,
        textAlign: 'center',
        fontSize: 16,
        letterSpacing: 0.5,
        // position: 'relative',
        boxShadow: '0 -2px 12px 0 rgba(31,38,135,0.08)'
      }}>
        <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 8 }}>PrepBuddy</div>
        <div style={{ marginBottom: 8 }}>
          <a href="/about" style={{ color: '#fff', margin: '0 12px', textDecoration: 'underline', fontWeight: 500 }}>About</a>
          <a href="/contact" style={{ color: '#fff', margin: '0 12px', textDecoration: 'underline', fontWeight: 500 }}>Contact</a>
          <a href="/register" style={{ color: '#fff', margin: '0 12px', textDecoration: 'underline', fontWeight: 500 }}>Register</a>
          <a href="/login" style={{ color: '#fff', margin: '0 12px', textDecoration: 'underline', fontWeight: 500 }}>Login</a>
        </div>
        <div style={{ fontSize: 14, color: '#ffffffff' }}>
          &copy; {new Date().getFullYear()} PrepBuddy. All rights reserved.
        </div>
      </footer>
    </Box>
  );
}
