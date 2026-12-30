import React, { useState } from 'react';
import { ArrowDownWideNarrow, Check, Clock, Layers, Minus, Plus } from 'lucide-react';
import { GigCategoryDef, GigItem, StayProgress } from '../types';
import { formatMoney } from '../utils/schedule';

interface GigsBoardSectionProps {
  categories: GigCategoryDef[];
  gigs: GigItem[];
  progress: StayProgress;
  approvedDollars: number;
  pendingDollars: number;
  payoutUnlocked: boolean;
  papaUnlocked: boolean;
  onAddGigSelection: (gigId: string) => void;
  onRemoveGigSelection: (gigId: string) => void;
  onAddCustomGig: (title: string, category: string, value: number) => void;
  onRemoveCustomGig: (id: string) => void;
}

const CAT_THEME: Record<
  GigCategoryDef['color'],
  { header: string; border: string; pill: string; bg: string }
> = {
  emerald: {
    header: 'from-emerald-600 to-teal-600',
    border: 'border-emerald-200',
    pill: 'bg-emerald-100 text-emerald-900',
    bg: 'bg-emerald-50/40',
  },
  indigo: {
    header: 'from-indigo-600 to-blue-600',
    border: 'border-indigo-200',
    pill: 'bg-indigo-100 text-indigo-900',
    bg: 'bg-indigo-50/40',
  },
  amber: {
    header: 'from-amber-500 to-orange-500',
    border: 'border-amber-200',
    pill: 'bg-amber-100 text-amber-900',
    bg: 'bg-amber-50/40',
  },
  rose: {
    header: 'from-rose-500 to-pink-600',
    border: 'border-rose-200',
    pill: 'bg-rose-100 text-rose-900',
    bg: 'bg-rose-50/40',
  },
  sky: {
    header: 'from-sky-500 to-cyan-600',
    border: 'border-sky-200',
    pill: 'bg-sky-100 text-sky-900',
    bg: 'bg-sky-50/40',
  },
  violet: {
    header: 'from-violet-600 to-purple-600',
    border: 'border-violet-200',
    pill: 'bg-violet-100 text-violet-900',
    bg: 'bg-violet-50/40',
  },
};

