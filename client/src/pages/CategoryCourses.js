import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courses as mockCourses } from '../data/courses';
import { Box, Grid, Typography, Card, CardContent, Button, Chip, Avatar, LinearProgress } from '@mui/material';

const CategoryCourses = () => {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const decodedCategory = decodeURIComponent(categoryName);
  const filteredCourses = mockCourses.filter(course => course.category === decodedCategory);

  const handleCourseClick = (id) => {
    navigate(`/category/${encodeURIComponent(decodedCategory)}/${id}`);
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f6f8fc', p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" fontWeight={700} mb={3} sx={{ color: '#2d2d4d' }}>{decodedCategory} Courses</Typography>
      <Grid container spacing={4}>
        {filteredCourses.length === 0 ? (
          <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>No courses available in this category yet.</Typography>
        ) : (
          filteredCourses.map((course) => {
            const firstVideo = course.lessonsList && course.lessonsList.length > 0 ? course.lessonsList[0].url : null;
            const thumbnail = firstVideo ? `https://img.youtube.com/vi/${firstVideo.split('v=')[1]?.substring(0,11)}/hqdefault.jpg` : '';
            return (
              <Grid item xs={12} md={6} lg={4} key={course.id}>
                <Card
                  sx={{
                    borderRadius: 5,
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-8px) scale(1.03)',
                      boxShadow: '0 16px 40px 0 rgba(31, 38, 135, 0.22)',
                    },
                    bgcolor: '#fff',
                    overflow: 'hidden',
                  }}
                  onClick={() => handleCourseClick(course.id)}
                >
                  <Box sx={{ position: 'relative', height: 180, overflow: 'hidden' }}>
                    <img
                      src={thumbnail}
                      alt={course.title}
                      style={{ width: '100%', height: '180px', objectFit: 'cover', borderTopLeftRadius: 20, borderTopRightRadius: 20, filter: 'brightness(0.92)' }}
                    />
                    <Chip
                      label={course.category}
                      size="small"
                      color="primary"
                      sx={{ position: 'absolute', top: 14, left: 14, zIndex: 2, bgcolor: 'rgba(255,255,255,0.92)', color: '#333', fontWeight: 600, fontSize: 13, boxShadow: 1 }}
                    />
                  </Box>
                  <CardContent sx={{ pt: 2, pb: 2 }}>
                    <Typography variant="h6" fontWeight={800} sx={{ mb: 0.5, color: '#2d2d4d', letterSpacing: 0.2 }}>
                      {course.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={1} sx={{ minHeight: 36 }}>
                      {course.description}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body2" color="primary" sx={{ fontWeight: 600, mr: 1 }}>
                        {course.duration}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 400, ml: 1 }}>
                        {course.lessons} lessons
                      </Typography>
                    </Box>
                    <Button
                      fullWidth
                      variant="contained"
                      sx={{
                        mt: 1,
                        background: 'linear-gradient(90deg, #6a82fb, #fc5c7d)',
                        fontWeight: 700,
                        borderRadius: 2,
                        fontSize: 16,
                        boxShadow: '0 2px 8px 0 rgba(252,92,125,0.08)',
                        textTransform: 'none',
                        py: 1.2,
                        letterSpacing: 0.5,
                        '&:hover': {
                          background: 'linear-gradient(90deg, #fc5c7d, #6a82fb)',
                        },
                      }}
                    >
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            );
          })
        )}
      </Grid>
  <Button sx={{ mt: 4 }} variant="outlined" onClick={() => navigate('/category')}>Back to Categories</Button>
    </Box>
  );
};

export default CategoryCourses;
