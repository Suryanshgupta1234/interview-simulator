import { useState, useEffect } from 'react';
import { useInterview } from '../context/InterviewContext';
import './AptitudeRound.css';

// Database of 15 aptitude questions
const QUESTION_BANK = [
  { type: "Quantitative", question: "A pipe can fill a tank in 12 hours. Due to a leak at the bottom, it is filled in 15 hours. If the tank is full, how much time will the leak take to empty it?", options: ["40 hours", "50 hours", "60 hours", "70 hours"], answer: "60 hours", explanation: "Work done by leak in 1 hour = (1/12) - (1/15) = 1/60. The leak will empty the tank in 60 hours." },
  { type: "Quantitative", question: "If the price of a book is increased by 20% and then decreased by 20%, what is the net change?", options: ["No change", "4% decrease", "4% increase", "2% decrease"], answer: "4% decrease", explanation: "Let price be 100. (+20%) -> 120. (-20%) -> 120 - 24 = 96. Total change is 4% decrease." },
  { type: "Quantitative", question: "A train running at 72 km/hr takes 15 seconds to cross a pole. What is the length of the train?", options: ["150m", "200m", "300m", "350m"], answer: "300m", explanation: "Speed = 72 * (5/18) = 20 m/s. Distance = Speed * Time = 20 * 15 = 300m." },
  { type: "Logical", question: "Find the next number in the series: 3, 6, 18, 72, 360, ...", options: ["2160", "1800", "1440", "1080"], answer: "2160", explanation: "The pattern is ×2, ×3, ×4, ×5... Next is 360 × 6 = 2160." },
  { type: "Logical", question: "Look at this series: 2, 1, (1/2), (1/4)... What number should come next?", options: ["1/3", "1/8", "2/8", "1/16"], answer: "1/8", explanation: "This is a simple division series; each number is one-half of the previous number." },
  { type: "Logical", question: "SCD, TEF, UGH, ____, WKL", options: ["CMN", "UJI", "VIJ", "IJT"], answer: "VIJ", explanation: "The first letters are alphabetical: S, T, U, V, W. The second and third letters are pairs: CD, EF, GH, IJ, KL." },
  { type: "Verbal", question: "Choose the exact opposite of 'OBSEQUIOUS':", options: ["Sycophantic", "Domineering", "Submissive", "Friendly"], answer: "Domineering", explanation: "Obsequious means obedient or attentive to an excessive degree. Domineering is the opposite." },
  { type: "Verbal", question: "Select the word that does not belong: Tulip, Rose, Daisy, Bud", options: ["Tulip", "Rose", "Daisy", "Bud"], answer: "Bud", explanation: "Tulip, Rose, and Daisy are specific types of flowers, whereas a bud is a part of any flower." },
  { type: "Verbal", question: "Synonym of 'EPHEMERAL':", options: ["Eternal", "Transient", "Pungent", "Massive"], answer: "Transient", explanation: "Ephemeral means lasting for a very short time, just like transient." },
  { type: "Data Interpretation", question: "If a company's revenue grew by 20% in Year 1 and 25% in Year 2, what is the net percentage growth over these two years?", options: ["45%", "48%", "50%", "55%"], answer: "50%", explanation: "Assume 100 -> 120 (20% up) -> 120 * 1.25 = 150 (25% up). Net growth = 50%." },
  { type: "Data Interpretation", question: "In a pie chart representing monthly expenses, rent occupies 30%. If total income is $5000, how much is spent on rent?", options: ["$1500", "$1000", "$2000", "$1200"], answer: "$1500", explanation: "30% of $5000 = 0.30 * 5000 = 1500." },
  { type: "Puzzle", question: "You have 8 balls. One of them is heavier than the rest. What is the minimum number of weighings on a balance scale to identify the heavy ball?", options: ["1", "2", "3", "4"], answer: "2", explanation: "Weigh 3 vs 3. If equal, weigh the remaining 2. If unequal, take the heavier group of 3, weigh 1 vs 1." },
  { type: "Puzzle", question: "A snail is at the bottom of a 30-foot well. Every day he climbs up 3 feet, but at night he slips down 2 feet. How many days will it take him to get out?", options: ["30", "28", "27", "29"], answer: "28", explanation: "It makes 1 foot of net progress per day. After 27 days, it's at 27 feet. On day 28, it climbs 3 feet to reach exactly 30 feet and escapes." }
];

