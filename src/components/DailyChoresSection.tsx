import React, { useEffect, useState } from 'react';
import { Check, Clock, Play, ShieldCheck } from 'lucide-react';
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
  papaUnlocked,
  onTapChore,
  onReplayFinale,
}) => {
  const activeChores = chores.filter(c => c.active).sort((a, b) => a.sortOrder - b.sortOrder);
  const defaultDay = stats.dates.includes(today) ? today : stats.dates[0];
  const [selectedDay, setSelectedDay] = useState<string>(defaultDay);

  useEffect(() => {
    setSelectedDay(stats.dates.includes(today) ? today : stats.dates[0]);
  }, [stay.stayId, today, stats.dates]);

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

      {/* Day Selector Pills */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
        {stats.dates.map(date => {
          const { weekday, shortDate } = formatDayHeader(date);
          const dayInfo = stats.dayCompletionMap[date];
          const isSelected = date === selectedDay;
          const isToday = date === today;
          return (
            <button
              key={date}
              onClick={() => setSelectedDay(date)}
              className={`btn-3d shrink-0 px-3.5 py-2 rounded-2xl border-2 text-left transition min-w-[92px] ${
                isSelected
                  ? 'bg-indigo-600 border-indigo-700 text-white shadow-lg'
                  : dayInfo?.allApproved
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : dayInfo?.allSelected
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-display font-bold text-sm sm:text-base">{weekday}</span>
                {dayInfo?.allApproved ? (
                  <span title="Confirmed by Papa">✅</span>
                ) : dayInfo?.allSelected ? (
                  <span title="Waiting for Papa">⏳</span>
                ) : null}
              </div>
              <div className={`text-[11px] font-bold ${isSelected ? 'text-indigo-100' : 'text-slate-500'}`}>
                {shortDate} {isToday ? '• Today' : ''}
              </div>
              <div
                className={`text-[11px] font-extrabold mt-0.5 ${
                  isSelected
                    ? 'text-amber-200'
                    : dayInfo?.allApproved
                    ? 'text-emerald-700'
                    : 'text-indigo-600'
                }`}
              >
                {dayInfo?.selected ?? 0}/{dayInfo?.required ?? 0} done
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Daily Chore Cards ONLY */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3 flex-1 content-start">
        {todaysChores.map(chore => {
          const key = `${chore.id}__${selectedDay}`;
          const status = progress.choreStatus?.[key];
          const isPending = status === 'pending';
          const isApproved = status === 'approved';

          return (
            <div
              key={chore.id}
              onClick={() => onTapChore(chore.id, selectedDay)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onTapChore(chore.id, selectedDay);
                }
              }}
              className={`btn-3d relative flex items-center justify-between gap-3.5 p-4 rounded-2xl border-2 cursor-pointer select-none transition ${
                isApproved
                  ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-400 shadow-sm'
                  : isPending
                  ? 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-400 shadow-sm'
                  : 'bg-slate-50/70 border-indigo-100 hover:border-indigo-300 shadow-sm'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center text-3xl shrink-0 border-2 ${
                    isApproved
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
                      isApproved
                        ? 'text-emerald-950'
                        : isPending
                        ? 'text-amber-950'
                        : 'text-slate-800'
                    }`}
                  >
                    {renderTitleWithHighlight(chore.title, chore.highlightWord)}
                  </div>
                  {isApproved && (
                    <div className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" /> Confirmed by Papa!
                    </div>
                  )}
                  {isPending && (
                    <div className="inline-flex items-center gap-1 text-xs font-black text-amber-700 mt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      {papaUnlocked ? 'Tap to confirm now!' : 'Done! Waiting for Papa'}
                    </div>
                  )}
                </div>
              </div>

              <div
                className={`w-13 h-13 rounded-2xl flex items-center justify-center shrink-0 border-b-4 transition ${
                  isApproved
                    ? 'bg-emerald-500 border-emerald-700 text-white scale-105'
                    : isPending
                    ? 'bg-amber-400 border-amber-600 text-slate-950 scale-105'
                    : 'bg-white border-slate-300 text-slate-300 hover:bg-indigo-50 hover:text-indigo-400'
                }`}
              >
                <Check className="w-7 h-7 stroke-[3.5]" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
