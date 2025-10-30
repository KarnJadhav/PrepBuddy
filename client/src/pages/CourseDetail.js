// Helper to robustly convert any YouTube URL to embed format
function getYouTubeEmbedUrl(url) {
  if (!url) {
    return '';
  }
  // Match both youtu.be and youtube.com URLs
  const regex = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/))([\w-]{11})/;
  const match = url.match(regex);
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  // Fallback: try to extract v= param
  try {
    const urlObj = new URL(url);
    const v = urlObj.searchParams.get('v');
    if (v) {
      return `https://www.youtube.com/embed/${v}`;
    }
  } catch (e) {
    // Ignore errors
  }
  return '';
}

import React, { useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { notesData } from '../data/notes';
import { Box, Typography, Avatar, LinearProgress, Button, CircularProgress } from '@mui/material';
import { useParams } from 'react-router-dom';
import { useCourseProgress } from '../hooks/useCourseProgress';
import { useAuth } from '../context/AuthContext';

// ...existing code...

import { courses as mockCourses } from '../data/courses';

const CourseDetail = () => {
  const navigate = useNavigate();
  const { categoryName, id } = useParams();
  const course = mockCourses.find((c) => c.id === id);

  const [selectedLesson, setSelectedLesson] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { user } = useAuth();
  const { completedLessons = [], markLessonComplete = () => {}, loading = false } = user ? useCourseProgress(course?.id, course?.lessonsList?.length || 0) : {};

  if (!course) return <Typography>Course not found.</Typography>;
  if (!user) return <Box sx={{ p: 4, textAlign: 'center' }}><Typography>Please log in to track your progress.</Typography></Box>;
  if (loading) return <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>;

  const completedCount = completedLessons.length;
  const progress = course?.lessonsList?.length ? Math.round((completedCount / course.lessonsList.length) * 100) : 0;
  const nextLessonIdx = selectedLesson + 1 < (course?.lessonsList?.length || 0) ? selectedLesson + 1 : null;
  const nextLesson = nextLessonIdx !== null ? course.lessonsList[nextLessonIdx] : null;
  // Placeholder streak logic
  const streak = 17; // Replace with real streak logic if available

  return (
    <Box sx={{ p: { xs: 1, md: 3 }, minHeight: '100vh', bgcolor: 'linear-gradient(135deg, #e0e7ff 0%, #f7f9fc 100%)' }}>
      <Button
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2, fontWeight: 600, borderRadius: 2, color: '#23232a', borderColor: '#d1d5db', background: 'rgba(255,255,255,0.8)', px: 2, py: 1, fontSize: 16, boxShadow: 2, backdropFilter: 'blur(6px)', '&:hover': { background: '#e0e7ff', borderColor: '#6366f1', color: '#6366f1' } }}
        onClick={() => navigate(`/category/${encodeURIComponent(categoryName)}`)}
      >
        Back
      </Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '340px 1fr' }, gap: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto', alignItems: 'flex-start' }}>
        {/* Sidebar: Progress and Info Cards */}
        <Box sx={{ width: '100%', maxWidth: { xs: '100%', md: 340 }, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
            {/* Circular Progress */}
            <Box sx={{ bgcolor: '#f5faff', borderRadius: 4, p: 2, textAlign: 'center', boxShadow: 1 }}>
              <Typography fontWeight={700} fontSize={16} mb={1}>Course Progress</Typography>
              <Box sx={{ position: 'relative', display: 'inline-block', mb: 1 }}>
                <CircularProgress variant="determinate" value={progress} size={70} thickness={6} sx={{ color: '#6366f1', background: '#e3eafe', borderRadius: '50%' }} />
                <Box sx={{ position: 'absolute', top: 0, left: 0, width: 70, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography fontWeight={700} fontSize={18} color="#23232a">{progress}%</Typography>
                </Box>
              </Box>
            </Box>
            {/* Lessons Completed */}
            <Box sx={{ bgcolor: '#f5faff', borderRadius: 4, p: 2, textAlign: 'center', boxShadow: 1 }}>
              <Typography fontWeight={700} fontSize={16} mb={1}>Lessons Completed</Typography>
              <Typography fontWeight={700} fontSize={22} color="#22c55e">{completedCount} <span style={{ fontWeight: 400, fontSize: 15 }}>/ {course.lessonsList.length}</span></Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
            {/* Next Lesson */}
            <Box sx={{ bgcolor: '#f5faff', borderRadius: 4, p: 2, textAlign: 'center', boxShadow: 1 }}>
              <Typography fontWeight={700} fontSize={16} mb={1}>Next Lesson</Typography>
              <Typography fontWeight={600} fontSize={15} color="#6366f1">{nextLesson ? nextLesson.title : 'Completed All'}</Typography>
            </Box>
            {/* Streak */}
            <Box sx={{ bgcolor: '#f5faff', borderRadius: 4, p: 2, textAlign: 'center', boxShadow: 1 }}>
              <Typography fontWeight={700} fontSize={16} mb={1}>My Streak</Typography>
              <Typography fontWeight={700} fontSize={22} color="#f59e42">{streak}</Typography>
            </Box>
          </Box>
          {/* All Lessons Vertical List */}
          <Box sx={{ bgcolor: 'rgba(255,255,255,0.95)', borderRadius: 6, p: 2, boxShadow: 2, maxHeight: { xs: 220, sm: 320 }, overflowY: 'auto', border: '1px solid #e0e7ff', backdropFilter: 'blur(8px)' }}>
            <Typography fontWeight={700} mb={2} fontSize={16} color="#23232a">All Lessons</Typography>
            {course.lessonsList.map((lesson, idx) => (
              <Box
                key={lesson.url}
                onClick={() => setSelectedLesson(idx)}
                sx={{
                  display: 'flex', alignItems: 'center', mb: 1, p: 1, borderRadius: 2, cursor: 'pointer',
                  bgcolor: selectedLesson === idx ? 'linear-gradient(90deg, #e0e7ff 0%, #6366f1 100%)' : 'transparent',
                  color: selectedLesson === idx ? '#23232a' : '#23232a',
                  boxShadow: selectedLesson === idx ? 2 : 0,
                  border: selectedLesson === idx ? '1px solid #6366f1' : '1px solid transparent',
                  fontSize: 15,
                  transition: 'background 0.2s, color 0.2s',
                }}
              >
                <Avatar sx={{ width: 28, height: 28, bgcolor: completedLessons.includes(idx) ? '#22c55e' : '#6366f1', fontSize: 15, mr: 2 }}>{idx + 1}</Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography fontWeight={selectedLesson === idx ? 700 : 500} fontSize={15} color="#23232a">{lesson.title}</Typography>
                  <Typography fontSize={13} color="#64748b">{lesson.duration}</Typography>
                </Box>
                <Typography fontSize={13} color="#94a3b8">{completedLessons.includes(idx) ? '✔️' : '▶️'}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
        {/* Main Lesson Area */}
        <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
            <Avatar src={course.image || undefined} sx={{ width: 56, height: 56, boxShadow: 2, bgcolor: '#6366f1', fontSize: 32 }}>{course.title[0]}</Avatar>
            <Box>
              <Typography variant="h4" fontWeight={700} sx={{ color: '#23232a', letterSpacing: 0.5, fontSize: { xs: 22, md: 32 } }}>{course.title}</Typography>
              <Typography color="#475569" sx={{ fontSize: { xs: 15, md: 17 } }}>{course.description}</Typography>
            </Box>
          </Box>
          <Box sx={{ bgcolor: 'rgba(255,255,255,0.95)', borderRadius: 6, mb: 3, p: 0, boxShadow: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: { xs: 180, md: 340 }, border: '1px solid #e0e7ff', backdropFilter: 'blur(12px)', position: 'relative', overflow: 'hidden', width: '100%' }}>
            <Box sx={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, background: 'linear-gradient(120deg, #6366f1 0%, #e0e7ff 100%)', opacity: 0.10 }} />
            {/* Embedded YouTube Player or Thumbnail */}
            {showVideo ? (
              <iframe
                width="100%"
                height={window.innerWidth < 600 ? 180 : 320}
                src={getYouTubeEmbedUrl(course.lessonsList[selectedLesson].url) + '?autoplay=1'}
                title={course.lessonsList[selectedLesson].title}
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ borderRadius: 16, background: '#181c23', boxShadow: '0 4px 16px rgba(60,60,120,0.10)', zIndex: 1, width: '100%' }}
              />
            ) : (
              <Box sx={{ position: 'relative', width: '100%', height: window.innerWidth < 600 ? 180 : 320, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#181c23', borderRadius: 16, boxShadow: '0 4px 16px rgba(60,60,120,0.10)', zIndex: 1 }}>
                <img
                  src={`https://img.youtube.com/vi/${getYouTubeEmbedUrl(course.lessonsList[selectedLesson].url).split('/embed/')[1]}/hqdefault.jpg`}
                  alt={course.lessonsList[selectedLesson].title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 16, filter: 'brightness(0.95)' }}
                />
                <Button
                  variant="contained"
                  sx={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', borderRadius: '50%', minWidth: 0, width: 64, height: 64, background: 'linear-gradient(90deg, #6366f1, #fc5c7d)', boxShadow: 3, fontSize: 32, color: '#fff', zIndex: 2 }}
                  onClick={() => setShowVideo(true)}
                >
                  ▶
                </Button>
              </Box>
            )}
            <Box sx={{ mt: 2, zIndex: 2, position: 'relative', textAlign: 'center' }}>
              <Typography variant="h6" color="#23232a" fontWeight={700} sx={{ fontSize: { xs: 16, md: 20 } }}>{course.lessonsList[selectedLesson].title}</Typography>
              <Typography color="#64748b" sx={{ fontSize: { xs: 13, md: 15 } }}>Duration: {course.lessonsList[selectedLesson].duration}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}>
              <Button variant="contained" color="primary" sx={{ fontWeight: 700, px: 4, borderRadius: 2, fontSize: 16 }} onClick={() => setShowVideo(true)}>Start Lesson</Button>
              {nextLesson && (
                <Button
                  variant="outlined"
                  color="secondary"
                  sx={{ fontWeight: 700, px: 4, borderRadius: 2, fontSize: 16 }}
                  onClick={() => {
                    setSelectedLesson(nextLessonIdx);
                    setShowVideo(true);
                  }}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
          <Box sx={{ bgcolor: 'rgba(255,255,255,0.95)', borderRadius: 6, p: { xs: 2, md: 3 }, boxShadow: 2, mb: 2, border: '1px solid #e0e7ff', backdropFilter: 'blur(8px)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" fontWeight={700} sx={{ color: '#23232a', fontSize: { xs: 16, md: 20 } }}>{course.lessonsList[selectedLesson].title}</Typography>
              <Box sx={{ mx: 1, color: '#94a3b8' }}>•</Box>
              <Typography variant="body2" color="#475569" sx={{ fontWeight: 600, fontSize: { xs: 13, md: 15 } }}>4.8 <span style={{ color: '#fbbf24', fontWeight: 700 }}>★</span> (234 reviews)</Typography>
            </Box>
            {/* Downloadable Notes Section */}
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1" fontWeight={700} mb={1} sx={{ fontSize: { xs: 14, md: 16 } }}>Downloadable Notes & Resources</Typography>
              {notesData[course.id]?.length > 0 ? (
                notesData[course.id].map((note) => (
                  <Button
                    key={note.file}
                    variant="contained"
                    color="success"
                    href={note.file}
                    target="_blank"
                    download
                    sx={{ mb: 1, mr: 1, boxShadow: 1, fontSize: { xs: 13, md: 15 }, py: { xs: 0.5, md: 1 } }}
                  >
                    {note.name}
                  </Button>
                ))
              ) : (
                <Typography color="#64748b" sx={{ fontSize: { xs: 13, md: 15 } }}>No notes/resources available for this course.</Typography>
              )}
            </Box>
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', color: 'success.main', fontWeight: 700 }}>
              {completedLessons.includes(selectedLesson) ? (
                <><span style={{ fontSize: 20 }}>✔️</span> Completed</>
              ) : (
                <Button size="small" variant="outlined" color="success" onClick={() => markLessonComplete(selectedLesson)} sx={{ fontSize: { xs: 13, md: 15 }, py: { xs: 0.5, md: 1 } }}>
                  Mark as Complete
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default CourseDetail;