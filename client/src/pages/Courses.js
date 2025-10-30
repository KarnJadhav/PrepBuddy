



import React from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Box, Grid, Typography, Card, CardContent, Avatar } from '@mui/material';

// List of all possible categories (add more as needed)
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

const Courses = () => {
  const [selected, setSelected] = React.useState(1); // Courses tab
  const navigate = useNavigate();

  const handleCategoryClick = (cat) => {
    navigate(`/category/${encodeURIComponent(cat)}`);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f6f8fc' }}>
      <Sidebar selected={selected} onSelect={setSelected} />
      <Box sx={{ flexGrow: 1, p: { xs: 2, md: 4 } }}>
        <Typography variant="h4" fontWeight={700} mb={1} sx={{ color: '#2d2d4d' }}>Courses</Typography>
        <Grid container spacing={4}>
          {allCategories.map((cat) => (
            <Grid item xs={12} sm={6} md={4} key={cat}>
              <Card
                sx={{
                  borderRadius: 4,
                  boxShadow: '0 4px 16px 0 rgba(31, 38, 135, 0.10)',
                  cursor: 'pointer',
                  bgcolor: '#fff',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'scale(1.04)',
                    boxShadow: '0 12px 40px 0 rgba(31, 38, 135, 0.22)',
                    bgcolor: 'linear-gradient(135deg, #e3eafe 60%, #f6f8fc 100%)',
                  },
                }}
                onClick={() => handleCategoryClick(cat)}
              >
                <CardContent sx={{ display: 'flex', alignItems: 'center', py: 3 }}>
                  <Avatar sx={{ bgcolor: '#e3eafe', color: '#333', mr: 2, fontSize: 32, width: 56, height: 56, boxShadow: 2 }}>
                    {categoryIcons[cat] || '📦'}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5, color: '#2d2d4d' }}>{cat}</Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default Courses;
