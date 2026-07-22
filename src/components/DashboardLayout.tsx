import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

type Surface = 'shield' | 'officer' | 'settings';
type ActiveSection = 'nexus' | 'atlas' | 'alerts' | null;

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentSurface: Surface;
  onNavigate: (surface: Surface) => void;
  // Optional props for OfficerDashboard section highlighting
  activeSection?: ActiveSection;
  onSectionClick?: (section: NonNullable<ActiveSection>) => void;
  headerContent?: React.ReactNode;
  onSearch?: (query: string) => void;
}

export function DashboardLayout({
  children,
  currentSurface,
  onNavigate,
  activeSection = null,
  onSectionClick,
  headerContent,
  onSearch,
}: DashboardLayoutProps) {
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { profilePic, userRole, setUserRole } = useAppContext();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background text-on-surface font-sans transition-colors duration-300">
      {/* TopAppBar */}
      <header className={`fixed top-0 right-0 z-50 h-12 flex items-center justify-between px-4 bg-surface-container-highest border-b border-outline-variant font-data-tabular text-data-tabular transition-colors duration-300 ${userRole === 'officer' ? 'left-20' : 'left-0'}`}>
        {headerContent ? (
          headerContent
        ) : (
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-6">
              <h1 className="font-headline-md text-headline-md font-black tracking-tighter text-on-surface">RAKSHAK</h1>
              <div className="flex items-center gap-4 text-on-surface-variant">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span> System Health: Optimal
                </span>
                <span className="flex items-center gap-1 text-primary">
                  <span className="material-symbols-outlined text-[14px]">lock</span> Network: Encrypted
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative flex items-center">
                <input
                  className="bg-surface-container-lowest border border-outline-variant rounded-md pl-8 pr-3 h-8 text-xs w-64 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary text-on-surface transition-all"
                  placeholder="Search case ID..."
                  type="text"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && onSearch) {
                      onSearch(e.currentTarget.value);
                    }
                  }}
                />
                <span className="material-symbols-outlined absolute left-2 text-[16px] text-on-surface-variant pointer-events-none">search</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsHelpOpen(true)}
                  className="material-symbols-outlined text-on-surface-variant hover:bg-surface-bright p-1 rounded transition-colors" 
                  title="Help & Info"
                >
                  help
                </button>
                <div className="relative">
                  <button 
                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                    className="w-8 h-8 rounded bg-surface-container border border-outline-variant flex items-center justify-center overflow-hidden bg-primary/20 hover:brightness-110 transition-all cursor-pointer"
                  >
                    {profilePic ? (
                      <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-primary">person</span>
                    )}
                  </button>

                  {/* Profile Dropdown */}
                  {isProfileOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-[190]" 
                        onClick={() => setIsProfileOpen(false)}
                      ></div>
                      <div className="absolute right-0 top-10 w-64 bg-surface-container-high border border-outline-variant rounded-xl shadow-2xl p-4 z-[200] flex flex-col gap-3">
                        <div className="flex items-center gap-3 border-b border-outline-variant pb-3">
                          <div className="w-12 h-12 rounded bg-primary/20 flex items-center justify-center overflow-hidden shrink-0">
                            {profilePic ? (
                              <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                              <span className="material-symbols-outlined text-primary text-2xl">local_police</span>
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-on-surface">Officer Rajesh</span>
                            <span className="text-xs text-on-surface-variant font-data-tabular">Badge: #9042-ALPHA</span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col gap-2 text-sm text-on-surface-variant">
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">admin_panel_settings</span> Clearance:</span>
                            <span className="font-data-tabular text-secondary font-bold">Level 4</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">location_on</span> Station:</span>
                            <span className="font-data-tabular">Delhi HQ</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[16px]">schedule</span> Status:</span>
                            <span className="font-data-tabular text-green-500 font-bold flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Active
                            </span>
                          </div>
                        </div>

                        <button 
                          onClick={() => {
                            setIsProfileOpen(false);
                            onNavigate('settings');
                          }}
                          className="mt-2 w-full py-2 bg-surface-container-lowest border border-outline-variant rounded hover:bg-surface-bright transition-colors text-xs font-bold text-on-surface flex justify-center items-center gap-2"
                        >
                          <span className="material-symbols-outlined text-[16px]">settings</span>
                          Manage Preferences
                        </button>
                        
                        <button 
                          onClick={() => {
                            setIsProfileOpen(false);
                            setUserRole(null);
                          }}
                          className="mt-1 w-full py-2 bg-error-container text-on-error-container border border-error/20 rounded hover:bg-error hover:text-on-error transition-colors text-xs font-bold flex justify-center items-center gap-2"
                        >
                          <span className="material-symbols-outlined text-[16px]">logout</span>
                          Switch Role / Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* SideNavBar */}
      {userRole === 'officer' && (
        <nav className="fixed left-0 top-0 h-full w-20 flex flex-col items-center py-4 gap-4 bg-surface-container-low border-r border-outline-variant z-[60]">
          <div className="mb-6 w-12 h-12 flex items-center justify-center">
            <img 
              src="/rakshak-logo.png" 
              alt="Rakshak Logo"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div className="flex flex-col gap-2 w-full px-2">
            
            {/* Shield Tab */}
            <button
              onClick={() => onNavigate('shield')}
              className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
                currentSurface === 'shield'
                  ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined">shield</span>
              <span className="font-label-caps text-label-caps mt-1">Shield</span>
            </button>

            {/* Nexus Tab */}
            <button
              onClick={() => {
                onNavigate('officer');
                if (onSectionClick) onSectionClick('nexus');
              }}
              className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
                currentSurface === 'officer' && activeSection === 'nexus'
                  ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined">hub</span>
              <span className="font-label-caps text-label-caps mt-1">Nexus</span>
            </button>
            
            {/* Atlas Tab */}
            <button
              onClick={() => {
                onNavigate('officer');
                if (onSectionClick) onSectionClick('atlas');
              }}
              className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
                currentSurface === 'officer' && activeSection === 'atlas'
                  ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined">map</span>
              <span className="font-label-caps text-label-caps mt-1">Atlas</span>
            </button>

            {/* Alerts Tab */}
            <button
              onClick={() => {
                onNavigate('officer');
                if (onSectionClick) onSectionClick('alerts');
              }}
              className={`flex flex-col items-center justify-center p-2 rounded-lg relative transition-colors ${
                currentSurface === 'officer' && activeSection === 'alerts'
                  ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined">notifications</span>
              <span className="font-label-caps text-label-caps mt-1">Alerts</span>
              <span className="absolute top-2 right-4 w-2 h-2 bg-error rounded-full"></span>
            </button>
          </div>

          <div className="mt-auto flex flex-col gap-2 w-full px-2">
            {/* Settings Tab */}
            <button 
              onClick={() => onNavigate('settings')}
              className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
                currentSurface === 'settings'
                  ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined">settings</span>
              <span className="font-label-caps text-label-caps mt-1">Settings</span>
            </button>
          </div>
        </nav>
      )}

      {/* Main Canvas Area */}
      <main className={`mt-12 flex-1 flex flex-col overflow-hidden relative ${userRole === 'officer' ? 'ml-20' : 'ml-0'}`}>
        {children}
      </main>

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface-container border border-outline-variant rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between p-6 border-b border-outline-variant">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-2xl">info</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-on-surface">Rakshak Overview</h2>
                  <p className="text-sm text-on-surface-variant">Intelligent Fraud Defense System</p>
                </div>
              </div>
              <button 
                onClick={() => setIsHelpOpen(false)}
                className="material-symbols-outlined text-on-surface-variant hover:bg-surface-bright p-2 rounded-full transition-colors"
              >
                close
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6">
              <p className="text-on-surface/90 leading-relaxed">
                Rakshak is an advanced cyber-defense platform powered by the Sentinel AI. It bridges the gap between citizens reporting scams and officers investigating them, providing real-time intelligence and geospatial mapping to dismantle fraud operations.
              </p>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="mt-1"><span className="material-symbols-outlined text-primary">shield</span></div>
                  <div>
                    <h3 className="font-bold text-on-surface">Shield (Citizen View)</h3>
                    <p className="text-sm text-on-surface-variant">A public-facing portal where users can report suspicious calls, messages, or emails to get instant AI-driven risk assessments.</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <div className="mt-1"><span className="material-symbols-outlined text-primary">hub</span></div>
                  <div>
                    <h3 className="font-bold text-on-surface">Nexus (Command View)</h3>
                    <p className="text-sm text-on-surface-variant">The central hub for officers to investigate clustered reports and chat with the Sentinel AI for deep-dive investigations.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="mt-1"><span className="material-symbols-outlined text-primary">map</span></div>
                  <div>
                    <h3 className="font-bold text-on-surface">Atlas (Geospatial Map)</h3>
                    <p className="text-sm text-on-surface-variant">A live intelligence map that plots the origin of reported scams to help law enforcement identify active fraud syndicate hotspots.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="mt-1"><span className="material-symbols-outlined text-primary">notifications</span></div>
                  <div>
                    <h3 className="font-bold text-on-surface">Alerts (Live Feed)</h3>
                    <p className="text-sm text-on-surface-variant">A streaming feed of incoming threat reports allowing officers to instantly review and prioritize active cases.</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="mt-1"><span className="material-symbols-outlined text-primary">settings</span></div>
                  <div>
                    <h3 className="font-bold text-on-surface">Settings</h3>
                    <p className="text-sm text-on-surface-variant">Manage your profile, security protocols, terminal language, and system archival preferences.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-outline-variant flex justify-end bg-surface-container-low rounded-b-xl">
              <button 
                onClick={() => setIsHelpOpen(false)}
                className="px-6 py-2 bg-primary text-on-primary rounded hover:brightness-110 font-bold transition-all"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
