import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Animation keyframes for fade-in and fade-in-up effects
const fadeInKeyframes = `
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: none; }
}
@keyframes fadeInBg {
  from { opacity: 0.7; }
  to { opacity: 1; }
}
`;

// Inject animation keyframes into the document head only once
if (typeof window !== 'undefined' && typeof document !== 'undefined' && !document.getElementById('schedule-animations')) {
  const style = document.createElement('style');
  style.id = 'schedule-animations';
  style.innerHTML = fadeInKeyframes;
  document.head.appendChild(style);
}
import {
  Box, Typography, Button, Paper, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Chip, Grid, Divider
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import AddIcon from '@mui/icons-material/Add';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc, updateDoc } from 'firebase/firestore';

const eventTypes = [
  { label: 'Study', color: 'success', icon: '📚' },
  { label: 'Test', color: 'error', icon: '📝' },
  { label: 'Lecture', color: 'info', icon: '🎓' },
  { label: 'Assignment', color: 'secondary', icon: '📂' },
];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

const Schedule = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(selectedDate.getDate());
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({
    title: '',
    type: eventTypes[0].label,
    date: new Date().toISOString().slice(0, 10),
    description: '',
  });
  const [infoEvent, setInfoEvent] = useState(null);
  const [editId, setEditId] = useState(null);

  // Fetch events for current user
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'events'),
      where('userId', '==', user.uid)
    );
    const unsub = onSnapshot(q, (snap) => {
      setEvents(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, [user]);

  // Calendar grid
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const days = getDaysInMonth(year, month);
  const firstDay = new Date(year, month, 1).getDay();

  // Events for selected date
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const todaysEvents = events.filter(e => e.date === todayStr);
  // Upcoming events: strictly after today, within the next 7 days
  const upcomingEvents = events.filter(e => {
    const d = new Date(e.date);
    // Set time to 0:0:0 for both dates to avoid time zone issues
    d.setHours(0,0,0,0);
    const t = new Date(today);
    t.setHours(0,0,0,0);
    const diff = (d - t) / (1000 * 60 * 60 * 24);
    return diff > 0 && diff < 7;
  });

  // Add or edit event
  const handleAddEvent = async () => {
    if (!form.title.trim()) return;
    if (editId) {
      // Edit event
      try {
        await updateDoc(doc(db, 'events', editId), {
          ...form
        });
      } catch (err) {
        alert('Error updating event: This event may have been deleted.');
      }
    } else {
      await addDoc(collection(db, 'events'), {
        ...form,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
    }
    setOpen(false);
    setForm({ title: '', type: eventTypes[0].label, date: new Date().toISOString().slice(0, 10), description: '' });
    setEditId(null);
  };

  // Delete event
  const handleDeleteEvent = async (id) => {
    await deleteDoc(doc(db, 'events', id));
  };

  // Edit event
  const handleEditEvent = (ev) => {
    setForm({ title: ev.title, type: ev.type, date: ev.date, description: ev.description });
    setEditId(ev.id);
    setOpen(true);
  };

  return (
    <Box sx={{
      p: 4,
      minHeight: '100vh',
      bgcolor: 'linear-gradient(135deg, #f8fafc 0%, #e3eafe 100%)',
      backgroundAttachment: 'fixed',
      transition: 'background 0.6s',
      animation: 'fadeInBg 1.2s',
    }}>
      {/* Unique floating glassmorphism back button */}
      {/* Floating back button in top right */}
      <Box
        onClick={() => navigate('/dashboard')}
        sx={{
          position: 'fixed',
          top: { xs: 16, sm: 24, md: 32 },
          right: { xs: 16, sm: 32, md: 48 },
          zIndex: 1200,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2.5,
          py: 1.2,
          borderRadius: 999,
          background: 'linear-gradient(120deg, rgba(255,255,255,0.85) 60%, #e3eafe 100%)',
          boxShadow: '0 8px 32px 0 rgba(106,130,251,0.13)',
          backdropFilter: 'blur(10px)',
          border: '1.5px solid #e3eafe',
          cursor: 'pointer',
          fontWeight: 700,
          fontSize: 17,
          color: '#6a82fb',
          letterSpacing: 0.5,
          transition: 'all 0.25s',
          animation: 'fadeInUp 0.7s',
          '&:hover': {
            background: 'linear-gradient(120deg, #e3eafe 60%, #fed6e3 100%)',
            color: '#fc5c7d',
            transform: 'scale(1.06) translateY(-2px)',
            boxShadow: '0 12px 32px 0 rgba(252,92,125,0.13)',
          },
        }}
      >
        <Box sx={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px 0 rgba(106,130,251,0.10)',
          mr: 1,
          transition: 'background 0.3s',
        }}>
          <ArrowBackIosNewIcon sx={{ color: '#6a82fb', fontSize: 22, ml: 0.5 }} />
        </Box>
        <span style={{ fontWeight: 700, letterSpacing: 0.5 }}>Back</span>
      </Box>
      {/* Modern, clean schedule header (no card) */}
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        mt: 1,
        mb: 2,
        px: 1,
      }}>
        <Typography variant="h4" fontWeight={800} color="#6a82fb" sx={{ letterSpacing: 0.5 }}>
          Schedule
        </Typography>
        <Box sx={{ height: 32, width: 3, bgcolor: 'linear-gradient(180deg, #6a82fb 0%, #fc5c7d 100%)', borderRadius: 2, mx: 1 }} />
        <Typography variant="subtitle1" color="#fc5c7d" sx={{ fontWeight: 600, fontSize: 16 }}>
          Plan, track, and manage your study life
        </Typography>
      </Box>
      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Paper sx={{
            p: 3,
            borderRadius: 4,
            background: 'rgba(255,255,255,0.92)',
            boxShadow: '0 8px 32px 0 rgba(106,130,251,0.10)',
            backdropFilter: 'blur(6px)',
            border: '1px solid #e3eafe',
            transition: 'background 0.5s',
            animation: 'fadeInUp 0.8s',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <IconButton onClick={() => setSelectedDate(new Date(year, month - 1, 1))}><ArrowBackIosNewIcon /></IconButton>
                <Typography variant="h6">{selectedDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</Typography>
                <IconButton onClick={() => setSelectedDate(new Date(year, month + 1, 1))}><ArrowForwardIosIcon /></IconButton>
              </Box>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
                Add Event
              </Button>
            </Box>
            <Box>
              {/* Weekday headers */}
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', mb: 1 }}>
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                  <Typography key={day} align="center" fontWeight={700} color="text.secondary">{day}</Typography>
                ))}
              </Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
                {[...Array(firstDay).keys()].map(i => (
                  <Box key={i} sx={{ height: 70, bgcolor: '#f3f6fa', borderRadius: 3, opacity: 0.7 }} />
                ))}
                {[...Array(days).keys()].map(i => {
                  // Use local date string (YYYY-MM-DD) for comparison to avoid timezone issues
                  const localDate = new Date(year, month, i + 1);
                  const dateStr = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, '0')}-${String(localDate.getDate()).padStart(2, '0')}`;
                  const dayEvents = events.filter(e => e.date === dateStr);
                  const isSelected = i + 1 === selectedDay;
                  return (
                    <Box
                      key={i}
                      sx={{
                        height: 70,
                        bgcolor: isSelected ? 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' : '#fff',
                        borderRadius: 3,
                        border: isSelected ? '2px solid #6a82fb' : '1px solid #e0e0e0',
                        p: 1,
                        position: 'relative',
                        cursor: 'pointer',
                        boxShadow: isSelected ? '0 4px 16px 0 rgba(106,130,251,0.13)' : 'none',
                        color: isSelected ? '#6a82fb' : '#222',
                        transition: 'background 0.3s, color 0.3s, box-shadow 0.3s, transform 0.3s',
                        '&:hover': {
                          bgcolor: isSelected ? 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' : '#e3eafe',
                          color: isSelected ? '#6a82fb' : '#222',
                          transform: 'scale(1.04)',
                          zIndex: 2,
                        },
                        animation: 'fadeInUp 0.7s',
                      }}
                      onClick={() => setSelectedDay(i + 1)}
                    >
                      <Typography fontSize={18} fontWeight={700} color={isSelected ? '#6a82fb' : '#6a82fb'} sx={{ transition: 'color 0.3s' }}>{i + 1}</Typography>
                      {dayEvents.length > 0 && (
                        <Chip label={dayEvents.length + ' event'} size="small" color={isSelected ? 'secondary' : 'primary'} sx={{ position: 'absolute', bottom: 4, right: 4, bgcolor: isSelected ? '#fff' : undefined, color: isSelected ? '#6a82fb' : undefined, fontWeight: 700, fontSize: 13, transition: 'all 0.3s' }} />
                      )}
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Paper sx={{
              p: 3,
              borderRadius: 5,
              boxShadow: '0 8px 32px 0 rgba(106,130,251,0.10)',
              background: 'rgba(255,255,255,0.90)',
              backdropFilter: 'blur(10px)',
              border: '1px solid #e3eafe',
              transition: 'background 0.5s',
              animation: 'fadeInUp 1s',
            }}>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>All Your Events</Typography>
              <Box sx={{
                maxHeight: 270,
                overflowY: 'auto',
                overflowX: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                gap: 0,
                pb: 1,
                mb: 1,
                pr: 1,
                scrollbarWidth: 'thin',
                '&::-webkit-scrollbar': {
                  width: 8,
                  background: '#f3f6fa',
                  borderRadius: 4,
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#e3eafe',
                  borderRadius: 4,
                },
              }}>
                {events.length === 0 ? (
                  <Box sx={{ textAlign: 'center', color: 'text.secondary', py: 2, minWidth: 220 }}>
                    <CalendarMonthIcon sx={{ fontSize: 32, mb: 1 }} />
                    <Typography>No events found</Typography>
                  </Box>
                ) :
                  events
                    .sort((a, b) => new Date(a.date) - new Date(b.date))
                    .map((ev, idx) => (
                      <Box
                        key={ev.id}
                        sx={{
                          px: 2,
                          py: 1.5,
                          borderRadius: 0,
                          borderBottom: idx !== events.length - 1 ? '1px solid #e3eafe' : 'none',
                          bgcolor: 'transparent',
                          cursor: 'pointer',
                          transition: 'background 0.2s',
                          animation: 'fadeIn 0.7s',
                        }}
                        onClick={() => setInfoEvent(ev)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Chip label={ev.type} color={eventTypes.find(t => t.label === ev.type)?.color || 'default'} sx={{ mr: 1, fontWeight: 700 }} />
                          <Typography fontWeight={700} fontSize={16} sx={{ color: '#222', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.title}</Typography>
                          <Typography color="text.disabled" fontSize={13} sx={{ minWidth: 80, textAlign: 'right' }}>{ev.date}</Typography>
                        </Box>
                      </Box>
                    ))
                }
              </Box>
            {/* Event info popup dialog */}
            <Dialog open={!!infoEvent} onClose={() => setInfoEvent(null)} PaperProps={{ sx: { borderRadius: 4, p: 2, minWidth: 340 } }}>
              <DialogTitle sx={{ fontWeight: 700, color: '#6a82fb', letterSpacing: 1, pb: 0 }}>{infoEvent?.title}</DialogTitle>
              <DialogContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Chip label={infoEvent?.type} color={eventTypes.find(t => t.label === infoEvent?.type)?.color || 'default'} />
                  <Typography color="text.disabled" fontSize={13}>{infoEvent?.date}</Typography>
                </Box>
                <Typography color="text.secondary" fontSize={15} sx={{ mb: 1 }}>
                  <b>Description:</b> {infoEvent?.description || <span style={{ color: '#bbb' }}>No description</span>}
                </Typography>
              </DialogContent>
              <DialogActions>
                <IconButton onClick={() => setInfoEvent(null)} color="primary" title="Close">
                  <CloseIcon />
                </IconButton>
                <IconButton onClick={() => { setInfoEvent(null); handleEditEvent(infoEvent); }} color="primary" title="Edit">
                  <EditIcon />
                </IconButton>
                <IconButton onClick={() => { setInfoEvent(null); handleDeleteEvent(infoEvent.id); }} color="error" title="Delete">
                  <DeleteIcon />
                </IconButton>
              </DialogActions>
            </Dialog>
            </Paper>
            <Paper sx={{
              p: 3,
              borderRadius: 5,
              boxShadow: '0 8px 32px 0 rgba(106,130,251,0.10)',
              background: 'rgba(255,255,255,0.90)',
              backdropFilter: 'blur(10px)',
              border: '1px solid #e3eafe',
              transition: 'background 0.5s',
              animation: 'fadeInUp 1.2s',
            }}>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>Event Types</Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                {eventTypes.map(t => (
                  <Chip key={t.label} label={t.label} color={t.color} icon={<span>{t.icon}</span>} />
                ))}
              </Box>
            </Paper>
            <Paper sx={{
              p: 3,
              borderRadius: 5,
              boxShadow: '0 8px 32px 0 rgba(106,130,251,0.10)',
              background: 'linear-gradient(90deg, #a8edea, #fed6e3)',
              color: '#6a82fb',
              border: 'none',
              backdropFilter: 'blur(8px)',
              transition: 'background 0.5s',
              animation: 'fadeInUp 1.4s',
            }}>
              <Typography variant="subtitle1" fontWeight={700} color="#6a82fb">{events.length} Total Events</Typography>
              <Divider sx={{ my: 1, bgcolor: '#6a82fb', opacity: 0.2 }} />
              <Typography color="#6a82fb">This Week</Typography>
              <Typography color="#fc5c7d" fontSize={13}>
                You have {todaysEvents.length} event{todaysEvents.length !== 1 ? 's' : ''} for today and {upcomingEvents.length} upcoming event{upcomingEvents.length !== 1 ? 's' : ''}.
              </Typography>
            </Paper>
          </Box>
        </Grid>
      </Grid>
      {/* Add Event Dialog */}
      <Dialog open={open} onClose={() => { setOpen(false); setEditId(null); }} PaperProps={{
        sx: {
          borderRadius: 5,
          background: 'linear-gradient(135deg, #f8fafc 0%, #e3eafe 100%)',
          boxShadow: '0 8px 32px 0 rgba(106,130,251,0.10)',
          backdropFilter: 'blur(16px)',
          animation: 'fadeInUp 0.7s',
        }
      }}>
        <DialogTitle sx={{ fontWeight: 700, color: '#6a82fb', letterSpacing: 1 }}>{editId ? 'Edit Event' : 'Add Event'}</DialogTitle>
        <DialogContent>
          <TextField
            label="Title"
            fullWidth
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            label="Date"
            type="date"
            fullWidth
            value={form.date}
            onChange={e => setForm({ ...form, date: e.target.value })}
            sx={{ mb: 2 }}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Description"
            fullWidth
            multiline
            minRows={2}
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            {eventTypes.map(t => (
              <Chip
                key={t.label}
                label={t.label}
                color={form.type === t.label ? t.color : 'default'}
                icon={<span>{t.icon}</span>}
                onClick={() => setForm({ ...form, type: t.label })}
                clickable
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddEvent}>{editId ? 'Save' : 'Add'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Schedule;
