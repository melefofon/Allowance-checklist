import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Flag,
  Plus,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { GoalItem } from '../types';

interface GoalsPageProps {
  childName: string;
  goals: GoalItem[];
  today: string;
  papaUnlocked: boolean;
  onOpenNewGoal: () => void;
  onToggleGoalStep: (goalId: string, stepId: string) => void;
  onAddGoalStep: (goalId: string, stepTitle: string) => void;
  onDeleteGoal: (goalId: string) => void;
  onBackToBoard: () => void;
}

function formatTargetDate(yyyyMmDd: string): string {
  if (!yyyyMmDd) return '';
  const d = new Date(yyyyMmDd + 'T12:00:00Z');
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

function getDaysRemaining(targetDate: string, today: string): number {
  const t = new Date(targetDate + 'T12:00:00Z').getTime();
  const cur = new Date(today + 'T12:00:00Z').getTime();
  return Math.round((t - cur) / (1000 * 60 * 60 * 24));
}

export const GoalsPage: React.FC<GoalsPageProps> = ({
  childName,
  goals,
  today,
  papaUnlocked,
  onOpenNewGoal,
  onToggleGoalStep,
  onAddGoalStep,
  onDeleteGoal,
  onBackToBoard,
}) => {
  const [stepDraftByGoal, setStepDraftByGoal] = useState<Record<string, string>>({});

  const completedGoals = goals.filter(g => g.steps.length > 0 && g.steps.every(s => s.done));
  const activeGoals = goals.filter(g => !(g.steps.length > 0 && g.steps.every(s => s.done)));

  const sortedGoals = [...activeGoals, ...completedGoals];

  const handleAddInlineStep = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const text = (stepDraftByGoal[goalId] || '').trim();
    if (!text) return;
    onAddGoalStep(goalId, text);
    setStepDraftByGoal(prev => ({ ...prev, [goalId]: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-violet-900 to-sky-900 text-white p-6 sm:p-8 shadow-2xl border-2 border-indigo-400/40">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow">
              <Target className="w-3.5 h-3.5" /> Papa’s Lesson: Have Goals
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              🚩 {childName}’s Goals
            </h2>
            <p className="text-sm sm:text-base font-bold text-indigo-100 leading-relaxed">
              Pick something awesome to work toward, break it into steps, and check them off as you go!
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/15 border border-white/20 text-xs font-extrabold text-white">
                <Flag className="w-3.5 h-3.5 text-amber-300" />
                {activeGoals.length} Active {activeGoals.length === 1 ? 'Goal' : 'Goals'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/25 border border-emerald-400/40 text-xs font-extrabold text-emerald-200">
                <Trophy className="w-3.5 h-3.5 text-emerald-300" />
                {completedGoals.length} Achieved
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenNewGoal}
              className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 font-display font-bold text-base shadow-lg hover:from-amber-200 hover:to-yellow-300"
            >
              <Plus className="w-5 h-5 stroke-[3]" />
              <span>New Goal</span>
            </button>
            <button
              type="button"
              onClick={onBackToBoard}
              className="btn-3d inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/95 text-indigo-950 font-display font-bold text-base shadow-lg hover:bg-indigo-50"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Board</span>
            </button>
          </div>
        </div>
      </section>

      {/* Goals List or Empty State */}
      {sortedGoals.length === 0 ? (
        <section className="bg-white rounded-3xl p-8 sm:p-12 shadow-xl border-2 border-indigo-100 text-center space-y-4">
          <div className="text-6xl select-none">🚩</div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-indigo-950">
            No Goals Yet!
          </h3>
          <p className="text-sm sm:text-base font-bold text-slate-500 max-w-md mx-auto">
            Create your first goal right here—or tap <strong>“Have goals”</strong> on Papa’s Lessons Pyramid to launch the Goal Wizard!
          </p>
          <button
            type="button"
            onClick={onOpenNewGoal}
            className="btn-3d inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-display font-bold text-lg shadow-lg"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
            <span>Create My First Goal</span>
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {sortedGoals.map(goal => {
            const totalSteps = goal.steps.length;
            const doneSteps = goal.steps.filter(s => s.done).length;
            const isAchieved = totalSteps > 0 && doneSteps === totalSteps;
            const pct = totalSteps === 0 ? 0 : Math.round((doneSteps / totalSteps) * 100);
            const daysLeft = getDaysRemaining(goal.targetDate, today);

            return (
              <article
                key={goal.id}
                className={`rounded-3xl p-5 sm:p-6 shadow-xl border-2 flex flex-col justify-between gap-4 transition ${
                  isAchieved
                    ? 'bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-emerald-400'
                    : 'bg-white border-indigo-100'
                }`}
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        {isAchieved ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-xs font-black uppercase">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Goal Achieved! 🎉
                          </span>
                        ) : daysLeft < 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200 text-xs font-black">
                            <Calendar className="w-3.5 h-3.5" /> Target passed ({formatTargetDate(goal.targetDate)})
                          </span>
                        ) : daysLeft === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black">
                            <Calendar className="w-3.5 h-3.5" /> Target is Today!
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-black">
                            <Calendar className="w-3.5 h-3.5" /> By {formatTargetDate(goal.targetDate)} • {daysLeft}d left
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-2xl font-bold text-indigo-950 leading-snug break-words">
                        {goal.title}
                      </h3>
                    </div>

                    {papaUnlocked && (
                      <button
                        type="button"
                        onClick={() => onDeleteGoal(goal.id)}
                        title="Delete goal (Papa Mode)"
                        aria-label={`Delete goal ${goal.title}`}
                        className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-200 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
                      <span className={isAchieved ? 'text-emerald-700' : 'text-indigo-700'}>
                        {doneSteps} / {totalSteps} steps done
                      </span>
                      <span className={isAchieved ? 'text-emerald-700' : 'text-slate-500'}>
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                      <div
                        className={`h-full transition-all duration-500 ${
                          isAchieved
                            ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                            : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Individual Steps Checklist */}
                  <div className="space-y-2">
                    {goal.steps.map(st => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onToggleGoalStep(goal.id, st.id)}
                        className={`btn-3d w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl border-2 text-left transition ${
                          st.done
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-slate-50/80 border-slate-200 hover:border-indigo-300 text-slate-800'
                        }`}
                      >
                        <span
                          className={`text-sm sm:text-base font-extrabold leading-snug ${
                            st.done ? 'line-through text-emerald-800/80' : ''
                          }`}
                        >
                          {st.title}
                        </span>
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border-b-2 transition ${
                            st.done
                              ? 'bg-emerald-500 border-emerald-700 text-white'
                              : 'bg-white border-slate-300 text-slate-300'
                          }`}
                        >
                          <Check className="w-5 h-5 stroke-[3.5]" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Inline Add Another Step */}
                <form onSubmit={e => handleAddInlineStep(e, goal.id)} className="flex gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    value={stepDraftByGoal[goal.id] || ''}
                    onChange={e =>
                      setStepDraftByGoal(prev => ({ ...prev, [goal.id]: e.target.value }))
                    }
                    placeholder="Add another step..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-indigo-400 focus:bg-white focus:outline-none text-xs sm:text-sm font-bold text-slate-800"
                  />
                  <button
                    type="submit"
                    disabled={!(stepDraftByGoal[goal.id] || '').trim()}
                    className="btn-3d px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-extrabold inline-flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add</span>
                  </button>
                </form>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