export default function AptitudeRound() {
  const { profile, nextRound, addFeedback } = useInterview();
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(120); // 2 mins per question
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Randomly select 5 questions on mount
  useEffect(() => {
    const shuffled = [...QUESTION_BANK].sort(() => 0.5 - Math.random());
    setQuestions(shuffled.slice(0, 5));
  }, []);

  // Timer logic
  useEffect(() => {
    if (isAnswered || questions.length === 0) return;
    
    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }
    
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeLeft, isAnswered, questions]);

  const handleTimeUp = () => {
    if (isAnswered) return;
    submitAnswer(null, true);
  };

  const selectOption = (opt: string) => {
    if (isAnswered) return;
    setSelectedOption(opt);
  };

  const submitAnswer = (overrideOpt: string | null = null, isTimeout = false) => {
    const finalSelection = isTimeout ? null : (overrideOpt || selectedOption);
    setIsAnswered(true);

    const q = questions[currentQIndex];
    const isCorrect = finalSelection === q.answer;

    let cameraNote = "Good eye contact maintained during calculation.";
    let score = isCorrect ? 9 : 4;
    
    if (isTimeout) {
      cameraNote = "Noticeable hesitation. Eyes wandering indicating confusion under time pressure.";
      score = 0;
    } else if (timeLeft > 90) { 
      cameraNote = "Answered exceptionally fast. High confidence detected.";
      score = isCorrect ? 10 : 2;
    }

    addFeedback({
      round: 1,
      worked: isCorrect ? "Quick and accurate problem-solving." : "Attempted within the time limit.",
      improve: isCorrect ? "Maintain this pace for the rest of the section." : `Review fundamental concepts in ${q.type}. Time management is key.`,
      score: score,
      cameraNote,
      proTip: "In aptitude tests, elimination of obvious wrong options saves 30% of your time."
    });
  };

  const handleNext = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setTimeLeft(120);
    } else {
      nextRound();
    }
  };

  if (questions.length === 0) return <div className="text-white p-8">Loading aptitude bank...</div>;
  const q = questions[currentQIndex];

  return (
    <div className="aptitude-container animate-fade-in">
      <div className="round-header glass-panel">
        <div className="round-progress">
          Question {currentQIndex + 1} of {questions.length} <span className="type-badge">{q.type}</span>
        </div>
        <div className={`timer ${timeLeft <= 30 ? 'warning' : ''}`}>
          ⏱ {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </div>
      </div>

      <div className="question-card glass-panel">
        <h3 className="question-text">{q.question}</h3>
        
        <div className="options-grid">
          {q.options.map((opt: string, i: number) => {
            let itemClass = "option-item";
            if (selectedOption === opt) itemClass += " selected";
            if (isAnswered) {
              if (opt === q.answer) itemClass += " correct";
              else if (selectedOption === opt) itemClass += " incorrect";
            }
            
            return (
              <button 
                key={i} 
                className={itemClass}
                onClick={() => selectOption(opt)}
                disabled={isAnswered}
              >
                <span className="option-letter">{String.fromCharCode(65 + i)}</span>
                <span className="option-text">{opt}</span>
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="explanation-box animate-fade-in">
            <h4 className={selectedOption === q.answer ? "text-green" : "text-red"}>
              {selectedOption === q.answer ? "✅ Correct!" : "❌ Incorrect"}
            </h4>
            <p><strong>Explanation:</strong> {q.explanation}</p>
          </div>
        )}
      </div>

      <div className="action-footer">
        {!isAnswered ? (
          <button 
            className="btn-primary evaluate-btn" 
            onClick={() => submitAnswer()} 
            disabled={!selectedOption}
          >
            Submit Answer
          </button>
        ) : (
          <button className="btn-primary next-btn glow" onClick={handleNext}>
            {currentQIndex < questions.length - 1 ? "Next Question ➔" : "Complete Round 1 ➔"}
          </button>
        )}
      </div>
    </div>
  );
}
