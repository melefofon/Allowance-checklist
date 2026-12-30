import React from 'react';
import {
  ArrowLeft,
  Check,
  CheckCheck,
  CheckCircle2,
  Lock,
  RefreshCw,
  RotateCcw,
  Settings,
  Unlock,
} from 'lucide-react';
import { AppConfig, PapaStay } from '../types';
import { formatMoney, formatStayDateRange, PendingApprovalItem, StayStats } from '../utils/schedule';

interface PapaPhoneApprovalViewProps {
  config: AppConfig;
  stays: PapaStay[];
  currentStay: PapaStay;
  stats: StayStats;
  pendingItems: PendingApprovalItem[];
  papaUnlocked: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error' | 'local';
  onSelectStay: (stayId: string) => void;
  onApproveItem: (item: PendingApprovalItem) => void;
  onRejectItem: (item: PendingApprovalItem) => void;
  onApproveAll: () => void;
  onPayOutVisit: () => void;
  onTogglePapaLock: () => void;
  onOpenSettings: () => void;
  onSyncNow: () => void;
  onExitPhoneView: () => void;
}

export const PapaPhoneApprovalView: React.FC<PapaPhoneApprovalViewProps> = ({
  config,
  stays,
  currentStay,
  stats,
  pendingItems,
  papaUnlocked,
  syncStatus,
  onSelectStay,
  onApproveItem,
  onRejectItem,
  onApproveAll,
  onPayOutVisit,
  onTogglePapaLock,
  onOpenSettings,
  onSyncNow,
  onExitPhoneView,
}) => {
  const sortedStays = [...stays].sort((a, b) => a.startDate.localeCompare(b.startDate));

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-36">
      <div className="max-w-lg mx-auto px-4 pt-4 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExitPhoneView}
            className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-extrabold border border-slate-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{config.childName}’s Board</span>
          </button>

          <div className="flex items-center gap-2">
            {config.appsScriptUrl && (
              <button
                type="button"
                onClick={onSyncNow}
                className="btn-3d p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200"
                aria-label="Sync with Google Sheet"
              >
                <RefreshCw className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
              </button>
            )}

            <button
              type="button"
              onClick={onTogglePapaLock}
              className={`btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold border ${
                papaUnlocked
                  ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                  : 'bg-amber-400 text-slate-950 border-amber-200'
              }`}
            >
              {papaUnlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{papaUnlocked ? 'PIN Unlocked' : 'Unlock PIN'}</span>
            </button>

            {papaUnlocked && (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Open Papa Control Center"
                className="btn-3d p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200"
              >
                <Settings className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-900 to-violet-900 rounded-3xl p-4 border border-indigo-700/70 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl font-bold">Papa Approval Inbox</h1>
              <p className="text-xs font-bold text-indigo-200">
                Confirm checklists, lessons &amp; paid gigs {config.childName} selected
              </p>
            </div>
            <div
              className={`px-3 py-1.5 rounded-full text-xs font-black ${
                pendingItems.length > 0
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
              }`}
            >
              {pendingItems.length} Waiting
            </div>
          </div>

          <select
            value={currentStay.stayId}
            onChange={e => onSelectStay(e.target.value)}
            aria-label="Select visit"
            className="mt-3 w-full px-3.5 py-2.5 rounded-2xl bg-indigo-950/90 border border-indigo-600/70 text-white font-display font-bold text-sm focus:outline-none"
          >
            {sortedStays.map(s => (
              <option key={s.stayId} value={s.stayId} className="bg-slate-900">
                {formatStayDateRange(s)}
              </option>
            ))}
          </select>
        </div>

        {pendingItems.length === 0 ? (
          <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-8 text-center space-y-2">
            <div className="text-5xl">🎉</div>
            <h2 className="font-display text-xl font-bold text-white">All Caught Up!</h2>
            <p className="text-sm font-bold text-slate-400">
              No unconfirmed selections waiting right now for this visit.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingItems.map(item => (
              <div
                key={item.id}
                className="bg-slate-900 border-2 border-amber-400/40 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-md"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-2xl shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm sm:text-base text-white leading-snug flex flex-wrap items-center gap-1.5">
                      <span>{item.title}</span>
                      {item.dollarValue !== undefined && (
                        <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                          {formatMoney(item.dollarValue)}
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-amber-300 mt-0.5">{item.subtitle}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRejectItem(item)}
                    title="Send back / uncheck"
                    aria-label={`Send back ${item.title}`}
                    className="btn-3d w-10 h-10 rounded-xl bg-slate-800 hover:bg-rose-950 border border-slate-700 hover:border-rose-500 text-rose-300 flex items-center justify-center"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onApproveItem(item)}
                    aria-label={`Confirm ${item.title}`}
                    className="btn-3d h-10 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-1 shadow"
                  >
                    {!papaUnlocked && <Lock className="w-3 h-3" />}
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>Confirm</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Visit Progress & Earnings Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-200">
              Visit Summary ({stats.dates.length} days)
            </h3>
            {stats.payoutUnlocked ? (
              <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Payout Unlocked!
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-black text-amber-300">
                <Lock className="w-3.5 h-3.5" /> Gatekeepers Locked
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-800/80 rounded-2xl p-2.5">
              <div className="text-[11px] font-extrabold text-slate-400">Checklist</div>
              <div className="font-display text-lg font-bold text-white">
                {stats.approvedChoresCount}/{stats.requiredChoresTotal}
              </div>
            </div>
            <div className="bg-slate-800/80 rounded-2xl p-2.5">
              <div className="text-[11px] font-extrabold text-slate-400">Lessons</div>
              <div className="font-display text-lg font-bold text-white">
                {stats.lessonsApprovedTotal}/{stats.lessonsMin}
              </div>
            </div>
            <div
              className={`rounded-2xl p-2.5 border ${
                stats.payoutUnlocked && stats.pendingDollars === 0
                  ? 'bg-emerald-950/70 border-emerald-700/50'
                  : 'bg-amber-950/50 border-amber-600/50'
              }`}
            >
              <div
                className={`text-[11px] font-extrabold ${
                  stats.payoutUnlocked && stats.pendingDollars === 0 ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {stats.payoutUnlocked && stats.pendingDollars === 0 ? 'Gigs Earned' : 'Gigs Pending'}
              </div>
              <div
                className={`font-display text-2xl font-bold leading-tight ${
                  stats.payoutUnlocked && stats.pendingDollars === 0 ? 'text-emerald-200' : 'text-amber-200'
                }`}
              >
                {formatMoney(stats.potentialDollars)}
              </div>
            </div>
          </div>

          {stats.payoutUnlocked && stats.approvedDollars > 0 && !currentStay.paidOut && (
            <button
              type="button"
              onClick={onPayOutVisit}
              className="btn-3d w-full py-3 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 font-display font-bold text-base shadow-lg"
            >
              💵 Mark {formatMoney(stats.approvedDollars)} Paid Out
            </button>
          )}
          {currentStay.paidOut && (
            <div className="text-center text-sm font-black text-emerald-400 py-1">
              ✅ {formatMoney(currentStay.paidAmount ?? stats.approvedDollars)} Paid Out!
            </div>
          )}
        </div>
      </div>

      {pendingItems.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-slate-950/90 backdrop-blur-md border-t border-slate-800 p-4">
          <div className="max-w-lg mx-auto">
            <button
              type="button"
              onClick={onApproveAll}
              className="btn-3d w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-display font-bold text-lg flex items-center justify-center gap-2 shadow-xl"
            >
              {!papaUnlocked && <Lock className="w-5 h-5" />}
              <CheckCheck className="w-6 h-6" />
              <span>{`Confirm All ${pendingItems.length} ${pendingItems.length === 1 ? 'Item' : 'Items'}`}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
