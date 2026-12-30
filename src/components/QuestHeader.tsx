import React from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  Home,
  Lock,
  RefreshCw,
  Settings,
  ShieldCheck,
  Smartphone,
  Target,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AppConfig, PapaStay } from '../types';
import { formatMoney, formatStayDateRange, StayStats } from '../utils/schedule';

interface QuestHeaderProps {
  config: AppConfig;
  stays: PapaStay[];
  currentStay: PapaStay;
  today: string;
  stats: StayStats;
  lifetimeBanked: number;
  activeGoalsCount: number;
  activePage: 'board' | 'goals' | 'badges';
  papaUnlocked: boolean;
  muted: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error' | 'local';
  onChangePage: (page: 'board' | 'goals' | 'badges') => void;
  onSelectStay: (stayId: string) => void;
  onJumpToActiveOrNext: () => void;
  onToggleMute: () => void;
  onTogglePapaLock: () => void;
  onOpenSettings: () => void;
  onOpenPhoneApproval: () => void;
  onSyncNow: () => void;
  onPayOutVisit: () => void;
}

export const QuestHeader: React.FC<QuestHeaderProps> = ({
  config,
  stays,
  currentStay,
  today,
  stats,
  lifetimeBanked,
  activeGoalsCount,
  activePage,
  papaUnlocked,
  muted,
  syncStatus,
  onChangePage,
  onSelectStay,
  onJumpToActiveOrNext,
  onToggleMute,
  onTogglePapaLock,
  onOpenSettings,
  onOpenPhoneApproval,
  onSyncNow,
  onPayOutVisit,
}) => {
  const sortedStays = [...stays].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const currentIdx = sortedStays.findIndex(s => s.stayId === currentStay.stayId);
  const isCurrentActive = today >= currentStay.startDate && today <= currentStay.endDate;
  const isUpcoming = currentStay.startDate > today;

  const daysUntilStart = isUpcoming
    ? Math.round(
        (new Date(currentStay.startDate + 'T12:00:00Z').getTime() -
          new Date(today + 'T12:00:00Z').getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  // Dynamic Moustachio message tailored to Gatekeeper + Gigs model
  let buddyMessage = `Hi ${config.childName}! Finish your Daily Checklist & Papa’s Lessons to unlock all your Gig earnings!`;

  if (currentStay.paidOut) {
    buddyMessage = `Woohoo! You collected ${formatMoney(currentStay.paidAmount ?? stats.approvedDollars)} for this visit! Purr-fect job!`;
  } else if (stats.payoutUnlocked && stats.approvedDollars > 0) {
    buddyMessage = `MEOW-ZA!! Checklist & Lessons are 100% done! You unlocked ${formatMoney(stats.approvedDollars)} in Gig earnings!`;
  } else if (stats.payoutUnlocked && stats.pendingDollars > 0) {
    buddyMessage = `Awesome! Both Gatekeepers are done—you have ${formatMoney(stats.pendingDollars)} in Gigs waiting for Papa to confirm!`;
  } else if (stats.payoutUnlocked && stats.potentialDollars === 0) {
    buddyMessage = `Awesome! Both Gatekeepers are unlocked—now pick some Gigs below to start earning money!`;
  } else if (stats.potentialDollars > 0) {
    const missing: string[] = [];
    if (!stats.choresGatePassed) {
      const rem = stats.requiredChoresTotal - stats.approvedChoresCount;
      missing.push(`${rem} checklist item${rem === 1 ? '' : 's'}`);
    }
    if (!stats.lessonsGatePassed) {
      const rem = stats.lessonsMin - stats.lessonsApprovedTotal;
      missing.push(`${rem} Papa’s lesson${rem === 1 ? '' : 's'}`);
    }
    buddyMessage = `You have ${formatMoney(stats.potentialDollars)} pending in Gigs! Finish ${missing.join(' & ')} to unlock your payout!`;
  } else if (isUpcoming) {
    buddyMessage = `Next Papa visit starts in ${daysUntilStart} day${daysUntilStart === 1 ? '' : 's'} (${currentStay.label})!`;
  }

  const displayVisitDollars = currentStay.paidOut
    ? (currentStay.paidAmount ?? stats.approvedDollars)
    : stats.potentialDollars;
  const isVisitEarningsPending =
    !currentStay.paidOut && (!stats.payoutUnlocked || stats.pendingDollars > 0);

  return (
    <header className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 text-white rounded-3xl p-4 sm:p-5 lg:p-6 shadow-2xl border border-indigo-700/60">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-800/80">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 overflow-hidden shadow-lg border-2 border-amber-200 shrink-0">
            <img
              src="./leon-avatar.jpg"
              alt={`${config.childName}’s avatar`}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              {config.childName}’s Allowance Quest
            </h1>
            <div className="text-xs font-extrabold text-amber-200 mt-0.5">
              🏦 {formatMoney(lifetimeBanked)} Lifetime Banked • {stats.dates.length}-Day Visit
            </div>
          </div>
        </div>

        {/* Page Switcher + Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Board / Goals / Badges Navigation */}
          <div className="inline-flex bg-indigo-950/90 p-1 rounded-2xl border border-indigo-700/80">
            <button
              type="button"
              onClick={() => onChangePage('board')}
              className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                activePage === 'board'
                  ? 'bg-white text-indigo-950 shadow'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              <Home className="w-4 h-4" />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => onChangePage('goals')}
              className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                activePage === 'goals'
                  ? 'bg-gradient-to-r from-emerald-300 to-teal-300 text-slate-950 shadow'
                  : 'text-emerald-200 hover:text-white'
              }`}
            >
              <Target className="w-4 h-4" />
              <span>Goals</span>
              {activeGoalsCount > 0 && (
                <span
                  className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                    activePage === 'goals'
                      ? 'bg-slate-950/15 text-slate-950'
                      : 'bg-emerald-500/30 text-emerald-100'
                  }`}
                >
                  {activeGoalsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => onChangePage('badges')}
              className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                activePage === 'badges'
                  ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 shadow'
                  : 'text-amber-200 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Badges</span>
              <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded-full bg-fuchsia-500 text-white">
                Soon
              </span>
            </button>
          </div>

          {/* Pending Approvals Button */}
          <button
            onClick={onOpenPhoneApproval}
            className={`btn-3d flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border shadow-md transition ${
              stats.pendingApprovalsCount > 0
                ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                : 'bg-indigo-800/70 text-indigo-100 border-indigo-600/60 hover:bg-indigo-700'
            }`}
            title="Open simplified Papa phone approval screen"
          >
            <Smartphone className="w-4 h-4" />
            <span>
              {stats.pendingApprovalsCount > 0
                ? `Approve (${stats.pendingApprovalsCount})`
                : 'Papa Approve'}
            </span>
          </button>

          {/* Cloud Sync */}
          <button
            onClick={config.appsScriptUrl ? onSyncNow : onOpenSettings}
            title={config.appsScriptUrl ? 'Sync with Google Sheets' : 'Connect Google Sheet'}
            className={`btn-3d flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-extrabold border transition ${
              syncStatus === 'synced'
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : syncStatus === 'syncing'
                ? 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                : syncStatus === 'error'
                ? 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                : 'bg-indigo-800/60 border-indigo-600/50 text-indigo-200'
            }`}
          >
            {syncStatus === 'syncing' ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : config.appsScriptUrl ? (
              <Cloud className="w-4 h-4" />
            ) : (
              <CloudOff className="w-4 h-4" />
            )}
          </button>

          {/* Mute */}
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            className="btn-3d p-2 rounded-xl bg-indigo-800/70 hover:bg-indigo-700/80 border border-indigo-600/50 text-indigo-100"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
          </button>

          {/* Papa PIN / Manage */}
          <button
            onClick={onTogglePapaLock}
            className={`btn-3d flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border shadow-md ${
              papaUnlocked
                ? 'bg-emerald-400 text-slate-950 border-emerald-200 hover:bg-emerald-300'
                : 'bg-indigo-800/80 text-indigo-100 border-indigo-600/60 hover:bg-indigo-700'
            }`}
          >
            {papaUnlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>{papaUnlocked ? 'Papa ON' : 'Papa PIN'}</span>
          </button>

          {papaUnlocked && (
            <button
              onClick={onOpenSettings}
              aria-label="Manage Chores, Gigs & Google Sheet Settings"
              className="btn-3d flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-white text-indigo-950 border border-indigo-200 shadow-md hover:bg-indigo-50"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Manage</span>
            </button>
          )}
        </div>
      </div>

      {/* Stay Switcher + Moustachio */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-indigo-800/80">
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              disabled={currentIdx <= 0}
              onClick={() => currentIdx > 0 && onSelectStay(sortedStays[currentIdx - 1].stayId)}
              className="btn-3d p-2 rounded-xl bg-indigo-800/80 hover:bg-indigo-700 disabled:opacity-35 border border-indigo-600/50 shrink-0"
              aria-label="Previous Papa visit"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="relative flex items-center gap-2 bg-indigo-950/80 border border-indigo-600/60 rounded-2xl px-3 py-2 min-w-0 flex-1 sm:flex-initial">
              <Calendar className="w-4 h-4 text-amber-300 shrink-0" />
              <select
                value={currentStay.stayId}
                onChange={e => onSelectStay(e.target.value)}
                aria-label="Select Papa calendar visit"
                className="bg-transparent text-white font-display font-bold text-xs sm:text-base focus:outline-none cursor-pointer pr-1 min-w-0 w-full truncate"
              >
                {sortedStays.map(s => (
                  <option key={s.stayId} value={s.stayId} className="bg-slate-900 text-white">
                    {formatStayDateRange(s)} {s.paidOut ? '✅ Paid' : ''}
                  </option>
                ))}
              </select>
            </div>

            <button
              disabled={currentIdx < 0 || currentIdx >= sortedStays.length - 1}
              onClick={() =>
                currentIdx < sortedStays.length - 1 && onSelectStay(sortedStays[currentIdx + 1].stayId)
              }
              className="btn-3d p-2 rounded-xl bg-indigo-800/80 hover:bg-indigo-700 disabled:opacity-35 border border-indigo-600/50 shrink-0"
              aria-label="Next Papa visit"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {isCurrentActive ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-400/20 text-emerald-200 border border-emerald-400/40">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Active Visit!
            </span>
          ) : isUpcoming ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-400/20 text-amber-200 border border-amber-300/40">
              Starts in {daysUntilStart}d
            </span>
          ) : (
            <button
              onClick={onJumpToActiveOrNext}
              className="text-xs font-extrabold px-3 py-1.5 rounded-xl bg-indigo-800/80 hover:bg-indigo-700 text-amber-200 border border-indigo-600/50"
            >
              Jump to Upcoming Visit →
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 bg-indigo-950/60 border border-indigo-700/60 rounded-2xl px-3.5 py-2 max-w-xl">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-rose-300/70 shadow-md shrink-0 animate-float">
            <img
              src="./moustachio-avatar.jpg"
              alt={`${config.petName} avatar`}
              className="w-full h-full object-cover"
            />
          </div>
          <p className="text-xs sm:text-sm font-bold text-indigo-100 leading-snug">{buddyMessage}</p>
        </div>
      </div>

      {/* GATEKEEPERS + VISIT $ EARNED BAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-4 items-stretch">
        {/* Gatekeeper 1: Non-Negotiable Daily Checklist */}
        <div
          className={`lg:col-span-4 rounded-2xl p-3.5 border-2 flex flex-col justify-between transition ${
            stats.choresGatePassed
              ? 'bg-emerald-500/20 border-emerald-400'
              : 'bg-indigo-950/60 border-indigo-700/70'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-indigo-200">
              <ShieldCheck className="w-4 h-4 text-amber-300" /> Must-Do Checklist
            </span>
            {stats.choresGatePassed ? (
              <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-300">
                <CheckCircle2 className="w-4 h-4" /> Complete!
              </span>
            ) : stats.pendingChoresCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-300">
                <Clock className="w-3.5 h-3.5" /> +{stats.pendingChoresCount} waiting
              </span>
            ) : (
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/25 text-rose-200 border border-rose-400/30">
                Required
              </span>
            )}
          </div>
          <div className="font-display text-2xl font-bold mt-1">
            {stats.approvedChoresCount} / {stats.requiredChoresTotal}{' '}
            <span className="text-xs font-body font-bold text-indigo-200">visit chores</span>
          </div>
          <div className="relative w-full h-2.5 bg-indigo-950 rounded-full overflow-hidden mt-2">
            <div
              className="absolute inset-y-0 left-0 bg-amber-400/65 transition-all duration-500"
              style={{ width: `${stats.choresSelectedPercent}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-emerald-400 transition-all duration-500"
              style={{ width: `${stats.choresApprovedPercent}%` }}
            />
          </div>
        </div>

        {/* Gatekeeper 2: Non-Negotiable Papa's Lessons */}
        <div
          className={`lg:col-span-4 rounded-2xl p-3.5 border-2 flex flex-col justify-between transition ${
            stats.lessonsGatePassed
              ? 'bg-emerald-500/20 border-emerald-400'
              : 'bg-indigo-950/60 border-indigo-700/70'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-indigo-200">
              <ShieldCheck className="w-4 h-4 text-amber-300" /> Must-Do Papa’s Lessons
            </span>
            {stats.lessonsGatePassed ? (
              <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-300">
                <CheckCircle2 className="w-4 h-4" /> Complete!
              </span>
            ) : stats.lessonsPendingTotal > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-300">
                <Clock className="w-3.5 h-3.5" /> +{stats.lessonsPendingTotal} waiting
              </span>
            ) : (
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/25 text-rose-200 border border-rose-400/30">
                Required
              </span>
            )}
          </div>
          <div className="font-display text-2xl font-bold mt-1">
            {stats.lessonsApprovedTotal} / {stats.lessonsMin}{' '}
            <span className="text-xs font-body font-bold text-indigo-200">lessons for visit</span>
          </div>
          <div className="relative w-full h-2.5 bg-indigo-950 rounded-full overflow-hidden mt-2">
            <div
              className="absolute inset-y-0 left-0 bg-amber-400/65 transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((stats.lessonsSelectedTotal / Math.max(1, stats.lessonsMin)) * 100))}%`,
              }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-emerald-400 transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.round((stats.lessonsApprovedTotal / Math.max(1, stats.lessonsMin)) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* VISIT $ TOTAL VAULT */}
        <div
          className={`lg:col-span-4 rounded-2xl p-4 border-2 flex items-center justify-between gap-3 transition ${
            currentStay.paidOut
              ? 'bg-emerald-500/25 border-emerald-300 shadow-lg'
              : stats.payoutUnlocked && stats.approvedDollars > 0
              ? 'bg-gradient-to-r from-emerald-600/40 to-amber-500/30 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.3)]'
              : displayVisitDollars > 0
              ? 'bg-gradient-to-r from-indigo-950/90 via-indigo-900/80 to-amber-500/20 border-amber-400/70 shadow-[0_0_20px_rgba(251,191,36,0.18)]'
              : 'bg-indigo-950/80 border-indigo-700/80'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
              {currentStay.paidOut ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-200">Visit Paid Out!</span>
                </>
              ) : stats.payoutUnlocked && !isVisitEarningsPending ? (
                <>
                  <Unlock className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-200">Payout Unlocked!</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-amber-300" />
                  <span>This Visit Earnings</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2.5 mt-1 flex-wrap">
              <span
                className={`font-display text-5xl sm:text-6xl font-black leading-none tracking-tight ${
                  currentStay.paidOut || (stats.payoutUnlocked && !isVisitEarningsPending)
                    ? 'text-emerald-200'
                    : displayVisitDollars > 0
                    ? 'text-amber-200 drop-shadow-[0_2px_10px_rgba(251,191,36,0.35)]'
                    : 'text-white'
                }`}
              >
                {formatMoney(displayVisitDollars)}
              </span>
              {isVisitEarningsPending && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wide bg-amber-400/20 text-amber-200 border border-amber-300/60">
                  <Clock className="w-3.5 h-3.5" />
                  Pending
                </span>
              )}
            </div>

            {!currentStay.paidOut && stats.approvedDollars > 0 && stats.pendingDollars > 0 && (
              <div className="text-[11px] font-extrabold text-amber-200/90 mt-1 leading-tight">
                {formatMoney(stats.approvedDollars)} confirmed • {formatMoney(stats.pendingDollars)} waiting for Papa
              </div>
            )}

            {!stats.payoutUnlocked && !currentStay.paidOut && (
              <div className="text-[11px] font-bold text-indigo-200 mt-1 leading-tight">
                Finish Checklist &amp; Lessons to unlock payout!
              </div>
            )}

            {stats.payoutUnlocked && stats.approvedDollars > 0 && !currentStay.paidOut && (
              <button
                onClick={onPayOutVisit}
                className="btn-3d mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 shadow-md"
              >
                💵 Mark {formatMoney(stats.approvedDollars)} Paid
              </button>
            )}

            {currentStay.paidOut && papaUnlocked && (
              <button
                onClick={onPayOutVisit}
                className="mt-1 text-[11px] font-bold text-indigo-200 underline hover:text-white block"
              >
                Undo payout
              </button>
            )}
          </div>

          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 border-2 ${
              currentStay.paidOut || (stats.payoutUnlocked && !isVisitEarningsPending)
                ? 'bg-emerald-400/20 border-emerald-300'
                : displayVisitDollars > 0
                ? 'bg-amber-400/20 border-amber-300/70'
                : 'bg-indigo-900/70 border-indigo-600'
            }`}
          >
            {currentStay.paidOut ? '🎉' : stats.payoutUnlocked && !isVisitEarningsPending ? '💵' : displayVisitDollars > 0 ? '⏳' : '🔒'}
          </div>
        </div>
      </div>
    </header>
  );
};
