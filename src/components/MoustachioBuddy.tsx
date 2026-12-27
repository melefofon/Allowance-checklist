import React from 'react';

export const MoustachioAvatar: React.FC<{ mood?: 'happy' | 'excited' | 'proud'; className?: string }> = ({
  mood = 'happy',
  className = 'w-16 h-16',
}) => {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Moustachio the Cat">
      <circle cx="60" cy="62" r="50" fill="#EEF2FF" stroke="#818CF8" strokeWidth="4" />
      <polygon points="24,48 30,14 52,34" fill="#64748B" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      <polygon points="30,42 33,22 46,34" fill="#FDA4AF" />
      <polygon points="96,48 90,14 68,34" fill="#64748B" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
      <polygon points="90,42 87,22 74,34" fill="#FDA4AF" />
      <ellipse cx="60" cy="66" rx="38" ry="33" fill="#64748B" stroke="#1E293B" strokeWidth="4" />
      <path d="M52 36 L55 45 M60 34 L60 45 M68 36 L65 45" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="35" cy="72" r="6" fill="#FDA4AF" opacity="0.55" />
      <circle cx="85" cy="72" r="6" fill="#FDA4AF" opacity="0.55" />
      {mood === 'excited' ? (
        <>
          <path d="M39 60 Q45 52 51 60" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <path d="M69 60 Q75 52 81 60" fill="none" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="45" cy="59" r="6.5" fill="#0F172A" />
          <circle cx="43" cy="57" r="2.3" fill="#FFFFFF" />
          <circle cx="75" cy="59" r="6.5" fill="#0F172A" />
          <circle cx="73" cy="57" r="2.3" fill="#FFFFFF" />
        </>
      )}
      <polygon points="56,68 64,68 60,73" fill="#FB7185" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
      <path
        d="M60 74 C52 70, 42 81, 35 75 C39 84, 52 83, 60 77 C68 83, 81 84, 85 75 C78 81, 68 70, 60 74 Z"
        fill="#F8FAFC"
        stroke="#1E293B"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {mood === 'proud' || mood === 'excited' ? (
        <path d="M53 84 Q60 91 67 84" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M55 84 Q60 88 65 84" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
      )}
      <path d="M25 66 L13 64 M25 72 L12 74 M95 66 L107 64 M95 72 L108 74" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};
