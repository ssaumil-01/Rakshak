import React from 'react';
import type { SentinelOutput } from '../../agents/sentinel';

type VerdictCardProps = {
  verdict: SentinelOutput;
  language: 'en' | 'hi' | 'mr' | 'gu';
  onReportClick: () => void;
};

const labels = {
  'en': {
    scam: "DANGER DETECTED",
    suspicious: "CAUTION ADVISED",
    legitimate: "SAFE",
    report: "REPORT TO CYBER CELL",
    reported: "REPORTED",
    dismiss: "Dismiss"
  },
  'hi': {
    scam: "खतरा पाया गया",
    suspicious: "सावधानी की सलाह",
    legitimate: "सुरक्षित",
    report: "साइबर सेल को रिपोर्ट करें",
    reported: "रिपोर्ट कर दिया गया",
    dismiss: "खारिज करें"
  },
  'mr': {
    scam: "धोका आढळला",
    suspicious: "सावधगिरीचा सल्ला",
    legitimate: "सुरक्षित",
    report: "सायबर सेलला तक्रार करा",
    reported: "नोंदवली गेली",
    dismiss: "डिसमिस करा"
  },
  'gu': {
    scam: "ખતરો જોવા મળ્યો",
    suspicious: "સાવચેતીની સલાહ",
    legitimate: "સુરક્ષિત",
    report: "સાયબર સેલમાં જાણ કરો",
    reported: "જાણ કરી",
    dismiss: "કાઢી નાખો"
  }
};

export const VerdictCard: React.FC<VerdictCardProps> = ({ verdict, language, onReportClick }) => {
  const [isReported, setIsReported] = React.useState(false);
  const t = labels[language] || labels['en'];

  // Determine color scheme based on verdict
  let icon = "verified_user";
  let title = t.legitimate;
  let borderColor = "border-secondary-container";
  let textColor = "text-secondary";
  let buttonClass = "bg-secondary-container text-on-secondary-container";

  if (verdict.verdict === "likely_scam") {
    icon = "warning";
    title = t.scam;
    borderColor = "border-error";
    textColor = "text-error";
    buttonClass = "bg-error text-on-error";
  } else if (verdict.verdict === "possibly_suspicious") {
    icon = "error_outline";
    title = t.suspicious;
    borderColor = "border-[#f59e0b]";
    textColor = "text-[#f59e0b]";
    buttonClass = "bg-[#f59e0b] text-white";
  }

  const handleReportClick = () => {
    if (isReported) return;
    setIsReported(true);
    onReportClick();
  };

  return (
    <div className={`bg-surface-container p-[16px] rounded-[12px] verdict-card ${borderColor} space-y-[12px] shadow-sm w-full`}>
      <div className={`flex items-center gap-[8px] ${textColor}`}>
        <span className="material-symbols-outlined font-bold">{icon}</span>
        <span className="text-[14px] font-semibold tracking-wide">{title}</span>
      </div>
      
      <p className="text-[16px] text-on-surface">
        {verdict.reasoning}
      </p>

      {/* Triggered Patterns */}
      {verdict.triggered_patterns && verdict.triggered_patterns.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {verdict.triggered_patterns.map((pattern, idx) => (
            <span key={idx} className="inline-flex items-center px-2 py-1 rounded bg-surface-container-high text-on-surface-variant text-[12px] font-medium border border-outline-variant">
              {pattern}
            </span>
          ))}
        </div>
      )}

      {/* Recommended Action */}
      <div className="bg-surface-container-low rounded-lg p-3 border border-outline-variant">
        <h4 className={`text-[12px] font-bold ${textColor} uppercase mb-1 flex items-center gap-1`}>
          <span className="material-symbols-outlined text-[16px]">security</span> Recommended Action
        </h4>
        <p className="text-[14px] text-on-surface font-medium">
          {verdict.recommended_action}
        </p>
      </div>

      <div className="flex gap-[8px] pt-[8px]">
        {verdict.verdict !== 'likely_legitimate' && (
          <button 
            onClick={handleReportClick} 
            disabled={isReported}
            className={`flex-1 flex items-center justify-center py-[10px] rounded-full font-bold text-[14px] transition-colors ${
              isReported 
                ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed opacity-70' 
                : `${buttonClass} hover:opacity-90`
            }`}
          >
            {isReported ? (
              <>
                <span className="material-symbols-outlined text-[18px] mr-1">check_circle</span>
                {t.reported}
              </>
            ) : (
              t.report
            )}
          </button>
        )}
        <button 
          className="flex-1 flex items-center justify-center py-[10px] rounded-full border border-outline-variant text-on-surface-variant font-medium text-[14px] hover:bg-surface-container-highest transition-colors"
        >
          {t.dismiss}
        </button>
      </div>
    </div>
  );
};
