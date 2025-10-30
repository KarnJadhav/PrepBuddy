


import React, { useState, useRef, useEffect } from 'react';
import './Chatbot.css';

const BOT_AVATAR = 'https://i.imgur.com/7k12EPD.png';

function Chatbot() {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "Hi! 👋 I'm PrepBuddy, your guide today.", timestamp: new Date().toLocaleTimeString() },
  ]);
  const [input, setInput] = useState('');
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Date separator (for demo, static date)
  const dateSeparator = <div className="chatbot-date-separator">October 15, 2024</div>;

  // Option click handler (for demo, just adds message)
  const handleOptionClick = async (optionText) => {
    setMessages(prev => [...prev, { sender: 'user', text: optionText, timestamp: new Date().toLocaleTimeString() }]);
    setLoading(true);
    await sendMessage(optionText);
    setLoading(false);
  };

  const sendMessage = async (userText) => {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer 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',
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'PrepBuddy',
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o',
          messages: [
            { role: 'user', content: userText },
          ],
        }),
      });
      const data = await response.json();
      const botReply = data.choices?.[0]?.message?.content || 'Sorry, I could not get an answer.';
      setMessages(prev => [...prev, { sender: 'bot', text: botReply, timestamp: new Date().toLocaleTimeString() }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Error fetching answer. Please try again later.', timestamp: new Date().toLocaleTimeString() }]);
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

  return (
    <>
      {!open && (
        <button
          className="chatbot-float-icon"
          onClick={() => setOpen(true)}
          title="Chat with PrepBuddy AI"
        >
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="20" cy="20" r="20" fill="#6366f1" />
              <path d="M12 18C12 15.7909 13.7909 14 16 14H24C26.2091 14 28 15.7909 28 18V22C28 24.2091 26.2091 26 24 26H18L14 30V22C12.8954 22 12 21.1046 12 20V18Z" fill="white" />
              <circle cx="17" cy="20" r="1.5" fill="#6366f1" />
              <circle cx="20" cy="20" r="1.5" fill="#6366f1" />
              <circle cx="23" cy="20" r="1.5" fill="#6366f1" />
            </svg>
          </span>
        </button>
      )}
      {open && (
        <div className="chatbot-container chatbot-sendbird-style">
          <div className="chatbot-header">
            <div className="chatbot-header-avatar">
              <img src={BOT_AVATAR} alt="Bot" />
            </div>
            <div className="chatbot-header-title">PrepBuddy</div>
            <button className="chatbot-close-btn" onClick={() => setOpen(false)} title="Close">×</button>
          </div>
          {dateSeparator}
          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chatbot-message ${msg.sender}`}> 
                <div className={`chatbot-message-bubble chatbot-bubble-${msg.sender} ${msg.isOption ? 'chatbot-option-bubble' : ''}`}
                  style={{
                    background: msg.sender === 'user' ? '#6366f1' : '#fff',
                    color: msg.sender === 'user' ? '#fff' : '#222',
                    borderRadius: msg.sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                    boxShadow: '0 2px 8px rgba(60,60,120,0.10)',
                    padding: '14px 18px',
                    marginBottom: '8px',
                    maxWidth: '80%',
                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 2, color: msg.sender === 'user' ? '#fff' : '#6366f1' }}>{msg.sender === 'user' ? 'You' : 'PrepBuddy'}</div>
                  <span style={{ display: 'block', marginBottom: 4, wordBreak: 'break-word', fontSize: '1.05rem' }}>{msg.text}</span>
                  <div style={{ fontSize: '0.8rem', color: msg.sender === 'user' ? '#e0e7ff' : '#a1a1aa', marginTop: 2 }}>{msg.timestamp}</div>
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
              placeholder="Type your message..."
              className="chatbot-input"
              style={{ flex: 1, padding: '10px 14px', borderRadius: 12, border: '1px solid #c7d2fe', fontSize: '1rem', outline: 'none', marginRight: 8, background: '#fff' }}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              disabled={loading}
            />
            <button onClick={handleSend} className="chatbot-send-btn" style={{ background: '#6366f1', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 22px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} disabled={loading || !input.trim()}>
              {loading ? 'Sending...' : 'Send'}
            </button>
          </div>
          <div className="chatbot-footer">Powered by <b>PrepBuddy</b></div>
        </div>
      )}
    </>
  );
}

export default Chatbot;
