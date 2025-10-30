import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, LinearProgress } from '@mui/material';

const FileUploadDialog = ({ open, onClose, onUpload, uploading }) => {
  const [file, setFile] = useState(null);
  const [desc, setDesc] = useState('');
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  const handleUpload = () => {
    if (!file) {
      setError('Please select a file.');
      return;
    }
    onUpload(file, desc);
  };

  const handleClose = () => {
    setFile(null);
    setDesc('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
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
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleUpload} variant="contained" color="primary" disabled={uploading}>Upload</Button>
      </DialogActions>
    </Dialog>
  );
};

export default FileUploadDialog;
