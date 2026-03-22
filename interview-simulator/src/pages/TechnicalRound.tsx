import { useState, useRef, useEffect } from 'react';
import { useInterview } from '../context/InterviewContext';
import './TechnicalRound.css';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

const extractKeyword = (text: string) => {
  if (!text) return "core technologies";
  const words = text.split(/[\s,.-]+/).filter(w => w.length > 5 && !['experience', 'project', 'worked', 'using', 'developer', 'engineer'].includes(w.toLowerCase()));
  return words.length > 0 ? words[Math.floor(Math.random() * Math.min(words.length, 5))] : "core systems";
};

export default function TechnicalRound() {
  const { profile, nextRound, addFeedback, apiKey } = useInterview();
  
  const resumeContext = profile.resumeText ? ` I reviewed your resume and noticed your work with ${extractKeyword(profile.resumeText)}.` : '';
  const initialWelcome = `Welcome to the Technical Round. I will be assessing your domain knowledge in ${profile.domain}.${resumeContext} Can you explain the difference between processes and threads, and how context switching impacts performance?`;
  
  const [messages, setMessages] = useState<{sender: 'ai' | 'user' | 'system', text: string}[]>([
    { sender: 'ai', text: initialWelcome }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [questionCount, setQuestionCount] = useState(1);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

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
        setInputValue(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setVoiceEnabled(false);
    }
    
    setTimeout(() => {
      speakText(initialWelcome);
    }, 1000);
    
    return () => {
      window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // 15-Second Auto-Skip Timeout Logic
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    
    const lastMsg = messages[messages.length - 1];
    if (lastMsg?.sender === 'ai' && !isListening && !isTyping && inputValue === '') {
      // Set 15s timeout if the user is completely inactive
      timerRef.current = setTimeout(() => {
        handleTimeoutSkip();
      }, 15000);
    }
    
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [messages, isListening, isTyping, inputValue]);

  const handleTimeoutSkip = () => {
    if (questionCount > maxQuestions) return;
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
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (e) {
        console.error("Failed to start", e);
      }
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, inputValue]);

  const evaluateAnswer = (answer: string, isTimeout: boolean) => {
    let score = 7;
    let worked = "Good attempt.";
    let improve = "Could use more technical depth.";
    let cameraNote = "Consistent eye contact.";
    
    if (isTimeout) {
      score = 2;
      worked = "Listened to the question.";
      improve = "You failed to start answering within 6 seconds. Pauses this long are red flags.";
      cameraNote = "Candidate froze completely.";
    } else {
      const wordCount = answer.split(' ').length;
      if (wordCount < 10) {
        score = 4; worked = "Concise response."; improve = "Too vague. Elaboration is required.";
      } else if (wordCount > 40) {
        score = 9; worked = "Excellent depth and conceptual clarity."; improve = "Ensure you don't over-explain.";
      }
    }

    addFeedback({
      round: 2, worked, improve, score, cameraNote,
      proTip: "If you need time to think, vocalize it: 'That's a great question, let me structure my thoughts for a second' – this prevents awkward silence timeouts."
    });
    return score;
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    submitProcess(inputValue, false);
  };

  const maxQuestions = 6;

  const submitProcess = async (userMsg: string, isTimeout: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    
    setMessages(prev => [...prev, { sender: isTimeout ? 'system' : 'user', text: userMsg }]);
    setInputValue('');
    setIsTyping(true);

    evaluateAnswer(userMsg, isTimeout);

    let nextQuestion = "";
    if (questionCount < maxQuestions) {
      if (apiKey) {
        try {
          const prompt = `You are an elite technical interviewer at a ${profile.tier} company interviewing a candidate for ${profile.role}. 
The candidate just answered your previous question with: "${userMsg}".
Generate EXACTLY ONE entirely new, highly realistic follow-up technical question based on their answer to dig into their domain knowledge. Do not output anything but the exact question.`;
          
          const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
          });
          const data = await response.json();
          nextQuestion = data.candidates?.[0]?.content?.parts?.[0]?.text?.replace(/\*/g, '').trim();
        } catch (e) {
          console.error("Gemini API Error, falling back:", e);
        }
      }

      if (!nextQuestion) {
        // Fallback sequence
        const nextCount = questionCount + 1;
        if (nextCount === 2) nextQuestion = "Follow up on that: How would you handle a race condition in a multi-threaded server?";
        else if (nextCount === 3) nextQuestion = `Let's switch gears. Regarding your resume, tell me about your hardest challenge related to ${extractKeyword(profile.resumeText)}.`;
        else if (nextCount === 4) nextQuestion = "Interesting. What are the trade-offs of using NoSQL vs Relational Databases?";
        else if (nextCount === 5) nextQuestion = `In a ${profile.tier} company, traffic spikes are common. How do you implement rate limiting?`;
        else if (nextCount === 6) nextQuestion = "Final technical question: Explain a complex bug you recently encountered and how you debugged it.";
      }
    }

    setIsTyping(false);
      
    setQuestionCount(prev => {
      const nextCount = prev + 1;
      if (nextCount <= maxQuestions && nextQuestion) {
        setMessages(prevMsgs => [...prevMsgs, { sender: 'ai', text: nextQuestion }]);
        speakText(nextQuestion);
      }
      return nextCount;
    });
  };

  return (
    <div className="technical-container">
      <div className="chat-interface glass-panel">
        <div className="chat-header">
          <div className="flex items-center gap-4">
            <h3>Domain Expert Interview</h3>
            {voiceEnabled && <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded">🔊 Voice Enabled</span>}
          </div>
          <span className="question-counter">Question {Math.min(questionCount, maxQuestions)} / {maxQuestions}</span>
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
              <div className="message-content">
                <span className="dot"></span><span className="dot"></span><span className="dot"></span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {questionCount <= maxQuestions ? (
          <div className="chat-input-area" style={{ flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
              {voiceEnabled && (
                <button 
                  type="button"
                  className={`mic-btn ${isListening ? 'listening' : ''}`}
                  onClick={toggleListening}
                  disabled={isTyping}
                  title="Speak within 15 seconds or I'll skip!"
                >
                  {isListening ? "🛑 Stop & Send" : "🎙️ Tap to Speak"}
                </button>
              )}
              <form onSubmit={handleManualSubmit} className="flex-1 flex gap-4">
                <input 
                  type="text" 
                  className="chat-input input-field" 
                  placeholder={isListening ? "Listening..." : "Start typing within 15 seconds..."}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={isTyping}
                />
                <button type="submit" className="btn-primary send-btn" disabled={isTyping || !inputValue.trim()}>
                  Send
                </button>
              </form>
            </div>
            <div className="text-emerald-400 text-xs ml-2">⚠️ If you don't start answering within 15 seconds, the interview will auto-skip!</div>
          </div>
        ) : (
          <div className="round-complete-area">
            <p className="success-text">Technical Evaluation Complete.</p>
            <button className="btn-primary" onClick={() => nextRound()}>Proceed to Live Coding ➔</button>
          </div>
        )}
      </div>
    </div>
  );
}
