import React, { useState, useRef, useEffect } from 'react';
import './Chatbot.css';
import AnalyticsDashboard from './AnalyticsDashboard';
import Dashboard from '../pages/Dashboard';
import PsychologyIcon from '@mui/icons-material/Psychology';

const MENTOR_AVATAR = 'https://i.imgur.com/7k12EPD.png'; // Replace with mentor avatar if available


function AIMentor({ analytics = {}, dashboard = {} }) {
  const [messages, setMessages] = useState([
    { sender: 'mentor', text: "Hi! I'm your AI Mentor. I can motivate you, help solve your study problems, and create a personalized study plan or tasks. Ask me anything about your progress, weaknesses, or how to improve!", timestamp: new Date().toLocaleTimeString() },
  ]);
  const [input, setInput] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const [voices, setVoices] = useState([]);
  const [indianVoice, setIndianVoice] = useState(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Load available voices and pick Indian English if available
  useEffect(() => {
    if (!window.speechSynthesis) return;
    const loadVoices = () => {
      const allVoices = window.speechSynthesis.getVoices();
      setVoices(allVoices);
      // Prefer Indian English voice
      const indian = allVoices.find(v =>
        (v.lang === 'en-IN' || v.name.toLowerCase().includes('india') || v.name.toLowerCase().includes('indian'))
      );
      setIndianVoice(indian || null);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    // Cleanup
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  // Speak mentor's latest reply if voice is enabled, using Indian accent if available
  useEffect(() => {
    if (!voiceEnabled) return;
    if (messages.length < 1) return;
    const last = messages[messages.length - 1];
    if (last.sender === 'mentor' && last.text) {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(last.text);
        if (indianVoice) {
          utter.voice = indianVoice;
          utter.lang = indianVoice.lang;
        } else {
          utter.lang = 'en-IN';
        }
        utter.rate = 1;
        utter.pitch = 1;
        utter.volume = 1;
        window.speechSynthesis.speak(utter);
      }
    }
    // eslint-disable-next-line
  }, [messages, voiceEnabled, indianVoice]);

  // Speech-to-text (voice input)
  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    if (!recognitionRef.current) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'en-IN';
      recognitionRef.current.interimResults = false;
      recognitionRef.current.maxAlternatives = 1;
    }
    const recognition = recognitionRef.current;
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setListening(false);
      // Automatically send the message after speech recognition
      setTimeout(() => {
        if (transcript && transcript.trim()) {
          setInput('');
          setMessages(prev => [...prev, { sender: 'user', text: transcript, timestamp: new Date().toLocaleTimeString() }]);
          setLoading(true);
          sendMessage(transcript).then(() => setLoading(false));
        }
      }, 200); // Small delay to ensure input updates visually
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
  }, []);

  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }
    if (listening) {
      recognitionRef.current && recognitionRef.current.stop();
      setListening(false);
    } else {
      recognitionRef.current && recognitionRef.current.start();
      setListening(true);
    }
  };

  // Enhanced system prompt for motivation, problem-solving, and study planning
  const SYSTEM_PROMPT = `
You are an AI mentor for students. Your goals:
- Motivate the student with positive, actionable encouragement.
- Help the student solve their study problems and answer academic questions.
- Suggest personalized study plans and break down goals into daily/weekly tasks.
- Use the student's analytics and dashboard data to give specific, relevant advice.
- If the student asks for a study plan, generate a detailed, actionable plan with tasks and deadlines.
- If the student is struggling, offer empathy and practical steps to improve.
- Always be supportive, friendly, and solution-oriented.
Today's date: October 28, 2025.
Student Analytics: ${JSON.stringify(analytics)}
Student Dashboard: ${JSON.stringify(dashboard)}
`;

  const sendMessage = async (userText) => {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer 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',
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'PrepBuddy Mentor',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userText },
          ],
        }),
      });
      const data = await response.json();
      if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
        setMessages(prev => [...prev, { sender: 'mentor', text: data.choices[0].message.content, timestamp: new Date().toLocaleTimeString() }]);
      } else {
        // Show the actual error or response for debugging
        setMessages(prev => [...prev, { sender: 'mentor', text: 'No valid answer. Raw response: ' + JSON.stringify(data), timestamp: new Date().toLocaleTimeString() }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'mentor', text: 'Error fetching answer: ' + (err.message || err.toString()), timestamp: new Date().toLocaleTimeString() }]);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { sender: 'user', text: input, timestamp: new Date().toLocaleTimeString() }]);
    setInput('');
    setLoading(true);
    await sendMessage(input);
    setLoading(false);
  };

  // Quick action: Suggest Study Plan
  const handleSuggestPlan = async () => {
    setMessages(prev => [...prev, { sender: 'user', text: 'Can you suggest a personalized study plan for me?', timestamp: new Date().toLocaleTimeString() }]);
    setLoading(true);
    await sendMessage('Can you suggest a personalized study plan for me?');
    setLoading(false);
  };

  return (
    <>
      {!open && (
        <button
          className="chatbot-float-icon"
          style={{ right: 100, background: '#22c55e' }}
          onClick={() => setOpen(true)}
          title="Ask AI Mentor"
        >
          <PsychologyIcon style={{ color: '#fff', fontSize: 32 }} />
        </button>
      )}
      {open && (
        <div className="chatbot-container chatbot-sendbird-style" style={{ border: '2px solid #22c55e' }}>
          <div className="chatbot-header" style={{ background: '#22c55e', color: '#fff', display: 'flex', alignItems: 'center' }}>
            <div className="chatbot-header-avatar">
              <img src={MENTOR_AVATAR} alt="Mentor" />
            </div>
            <div className="chatbot-header-title">AI Mentor</div>
            {/* Voice toggle button */}
            <button
              onClick={() => setVoiceEnabled(v => !v)}
              style={{ marginLeft: 'auto', marginRight: 8, background: 'transparent', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer' }}
              title={voiceEnabled ? 'Disable Voice' : 'Enable Voice'}
            >
              {voiceEnabled ? '🔊' : '🔈'}
            </button>
            <button className="chatbot-close-btn" onClick={() => setOpen(false)} title="Close">×</button>
          </div>
          {/* Quick action button for study plan */}
          <div style={{ padding: '8px 20px 0 20px', textAlign: 'right' }}>
            <button onClick={handleSuggestPlan} style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 16px', fontWeight: 600, cursor: 'pointer', marginBottom: 8, fontSize: 14, boxShadow: '0 2px 8px #22c55e22' }} disabled={loading}>
              Suggest Study Plan
            </button>
          </div>
          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chatbot-message ${msg.sender}`}> 
                <div className={`chatbot-message-bubble chatbot-bubble-${msg.sender}`}
                  style={{
                    background: msg.sender === 'user' ? '#22c55e' : '#fff',
                    color: msg.sender === 'user' ? '#fff' : '#222',
                    borderRadius: msg.sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    boxShadow: '0 2px 8px rgba(60,60,120,0.10)',
                    padding: '14px 18px',
                    marginBottom: '8px',
                    maxWidth: '80%',
                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 2, color: msg.sender === 'user' ? '#fff' : '#22c55e' }}>{msg.sender === 'user' ? 'You' : 'AI Mentor'}</div>
                  <span style={{ display: 'block', marginBottom: 4, wordBreak: 'break-word', fontSize: '1.05rem' }}>{msg.text}</span>
                  <div style={{ fontSize: '0.8rem', color: msg.sender === 'user' ? '#bbf7d0' : '#a1a1aa', marginTop: 2 }}>{msg.timestamp}</div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="chatbot-input-area" style={{ background: '#f3f4f6', padding: '14px 20px', borderTop: '1px solid #e0e7ff', display: 'flex', alignItems: 'center' }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about your progress, problems, or tips..."
              className="chatbot-input"
              style={{ flex: 1, padding: '10px 14px', borderRadius: 12, border: '1px solid #bbf7d0', fontSize: '1rem', outline: 'none', marginRight: 8, background: '#fff' }}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              disabled={loading}
            />
            <button
              onClick={handleMicClick}
              style={{ background: listening ? '#f87171' : '#22c55e', color: '#fff', border: 'none', borderRadius: '50%', width: 40, height: 40, marginRight: 8, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }}
              title={listening ? 'Listening...' : 'Speak your question'}
              disabled={loading}
            >
              {listening ? '🎤' : '🗣️'}
            </button>
            <button onClick={handleSend} className="chatbot-send-btn" style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 22px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} disabled={loading || !input.trim()}>
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
          <div className="chatbot-footer">AI Mentor powered by <b>PrepBuddy</b></div>
        </div>
      )}
    </>
  );
}

export default AIMentor;
