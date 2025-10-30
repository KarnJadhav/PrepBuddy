const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const admin = require('firebase-admin');
const multer = require('multer');
const path = require('path');


const http = require('http');
const { Server } = require('socket.io');


const app = express();
app.use(cors());
app.use(bodyParser.json());
// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });


// AI Mentor endpoint with file upload
const fetch = require('node-fetch');
// Place this after 'const upload = multer({ storage });'

app.post('/api/mentor', upload.single('file'), async (req, res) => {
  try {
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({ error: 'OpenRouter API key is missing. Set OPENROUTER_API_KEY in your environment.' });
    }
    const userText = req.body.userText || '';
    const analytics = req.body.analytics || '{}';
    const dashboard = req.body.dashboard || '{}';
    let fileContext = '';
    if (req.file) {
      fileContext = `User uploaded file: ${req.file.originalname}`;
    }
    const systemPrompt = `You are PrepBuddy AI Mentor. Answer all questions correctly and help the user with their study, progress, and weaknesses.\nAnalytics: ${analytics}\nDashboard: ${dashboard}\n${fileContext}`;
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userText }
    ];
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-3.5-turbo',
        messages,
      })
    });
    const text = await response.text();
    try {
      const data = JSON.parse(text);
      res.json(data);
    } catch (jsonErr) {
      res.status(502).json({ error: 'Invalid response from OpenRouter', details: text });
    }
  } catch (err) {
    res.status(500).json({ error: err.message || err.toString() });
  }
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const meetings = {};

io.on('connection', (socket) => {
  socket.on('join-meeting', ({ meetingId }) => {
    if (!meetings[meetingId]) meetings[meetingId] = new Set();
    meetings[meetingId].add(socket.id);
    socket.join(meetingId);
    // Send current participants
    io.to(meetingId).emit('participants', Array.from(meetings[meetingId]));
    // Notify others
    socket.to(meetingId).emit('user-joined', socket.id);
    socket.meetingId = meetingId;
  });

  socket.on('leave-meeting', ({ meetingId }) => {
    if (meetings[meetingId]) {
      meetings[meetingId].delete(socket.id);
      if (meetings[meetingId].size === 0) delete meetings[meetingId];
      else io.to(meetingId).emit('participants', Array.from(meetings[meetingId]));
    }
    socket.leave(meetingId);
    socket.to(meetingId).emit('user-left', socket.id);
    delete socket.meetingId;
  });

  socket.on('disconnect', () => {
    const meetingId = socket.meetingId;
    if (meetingId && meetings[meetingId]) {
      meetings[meetingId].delete(socket.id);
      if (meetings[meetingId].size === 0) delete meetings[meetingId];
      else io.to(meetingId).emit('participants', Array.from(meetings[meetingId]));
      socket.to(meetingId).emit('user-left', socket.id);
    }
  });
});

// Initialize Firebase Admin SDK
// Replace with your Firebase service account key file



// In-memory group storage
// { groupId: { name, subject, host, description, maxMembers, members: Set<userId>, messages: [], notes: {text, files}, ... } }
const groupData = {};
// In-memory user socket mapping
// { userId: socket.id }
const userSockets = {};
// In-memory private notes: { recipientId: [ { from, text, createdAt } ] }
const privateNotes = {};

