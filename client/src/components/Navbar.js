
import React from 'react';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { Link, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Avatar, Box } from '@mui/material';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';


const Navbar = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7 }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            PrepBuddy
          </Typography>
          {!user && (
            <>
              <Button color="inherit" component={Link} to="/">About</Button>
              <Button color="inherit" component={Link} to="/login">Login</Button>
              <Button color="inherit" component={Link} to="/register">Register</Button>
              <Button color="inherit" component={Link} to="/contact">Contact Us</Button>
            </>
          )}
          {user && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src={profile.avatarUrl || ''} alt={profile.fullName || profile.email} />
              <Typography variant="subtitle1" sx={{ color: 'white' }}>{profile.fullName || profile.email}</Typography>
              <EventNoteIcon sx={{ fontSize: 36, color: '#90caf9', bgcolor: '#e3eafe', borderRadius: '50%', p: 1, boxShadow: 2 }} />
              <Button color="inherit" onClick={handleLogout}>Logout</Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>
    </motion.div>
  );
};

export default Navbar;
