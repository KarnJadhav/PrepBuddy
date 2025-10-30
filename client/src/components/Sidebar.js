import React from 'react';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Avatar, Typography, Box, Divider, Button } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AssignmentIcon from '@mui/icons-material/Assignment';
import NoteIcon from '@mui/icons-material/Note';
import ScheduleIcon from '@mui/icons-material/Schedule';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import VideoCameraFrontIcon from '@mui/icons-material/VideoCameraFront';

import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const navItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { text: 'Courses', icon: <MenuBookIcon />, path: '/category' },
  { text: 'Tests & Exams', icon: <AssignmentIcon />, path: '/tests' },
  { text: 'Group Study', icon: <VideoCameraFrontIcon />, path: '/groupstudy' },
  { text: 'My Notes', icon: <NoteIcon />, path: '/notes' },
  { text: 'Schedule', icon: <ScheduleIcon />, path: '/schedule' },
  { text: 'Analytics', icon: <TrendingUpIcon />, path: '/analytics' },
  { text: 'AI Assistant', icon: <SmartToyIcon />, path: '/ai-assistant' },
];


const Sidebar = ({ selected, onSelect }) => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleNav = (idx, path) => {
    onSelect(idx);
    if (path) navigate(path);
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: 260,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: 260, boxSizing: 'border-box', background: '#fff', borderRight: 'none', boxShadow: 3 },
      }}
    >
      <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Avatar sx={{ width: 64, height: 64, mb: 1, bgcolor: 'primary.main', fontSize: 32 }} src={profile.avatarUrl || ''}>
          {profile.fullName ? profile.fullName[0] : profile.email[0]}
        </Avatar>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{profile.fullName || profile.email}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Student Dashboard</Typography>
      </Box>
      <Divider />
      <List>
        {navItems.map((item, idx) => (
          <ListItem button key={item.text} selected={selected === idx} onClick={() => handleNav(idx, item.path)}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItem>
        ))}
      </List>
      <Box sx={{ flexGrow: 1 }} />
      <Divider />
      <List>
        <ListItem button onClick={() => navigate('/settings')}>
          <ListItemIcon><SettingsIcon /></ListItemIcon>
          <ListItemText primary="Settings" />
        </ListItem>
        <ListItem button onClick={logout} sx={{ color: 'error.main' }}>
          <ListItemIcon sx={{ color: 'error.main' }}><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Drawer>
  );
};

export default Sidebar;
