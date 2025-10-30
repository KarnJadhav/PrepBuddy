import React, { useState, useEffect } from "react";
import { exams } from "../data/exams";
import { questions } from "../data/questions";
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Description from '@mui/icons-material/Description';
import Replay from '@mui/icons-material/Replay';
import CloseIcon from '@mui/icons-material/Close';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DescriptionIcon from '@mui/icons-material/Description';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite';
import MCQTest from '../components/MCQTest';
import { motion } from 'framer-motion';

const difficultyColor = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'error',
};

const Tests = () => {
  const [userProgress, setUserProgress] = useState({});
  const [dashboardStats, setDashboardStats] = useState({});
  const [open, setOpen] = useState(false);
  const [activeExam, setActiveExam] = useState(null);
  const [viewResultExam, setViewResultExam] = useState(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Load user progress from localStorage in real time
  useEffect(() => {
    const getUserProgress = () => {
      try {
        return JSON.parse(localStorage.getItem("userExamProgress") || "{}") || {};
      } catch {
        return {};
      }
    };
    setUserProgress(getUserProgress());
  }, [open, viewResultExam]);

  // Update dashboard stats in real time
  useEffect(() => {
    const getExamStatus = (exam) => {
      const progress = userProgress[exam.id];
      if (!progress) return "Available";
      if (progress.status === "Completed") return "Completed";
      if (progress.status === "In Progress") return "In Progress";
      return "Available";
    };
    const getExamScore = (exam) => {
      const progress = userProgress[exam.id];
      return progress && progress.score != null ? progress.score : null;
    };
    const getExamAttempts = (exam) => {
      const progress = userProgress[exam.id];
      return progress && progress.attempts ? progress.attempts : 0;
    };
    const availableTests = exams.filter(e => getExamStatus(e) === "Available").length;
    const inProgressTests = exams.filter(e => getExamStatus(e) === "In Progress").length;
    const completedTests = exams.filter(e => getExamStatus(e) === "Completed").length;
    const completedExamObjs = exams.filter(e => getExamStatus(e) === "Completed" && getExamScore(e) !== null);
    const avgScore = completedExamObjs.length ? `${Math.round(completedExamObjs.reduce((a, b) => a + getExamScore(b), 0) / completedExamObjs.length)}%` : "-";
    const totalAttemptsUsed = exams.reduce((sum, e) => sum + getExamAttempts(e), 0);
    const totalMaxAttempts = exams.reduce((sum, e) => sum + (e.maxAttempts || 0), 0);
    // Example achievements: first test, high score, all tests tried
    const achievementsArr = [];
    if (completedTests > 0) achievementsArr.push("First Test Completed");
    if (completedExamObjs.some(e => getExamScore(e) >= 80)) achievementsArr.push("Scored 80%+ in a Test");
    if (completedTests === exams.length) achievementsArr.push("All Tests Completed");
    setDashboardStats({
      available: availableTests,
      completed: completedTests,
      attemptsUsed: totalAttemptsUsed,
      maxAttempts: totalMaxAttempts,
      achievements: achievementsArr.length,
      achievementsArr,
    });
  }, [userProgress, open, viewResultExam]);

  // Save user progress to localStorage
  const saveUserProgress = (progress) => {
    setUserProgress(progress);
    localStorage.setItem("userExamProgress", JSON.stringify(progress));
  };

  // Compute dynamic status and score for each exam
  const getExamStatus = (exam) => {
    const progress = userProgress[exam.id];
    if (!progress) return "Available";
    if (progress.status === "Completed") return "Completed";
    if (progress.status === "In Progress") return "In Progress";
    return "Available";
  };
  const getExamScore = (exam) => {
    const progress = userProgress[exam.id];
   return progress && progress.score != null ? progress.score : null;
  };
  const getExamAttempts = (exam) => {
    const progress = userProgress[exam.id];
    return progress && progress.attempts ? progress.attempts : 0;
  };

  // Dashboard stats
  const availableTests = exams.filter(e => getExamStatus(e) === "Available").length;
  const inProgressTests = exams.filter(e => getExamStatus(e) === "In Progress").length;
  const completedTests = exams.filter(e => getExamStatus(e) === "Completed").length;
  const completedExamObjs = exams.filter(e => getExamStatus(e) === "Completed" && getExamScore(e) !== null);
  const avgScore = completedExamObjs.length ? `${Math.round(completedExamObjs.reduce((a, b) => a + getExamScore(b), 0) / completedExamObjs.length)}%` : "-";
  const totalAttemptsUsed = exams.reduce((sum, e) => sum + getExamAttempts(e), 0);
  const totalMaxAttempts = exams.reduce((sum, e) => sum + (e.maxAttempts || 0), 0);
  // Example achievements: first test, high score, all tests tried
  const achievementsArr = [];
  if (completedTests > 0) achievementsArr.push("First Test Completed");
  if (completedExamObjs.some(e => getExamScore(e) >= 80)) achievementsArr.push("Scored 80%+ in a Test");
  if (completedTests === exams.length) achievementsArr.push("All Tests Completed");
  const achievements = achievementsArr.length;

  const handleStart = (exam, isRetake = false) => {
    setActiveExam(exam);
    setShowInstructions(true);
  };

  const handleStartConfirmed = () => {
    // Mark as in progress, but do NOT increment attempts here
    const progress = { ...userProgress };
    progress[activeExam.id] = {
      ...(progress[activeExam.id] || {}),
      status: "In Progress",
      // attempts will be incremented after submission
    };
    saveUserProgress(progress);
    setShowInstructions(false);
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
    setActiveExam(null);
  };
  const handleComplete = (score, total, details) => {
    // Mark as completed and increment attempts here
    const progress = { ...userProgress };
    const prevAttempts = getExamAttempts(activeExam);
    progress[activeExam.id] = {
      status: "Completed",
      score: Math.round((score / total) * 100),
      attempts: prevAttempts + 1,
      lastResult: { score, total, details },
    };
    saveUserProgress(progress);
    setOpen(false);
    setActiveExam(null);
    setViewResultExam(activeExam);
  };
  const handleViewResults = (exam) => {
    setViewResultExam(exam);
  };
  // ...existing code...
  const handleCloseResults = () => {
    setViewResultExam(null);
  };


  // Determine which exams have questions
  const examHasQuestions = (exam) => {
    if (exam.subject === "Operating Systems") {
      return questions.filter(q => q.course === "OS").length > 0;
    }
    // For other subjects, always false (until you add questions)
    return false;
  };

  // Mark exams with no questions as In Progress (locked)
  const filteredExams = exams
    .map(exam => {
      if (!examHasQuestions(exam)) {
        return { ...exam, status: "In Progress", locked: true };
      }
      return { ...exam, locked: false };
    })
    .filter((exam) => {
      const matchesSearch = exam.title.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === "All" || getExamStatus(exam) === filter;
      // Only show OS test if only OS questions exist
      if (questions.every(q => q.course === "OS")) {
        return exam.subject === "Operating Systems" && matchesSearch && matchesFilter;
      }
      return matchesSearch && matchesFilter;
    });

  // ...existing code... (dashboard stats are now defined above for the new dashboard)

  return (
    <Box sx={{ bgcolor: '#f8f9fb', minHeight: '100vh', py: { xs: 2, sm: 3, md: 4 } }}>
      <Box sx={{ width: '100%', maxWidth: 1100, mx: 'auto', px: { xs: 1, sm: 2, md: 4 } }}>
        <Typography variant="h3" fontWeight={700} sx={{ mb: { xs: 2, sm: 1 } }}>Mock Tests</Typography>
        <Typography variant="subtitle1" sx={{ mb: { xs: 2, sm: 3 }, color: '#555' }}>
          Practice and improve your knowledge
        </Typography>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {exams.map((exam, idx) => {
            const status = getExamStatus(exam);
            const score = getExamScore(exam);
            return (
              <Grid item xs={12} key={exam.id}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <Card sx={{ borderRadius: 3, boxShadow: '0 2px 12px 0 rgba(31,38,135,0.08)', p: 0, width: '100%' }}>
                    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, py: { xs: 1, sm: 2 }, flexWrap: { xs: 'wrap', sm: 'nowrap' } }}>
                      <Box sx={{ bgcolor: status === 'Completed' ? '#e6f9f0' : '#eaf2ff', borderRadius: 2, p: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: { xs: 48, sm: 64 }, minHeight: { xs: 48, sm: 64 } }}>
                        {status === 'Completed' ? <CheckCircle sx={{ fontSize: { xs: 32, sm: 40 }, color: '#22c55e' }} /> : <Description sx={{ fontSize: { xs: 32, sm: 40 }, color: '#3b82f6' }} />}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ mb: 0.5, fontSize: { xs: 16, sm: 18 } }}>{exam.title}</Typography>
                        <Typography variant="body2" sx={{ color: '#666', mb: 1, fontSize: { xs: 14, sm: 16 } }}>{exam.subject}</Typography>
                        <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap', mb: 1 }}>
                          <Typography variant="body2" sx={{ color: '#555', fontSize: { xs: 13, sm: 15 } }}>⏱ {exam.duration} mins</Typography>
                          <Typography variant="body2" sx={{ color: '#555', fontSize: { xs: 13, sm: 15 } }}>📝 {exam.questions} questions</Typography>
                          <Chip label={exam.difficulty} color={difficultyColor[exam.difficulty]} size="small" sx={{ fontWeight: 600, fontSize: { xs: 12, sm: 14 } }} />
                        </Box>
                      </Box>
                      {status === 'Completed' && score != null && (
                        <Chip label={`Completed - ${score}%`} color="success" size="small" sx={{ fontWeight: 600, bgcolor: '#22c55e', color: '#fff', mr: { xs: 0, sm: 2 }, fontSize: { xs: 12, sm: 14 } }} />
                      )}
                      <motion.div whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.96 }} style={{ width: 'auto' }}>
                        <Button
                          variant="contained"
                          color={status === 'Completed' ? 'inherit' : 'primary'}
                          startIcon={status === 'Completed' ? <Replay /> : null}
                          sx={{
                            minWidth: { xs: 80, sm: 100 },
                            fontWeight: 700,
                            fontSize: { xs: 13, sm: 15 },
                            px: 2.5,
                            py: 1,
                            borderRadius: 50,
                            boxShadow: '0 2px 12px 0 rgba(79,140,255,0.18)',
                            background: status === 'Completed' ? '#f3f4f6' : 'linear-gradient(90deg,#4f8cff,#2563eb)',
                            color: status === 'Completed' ? '#23232a' : '#fff',
                            transition: 'all 0.2s',
                            '&:hover': {
                              background: status === 'Completed' ? '#e0e7ff' : 'linear-gradient(90deg,#2563eb,#4f8cff)',
                              boxShadow: '0 6px 20px 0 rgba(79,140,255,0.28)',
                            },
                            letterSpacing: 1,
                            textTransform: 'uppercase',
                            border: status === 'Completed' ? '1px solid #e0e7ff' : 'none',
                            outline: 'none',
                          }}
                          onClick={() => handleStart(exam)}
                        >
                          {status === 'Completed' ? 'Retake' : 'Start Test'}
                        </Button>
                      </motion.div>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      {/* Test History Section */}
      {/* Test History section removed as requested */}
      {/* Test Instructions Modal */}
      <Dialog open={showInstructions} onClose={() => setShowInstructions(false)} maxWidth="xs" fullWidth>
        <DialogContent sx={{ p: 3, position: 'relative' }}>
          <IconButton onClick={() => setShowInstructions(false)} sx={{ position: 'absolute', top: 8, right: 8 }}>
            <CloseIcon />
          </IconButton>
          {activeExam && (
            <>
              <Typography variant="h5" fontWeight={700} mb={2}>{activeExam.title}</Typography>
              <Grid container spacing={2} mb={2}>
                <Grid item xs={4} sx={{ textAlign: 'center' }}>
                  <Box sx={{ bgcolor: '#f1f5ff', borderRadius: 2, p: 2 }}>
                    <AccessTimeIcon sx={{ color: '#2563eb', fontSize: 32, mb: 1 }} />
                    <Typography variant="h6" fontWeight={700}>{activeExam.duration}</Typography>
                    <Typography fontSize={13} color="text.secondary">Minutes</Typography>
                  </Box>
                </Grid>
                <Grid item xs={4} sx={{ textAlign: 'center' }}>
                  <Box sx={{ bgcolor: '#f1f5ff', borderRadius: 2, p: 2 }}>
                    <DescriptionIcon sx={{ color: '#7c3aed', fontSize: 32, mb: 1 }} />
                    <Typography variant="h6" fontWeight={700}>{activeExam.questions}</Typography>
                    <Typography fontSize={13} color="text.secondary">Questions</Typography>
                  </Box>
                </Grid>
                <Grid item xs={4} sx={{ textAlign: 'center' }}>
                  <Box sx={{ bgcolor: '#f1f5ff', borderRadius: 2, p: 2 }}>
                    <TrendingUpIcon sx={{ color: '#f59e42', fontSize: 32, mb: 1 }} />
                    <Typography variant="h6" fontWeight={700}>{activeExam.difficulty}</Typography>
                    <Typography fontSize={13} color="text.secondary">Difficulty</Typography>
                  </Box>
                </Grid>
              </Grid>
              <Typography fontWeight={700} mb={1}>Test Instructions</Typography>
              <Box component="ul" sx={{ pl: 3, mb: 3 }}>
                <li>You have {activeExam.duration} minutes to complete the test</li>
                <li>Each question carries equal marks</li>
                <li>You can review and change answers before submission</li>
                <li>Results will be shown immediately after submission</li>
              </Box>
              <Button variant="contained" color="primary" fullWidth sx={{ fontWeight: 700, fontSize: 16, py: 1.5 }} onClick={handleStartConfirmed} startIcon={<PlayCircleFilledWhiteIcon />}>Start Test Now</Button>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* MCQTest Modal: Show when test is started */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogContent sx={{ p: 0 }}>
          {activeExam && (
            <MCQTest
              amount={activeExam.questions}
              category={activeExam.subject}
              difficulty={activeExam.difficulty}
              onComplete={handleComplete}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Test Review Modal: Show after test is completed */}
      <Dialog open={!!viewResultExam} onClose={handleCloseResults} maxWidth="md" fullWidth>
        <DialogContent sx={{ p: 3, position: 'relative' }}>
          <IconButton onClick={handleCloseResults} sx={{ position: 'absolute', top: 8, right: 8 }}>
            <CloseIcon />
          </IconButton>
          {viewResultExam && userProgress[viewResultExam.id] && userProgress[viewResultExam.id].lastResult && (
            <>
              <Typography variant="h4" fontWeight={700} mb={2} color="primary">Test Review: {viewResultExam.title}</Typography>
              <Typography variant="h6" fontWeight={600} mb={1}>Score: {userProgress[viewResultExam.id].lastResult.score} / {userProgress[viewResultExam.id].lastResult.total} ({userProgress[viewResultExam.id].score}%)</Typography>
              <Box sx={{ mb: 3 }}>
                {userProgress[viewResultExam.id].lastResult.details && userProgress[viewResultExam.id].lastResult.details.map((q, idx) => (
                  <Box key={idx} sx={{ mb: 2, p: 2, borderRadius: 2, bgcolor: q.correct ? '#e6fcf5' : '#fff0f0', boxShadow: 1 }}>
                    <Typography fontWeight={700} mb={0.5}>Q{idx + 1}. {q.question}</Typography>
                    <Typography fontSize={15} mb={0.5}>
                      Your answer: <b style={{ color: q.correct ? '#2b8a3e' : '#e03131' }}>{q.userAnswer ? q.userAnswer : <i>Not answered</i>}</b>
                    </Typography>
                    {!q.correct && (
                      <Typography fontSize={15} mb={0.5}>
                        Correct answer: <b style={{ color: '#1976d2' }}>{q.correctAnswer}</b>
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>
            </>
          )}
        </DialogContent>
      </Dialog>

    </Box>
  );
};

export default Tests;
