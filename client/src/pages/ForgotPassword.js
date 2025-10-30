import React, { useState } from 'react';
import { Box, Container, Paper, Typography, TextField, Button, Alert } from '@mui/material';
import { motion } from 'framer-motion';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    if (!email) {
      setStatus({ type: 'error', message: 'Please enter your email address.' });
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setStatus({ type: 'success', message: 'Password reset email sent. Check your inbox (and spam).' });
      setEmail('');
    } catch (err) {
      console.error('Password reset error:', err);
      // Friendly error messages
      let message = 'Failed to send reset email. Please try again.';
      if (err.code === 'auth/user-not-found') message = 'No account found with this email.';
      if (err.code === 'auth/invalid-email') message = 'Please enter a valid email address.';
      setStatus({ type: 'error', message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2, background: 'linear-gradient(135deg,#f5f7ff 0%,#e6f0ff 100%)' }}>
      <Container maxWidth="sm">
        <motion.div initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90 }}>
          <Paper elevation={6} sx={{ p: 4, borderRadius: 3 }}>
            <Typography variant="h5" component="h1" sx={{ mb: 1 }}>Forgot password</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Enter your account email and we'll send instructions to reset your password.</Typography>

            {status.message && <Alert severity={status.type === 'error' ? 'error' : 'success'} sx={{ mb: 2 }}>{status.message}</Alert>}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <TextField label="Email" type="email" fullWidth margin="normal" value={email} onChange={e => setEmail(e.target.value)} required />
              <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }} disabled={loading}>{loading ? 'Sending...' : 'Send reset email'}</Button>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
