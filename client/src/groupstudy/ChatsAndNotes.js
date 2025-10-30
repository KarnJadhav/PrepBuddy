

import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Paper, TextField, Button, IconButton, List, ListItem, ListItemText, Divider, Avatar, Tooltip, Chip, Dialog, DialogTitle, DialogContent, DialogActions, LinearProgress, Autocomplete, AvatarGroup, Badge } from '@mui/material';
import { Send, Download, Delete, CloudUpload } from '@mui/icons-material';
import { db, storage } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, deleteDoc, doc, updateDoc, arrayUnion, where } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import dayjs from 'dayjs';
import { useNavigate, useSearchParams } from 'react-router-dom';

const NOTES_EXPIRY_DAYS = 7; // Notes expire after 7 days

const ChatsAndNotes = () => {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [notes, setNotes] = useState([]);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareNote, setShareNote] = useState(null);
  const [shareEmails, setShareEmails] = useState([]);
  const [shareError, setShareError] = useState('');
  const [shareSuccess, setShareSuccess] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [newSharedNoteIds, setNewSharedNoteIds] = useState([]);
  const [groups, setGroups] = useState([]);
  const [joinedGroupIds, setJoinedGroupIds] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlGroupId = searchParams.get('group');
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

  // Set selected group from URL or first joined group
  useEffect(() => {
    if (urlGroupId && groups.length) {
      const g = groups.find(g => g.id === urlGroupId);
      setSelectedGroup(g || null);
    } else if (groups.length && joinedGroupIds.length) {
      const g = groups.find(g => joinedGroupIds.includes(g.id));
      setSelectedGroup(g || null);
      if (g) navigate(`?group=${g.id}`);
    }
  }, [urlGroupId, groups, joinedGroupIds, navigate]);
  // Fetch all users for autocomplete (email + avatar)
  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsub = onSnapshot(q, (snap) => {
      setAllUsers(snap.docs.map(doc => ({
        email: doc.data().email,
        avatar: doc.data().avatarUrl || '',
        name: doc.data().fullName || doc.data().email
      })));
    });
    return unsub;
  }, []);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);
  const [desc, setDesc] = useState('');
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);


  // Real-time chat listener (group-specific)
  useEffect(() => {
    if (!selectedGroup) return;
    const q = query(collection(db, 'groupChats'), where('groupId', '==', selectedGroup.id), orderBy('createdAt'));
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, [selectedGroup]);


  // Real-time notes listener: show notes for this group uploaded by user or shared with user
  useEffect(() => {
    if (!user || !selectedGroup) return;
    const q = query(
      collection(db, 'groupNotes'),
      where('groupId', '==', selectedGroup.id),
      orderBy('uploadedAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      const userNotes = snap.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(note =>
          note.uploadedBy === (profile.fullName || user?.email) ||
          (Array.isArray(note.sharedWith) && note.sharedWith.includes(user.email))
        );
      setNotes(userNotes);
      // Notification: mark new shared notes
      const newShared = userNotes.filter(n =>
        Array.isArray(n.sharedWith) && n.sharedWith.includes(user.email) &&
        (!n.seenBy || !n.seenBy.includes(user.email))
      ).map(n => n.id);
      setNewSharedNoteIds(newShared);
    });
    return unsub;
  }, [user, profile, selectedGroup]);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send chat message (group-specific)
  const handleSend = async () => {
    if (!newMsg.trim() || !selectedGroup) return;
    await addDoc(collection(db, 'groupChats'), {
      text: newMsg,
      userId: user?.uid,
      userName: profile.fullName || user?.email,
      avatar: profile.avatarUrl || '',
      createdAt: serverTimestamp(),
      groupId: selectedGroup.id,
    });
    setNewMsg('');
  };

  // File upload dialog handlers
  const handleUploadOpen = () => {
    setUploadOpen(true);
    setFile(null);
    setDesc('');
    setError('');
  };
  const handleUploadClose = () => {
    setUploadOpen(false);
    setFile(null);
    setDesc('');
    setError('');
  };
  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };
  // Upload note to Firebase Storage and Firestore (group-specific)
  const handleUpload = async () => {
    if (!file || !selectedGroup) {
      setError('Please select a file.');
      return;
    }
    setUploading(true);
    const storageRef = ref(storage, `groupNotes/${selectedGroup.id}_${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);
    uploadTask.on('state_changed', null, (err) => {
      setError('Upload failed.');
      setUploading(false);
    }, async () => {
      const url = await getDownloadURL(uploadTask.snapshot.ref);
      await addDoc(collection(db, 'groupNotes'), {
        fileName: file.name,
        fileUrl: url,
        desc,
        uploadedBy: profile.fullName || user?.email,
        uploadedAt: serverTimestamp(),
        expiry: dayjs().add(NOTES_EXPIRY_DAYS, 'day').toISOString(),
        groupId: selectedGroup.id,
      });
      setUploading(false);
      handleUploadClose();
    });
  };


  // Download note
  const handleDownload = (url) => {
    window.open(url, '_blank');
  };

  // Share note dialog handlers
  const handleShareOpen = (note) => {
    setShareNote(note);
    setShareDialogOpen(true);
    setShareEmails([]);
    setShareError('');
    setShareSuccess('');
  };
  const handleShareClose = () => {
    setShareDialogOpen(false);
    setShareNote(null);
    setShareEmails([]);
    setShareError('');
    setShareSuccess('');
  };
  // Share note in Firestore (multiple users)
  const handleShareNote = async () => {
    if (!shareEmails.length) {
      setShareError('Select at least one user.');
      return;
    }
    try {
      await updateDoc(doc(db, 'groupNotes', shareNote.id), {
        sharedWith: arrayUnion(...shareEmails.map(u => u.email))
      });
      setShareSuccess('Note shared!');
      setShareError('');
    } catch (err) {
      setShareError('Failed to share note.');
    }
  };

  // Delete note (if owner)
  const handleDeleteNote = async (note) => {
    if (note.uploadedBy !== (profile.fullName || user?.email)) return;
    await deleteDoc(doc(db, 'groupNotes', note.id));
    const fileRef = ref(storage, note.fileUrl);
    try { await deleteObject(fileRef); } catch {}
  };

  // Filter notes by expiry
  const validNotes = notes.filter(n => dayjs().isBefore(dayjs(n.expiry)));

  // WhatsApp-like grid layout: sidebar (groups), main (chat/notes)
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '320px 1fr' }, height: '90vh', bgcolor: '#e9eafc', borderRadius: 4, boxShadow: 3, overflow: 'hidden' }}>
      {/* Sidebar: Group List */}
      <Box sx={{ bgcolor: '#fff', borderRight: { md: '1px solid #e0e0e0' }, p: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0', bgcolor: '#7a63ff', color: '#fff', fontWeight: 700, fontSize: 22, letterSpacing: 1 }}>Groups</Box>
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          {groups.filter(g => joinedGroupIds.includes(g.id)).length === 0 && (
            <Box sx={{ p: 3, color: 'text.secondary', textAlign: 'center' }}>You have not joined any groups.</Box>
          )}
          <List>
            {groups.filter(g => joinedGroupIds.includes(g.id)).map(group => (
              <ListItem
                key={group.id}
                button
                selected={selectedGroup && group.id === selectedGroup.id}
                onClick={() => {
                  setSelectedGroup(group);
                  navigate(`?group=${group.id}`);
                }}
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  bgcolor: selectedGroup && group.id === selectedGroup.id ? '#ede7ff' : undefined,
                  transition: 'background 0.2s',
                  cursor: 'pointer',
                }}
              >
                <Avatar sx={{ bgcolor: '#7a63ff', mr: 2 }}>{group.name[0]}</Avatar>
                <ListItemText primary={<span style={{ fontWeight: 600 }}>{group.name}</span>} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Box>
      {/* Main: Chat and Notes */}
      <Box sx={{ p: { xs: 1, md: 4 }, display: 'flex', flexDirection: 'column', height: '100%', bgcolor: '#f8f9fd' }}>
        {!selectedGroup ? (
          <Box sx={{ textAlign: 'center', color: 'text.secondary', mt: 10, fontSize: 20 }}>Select a group to start chatting and sharing notes.</Box>
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
              <Avatar sx={{ bgcolor: '#7a63ff' }}>{selectedGroup.name[0]}</Avatar>
              <Typography variant="h5" fontWeight={700} color="#7a63ff">{selectedGroup.name}</Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 4, flex: 1, minHeight: 0 }}>
              {/* Chat Section */}
              <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%' }}>
                <Paper variant="outlined" sx={{ flex: 1, overflowY: 'auto', mb: 2, p: 2, bgcolor: '#f3f6fa', borderRadius: 3, maxHeight: { xs: 300, md: '100%' } }}>
                  <List>
                    {messages.map(msg => (
                      <ListItem key={msg.id} alignItems="flex-start" sx={{ mb: 1, flexDirection: msg.userId === user?.uid ? 'row-reverse' : 'row' }}>
                        <Avatar src={msg.avatar} sx={{ ml: msg.userId === user?.uid ? 2 : 0, mr: msg.userId === user?.uid ? 0 : 2, bgcolor: '#7a63ff' }} />
                        <ListItemText
                          primary={<>
                            <Typography fontWeight={600} color="#7a63ff" component="span">{msg.userName}</Typography>
                            <Chip label={dayjs(msg.createdAt?.toDate?.()).format('HH:mm, DD MMM') || ''} size="small" sx={{ ml: 1 }} />
                          </>}
                          secondary={<span style={{ background: msg.userId === user?.uid ? '#e1bee7' : '#fff', padding: '8px 14px', borderRadius: 16, display: 'inline-block', maxWidth: 320 }}>{msg.text}</span>}
                          sx={{ textAlign: msg.userId === user?.uid ? 'right' : 'left' }}
                        />
                      </ListItem>
                    ))}
                    <div ref={chatEndRef} />
                  </List>
                </Paper>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField
                    fullWidth
                    placeholder="Type your message..."
                    value={newMsg}
                    onChange={e => setNewMsg(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    size="small"
                  />
                  <IconButton color="primary" onClick={handleSend} disabled={!newMsg.trim()}><Send /></IconButton>
                </Box>
              </Box>
              {/* Notes Section */}
              <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Typography variant="h6" color="#5e35b1">Shared Notes</Typography>
                  <Tooltip title="Upload Note"><IconButton color="primary" onClick={handleUploadOpen}><CloudUpload /></IconButton></Tooltip>
                </Box>
                <Paper variant="outlined" sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: '#f3f6fa', borderRadius: 3, maxHeight: { xs: 300, md: '100%' } }}>
                  <List>
                    {validNotes.length === 0 && <Typography color="text.secondary">No notes available.</Typography>}
                    {validNotes.map(note => (
                      <ListItem key={note.id} sx={{ mb: 2, border: newSharedNoteIds.includes(note.id) ? '2px solid #00bcd4' : undefined, borderRadius: 2, background: newSharedNoteIds.includes(note.id) ? '#e0f7fa' : undefined }} secondaryAction={
                        <Box>
                          <Tooltip title="Download">
                            <IconButton color="primary" onClick={() => handleDownload(note.fileUrl)}><Download /></IconButton>
                          </Tooltip>
                          {note.uploadedBy === (profile.fullName || user?.email) && (
                            <>
                              <Tooltip title="Share">
                                <IconButton color="success" onClick={() => handleShareOpen(note)}>
                                  <span role="img" aria-label="share">🔗</span>
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton color="error" onClick={() => handleDeleteNote(note)}><Delete /></IconButton>
                              </Tooltip>
                            </>
                          )}
                        </Box>
                      }>
                        <ListItemText
                          primary={<Box display="flex" alignItems="center" gap={1}>
                            <Typography fontWeight={600}>{note.fileName}</Typography>
                            <Chip label={dayjs(note.uploadedAt?.toDate?.()).format('DD MMM YYYY') || ''} size="small" sx={{ ml: 1 }} />
                            <Chip label={`Expires: ${dayjs(note.expiry).format('DD MMM')}`} size="small" sx={{ ml: 1, bgcolor: '#ffe0b2' }} />
                            {note.sharedWith && note.sharedWith.length > 0 && (
                              <Tooltip title={note.sharedWith.join(', ')}>
                                <Chip label={`Shared`} size="small" sx={{ ml: 1, bgcolor: '#e0f7fa', color: '#00796b' }} />
                              </Tooltip>
                            )}
                            {newSharedNoteIds.includes(note.id) && (
                              <Chip label="New" size="small" sx={{ ml: 1, bgcolor: '#00bcd4', color: '#fff' }} />
                            )}
                          </Box>}
                          secondary={<Box display="flex" alignItems="center" gap={1}>
                            <span>{note.desc}</span>
                            {note.sharedWith && note.sharedWith.length > 0 && (
                              <AvatarGroup max={4} sx={{ ml: 1 }}>
                                {note.sharedWith.map(email => {
                                  const u = allUsers.find(u => u.email === email);
                                  return <Avatar key={email} src={u?.avatar}>{u?.name?.[0]}</Avatar>;
                                })}
                              </AvatarGroup>
                            )}
                          </Box>}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Box>
            </Box>
          </>
        )}
        {/* Share Note Dialog */}
        <Dialog open={shareDialogOpen} onClose={handleShareClose} maxWidth="xs" fullWidth>
          <DialogTitle>Share Note</DialogTitle>
          <DialogContent>
            <Autocomplete
              multiple
              options={allUsers.filter(u => u.email !== user.email)}
              getOptionLabel={option => option.name + ' (' + option.email + ')'}
              value={shareEmails}
              onChange={(_, val) => setShareEmails(val)}
              renderInput={params => <TextField {...params} label="Select users to share with" margin="dense" />}
              renderOption={(props, option) => (
                <li {...props} key={option.email} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Avatar src={option.avatar} sx={{ width: 24, height: 24 }}>{option.name[0]}</Avatar>
                  <span>{option.name} ({option.email})</span>
                </li>
              )}
              disabled={!!shareSuccess}
            />
            {shareError && <div style={{ color: 'red', marginTop: 8 }}>{shareError}</div>}
            {shareSuccess && <div style={{ color: 'green', marginTop: 8 }}>{shareSuccess}</div>}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleShareClose}>Cancel</Button>
            <Button onClick={handleShareNote} variant="contained" color="success" disabled={!!shareSuccess}>Share</Button>
          </DialogActions>
        </Dialog>
        {/* Upload Dialog */}
        <Dialog open={uploadOpen} onClose={handleUploadClose} maxWidth="xs" fullWidth>
          <DialogTitle>Upload Note / Document</DialogTitle>
          <DialogContent>
            <Button variant="outlined" component="label" fullWidth sx={{ mb: 2 }}>
              Select File
              <input type="file" hidden onChange={handleFileChange} />
            </Button>
            {file && <div style={{ marginBottom: 8 }}>{file.name}</div>}
            <TextField
              label="Description (optional)"
              fullWidth
              margin="dense"
              value={desc}
              onChange={e => setDesc(e.target.value)}
            />
            {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
            {uploading && <LinearProgress sx={{ mt: 2 }} />}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleUploadClose}>Cancel</Button>
            <Button onClick={handleUpload} variant="contained" color="primary" disabled={uploading}>Upload</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default ChatsAndNotes;