export const GigsBoardSection: React.FC<GigsBoardSectionProps> = ({
  categories,
  gigs,
  progress,
  approvedDollars,
  pendingDollars,
  payoutUnlocked,
  papaUnlocked,
  onAddGigSelection,
  onRemoveGigSelection,
  onAddCustomGig,
  onRemoveCustomGig,
}) => {
  const [sortMode, setSortMode] = useState<'category' | 'value'>('category');
  const [customTitle, setCustomTitle] = useState('');
  const [customValue, setCustomValue] = useState(1);
  const [customCategory, setCustomCategory] = useState(categories[0]?.name || 'Chore Gigs');

  const activeGigs = gigs.filter(g => g.active);
  const totalGigDollars = Math.round((approvedDollars + pendingDollars) * 100) / 100;
  const isGigTotalPending = !payoutUnlocked || pendingDollars > 0;

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    onAddCustomGig(customTitle.trim(), customCategory || 'Chore Gigs', Math.max(0.25, Number(customValue) || 1));
    setCustomTitle('');
    setCustomValue(1);
  };

  const renderGigCard = (gig: GigItem, showCategoryTag = false) => {
    const entry = progress.gigCounts?.[gig.id] ?? { approved: 0, pending: 0 };
    const approved = entry.approved || 0;
    const pending = entry.pending || 0;
    const total = approved + pending;
    const canRemove = pending > 0 || (papaUnlocked && approved > 0);

    return (
      <div
        key={gig.id}
        className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 transition ${
          approved > 0
            ? 'bg-emerald-50/85 border-emerald-300 shadow-sm'
            : pending > 0
            ? 'bg-amber-50/90 border-amber-300 shadow-sm'
            : 'bg-white border-slate-200/90 hover:border-indigo-300 shadow-sm'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-slate-100/80 flex items-center justify-center text-2xl sm:text-3xl shrink-0 select-none">
            {gig.icon}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug">
                {gig.title}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-black bg-emerald-600 text-white shadow-sm">
                {formatMoney(gig.value)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] font-black">
              {showCategoryTag && (
                <span className="text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  {gig.category}
                </span>
              )}
              {approved > 0 && (
                <span className="inline-flex items-center gap-0.5 text-emerald-700">
                  <Check className="w-3.5 h-3.5 stroke-[3]" /> {approved} confirmed ({formatMoney(approved * gig.value)})
                </span>
              )}
              {pending > 0 && (
                <span className="inline-flex items-center gap-0.5 text-amber-700">
                  <Clock className="w-3.5 h-3.5" /> {pending} waiting
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Counter & Tap + */}
        <div className="flex items-center gap-1.5 shrink-0">
          {canRemove && (
            <button
              type="button"
              onClick={() => onRemoveGigSelection(gig.id)}
              aria-label={`Undo ${gig.title}`}
              className="btn-3d w-9 h-9 rounded-xl bg-white border-2 border-slate-200 hover:border-rose-300 text-slate-600 flex items-center justify-center"
            >
              <Minus className="w-4 h-4" />
            </button>
          )}
          <div
            className={`min-w-[38px] h-10 px-2 rounded-xl flex items-center justify-center font-display font-bold text-lg border-2 ${
              approved > 0 && pending === 0
                ? 'bg-emerald-500 border-emerald-600 text-white'
                : pending > 0
                ? 'bg-amber-300 border-amber-400 text-slate-950'
                : 'bg-slate-50 border-slate-200 text-slate-400'
            }`}
          >
            {total}
          </div>
          <button
            type="button"
            onClick={() => onAddGigSelection(gig.id)}
            aria-label={`Complete gig ${gig.title}`}
            className="btn-3d h-10 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold flex items-center justify-center shadow"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <section className="bg-white rounded-3xl p-4 sm:p-6 shadow-xl border-2 border-emerald-100">
      {/* Header + View Organizer Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-2xl">💵</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-indigo-950">
              Paid Gigs
            </h2>
            <span
              className={`text-sm sm:text-base font-black px-3.5 py-1 rounded-full border-2 ${
                !isGigTotalPending
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                  : 'bg-amber-100 text-amber-900 border-amber-300'
              }`}
            >
              {formatMoney(totalGigDollars)} {!isGigTotalPending ? 'Earned' : 'Pending'}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-500 mt-1">
            Pick any Gig to earn money! Tap <span className="font-black text-indigo-700">+</span> when you finish one, then Papa confirms it with his PIN.
          </p>
        </div>

        {/* Simple 1-tap Organizer Toggle: By Category vs Highest $ First */}
        <div className="inline-flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => setSortMode('category')}
            className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
              sortMode === 'category'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-600 hover:text-indigo-950'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>By Category</span>
          </button>
          <button
            type="button"
            onClick={() => setSortMode('value')}
            className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
              sortMode === 'value'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-600 hover:text-indigo-950'
            }`}
          >
            <ArrowDownWideNarrow className="w-4 h-4" />
            <span>Highest $ First</span>
          </button>
        </div>
      </div>

      {/* MODE 1: GROUPED BY DYNAMIC CATEGORY SHELVES (ALL VISIBLE!) */}
      {sortMode === 'category' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {categories.map(cat => {
            const catGigs = activeGigs
              .filter(g => g.category.trim().toLowerCase() === cat.name.trim().toLowerCase())
              .sort((a, b) => b.value - a.value || a.sortOrder - b.sortOrder);

            if (catGigs.length === 0) return null;
            const theme = CAT_THEME[cat.color] || CAT_THEME.emerald;

            return (
              <div
                key={cat.id}
                className={`rounded-3xl border-2 ${theme.border} ${theme.bg} overflow-hidden flex flex-col`}
              >
                <div className={`bg-gradient-to-r ${theme.header} text-white px-4 py-3 flex items-center justify-between`}>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{cat.icon}</span>
                    <h3 className="font-display text-lg sm:text-xl font-bold">{cat.name}</h3>
                  </div>
                  <span className="text-xs font-black bg-white/20 px-2.5 py-0.5 rounded-full">
                    {catGigs.length} {catGigs.length === 1 ? 'Gig' : 'Gigs'}
                  </span>
                </div>

                <div className="p-3 space-y-2.5 flex-1">
                  {catGigs.map(gig => renderGigCard(gig, false))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* MODE 2: ALL GIGS SORTED HIGHEST $ VALUE FIRST */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {[...activeGigs]
            .sort((a, b) => b.value - a.value || a.sortOrder - b.sortOrder)
            .map(gig => renderGigCard(gig, true))}
        </div>
      )}

      {/* Custom One-Off Gigs Earned This Visit */}
      {(progress.customGigs ?? []).length > 0 && (
        <div className="mt-5 pt-4 border-t border-slate-200 space-y-2">
          <div className="text-xs font-black uppercase tracking-wider text-slate-500">
            Special Gigs This Visit
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {(progress.customGigs ?? []).map(item => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border-2 ${
                  item.status === 'approved'
                    ? 'bg-emerald-50 border-emerald-300'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">💵</span>
                  <div>
                    <div className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                      <span>{item.title}</span>
                      <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                        {formatMoney(item.value)}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-black ${
                        item.status === 'approved' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.category} • {item.status === 'approved' ? '✅ Confirmed by Papa' : '⏳ Waiting for Papa'}
                    </span>
                  </div>
                </div>
                {(item.status === 'pending' || papaUnlocked) && (
                  <button
                    type="button"
                    onClick={() => onRemoveCustomGig(item.id)}
                    className="text-xs font-extrabold text-rose-600 hover:underline px-2"
                  >
                    Undo
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Special One-Off Gig Row */}
      <form onSubmit={handleCustomSubmit} className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap gap-2">
        <input
          type="text"
          value={customTitle}
          onChange={e => setCustomTitle(e.target.value)}
          placeholder="Did a special Gig not listed above?"
          className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm font-bold focus:outline-none focus:border-indigo-500"
        />
        <select
          value={customCategory}
          onChange={e => setCustomCategory(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold"
          aria-label="Special gig category"
        >
          {categories.map(c => (
            <option key={c.id} value={c.name}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
        <div className="flex items-center bg-slate-50 border-2 border-slate-200 rounded-xl px-2.5">
          <span className="font-black text-emerald-700 text-sm">$</span>
          <input
            type="number"
            min={0.25}
            step={0.25}
            value={customValue}
            onChange={e => setCustomValue(Number(e.target.value))}
            className="w-14 py-2 bg-transparent text-sm font-black text-center focus:outline-none"
            aria-label="Gig dollar value"
          />
        </div>
        <button
          type="submit"
          className="btn-3d px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow"
        >
          + Add Gig
        </button>
      </form>
    </section>
  );
};
