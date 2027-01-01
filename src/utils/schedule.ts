import { AppState, ChoreItem, GigCategoryDef, GigItem, PapaStay, StayProgress } from '../types';

// Papa approval workflow is commented out for now — all items count immediately with no pending status.
export const PAPA_APPROVAL_ENABLED = false;

export const EMPTY_STAY_PROGRESS: StayProgress = {
  choreStatus: {},
  cellOverrides: {},
  gigCounts: {},
  customGigs: [],
  lessonStatus: {},
  celebratedDays: {},
};

export function formatMoney(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
}

export function getLocalToday(timezone = 'America/Toronto'): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
    return `${map.year}-${map.month}-${map.day}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function getStayDates(stay: PapaStay): string[] {
  const dates: string[] = [];
  const cur = new Date(stay.startDate + 'T12:00:00Z');
  const end = new Date(stay.endDate + 'T12:00:00Z');
  let guard = 0;
  while (cur <= end && guard < 31) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
    guard++;
  }
  return dates;
}

/**
 * Dynamic Papa's Lessons gatekeeper target based on visit length:
 * - Normal weekend (<= 4 calendar dates, e.g. Fri–Mon or Thu–Sun): 2 lessons
 * - For every 2 additional days: +1 lesson (5 days = 2, 6–7 days = 3, 8–9 days = 4)
 */
export function getLessonsRequired(dayCount: number): number {
  const additionalDays = Math.max(0, dayCount - 4);
  return 2 + Math.floor(additionalDays / 2);
}

export function formatDayHeader(yyyyMmDd: string): { weekday: string; shortDate: string; dayNum: string } {
  const d = new Date(yyyyMmDd + 'T12:00:00Z');
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(d);
  const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(d);
  const dayNum = new Intl.DateTimeFormat('en-US', { day: 'numeric', timeZone: 'UTC' }).format(d);
  return { weekday, shortDate, dayNum };
}

export function formatStayDateRange(stay: PapaStay): string {
  const isoPattern = /^\d{4}-\d{2}-\d{2}$/;
  const startValid = isoPattern.test(stay.startDate || '');
  const endValid = isoPattern.test(stay.endDate || '');

  let baseLabel = stay.label;
  if (startValid && endValid) {
    const start = formatDayHeader(stay.startDate);
    const end = formatDayHeader(stay.endDate);
    baseLabel =
      stay.startDate === stay.endDate
        ? `${start.weekday}, ${start.shortDate}`
        : `${start.weekday}, ${start.shortDate} – ${end.weekday}, ${end.shortDate}`;
  }

  const startYear = startValid ? stay.startDate.slice(0, 4) : '';
  const endYear = endValid ? stay.endDate.slice(0, 4) : '';
  if (startYear && endYear && startYear !== endYear) {
    return `${baseLabel} (${startYear}–${endYear})`;
  }
  return startYear ? `${baseLabel} (${startYear})` : baseLabel;
}

export function getLastFullDay(stay: PapaStay, dates: string[]): string {
  if (dates.length === 0) return stay.endDate;
  if (stay.morningDeparture && dates.length >= 2) {
    return dates[dates.length - 2];
  }
  return dates[dates.length - 1];
}

export function isChoreRequiredOnDate(
  chore: ChoreItem,
  date: string,
  stay: PapaStay,
  progress?: StayProgress,
  allDates?: string[]
): boolean {
  const key = `${chore.id}__${date}`;
  const override = progress?.cellOverrides?.[key];
  if (override === 'active') return true;
  if (override === 'skipped') return false;

  const dates = allDates ?? getStayDates(stay);
  if (chore.scheduleRule === 'every_day') {
    return true;
  }
  if (chore.scheduleRule === 'skip_arrival_afternoon') {
    if (date === stay.startDate && stay.arrivalAfternoon) {
      return false;
    }
    return true;
  }
  if (chore.scheduleRule === 'last_full_day') {
    return date === getLastFullDay(stay, dates);
  }
  return true;
}

export function findDefaultStay(stays: PapaStay[], today: string): PapaStay | undefined {
  if (stays.length === 0) return undefined;
  const sorted = [...stays].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const active = sorted.find(s => today >= s.startDate && today <= s.endDate);
  if (active) return active;
  const nextUpcoming = sorted.find(s => s.startDate >= today);
  return nextUpcoming ?? sorted[sorted.length - 1];
}

const FALLBACK_COLORS: GigCategoryDef['color'][] = ['emerald', 'indigo', 'amber', 'rose', 'sky', 'violet'];

export function resolveGigCategories(state: AppState): GigCategoryDef[] {
  const map = new Map<string, GigCategoryDef>();
  const ordered = [...(state.gigCategories || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  ordered.forEach(c => map.set(c.name.toLowerCase(), c));

  let idx = ordered.length;
  for (const g of state.gigs || []) {
    if (!g.active) continue;
    const catName = (g.category || 'Other Gigs').trim();
    const key = catName.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        id: `auto_cat_${key.replace(/[^a-z0-9]+/g, '_')}`,
        name: catName,
        icon: '⭐',
        color: FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
        sortOrder: idx + 1,
      });
      idx++;
    }
  }
  return Array.from(map.values()).sort((a, b) => a.sortOrder - b.sortOrder);
}

export interface DayStat {
  required: number;
  approved: number;
  pending: number;
  selected: number;
  allSelected: boolean;
  allApproved: boolean;
}

export interface StayStats {
  dates: string[];
  requiredChoresTotal: number;
  approvedChoresCount: number;
  pendingChoresCount: number;
  selectedChoresCount: number;
  choresApprovedPercent: number;
  choresSelectedPercent: number;
  choresGatePassed: boolean;

  lessonsApprovedTotal: number;
  lessonsPendingTotal: number;
  lessonsSelectedTotal: number;
  lessonsMin: number;
  lessonsGatePassed: boolean;

  payoutUnlocked: boolean;
  gatesSelectedWaitingApproval: boolean;

  gigsApprovedCount: number;
  gigsPendingCount: number;
  approvedDollars: number;
  pendingDollars: number;
  potentialDollars: number;
  unlockedDollars: number;

  pendingApprovalsCount: number;
  dayCompletionMap: Record<string, DayStat>;
}

export function computeStayStats(stay: PapaStay, state: AppState): StayStats {
  const dates = getStayDates(stay);
  const lessonsMin = getLessonsRequired(dates.length);
  const progress = state.progressByStay[stay.stayId] ?? EMPTY_STAY_PROGRESS;
  const activeChores = state.chores.filter(c => c.active).sort((a, b) => a.sortOrder - b.sortOrder);

  let requiredChoresTotal = 0;
  let approvedChoresCount = 0;
  let pendingChoresCount = 0;
  const dayCompletionMap: Record<string, DayStat> = {};

  for (const date of dates) {
    let dayReq = 0;
    let dayApp = 0;
    let dayPend = 0;
    for (const chore of activeChores) {
      const req = isChoreRequiredOnDate(chore, date, stay, progress, dates);
      if (req) {
        dayReq++;
        requiredChoresTotal++;
        const st = progress.choreStatus?.[`${chore.id}__${date}`];
        if (st === 'approved' || (!PAPA_APPROVAL_ENABLED && st === 'pending')) {
          dayApp++;
          approvedChoresCount++;
        } else if (st === 'pending') {
          dayPend++;
          pendingChoresCount++;
        }
      }
    }
    const selected = dayApp + dayPend;
    dayCompletionMap[date] = {
      required: dayReq,
      approved: dayApp,
      pending: dayPend,
      selected,
      allSelected: dayReq > 0 && selected === dayReq,
      allApproved: dayReq > 0 && dayApp === dayReq,
    };
  }

  let gigsApprovedCount = 0;
  let gigsPendingCount = 0;
  let approvedDollars = 0;
  let pendingDollars = 0;

  for (const gig of state.gigs) {
    const entry = progress.gigCounts?.[gig.id];
    if (!entry) continue;
    const rawApp = entry.approved || 0;
    const rawPend = entry.pending || 0;
    const app = PAPA_APPROVAL_ENABLED ? rawApp : rawApp + rawPend;
    const pend = PAPA_APPROVAL_ENABLED ? rawPend : 0;
    gigsApprovedCount += app;
    gigsPendingCount += pend;
    approvedDollars += app * (gig.value || 0);
    pendingDollars += pend * (gig.value || 0);
  }
  for (const custom of progress.customGigs ?? []) {
    if (custom.status === 'approved' || !PAPA_APPROVAL_ENABLED) {
      gigsApprovedCount += 1;
      approvedDollars += custom.value || 0;
    } else {
      gigsPendingCount += 1;
      pendingDollars += custom.value || 0;
    }
  }

  let lessonsApprovedTotal = 0;
  let lessonsPendingTotal = 0;
  for (const lesson of state.lessons) {
    const st = progress.lessonStatus?.[lesson.id]?.status;
    if (st === 'approved' || (!PAPA_APPROVAL_ENABLED && st === 'pending')) lessonsApprovedTotal++;
    else if (st === 'pending') lessonsPendingTotal++;
  }

  const selectedChoresCount = approvedChoresCount + pendingChoresCount;
  const lessonsSelectedTotal = lessonsApprovedTotal + lessonsPendingTotal;

  const choresGatePassed = requiredChoresTotal > 0 && approvedChoresCount === requiredChoresTotal;
  const lessonsGatePassed = lessonsApprovedTotal >= lessonsMin;
  const payoutUnlocked = choresGatePassed && lessonsGatePassed;

  const gatesSelectedWaitingApproval =
    !payoutUnlocked &&
    requiredChoresTotal > 0 &&
    selectedChoresCount === requiredChoresTotal &&
    lessonsSelectedTotal >= lessonsMin;

  const potentialDollars = Math.round((approvedDollars + pendingDollars) * 100) / 100;
  approvedDollars = Math.round(approvedDollars * 100) / 100;
  pendingDollars = Math.round(pendingDollars * 100) / 100;
  const unlockedDollars = payoutUnlocked ? approvedDollars : 0;

  const pendingApprovalsCount = pendingChoresCount + gigsPendingCount + lessonsPendingTotal;

  const choresApprovedPercent =
    requiredChoresTotal === 0 ? 100 : Math.round((approvedChoresCount / requiredChoresTotal) * 100);
  const choresSelectedPercent =
    requiredChoresTotal === 0 ? 100 : Math.round((selectedChoresCount / requiredChoresTotal) * 100);

  return {
    dates,
    requiredChoresTotal,
    approvedChoresCount,
    pendingChoresCount,
    selectedChoresCount,
    choresApprovedPercent,
    choresSelectedPercent,
    choresGatePassed,
    lessonsApprovedTotal,
    lessonsPendingTotal,
    lessonsSelectedTotal,
    lessonsMin,
    lessonsGatePassed,
    payoutUnlocked,
    gatesSelectedWaitingApproval,
    gigsApprovedCount,
    gigsPendingCount,
    approvedDollars,
    pendingDollars,
    potentialDollars,
    unlockedDollars,
    pendingApprovalsCount,
    dayCompletionMap,
  };
}

export interface PendingApprovalItem {
  id: string;
  stayId: string;
  stayLabel: string;
  kind: 'chore' | 'gig' | 'custom_gig' | 'lesson';
  title: string;
  subtitle: string;
  icon: string;
  dollarValue?: number;
  targetKey: string;
}

export function listPendingApprovalsForStay(stay: PapaStay, state: AppState): PendingApprovalItem[] {
  const progress = state.progressByStay[stay.stayId];
  if (!progress) return [];
  const items: PendingApprovalItem[] = [];

  for (const [key, st] of Object.entries(progress.choreStatus || {})) {
    if (st !== 'pending') continue;
    const [choreId, date] = key.split('__');
    const chore = state.chores.find(c => c.id === choreId);
    if (!chore) continue;
    const { weekday, shortDate } = formatDayHeader(date);
    items.push({
      id: `chore_${stay.stayId}_${key}`,
      stayId: stay.stayId,
      stayLabel: stay.label,
      kind: 'chore',
      title: chore.title,
      subtitle: `Non-Negotiable Checklist • ${weekday}, ${shortDate}`,
      icon: chore.icon,
      targetKey: key,
    });
  }

  for (const [gigId, counts] of Object.entries(progress.gigCounts || {})) {
    const pend = counts?.pending || 0;
    if (pend <= 0) continue;
    const gig = state.gigs.find(g => g.id === gigId);
    if (!gig) continue;
    for (let i = 0; i < pend; i++) {
      items.push({
        id: `gig_${stay.stayId}_${gigId}_${i}`,
        stayId: stay.stayId,
        stayLabel: stay.label,
        kind: 'gig',
        title: gig.title,
        subtitle: `${gig.category} • ${formatMoney(gig.value)}`,
        icon: gig.icon,
        dollarValue: gig.value,
        targetKey: gigId,
      });
    }
  }

  for (const cg of progress.customGigs || []) {
    if (cg.status !== 'pending') continue;
    items.push({
      id: `cg_${stay.stayId}_${cg.id}`,
      stayId: stay.stayId,
      stayLabel: stay.label,
      kind: 'custom_gig',
      title: cg.title,
      subtitle: `${cg.category} • ${formatMoney(cg.value)}`,
      icon: '💵',
      dollarValue: cg.value,
      targetKey: cg.id,
    });
  }

  for (const [lessonId, info] of Object.entries(progress.lessonStatus || {})) {
    if (info?.status !== 'pending') continue;
    const lesson = state.lessons.find(l => l.id === lessonId);
    if (!lesson) continue;
    items.push({
      id: `lesson_${stay.stayId}_${lessonId}`,
      stayId: stay.stayId,
      stayLabel: stay.label,
      kind: 'lesson',
      title: lesson.title,
      subtitle: `Papa's Lesson • ${lesson.category}`,
      icon: lesson.icon,
      targetKey: lessonId,
    });
  }

  return items;
}

export function computeLifetimeBanked(state: AppState): number {
  let total = 0;
  for (const stay of state.stays) {
    if (stay.paidOut) {
      if (typeof stay.paidAmount === 'number') {
        total += stay.paidAmount;
      } else {
        total += computeStayStats(stay, state).approvedDollars;
      }
    }
  }
  return Math.round(total * 100) / 100;
}
