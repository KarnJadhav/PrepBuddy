// Dashboard for navigating group study modules

import React, { useEffect, useState } from 'react';
import { Box, Button, Typography, Paper, IconButton, Tooltip, Grid, Chip, Avatar, LinearProgress, Stack, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import GroupCreateDialog from './GroupCreateDialog';
import AddIcon from '@mui/icons-material/Add';
import StarIcon from '@mui/icons-material/Star';
import LockIcon from '@mui/icons-material/Lock';


const GroupStudyDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [joinedGroupIds, setJoinedGroupIds] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);

  // Fetch all groups
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'studyGroups'), snap => {
      setGroups(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, []);

  // Fetch joined groups for user
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(collection(db, 'users'), snap => {
      const me = snap.docs.find(d => d.data().email === user.email);
      setJoinedGroupIds(me?.data()?.joinedGroups || []);
    });
    return unsub;
  }, [user]);


  // Create group
  const handleCreateGroup = async (name) => {
    await addDoc(collection(db, 'studyGroups'), {
      name,
      desc: '',
      subject: '',
      host: user?.displayName || user?.email,
      rating: 4.5 + Math.random() * 0.5,
      maxMembers: 30,
      members: [],
      session: {
        title: '',
        status: 'upcoming',
        time: null
      }
    });
    setCreateOpen(false);
  };

  // Join group
  const handleJoinGroup = async (group) => {
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { joinedGroups: arrayUnion(group.id) });
  };

  // Leave group
  const handleLeaveGroup = async (group) => {
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, { joinedGroups: arrayRemove(group.id) });
  };

  // Enter group
  const handleEnterGroup = (group) => {
    navigate(`/groupstudy/chats?group=${group.id}`);
  };

  return (
    <Box sx={{ p: 4, bgcolor: '#f4f6fb', minHeight: '90vh', borderRadius: 4, boxShadow: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2 }}>
        <Typography variant="h4" fontWeight={800} sx={{ color: '#7a63ff', flex: 1 }}>My Groups</Typography>
        <Tooltip title="Create Group"><IconButton color="primary" onClick={() => setCreateOpen(true)}><AddIcon /></IconButton></Tooltip>
      </Box>
      <Grid container spacing={3}>
        {groups.map(group => {
          const joined = joinedGroupIds.includes(group.id);
          return (
            <Grid item xs={12} md={6} key={group.id}>
              <Paper sx={{ p: 3, borderRadius: 4, boxShadow: joined ? 4 : 2, border: joined ? '2px solid #7a63ff' : '2px solid #e0e0e0', position: 'relative', minHeight: 280 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Avatar sx={{ width: 56, height: 56, bgcolor: '#ffe082', fontSize: 32, mr: 2 }}>{group.name?.[0]}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h6" fontWeight={700}>{group.name} {group.private && <LockIcon fontSize="small" sx={{ ml: 1 }} />}</Typography>
                    <Typography fontSize={15} color="text.secondary">{group.subject || 'Subject'}</Typography>
                    <Typography fontSize={13} color="text.secondary">Hosted by {group.host || 'Unknown'}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <StarIcon sx={{ color: '#ffd600', fontSize: 22 }} />
                    <Typography fontWeight={700} color="#444">{(group.rating || 4.5).toFixed(1)}</Typography>
                  </Box>
                </Box>
                <Typography color="text.secondary" sx={{ mb: 2 }}>{group.desc || 'Group for collaborative study and sharing.'}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label={`${group.members?.length || Math.floor(Math.random()*10)+5} online`} color="success" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography fontSize={13} color="text.secondary">{group.members?.length || Math.floor(Math.random()*20)+10} Members</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography fontSize={13} color="text.secondary">{Math.floor(Math.random()*6)+1} hours ago</Typography>
                  </Box>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <Typography fontWeight={600} fontSize={15} color="#1976d2">Next Session</Typography>
                  <Paper sx={{ bgcolor: '#e3f2fd', p: 1, mt: 0.5, borderRadius: 2 }}>
                    <Typography fontWeight={700} color="#1976d2" fontSize={15}>{group.session?.title || 'No session scheduled'}</Typography>
                    <Typography fontSize={13} color="text.secondary">{group.session?.status === 'in progress' ? 'In progress' : 'Upcoming'}</Typography>
                  </Paper>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  {joined ? (
                    <>
                      <Button variant="outlined" color="error" onClick={() => handleLeaveGroup(group)} sx={{ flex: 1 }}>Leave Group</Button>
                      <Button variant="contained" color="success" onClick={() => handleEnterGroup(group)} sx={{ flex: 1 }}>Enter Room</Button>
                    </>
                  ) : (
                    <Button variant="contained" color="primary" onClick={() => handleJoinGroup(group)} sx={{ flex: 1 }}>Join Group</Button>
                  )}
                </Box>
                {joined && <Chip label="Joined" color="success" sx={{ position: 'absolute', top: 18, right: 18, fontWeight: 700 }} />}
              </Paper>
            </Grid>
          );
        })}
      </Grid>
      <GroupCreateDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreate={handleCreateGroup} />
    </Box>
  );
};

export default GroupStudyDashboard;
