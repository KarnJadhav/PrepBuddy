import React, { useState, useEffect, useRef } from "react";
import WebRTCManager from "./WebRTCManager";
import {
  Box,
  Typography,
  Grid,
  Paper,
  Avatar,
  Card,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Mic,
  Videocam,
  ScreenShare,
  Chat,
  People,
  MeetingRoom,
  PanToolAlt,
  Send,
} from "@mui/icons-material";
import {
  collection,
  setDoc,
  doc,
  onSnapshot,
  getDoc,
  serverTimestamp,
  addDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";

const OnlineMeetings = () => {
  const localVideoRef = useRef(null);
  const remoteVideoRefs = useRef({});
  const [meetingState, setMeetingState] = useState("lobby");
  const [meetingId, setMeetingId] = useState("");
  const [userName, setUserName] = useState("");
  const [participants, setParticipants] = useState([]);
  const [webrtcManager, setWebrtcManager] = useState(null);
  const [error, setError] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [copySuccess, setCopySuccess] = useState("");

  // 🎥 Initialize WebRTC once joined
  useEffect(() => {
    if (meetingState === "meeting" && meetingId && userName) {
      const manager = new WebRTCManager(localVideoRef, meetingId, userName);
      setWebrtcManager(manager);
      manager.initLocalStream();
      manager.joinMeeting();
    }
  }, [meetingState, meetingId, userName]);

  // 👥 Realtime participant updates
  useEffect(() => {
    if (!meetingId || meetingState !== "meeting") return;
    const unsub = onSnapshot(
      collection(db, "meetings", meetingId, "participants"),
      (snap) => setParticipants(snap.docs.map((doc) => doc.data()))
    );
    return unsub;
  }, [meetingId, meetingState]);

  // 💬 Live chat updates
  useEffect(() => {
    if (!meetingId || meetingState !== "meeting") return;
    const q = query(
      collection(db, "meetings", meetingId, "chat"),
      orderBy("timestamp", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setChatMessages(snap.docs.map((doc) => doc.data()));
    });
    return unsub;
  }, [meetingId, meetingState]);

  // 🎤 Mute toggle
  const handleToggleMute = () => {
    if (webrtcManager && webrtcManager.localStream) {
      webrtcManager.localStream.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
      setIsMuted((prev) => !prev);
    }
  };

  // 📷 Camera toggle
  const handleToggleCamera = () => {
    if (webrtcManager && webrtcManager.localStream) {
      webrtcManager.localStream.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
      setIsCameraOn((prev) => !prev);
    }
  };

  // 🧑 Host meeting
  const handleHostMeeting = async () => {
    if (!userName.trim()) return setError("Enter your name");
    const newMeetingId = Math.random().toString(36).substr(2, 8);
    await setDoc(doc(db, "meetings", newMeetingId), {
      createdAt: serverTimestamp(),
      host: userName,
    });
    await setDoc(doc(db, "meetings", newMeetingId, "participants", userName), {
      name: userName,
      role: "Host",
      joinedAt: serverTimestamp(),
    });
    setMeetingId(newMeetingId);
    setMeetingState("meeting");
    setError("");
  };

  // 👋 Join meeting
  const handleJoinMeeting = async () => {
    if (!userName.trim() || !meetingId.trim()) return setError("Enter all fields");
    const meetingRef = doc(db, "meetings", meetingId);
    const meetingSnap = await getDoc(meetingRef);
    if (!meetingSnap.exists()) return setError("Meeting not found");
    await setDoc(doc(db, "meetings", meetingId, "participants", userName), {
      name: userName,
      role: "Participant",
      joinedAt: serverTimestamp(),
    });
    setMeetingState("meeting");
    setError("");
  };

  // 💬 Send chat
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    await addDoc(collection(db, "meetings", meetingId, "chat"), {
      sender: userName,
      message: newMessage,
      timestamp: serverTimestamp(),
    });
    setNewMessage("");
  };

  // 🚪 Leave meeting
  const handleLeaveMeeting = () => {
    setMeetingState("lobby");
    setMeetingId("");
    setParticipants([]);
    setChatMessages([]);
    setUserName("");
    webrtcManager?.closeAllConnections();
  };

  return (
    <Box sx={{ bgcolor: "#0b0c10", minHeight: "100vh", p: 0 }}>
      {/* HEADER */}
      <Box sx={{ textAlign: "center", py: 4 }}>
        <Typography
          variant="h4"
          fontWeight={700}
          sx={{ color: "#7a63ff", textShadow: "0px 0px 10px rgba(122,99,255,0.8)" }}
        >
          ⚡ Real-Time Online Meetings
        </Typography>
        <Typography color="#9daaf2" sx={{ mt: 1, fontSize: 15 }}>
          Connect via video, audio, and chat — all in real-time.
        </Typography>
      </Box>

      {/* 🟣 LOBBY */}
      {meetingState === "lobby" && (
        <Paper
          elevation={10}
          sx={{
            p: 4,
            borderRadius: 4,
            bgcolor: "rgba(35, 39, 47, 0.8)",
            backdropFilter: "blur(8px)",
            maxWidth: 480,
            mx: "auto",
            mt: 6,
            boxShadow: "0 0 20px rgba(122,99,255,0.3)",
          }}
        >
          <Typography variant="h6" fontWeight={600} sx={{ mb: 2, color: "#7a63ff", textAlign: "center" }}>
            Join or Host a Meeting
          </Typography>
          <TextField
            label="Your Name"
            fullWidth
            sx={{ mb: 3, input: { color: "#fff" }, "& .MuiInputLabel-root": { color: "#9daaf2" } }}
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
          <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
            <Button
              variant="contained"
              sx={{ bgcolor: "#7a63ff", px: 3, "&:hover": { bgcolor: "#6b56f9" } }}
              startIcon={<MeetingRoom />}
              onClick={handleHostMeeting}
            >
              Host
            </Button>
            <Button
              variant="outlined"
              sx={{ borderColor: "#7a63ff", color: "#7a63ff" }}
              startIcon={<People />}
              onClick={() => setMeetingState("join")}
            >
              Join
            </Button>
          </Box>
          {error && <Typography color="error" sx={{ mt: 2, textAlign: "center" }}>{error}</Typography>}
        </Paper>
      )}

      {/* JOIN DIALOG */}
      {meetingState === "join" && (
        <Dialog open onClose={() => setMeetingState("lobby")} maxWidth="xs" fullWidth>
          <DialogTitle sx={{ textAlign: "center", color: "#7a63ff" }}>Join Meeting</DialogTitle>
          <DialogContent>
            <TextField
              label="Your Name"
              fullWidth
              sx={{ mb: 2 }}
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
            <TextField
              label="Meeting ID"
              fullWidth
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
            />
            {error && <Typography color="error">{error}</Typography>}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setMeetingState("lobby")}>Cancel</Button>
            <Button
              variant="contained"
              sx={{ bgcolor: "#7a63ff", "&:hover": { bgcolor: "#6b56f9" } }}
              onClick={handleJoinMeeting}
            >
              Join
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {/* 🟢 MEETING SCREEN */}
      {meetingState === "meeting" && (
        <>
          {/* MEETING ID & SHARE */}
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mb: 2 }}>
            <Paper elevation={2} sx={{ px: 3, py: 1.5, borderRadius: 3, bgcolor: '#fff', display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography sx={{ color: '#7a63ff', fontWeight: 700, fontSize: 16 }}>
                Meeting ID: <span style={{ color: '#222' }}>{meetingId}</span>
              </Typography>
              <Button
                size="small"
                variant="outlined"
                sx={{ ml: 1, borderColor: '#7a63ff', color: '#7a63ff', fontWeight: 600 }}
                onClick={async () => {
                  await navigator.clipboard.writeText(meetingId);
                  setCopySuccess('Copied!');
                  setTimeout(() => setCopySuccess(''), 1500);
                }}
              >
                Copy
              </Button>
              <Button
                size="small"
                variant="contained"
                sx={{ bgcolor: '#7a63ff', color: '#fff', fontWeight: 600 }}
                onClick={() => setShowShareDialog(true)}
              >
                Share
              </Button>
              {copySuccess && <Typography sx={{ color: 'green', ml: 1 }}>{copySuccess}</Typography>}
            </Paper>
          </Box>
          {/* SHARE DIALOG */}
          <Dialog open={showShareDialog} onClose={() => setShowShareDialog(false)} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ color: '#7a63ff' }}>Share Meeting</DialogTitle>
            <DialogContent>
              <Typography sx={{ mb: 2 }}>Share this Meeting ID or link with others to join:</Typography>
              <Paper sx={{ p: 2, mb: 2, bgcolor: '#f3eafe', wordBreak: 'break-all' }}>
                <Typography variant="body2" sx={{ color: '#222' }}>{meetingId}</Typography>
                <Typography variant="body2" sx={{ color: '#222', mt: 1 }}>
                  Link: <span style={{ color: '#7a63ff' }}>{window.location.origin + '/join/' + meetingId}</span>
                </Typography>
              </Paper>
              <Button
                variant="outlined"
                sx={{ borderColor: '#7a63ff', color: '#7a63ff', fontWeight: 600, mr: 2 }}
                onClick={async () => {
                  await navigator.clipboard.writeText(meetingId);
                  setCopySuccess('Copied!');
                  setTimeout(() => setCopySuccess(''), 1500);
                }}
              >
                Copy ID
              </Button>
              <Button
                variant="outlined"
                sx={{ borderColor: '#7a63ff', color: '#7a63ff', fontWeight: 600 }}
                onClick={async () => {
                  await navigator.clipboard.writeText(window.location.origin + '/join/' + meetingId);
                  setCopySuccess('Link Copied!');
                  setTimeout(() => setCopySuccess(''), 1500);
                }}
              >
                Copy Link
              </Button>
              <Button
                variant="contained"
                sx={{ bgcolor: '#7a63ff', color: '#fff', fontWeight: 600, float: 'right', mt: 2 }}
                onClick={() => {
                  setShowShareDialog(false);
                  setNewMessage(window.location.origin + '/join/' + meetingId);
                  setShowChat(true);
                }}
              >
                Share in Chat
              </Button>
              {copySuccess && <Typography sx={{ color: 'green', mt: 2 }}>{copySuccess}</Typography>}
            </DialogContent>
          </Dialog>
          <Grid container sx={{ flexGrow: 1, px: 2, pb: 12 }}>
            {/* VIDEO GRID */}
            <Grid item xs={12} md={9} sx={{ display: "flex", flexWrap: "wrap", gap: 2, justifyContent: "center" }}>
              <Card
                elevation={10}
                sx={{
                  bgcolor: "rgba(35,39,47,0.9)",
                  borderRadius: 4,
                  p: 2,
                  border: "2px solid #7a63ff",
                }}
              >
                <video ref={localVideoRef} autoPlay playsInline muted style={{ width: 280, borderRadius: 12 }} />
                <Typography align="center" sx={{ mt: 1, fontWeight: 600 }}>{userName}</Typography>
              </Card>

              {participants
                .filter((p) => p.name !== userName)
                .map((p) => (
                  <Card key={p.name} elevation={6} sx={{ bgcolor: "rgba(35,39,47,0.85)", borderRadius: 3, p: 1.5 }}>
                    <video
                      ref={(el) => {
                        remoteVideoRefs.current[p.name] = el;
                        if (el && webrtcManager?.getRemoteStream(p.name)) {
                          el.srcObject = webrtcManager.getRemoteStream(p.name);
                        }
                      }}
                      autoPlay
                      playsInline
                      style={{ width: 240, borderRadius: 10 }}
                    />
                    <Typography align="center" sx={{ mt: 1 }}>{p.name}</Typography>
                  </Card>
                ))}
            </Grid>

            {/* PARTICIPANT LIST */}
            <Grid item xs={12} md={3} sx={{ bgcolor: "rgba(35,39,47,0.8)", borderRadius: "16px 0 0 0", p: 2 }}>
              <Typography variant="subtitle1" sx={{ mb: 2, color: "#7a63ff", fontWeight: 600 }}>
                Participants ({participants.length})
              </Typography>
              <Divider sx={{ mb: 2, borderColor: "#444" }} />
              {participants.map((p) => (
                <Box key={p.name} sx={{ display: "flex", alignItems: "center", mb: 1.5, gap: 1 }}>
                  <Avatar sx={{ bgcolor: p.role === "Host" ? "#2196f3" : "#7a63ff" }}>{p.name[0]}</Avatar>
                  <Typography>{p.name}</Typography>
                </Box>
              ))}
            </Grid>
          </Grid>

          {/* CONTROL BAR */}
          <Box
            sx={{
              position: "fixed",
              bottom: 0,
              left: 0,
              width: "100%",
              bgcolor: "#fff",
              borderTop: "2px solid #e0e0e0",
              py: 2,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 3,
              zIndex: 200,
              boxShadow: "0 -2px 16px 0 rgba(31,38,135,0.08)",
            }}
          >
            <Tooltip title={isMuted ? "Unmute" : "Mute"}>
              <IconButton onClick={handleToggleMute} sx={{ bgcolor: isMuted ? "#f3eafe" : "#7a63ff", color: isMuted ? "#7a63ff" : "#fff", mx: 1, width: 56, height: 56, '&:hover': { bgcolor: "#6b56f9", color: "#fff" } }}>
                <Mic fontSize="large" />
              </IconButton>
            </Tooltip>
            <Tooltip title={isCameraOn ? "Stop Video" : "Start Video"}>
              <IconButton onClick={handleToggleCamera} sx={{ bgcolor: isCameraOn ? "#7a63ff" : "#f3eafe", color: isCameraOn ? "#fff" : "#7a63ff", mx: 1, width: 56, height: 56, '&:hover': { bgcolor: "#6b56f9", color: "#fff" } }}>
                <Videocam fontSize="large" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Share Screen (coming soon)">
              <span>
                <IconButton disabled sx={{ bgcolor: "#f3eafe", color: "#7a63ff", mx: 1, width: 56, height: 56 }}>
                  <ScreenShare fontSize="large" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Raise Hand (coming soon)">
              <span>
                <IconButton disabled sx={{ bgcolor: "#f3eafe", color: "#7a63ff", mx: 1, width: 56, height: 56 }}>
                  <PanToolAlt fontSize="large" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Chat">
              <IconButton onClick={() => setShowChat((v) => !v)} sx={{ bgcolor: showChat ? "#fc5c7d" : "#f3eafe", color: showChat ? "#fff" : "#fc5c7d", mx: 1, width: 56, height: 56, '&:hover': { bgcolor: "#fc5c7d", color: "#fff" } }}>
                <Chat fontSize="large" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Leave Meeting">
              <IconButton onClick={handleLeaveMeeting} sx={{ bgcolor: "#fff0f0", color: "#d32f2f", mx: 1, width: 56, height: 56, border: "2px solid #d32f2f", '&:hover': { bgcolor: "#d32f2f", color: "#fff" } }}>
                <MeetingRoom fontSize="large" />
              </IconButton>
            </Tooltip>
          </Box>

          {/* CHAT PANEL */}
          {showChat && (
            <Paper
              elevation={4}
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: "rgba(35,39,47,0.95)",
                maxWidth: 380,
                position: "fixed",
                bottom: 90,
                right: 40,
              }}
            >
              <Typography variant="h6" sx={{ color: "#7a63ff", mb: 1 }}>Meeting Chat</Typography>
              <Box sx={{ maxHeight: 200, overflowY: "auto", mb: 1 }}>
                {chatMessages.map((msg, i) => (
                  <Typography key={i} sx={{ color: msg.sender === userName ? "#7a63ff" : "#fff" }}>
                    <b>{msg.sender}: </b>{msg.message}
                  </Typography>
                ))}
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  sx={{
                    "& .MuiInputBase-input": { color: "#fff" },
                    "& .MuiOutlinedInput-root": { "& fieldset": { borderColor: "#555" } },
                  }}
                />
                <IconButton onClick={handleSendMessage} sx={{ color: "#7a63ff" }}>
                  <Send />
                </IconButton>
              </Box>
            </Paper>
          )}
        </>
      )}
    </Box>
  );
};

export default OnlineMeetings;
