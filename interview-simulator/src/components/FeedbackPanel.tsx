import { useInterview } from '../context/InterviewContext';
import './FeedbackPanel.css';

export default function FeedbackPanel() {
  const { feedbacks } = useInterview();
  
  if (feedbacks.length === 0) {
    return (
      <div className="feedback-panel glass-panel empty-state">
        <div className="pulse-ring"></div>
        <p>Awaiting first response to generate real-time feedback...</p>
      </div>
    );
  }

  const latestFeedback = feedbacks[feedbacks.length - 1];

  return (
    <div className="feedback-panel glass-panel animate-fade-in">
      <h3 className="feedback-title gradient-text">Real-Time Apex Analysis</h3>
      
      <div className="feedback-content">
        <div className="feedback-item success">
          <span className="icon">✅</span>
          <div className="text-content">
            <strong>What worked</strong>
            <p>{latestFeedback.worked}</p>
          </div>
        </div>
        
        <div className="feedback-item warning">
          <span className="icon">⚠️</span>
          <div className="text-content">
            <strong>What to improve</strong>
            <p>{latestFeedback.improve}</p>
          </div>
        </div>
        
        <div className="feedback-item score">
          <span className="icon">📈</span>
          <div className="text-content">
            <strong>Score this answer</strong>
            <p className="score-value">{latestFeedback.score} / 10</p>
          </div>
        </div>
        
        <div className="feedback-item camera">
          <span className="icon">📷</span>
          <div className="text-content">
            <strong>Camera note</strong>
            <p>{latestFeedback.cameraNote}</p>
          </div>
        </div>
        
        <div className="feedback-item pro-tip">
          <span className="icon">💡</span>
          <div className="text-content">
            <strong>Pro tip</strong>
            <p>{latestFeedback.proTip}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
