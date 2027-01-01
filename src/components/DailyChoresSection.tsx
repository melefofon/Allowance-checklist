import React, { useEffect, useRef, useState } from 'react';
import { Check, Lock, Play, ShieldCheck } from 'lucide-react';
import { ChoreItem, PapaStay, StayProgress } from '../types';
import { formatDayHeader, isChoreRequiredOnDate, StayStats } from '../utils/schedule';

interface DailyChoresSectionProps {
  chores: ChoreItem[];
  stay: PapaStay;
  progress: StayProgress;
  stats: StayStats;
  today: string;
  papaUnlocked: boolean;
  onTapChore: (choreId: string, date: string) => void;
  onReplayFinale: (date: string) => void;
}

function renderTitleWithHighlight(title: string, highlight?: string) {
  if (!highlight) return title;
  const idx = title.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx === -1) return title;
  const before = title.slice(0, idx);
  const match = title.slice(idx, idx + highlight.length);
  const after = title.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span className="underline decoration-4 decoration-amber-400 font-black text-indigo-950">{match}</span>
      {after}
    </>
  );
}

export const DailyChoresSection: React.FC<DailyChoresSectionProps> = ({
  chores,
  stay,
  progress,
  stats,
  today,
  // papaUnlocked, // Commented out Papa approval process for now
  onTapChore,
  onReplayFinale,
}) => {
  const activeChores = chores.filter(c => c.active).sort((a, b) => a.sortOrder - b.sortOrder);
  const defaultDay = stats.dates.includes(today) ? today : stats.dates[0];
  const [selectedDay, setSelectedDay] = useState<string>(defaultDay);
  const datesKey = stats.dates.join(',');
  const prevStayIdRef = useRef(stay.stayId);

  useEffect(() => {
    const stayChanged = prevStayIdRef.current !== stay.stayId;
    prevStayIdRef.current = stay.stayId;
    setSelectedDay(prev => {
      if (!stayChanged && stats.dates.includes(prev)) {
        return prev;
      }
      return stats.dates.includes(today) ? today : stats.dates[0];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stay.stayId, datesKey]);

  const isFutureDay = selectedDay > today;

  const todaysChores = activeChores.filter(chore =>
    isChoreRequiredOnDate(chore, selectedDay, stay, progress, stats.dates)
  );

  const selectedDayStats = stats.dayCompletionMap[selectedDay];
  const { weekday: selectedWeekday, shortDate: selectedShortDate } = formatDayHeader(selectedDay);

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border-2 border-indigo-100 h-full flex flex-col">
      {/* Section Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl">📋</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-indigo-950">
              Daily Checklist
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
              <ShieldCheck className="w-3.5 h-3.5" /> Must-Do
            </span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-500 mt-1">
            {selectedWeekday}, {selectedShortDate} • Complete every visit chore to unlock Gig earnings!
          </p>
        </div>

        {selectedDayStats?.allSelected && (
          <button
            type="button"
            onClick={() => onReplayFinale(selectedDay)}
            className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 text-white font-display font-bold text-sm shadow-lg"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Super Animation!</span>
          </button>
        )}
      </div>

      {/* Day Selector Pills — responsive wrapping grid so every visit day is visible without horizontal clipping */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        {stats.dates.map(date => {
          const { weekday, shortDate } = formatDayHeader(date);
          const dayInfo = stats.dayCompletionMap[date];
          const isSelected = date === selectedDay;
          const isToday = date === today;
          const isFuture = date > today;
          return (
            <button
              key={date}
              type="button"
              onClick={() => setSelectedDay(date)}
              className={`btn-3d px-3 py-2 rounded-2xl border-2 text-left transition ${
                isSelected
                  ? isFuture
                    ? 'bg-slate-700 border-slate-800 text-white shadow-lg'
                    : 'bg-indigo-600 border-indigo-700 text-white shadow-lg'
                  : isFuture
                  ? 'bg-slate-50/70 border-slate-200/80 text-slate-400 hover:border-slate-300'
                  : dayInfo?.allApproved
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : dayInfo?.allSelected
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-display font-bold text-sm sm:text-base">{weekday}</span>
                {isFuture ? (
                  <Lock className={`w-3.5 h-3.5 ${isSelected ? 'text-slate-300' : 'text-slate-400'}`} />
                ) : dayInfo?.allApproved ? (
                  <span title="Done!">✅</span>
                ) : null}
              </div>
              <div
                className={`text-[11px] font-bold truncate ${
                  isSelected ? (isFuture ? 'text-slate-200' : 'text-indigo-100') : isFuture ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {shortDate} {isToday ? '• Today' : ''}
              </div>
              <div
                className={`text-[11px] font-extrabold mt-0.5 ${
                  isSelected
                    ? isFuture
                      ? 'text-slate-200'
                      : 'text-amber-200'
                    : isFuture
                    ? 'text-slate-400'
                    : dayInfo?.allApproved
                    ? 'text-emerald-700'
                    : 'text-indigo-600'
                }`}
              >
                {isFuture ? `${dayInfo?.required ?? 0} upcoming` : `${dayInfo?.selected ?? 0}/${dayInfo?.required ?? 0} done`}
              </div>
            </button>
          );
        })}
      </div>

      {isFutureDay && (
        <div className="mb-3 px-3.5 py-2.5 rounded-2xl bg-slate-100 border-2 border-slate-200 flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-600">
          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            Upcoming day — chores for {selectedWeekday}, {selectedShortDate} unlock when that day arrives!
          </span>
        </div>
      )}

      {/* Active Daily Chore Cards ONLY */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3 flex-1 content-start">
        {todaysChores.map(chore => {
          const key = `${chore.id}__${selectedDay}`;
          const status = progress.choreStatus?.[key];
          // Papa approval commented out for now — any checked chore is immediately done
          const isApproved = status === 'approved' || status === 'pending';
          const isPending = false;
          const isLockedFuture = isFutureDay;

          return (
            <div
              key={chore.id}
              onClick={() => {
                if (!isLockedFuture) onTapChore(chore.id, selectedDay);
              }}
              role="button"
              tabIndex={isLockedFuture ? -1 : 0}
              aria-disabled={isLockedFuture}
              onKeyDown={e => {
                if (isLockedFuture) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTapChore(chore.id, selectedDay);
                }
              }}
              className={`relative flex items-center justify-between gap-3.5 p-4 rounded-2xl border-2 select-none transition ${
                isLockedFuture
                  ? 'bg-slate-50/60 border-slate-200/80 opacity-65 cursor-not-allowed'
                  : isApproved
                  ? 'btn-3d cursor-pointer bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-400 shadow-sm'
                  : isPending
                  ? 'btn-3d cursor-pointer bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-400 shadow-sm'
                  : 'btn-3d cursor-pointer bg-slate-50/70 border-indigo-100 hover:border-indigo-300 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center text-3xl shrink-0 border-2 ${
                    isLockedFuture
                      ? 'bg-slate-100 border-slate-200 grayscale-[35%]'
                      : isApproved
                      ? 'bg-emerald-100 border-emerald-300'
                      : isPending
                      ? 'bg-amber-100 border-amber-300'
                      : 'bg-white border-indigo-100'
                  }`}
                >
                  {chore.icon}
                </div>
                <div className="min-w-0">
                  <div
                    className={`text-base sm:text-lg font-extrabold leading-snug ${
                      isLockedFuture
                        ? 'text-slate-500'
                        : isApproved
                        ? 'text-emerald-950'
                        : isPending
                        ? 'text-amber-950'
                        : 'text-slate-800'
                    }`}
                  >
                    {renderTitleWithHighlight(chore.title, chore.highlightWord)}
                  </div>
                  {isLockedFuture && (
                    <div className="inline-flex items-center gap-1 text-xs font-black text-slate-400 mt-0.5">
                      <Lock className="w-3 h-3" /> Unlocks on {selectedWeekday}, {selectedShortDate}
                    </div>
                  )}
                  {!isLockedFuture && isApproved && (
                    <div className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" /> Done!
                    </div>
                  )}
                  {/* Commented out pending/waiting for Papa status for now:
                  {!isLockedFuture && isPending && (
                    <div className="inline-flex items-center gap-1 text-xs font-black text-amber-700 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {papaUnlocked ? 'Tap to confirm now!' : 'Done! Waiting for Papa'}
                    </div>
                  )}
                  */}
                </div>
              </div>

              <div
                className={`w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 border-b-4 transition ${
                  isLockedFuture
                    ? 'bg-slate-100 border-slate-200 text-slate-400'
                    : isApproved
                    ? 'bg-emerald-500 border-emerald-700 text-white scale-105'
                    : isPending
                    ? 'bg-amber-400 border-amber-600 text-slate-950 scale-105'
                    : 'bg-white border-slate-300 text-slate-300 hover:bg-indigo-50 hover:text-indigo-400'
                }`}
              >
                {isLockedFuture ? (
                  <Lock className="w-6 h-6" />
                ) : (
                  <Check className="w-7 h-7 stroke-[3.5]" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
