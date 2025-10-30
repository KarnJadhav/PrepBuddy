import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem } from '@mui/material';

const subjects = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English', 'History', 'Geography', 'Economics', 'Other'
];

const GroupCreateDialog = ({ open, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!name.trim() || !subject.trim()) {
      setError('Please enter group name and select subject.');
      return;
    }
    onCreate({ name: name.trim(), subject });
    setName('');
    setSubject('');
    setError('');
    onClose();
  };

  const handleClose = () => {
    setName('');
    setSubject('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>Create or Join Group</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Group Name"
          type="text"
          fullWidth
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <TextField
          select
          margin="dense"
          label="Subject"
          fullWidth
          value={subject}
          onChange={e => setSubject(e.target.value)}
        >
          {subjects.map(subj => (
            <MenuItem key={subj} value={subj}>{subj}</MenuItem>
          ))}
        </TextField>
        {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleCreate} variant="contained" color="primary">Create</Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupCreateDialog;
