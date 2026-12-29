export type ScheduleRule = 'every_day' | 'skip_arrival_afternoon' | 'last_full_day';

export type LessonCategory = 'Success' | 'Smart' | 'Happy';

export type ApprovalStatus = 'pending' | 'approved';

export interface AppConfig {
  childName: string;
  petName: string;
  papaPin: string;
  spreadsheetId: string;
  calendarId: string;
  calendarEventName: string;
  timezone: string;
  appsScriptUrl: string;
  syncToken: string;
}

export interface ChoreItem {
  id: string;
  title: string;
  highlightWord?: string;
  icon: string;
  scheduleRule: ScheduleRule;
  active: boolean;
  sortOrder: number;
}

export interface GigCategoryDef {
  id: string;
  name: string;
  icon: string;
  color: 'emerald' | 'indigo' | 'amber' | 'rose' | 'sky' | 'violet';
  sortOrder: number;
}

export interface GigItem {
  id: string;
  title: string;
  category: string;
  icon: string;
  value: number; // Monetary value in CAD (default $1)
  active: boolean;
  sortOrder: number;
}

export interface PapaLesson {
  id: string;
  category: LessonCategory;
  title: string;
  icon: string;
  description: string;
  active: boolean;
  sortOrder: number;
}

export interface PapaStay {
  stayId: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD (inclusive)
  startIso: string;
  endIso: string;
  label: string;
  arrivalAfternoon: boolean;
  morningDeparture: boolean;
  paidOut?: boolean;
  paidAmount?: number;
  paidAt?: string;
}

export interface GigEntry {
  approved: number;
  pending: number;
}

export interface CustomGigItem {
  id: string;
  title: string;
  category: string;
  value: number;
  status: ApprovalStatus;
  createdAt: string;
}

export interface StayProgress {
  /** key: `${choreId}__${YYYY-MM-DD}` -> 'pending' | 'approved' */
  choreStatus: Record<string, ApprovalStatus>;
  /** key: `${choreId}__${YYYY-MM-DD}` -> 'active' | 'skipped' override by Papa */
  cellOverrides: Record<string, 'active' | 'skipped'>;
  /** key: gigId -> { approved, pending } counts */
  gigCounts: Record<string, GigEntry>;
  /** Custom one-off gigs added during a visit */
  customGigs: CustomGigItem[];
  /** key: lessonId -> { status: 'pending' | 'approved'; updatedAt?: string } */
  lessonStatus: Record<string, { status: ApprovalStatus; updatedAt?: string }>;
  /** key: YYYY-MM-DD -> animationId played when that day's checklist was finished */
  celebratedDays?: Record<string, string>;
}

export interface GoalStep {
  id: string;
  title: string;
  done: boolean;
}

export interface GoalItem {
  id: string;
  title: string;
  targetDate: string; // YYYY-MM-DD
  steps: GoalStep[];
  createdAt: string;
  completedAt?: string;
}

export interface AppState {
  config: AppConfig;
  chores: ChoreItem[];
  gigCategories: GigCategoryDef[];
  gigs: GigItem[];
  lessons: PapaLesson[];
  stays: PapaStay[];
  progressByStay: Record<string, StayProgress>;
  goals: GoalItem[];
  seenAnimations: string[];
  lastSyncedAt?: string;
  updatedAt: string;
}
