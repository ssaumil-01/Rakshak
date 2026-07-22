import { useState, useEffect } from 'react';
import { CitizenShield } from './surfaces/citizen-shield/CitizenShield';
import { OfficerDashboard } from './surfaces/officer-dashboard/OfficerDashboard';
import { Settings } from './surfaces/settings/Settings';
import { WelcomeScreen } from './surfaces/welcome/WelcomeScreen';
import { useAppContext } from './context/AppContext';
import './App.css';

function App() {
  const [currentSurface, setCurrentSurface] = useState<'shield' | 'officer' | 'settings'>('officer');
  const { userRole } = useAppContext();

  useEffect(() => {
    if (userRole === 'citizen') {
      setCurrentSurface('shield');
    } else if (userRole === 'officer') {
      setCurrentSurface('officer');
    }
  }, [userRole]);

  if (userRole === null) {
    return <WelcomeScreen />;
  }

  return (
    <>
      {currentSurface === 'shield' && (
        <CitizenShield onNavigate={(s) => setCurrentSurface(s as any)} />
      )}

      {currentSurface === 'officer' && (
        <OfficerDashboard onNavigate={(s) => setCurrentSurface(s as any)} />
      )}

      {currentSurface === 'settings' && (
        <Settings onNavigate={setCurrentSurface} />
      )}
    </>
  );
}

export default App;
