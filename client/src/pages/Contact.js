import React, { useState } from 'react';
import { Container, TextField, Button, Typography, Box } from '@mui/material';
import { motion } from 'framer-motion';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Connect to backend or Firebase for contact form submission
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8 }}>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.7 }}>
          <Typography variant="h4" gutterBottom>Contact Us</Typography>
          <form onSubmit={handleSubmit}>
            <TextField label="Name" fullWidth margin="normal" value={name} onChange={e => setName(e.target.value)} required />
            <TextField label="Email" type="email" fullWidth margin="normal" value={email} onChange={e => setEmail(e.target.value)} required />
            <TextField label="Message" multiline rows={4} fullWidth margin="normal" value={message} onChange={e => setMessage(e.target.value)} required />
            <Button type="submit" variant="contained" color="primary" fullWidth sx={{ mt: 2 }}>Send</Button>
          </form>
        </motion.div>
      </Box>
    </Container>
  );
};

export default Contact;
