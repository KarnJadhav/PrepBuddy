import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Box, Grid, Typography, Card, CardContent, Avatar, Chip, Tooltip, Button, TextField } from '@mui/material';

const allCategories = [
  'Programming & Development',
  'Aptitude & Placement Pre',
  'Professional & Career Skills',
  'Certification & Skill Develo',
  'Academic Support',
  'Group Study & Collaboration',
];

const categoryIcons = {
  'Programming & Development': '💻',
  'Aptitude & Placement Pre': '🧠',
  'Professional & Career Skills': '📋',
  'Certification & Skill Develo': '📝',
  'Academic Support': '📚',
  'Group Study & Collaboration': '🤝',
};

import { courses as mockCourses } from '../data/courses';

// Example descriptions for each category
const categoryDescriptions = {
  'Programming & Development': 'Courses on coding, software engineering, and development skills.',
  'Aptitude & Placement Pre': 'Prepare for aptitude tests and placement exams.',
  'Professional & Career Skills': 'Boost your career with professional skills courses.',
  'Certification & Skill Develo': 'Get certified and develop new skills for your career.',
  'Academic Support': 'Academic help and support resources.',
  'Group Study & Collaboration': 'Collaborate and study in groups for better learning.',
};

const CategoryList = () => {
  const navigate = useNavigate();
  const handleBack = () => {
    navigate('/dashboard');
  };
  const [search, setSearch] = useState('');
  const [notification, setNotification] = useState(null);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('timestamp', 'desc'), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const notif = snapshot.docs[0].data();
        setNotification(notif.message);
        setShowNotification(true);
      } else {
        setNotification(null);
        setShowNotification(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (showNotification && notification) {
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 5000); // 5 seconds
      return () => clearTimeout(timer);
    }
  }, [showNotification, notification]);
  const handleCategoryClick = (cat) => {
    navigate(`/category/${encodeURIComponent(cat)}`);
  };
  // Count courses per category
  const courseCounts = allCategories.reduce((acc, cat) => {
    acc[cat] = mockCourses.filter(c => c.category === cat).length;
    return acc;
  }, {});
  const filteredCategories = allCategories.filter(cat => cat.toLowerCase().includes(search.toLowerCase()));
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'linear-gradient(135deg,#f6f8fc 60%,#e3eafe 100%)', p: { xs: 1, sm: 2, md: 4 } }}>
      {/* Back Button */}
      <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Button
          onClick={handleBack}
          variant="contained"
          sx={{
            borderRadius: 3,
            bgcolor: '#e3eafe',
            color: '#6366f1',
            fontWeight: 700,
            boxShadow: 2,
            px: 2.5,
            py: 1,
            fontSize: 16,
            textTransform: 'none',
          }}
          aria-label="Go back"
        >
          ← Back
        </Button>
        <Typography
          variant="h4"
          fontWeight={900}
          sx={{
            color: '#23272f',
            fontSize: { xs: 24, sm: 32, md: 38 },
            letterSpacing: 1,
            ml: 0
          }}
        >
          Categories
        </Typography>
      </Box>
      {/* Real-time Notification/alert area with auto-hide */}
      {showNotification && notification && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ bgcolor: '#e3eafe', color: '#23232a', px: 3, py: 2, borderRadius: 3, boxShadow: 1, fontWeight: 600, fontSize: 16, transition: 'opacity 0.5s' }}>
            📢 {notification}
          </Box>
        </Box>
      )}
      {/* Removed duplicate Categories header */}
      <Box sx={{ mb: 4, maxWidth: { xs: '100%', sm: 400 }, mx: { xs: 'auto', sm: 0 } }}>
        <TextField
          fullWidth
          variant="outlined"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search categories..."
          sx={{ bgcolor: '#fff', borderRadius: 2, boxShadow: 1 }}
          aria-label="Search categories"
        />
      </Box>
  <Grid container spacing={{ xs: 2, sm: 3, md: 4 }}>
        {filteredCategories.length === 0 ? (
          <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>No categories found.</Typography>
        ) : (
          filteredCategories.map((cat) => (
            <Grid item xs={12} sm={6} md={4} key={cat} sx={{ display: 'flex', alignItems: 'stretch' }}>
              <Tooltip title={categoryDescriptions[cat] || 'Category'} arrow placement="top">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.06 }}
                  transition={{ duration: 0.5, type: 'spring', stiffness: 120 }}
                  style={{ height: '100%' }}
                >
                  <Card
                    sx={{
                      borderRadius: 4,
                      boxShadow: '0 2px 12px 0 rgba(99,102,241,0.10)',
                      cursor: 'pointer',
                      bgcolor: 'linear-gradient(135deg,#e3eafe 60%,#f6f8fc 100%)',
                      border: '1.5px solid #e3eafe',
                      transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s, background 0.2s',
                      '&:hover': {
                        boxShadow: '0 12px 32px 0 rgba(99,102,241,0.18)',
                        bgcolor: 'linear-gradient(135deg,#6366f1 10%,#e3eafe 90%)',
                        borderColor: '#6366f1',
                      },
                      minHeight: { xs: 90, sm: 110, md: 120 },
                      px: { xs: 1, sm: 2, md: 1 },
                      py: { xs: 1, sm: 2, md: 1 },
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    onClick={() => handleCategoryClick(cat)}
                    tabIndex={0}
                    aria-label={categoryDescriptions[cat] || cat}
                  >
                    <CardContent sx={{
                      display: 'flex',
                      alignItems: 'center',
                      py: 0,
                      flexDirection: 'row',
                      textAlign: 'left',
                      width: '100%',
                      gap: 2,
                    }}>
                      <Avatar sx={{ bgcolor: 'linear-gradient(135deg,#e3eafe 60%,#fff 100%)', color: '#6366f1', fontSize: 24, width: 40, height: 40, boxShadow: 2 }}>
                        {categoryIcons[cat] || '📦'}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5, color: '#23272f', fontSize: { xs: 15, sm: 16, md: 17 }, letterSpacing: 0.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cat}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', minWidth: 0 }}>
                        <Chip
                          label={<span style={{ fontWeight: 600, color: '#6366f1' }}>{`${courseCounts[cat]} course${courseCounts[cat] !== 1 ? 's' : ''}`}</span>}
                          color={courseCounts[cat] > 0 ? 'primary' : 'default'}
                          size="small"
                          sx={{ fontWeight: 600, fontSize: { xs: 11, sm: 12 }, bgcolor: courseCounts[cat] > 0 ? '#e3eafe' : '#eee', color: '#6366f1', boxShadow: 1, px: 1.5, py: 0.2, borderRadius: 3 }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              </Tooltip>
            </Grid>
          ))
        )}
      </Grid>
    </Box>
  );
};

export default CategoryList;
