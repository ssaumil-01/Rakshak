import React, { useState, useEffect, useRef } from 'react';
import { DashboardLayout } from '../../components/DashboardLayout';
import { useAppContext } from '../../context/AppContext';

export function Settings({ onNavigate }: { onNavigate: (s: any) => void }) {
  const [activeTab, setActiveTab] = useState('profile');
  const { theme, toggleTheme, profilePic, setProfilePic, setUserRole } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [passwords, setPasswords] = useState({ current: '', new: '' });
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [twoFactorMethod, setTwoFactorMethod] = useState<'mobile' | 'passkey'>('mobile');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordUpdate = () => {
    if (!passwords.current || !passwords.new) {
      alert('Please fill out both password fields.');
      return;
    }
    if (passwords.current === passwords.new) {
      alert('New password cannot be the same as the old one.');
      return;
    }
    alert('Access key successfully updated!');
    setPasswords({ current: '', new: '' });
  };

  // Scroll spy effect
  useEffect(() => {
    const handleScroll = (e: Event) => {
      const main = e.target as HTMLElement;
      const sections = main.querySelectorAll('section');
      
      let current = 'profile';
      sections.forEach(section => {
        // use main.scrollTop + some offset
        const sectionTop = section.offsetTop;
        if (main.scrollTop >= sectionTop - 120) {
          current = section.getAttribute('id') || 'profile';
        }
      });
      setActiveTab(current);
    };

    const mainElement = document.getElementById('settings-main');
    if (mainElement) {
      mainElement.addEventListener('scroll', handleScroll);
      return () => mainElement.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const headerContent = (
    <div className="flex items-center gap-6 h-full">
      <h1 className="font-headline-md text-headline-md font-black tracking-tighter text-on-surface">RAKSHAK</h1>
      <nav className="flex items-center gap-6 h-full pt-1">
        {[
          { id: 'profile', label: 'Profile' },
          { id: 'security', label: 'Security' },
          { id: 'notifications', label: 'Notifications' },
          { id: 'preferences', label: 'App Preferences' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => scrollToSection(tab.id)}
            className={`h-full flex items-center px-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'text-primary border-b-2 border-primary'
                : 'text-on-surface-variant hover:bg-surface-bright'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );

  return (
    <DashboardLayout 
      currentSurface="settings" 
      onNavigate={onNavigate}
      headerContent={headerContent}
    >
      <style>{`
        .verdict-border-security { border-left: 4px solid #ffb4ab; }
        .verdict-border-profile { border-left: 4px solid #c3c6d3; }
        .verdict-border-notif { border-left: 4px solid #adc6ff; }
      `}</style>
      
      <div id="settings-main" className="flex-1 overflow-y-auto custom-scrollbar p-[12px] lg:p-[16px] bg-background">
        <div className="max-w-[800px] mx-auto py-8 space-y-[24px]">
          {/* Profile Section */}
          <section className="scroll-mt-24" id="profile">
            <div className="flex items-center gap-[8px] mb-[12px]">
              <span className="material-symbols-outlined text-primary">person</span>
              <h3 className="font-headline-lg text-headline-lg text-primary">Officer Profile</h3>
            </div>
            <div className="bg-surface-container-low border border-outline-variant p-[12px] rounded-xl verdict-border-profile shadow-sm">
              <div className="flex flex-col md:flex-row gap-[12px] items-start md:items-center">
                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <div className="w-24 h-24 rounded-lg overflow-hidden border border-outline-variant shadow-md flex items-center justify-center bg-surface-container-highest">
                    {profilePic ? (
                      <img alt="Officer Headshot" className="w-full h-full object-cover group-hover:opacity-80 transition-opacity" src={profilePic}/>
                    ) : (
                      <span className="material-symbols-outlined text-4xl text-on-surface-variant">person</span>
                    )}
                  </div>
                  <div className="absolute bottom-0 right-0 bg-primary text-on-primary p-1 rounded-sm shadow-lg group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-sm">edit</span>
                  </div>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                </div>
                <div className="flex-1 space-y-[12px] w-full">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px]">
                    <div className="space-y-[4px]">
                      <label className="font-label-caps text-label-caps text-on-surface-variant">FULL NAME</label>
                      <input className="w-full bg-surface-container-lowest border-b border-outline-variant p-2 focus:border-primary outline-none font-body-md text-on-surface transition-all" type="text" defaultValue="Officer Rajesh"/>
                    </div>
                    <div className="space-y-[4px]">
                      <label className="font-label-caps text-label-caps text-on-surface-variant">EMAIL ADDRESS</label>
                      <input className="w-full bg-surface-container-lowest border-b border-outline-variant p-2 focus:border-primary outline-none font-body-md text-on-surface transition-all" type="email" defaultValue="rajesh@rakshak.gov.in"/>
                    </div>
                  </div>
                  <div className="flex gap-[12px]">
                    <button 
                      onClick={() => alert('Profile Details Updated!')}
                      className="bg-primary text-on-primary px-[12px] py-2 rounded-lg font-label-caps text-label-caps hover:brightness-110 transition-all flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">save</span>
                      UPDATE PROFILE
                    </button>
                    <button 
                      onClick={() => setUserRole(null)}
                      className="bg-error-container text-on-error-container px-[12px] py-2 rounded-lg font-label-caps text-label-caps hover:bg-error hover:text-on-error transition-all flex items-center gap-1 border border-error/20"
                    >
                      <span className="material-symbols-outlined text-[16px]">logout</span>
                      SWITCH ROLE
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
          
          {/* Security Section */}
          <section className="scroll-mt-24" id="security">
            <div className="flex items-center gap-[8px] mb-[12px]">
              <span className="material-symbols-outlined text-primary">shield</span>
              <h3 className="font-headline-lg text-headline-lg text-primary">Security Protocol</h3>
            </div>
            <div className="grid grid-cols-1 gap-[12px]">
              <div className="bg-surface-container-low border border-outline-variant p-[12px] rounded-xl verdict-border-security shadow-sm flex flex-col gap-[12px]">
                <div className="flex justify-between items-center">
                  <div className="flex gap-[12px] items-center">
                    <div className="bg-error-container p-2 rounded">
                      <span className="material-symbols-outlined text-error">lock_open</span>
                    </div>
                    <div>
                      <p className="font-label-caps text-label-caps text-on-surface">TWO-FACTOR AUTHENTICATION</p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">Enhanced multi-factor layer for secure terminal access.</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={is2FAEnabled} onChange={(e) => setIs2FAEnabled(e.target.checked)}/>
                    <div className="w-11 h-6 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                {is2FAEnabled && (
                  <div className="pt-3 border-t border-outline-variant transition-all flex flex-col gap-4">
                    <div>
                      <p className="font-label-caps text-label-caps text-on-surface mb-3">SELECT SECOND FACTOR METHOD</p>
                      <div className="flex gap-6">
                        <label className="flex items-center gap-2 cursor-pointer group">
                          <input 
                            type="radio" 
                            name="2fa-method" 
                            checked={twoFactorMethod === 'mobile'} 
                            onChange={() => setTwoFactorMethod('mobile')} 
                            className="accent-primary" 
                          />
                          <span className="text-sm font-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">smartphone</span> Mobile Number
                          </span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer group">
                          <input 
                            type="radio" 
                            name="2fa-method" 
                            checked={twoFactorMethod === 'passkey'} 
                            onChange={() => setTwoFactorMethod('passkey')} 
                            className="accent-primary" 
                          />
                          <span className="text-sm font-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors flex items-center gap-1">
                            <span className="material-symbols-outlined text-[16px]">key</span> Hardware Pass-key
                          </span>
                        </label>
                      </div>
                    </div>
                    
                    {/* Method Contextual Input */}
                    <div className="bg-surface-container-lowest p-3 rounded border border-outline-variant animate-in fade-in slide-in-from-top-1">
                      {twoFactorMethod === 'mobile' ? (
                        <div className="space-y-2">
                          <label className="font-label-caps text-label-caps text-on-surface-variant">ENTER MOBILE NUMBER</label>
                          <div className="flex gap-2">
                            <input 
                              type="tel" 
                              className="flex-1 bg-surface-container border-b border-outline-variant p-2 focus:border-primary outline-none font-body-md text-on-surface transition-all" 
                              placeholder="+91 98765 43210" 
                            />
                            <button 
                              onClick={() => alert('Verification code sent!')}
                              className="bg-primary text-on-primary px-4 py-2 rounded font-label-caps text-label-caps hover:brightness-110 transition-all"
                            >
                              VERIFY
                            </button>
                          </div>
                          <p className="text-xs text-on-surface-variant">We'll send an SMS with a one-time verification code.</p>
                        </div>
                      ) : (
                        <div className="space-y-2 flex flex-col items-start">
                          <label className="font-label-caps text-label-caps text-on-surface-variant">REGISTER HARDWARE KEY</label>
                          <p className="text-sm text-on-surface-variant mb-2">Insert your security key (e.g. YubiKey) into the USB port and tap it.</p>
                          <button 
                            onClick={() => alert('Waiting for security key...')}
                            className="flex items-center gap-2 border border-primary text-primary px-4 py-2 rounded font-label-caps text-label-caps hover:bg-primary/10 transition-colors"
                          >
                            <span className="material-symbols-outlined text-[18px]">usb</span> REGISTER PASS-KEY
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="bg-surface-container-low border border-outline-variant p-[12px] rounded-xl shadow-sm space-y-[12px]">
                <p className="font-label-caps text-label-caps text-on-surface">CHANGE PASSCODE</p>
                <div className="space-y-[8px]">
                  <input 
                    className="w-full bg-surface-container-lowest border-b border-outline-variant p-2 focus:border-primary outline-none font-body-md text-on-surface" 
                    placeholder="Current Password" 
                    type="password"
                    value={passwords.current}
                    onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                  />
                  <input 
                    className="w-full bg-surface-container-lowest border-b border-outline-variant p-2 focus:border-primary outline-none font-body-md text-on-surface" 
                    placeholder="New Password" 
                    type="password"
                    value={passwords.new}
                    onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                  />
                  <div className="flex justify-end pt-[8px]">
                    <button 
                      onClick={handlePasswordUpdate}
                      className="border border-primary text-primary px-[12px] py-2 rounded-lg font-label-caps text-label-caps hover:bg-primary/10 transition-colors"
                    >
                      UPDATE ACCESS KEY
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
          
          {/* Notifications Section */}
          <section className="scroll-mt-24" id="notifications">
            <div className="flex items-center gap-[8px] mb-[12px]">
              <span className="material-symbols-outlined text-primary">notifications</span>
              <h3 className="font-headline-lg text-headline-lg text-primary">Intelligence Alerts</h3>
            </div>
            <div className="bg-surface-container-low border border-outline-variant rounded-xl verdict-border-notif shadow-sm overflow-hidden">
              <div className="divide-y divide-outline-variant">
                <div className="p-[12px] flex justify-between items-center hover:bg-surface-container transition-colors">
                  <div>
                    <p className="font-label-caps text-label-caps text-on-surface">EMAIL LOGS</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Receive automated security reports and login telemetry.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input defaultChecked className="sr-only peer" type="checkbox"/>
                    <div className="w-11 h-6 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
                <div className="p-[12px] flex justify-between items-center hover:bg-surface-container transition-colors">
                  <div>
                    <p className="font-label-caps text-label-caps text-on-surface">REAL-TIME PUSH</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Instant terminal alerts for suspicious network activity.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input defaultChecked className="sr-only peer" type="checkbox"/>
                    <div className="w-11 h-6 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>
          </section>
          
          {/* App Preferences Section */}
          <section className="scroll-mt-24" id="preferences">
            <div className="flex items-center gap-[8px] mb-[12px]">
              <span className="material-symbols-outlined text-primary">settings_suggest</span>
              <h3 className="font-headline-lg text-headline-lg text-primary">Command Interface</h3>
            </div>
            <div className="bg-surface-container-low border border-outline-variant p-[12px] rounded-xl shadow-sm space-y-[12px]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-[12px]">
                <div className="space-y-[4px]">
                  <label className="font-label-caps text-label-caps text-on-surface-variant">TERMINAL LANGUAGE</label>
                  <select className="w-full bg-surface-container-lowest border border-outline-variant p-2 rounded focus:border-primary outline-none font-body-md text-on-surface appearance-none cursor-pointer">
                    <option>English (US)</option>
                    <option>Spanish (Global)</option>
                    <option>French (HQ)</option>
                  </select>
                </div>
                <div className="space-y-[4px]">
                  <label className="font-label-caps text-label-caps text-on-surface-variant">THEME MODE</label>
                  <div className="flex gap-[8px]">
                    <button 
                      onClick={() => theme === 'dark' && toggleTheme()}
                      className={`flex-1 flex items-center justify-center gap-[4px] p-2 rounded border transition-all ${
                        theme === 'light' 
                          ? 'bg-primary text-on-primary border-primary' 
                          : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">light_mode</span>
                      <span className="font-label-caps">LIGHT</span>
                    </button>
                    <button 
                      onClick={() => theme === 'light' && toggleTheme()}
                      className={`flex-1 flex items-center justify-center gap-[4px] p-2 rounded border transition-all ${
                        theme === 'dark' 
                          ? 'bg-primary text-on-primary border-primary' 
                          : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:border-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">dark_mode</span>
                      <span className="font-label-caps">INSTITUTIONAL</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
          
          {/* Data Management */}
          <div className="pt-[12px] border-t border-outline-variant flex flex-col md:flex-row justify-between items-start md:items-center gap-[12px]">
            <div>
              <h4 className="font-label-caps text-label-caps text-on-surface">DATA ARCHIVAL</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant">Export operation logs or purge terminal data.</p>
            </div>
            <div className="flex gap-[8px] w-full md:w-auto">
              <button className="flex-1 md:flex-none px-[12px] py-2 rounded font-label-caps text-label-caps text-on-surface-variant hover:bg-surface-variant transition-colors border border-outline-variant">EXPORT LOGS</button>
              <button className="flex-1 md:flex-none px-[12px] py-2 rounded font-label-caps text-label-caps text-error hover:bg-error-container/20 transition-colors border border-error/50">PURGE TERMINAL</button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Status Indicator */}
      <div className="absolute bottom-[12px] right-[12px] bg-surface-container-highest border border-outline-variant shadow-xl rounded-full px-4 py-2 flex items-center gap-2 pointer-events-none z-50">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
        <span className="font-label-caps text-[10px] text-on-surface uppercase tracking-widest">Shield active &amp; monitoring</span>
      </div>
    </DashboardLayout>
  );
}
