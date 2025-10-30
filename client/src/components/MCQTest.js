import React, { useEffect, useState } from "react";
import { Box, Typography, Button, Card, CardContent, FormControl, RadioGroup, FormControlLabel, Radio, CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions, LinearProgress, List, ListItem, ListItemButton } from "@mui/material";

function decodeHtml(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

const MCQTest = ({ amount = 10, category, difficulty, onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [detailedResults, setDetailedResults] = useState(null);
  const [timeLeft, setTimeLeft] = useState(amount * 60); // 1 min per question
  const [showConfirm, setShowConfirm] = useState(false);

  // Timer effect
  useEffect(() => {
    if (!showResult && timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (timeLeft === 0 && !showResult) {
      handleSubmit();
    }
  }, [timeLeft, showResult]);

  // Question/answers effect
  useEffect(() => {
    setLoading(true);
    setError(null);
    import("../data/questions").then((mod) => {
      let filtered = mod.questions;
      // Filter by course/subject for the selected test
      if (category) {
        filtered = filtered.filter(q => q.course === category || q.subject === category);
      }
      // Limit to amount
      if (filtered.length > amount) {
        // Shuffle and pick
        filtered = filtered.sort(() => Math.random() - 0.5).slice(0, amount);
      }
      // Format for MCQTest
      const qs = filtered.map(q => ({
        question: q.question,
        all_answers: q.options,
        correct_answer: q.answer
      }));
      setQuestions(qs);
      setLoading(false);
      if (qs.length === 0) setError("No questions found for this test.");
    }).catch(() => {
      setError("Failed to load questions.");
      setLoading(false);
    });
  }, [amount, category, difficulty]);

  const handleNext = () => {
    // Update answer for current question index
    const newAnswers = [...answers];
    newAnswers[current] = selected;
    setAnswers(newAnswers);
    setSelected("");
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      setShowConfirm(true);
    }
  };

  const handleJump = (idx) => {
    setCurrent(idx);
    setSelected(answers[idx] || "");
  };

  const handleSubmit = () => {
    // Calculate score and detailed results
    let sc = 0;
    const details = questions.map((q, i) => {
      const userAnswer = answers[i];
      const correct = userAnswer === q.correct_answer;
      if (correct) sc++;
      return {
        question: q.question,
        correctAnswer: q.correct_answer,
        userAnswer,
        allAnswers: q.all_answers,
        correct,
      };
    });
    setScore(sc);
    setDetailedResults(details);
    setShowResult(true);
    setShowConfirm(false);
    if (onComplete) onComplete(sc, questions.length, details);
  };

  if (loading) return <Box sx={{ p: 6, textAlign: "center" }}><CircularProgress size={60} /></Box>;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!questions.length) return <Alert severity="info">No questions found.</Alert>;

  if (showResult) {
    const [showDetails, setShowDetails] = useState(false);
    const handleRetake = () => {
      setShowResult(false);
      setAnswers([]);
      setSelected("");
      setCurrent(0);
      setScore(0);
      setDetailedResults(null);
      setTimeLeft(amount * 60);
    };
    return (
      <Box sx={{ p: { xs: 2, md: 6 }, textAlign: "center", minHeight: 500 }}>
        <Card sx={{ maxWidth: 700, mx: "auto", p: 3, borderRadius: 4, boxShadow: 6 }}>
          <Typography variant="h4" fontWeight={800} mb={2} color="primary.main">Test Complete!</Typography>
          <Typography variant="h5" color="success.main" mb={2}>Score: {score} / {questions.length}</Typography>
          <LinearProgress variant="determinate" value={(score / questions.length) * 100} sx={{ height: 10, borderRadius: 5, mb: 3 }} />
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 2 }}>
            <Button variant="outlined" color="primary" sx={{ fontWeight: 700, px: 4 }} onClick={() => setShowDetails((v) => !v)}>
              {showDetails ? 'Hide Score Details' : 'View Score'}
            </Button>
            <Button variant="contained" color="secondary" sx={{ fontWeight: 700, px: 4 }} onClick={handleRetake}>
              Restart Test
            </Button>
          </Box>
          {showDetails && (
            <Box sx={{ textAlign: 'left', mt: 3, maxHeight: 350, overflowY: 'auto', bgcolor: '#f8fafc', borderRadius: 3, p: 2 }}>
              {detailedResults && detailedResults.map((res, idx) => (
                <Box key={idx} sx={{ mb: 2, p: 2, borderRadius: 2, bgcolor: res.correct ? '#e6fcf5' : '#fff0f0' }}>
                  <Typography fontWeight={600} mb={0.5}>
                    Q{idx + 1}: {decodeHtml(res.question)}
                  </Typography>
                  <Typography fontSize={15} mb={0.5}>
                    Your answer: <b style={{ color: res.correct ? '#2b8a3e' : '#e03131' }}>{res.userAnswer ? decodeHtml(res.userAnswer) : <i>Not answered</i>}</b>
                  </Typography>
                  {!res.correct && (
                    <Typography fontSize={15} mb={0.5}>
                      Correct answer: <b style={{ color: '#1976d2' }}>{decodeHtml(res.correctAnswer)}</b>
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                    {res.allAnswers.map((ans, i) => (
                      <span key={i} style={{
                        padding: '2px 8px',
                        borderRadius: 8,
                        background: ans === res.correctAnswer ? '#d0ebff' : '#f1f3f5',
                        color: ans === res.correctAnswer ? '#1976d2' : '#495057',
                        fontWeight: ans === res.userAnswer ? 700 : 400,
                      }}>{decodeHtml(ans)}</span>
                    ))}
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </Card>
      </Box>
    );
  }

  // Exam header and navigation
  const q = questions[current];
  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  return (
    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: 600, bgcolor: '#f7faff', borderRadius: 4, p: { xs: 1, md: 4 } }}>
      {/* Sidebar navigation */}
      <Box sx={{ minWidth: 90, bgcolor: '#fff', borderRadius: 3, boxShadow: 2, p: 2, mr: { md: 4 }, mb: { xs: 2, md: 0 }, alignSelf: 'flex-start', display: { xs: 'none', md: 'block' } }}>
        <Typography fontWeight={700} mb={1} color="primary">Questions</Typography>
        <List dense>
          {questions.map((_, idx) => (
            <ListItem key={idx} disablePadding>
              <ListItemButton selected={idx === current} onClick={() => handleJump(idx)} sx={{ borderRadius: 2, bgcolor: answers[idx] ? '#e6fcf5' : undefined }}>
                <Typography fontWeight={700} color={idx === current ? 'primary' : answers[idx] ? 'success.main' : 'text.secondary'}>
                  {idx + 1}
                </Typography>
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
      {/* Main exam area */}
      <Box sx={{ flex: 1, bgcolor: '#fff', borderRadius: 3, boxShadow: 3, p: { xs: 2, md: 5 }, minWidth: 0 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="h5" fontWeight={800} color="primary.main">Exam Mode</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Box sx={{
              bgcolor: timeLeft < 60 ? 'linear-gradient(90deg,#fff0f6,#ffe066)' : 'linear-gradient(90deg,#d0ebff,#b2f2ff)',
              px: 3, py: 1.5, borderRadius: 3, fontWeight: 900, fontSize: 26, boxShadow: 3,
              color: timeLeft < 60 ? '#e03131' : '#1976d2',
              border: timeLeft < 60 ? '2px solid #e03131' : '2px solid #1976d2',
              letterSpacing: 2,
              minWidth: 170,
              textAlign: 'center',
              transition: 'all 0.3s',
              animation: timeLeft < 15 ? 'blinker 1s linear infinite' : undefined
            }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: '#495057' }}>Time Left</span><br />
              <span style={{ fontSize: 36, fontWeight: 900 }}>{mins}:{secs.toString().padStart(2, '0')}</span>
            </Box>
            <Box sx={{ bgcolor: '#f1f3f5', px: 2, py: 1, borderRadius: 2, fontWeight: 700, fontSize: 18 }}>
              {current + 1} / {questions.length}
            </Box>
          </Box>
        </Box>
        <LinearProgress variant="determinate" value={((current + 1) / questions.length) * 100} sx={{ mb: 3, height: 8, borderRadius: 5 }} />
        {/* Question */}
        <Typography variant="h6" fontWeight={700} mb={2} color="text.primary">Q{current + 1}. {decodeHtml(q.question)}</Typography>
        <FormControl component="fieldset" sx={{ width: '100%' }}>
          <RadioGroup
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            {q.all_answers.map((ans, idx) => (
              <FormControlLabel
                key={idx}
                value={ans}
                control={<Radio sx={{ color: '#1976d2' }} />}
                label={<span style={{ fontSize: 18 }}>{decodeHtml(ans)}</span>}
                sx={{ mb: 1.5, borderRadius: 2, bgcolor: selected === ans ? '#e3f0ff' : '#f8fafc', px: 2, py: 1, boxShadow: selected === ans ? 2 : 0, transition: 'all 0.2s' }}
              />
            ))}
          </RadioGroup>
        </FormControl>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            variant="outlined"
            disabled={current === 0}
            onClick={() => setCurrent(current - 1)}
            sx={{ fontWeight: 700, px: 4, py: 1.2 }}
          >
            Previous
          </Button>
          <Button
            variant="contained"
            sx={{ fontWeight: 700, px: 4, py: 1.2 }}
            disabled={!selected}
            onClick={handleNext}
          >
            {current + 1 === questions.length ? "Submit" : "Next"}
          </Button>
        </Box>
        {/* Confirm submit dialog */}
        <Dialog open={showConfirm} onClose={() => setShowConfirm(false)}>
          <DialogTitle>Submit Test?</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to submit your answers? You cannot change them after submission.</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowConfirm(false)}>Cancel</Button>
            <Button onClick={handleSubmit} variant="contained" color="primary">Submit</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default MCQTest;
