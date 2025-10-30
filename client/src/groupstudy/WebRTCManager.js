// WebRTC connection manager for video meetings
// Handles peer connections, media streams, and signaling via Firestore
import { db } from '../firebase';
import { collection, addDoc, doc, setDoc, onSnapshot, updateDoc, getDoc, serverTimestamp } from 'firebase/firestore';

export default class WebRTCManager {
  constructor(localVideoRef, meetingId, userName) {
    this.localVideoRef = localVideoRef;
    this.meetingId = meetingId;
    this.userName = userName;
    this.peerConnections = {};
    this.localStream = null;
    this.remoteStreams = {};
    this.iceServers = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        {
          urls: 'turn:openrelay.metered.ca:80',
          username: 'openrelayproject',
          credential: 'openrelayproject'
        }
      ]
    };
  }

  async initLocalStream() {
    this.localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    if (this.localVideoRef.current) {
      this.localVideoRef.current.srcObject = this.localStream;
    }
  }

  async joinMeeting() {
    // Listen for new participants and signaling data
    const participantsRef = collection(db, 'meetings', this.meetingId, 'participants');
    onSnapshot(participantsRef, async (snap) => {
      const all = snap.docs.map(doc => doc.data());
      for (const p of all) {
        if (p.name !== this.userName && !this.peerConnections[p.name]) {
          await this.createPeerConnection(p.name);
        }
      }
    });
    // Listen for signaling messages
    const signalsRef = collection(db, 'meetings', this.meetingId, 'signals');
    onSnapshot(signalsRef, async (snap) => {
      for (const docSnap of snap.docs) {
        const data = docSnap.data();
        if (data.to === this.userName) {
          await this.handleSignal(data);
        }
      }
    });
  }

  async createPeerConnection(peerId) {
    const pc = new RTCPeerConnection(this.iceServers);
    this.peerConnections[peerId] = pc;
    // Add local stream tracks
    this.localStream.getTracks().forEach(track => pc.addTrack(track, this.localStream));
    // Handle remote stream
    pc.ontrack = (event) => {
      this.remoteStreams[peerId] = event.streams[0];
      // UI will attach this stream to video element
    };
    // ICE candidate
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.sendSignal(peerId, { type: 'ice', candidate: event.candidate });
      }
    };
    // Create offer if joining
    if (this.userName < peerId) {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      this.sendSignal(peerId, { type: 'offer', sdp: offer });
    }
  }

  async handleSignal(data) {
    const pc = this.peerConnections[data.from];
    if (!pc) return;
    if (data.type === 'offer') {
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      this.sendSignal(data.from, { type: 'answer', sdp: answer });
    } else if (data.type === 'answer') {
      await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
    } else if (data.type === 'ice') {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch {}
    }
  }

  async sendSignal(peerId, payload) {
    await addDoc(collection(db, 'meetings', this.meetingId, 'signals'), {
      from: this.userName,
      to: peerId,
      ...payload,
      timestamp: serverTimestamp(),
    });
  }

  getRemoteStream(peerId) {
    return this.remoteStreams[peerId] || null;
  }

  async leaveMeeting() {
    Object.values(this.peerConnections).forEach(pc => pc.close());
    this.peerConnections = {};
    this.remoteStreams = {};
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
  }
}
