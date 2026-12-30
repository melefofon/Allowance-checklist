import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { DEFAULT_STATE } from './data/defaultData';
import { AppState, StayProgress } from './types';
import {
  computeLifetimeBanked,
  computeStayStats,
  EMPTY_STAY_PROGRESS,
  findDefaultStay,
  formatDayHeader,
  getLocalToday,
  isChoreRequiredOnDate,
  listPendingApprovalsForStay,
  PendingApprovalItem,
  resolveGigCategories,
} from './utils/schedule';
import {
  playBonusSound,
  playCheckSound,
  playUncheckSound,
  playVictoryFanfare,
} from './utils/sounds';
import { pullStateFromGoogleSheet, pushStateToGoogleSheet } from './utils/googleSheetsSync';
import { QuestHeader } from './components/QuestHeader';
import { DailyChoresSection } from './components/DailyChoresSection';
import { PapasLessonsPyramid } from './components/PapasLessonsPyramid';
import { GigsBoardSection } from './components/GigsBoardSection';
import { GoalsPage } from './components/GoalsPage';
import { GoalWizardModal } from './components/GoalWizardModal';
import { BadgesTeaserPage } from './components/BadgesTeaserPage';
import { PapaPinModal } from './components/PapaPinModal';
import { PapaManagerModal } from './components/PapaManagerModal';
import { DailyFinaleModal, pickNextFinaleScene } from './components/DailyFinaleModal';
import { PapaPhoneApprovalView } from './components/PapaPhoneApprovalView';

const STORAGE_KEY = 'leons_allowance_quest_v3_gigs';

function loadInitialState(): AppState {
  let state = DEFAULT_STATE;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<AppState>;
      state = {
        ...DEFAULT_STATE,
        ...parsed,
        config: {
          ...DEFAULT_STATE.config,
          ...(parsed.config || {}),
          appsScriptUrl: parsed.config?.appsScriptUrl || DEFAULT_STATE.config.appsScriptUrl,
          syncToken: parsed.config?.syncToken || DEFAULT_STATE.config.syncToken,
        },
        gigCategories: parsed.gigCategories?.length ? parsed.gigCategories : DEFAULT_STATE.gigCategories,
        gigs: parsed.gigs?.length ? parsed.gigs : DEFAULT_STATE.gigs,
        goals: parsed.goals ?? [],
        seenAnimations: parsed.seenAnimations ?? [],
      };
    }
  } catch {
    // ignore corrupt storage
  }

  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const syncUrl = params.get('syncUrl');
    const token = params.get('token');
    if (syncUrl) {
      state = {
        ...state,
        config: {
          ...state.config,
          appsScriptUrl: syncUrl,
          syncToken: token || state.config.syncToken,
        },
      };
    }
  }
  return state;
}