io.on('connection', (socket) => {
  // Register user socket
  socket.on('register-user', ({ userId }) => {
    userSockets[userId] = socket.id;
    socket.userId = userId;
  });


  // Create group (rich details, not auto-join)
  socket.on('create-group', (group) => {
    const groupId = 'group_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    groupData[groupId] = {
      groupId,
      name: group.name,
      subject: group.subject,
      host: group.host,
      description: group.description,
      maxMembers: group.maxMembers || 30,
      members: new Set(),
      messages: [],
      notes: { text: '', files: [] },
      rating: 4.8,
      online: 0,
      lastActive: 'Just now',
      nextSessionTitle: '',
      nextSessionStatus: '',
    };
    // Broadcast to all users
    io.emit('group-created', groupData[groupId]);
  });

  // Join group
  socket.on('join-group', ({ groupId, user }) => {
    if (!groupData[groupId]) return;
    groupData[groupId].members.add(user);
    socket.join(groupId);
    // Update online count
    groupData[groupId].online = (groupData[groupId].online || 0) + 1;
    // Broadcast updated group to all
    io.emit('group-updated', groupData[groupId]);
    // Send current chat and notes to the new user
    socket.emit('init-group-data', groupData[groupId]);
    socket.to(groupId).emit('user-joined', user);
  });

  // Leave group
  socket.on('leave-group', ({ groupId, user }) => {
    if (!groupData[groupId]) return;
    groupData[groupId].members.delete(user);
    socket.leave(groupId);
    // Update online count
    groupData[groupId].online = Math.max((groupData[groupId].online || 1) - 1, 0);
    io.emit('group-updated', groupData[groupId]);
    socket.to(groupId).emit('user-left', user);
  });

  // Join group
  socket.on('join-group', ({ groupId, user }) => {
    socket.join(groupId);
    socket.groupId = groupId;
    socket.user = user;
    if (groupData[groupId]) groupData[groupId].members.add(user);
    // Send current chat and notes to the new user
    if (!groupData[groupId]) groupData[groupId] = { name: groupId, members: new Set([user]), messages: [], notes: '' };
    socket.emit('init-group-data', groupData[groupId]);
    socket.to(groupId).emit('user-joined', user);
  });

  // List all groups (with membership info)
  socket.on('list-groups', ({ userId }) => {
    const groups = Object.values(groupData).map(g => ({
      ...g,
      members: Array.from(g.members),
      joined: g.members.has(userId),
    }));
    socket.emit('groups-list', groups);
  });
  // Join a group for chat/notes
  socket.on('join-group', ({ groupId, user }) => {
    socket.join(groupId);
    socket.groupId = groupId;
    socket.user = user;
    // Send current chat and notes to the new user
    if (!groupData[groupId]) groupData[groupId] = { messages: [], notes: '' };
    socket.emit('init-group-data', groupData[groupId]);
    // Optionally notify others
    socket.to(groupId).emit('user-joined', user);
  });


  // Handle chat message (only if user is a member)
  socket.on('send-message', ({ groupId, user, text, file }) => {
    if (!groupData[groupId] || !groupData[groupId].members.has(user)) return;
    const message = { user, text, file, createdAt: new Date().toISOString() };
    groupData[groupId].messages.push(message);
    io.to(groupId).emit('receive-message', message);
  });

  // Handle private note transfer
  socket.on('send-private-note', ({ toUserId, fromUserId, text }) => {
    if (!privateNotes[toUserId]) privateNotes[toUserId] = [];
    const note = { from: fromUserId, text, createdAt: new Date().toISOString() };
    privateNotes[toUserId].push(note);
    // If recipient is online, send in real time
    if (userSockets[toUserId]) {
      io.to(userSockets[toUserId]).emit('receive-private-note', note);
    }
  });


  // Handle notes update (only if user is a member)
  socket.on('update-notes', ({ groupId, notes, user }) => {
    if (!groupData[groupId] || !groupData[groupId].members.has(user)) return;
    groupData[groupId].notes = notes;
    io.to(groupId).emit('notes-updated', notes);
  });


  // Optionally handle leaving group
  socket.on('leave-group', ({ groupId, user }) => {
    socket.leave(groupId);
    if (groupData[groupId] && groupData[groupId].members) groupData[groupId].members.delete(user);
    socket.to(groupId).emit('user-left', user);
    delete socket.groupId;
    delete socket.user;
  });

  // Clean up on disconnect
  socket.on('disconnect', () => {
    const groupId = socket.groupId;
    const user = socket.user;
    if (groupId && user) {
      socket.to(groupId).emit('user-left', user);
    }
  });
});

// Initialize Firebase Admin SDK
// Replace with your Firebase service account key file
try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
} catch (e) {
  // Already initialized
}

// Register endpoint
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const userRecord = await admin.auth().createUser({
      email,
      password,
      displayName: name,
    });
    res.status(201).json({ message: 'User registered', uid: userRecord.uid });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  // Firebase Admin SDK does not support password login, so use Firebase Auth client in frontend
  res.status(501).json({ error: 'Login should be handled on frontend with Firebase Auth.' });
});

// Health check
app.get('/', (req, res) => {
  res.send('PrepBuddy backend running');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
