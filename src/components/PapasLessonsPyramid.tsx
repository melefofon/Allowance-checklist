import React from 'react';
import { Check, Clock, ShieldCheck } from 'lucide-react';
import { ApprovalStatus, PapaLesson, StayProgress } from '../types';

interface PapasLessonsPyramidProps {
  lessons: PapaLesson[];
  progress: StayProgress;
  lessonsMin: number;
  lessonsApprovedTotal: number;
  lessonsPendingTotal: number;
  onTapLesson: (lessonId: string) => void;
}

const LessonMiniIcon: React.FC<{ id: string; fallback: string }> = ({ id, fallback }) => {
  switch (id) {
    case 'get_it_done':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <rect x="6" y="18" width="3" height="14" fill="#92400E" />
          <rect x="27" y="18" width="3" height="14" fill="#92400E" />
          <rect x="3" y="6" width="30" height="14" rx="2.5" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />
          <text x="18" y="16" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1E3A8A">
            FINISH
          </text>
          <path d="M3 32 Q18 28 33 32" stroke="#16A34A" strokeWidth="3" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'do_your_best':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <path d="M6 32 H14 V26 H22 V20 H30" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="15" cy="13" r="3" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.5" />
          <path d="M15 16 L13 23 L10 28 M13 23 L18 25 M15 18 L20 15" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          <polygon points="29,4 30.5,8 34.5,8 31.2,10.5 32.5,14.5 29,12 25.5,14.5 26.8,10.5 23.5,8 27.5,8" fill="#FACC15" stroke="#B45309" strokeWidth="1" />
        </svg>
      );
    case 'aim_higher':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <ellipse cx="18" cy="30" rx="13" ry="3.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.2" />
          <path d="M18 5 C22 10, 23 17, 22 23 L14 23 C13 17, 14 10, 18 5 Z" fill="#F8FAFC" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M18 5 C20 8, 20.8 10, 21 11 L15 11 C15.2 10, 16 8, 18 5 Z" fill="#EF4444" />
          <path d="M14 18 L10 23 L14 23 Z M22 18 L26 23 L22 23 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="1.2" />
          <circle cx="18" cy="16" r="2.3" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.2" />
          <path d="M16 23 L18 29 L20 23 Z" fill="#F97316" />
        </svg>
      );
    case 'have_goals':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <rect x="5" y="27" width="7" height="6" fill="#93C5FD" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="12" y="22" width="7" height="11" fill="#60A5FA" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="19" y="17" width="8" height="16" fill="#3B82F6" stroke="#1E293B" strokeWidth="1.5" />
          <line x1="25" y1="5" x2="25" y2="17" stroke="#1E293B" strokeWidth="2" />
          <polygon points="25,5 33,8 25,11" fill="#F97316" stroke="#1E293B" strokeWidth="1.2" />
          <circle cx="16" cy="13" r="2.2" fill="#0F172A" />
          <path d="M16 15 L16 20 L13 22 M16 20 L19 18 M16 16 L21 14" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'mistakes_teach':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <g transform="rotate(35 18 18)">
            <rect x="15" y="5" width="6" height="5" rx="1.5" fill="#F472B6" stroke="#334155" strokeWidth="1.4" />
            <rect x="15" y="10" width="6" height="17" fill="#A7F3D0" stroke="#334155" strokeWidth="1.4" />
            <polygon points="15,27 21,27 18,33" fill="#FDE68A" stroke="#334155" strokeWidth="1.4" />
            <circle cx="18" cy="32" r="1" fill="#1E293B" />
          </g>
        </svg>
      );
    case 'ask_questions':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <ellipse cx="18" cy="17" rx="14" ry="11" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.8" />
          <polygon points="13,27 10,33 19,27" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
          <rect x="7" y="11" width="22" height="10" rx="4" fill="#EF4444" />
          <text x="18" y="18.5" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#FFFFFF">
            WHY?
          </text>
        </svg>
      );
    case 'love_learning':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <circle cx="9" cy="11" r="3.5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.4" />
          <circle cx="20" cy="12" r="4.5" fill="#FDBA74" stroke="#1E293B" strokeWidth="1.5" />
          <path d="M13 28 Q20 23 27 28 L27 21 Q20 18 13 21 Z" fill="#86EFAC" stroke="#1E293B" strokeWidth="1.5" />
          <path d="M14 27 L20 29 L26 27" fill="none" stroke="#1E293B" strokeWidth="1.8" />
        </svg>
      );
    case 'loving_kindness':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <path
            d="M18 21 C18 21, 10 15.5, 10 11 C10 8.5, 12 7, 14.2 7 C16 7, 17.3 8.2, 18 9.5 C18.7 8.2, 20 7, 21.8 7 C24 7, 26 8.5, 26 11 C26 15.5, 18 21, 18 21 Z"
            fill="#F472B6"
            stroke="#9D174D"
            strokeWidth="1.5"
          />
          <path d="M7 18 L7 27 L14 30 L15 26 L10 24 L10 18 Z" fill="#D97706" stroke="#451A03" strokeWidth="1.3" />
          <path d="M29 18 L29 27 L22 30 L21 26 L26 24 L26 18 Z" fill="#D97706" stroke="#451A03" strokeWidth="1.3" />
        </svg>
      );
    case 'be_mindful':
      return (
        <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
          <path
            d="M11 32 L11 26 C8 24, 7 19, 8 14 C9 8, 14 5, 20 5 C26 5, 29 9, 29 15 L31 19 L29 21 L28 26 L22 26 L22 32 Z"
            fill="#FED7AA"
            stroke="#9A3412"
            strokeWidth="1.4"
          />
          <ellipse cx="18.5" cy="13.5" rx="6.5" ry="5" fill="#FB7185" stroke="#9F1239" strokeWidth="1.2" />
          <path d="M15 13 Q18.5 10 22 13 M15 15.5 Q18.5 17.5 22 15" fill="none" stroke="#881337" strokeWidth="1" />
        </svg>
      );
    default:
      return <span className="text-2xl shrink-0">{fallback}</span>;
  }
};