function isInitialPhoneView(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'papa' || window.location.hash === '#papa';
}

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [phoneApprovalMode, setPhoneApprovalMode] = useState<boolean>(() => isInitialPhoneView());
  const [activePage, setActivePage] = useState<'board' | 'goals' | 'badges'>('board');
  const [goalWizardMode, setGoalWizardMode] = useState<null | 'from_lesson' | 'standalone'>(null);
  const [today, setToday] = useState<string>(() => getLocalToday(state.config.timezone));

  useEffect(() => {
    setToday(getLocalToday(state.config.timezone));
    const timer = window.setInterval(() => {
      const nextToday = getLocalToday(state.config.timezone);
      setToday(prev => (prev === nextToday ? prev : nextToday));
    }, 60000);
    return () => window.clearInterval(timer);
  }, [state.config.timezone]);

  const [selectedStayId, setSelectedStayId] = useState<string>(() => {
    const def = findDefaultStay(state.stays, getLocalToday(state.config.timezone));
    return def ? def.stayId : state.stays[0]?.stayId || '';
  });

  const [muted, setMuted] = useState<boolean>(() => localStorage.getItem('leon_muted') === '1');
  const [papaUnlocked, setPapaUnlocked] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [activeFinale, setActiveFinale] = useState<{ date: string; sceneId: string } | null>(null);
  const [pinPrompt, setPinPrompt] = useState<{ reason: string; onConfirm: () => void } | null>(null);

  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error' | 'local'>(
    state.config.appsScriptUrl ? 'idle' : 'local'
  );
  const [syncMessage, setSyncMessage] = useState<string>('');
  const pushTimerRef = useRef<number | null>(null);
  const skipNextPushRef = useRef<boolean>(false);
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;
  const hasPulledFromSheetRef = useRef<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const scheduleCloudPush = useCallback((nextState: AppState) => {
    if (!nextState.config.appsScriptUrl) {
      setSyncStatus('local');
      return;
    }
    if (!hasPulledFromSheetRef.current) {
      // Never push local state over the Google Sheet before the initial pull succeeds
      return;
    }
    if (pushTimerRef.current) {
      window.clearTimeout(pushTimerRef.current);
    }
    setSyncStatus('syncing');
    pushTimerRef.current = window.setTimeout(async () => {
      try {
        await pushStateToGoogleSheet(nextState);
        setSyncStatus('synced');
        setSyncMessage('Saved to Google Sheet!');
      } catch (err) {
        setSyncStatus('error');
        setSyncMessage(err instanceof Error ? err.message : 'Sync error');
      }
    }, 900);
  }, []);

  const updateStateLocalOnly = useCallback((updater: (prev: AppState) => AppState) => {
    hasPulledFromSheetRef.current = false;
    if (pushTimerRef.current) {
      window.clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    setState(prev => ({ ...updater(prev), updatedAt: new Date().toISOString() }));
  }, []);

  const updateStateAndSync = useCallback(
    (updater: (prev: AppState) => AppState) => {
      setState(prev => {
        const next = { ...updater(prev), updatedAt: new Date().toISOString() };
        if (!skipNextPushRef.current) {
          scheduleCloudPush(next);
        }
        skipNextPushRef.current = false;
        return next;
      });
    },
    [scheduleCloudPush]
  );

  const handleSyncNow = useCallback(
    async (refreshCalendar = false) => {
      const latest = stateRef.current;
      if (!latest.config.appsScriptUrl) return;
      setSyncStatus('syncing');
      setSyncMessage(
        refreshCalendar ? 'Refreshing Leon calendar & sheet...' : 'Syncing with Google Sheet...'
      );
      try {
        const pulled = await pullStateFromGoogleSheet(latest, refreshCalendar);
        hasPulledFromSheetRef.current = true;
        setState(pulled);
        setSyncStatus('synced');
        setSyncMessage(
          refreshCalendar ? 'Synced Google Sheet & refreshed Papa dates!' : 'Synced with Google Sheet!'
        );
      } catch (err) {
        setSyncStatus('error');
        setSyncMessage(err instanceof Error ? err.message : 'Failed to sync');
      }
    },
    []
  );

  useEffect(() => {
    if (!state.config.appsScriptUrl) return;
    // Refresh calendar visit dates on initial load so calendar edits sync automatically
    handleSyncNow(true);

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && state.config.appsScriptUrl) {
        handleSyncNow(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible' && state.config.appsScriptUrl) {
        handleSyncNow(false);
      }
    }, 45000);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.config.appsScriptUrl]);

  useEffect(() => {
    if (!papaUnlocked) return;
    const timer = window.setTimeout(() => setPapaUnlocked(false), 10 * 60 * 1000);
    return () => window.clearTimeout(timer);
  }, [papaUnlocked, state.updatedAt]);

  const currentStay = useMemo(() => {
    return (
      state.stays.find(s => s.stayId === selectedStayId) ??
      findDefaultStay(state.stays, today) ??
      state.stays[0]
    );
  }, [state.stays, selectedStayId, today]);

  const currentProgress: StayProgress = useMemo(
    () => state.progressByStay[currentStay.stayId] ?? EMPTY_STAY_PROGRESS,
    [state.progressByStay, currentStay.stayId]
  );

  const stats = useMemo(() => computeStayStats(currentStay, state), [currentStay, state]);
  const lifetimeBanked = useMemo(() => computeLifetimeBanked(state), [state]);
  const gigCategories = useMemo(() => resolveGigCategories(state), [state]);
  const pendingItems = useMemo(
    () => listPendingApprovalsForStay(currentStay, state),
    [currentStay, state]
  );

  const requirePapa = (reason: string, action: () => void) => {
    if (papaUnlocked) {
      action();
    } else {
      setPinPrompt({
        reason,
        onConfirm: () => {
          setPapaUnlocked(true);
          setPinPrompt(null);
          action();
        },
      });
    }
  };

  const fireCelebrationConfetti = (big = false) => {
    confetti({
      particleCount: big ? 130 : 55,
      spread: big ? 95 : 65,
      origin: { y: 0.65 },
    });
  };

  const mutateStayProgress = (
    stayId: string,
    fn: (prev: StayProgress, fullPrev: AppState) => { progress: StayProgress; seenAnimations?: string[] }
  ) => {
    updateStateAndSync(prev => {
      const existing = prev.progressByStay[stayId] ?? EMPTY_STAY_PROGRESS;
      const result = fn(existing, prev);
      const nextState: AppState = {
        ...prev,
        seenAnimations: result.seenAnimations ?? prev.seenAnimations,
        progressByStay: {
          ...prev.progressByStay,
          [stayId]: result.progress,
        },
      };

      const prevStats = computeStayStats(currentStay, prev);
      const nextStats = computeStayStats(currentStay, nextState);
      if (!prevStats.payoutUnlocked && nextStats.payoutUnlocked) {
        playVictoryFanfare(muted);
        fireCelebrationConfetti(true);
      }
      return nextState;
    });
  };

  const handleTapChore = (choreId: string, date: string) => {
    if (date > today) return;
    const key = `${choreId}__${date}`;
    const curStatus = currentProgress.choreStatus?.[key];
    if (!papaUnlocked && curStatus === 'approved') return;

    const willSelect = !curStatus || (papaUnlocked && curStatus === 'pending');
    if (willSelect) {
      playCheckSound(muted);
      confetti({ particleCount: 22, spread: 45, origin: { y: 0.72 } });
    } else {
      playUncheckSound(muted);
    }

    const wasAllSelectedOnDate = Boolean(stats.dayCompletionMap[date]?.allSelected);

    mutateStayProgress(currentStay.stayId, (prev, fullPrev) => {
      const nextChoreStatus = { ...(prev.choreStatus || {}) };
      if (!curStatus) {
        nextChoreStatus[key] = papaUnlocked ? 'approved' : 'pending';
      } else if (curStatus === 'pending') {
        if (papaUnlocked) nextChoreStatus[key] = 'approved';
        else delete nextChoreStatus[key];
      } else if (curStatus === 'approved' && papaUnlocked) {
        delete nextChoreStatus[key];
      }

      const nextProg: StayProgress = { ...prev, choreStatus: nextChoreStatus };
      const tempState: AppState = {
        ...fullPrev,
        progressByStay: { ...fullPrev.progressByStay, [currentStay.stayId]: nextProg },
      };
      const nextStats = computeStayStats(currentStay, tempState);
      const nowAllSelected = Boolean(nextStats.dayCompletionMap[date]?.allSelected);

      if (!wasAllSelectedOnDate && nowAllSelected) {
        const existingDayAnim = prev.celebratedDays?.[date];
        const chosenAnim = existingDayAnim || pickNextFinaleScene(fullPrev.seenAnimations || []);
        const nextSeen = existingDayAnim
          ? fullPrev.seenAnimations
          : [...(fullPrev.seenAnimations || []).filter(id => id !== chosenAnim), chosenAnim];

        setTimeout(() => setActiveFinale({ date, sceneId: chosenAnim }), 180);
        return {
          progress: {
            ...nextProg,
            celebratedDays: { ...(prev.celebratedDays || {}), [date]: chosenAnim },
          },
          seenAnimations: nextSeen,
        };
      }

      return { progress: nextProg };
    });
  };

  const handleAddGigSelection = (gigId: string) => {
    playBonusSound(muted);
    confetti({ particleCount: 25, spread: 50, origin: { y: 0.7 } });
    mutateStayProgress(currentStay.stayId, prev => {
      const cur = prev.gigCounts?.[gigId] ?? { approved: 0, pending: 0 };
      const nextEntry = papaUnlocked
        ? { approved: (cur.approved || 0) + 1, pending: cur.pending || 0 }
        : { approved: cur.approved || 0, pending: (cur.pending || 0) + 1 };
      return {
        progress: {
          ...prev,
          gigCounts: { ...(prev.gigCounts || {}), [gigId]: nextEntry },
        },
      };
    });
  };

  const handleRemoveGigSelection = (gigId: string) => {
    playUncheckSound(muted);
    mutateStayProgress(currentStay.stayId, prev => {
      const cur = prev.gigCounts?.[gigId] ?? { approved: 0, pending: 0 };
      if ((cur.pending || 0) > 0) {
        return {
          progress: {
            ...prev,
            gigCounts: {
              ...(prev.gigCounts || {}),
              [gigId]: { approved: cur.approved || 0, pending: cur.pending - 1 },
            },
          },
        };
      }
      if (papaUnlocked && (cur.approved || 0) > 0) {
        return {
          progress: {
            ...prev,
            gigCounts: {
              ...(prev.gigCounts || {}),
              [gigId]: { approved: cur.approved - 1, pending: 0 },
            },
          },
        };
      }
      return { progress: prev };
    });
  };

  const handleAddCustomGig = (title: string, category: string, value: number) => {
    playBonusSound(muted);
    confetti({ particleCount: 25, spread: 50, origin: { y: 0.7 } });
    mutateStayProgress(currentStay.stayId, prev => ({
      progress: {
        ...prev,
        customGigs: [
          ...(prev.customGigs ?? []),
          {
            id: `cg_${Date.now()}`,
            title,
            category,
            value,
            status: papaUnlocked ? 'approved' : 'pending',
            createdAt: new Date().toISOString(),
          },
        ],
      },
    }));
  };

  const handleRemoveCustomGig = (id: string) => {
    playUncheckSound(muted);
    mutateStayProgress(currentStay.stayId, prev => ({
      progress: {
        ...prev,
        customGigs: (prev.customGigs ?? []).filter(
          c => c.id !== id || (c.status === 'approved' && !papaUnlocked)
        ),
      },
    }));
  };

  const handleTapLesson = (lessonId: string) => {
    const curStatus = currentProgress.lessonStatus?.[lessonId]?.status;
    if (!papaUnlocked && curStatus === 'approved') return;

    // Selecting "Have goals" launches the Goal Wizard before marking the lesson done
    if (lessonId === 'have_goals' && !curStatus) {
      setGoalWizardMode('from_lesson');
      return;
    }

    const willSelect = !curStatus || (papaUnlocked && curStatus === 'pending');
    if (willSelect) {
      playBonusSound(muted);
      confetti({ particleCount: 28, spread: 55, origin: { y: 0.7 } });
    } else {
      playUncheckSound(muted);
    }

    mutateStayProgress(currentStay.stayId, prev => {
      const nextLessons = { ...(prev.lessonStatus || {}) };
      if (!curStatus) {
        nextLessons[lessonId] = {
          status: papaUnlocked ? 'approved' : 'pending',
          updatedAt: new Date().toISOString(),
        };
      } else if (curStatus === 'pending') {
        if (papaUnlocked) nextLessons[lessonId] = { status: 'approved', updatedAt: new Date().toISOString() };
        else delete nextLessons[lessonId];
      } else if (curStatus === 'approved' && papaUnlocked) {
        delete nextLessons[lessonId];
      }
      return { progress: { ...prev, lessonStatus: nextLessons } };
    });
  };

  const handleSaveGoal = (title: string, targetDate: string, stepTitles: string[]) => {
    const nowIso = new Date().toISOString();
    const newGoal = {
      id: `goal_${Date.now()}`,
      title,
      targetDate,
      steps: stepTitles.map((st, idx) => ({
        id: `step_${Date.now()}_${idx}`,
        title: st,
        done: false,
      })),
      createdAt: nowIso,
    };

    const shouldMarkLesson = goalWizardMode === 'from_lesson';
    setGoalWizardMode(null);
    playBonusSound(muted);
    confetti({ particleCount: 45, spread: 65, origin: { y: 0.65 } });

    updateStateAndSync(prev => {
      const nextGoals = [newGoal, ...(prev.goals || [])];
      if (!shouldMarkLesson) {
        return { ...prev, goals: nextGoals };
      }

      const existing = prev.progressByStay[currentStay.stayId] ?? EMPTY_STAY_PROGRESS;
      const nextProg: StayProgress = {
        ...existing,
        lessonStatus: {
          ...(existing.lessonStatus || {}),
          have_goals: {
            status: papaUnlocked ? 'approved' : 'pending',
            updatedAt: nowIso,
          },
        },
      };
      const nextState: AppState = {
        ...prev,
        goals: nextGoals,
        progressByStay: {
          ...prev.progressByStay,
          [currentStay.stayId]: nextProg,
        },
      };

      const prevStats = computeStayStats(currentStay, prev);
      const nextStats = computeStayStats(currentStay, nextState);
      if (!prevStats.payoutUnlocked && nextStats.payoutUnlocked) {
        playVictoryFanfare(muted);
        fireCelebrationConfetti(true);
      }
      return nextState;
    });
  };

  const handleToggleGoalStep = (goalId: string, stepId: string) => {
    const targetGoal = (state.goals || []).find(g => g.id === goalId);
    const targetStep = targetGoal?.steps.find(s => s.id === stepId);
    if (!targetGoal || !targetStep) return;

    const nextDone = !targetStep.done;
    const willCompleteGoal =
      nextDone && targetGoal.steps.every(s => (s.id === stepId ? true : s.done));

    if (willCompleteGoal) {
      playVictoryFanfare(muted);
      fireCelebrationConfetti(true);
    } else if (nextDone) {
      playCheckSound(muted);
      confetti({ particleCount: 22, spread: 45, origin: { y: 0.7 } });
    } else {
      playUncheckSound(muted);
    }

    updateStateAndSync(prev => ({
      ...prev,
      goals: (prev.goals || []).map(g => {
        if (g.id !== goalId) return g;
        const nextSteps = g.steps.map(s => (s.id === stepId ? { ...s, done: nextDone } : s));
        const allDone = nextSteps.length > 0 && nextSteps.every(s => s.done);
        return {
          ...g,
          steps: nextSteps,
          completedAt: allDone ? g.completedAt || new Date().toISOString() : undefined,
        };
      }),
    }));
  };

  const handleAddGoalStep = (goalId: string, stepTitle: string) => {
    const cleaned = stepTitle.trim();
    if (!cleaned) return;
    playBonusSound(muted);
    updateStateAndSync(prev => ({
      ...prev,
      goals: (prev.goals || []).map(g =>
        g.id === goalId
          ? {
              ...g,
              completedAt: undefined,
              steps: [
                ...g.steps,
                { id: `step_${Date.now()}`, title: cleaned, done: false },
              ],
            }
          : g
      ),
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    playUncheckSound(muted);
    updateStateAndSync(prev => ({
      ...prev,
      goals: (prev.goals || []).filter(g => g.id !== goalId),
    }));
  };

  const activeGoalsCount = useMemo(
    () => (state.goals || []).filter(g => !(g.steps.length > 0 && g.steps.every(s => s.done))).length,
    [state.goals]
  );

  const handleApproveSingleItem = (item: PendingApprovalItem) => {
    requirePapa(`Confirm "${item.title}" with your PIN`, () => {
      playCheckSound(muted);
      mutateStayProgress(item.stayId, prev => {
        if (item.kind === 'chore') {
          return {
            progress: {
              ...prev,
              choreStatus: { ...(prev.choreStatus || {}), [item.targetKey]: 'approved' },
            },
          };
        }
        if (item.kind === 'gig') {
          const cur = prev.gigCounts?.[item.targetKey] ?? { approved: 0, pending: 0 };
          if ((cur.pending || 0) <= 0) return { progress: prev };
          return {
            progress: {
              ...prev,
              gigCounts: {
                ...(prev.gigCounts || {}),
                [item.targetKey]: { approved: (cur.approved || 0) + 1, pending: cur.pending - 1 },
              },
            },
          };
        }
        if (item.kind === 'custom_gig') {
          return {
            progress: {
              ...prev,
              customGigs: (prev.customGigs || []).map(cg =>
                cg.id === item.targetKey ? { ...cg, status: 'approved' } : cg
              ),
            },
          };
        }
        if (item.kind === 'lesson') {
          return {
            progress: {
              ...prev,
              lessonStatus: {
                ...(prev.lessonStatus || {}),
                [item.targetKey]: { status: 'approved', updatedAt: new Date().toISOString() },
              },
            },
          };
        }
        return { progress: prev };
      });
    });
  };

  const handleRejectSingleItem = (item: PendingApprovalItem) => {
    requirePapa(`Send back "${item.title}"`, () => {
      playUncheckSound(muted);
      mutateStayProgress(item.stayId, prev => {
        if (item.kind === 'chore') {
          const next = { ...(prev.choreStatus || {}) };
          delete next[item.targetKey];
          return { progress: { ...prev, choreStatus: next } };
        }
        if (item.kind === 'gig') {
          const cur = prev.gigCounts?.[item.targetKey] ?? { approved: 0, pending: 0 };
          return {
            progress: {
              ...prev,
              gigCounts: {
                ...(prev.gigCounts || {}),
                [item.targetKey]: {
                  approved: cur.approved || 0,
                  pending: Math.max(0, (cur.pending || 0) - 1),
                },
              },
            },
          };
        }
        if (item.kind === 'custom_gig') {
          return {
            progress: {
              ...prev,
              customGigs: (prev.customGigs || []).filter(cg => cg.id !== item.targetKey),
            },
          };
        }
        if (item.kind === 'lesson') {
          const next = { ...(prev.lessonStatus || {}) };
          delete next[item.targetKey];
          return { progress: { ...prev, lessonStatus: next } };
        }
        return { progress: prev };
      });
    });
  };

  const handleApproveAll = () => {
    requirePapa('Enter Papa PIN to confirm all waiting selections', () => {
      playBonusSound(muted);
      fireCelebrationConfetti(false);
      mutateStayProgress(currentStay.stayId, prev => {
        const nextChores = { ...(prev.choreStatus || {}) };
        Object.keys(nextChores).forEach(k => {
          if (nextChores[k] === 'pending') nextChores[k] = 'approved';
        });

        const nextGigs = { ...(prev.gigCounts || {}) };
        Object.keys(nextGigs).forEach(k => {
          const entry = nextGigs[k];
          if (entry && entry.pending > 0) {
            nextGigs[k] = { approved: (entry.approved || 0) + entry.pending, pending: 0 };
          }
        });

        const nextCustom = (prev.customGigs || []).map(cg => ({
          ...cg,
          status: 'approved' as const,
        }));

        const nextLessons = { ...(prev.lessonStatus || {}) };
        Object.keys(nextLessons).forEach(k => {
          if (nextLessons[k]?.status === 'pending') {
            nextLessons[k] = { status: 'approved', updatedAt: new Date().toISOString() };
          }
        });

        return {
          progress: {
            ...prev,
            choreStatus: nextChores,
            gigCounts: nextGigs,
            customGigs: nextCustom,
            lessonStatus: nextLessons,
          },
        };
      });
    });
  };

  const handlePayOutVisit = () => {
    requirePapa('Confirm visit payout', () => {
      const nextPaid = !currentStay.paidOut;
      if (nextPaid) {
        playVictoryFanfare(muted);
        fireCelebrationConfetti(true);
      }
      updateStateAndSync(prev => ({
        ...prev,
        stays: prev.stays.map(s =>
          s.stayId === currentStay.stayId
            ? {
                ...s,
                paidOut: nextPaid,
                paidAmount: nextPaid ? stats.approvedDollars : undefined,
                paidAt: nextPaid ? new Date().toISOString() : undefined,
              }
            : s
        ),
      }));
    });
  };

  const handleToggleMute = () => {
    setMuted(prev => {
      const next = !prev;
      localStorage.setItem('leon_muted', next ? '1' : '0');
      return next;
    });
  };

  const handleTogglePapaLock = () => {
    if (papaUnlocked) {
      setPapaUnlocked(false);
    } else {
      setPinPrompt({
        reason: 'Unlock Papa Mode to confirm selections or manage tasks & Gigs.',
        onConfirm: () => {
          setPapaUnlocked(true);
          setPinPrompt(null);
        },
      });
    }
  };

  const handleOpenSettings = () => {
    requirePapa('Open Papa Control Center', () => setShowSettings(true));
  };

  const finaleChores = useMemo(() => {
    if (!activeFinale) return [];
    return state.chores
      .filter(c => c.active && isChoreRequiredOnDate(c, activeFinale.date, currentStay, currentProgress, stats.dates))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [activeFinale, state.chores, currentStay, currentProgress, stats.dates]);

  const finaleDayLabel = useMemo(() => {
    if (!activeFinale) return '';
    const { weekday, shortDate } = formatDayHeader(activeFinale.date);
    return `${weekday}, ${shortDate}`;
  }, [activeFinale]);

  return (
    <>
      {phoneApprovalMode ? (
        <PapaPhoneApprovalView
          config={state.config}
          stays={state.stays}
          currentStay={currentStay}
          stats={stats}
          pendingItems={pendingItems}
          papaUnlocked={papaUnlocked}
          syncStatus={syncStatus}
          onSelectStay={setSelectedStayId}
          onApproveItem={handleApproveSingleItem}
          onRejectItem={handleRejectSingleItem}
          onApproveAll={handleApproveAll}
          onPayOutVisit={handlePayOutVisit}
          onTogglePapaLock={handleTogglePapaLock}
          onOpenSettings={handleOpenSettings}
          onSyncNow={() => handleSyncNow(true)}
          onExitPhoneView={() => setPhoneApprovalMode(false)}
        />
      ) : (
        <div className="min-h-screen bg-gradient-to-b from-indigo-100 via-sky-50 to-amber-50/60 pb-14">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-6">
            <QuestHeader
              config={state.config}
              stays={state.stays}
              currentStay={currentStay}
              today={today}
              stats={stats}
              lifetimeBanked={lifetimeBanked}
              activeGoalsCount={activeGoalsCount}
              activePage={activePage}
              papaUnlocked={papaUnlocked}
              muted={muted}
              syncStatus={syncStatus}
              onChangePage={setActivePage}
              onSelectStay={setSelectedStayId}
              onJumpToActiveOrNext={() => {
                const next = findDefaultStay(state.stays, today);
                if (next) setSelectedStayId(next.stayId);
              }}
              onToggleMute={handleToggleMute}
              onTogglePapaLock={handleTogglePapaLock}
              onOpenSettings={handleOpenSettings}
              onOpenPhoneApproval={() => setPhoneApprovalMode(true)}
              onSyncNow={() => handleSyncNow(true)}
              onPayOutVisit={handlePayOutVisit}
            />

            {activePage === 'goals' ? (
              <GoalsPage
                childName={state.config.childName}
                goals={state.goals || []}
                today={today}
                papaUnlocked={papaUnlocked}
                onOpenNewGoal={() => setGoalWizardMode('standalone')}
                onToggleGoalStep={handleToggleGoalStep}
                onAddGoalStep={handleAddGoalStep}
                onDeleteGoal={handleDeleteGoal}
                onBackToBoard={() => setActivePage('board')}
              />
            ) : activePage === 'badges' ? (
              <BadgesTeaserPage
                childName={state.config.childName}
                onBackToBoard={() => setActivePage('board')}
              />
            ) : (
              <>
                {/* Large Screen TV/Monitor (lg+): Checklist & Papa's Lessons SIDE-BY-SIDE; Pixel Tablet (<lg): STACKED */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-6">
                    <DailyChoresSection
                      chores={state.chores}
                      stay={currentStay}
                      progress={currentProgress}
                      stats={stats}
                      today={today}
                      papaUnlocked={papaUnlocked}
                      onTapChore={handleTapChore}
                      onReplayFinale={date => {
                        const sceneId =
                          currentProgress.celebratedDays?.[date] ||
                          pickNextFinaleScene(state.seenAnimations || []);
                        setActiveFinale({ date, sceneId });
                      }}
                    />
                  </div>
                  <div className="lg:col-span-6">
                    <PapasLessonsPyramid
                      lessons={state.lessons}
                      progress={currentProgress}
                      lessonsMin={stats.lessonsMin}
                      lessonsApprovedTotal={stats.lessonsApprovedTotal}
                      lessonsPendingTotal={stats.lessonsPendingTotal}
                      onTapLesson={handleTapLesson}
                    />
                  </div>
                </div>

                {/* Full-Width Paid Gigs Marketplace */}
                <GigsBoardSection
                  categories={gigCategories}
                  gigs={state.gigs}
                  progress={currentProgress}
                  approvedDollars={stats.approvedDollars}
                  pendingDollars={stats.pendingDollars}
                  payoutUnlocked={stats.payoutUnlocked}
                  papaUnlocked={papaUnlocked}
                  onAddGigSelection={handleAddGigSelection}
                  onRemoveGigSelection={handleRemoveGigSelection}
                  onAddCustomGig={handleAddCustomGig}
                  onRemoveCustomGig={handleRemoveCustomGig}
                />
              </>
            )}
          </div>
        </div>
      )}

      {activeFinale && (
        <DailyFinaleModal
          sceneId={activeFinale.sceneId}
          completedChores={finaleChores}
          dayLabel={finaleDayLabel}
          childName={state.config.childName}
          papaUnlocked={papaUnlocked}
          muted={muted}
          onSwitchScene={nextSceneId => setActiveFinale({ ...activeFinale, sceneId: nextSceneId })}
          onClose={() => setActiveFinale(null)}
        />
      )}

      {pinPrompt && (
        <PapaPinModal
          expectedPin={state.config.papaPin}
          reason={pinPrompt.reason}
          onSuccess={pinPrompt.onConfirm}
          onClose={() => setPinPrompt(null)}
        />
      )}

      {goalWizardMode && (
        <GoalWizardModal
          childName={state.config.childName}
          today={today}
          onSaveGoal={handleSaveGoal}
          onClose={() => setGoalWizardMode(null)}
        />
      )}

      {showSettings && (
        <PapaManagerModal
          state={state}
          syncStatus={syncStatus}
          syncMessage={syncMessage}
          onUpdateState={updateStateAndSync}
          onUpdateSyncConfig={updateStateLocalOnly}
          onSyncNow={handleSyncNow}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
};

export default App;
