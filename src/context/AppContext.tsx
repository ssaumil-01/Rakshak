import React, { createContext, useContext, useState, useEffect } from 'react';
import complaintsData from '../data/complaints.json';

type Theme = 'dark' | 'light';

export interface AlertData {
  id: string;
  date: string;
  type: string;
  status: string;
  risk_score: number;
  description: string;
  location?: { lat: number; lng: number };
}

export type UserRole = 'citizen' | 'officer' | null;

interface AppState {
  theme: Theme;
  toggleTheme: () => void;
  profilePic: string | null;
  setProfilePic: (url: string | null) => void;
  alerts: AlertData[];
  addReport: (report: Partial<AlertData>) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>(null);
  
  // Initialize with seeded data
  const [alerts, setAlerts] = useState<AlertData[]>(complaintsData as unknown as AlertData[]);

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }, [theme]);

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  const addReport = (report: Partial<AlertData>) => {
    const newAlert: AlertData = {
      id: `C-${Math.floor(Math.random() * 100000).toString().padStart(5, '0')}`,
      date: new Date().toISOString().split('T')[0],
      type: report.type || 'Phishing / Spam',
      status: 'Open',
      risk_score: report.risk_score || 85,
      description: report.description || 'Reported via Citizen Fraud Shield',
      location: report.location || { lat: 28.6139 + (Math.random()-0.5)*0.1, lng: 77.2090 + (Math.random()-0.5)*0.1 },
    };
    
    // Add to top of the list
    setAlerts(prev => [newAlert, ...prev]);
  };

  return (
    <AppContext.Provider value={{ 
      theme, 
      toggleTheme, 
      profilePic, 
      setProfilePic,
      alerts,
      addReport,
      userRole,
      setUserRole
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
}
