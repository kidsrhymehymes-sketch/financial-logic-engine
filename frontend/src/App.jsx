// frontend/src/App.jsx
import React, { useState } from 'react';
import ExcelGrid from './components/ExcelGrid';
import ChatSidebar from './components/ChatSidebar';
import Dashboard from './components/Dashboard';

function App() {
  const [currentProject, setCurrentProject] = useState(null); 
  const [messages, setMessages] = useState([]);

 const launchProject = (id) => {
    setCurrentProject(id);
    if (id === 1) {
      setMessages([{ sender: 'vp', text: "Project 1: Data Cleaning. Clean up the messy dates and revenue." }]);
    } else if (id === 2) {
      setMessages([{ sender: 'vp', text: "Project 2: 3-Statement Model. Link Net Income to the Balance Sheet." }]);
    } else if (id === 3) {
      setMessages([{ sender: 'vp', text: "Project 3: SaaS Valuation. Build a DCF model. Calculate the Implied Share Price to decide if we buy." }]);
    }
  };

  const handleVPFeedback = (feedbackData) => {
    setMessages(prev => [...prev, { sender: 'user', text: "Submitted Model v1.0" }]);
    setTimeout(() => {
      setMessages(prev => [...prev, { 
        sender: 'vp', 
        text: feedbackData.passed ? `Approved. ${feedbackData.vp_message}` : feedbackData.vp_message,
        score: feedbackData.score 
      }]);
      
      if (!feedbackData.passed && feedbackData.feedback) {
         feedbackData.feedback.forEach(point => {
            setMessages(prev => [...prev, { sender: 'vp', text: point }]);
         });
      }
    }, 600);
  };

  // SCREEN 1: DASHBOARD
  if (!currentProject) {
    return <Dashboard onLaunchProject={launchProject} />;
  }

  // SCREEN 2: WORKSPACE
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
        {/* Navigation Bar */}
        <div style={{ padding: '15px 40px', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <div>
                <h2 style={{ margin: 0, fontSize: '18px', color: '#1e293b' }}>
                  Project {currentProject} Workspace
                </h2>
             </div>
             <button 
               onClick={() => setCurrentProject(null)}
               style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#475569' }}
             >
               &larr; Back to Dashboard
             </button>
        </div>
        
        <div style={{ flex: 1, overflow: 'auto', padding: '20px 40px' }}>
            {/* THIS IS THE FIXED PART */}
            <ExcelGrid 
               key={currentProject} 
               projectId={currentProject} 
               onSubmissionComplete={handleVPFeedback} 
            />
        </div>
      </div>
      <ChatSidebar messages={messages} />
    </div>
  );
}

export default App;