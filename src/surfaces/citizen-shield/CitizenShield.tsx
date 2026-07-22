import React, { useState, useRef, useEffect } from 'react';
import { VerdictCard } from './VerdictCard';
import { analyzeTranscript, chatWithSentinel } from '../../agents/sentinel';
import type { SentinelOutput } from '../../agents/sentinel';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { DashboardLayout } from '../../components/DashboardLayout';

import { useAppContext } from '../../context/AppContext';

type Language = 'en' | 'hi' | 'mr' | 'gu';

type ChatMessage = {
  id: string;
  sender: 'user' | 'system';
  text?: string;
  verdict?: SentinelOutput;
  imageUrl?: string;
  isLoading?: boolean;
  isError?: boolean;
};

const texts = {
  'en': {
    welcome: "I am ShieldGuard, your protection assistant. Share suspicious links, messages, or calls here for analysis, or ask for guidance on cyber safety.",
    inputPlaceholder: "Paste message or ask a question...",
    reportSuccess: "Reported to cyber cell! Your vigilance helps protect others."
  },
  'hi': {
    welcome: "मैं शील्डगार्ड हूँ, आपका सुरक्षा सहायक। विश्लेषण के लिए संदिग्ध लिंक, संदेश या कॉल यहाँ साझा करें, या साइबर सुरक्षा पर मार्गदर्शन मांगें।",
    inputPlaceholder: "संदेश यहाँ पेस्ट करें या कोई प्रश्न पूछें...",
    reportSuccess: "साइबर सेल को रिपोर्ट कर दिया गया है! आपकी सतर्कता दूसरों को बचाने में मदद करती है।"
  },
  'mr': {
    welcome: "मी शिल्डगार्ड आहे, तुमचा सुरक्षा सहाय्यक. विश्लेषणासाठी संशयास्पद लिंक, संदेश किंवा कॉल येथे शेअर करा किंवा सायबर सुरक्षेबद्दल मार्गदर्शन विचारा.",
    inputPlaceholder: "येथे संदेश पेस्ट करा किंवा प्रश्न विचारा...",
    reportSuccess: "सायबर सेलला नोंदवली गेली! तुमची सतर्कता इतरांचे रक्षण करण्यास मदत करते."
  },
  'gu': {
    welcome: "હું શિલ્ડગાર્ડ છું, તમારો સુરક્ષા સહાયક. વિશ્લેષણ માટે શંકાસ્પદ લિંક્સ, સંદેશાઓ અથવા કૉલ્સ અહીં શેર કરો, અથવા સાયબર સુરક્ષા પર માર્ગદર્શન પૂછો.",
    inputPlaceholder: "અહીં સંદેશ પેસ્ટ કરો અથવા કોઈ પ્રશ્ન પૂછો...",
    reportSuccess: "સાયબર સેલમાં જાણ કરવામાં આવી! તમારી સતર્કતા અન્ય લોકોનું રક્ષણ કરવામાં મદદ કરે છે."
  }
};

