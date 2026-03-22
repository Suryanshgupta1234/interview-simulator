import React, { createContext, useContext, useState, type ReactNode } from 'react';

export type CandidateProfile = {
  role: string;
  tier: string;
  experience: string;
  domain: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | '';
  resumeText: string;
  atsScore: number | null;
};

export type Feedback = {
  round: number;
  worked: string;
  improve: string;
  score: number;
  cameraNote?: string;
  proTip?: string;
};

export type InterviewState = {
  profile: CandidateProfile;
  currentRound: number; // -1: Dashboard, 0: Profile, 1-6: Rounds, 7: Final Report
  feedbacks: Feedback[];
  apiKey: string;
  isolatedRoundTarget: number | null;
  startInterview: (profile: CandidateProfile) => void;
  startIsolatedModule: (roundNum: number) => void;
  nextRound: () => void;
  addFeedback: (fb: Feedback) => void;
  setApiKey: (key: string) => void;
  goHome: () => void;
};

const defaultProfile: CandidateProfile = {
  role: '',
  tier: '',
  experience: '',
  domain: '',
  difficulty: '',
  resumeText: '',
  atsScore: null
};

const InterviewContext = createContext<InterviewState | undefined>(undefined);

export function InterviewProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<CandidateProfile>(defaultProfile);
  const [currentRound, setCurrentRound] = useState<number>(-1); // Start at Dashboard
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem('geminiApiKey') || '');
  const [isolatedRoundTarget, setIsolatedRoundTarget] = useState<number | null>(null);

  const handleSetApiKey = (key: string) => {
    localStorage.setItem('geminiApiKey', key);
    setApiKey(key);
  };

  const startInterview = (data: CandidateProfile) => {
    setProfile(data);
    if (!profile.role) {
      // First time doing startInterview means they just filled profile
      setFeedbacks([]);
    }
    
    if (isolatedRoundTarget !== null && isolatedRoundTarget !== -99) {
      setCurrentRound(isolatedRoundTarget);
    } else {
      setIsolatedRoundTarget(null);
      setCurrentRound(1); // Full pipeline
    }
  };

  const startIsolatedModule = (roundNum: number) => {
    setIsolatedRoundTarget(roundNum);
    if (!profile.role || !profile.domain) {
      // Need profile first
      setCurrentRound(0); // Go to Profile Collection
    } else {
      if (roundNum === -99) {
        setFeedbacks([]);
        setIsolatedRoundTarget(null);
        setCurrentRound(1); // Full pipeline
      } else {
        if (roundNum !== 7) setFeedbacks([]); // Clear past feedback for isolated run unless looking at report
        setCurrentRound(roundNum);
      }
    }
  };

  const nextRound = () => {
    if (isolatedRoundTarget !== null && isolatedRoundTarget !== -99) {
      // Jump to report after isolated run
      setCurrentRound(7);
      setIsolatedRoundTarget(null);
    } else if (currentRound < 7) {
      setCurrentRound((prev) => prev + 1);
    }
  };

  const addFeedback = (fb: Feedback) => {
    setFeedbacks((prev) => {
      const exists = prev.findIndex(f => f.round === fb.round);
      if (exists !== -1) {
        const newFb = [...prev];
        newFb[exists] = fb;
        return newFb;
      }
      return [...prev, fb];
    });
  };

  const goHome = () => {
    setCurrentRound(-1);
    setIsolatedRoundTarget(null);
  };

  return (
    <InterviewContext.Provider
      value={{
        profile,
        currentRound,
        feedbacks,
        apiKey,
        isolatedRoundTarget,
        startInterview,
        startIsolatedModule,
        nextRound,
        addFeedback,
        setApiKey: handleSetApiKey,
        goHome
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
}

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (context === undefined) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};
