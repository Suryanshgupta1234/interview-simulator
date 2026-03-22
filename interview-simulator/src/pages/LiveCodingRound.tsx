import { useState } from 'react';
import { useInterview } from '../context/InterviewContext';
import './LiveCodingRound.css';

const problems = [
  {
    title: "Two Sum",
    difficulty: "Easy",
    description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice. You can return the answer in any order.`,
    examples: "Input: nums = [2,7,11,15], target = 9 \nOutput: [0,1] \nExplanation: Because nums[0] + nums[1] == 9, we return [0, 1]."
  },
  {
    title: "LRU Cache",
    difficulty: "Medium",
    description: `Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the LRUCache class with get(key) and put(key, value) operations. The cache should be initialized with a positive capacity. get should return the value of the key if it exists, otherwise return -1. put should update the value if it exists or insert if it doesn't. If the number of keys exceeds capacity, evict the least recently used key.`,
    examples: "Input: [\"put(1, 1)\", \"put(2, 2)\", \"get(1)\", \"put(3, 3)\", \"get(2)\"]\nOutput: [null, null, 1, null, -1]"
  }
];

export default function LiveCodingRound() {
  const { nextRound, addFeedback } = useInterview();
  const [currentProbIdx, setCurrentProbIdx] = useState(0);
  const [code, setCode] = useState('// Write your solution here...\n');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);

  const prob = problems[currentProbIdx];

  const handleHint = () => {
    setHintUsed(true);
    addFeedback({
      round: 3,
      worked: "Recognized when to ask for help.",
      improve: "Try to trace the logic manually before relying on hints.",
      score: 5,
      cameraNote: "Brows furrowed, sign of logical processing.",
      proTip: "In real interviews, frame your hint request as 'I am considering a Hash Map but stuck on X. What are your thoughts?'"
    });
  };

  const handleRunCode = () => {
    setIsEvaluating(true);
    
    // Simulate Code Evaluation
    setTimeout(() => {
      setIsEvaluating(false);
      
      const codeLen = code.trim().length;
      const isOptimal = code.includes('Map') || code.includes('Set') || code.includes('new');
      
      let worked = "Code runs without syntax errors.";
      let improve = "Needs better time complexity optimization (O(n)).";
      let score = 6;

      if (codeLen < 40) {
        score = 2;
        worked = "Function skeleton formed.";
        improve = "Implementation incomplete. Missing core logic.";
      } else if (isOptimal) {
        score = 9;
        worked = "Optimal data structures used for O(n) or O(1) constraints.";
        improve = "Consider adding comments to explain complex logic blocks.";
      }

      addFeedback({
        round: 3,
        worked,
        improve,
        score,
        cameraNote: "Steady typing speed. Good focus on the editor.",
        proTip: "Always discuss Edge Cases (empty array, negative numbers, etc.) vocally while writing code."
      });

      if (currentProbIdx < problems.length - 1) {
        setCurrentProbIdx(prev => prev + 1);
        setCode('// Next problem solution...\n');
        setHintUsed(false);
      } else {
        nextRound();
      }
      
    }, 2500);
  };

  return (
    <div className="coding-container">
      <div className="problem-pane glass-panel">
        <div className="problem-header">
          <h3>Problem {currentProbIdx + 1}: {prob.title}</h3>
          <span className={`difficulty-badge ${prob.difficulty.toLowerCase()}`}>{prob.difficulty}</span>
        </div>
        
        <div className="problem-content">
          <p>{prob.description}</p>
          <div className="examples-block">
            <strong>Examples:</strong>
            <pre>{prob.examples}</pre>
          </div>
        </div>

        <div className="problem-actions">
          <button className="btn-secondary text-sm" onClick={handleHint} disabled={hintUsed}>
            {hintUsed ? "Hint Delivered (Check Feedback)" : "Get a Hint"}
          </button>
        </div>
      </div>

      <div className="editor-pane glass-panel">
        <div className="editor-header">
          <div className="tabs">
            <span className="tab active">solution.js</span>
          </div>
          <button 
            className="btn-primary run-btn" 
            onClick={handleRunCode}
            disabled={isEvaluating}
          >
            {isEvaluating ? (
              <span className="flex items-center gap-2">
                <span className="spinner"></span> Executing Specs...
              </span>
            ) : "Run Tests & Submit"}
          </button>
        </div>
        
        <textarea
          className="code-editor"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck="false"
        />
      </div>
    </div>
  );
}