const SuccessEmblem: React.FC = () => (
  <svg viewBox="0 0 90 82" className="w-12 h-12 xl:w-16 xl:h-16 shrink-0">
    <polygon points="10,74 45,36 80,74" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="3" strokeLinejoin="round" />
    <polygon points="33,49 45,36 57,49 50,53 45,48 40,53" fill="#BAE6FD" stroke="#1E1B4B" strokeWidth="2" />
    <path d="M46 24 L65 38 L53 41 Z" fill="#9333EA" stroke="#1E1B4B" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="45" cy="15" r="5.5" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2.4" />
    <path d="M35 16 L41 23 L49 23 L55 16" fill="none" stroke="#1E1B4B" strokeWidth="3" strokeLinecap="round" />
    <rect x="41" y="22" width="8" height="11" rx="2" fill="#FACC15" stroke="#1E1B4B" strokeWidth="2.2" />
    <path d="M42 33 L39 41 M48 33 L51 41" stroke="#1E1B4B" strokeWidth="2.8" strokeLinecap="round" />
    <polygon points="18,18 21,23 26,26 21,29 18,34 15,29 10,26 15,23" fill="#F97316" stroke="#1E1B4B" strokeWidth="1.5" />
    <polygon points="73,36 75,40 79,42 75,44 73,48 71,44 67,42 71,40" fill="#F97316" stroke="#1E1B4B" strokeWidth="1.5" />
  </svg>
);

const SmartEmblem: React.FC = () => (
  <svg viewBox="0 0 90 90" className="w-13 h-13 xl:w-16 xl:h-16 shrink-0">
    <path
      d="M24 80 L24 67 C16 61, 14 48, 16 35 C19 19, 32 11, 48 11 C64 11, 73 22, 74 37 L80 48 L73 52 L71 66 L54 66 L54 80 Z"
      fill="#FDBA74"
      stroke="#6366F1"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <circle cx="45" cy="37" r="14" fill="#FFFFFF" stroke="#FACC15" strokeWidth="2.5" />
    <path d="M41 44 L45 36 L49 44" fill="none" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="39" y="51" width="12" height="7" rx="2" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.8" />
  </svg>
);