export const CitizenShield: React.FC<{ onNavigate: (surface: string) => void }> = ({ onNavigate }) => {
  const { addReport } = useAppContext();
  const [lang, setLang] = useState<Language>('en');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [mode, setMode] = useState<'analyze' | 'chat'>('analyze');
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = texts[lang];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleLanguageToggle = () => {
    if (lang === 'en') setLang('hi');
    else if (lang === 'hi') setLang('mr');
    else if (lang === 'mr') setLang('gu');
    else setLang('en');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAttachOpen(false);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUrl = reader.result as string;
      const match = dataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (!match) return;
      
      const mimeType = match[1];
      const base64Data = match[2];

      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: 'user',
        text: 'Uploaded an image for analysis',
        imageUrl: dataUrl
      };
      
      const loadingMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'system',
        isLoading: true
      };
      
      setMessages(prev => [...prev, userMsg, loadingMsg]);

      try {
        const result = await analyzeTranscript("Please scan this image for potential fraud, scams, or malicious text.", lang, { mimeType, data: base64Data });
        setMessages(prev => prev.map(m => 
          m.id === loadingMsg.id 
            ? { ...m, isLoading: false, verdict: result } 
            : m
        ));
      } catch (err) {
        console.error(err);
        setMessages(prev => prev.map(m => 
          m.id === loadingMsg.id 
            ? { ...m, isLoading: false, isError: true, text: "Error analyzing image." } 
            : m
        ));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    setInput('');
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText
    };
    
    const loadingMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'system',
      isLoading: true
    };
    
    setMessages(prev => [...prev, userMsg, loadingMsg]);

    try {
      if (mode === 'analyze') {
        const result = await analyzeTranscript(userText, lang);
        setMessages(prev => prev.map(m => 
          m.id === loadingMsg.id 
            ? { ...m, isLoading: false, verdict: result } 
            : m
        ));
      } else {
        const resultText = await chatWithSentinel(userText, lang as any);
        setMessages(prev => prev.map(m => 
          m.id === loadingMsg.id 
            ? { ...m, isLoading: false, text: resultText } 
            : m
        ));
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => prev.map(m => 
        m.id === loadingMsg.id 
          ? { ...m, isLoading: false, isError: true, text: "Error connecting to AI service." } 
          : m
      ));
    }
  };

  const handleReportClick = (msg: ChatMessage) => {
    if (msg.verdict) {
      addReport({
        type: 'Suspicious Activity',
        risk_score: msg.verdict.risk_score,
        description: msg.verdict.reasoning
      });
    }
    toast.success(t.reportSuccess, {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: true,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "dark",
    });
  };

  return (
    <DashboardLayout currentSurface="shield" onNavigate={onNavigate as any}>
      <style>{`
        .chat-bubble-ai { border-bottom-left-radius: 4px; }
        .chat-bubble-user { border-bottom-right-radius: 4px; }
        .scroll-hide::-webkit-scrollbar { display: none; }
        .scroll-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .verdict-card { border-left: 4px solid; box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.05); }
      `}</style>
      
      <ToastContainer />
      
      <div className="flex justify-between items-center px-4 h-14 w-full bg-surface-container border-b border-outline-variant shrink-0 z-10">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>security</span>
          <h1 className="text-[18px] font-bold text-primary">ShieldGuard</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={handleLanguageToggle}
            className="text-primary font-semibold text-[14px] hover:bg-surface-container-low transition-colors px-2 py-1 rounded-full uppercase"
          >
            {lang}
          </button>
          <button 
            onClick={() => setIsHelpOpen(true)}
            className="bg-error text-on-error px-4 py-1.5 rounded-full font-semibold text-[14px] flex items-center gap-2 active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[16px]">emergency</span>
            HELP
          </button>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto px-4 pt-[20px] pb-32 scroll-hide space-y-[24px]">
        <div className="flex justify-center mb-6">
          <span className="bg-surface-container-high text-on-surface-variant px-3 py-1 rounded-full text-[12px] font-medium">Today</span>
        </div>

        <div className="flex flex-col items-start max-w-[85%] animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-primary text-on-primary p-4 rounded-[12px] chat-bubble-ai shadow-sm">
            <p className="text-[16px]">{t.welcome}</p>
          </div>
          <span className="mt-1 ml-2 text-[12px] text-on-surface-variant">ShieldGuard Assistant • Just now</span>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-[24px] flex items-center gap-[24px] verdict-card border-secondary-container mt-6 mb-6">
          <div className="relative w-12 h-12 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle cx="24" cy="24" fill="none" r="20" stroke="#e3e2e0" strokeWidth="4"></circle>
              <circle cx="24" cy="24" fill="none" r="20" stroke="#54a0fe" strokeDasharray="125.6" strokeDashoffset="30" strokeWidth="4"></circle>
            </svg>
            <span className="material-symbols-outlined text-secondary text-[24px]">shield_with_heart</span>
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-on-surface">System Protection Active</h3>
            <p className="text-[12px] text-on-surface-variant">Monitoring real-time threats in background</p>
          </div>
        </div>

        {messages.map((msg) => (
          <div key={msg.id} className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.sender === 'user' ? (
              <div className="flex flex-col items-end max-w-[85%] ml-auto animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="bg-secondary-container text-on-secondary-container p-4 rounded-[12px] chat-bubble-user flex flex-col gap-2">
                  {msg.imageUrl && (
                    <img src={msg.imageUrl} alt="Uploaded" className="w-full max-w-[200px] h-auto rounded-lg object-cover" />
                  )}
                  {msg.text && <p className="text-[16px] whitespace-pre-wrap">{msg.text}</p>}
                </div>
                <span className="mt-1 mr-2 text-[12px] text-on-surface-variant">You • Just now</span>
              </div>
            ) : (
              <div className="flex flex-col items-start max-w-[90%] animate-in fade-in slide-in-from-left-4 duration-300">
                {msg.isLoading ? (
                  <div className="bg-primary text-on-primary p-4 rounded-[12px] chat-bubble-ai shadow-sm flex items-center gap-1 h-[56px] px-6">
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" style={{ animationDelay: '300ms' }}></div>
                  </div>
                ) : msg.isError ? (
                  <div className="bg-error-container text-on-error-container p-4 rounded-[12px] chat-bubble-ai shadow-sm">
                    <span className="material-symbols-outlined align-middle mr-1 text-[18px]">error</span>
                    {msg.text}
                  </div>
                ) : msg.verdict ? (
                  <VerdictCard verdict={msg.verdict} language={lang} onReportClick={() => handleReportClick(msg)} />
                ) : msg.text ? (
                  <div className="bg-primary text-on-primary p-4 rounded-[12px] chat-bubble-ai shadow-sm">
                    <p className="text-[16px] whitespace-pre-wrap">{msg.text}</p>
                  </div>
                ) : null}
                
                {(!msg.isLoading && !msg.isError) && (
                  <span className="mt-1 ml-2 text-[12px] text-on-surface-variant">ShieldGuard Assistant • Just now</span>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </main>

      {/* Input Area (Sticky Bottom Bar) */}
      <div className="absolute bottom-0 left-0 right-0 bg-surface-container-low border-t border-outline-variant pb-safe z-50 flex flex-col">
        
        {/* Mode Toggle */}
        <div className="flex justify-center -mt-[14px]">
          <div className="bg-surface-container-high rounded-full p-1 border border-outline-variant shadow-sm flex items-center z-10 text-[12px] font-semibold">
            <button 
              onClick={() => setMode('analyze')}
              className={`px-4 py-1 rounded-full transition-colors flex items-center gap-1 ${mode === 'analyze' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              <span className="material-symbols-outlined text-[14px]">radar</span>
              Scan Threat
            </button>
            <button 
              onClick={() => setMode('chat')}
              className={`px-4 py-1 rounded-full transition-colors flex items-center gap-1 ${mode === 'chat' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
            >
              <span className="material-symbols-outlined text-[14px]">chat_bubble</span>
              Chat Guidance
            </button>
          </div>
        </div>

        <div className="p-[16px] pt-[12px]">
          <form onSubmit={handleSend} className="flex items-center gap-[12px] bg-surface-container-lowest rounded-full px-4 py-2 border border-outline-variant shadow-sm">
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />

            <div className="relative">
              <button 
                type="button" 
                onClick={() => setIsAttachOpen(!isAttachOpen)}
                aria-label="Attach" 
                className="text-on-surface-variant hover:text-primary transition-colors p-1"
              >
                <span className="material-symbols-outlined text-[24px]">add_circle</span>
              </button>
              
              {isAttachOpen && (
                <>
                  <div className="fixed inset-0 z-[90]" onClick={() => setIsAttachOpen(false)}></div>
                  <div className="absolute bottom-12 left-0 bg-surface-container-high border border-outline-variant rounded-lg shadow-xl p-2 z-[100] flex flex-col gap-1 w-40 animate-in fade-in slide-in-from-bottom-2">
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-3 p-2 hover:bg-surface-container-highest rounded text-sm text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-primary">image</span>
                      Photo/Video
                    </button>
                    <button 
                      type="button"
                      onClick={() => { alert('Feature coming soon: Upload Document'); setIsAttachOpen(false); }}
                      className="flex items-center gap-3 p-2 hover:bg-surface-container-highest rounded text-sm text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px] text-secondary">description</span>
                      Document
                    </button>
                  </div>
                </>
              )}
            </div>

            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-transparent border-none focus:ring-0 text-[16px] text-on-surface placeholder:text-on-surface-variant py-2 outline-none" 
              placeholder={t.inputPlaceholder} 
              type="text"
            />
            <button 
              type="submit" 
              disabled={!input.trim()}
              aria-label="Send" 
              className="bg-primary text-on-primary w-10 h-10 rounded-full flex items-center justify-center active:scale-90 transition-transform shadow-md disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>send</span>
            </button>
          </form>
        </div>
      </div>

      {/* Help Dialog Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsHelpOpen(false)}></div>
          <div className="relative bg-surface-container-high border border-outline-variant rounded-xl shadow-2xl p-6 max-w-[400px] w-full animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4">
              <span className="material-symbols-outlined text-primary text-3xl">security</span>
              <h2 className="text-xl font-bold text-on-surface">About ShieldGuard</h2>
            </div>
            <div className="text-sm text-on-surface-variant space-y-3 leading-relaxed">
              <p>
                <strong>ShieldGuard</strong> is your personal cyber-protection assistant. It uses advanced AI to analyze potential threats in real-time.
              </p>
              <p>
                <strong>How to use:</strong> Simply paste any suspicious text message, email content, or link into the chat box. ShieldGuard will scan it against our real-time threat database and provide a safety verdict.
              </p>
              <p>
                <strong>Report:</strong> If a threat is detected, you can click "REPORT TO CYBER CELL" to instantly alert the authorities and help protect others.
              </p>
            </div>
            <div className="mt-6 flex justify-end">
              <button 
                onClick={() => setIsHelpOpen(false)}
                className="bg-primary text-on-primary px-4 py-2 rounded-lg font-semibold hover:brightness-110 transition-colors"
              >
                GOT IT
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
