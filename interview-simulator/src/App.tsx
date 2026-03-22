import { useInterview } from './context/InterviewContext';
import ProfileCollection from './pages/ProfileCollection';
import InterviewLayout from './components/InterviewLayout';
import AptitudeRound from './pages/AptitudeRound';
import TechnicalRound from './pages/TechnicalRound';
import LiveCodingRound from './pages/LiveCodingRound';
import GroupDiscussionRound from './pages/GroupDiscussionRound';
import ManagerialRound from './pages/ManagerialRound';
import HRRound from './pages/HRRound';
import FinalReport from './pages/FinalReport';
import Dashboard from './pages/Dashboard';
import ATSChecker from './pages/ATSChecker';

function AppContent() {
  const { currentRound } = useInterview();

  if (currentRound === -1) {
    return <Dashboard />;
  }

  if (currentRound === 0) {
    return <ProfileCollection />;
  }

  // Hide the sidebars for the final report or ATS checker to take full width
  if (currentRound === 7) {
    return <FinalReport />;
  }
  
  if (currentRound === 8) {
    return <ATSChecker />;
  }

  return (
    <InterviewLayout>
      {currentRound === 1 && <AptitudeRound />}
      {currentRound === 2 && <TechnicalRound />}
      {currentRound === 3 && <LiveCodingRound />}
      {currentRound === 4 && <GroupDiscussionRound />}
      {currentRound === 5 && <ManagerialRound />}
      {currentRound === 6 && <HRRound />}
    </InterviewLayout>
  );
}

export default function App() {
  return <AppContent />;
}
