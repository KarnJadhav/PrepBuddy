import React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';

const WhiteboardModal = ({ open, onClose }) => {
  // Placeholder for whiteboard tool integration
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Collaborative Whiteboard</DialogTitle>
      <DialogContent>
        <div style={{ height: 400, background: '#fff', border: '1px solid #e0e0e0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: '#888' }}>[Whiteboard tool coming soon]</span>
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default WhiteboardModal;
