import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField } from '@mui/material';

const GroupCreateDialog = ({ open, onClose, onCreate }) => {
  const [groupName, setGroupName] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    if (!groupName.trim()) {
      setError('Group name is required');
      return;
    }
    onCreate(groupName.trim());
    setGroupName('');
    setError('');
  };

  const handleClose = () => {
    setGroupName('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>Create New Group</DialogTitle>
      <DialogContent>
        <TextField
          label="Group Name"
          fullWidth
          margin="dense"
          value={groupName}
          onChange={e => setGroupName(e.target.value)}
          error={!!error}
          helperText={error}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleCreate} variant="contained" color="primary">Create</Button>
      </DialogActions>
    </Dialog>
  );
};

export default GroupCreateDialog;
