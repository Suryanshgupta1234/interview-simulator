import { useState, useRef, useEffect } from 'react';
import { useInterview } from '../context/InterviewContext';
import './TechnicalRound.css'; 

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const STAR_QUESTIONS = [
  "Tell me about a time you had a conflict with a team member and how you resolved it.",
  "Describe a situation where you had to meet a tight deadline under pressure.",
  "Give an example of a time when you failed. What did you learn?",
  "Tell me about a time you took the initiative to improve a process."
];

export default function ManagerialRound() {
  const { profile, nextRound, addFeedback } = useInterview();
  
  const initialWelcome = `Welcome to the Managerial Round. As a prospective ${profile.role} at a ${profile.tier} company, cultural fit is just as important as technical skills. We use the STAR format. Let's begin: ${STAR_QUESTIONS[0]}`;
  
  const [messages, setMessages] = useState<{sender: 'ai' | 'user' | 'system', text: string}[]>([
    { sender: 'ai', text: initialWelcome }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) { transcript += event.results[i][0].transcript; }
        setInputValue(transcript);
      };

      recognition.onerror = (event: any) => { setIsListening(false); };
      recognition.onend = () => { setIsListening(false); };

      recognitionRef.current = recognition;
    } else {
      setVoiceEnabled(false);
    }
    
    setTimeout(() => { speakText(initialWelcome); }, 1000);
    
    return () => {
      window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // 6-Second Auto-Skip
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const lastMsg = messages[messages.length - 1];
    
    if (lastMsg?.sender === 'ai' && !isListening && !isTyping && inputValue === '') {
      timerRef.current = setTimeout(() => {
        handleTimeoutSkip();
      }, 6000);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [messages, isListening, isTyping, inputValue]);

  const handleTimeoutSkip = () => {
    if (questionIdx > STAR_QUESTIONS.length) return;
    submitProcess("[Candidate hesitated and did not answer in time]", true);
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang.includes('en-') && (v.name.includes('Google') || v.name.includes('Neural')));
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setInputValue('');
      try { recognitionRef.current?.start(); setIsListening(true); } 
      catch (e) { console.error("Failed to start", e); }
    }
  };

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping, inputValue]);

  const evaluateAnswer = (answer: string, isTimeout: boolean) => {
    let score = 7;
    let worked = "Good behavioral example.";
    let improve = "Hit all 4 points of STAR method.";
    let cameraNote = "Relaxed posture.";
    let proTip = "Spend 20% on Situation, 60% on Action, and 20% on Results.";

    if (isTimeout) {
      score = 2; worked = "Listened to prompt."; improve = "You took over 6 seconds to start answering. This usually means you are unprepared.";
      cameraNote = "Candidate froze completely."; proTip = "Have 3-4 versatile stories ready in your head so you don't freeze.";
    } else {
      if (answer.toLowerCase().includes('result') || answer.toLowerCase().includes('outcome')) {
        score = 9; worked = "Excellent structure and articulated impact.";
      } else if (answer.split(' ').length < 20) {
        score = 4; improve = "Too short for a behavioral question."; cameraNote = "Eye contact broke.";
      }
    }

    addFeedback({ round: 5, worked, improve, score, cameraNote, proTip });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    submitProcess(inputValue, false);
  };

  const submitProcess = (userMsg: string, isTimeout: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); }
    
    setMessages(prev => [...prev, { sender: isTimeout ? 'system' : 'user', text: userMsg }]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      evaluateAnswer(userMsg, isTimeout);
      setIsTyping(false);
      
      setQuestionIdx(prev => {
        const nextIdx = prev + 1;
        let nextQuestion = "";
        if (nextIdx < STAR_QUESTIONS.length) {
          nextQuestion = `Thanks for sharing that. Moving on: ${STAR_QUESTIONS[nextIdx]}`;
        } else if (nextIdx === STAR_QUESTIONS.length) {
          nextQuestion = `Let's discuss a Case Study. Imagine your current project is delayed by 3 weeks, but the CEO expects a launch this Friday. How would you handle this prioritization?`;
        }
        
        if (nextQuestion) {
          setMessages(prevMsgs => [...prevMsgs, { sender: 'ai', text: nextQuestion }]);
          speakText(nextQuestion);
        }
        return nextIdx;
      });
    }, 2000);
  };

  return (
    <div className="technical-container">
      <div className="chat-interface glass-panel">
        <div className="chat-header">
          <div className="flex items-center gap-4">
            <h3>Managerial / Behavioral Round</h3>
            {voiceEnabled && <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded">🔊 Voice Enabled</span>}
          </div>
          <span className="question-counter">Question {Math.min(questionIdx + 1, STAR_QUESTIONS.length + 1)} / {STAR_QUESTIONS.length + 1}</span>
        </div>

        <div className="chat-history">
          {messages.map((msg, idx) => (
            <div key={idx} className={`chat-bubble ${msg.sender}`}>
              {msg.sender !== 'system' && <div className="avatar-small">{msg.sender === 'ai' ? 'Apex' : 'You'}</div>}
              <div className="message-content" style={msg.sender === 'system' ? { color: 'var(--danger)', fontStyle: 'italic', border: 'none', background: 'transparent' } : {}}>
                {msg.text}
              </div>
            </div>
          ))}
          {inputValue && isListening && (
            <div className="chat-bubble user opacity-70">
              <div className="avatar-small">You</div>
              <div className="message-content flex items-center gap-2">
                <span>{inputValue}</span>
                <span className="animate-pulse">🎙️</span>
              </div>
            </div>
          )}
          {isTyping && (
            <div className="chat-bubble ai typing">
              <div className="avatar-small">Apex</div>
              <div className="message-content"><span className="dot"></span><span className="dot"></span><span className="dot"></span></div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {questionIdx <= STAR_QUESTIONS.length ? (
          <div className="chat-input-area" style={{ flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
              {voiceEnabled && (
                <button 
                  type="button"
                  className={`mic-btn ${isListening ? 'listening' : ''}`}
                  onClick={toggleListening}
                  disabled={isTyping}
                  title="Speak within 6 seconds or I'll skip!"
                >
                  {isListening ? "🛑 Stop & Send" : "🎙️ Tap to Speak"}
                </button>
              )}
              <form onSubmit={handleManualSubmit} className="flex-1 flex gap-4">
                <input 
                  type="text" 
                  className="chat-input input-field" 
                  placeholder={isListening ? "Listening..." : "Start typing within 6 seconds..."}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={isTyping}
                />
                <button type="submit" className="btn-primary send-btn" disabled={isTyping || !inputValue.trim()}>Respond</button>
              </form>
            </div>
             <div className="text-emerald-400 text-xs ml-2">⚠️ If you don't start answering within 6 seconds, the interview will auto-skip!</div>
          </div>
        ) : (
          <div className="round-complete-area">
            <p className="success-text">Managerial Evaluation Complete.</p>
            <button className="btn-primary" onClick={() => nextRound()}>Proceed to HR Interview ➔</button>
          </div>
        )}
      </div>
    </div>
  );
}