const HappyEmblem: React.FC = () => (
  <svg viewBox="0 0 90 90" className="w-14 h-14 xl:w-18 xl:h-18 shrink-0">
    <path d="M20 82 C20 66, 32 62, 45 62 C58 62, 70 66, 70 82 Z" fill="#FDE047" stroke="#1E293B" strokeWidth="3" />
    <rect x="39" y="53" width="12" height="11" fill="#FDBA74" stroke="#1E293B" strokeWidth="2.5" />
    <circle cx="45" cy="38" r="19" fill="#FED7AA" stroke="#1E293B" strokeWidth="3" />
    <path
      d="M26 36 C25 20, 36 14, 49 15 C60 16, 66 24, 64 36 C60 28, 52 26, 42 27 C34 28, 29 31, 26 36 Z"
      fill="#78350F"
      stroke="#1E293B"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path d="M35 37 Q38 33 41 37 M49 37 Q52 33 55 37" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M38 46 Q45 53 52 46" fill="none" stroke="#1E293B" strokeWidth="2.8" strokeLinecap="round" />
    <polygon points="14,50 17,55 22,58 17,61 14,66 11,61 6,58 11,55" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
    <polygon points="76,50 79,55 84,58 79,61 76,66 73,61 68,58 73,55" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
  </svg>
);

