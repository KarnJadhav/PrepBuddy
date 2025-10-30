import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Button, TextField, Avatar } from '@mui/material';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import { useAuth } from '../context/AuthContext';
import { db, storage, auth } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { reauthenticateWithCredential, EmailAuthProvider, updatePassword } from 'firebase/auth';

const Settings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [avatar, setAvatar] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Fetch user profile from Firestore
    const fetchProfile = async () => {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setFullName(data.fullName || '');
        setEmail(data.email || user.email || '');
        setAvatar(data.avatarUrl || null);
      } else {
        setEmail(user.email || '');
      }
    };
    fetchProfile();
  }, [user]);

  // Avatar upload handler
  const handleAvatarChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setAvatarFile(e.target.files[0]);
      setAvatar(URL.createObjectURL(e.target.files[0]));
    }
  };

  // Save profile info
  const handleSaveProfile = async () => {
    if (!user) return;
    setLoading(true);
    let avatarUrl = avatar;
    try {
      // Upload avatar if changed
      if (avatarFile) {
        const storageRef = ref(storage, `avatars/${user.uid}`);
        await uploadBytes(storageRef, avatarFile);
        avatarUrl = await getDownloadURL(storageRef);
      }
      // Save to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        fullName,
        email,
        avatarUrl,
      }, { merge: true });
      // Reload all profile fields from Firestore to update UI
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setFullName(data.fullName || '');
        setEmail(data.email || user.email || '');
        setAvatar(data.avatarUrl || null);
      }
      alert('Profile updated!');
    } catch (err) {
      alert('Error updating profile: ' + err.message);
    }
    setLoading(false);
  };

  // Change password (real implementation)
  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match!');
      return;
    }
    if (!currentPassword || !newPassword) {
      alert('Please fill all password fields.');
      return;
    }
    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      // Update password
      await updatePassword(auth.currentUser, newPassword);
      alert('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      alert('Error updating password: ' + err.message);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 5 }, bgcolor: '#f8f9fb', minHeight: '100vh' }}>
      <Button
        variant="text"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2, color: '#1976d2', fontWeight: 700, fontSize: 16, textTransform: 'none', alignSelf: 'flex-start' }}
        onClick={() => navigate('/dashboard')}
      >
        Back to Dashboard
      </Button>
      <Typography variant="h4" fontWeight={800} mb={1}>Settings</Typography>
      <Typography color="text.secondary" mb={3}>Manage your account preferences</Typography>
      <Paper sx={{ p: 3, borderRadius: 3, mb: 3, boxShadow: 0 }}>
        <Typography variant="h6" fontWeight={700} mb={1}>Profile Information</Typography>
        <Typography color="text.secondary" mb={2}>Update your personal details</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Avatar src={avatar} sx={{ width: 64, height: 64 }} />
          <label htmlFor="avatar-upload">
            <input
              accept="image/*"
              id="avatar-upload"
              type="file"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
            />
            <Button variant="outlined" component="span" startIcon={<PhotoCamera />}>Change Avatar</Button>
          </label>
        </Box>
        <Typography color="text.secondary" fontSize={13} mb={2}>JPG, PNG or GIF, max 2MB</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
          <TextField
            label="Full Name"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            InputProps={{ startAdornment: <PersonIcon sx={{ mr: 1, color: '#6a82fb' }} /> }}
          />
          <TextField
            label="Email Address"
            value={email}
            onChange={e => setEmail(e.target.value)}
            InputProps={{ startAdornment: <EmailIcon sx={{ mr: 1, color: '#6a82fb' }} /> }}
          />
        </Box>
        <Button variant="contained" onClick={handleSaveProfile}>Save Changes</Button>
      </Paper>
      <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 0 }}>
        <Typography variant="h6" fontWeight={700} mb={1}>Change Password</Typography>
        <Typography color="text.secondary" mb={2}>Update your password to keep your account secure</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 2 }}>
          <TextField
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            InputProps={{ startAdornment: <LockIcon sx={{ mr: 1, color: '#6a82fb' }} /> }}
          />
          <TextField
            label="New Password"
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            InputProps={{ startAdornment: <LockIcon sx={{ mr: 1, color: '#6a82fb' }} /> }}
          />
          <TextField
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            InputProps={{ startAdornment: <LockIcon sx={{ mr: 1, color: '#6a82fb' }} /> }}
          />
        </Box>
        <Button variant="contained" color="primary" onClick={handleChangePassword}>Update Password</Button>
      </Paper>
    </Box>
  );
};

export default Settings;
