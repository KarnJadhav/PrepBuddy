import React from 'react';
import Chatbot from './components/Chatbot';
import AIMentor from './components/AIMentor';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
// import { BrowserRouter as Router, Route, Switch } from 'react-router-dom';
// import AIAssistant from './pages/AIAssistant';

const theme = createTheme({
  palette: {
    primary: { main: '#1e88e5' },
    secondary: { main: '#ff7043' }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none'
        }
      }
    }
  }
});

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import CategoryList from './pages/CategoryList';
import CategoryCourses from './pages/CategoryCourses';
import CourseDetail from './pages/CourseDetail';
import Contact from './pages/Contact';
import Schedule from './pages/Schedule';
import Tests from './pages/Tests';
import Settings from './pages/Settings';
import GroupStudyDashboard from './groupstudy/GroupStudyDashboard';
import ChatsAndNotes from './groupstudy/ChatsAndNotes';
import OnlineMeetings from './groupstudy/OnlineMeetings';
import LandingPage from './pages/LandingPage';
import AIAssistant from './pages/AIAssistant';



function App() {
  const location = useLocation();
  // Hide Navbar on /schedule, all /category routes, /courses routes, and landing page
  const hideNavbar = (
    location.pathname === '/' ||
    location.pathname === '/schedule' ||
    location.pathname.startsWith('/category') ||
    location.pathname === '/tests' ||
    location.pathname === '/settings'
  );
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/groupstudy" element={<GroupStudyDashboard />} />
        <Route path="/groupstudy/chats" element={<ChatsAndNotes />} />
        <Route path="/groupstudy/meetings" element={<OnlineMeetings />} />
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/category" element={<CategoryList />} />
        <Route path="/category/:categoryName" element={<CategoryCourses />} />
        <Route path="/category/:categoryName/:id" element={<CourseDetail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/tests" element={<Tests />} />
        <Route path="/settings" element={<Settings />} />
  <Route path="/ai-assistant" element={<AIAssistant />} />
      </Routes>
      {location.pathname === '/dashboard' && <Chatbot />}
      {/* Show AI Mentor on dashboard and main pages */}
      {['/dashboard','/category','/category/:categoryName','/category/:categoryName/:id','/groupstudy','/groupstudy/chats','/groupstudy/meetings'].some(p => location.pathname.startsWith(p.replace(/:.*$/, ''))) && (
        <AIMentor />
      )}
    </ThemeProvider>
  );
}

export default App;