const LessonRowButton: React.FC<{
  lesson: PapaLesson;
  status?: ApprovalStatus;
  fontClass: string;
  onTap: () => void;
}> = ({ lesson, status, fontClass, onTap }) => {
  const isApproved = status === 'approved';
  const isPending = status === 'pending';

  return (
    <button
      type="button"
      onClick={onTap}
      className={`btn-3d w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border-2 transition text-left ${
        isApproved
          ? 'bg-emerald-100/90 border-emerald-500 text-emerald-950 shadow-sm'
          : isPending
          ? 'bg-amber-100/90 border-amber-400 text-amber-950 shadow-sm'
          : 'bg-white/80 hover:bg-white border-transparent hover:border-slate-300 text-slate-900'
      }`}
    >
      <div className="flex items-center justify-end sm:justify-between w-full gap-2">
        <span className={`${fontClass} leading-tight flex-1 text-right pr-1`}>{lesson.title}</span>
        <LessonMiniIcon id={lesson.id} fallback={lesson.icon} />
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition ${
            isApproved
              ? 'bg-emerald-500 border-emerald-700 text-white'
              : isPending
              ? 'bg-amber-400 border-amber-600 text-slate-950'
              : 'bg-slate-100 border-slate-300 text-transparent'
          }`}
        >
          {isApproved ? (
            <Check className="w-4 h-4 stroke-[3.5]" />
          ) : isPending ? (
            <Clock className="w-4 h-4 stroke-[2.8]" />
          ) : (
            <Check className="w-4 h-4" />
          )}
        </div>
      </div>
    </button>
  );
};

export const PapasLessonsPyramid: React.FC<PapasLessonsPyramidProps> = ({
  lessons,
  progress,
  lessonsMin,
  lessonsApprovedTotal,
  lessonsPendingTotal,
  onTapLesson,
}) => {
  const active = lessons.filter(l => l.active).sort((a, b) => a.sortOrder - b.sortOrder);
  const successLessons = active.filter(l => l.category === 'Success');
  const smartLessons = active.filter(l => l.category === 'Smart');
  const happyLessons = active.filter(l => l.category === 'Happy');

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border-2 border-amber-100 h-full flex flex-col justify-between relative overflow-hidden">
      {/* Top Requirement Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
          <ShieldCheck className="w-3.5 h-3.5" /> Must-Do ({lessonsMin} for Visit)
        </span>
        <div className="flex items-center gap-2">
          {lessonsPendingTotal > 0 && (
            <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              ⏳ +{lessonsPendingTotal} waiting
            </span>
          )}
          <span
            className={`text-xs sm:text-sm font-black px-3 py-1 rounded-full border ${
              lessonsApprovedTotal >= lessonsMin
                ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                : 'bg-slate-100 text-slate-800 border-slate-300'
            }`}
          >
            {lessonsApprovedTotal} / {lessonsMin} Confirmed
          </span>
        </div>
      </div>

      {/* Pyramid Stage — Optimized for Large Screen TV & Tablet */}
      <div className="relative pt-3 pb-5 px-1 sm:px-3 flex-1 flex flex-col items-center justify-center">
        <svg
          viewBox="0 0 600 540"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none select-none"
        >
          <polygon
            points="300,6 592,532 8,532"
            fill="#FDE2C8"
            stroke="#334155"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <polygon
            points="300,18 580,524 20,524"
            fill="none"
            stroke="#D9A077"
            strokeWidth="2"
          />
        </svg>

        {/* Top Navy/Teal Ribbon Banner */}
        <div className="relative z-10 flex items-center justify-center w-full max-w-md mb-4">
          <div
            className="hidden sm:block h-10 w-12 -mr-3 mt-2 bg-[#0E5673] border-2 border-[#082F40]"
            style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 32% 50%)' }}
          />
          <div className="bg-[#126180] border-2 border-[#082F40] rounded-xl px-7 py-2.5 shadow-lg text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-wide drop-shadow">
              Papa’s Lessons
            </h2>
          </div>
          <div
            className="hidden sm:block h-10 w-12 -ml-3 mt-2 bg-[#0E5673] border-2 border-[#082F40]"
            style={{ clipPath: 'polygon(0 0, 100% 0, 68% 50%, 100% 100%, 0 100%)' }}
          />
        </div>

        {/* TIER 1: SUCCESS */}
        <div className="relative z-10 w-[94%] sm:w-[82%] bg-[#F3F4F6] border-2 border-[#163547] rounded-xl p-3 sm:p-3.5 shadow-md mb-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-1.5">
              {successLessons.map(lesson => (
                <LessonRowButton
                  key={lesson.id}
                  lesson={lesson}
                  status={progress.lessonStatus?.[lesson.id]?.status}
                  fontClass="font-display font-bold text-sm sm:text-base xl:text-lg"
                  onTap={() => onTapLesson(lesson.id)}
                />
              ))}
            </div>
            <div className="shrink-0 flex items-center justify-center sm:justify-end gap-1.5 border-t sm:border-t-0 pt-2 sm:pt-0 sm:pl-2 border-slate-200">
              <span
                className="text-xl sm:text-2xl xl:text-3xl font-black text-slate-950 tracking-tight"
                style={{ fontFamily: "'Merriweather', serif" }}
              >
                Success
              </span>
              <SuccessEmblem />
            </div>
          </div>
        </div>

        {/* TIER 2: SMART */}
        <div className="relative z-10 w-[97%] sm:w-[91%] bg-[#F3F4F6] border-2 border-[#163547] rounded-xl p-3 sm:p-3.5 shadow-md mb-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-1.5">
              {smartLessons.map(lesson => (
                <LessonRowButton
                  key={lesson.id}
                  lesson={lesson}
                  status={progress.lessonStatus?.[lesson.id]?.status}
                  fontClass="font-black text-sm sm:text-base xl:text-lg [font-family:'Merriweather',serif]"
                  onTap={() => onTapLesson(lesson.id)}
                />
              ))}
            </div>
            <div className="shrink-0 flex items-center justify-center sm:justify-end gap-2 border-t sm:border-t-0 pt-2 sm:pt-0 sm:pl-2 border-slate-200">
              <span
                className="text-2xl sm:text-3xl xl:text-4xl font-black text-slate-950 tracking-tight"
                style={{ fontFamily: "'Merriweather', serif" }}
              >
                Smart
              </span>
              <SmartEmblem />
            </div>
          </div>
        </div>

        {/* TIER 3: HAPPY */}
        <div className="relative z-10 w-full bg-[#F3F4F6] border-2 border-[#163547] rounded-xl p-3 sm:p-4 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-1.5">
              {happyLessons.map(lesson => (
                <LessonRowButton
                  key={lesson.id}
                  lesson={lesson}
                  status={progress.lessonStatus?.[lesson.id]?.status}
                  fontClass="font-bold text-2xl sm:text-3xl [font-family:'Caveat',cursive]"
                  onTap={() => onTapLesson(lesson.id)}
                />
              ))}
            </div>
            <div className="shrink-0 flex items-center justify-center sm:justify-end gap-2.5 border-t sm:border-t-0 pt-2 sm:pt-0 sm:pl-2 border-slate-200">
              <span
                className="text-3xl sm:text-4xl xl:text-5xl font-bold text-slate-950"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                Happy
              </span>
              <HappyEmblem />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
