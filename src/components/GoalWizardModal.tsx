import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, Check, Flag, Plus, Sparkles, Trash2, X } from 'lucide-react';

interface GoalWizardModalProps {
  childName: string;
  today: string;
  onSaveGoal: (title: string, targetDate: string, stepTitles: string[]) => void;
  onClose: () => void;
}

function addDaysToIso(yyyyMmDd: string, days: number): string {
  const d = new Date(yyyyMmDd + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatReadableDate(yyyyMmDd: string): string {
  if (!yyyyMmDd) return '';
  const d = new Date(yyyyMmDd + 'T12:00:00Z');
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

export const GoalWizardModal: React.FC<GoalWizardModalProps> = ({
  childName,
  today,
  onSaveGoal,
  onClose,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [goalTitle, setGoalTitle] = useState('');
  const [targetDate, setTargetDate] = useState(() => addDaysToIso(today, 14));
  const [stepDraft, setStepDraft] = useState('');
  const [steps, setSteps] = useState<string[]>([]);

  const canGoNext = goalTitle.trim().length > 0 && targetDate.length > 0;
  const effectiveSteps = stepDraft.trim() ? [...steps, stepDraft.trim()] : steps;
  const canSave = canGoNext && effectiveSteps.length > 0;

  const handleAddStep = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = stepDraft.trim();
    if (!cleaned) return;
    setSteps(prev => [...prev, cleaned]);
    setStepDraft('');
  };

  const handleRemoveStep = (idx: number) => {
    setSteps(prev => prev.filter((_, i) => i !== idx));
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canGoNext) setStep(2);
  };

  const handleSave = () => {
    if (!canSave) return;
    onSaveGoal(goalTitle.trim(), targetDate, effectiveSteps);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create a New Goal Wizard"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl border-2 border-indigo-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-900 via-violet-900 to-indigo-950 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-slate-950 flex items-center justify-center text-2xl shadow border-2 border-amber-200 shrink-0">
              🚩
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Step {step} of 2</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight">
                {step === 1 ? `Set a New Goal, ${childName}!` : 'Add Steps to Reach Your Goal'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Goal Wizard"
            className="p-2 rounded-xl bg-indigo-800/80 hover:bg-indigo-700 text-indigo-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="h-2 bg-indigo-100 w-full">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400 transition-all duration-300"
            style={{ width: step === 1 ? '50%' : '100%' }}
          />
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {step === 1 ? (
            <form id="goal-wizard-step1" onSubmit={handleStep1Submit} className="space-y-5">
              <div>
                <label
                  htmlFor="goal-title-input"
                  className="block font-display text-base sm:text-lg font-bold text-indigo-950 mb-1.5"
                >
                  1. What is the name of your goal?
                </label>
                <input
                  id="goal-title-input"
                  type="text"
                  autoFocus
                  value={goalTitle}
                  onChange={e => setGoalTitle(e.target.value)}
                  placeholder="e.g., Learn a new song on piano, Build a Lego city..."
                  className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-indigo-200 focus:border-indigo-500 focus:bg-white focus:outline-none text-base font-bold text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-date-input"
                  className="block font-display text-base sm:text-lg font-bold text-indigo-950 mb-1.5"
                >
                  2. When do you want to achieve it by?
                </label>
                <div className="relative">
                  <Calendar className="w-5 h-5 text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="goal-date-input"
                    type="date"
                    min={today}
                    value={targetDate}
                    onChange={e => setTargetDate(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border-2 border-indigo-200 focus:border-indigo-500 focus:bg-white focus:outline-none text-base font-bold text-slate-900"
                  />
                </div>

                <div className="flex flex-wrap gap-2 mt-2.5">
                  {[
                    { label: 'In 1 Week', days: 7 },
                    { label: 'In 2 Weeks', days: 14 },
                    { label: 'In 1 Month', days: 30 },
                    { label: 'In 3 Months', days: 90 },
                  ].map(preset => {
                    const presetDate = addDaysToIso(today, preset.days);
                    const isPicked = targetDate === presetDate;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setTargetDate(presetDate)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition ${
                          isPicked
                            ? 'bg-indigo-600 border-indigo-700 text-white shadow'
                            : 'bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Goal Summary Pill */}
              <div className="rounded-2xl bg-indigo-50 border-2 border-indigo-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Flag className="w-4 h-4 text-orange-500 shrink-0" />
                  <span className="font-display font-bold text-base text-indigo-950 truncate">
                    {goalTitle.trim()}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-white text-indigo-700 border border-indigo-200">
                  <Calendar className="w-3.5 h-3.5" />
                  By {formatReadableDate(targetDate)}
                </span>
              </div>

              <div>
                <label
                  htmlFor="goal-step-input"
                  className="block font-display text-base sm:text-lg font-bold text-indigo-950 mb-1.5"
                >
                  What individual things need to be done to achieve this goal?
                </label>
                <form onSubmit={handleAddStep} className="flex gap-2">
                  <input
                    id="goal-step-input"
                    type="text"
                    autoFocus
                    value={stepDraft}
                    onChange={e => setStepDraft(e.target.value)}
                    placeholder="Add a step (e.g., Practice 10 minutes)..."
                    className="flex-1 px-4 py-3 rounded-2xl bg-slate-50 border-2 border-indigo-200 focus:border-indigo-500 focus:bg-white focus:outline-none text-sm sm:text-base font-bold text-slate-900 placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={!stepDraft.trim()}
                    className="btn-3d px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-extrabold text-sm inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-4 h-4 stroke-[3]" />
                    <span>Add</span>
                  </button>
                </form>
              </div>

              {/* Steps List */}
              {steps.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-5 text-center text-sm font-bold text-slate-500">
                  Add at least one action step above to build your plan!
                </div>
              ) : (
                <ul className="space-y-2">
                  {steps.map((s, idx) => (
                    <li
                      key={`${idx}_${s}`}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-emerald-50/70 border-2 border-emerald-200"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-sm sm:text-base font-extrabold text-slate-800 break-words">
                          {s}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveStep(idx)}
                        aria-label={`Remove step ${s}`}
                        className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-100 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          {step === 1 ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-2xl text-sm font-extrabold text-slate-600 hover:bg-slate-200/70"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="goal-wizard-step1"
                disabled={!canGoNext}
                className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-display font-bold text-base shadow-md"
              >
                <span>Next: Add Steps</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn-3d inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border-2 border-slate-200 hover:bg-slate-100 text-slate-700 font-extrabold text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="button"
                disabled={!canSave}
                onClick={handleSave}
                className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-40 text-white font-display font-bold text-base shadow-lg"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>Save Goal!</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
