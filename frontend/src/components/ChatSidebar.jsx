// frontend/src/components/ChatSidebar.jsx
import React, { useEffect, useRef } from 'react';
import './ChatSidebar.css';

const ChatSidebar = ({ messages }) => {
  const endOfMessagesRef = useRef(null);

  // Auto-scroll to bottom when a new message arrives
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="sidebar-container">
      {/* Header: The Boss Profile */}
      <div className="sidebar-header">
        <div className="avatar">👨‍💼</div>
        <div className="vp-info">
          <h3>Marcus (VP)</h3>
          <span className="status">● Online (Watching)</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="messages-area">
        {messages.length === 0 && (
          <div className="system-message">Marcus has joined the chat.</div>
        )}

        {messages.map((msg, index) => (
          <div key={index} className={`message-bubble ${msg.sender}`}>
            {msg.sender === 'vp' && <div className="msg-avatar">👨‍💼</div>}
            
            <div className="msg-content">
              {msg.text}
              {/* Show score only if it exists */}
              {msg.score !== undefined && (
                <div className="score-badge">
                  Current Score: {msg.score}/100
                </div>
              )}
            </div>
          </div>
        ))}
        {/* Invisible element to auto-scroll to */}
        <div ref={endOfMessagesRef} />
      </div>

      {/* Input Area (Disabled for realism) */}
      <div className="input-area">
        <input disabled placeholder="Reply disabled. Fix the model." />
      </div>
    </div>
  );
};

export default ChatSidebar;