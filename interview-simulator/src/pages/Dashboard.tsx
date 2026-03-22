import { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import './Dashboard.css';

export default function Dashboard() {
  const { profile, startIsolatedModule, apiKey, setApiKey } = useInterview();
  const [showSettings, setShowSettings] = useState(false);

  const handleStartFull = () => {
    startIsolatedModule(-99); // Hack to trigger full pipeline
  };

  return (
    <div className="dashboard-layout animate-fade-in">
      {/* Premium Navbar */}
      <nav className="dashboard-navbar glass-panel">
        <div className="nav-brand">
          <div className="nav-logo-icon">∞</div>
          <span className="nav-brand-text">AntiGravity AI</span>
        </div>
        <div className="nav-center-links relative">
          <button className="nav-link active">Hub</button>
          <button className="nav-link" onClick={() => startIsolatedModule(7)}>Analytics</button>
          
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <button className={`nav-link ${apiKey ? 'text-emerald-400' : ''}`} onClick={() => setShowSettings(!showSettings)}>
              {apiKey ? 'API: Configured' : '⚙️ Settings (API Key required)'}
            </button>
            {showSettings && (
              <div className="settings-menu glass-panel" style={{ position: 'absolute', top: '150%', right: 0, padding: '1.5rem', width: '300px', zIndex: 100, borderRadius: 'var(--radius-md)' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Google Gemini API Key</label>
                <input 
                  type="password" 
                  className="input-field" 
                  placeholder="Paste AI API Key..." 
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  style={{ width: '100%', marginBottom: '1rem' }}
                />
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Required for infinite dynamic questions. Get this free from Google AI Studio.</p>
              </div>
            )}
          </div>
        </div>
        <div className="nav-user">
          <div className="nav-avatar">{profile.role ? profile.role.charAt(0).toUpperCase() : 'G'}</div>
          <div className="nav-user-details">
            <span className="nav-name">{profile.role ? "Candidate" : "Guest"}</span>
            <span className="nav-role">{profile.tier || "Select a module to begin"}</span>
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <div className="dashboard-hero text-center mb-12 mt-6">
          <h1 className="hero-title mb-4">Master Your Next Interview.</h1>
          <p className="hero-subtitle max-w-3xl mx-auto">
            Experience the world's most advanced AI mock interviewer. Select a specialized module to focus your practice, or launch the complete 6-round hiring pipeline.
          </p>
          
          {profile.role && profile.atsScore !== null && (
            <div className="mt-8 p-4 inline-flex items-center gap-4 ats-dashboard-badge rounded-xl">
              <span className="text-secondary font-medium">Auto-Extracted Resume ATS Match:</span>
              <strong className="ats-highlight">{profile.atsScore}%</strong>
            </div>
          )}
        </div>

        <div className="dashboard-grid">
          {/* Full Pipeline Tile */}
          <div className="module-card featured group" onClick={handleStartFull}>
            <div className="featured-overlay"></div>
            <div className="module-icon">🚀</div>
            <h3>Full Mock Pipeline</h3>
            <p>Run through all 6 rounds seamlessly. Profile &rarr; Aptitude &rarr; Technical &rarr; Coding &rarr; GD &rarr; Managerial &rarr; HR.</p>
            <div className="module-action">Execute Full Pipeline &rarr;</div>
          </div>

          {/* Individual Modules */}
          <div className="module-card group" onClick={() => startIsolatedModule(1)}>
            <div className="module-icon">⏱️</div>
            <h3>Aptitude Round</h3>
            <p>Practice timed logic and quantitative scenarios pulled from a dynamic real-world question bank.</p>
            <div className="card-hover-arrow">&rarr;</div>
          </div>

          <div className="module-card group" onClick={() => startIsolatedModule(2)}>
            <div className="module-icon">🎙️</div>
            <h3>Technical Domain</h3>
            <p>Voice-to-Voice grilling on your core tech stack, frameworks, and system design architecture.</p>
            <div className="card-hover-arrow">&rarr;</div>
          </div>

          <div className="module-card group" onClick={() => startIsolatedModule(3)}>
            <div className="module-icon">💻</div>
            <h3>Live Coding</h3>
            <p>A dual-pane IDE environment. Solve a logic problem and articulate edge cases to the AI dynamically.</p>
            <div className="card-hover-arrow">&rarr;</div>
          </div>

          <div className="module-card group" onClick={() => startIsolatedModule(4)}>
            <div className="module-icon">🗣️</div>
            <h3>Group Discussion</h3>
            <p>Immersive multi-agent chat room. Defend your stance against 3 distinct, competitive AI personas.</p>
            <div className="card-hover-arrow">&rarr;</div>
          </div>

          <div className="module-card group" onClick={() => startIsolatedModule(6)}>
            <div className="module-icon">🤝</div>
            <h3>HR / Managerial</h3>
            <p>Voice-based behavioral simulation focusing on the STAR method, salary negotiation, and cultural fit.</p>
            <div className="card-hover-arrow">&rarr;</div>
          </div>

          <div className="module-card group" onClick={() => startIsolatedModule(8)} style={{ borderColor: 'rgba(56, 189, 248, 0.3)' }}>
            <div className="module-icon" style={{ color: '#38bdf8' }}>📄</div>
            <h3 style={{ color: '#e0f2fe' }}>ATS Resume Grader</h3>
            <p>Standalone utility tool. Upload your PDF resume to instantly evaluate algorithmic keyword filtering logic before your interview.</p>
            <div className="card-hover-arrow" style={{ color: '#38bdf8' }}>&rarr;</div>
          </div>
          
          <div className="module-card report-card group" onClick={() => startIsolatedModule(7)}>
            <div className="module-icon mt-1">📊</div>
            <h3>My Analytics Hub</h3>
            <p>Review your saved ATS Score and view the latest Final Readiness Report outcomes.</p>
            <div className="card-hover-arrow">&rarr;</div>
          </div>
        </div>
      </div>
    </div>
  );
}
