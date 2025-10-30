import React, { useState, useRef } from 'react';
import './AIAssistant.css';
import PsychologyIcon from '@mui/icons-material/Psychology';

export default function AIAssistant({ analytics = {}, dashboard = {} }) {
  const [messages, setMessages] = useState([
    { sender: 'mentor', text: "Hi! I'm your AI Mentor. Upload a PDF or ask me anything about your study, progress, or weaknesses!", timestamp: new Date().toLocaleTimeString() },
  ]);
  const [input, setInput] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const sendMessage = async () => {
    if (!input.trim() && !file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('userText', input);
    formData.append('analytics', JSON.stringify(analytics));
    formData.append('dashboard', JSON.stringify(dashboard));
    if (file) formData.append('file', file);

    try {
      const response = await fetch('/api/mentor', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
        setMessages(prev => [
          ...prev,
          { sender: 'user', text: input, timestamp: new Date().toLocaleTimeString() },
          { sender: 'mentor', text: data.choices[0].message.content, timestamp: new Date().toLocaleTimeString() }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          { sender: 'user', text: input, timestamp: new Date().toLocaleTimeString() },
          { sender: 'mentor', text: 'No valid answer. Raw response: ' + JSON.stringify(data), timestamp: new Date().toLocaleTimeString() }
        ]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { sender: 'user', text: input, timestamp: new Date().toLocaleTimeString() },
        { sender: 'mentor', text: 'Error fetching answer: ' + (err.message || err.toString()), timestamp: new Date().toLocaleTimeString() }
      ]);
    }
    setInput('');
    setFile(null);
    setLoading(false);
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="ai-assistant-page">
      <div className="ai-header">
        <PsychologyIcon fontSize="large" />
        <h2>PrepBuddy AI Mentor</h2>
      </div>
      <div className="ai-chat-window">
        {messages.map((msg, idx) => (
          <div key={idx} className={`ai-message ${msg.sender}`}>
            <div className="ai-bubble">{msg.text}</div>
            <div className="ai-timestamp">{msg.timestamp}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="ai-input-bar">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your question..."
          disabled={loading}
        />
        <input
          type="file"
          accept=".pdf"
          onChange={e => setFile(e.target.files[0])}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || (!input.trim() && !file)}>
          {loading ? 'Thinking...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
