// frontend/src/components/Dashboard.jsx
import React from 'react';
import './Dashboard.css';

const Dashboard = ({ onLaunchProject }) => {
  const projects = [
    {
      id: 1,
      title: "Data Cleaning 101",
      difficulty: "Junior",
      desc: "Fix a messy retail dataset. Remove duplicates and standardize dates.",
      icon: "🧹",
      color: "bg-green-100"
    },
    {
      id: 2,
      title: "3-Statement Modeling",
      difficulty: "Associate",
      desc: "Link Income Statement to Balance Sheet. Ensure the model balances.",
      icon: "🏛️",
      color: "bg-blue-100"
    },
    {
      id: 3,
      title: "SaaS Valuation (DCF)",
      difficulty: "Senior",
      desc: "Calculate Enterprise Value using Discounted Cash Flow. Determine the implied share price.",
      icon: "📈",
      color: "bg-purple-100"
    }
  ];

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Financial Simulator 🚀</h1>
        <p>Select a simulation to begin your shift.</p>
      </header>

      <div className="projects-grid">
        {projects.map((p) => (
          <div key={p.id} className="project-card" onClick={() => onLaunchProject(p.id)}>
            <div className={`icon-box ${p.color}`}>{p.icon}</div>
            <div className="card-content">
              <span className={`badge ${p.difficulty}`}>{p.difficulty}</span>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
            <button className="launch-btn">Start Project &rarr;</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;