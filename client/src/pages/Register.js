

import React, { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  InputAdornment,
  IconButton,
  Alert,
  Paper,
  Avatar,
  CircularProgress,
  Link as MuiLink
} from '@mui/material';
// Use inline motion SVG as a lightweight animated illustration (no external Lottie dependency)
import { motion } from 'framer-motion';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../firebase';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

// More pronounced "throw-in" variants: elements come from above/side with rotation and spring for a playful feel
const cardVariant = {
  hidden: { opacity: 0, y: -200, rotate: -12 },
  visible: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 80, damping: 12, duration: 0.6 } }
};

const inputVariant = (i) => ({
  hidden: { opacity: 0, y: -160 - i * 20, rotate: -18 + i * 4 },
  visible: { opacity: 1, y: 0, rotate: 0, transition: { delay: 0.08 * i, type: 'spring', stiffness: 120, damping: 14 } }
});

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!name || !email || !password || !confirmPassword) {
      setError('Please fill all fields');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password should be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      setSuccess('Registration successful! Redirecting to dashboard...');
      // small delay to show success message then redirect
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 900);
      setName(''); setEmail(''); setPassword(''); setConfirmPassword('');
    } catch (err) {
      console.error('Firebase registration error:', err);
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #fff7f0 0%, #fff0f6 100%)',
      p: 2
    }}>
      <Container maxWidth="lg">
        <motion.div initial="hidden" animate="visible">
          <Paper elevation={8} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4, alignItems: 'center' }}>
              {/* Left: Lottie animation */}
              <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
                <motion.div initial={{ x: -220, rotate: -12, opacity: 0 }} animate={{ x: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 12 }}>
                  <Box sx={{ width: { xs: 220, sm: 320 }, height: { xs: 180, sm: 260 } }}>
                    <Box component={motion.svg} viewBox="0 0 160 120" width="100%" height="100%">
                      <defs>
                        <linearGradient id="rg1" x1="0%" x2="100%" y1="0%" y2="100%">
                          <stop offset="0%" stopColor="#ffd54f" />
                          <stop offset="100%" stopColor="#ff7043" />
                        </linearGradient>
                      </defs>
                      <motion.rect x="8" y="8" width="144" height="96" rx="10" fill="url(#rg1)" initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 12 }} />
                      <motion.circle cx="44" cy="60" r="10" fill="#fff" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 0.95 }} transition={{ delay: 0.12, type: 'spring' }} />
                      <motion.circle cx="116" cy="60" r="10" fill="#fff" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 0.95 }} transition={{ delay: 0.18, type: 'spring' }} />
                    </Box>
                  </Box>
                </motion.div>
              </Box>

              {/* Right: Form */}
              <Box sx={{ flex: 1 }}>
                <motion.div initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 100, damping: 16 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexDirection: { xs: 'column', sm: 'row' }, textAlign: { xs: 'center', sm: 'left' } }}>
                    <Avatar sx={{ bgcolor: 'secondary.main', width: 64, height: 64 }}>
                      <HowToRegIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h5" component="h1">Create your account</Typography>
                      <Typography variant="body2" color="text.secondary">Join PrepBuddy — learn, practice and collaborate</Typography>
                    </Box>
                  </Box>

                  {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                  {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

                  <Box component="form" onSubmit={handleRegister} noValidate>
                    <motion.div variants={inputVariant(1)} initial="hidden" animate="visible">
                      <TextField label="Full name" fullWidth margin="normal" value={name} onChange={e => setName(e.target.value)} required />
                    </motion.div>

                    <motion.div variants={inputVariant(2)} initial="hidden" animate="visible">
                      <TextField label="Email" type="email" fullWidth margin="normal" value={email} onChange={e => setEmail(e.target.value)} required />
                    </motion.div>

                    <motion.div variants={inputVariant(3)} initial="hidden" animate="visible">
                      <TextField
                        label="Password"
                        type={showPassword ? 'text' : 'password'}
                        fullWidth
                        margin="normal"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" aria-label="toggle password visibility">
                                {showPassword ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </motion.div>

                    <motion.div variants={inputVariant(4)} initial="hidden" animate="visible">
                      <TextField label="Confirm password" type={showPassword ? 'text' : 'password'} fullWidth margin="normal" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
                    </motion.div>

                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                      <Button
                        type="submit"
                        variant="contained"
                        color="secondary"
                        fullWidth
                        sx={{ mt: 2, py: 1.75, fontWeight: 700 }}
                        disabled={loading}
                      >
                        {loading ? <CircularProgress size={20} color="inherit" /> : 'Create account'}
                      </Button>
                    </motion.div>

                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 2 }}>
                      <Typography variant="body2">Already have an account?&nbsp;</Typography>
                      <MuiLink href="/login" underline="hover">Sign in</MuiLink>
                    </Box>
                  </Box>
                </motion.div>
              </Box>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default Register;
