import { useState, useEffect, useRef } from 'react';
import { useInterview } from '../context/InterviewContext';
import './GroupDiscussionRound.css';

const AI_PARTICIPANTS = [
  { id: 'p1', name: 'Alex', color: '#3b82f6', role: 'Supportive / Builds on ideas' },
  { id: 'p2', name: 'Jordan', color: '#10b981', role: 'Devils Advocate / Challenges' },
  { id: 'p3', name: 'Taylor', color: '#f59e0b', role: 'Data-driven / Analytical' }
];

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function GroupDiscussionRound() {
  const { nextRound, addFeedback } = useInterview();
  const [messages, setMessages] = useState<{sender: string, text: string, type: 'user' | 'system' | 'ai', color?: string}[]>([
    { sender: 'System', text: 'Topic: Should Artificial Intelligence be heavily regulated by governments worldwide?', type: 'system' }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes total
  const [userMsgCount, setUserMsgCount] = useState(0);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setInputVal(transcript);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
    } else {
      setVoiceEnabled(false);
    }
    
    return () => {
      window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  // Speak text utility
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
      setInputVal('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.error("Failed to start", e);
      }
    }
  };

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, inputVal]);

  // Discussion timer
  useEffect(() => {
    if (timeLeft <= 0) {
      handleComplete();
      return;
    }
    const t = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  // AI simulated chatter
  useEffect(() => {
    if (timeLeft === 170 && messages.length === 1) {
      const intro = "I'll start. I believe over-regulation stifles innovation. Tech moves faster than governments can legislate, leading to outdated laws that only hurt startups.";
      setMessages(prev => [...prev, { sender: 'Jordan', text: intro, type: 'ai', color: '#10b981' }]);
      speakText(intro);
    }
  }, [timeLeft, messages]);

  const evaluateResponse = (text: string) => {
    const isAgreeing = text.toLowerCase().includes('agree') || text.toLowerCase().includes('true');
    const isDisagreeing = text.toLowerCase().includes('disagree') || text.toLowerCase().includes('however') || text.toLowerCase().includes('but');
    const len = text.split(' ').length;

    let score = 7;
    let worked = "Good participation.";
    let improve = "Try to back your statements with clear examples.";
    let proTip = "In a GD, always address others by name and explicitly state if you are building on their point or challenging it.";

    if (len > 30 && (isAgreeing || isDisagreeing)) {
      score = 9; worked = "Excellent structured argument. Clear stance taken while acknowledging previous points.";
    } else if (len < 10) {
      score = 4; improve = "Too short. You need to elaborate to capture the group's attention.";
    }

    addFeedback({ round: 4, worked, improve, score, cameraNote: "Visible nodding while others speak shows active listening.", proTip });
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    evaluateResponse(inputVal);
    setUserMsgCount(prev => prev + 1);
    
    setMessages(prev => [...prev, { sender: 'You', text: inputVal, type: 'user' }]);
    setInputVal('');

    // Trigger an AI response based on user input
    setTimeout(() => {
      const responder = AI_PARTICIPANTS[Math.floor(Math.random() * AI_PARTICIPANTS.length)];
      const response = `That's an interesting perspective. Building on that, we also have to consider the economic impact. If one country regulates strictly and another doesn't, capital will just flow to the unregulated market.`;
      setMessages(prev => [...prev, { 
        sender: responder.name, 
        text: response, 
        type: 'ai',
        color: responder.color 
      }]);
      speakText(response);
    }, 4000);
  };

  const handleComplete = () => {
    if (userMsgCount < 2) {
      addFeedback({
        round: 4,
        worked: "Observed the discussion flow.",
        improve: "Passive participation. You must assert yourself in a group discussion.",
        score: 3,
        cameraNote: "Quiet posture. Leaned back instead of leaning into the conversation.",
        proTip: "If you can't find an opening, use phrases like 'If I may add a data point here...'"
      });
    }
    nextRound();
  };

  return (
    <div className="gd-container glass-panel">
      <div className="gd-header">
        <div className="topic">
          <span className="badge">LIVE GD</span>
          <h3>Regulating Artificial Intelligence globally</h3>
          {voiceEnabled && <span className="ml-4 text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded">🔊 Voice Enabled</span>}
        </div>
        <div className="timer gd-timer">
          ⏱ {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </div>
      </div>

      <div className="participants-bar">
        {AI_PARTICIPANTS.map(p => (
          <div key={p.id} className="participant">
            <div className="avatar" style={{ borderColor: p.color }}>{p.name[0]}</div>
            <span>{p.name} (AI)</span>
          </div>
        ))}
        <div className="participant active-user">
          <div className="avatar" style={{ borderColor: 'var(--accent-primary)' }}>Y</div>
          <span>You</span>
        </div>
      </div>

      <div className="gd-chat-window">
        {messages.map((msg, i) => (
          <div key={i} className={`gd-msg ${msg.type}`}>
            {msg.type !== 'system' && (
              <span className="msg-sender" style={{ color: msg.color || 'var(--accent-primary)' }}>
                {msg.sender}:
              </span>
            )}
            <span className="msg-text">{msg.text}</span>
          </div>
        ))}
        {inputVal && isListening && (
          <div className="gd-msg user opacity-70">
            <span className="msg-sender" style={{ color: 'var(--accent-primary)' }}>You (Speaking):</span>
            <span className="msg-text">{inputVal} <span className="animate-pulse">🎙️</span></span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <form onSubmit={handleSend} className="gd-input">
        {voiceEnabled && (
          <button 
            type="button"
            className={`btn-secondary ${isListening ? 'bg-red-500/20 border-red-500 text-red-400' : ''}`}
            onClick={toggleListening}
            title="Use Voice commands"
          >
            {isListening ? "🛑 Stop" : "🎙️ Speak"}
          </button>
        )}
        <input 
          type="text" 
          className="input-field flex-1" 
          placeholder={isListening ? "Listening natively to your microphone..." : "Jump into the discussion..."}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
        />
        <button type="submit" className="btn-primary">Send</button>
      </form>
    </div>
  );
}
