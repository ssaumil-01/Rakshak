import React from 'react';
import { useAppContext } from '../../context/AppContext';

export const WelcomeScreen: React.FC = () => {
  const { setUserRole } = useAppContext();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-on-surface p-4 relative overflow-hidden transition-colors duration-300">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]"></div>
        <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="relative z-10 flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-4xl w-full">
        <div className="mb-12 flex flex-col items-center">
          <div className="flex items-center gap-6 mb-4">
            <img src="/rakshak-logo.png" alt="Rakshak Logo" className="w-20 h-20 object-contain rounded-2xl shadow-md border border-outline-variant/30" />
            <h1 className="font-headline-md text-[64px] font-black tracking-tighter text-on-surface">RAKSHAK</h1>
          </div>
          <p className="text-xl text-on-surface-variant max-w-2xl text-center">
            AI Digital Public Safety Command Centre. Select your portal to continue.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8 w-full justify-center">
          
          {/* Citizen Portal Card */}
          <button 
            onClick={() => setUserRole('citizen')}
            className="flex-1 bg-surface-container-low border border-outline-variant rounded-2xl p-8 flex flex-col items-center gap-6 hover:border-primary hover:bg-surface-container transition-all hover:-translate-y-2 group shadow-sm hover:shadow-xl text-left"
          >
            <div className="w-20 h-20 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[40px]">shield_person</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <h2 className="text-2xl font-bold mb-2">Citizen Portal</h2>
              <p className="text-on-surface-variant text-sm">
                Access the Fraud Shield to report suspicious links, messages, and get real-time AI guidance on digital safety.
              </p>
            </div>
          </button>

          {/* Officer Portal Card */}
          <button 
            onClick={() => setUserRole('officer')}
            className="flex-1 bg-surface-container-low border border-outline-variant rounded-2xl p-8 flex flex-col items-center gap-6 hover:border-secondary hover:bg-surface-container transition-all hover:-translate-y-2 group shadow-sm hover:shadow-xl text-left"
          >
            <div className="w-20 h-20 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center group-hover:scale-110 transition-transform">
              <span className="material-symbols-outlined text-[40px]">admin_panel_settings</span>
            </div>
            <div className="flex flex-col items-center text-center">
              <h2 className="text-2xl font-bold mb-2">Officer Command Core</h2>
              <p className="text-on-surface-variant text-sm">
                Access live geospatial intel (Atlas), entity network graphs (Nexus), and the centralized alert feed.
              </p>
            </div>
          </button>
          
        </div>
      </div>
    </div>
  );
};
