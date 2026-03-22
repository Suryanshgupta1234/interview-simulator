import React from 'react';
import CameraFeed from './CameraFeed';
import FeedbackPanel from './FeedbackPanel';
import './InterviewLayout.css';
import { useInterview } from '../context/InterviewContext';

export default function InterviewLayout({ children }: { children: React.ReactNode }) {
  const { currentRound, goHome } = useInterview();

  const getRoundTitle = () => {
    switch (currentRound) {
      case 1: return "Round 1: Aptitude & Reasoning";
      case 2: return "Round 2: Technical / Domain";
      case 3: return "Round 3: Live Coding";
      case 4: return "Round 4: Group Discussion";
      case 5: return "Round 5: Managerial / Case";
      case 6: return "Round 6: HR Interview";
      case 7: return "Final Action / Report";
      default: return "Simulation Active";
    }
  };

  return (
    <div className="layout-container">
      {/* Top Navbar */}
      <nav className="layout-header glass-panel">
        <button 
          className="btn-secondary" 
          onClick={goHome} 
          title="Abort simulation and return to Dashboard"
          style={{ marginRight: '1rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
        >
          &larr; Abort
        </button>
        <div className="logo-area">
          <div className="logo-mark">∞</div>
          <span className="logo-text gradient-text">AntiGravity AI</span>
        </div>
        
        <div className="round-indicator">
          <span className="round-badge">
            <span className="live-dot pulse"></span>
            {getRoundTitle()}
          </span>
        </div>
        
        <div className="interviewer-profile">
          <div className="avatar">A</div>
          <div className="details">
            <span className="name">Apex</span>
            <span className="title">Elite Interviewer</span>
          </div>
        </div>
      </nav>

      <div className="layout-main">
        {/* Left / Top Side: Core interaction zone */}
        <section className="interaction-zone">
          {children}
        </section>

        {/* Right / Bottom Side: Camera and Feedback */}
        <aside className="sidebar-zone">
          <div className="camera-section">
            <CameraFeed />
          </div>
          <div className="feedback-section">
            <FeedbackPanel />
          </div>
        </aside>
      </div>
    </div>
  );
}
