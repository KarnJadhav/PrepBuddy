
import React, { useState } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Link as MuiLink,
  Alert,
  Paper,
  Avatar,
  IconButton,
  InputAdornment,
  CircularProgress
} from '@mui/material';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
// Inline small SVG animation used as fallback so no external Lottie dependency is required

// Pronounced "throw-in" animation: card and inputs appear as if tossed onto the page
const cardVariant = {
  hidden: { opacity: 0, y: -220, rotate: 10 },
  visible: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 90, damping: 12, duration: 0.7 } }
};

const inputVariant = (i) => ({
  hidden: { opacity: 0, y: -140 - i * 24, rotate: 12 - i * 6 },
  visible: { opacity: 1, y: 0, rotate: 0, transition: { delay: 0.08 * i, type: 'spring', stiffness: 120, damping: 14 } }
});

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) return setError('Please fill in all fields');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid email or password');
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
      background: 'linear-gradient(135deg, #f5f7ff 0%, #e6f0ff 100%)',
      p: 2
    }}>
      {/* Decorative floating shapes */}
      <Box component={motion.div} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.8 }} sx={{ position: 'absolute', top: 40, left: 40, width: 120, height: 120, bgcolor: 'primary.main', opacity: 0.06, borderRadius: 3 }} />
      <Box component={motion.div} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, duration: 0.8 }} sx={{ position: 'absolute', bottom: 40, right: 40, width: 160, height: 160, bgcolor: 'secondary.main', opacity: 0.06, borderRadius: 3 }} />

      <Container maxWidth="sm">
        <motion.div variants={cardVariant} initial="hidden" animate="visible">
          <Paper elevation={8} sx={{ p: 4, borderRadius: 3, position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', gap: 2, mb: 1 }}>
              <Box sx={{ width: { xs: '100%', sm: 140 }, display: 'flex', justifyContent: 'center' }}>
                  <Box sx={{ width: { xs: 180, sm: 140 }, height: { xs: 140, sm: 120 } }}>
                    <Box component={motion.svg} viewBox="0 0 160 120" width="100%" height="100%" initial={{ y: -60, rotate: -8, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 12 }}>
                      <defs>
                        <linearGradient id="lg1" x1="0%" x2="100%" y1="0%" y2="100%">
                          <stop offset="0%" stopColor="#7fb3ff" />
                          <stop offset="100%" stopColor="#4a90e2" />
                        </linearGradient>
                      </defs>
                      <rect x="8" y="8" width="144" height="96" rx="10" fill="url(#lg1)" />
                      <motion.circle cx="44" cy="44" r="8" fill="#fff" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 0.95 }} transition={{ delay: 0.12, type: 'spring' }} />
                      <motion.circle cx="116" cy="44" r="8" fill="#fff" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 0.95 }} transition={{ delay: 0.18, type: 'spring' }} />
                    </Box>
                  </Box>
              </Box>

              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    <LockOutlinedIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h5" component="h1">Welcome back</Typography>
                    <Typography variant="body2" color="text.secondary">Sign in to continue to PrepBuddy</Typography>
                  </Box>
                </Box>

                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Box component="form" onSubmit={handleLogin} noValidate>
                  <motion.div variants={inputVariant(1)} initial="hidden" animate="visible">
                    <TextField
                      label="Email"
                      type="email"
                      fullWidth
                      margin="normal"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                  </motion.div>

                  <motion.div variants={inputVariant(2)} initial="hidden" animate="visible">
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

                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      fullWidth
                      sx={{ mt: 2, py: 1.5, fontWeight: 600 }}
                      disabled={loading}
                      component={motion.button}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      {loading ? <CircularProgress size={20} color="inherit" /> : 'Login'}
                    </Button>
                  </motion.div>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                    <MuiLink component={Link} to="/forgot-password" underline="hover">Forgot password?</MuiLink>
                    <MuiLink component={Link} to="/register" underline="hover">Create account</MuiLink>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default Login;
