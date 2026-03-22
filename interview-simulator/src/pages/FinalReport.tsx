import { useInterview } from '../context/InterviewContext';
import './FinalReport.css';

export default function FinalReport() {
  const { profile, feedbacks, goHome } = useInterview();

  const totalScore = feedbacks.reduce((acc, curr) => acc + curr.score, 0);
  const overallReadiness = feedbacks.length > 0 ? Math.round((totalScore / (feedbacks.length * 10)) * 100) : 0;

  // Determining explicit Shortlisted / Not Shortlisted as requested by the user
  const isShortlisted = overallReadiness >= 75;
  
  let decision = isShortlisted ? "SHORTLISTED!" : "NOT SHORTLISTED";
  let decisionClass = isShortlisted ? "selected" : "rejected";
  
  let reason = isShortlisted 
    ? `Congratulations! Based on your evaluation, you meet the bar for the ${profile.role} role at a ${profile.tier} company. You successfully articulated your impact.`
    : `Unfortunately, you missed the bar for the ${profile.role} position. We observed significant hesitation, timeouts, or lack of depth in your responses.`;

  return (
    <div className="report-container glass-panel animate-fade-in">
      <div className="report-header">
        <h2 className="gradient-text">Final Placement Readiness Report</h2>
        <p>Candidate Profile: {profile.role} | {profile.tier} | {profile.experience} | {profile.domain}</p>
      </div>

      <div className="score-summary">
        {profile.atsScore !== null && (
          <div className="score-card ats">
            <div className="score-label">Resume ATS Match</div>
            <div className="score-value">{profile.atsScore}%</div>
          </div>
        )}
        <div className="score-card">
          <div className="score-label">Interview Readiness</div>
          <div className="score-value">{overallReadiness}%</div>
        </div>
        
        <div className={`decision-card ${decisionClass}`}>
          <div className="score-label">Interview Outcome</div>
          <div className="decision-status">{decision}</div>
          <p className="decision-reason">"{reason}"</p>
        </div>
      </div>

      <div className="analysis-grid">
        {!isShortlisted && (
          <div className="analysis-box improvements" style={{ gridColumn: '1 / -1' }}>
            <h3>What You Need to Learn (Actionable Feedback)</h3>
            <ul>
              <li><strong>Response Latency:</strong> You triggered the 6-second auto-skip timeouts. Practice answering instantly without freezing.</li>
              <li><strong>Technical Depth:</strong> Re-read system design concepts for {profile.domain}. Ensure you don't stall when asked about your projects.</li>
              <li><strong>HR Authenticity:</strong> Avoid generic answers. Tailor your "Why this company?" strictly to {profile.tier} company structures.</li>
            </ul>
          </div>
        )}
      
        <div className="analysis-box strengths">
          <h3>Top 3 Strengths</h3>
          <ul>
            <li>Fundamental knowledge base in foundational Data Structures.</li>
            <li>Maintained professional composure and authentic body language under pressure.</li>
            <li>Structured behavioral answers effectively using the STAR method.</li>
          </ul>
        </div>
        
        <div className="analysis-box improvements">
          <h3>Critical Improvement Areas</h3>
          <ul>
            <li>Avoid cliché answers for HR questions (e.g., "perfectionist" weakness).</li>
            <li>In Live Coding, focus on vocalizing edge cases before writing logic.</li>
            <li>Need deeper assertion and active participation during Group Discussions.</li>
          </ul>
        </div>
      </div>

      <div className="prep-plan">
        <h3>Personalized 7-Day Prep Plan</h3>
        <div className="timeline">
          <div className="day"><strong>Days 1-2:</strong> Deep dive into advanced {profile.domain} concepts (System Design).</div>
          <div className="day"><strong>Days 3-4:</strong> Practice 5 Medium/Hard live coding problems focusing on Edge Cases.</div>
          <div className="day"><strong>Days 5-6:</strong> Refine your 4 core behavioral STAR stories. Do timed drills to avoid the 6-second timeouts.</div>
          <div className="day"><strong>Day 7:</strong> Full length mock interview. Review this report carefully.</div>
        </div>
      </div>
      
      <div className="report-footer">
        <button className="btn-secondary" onClick={() => goHome()}>
          Return to Dashboard
        </button>
      </div>
    </div>
  );
}
