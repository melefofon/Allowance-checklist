import { AppState, GigCategoryDef, LessonCategory, ScheduleRule } from '../types';
import appsScriptRaw from '../../google-apps-script/Code.gs?raw';

export const APPS_SCRIPT_SOURCE: string = appsScriptRaw;

interface RemotePullPayload {
  ok: boolean;
  error?: string;
  data?: {
    config: Record<string, string>;
    chores: AppState['chores'];
    gigCategories?: AppState['gigCategories'];
    gigs?: AppState['gigs'];
    lessons: AppState['lessons'];
    stays: AppState['stays'];
    progressByStay: AppState['progressByStay'];
    goals?: AppState['goals'];
    seenAnimations?: string[];
    syncedAt: string;
  };
}

export async function pullStateFromGoogleSheet(
  currentState: AppState,
  refreshCalendar = false
): Promise<AppState> {
  const { appsScriptUrl, syncToken } = currentState.config;
  if (!appsScriptUrl) {
    throw new Error('No Apps Script URL configured');
  }

  const url = new URL(appsScriptUrl);
  url.searchParams.set('token', syncToken || 'leon-papa-quest');
  if (refreshCalendar) {
    url.searchParams.set('refreshCalendar', '1');
  }

  const res = await fetch(url.toString(), { method: 'GET' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from Google Sheet bridge`);
  }
  const json = (await res.json()) as RemotePullPayload;
  if (!json.ok || !json.data) {
    throw new Error(json.error || 'Invalid response from Google Sheet bridge');
  }

  const remote = json.data;
  const cfg = remote.config || {};

  return {
    ...currentState,
    config: {
      ...currentState.config,
      childName: cfg.child_name || currentState.config.childName,
      petName: cfg.pet_name || currentState.config.petName,
      papaPin: cfg.papa_pin || currentState.config.papaPin,
      calendarId: cfg.calendar_id || currentState.config.calendarId,
      calendarEventName: cfg.calendar_event_name || currentState.config.calendarEventName,
      timezone: cfg.timezone || currentState.config.timezone,
    },
    chores:
      remote.chores && remote.chores.length > 0
        ? remote.chores.map(c => ({
            ...c,
            scheduleRule: (c.scheduleRule as ScheduleRule) || 'every_day',
          }))
        : currentState.chores,
    gigCategories:
      remote.gigCategories && remote.gigCategories.length > 0
        ? remote.gigCategories.map(c => ({
            ...c,
            name: (c.name || '').trim(),
            color: (c.color as GigCategoryDef['color']) || 'emerald',
          }))
        : currentState.gigCategories,
    gigs:
      remote.gigs && remote.gigs.length > 0
        ? remote.gigs.map(g => ({
            ...g,
            category: (g.category || 'Chore Gigs').trim(),
          }))
        : currentState.gigs,
    lessons:
      remote.lessons && remote.lessons.length > 0
        ? remote.lessons.map(l => ({
            ...l,
            category: (l.category as LessonCategory) || 'Success',
          }))
        : currentState.lessons,
    stays: remote.stays && remote.stays.length > 0 ? remote.stays : currentState.stays,
    progressByStay: remote.progressByStay || currentState.progressByStay,
    goals: Array.isArray(remote.goals) ? remote.goals : currentState.goals,
    seenAnimations: remote.seenAnimations || currentState.seenAnimations,
    lastSyncedAt: remote.syncedAt,
    updatedAt: new Date().toISOString(),
  };
}

export async function pushStateToGoogleSheet(state: AppState): Promise<string> {
  const { appsScriptUrl, syncToken } = state.config;
  if (!appsScriptUrl) {
    throw new Error('No Apps Script URL configured');
  }

  const res = await fetch(appsScriptUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify({
      token: syncToken || 'leon-papa-quest',
      state,
    }),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} pushing to Google Sheet`);
  }
  const json = (await res.json()) as { ok: boolean; syncedAt?: string; error?: string };
  if (!json.ok) {
    throw new Error(json.error || 'Sync failed');
  }
  return json.syncedAt || new Date().toISOString();
}
