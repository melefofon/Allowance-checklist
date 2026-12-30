/**
 * Leon's Allowance Quest (Gatekeepers + Paid Gigs) — Google Sheets & Calendar Cloud Sync Bridge
 * Bound to Spreadsheet: 1ZK6PVOuKtoMKZlbuutqk91YCYd1-3MJ1kiFVs7mH8ec
 */

const DEFAULT_TOKEN = 'leon-papa-quest';

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getSheetRows(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const values = sh.getDataRange().getValues();
  const headers = values[0].map(String);
  return values.slice(1).map(row => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = row[i];
    });
    return obj;
  });
}

function writeSheetTable(ss, name, headers, rows) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  sh.clearContents();
  const matrix = [headers, ...rows];
  const range = sh.getRange(1, 1, matrix.length, headers.length);
  range.setNumberFormat('@');
  range.setValues(matrix);
}

function normalizeDateCell(val, tz) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, tz || 'UTC', 'yyyy-MM-dd');
  }
  const str = String(val || '').trim();
  if (!str) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return Utilities.formatDate(parsed, tz || 'UTC', 'yyyy-MM-dd');
  }
  return str;
}

function refreshCalendarStays(ss, calendarId, keyword, timezone) {
  const cal = CalendarApp.getCalendarById(calendarId);
  if (!cal) return null;

  const tz = timezone || 'America/Toronto';
  const scriptTz = Session.getScriptTimeZone() || tz;
  const ssTz = ss.getSpreadsheetTimeZone() || 'UTC';
  const now = new Date();
  const startWindow = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endWindow = new Date(now.getFullYear() + 1, 11, 31);
  const startWindowDate = Utilities.formatDate(startWindow, tz, 'yyyy-MM-dd');
  const events = cal.getEvents(startWindow, endWindow);

  const existingRows = getSheetRows(ss, 'Stays');
  const paidMap = {};
  const existingIdByBase = {};
  const existingIdByStart = {};
  const manualRows = [];
  const preservedHistoryRows = [];

  existingRows.forEach(r => {
    const sid = String(r.stay_id || '').trim();
    const sDate = normalizeDateCell(r.start_date, ssTz);
    const eDate = normalizeDateCell(r.end_date, ssTz);
    if (!sid) return;
    const isPaid = String(r.paid_out).toUpperCase() === 'TRUE';
    paidMap[sid] = {
      paid_out: isPaid,
      paid_amount: r.paid_amount ? String(r.paid_amount) : '',
      paid_at: r.paid_at ? String(r.paid_at) : '',
    };
    const serializedRow = [
      sid,
      sDate,
      eDate,
      r.start_iso instanceof Date ? r.start_iso.toISOString() : String(r.start_iso || ''),
      r.end_iso instanceof Date ? r.end_iso.toISOString() : String(r.end_iso || ''),
      String(r.label || ''),
      String(r.arrival_afternoon).toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE',
      String(r.morning_departure).toUpperCase() === 'TRUE' ? 'TRUE' : 'FALSE',
      isPaid ? 'TRUE' : 'FALSE',
      paidMap[sid].paid_amount,
      paidMap[sid].paid_at,
    ];
    if (sid.indexOf('manual_') === 0) {
      manualRows.push(serializedRow);
      return;
    }
    if (isPaid || (eDate && eDate < startWindowDate)) {
      preservedHistoryRows.push(serializedRow);
    }
    const base = sid.split('_')[0];
    existingIdByBase[base + '__' + sDate] = sid;
    if (!existingIdByStart[sDate]) existingIdByStart[sDate] = sid;
  });

  const target = (keyword || 'Papa').trim().toLowerCase();
  const stays = [];
  const seenIds = {};

  events.forEach(ev => {
    if ((ev.getTitle() || '').trim().toLowerCase() !== target) return;
    const isAllDay = ev.isAllDayEvent();
    let s, e, startDate, endDate, arrivalAfternoon, morningDeparture;

    if (isAllDay) {
      const calTz = (cal.getTimeZone && cal.getTimeZone()) || scriptTz;
      s = ev.getAllDayStartDate ? ev.getAllDayStartDate() : ev.getStartTime();
      try {
        e = ev.getAllDayEndDate ? ev.getAllDayEndDate() : ev.getEndTime();
      } catch (err) {
        e = ev.getEndTime();
      }
      // Detect which timezone s aligns to midnight in (handles UTC calendar vs local script timezone)
      const allDayTz =
        Utilities.formatDate(s, scriptTz, 'HH:mm') === '00:00'
          ? scriptTz
          : Utilities.formatDate(s, calTz, 'HH:mm') === '00:00'
          ? calTz
          : tz;
      startDate = Utilities.formatDate(s, allDayTz, 'yyyy-MM-dd');
      // Subtract 12 hours (instead of 24h) so DST transitions never shift an all-day end date by an extra day
      const endInclusive = new Date(e.getTime() - 12 * 60 * 60 * 1000);
      endDate = Utilities.formatDate(endInclusive, allDayTz, 'yyyy-MM-dd');
      if (endDate < startDate) endDate = startDate;
      arrivalAfternoon = false;
      morningDeparture = false;
    } else {
      s = ev.getStartTime();
      e = ev.getEndTime();
      startDate = Utilities.formatDate(s, tz, 'yyyy-MM-dd');
      endDate = Utilities.formatDate(e, tz, 'yyyy-MM-dd');
      const startHour = Number(Utilities.formatDate(s, tz, 'H'));
      const endHour = Number(Utilities.formatDate(e, tz, 'H'));
      arrivalAfternoon = startHour >= 12;
      morningDeparture = endHour <= 12;
    }

    const rawId = ev.getId().replace('@google.com', '');
    const defaultStayId = rawId + '_' + startDate;
    const stayId =
      existingIdByBase[rawId + '__' + startDate] ||
      (paidMap[rawId] ? rawId : null) ||
      existingIdByStart[startDate] ||
      defaultStayId;

    if (seenIds[stayId]) return;
    seenIds[stayId] = true;

    const labelStart = Utilities.formatDate(new Date(startDate + 'T12:00:00Z'), 'UTC', 'EEE, MMM d');
    const labelEnd = Utilities.formatDate(new Date(endDate + 'T12:00:00Z'), 'UTC', 'EEE, MMM d');
    const prevPaid = paidMap[stayId] || { paid_out: false, paid_amount: '', paid_at: '' };

    stays.push([
      stayId,
      startDate,
      endDate,
      s.toISOString(),
      e.toISOString(),
      labelStart + ' – ' + labelEnd,
      arrivalAfternoon ? 'TRUE' : 'FALSE',
      morningDeparture ? 'TRUE' : 'FALSE',
      prevPaid.paid_out ? 'TRUE' : 'FALSE',
      prevPaid.paid_amount,
      prevPaid.paid_at,
    ]);
  });

  preservedHistoryRows.forEach(row => {
    if (!seenIds[row[0]]) {
      seenIds[row[0]] = true;
      stays.push(row);
    }
  });

  const combined = stays.concat(manualRows).sort((a, b) => String(a[1]).localeCompare(String(b[1])));

  if (combined.length > 0) {
    writeSheetTable(
      ss,
      'Stays',
      [
        'stay_id',
        'start_date',
        'end_date',
        'start_iso',
        'end_iso',
        'label',
        'arrival_afternoon',
        'morning_departure',
        'paid_out',
        'paid_amount',
        'paid_at',
      ],
      combined
    );
  }
  return combined.length;
}

function readFullState(ss) {
  const configRows = getSheetRows(ss, 'Config');
  const cfg = {};
  configRows.forEach(r => {
    cfg[String(r.key)] = String(r.value);
  });

  const chores = getSheetRows(ss, 'Chores').map((r, idx) => ({
    id: String(r.id),
    title: String(r.title),
    highlightWord: r.highlight_word ? String(r.highlight_word) : undefined,
    icon: String(r.icon || '✨'),
    scheduleRule: String(r.schedule_rule || 'every_day'),
    active: String(r.active).toUpperCase() !== 'FALSE',
    sortOrder: Number(r.sort_order) || idx + 1,
  }));

  const gigCategories = getSheetRows(ss, 'GigCategories').map((r, idx) => ({
    id: String(r.id),
    name: String(r.name),
    icon: String(r.icon || '⭐'),
    color: String(r.color || 'emerald'),
    sortOrder: Number(r.sort_order) || idx + 1,
  }));

  const gigs = getSheetRows(ss, 'Gigs').map((r, idx) => ({
    id: String(r.id),
    title: String(r.title),
    category: String(r.category || 'Chore Gigs'),
    icon: String(r.icon || '💵'),
    value: Number(r.value) || 1,
    active: String(r.active).toUpperCase() !== 'FALSE',
    sortOrder: Number(r.sort_order) || idx + 1,
  }));

  const lessons = getSheetRows(ss, 'Lessons').map((r, idx) => ({
    id: String(r.id),
    category: String(r.category || 'Success'),
    title: String(r.title),
    icon: String(r.icon || '🌟'),
    description: String(r.description || ''),
    active: String(r.active).toUpperCase() !== 'FALSE',
    sortOrder: Number(r.sort_order) || idx + 1,
  }));

  const ssTz = ss.getSpreadsheetTimeZone() || 'UTC';
  const stays = getSheetRows(ss, 'Stays').map(r => ({
    stayId: String(r.stay_id),
    startDate: normalizeDateCell(r.start_date, ssTz),
    endDate: normalizeDateCell(r.end_date, ssTz),
    startIso: r.start_iso instanceof Date ? r.start_iso.toISOString() : String(r.start_iso || ''),
    endIso: r.end_iso instanceof Date ? r.end_iso.toISOString() : String(r.end_iso || ''),
    label: String(r.label || ''),
    arrivalAfternoon: String(r.arrival_afternoon).toUpperCase() === 'TRUE',
    morningDeparture: String(r.morning_departure).toUpperCase() === 'TRUE',
    paidOut: String(r.paid_out).toUpperCase() === 'TRUE',
    paidAmount: r.paid_amount !== '' && r.paid_amount !== undefined ? Number(r.paid_amount) : undefined,
    paidAt: r.paid_at ? String(r.paid_at) : undefined,
  }));

  const progressByStay = {};
  getSheetRows(ss, 'Progress').forEach(r => {
    const sid = String(r.stay_id);
    if (!sid) return;
    if (!progressByStay[sid]) {
      progressByStay[sid] = {
        choreStatus: {},
        cellOverrides: {},
        gigCounts: {},
        customGigs: [],
        lessonStatus: {},
        celebratedDays: {},
      };
    }
    const p = progressByStay[sid];
    const type = String(r.entry_type);
    const key = String(r.entry_key);
    const val = String(r.value);

    if (type === 'chore') p.choreStatus[key] = val === 'PENDING' ? 'pending' : 'approved';
    if (type === 'override' && (val === 'active' || val === 'skipped')) p.cellOverrides[key] = val;
    if (type === 'gig_approved') {
      if (!p.gigCounts[key]) p.gigCounts[key] = { approved: 0, pending: 0 };
      p.gigCounts[key].approved = Number(val) || 0;
    }
    if (type === 'gig_pending') {
      if (!p.gigCounts[key]) p.gigCounts[key] = { approved: 0, pending: 0 };
      p.gigCounts[key].pending = Number(val) || 0;
    }
    if (type === 'custom_gig') {
      try {
        const meta = JSON.parse(String(r.note || '{}'));
        p.customGigs.push({
          id: key,
          title: meta.title || 'Special Gig',
          category: meta.category || 'Chore Gigs',
          value: Number(meta.value) || 1,
          status: val === 'PENDING' ? 'pending' : 'approved',
          createdAt: String(r.updated_at || ''),
        });
      } catch (err) {}
    }
    if (type === 'lesson') {
      p.lessonStatus[key] = {
        status: val === 'PENDING' ? 'pending' : 'approved',
        updatedAt: String(r.updated_at || ''),
      };
    }
    if (type === 'celebrated_day') {
      const normalizedDay = normalizeDateCell(r.entry_key, ssTz);
      p.celebratedDays[normalizedDay] = val;
    }
  });

  let seenAnimations = [];
  let goals = [];
  getSheetRows(ss, 'Profile').forEach(r => {
    const key = String(r.key);
    if (key === 'seen_animations') {
      try {
        seenAnimations = JSON.parse(String(r.value || '[]'));
      } catch (err) {
        seenAnimations = [];
      }
    }
    if (key === 'goals') {
      try {
        goals = JSON.parse(String(r.value || '[]'));
      } catch (err) {
        goals = [];
      }
    }
  });

  return {
    config: cfg,
    chores,
    gigCategories,
    gigs,
    lessons,
    stays,
    progressByStay,
    goals,
    seenAnimations,
    syncedAt: new Date().toISOString(),
  };
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const token = (e && e.parameter && e.parameter.token) || '';
  if (token !== DEFAULT_TOKEN) {
    return jsonResponse({ ok: false, error: 'Invalid sync token' });
  }

  if (e.parameter.refreshCalendar === '1') {
    const cfgRows = getSheetRows(ss, 'Config');
    const cfg = {};
    cfgRows.forEach(r => (cfg[String(r.key)] = String(r.value)));
    refreshCalendarStays(
      ss,
      cfg.calendar_id || '1vr5ik21oh4jovkg4f2dkv72r0@group.calendar.google.com',
      cfg.calendar_event_name || 'Papa',
      cfg.timezone || 'America/Toronto'
    );
  }

  return jsonResponse({ ok: true, data: readFullState(ss) });
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const body = JSON.parse(e.postData.contents || '{}');
  if ((body.token || '') !== DEFAULT_TOKEN) {
    return jsonResponse({ ok: false, error: 'Invalid sync token' });
  }

  const state = body.state;
  if (!state) return jsonResponse({ ok: false, error: 'Missing state' });

  const nowIso = new Date().toISOString();
  const c = state.config;

  writeSheetTable(
    ss,
    'Config',
    ['key', 'value', 'description'],
    [
      ['child_name', c.childName, 'Child display name'],
      ['pet_name', c.petName, 'Cat name for daily chore'],
      ['papa_pin', String(c.papaPin), '4-digit PIN for Papa Mode'],
      ['calendar_id', c.calendarId, 'Leon Google Calendar ID'],
      ['calendar_event_name', c.calendarEventName, 'Calendar event summary to sync'],
      ['timezone', c.timezone, 'Timezone for schedule calculation'],
    ]
  );

  writeSheetTable(
    ss,
    'Chores',
    ['id', 'title', 'highlight_word', 'icon', 'schedule_rule', 'active', 'sort_order'],
    (state.chores || []).map((ch, idx) => [
      ch.id,
      ch.title,
      ch.highlightWord || '',
      ch.icon,
      ch.scheduleRule,
      ch.active ? 'TRUE' : 'FALSE',
      String(ch.sortOrder || idx + 1),
    ])
  );

  writeSheetTable(
    ss,
    'GigCategories',
    ['id', 'name', 'icon', 'color', 'sort_order'],
    (state.gigCategories || []).map((cat, idx) => [
      cat.id,
      cat.name,
      cat.icon,
      cat.color,
      String(cat.sortOrder || idx + 1),
    ])
  );

  writeSheetTable(
    ss,
    'Gigs',
    ['id', 'title', 'category', 'icon', 'value', 'active', 'sort_order'],
    (state.gigs || []).map((g, idx) => [
      g.id,
      g.title,
      g.category,
      g.icon,
      String(g.value || 1),
      g.active ? 'TRUE' : 'FALSE',
      String(g.sortOrder || idx + 1),
    ])
  );

  writeSheetTable(
    ss,
    'Lessons',
    ['id', 'category', 'title', 'icon', 'description', 'active', 'sort_order'],
    (state.lessons || []).map((l, idx) => [
      l.id,
      l.category,
      l.title,
      l.icon,
      l.description,
      l.active ? 'TRUE' : 'FALSE',
      String(l.sortOrder || idx + 1),
    ])
  );

  writeSheetTable(
    ss,
    'Stays',
    [
      'stay_id',
      'start_date',
      'end_date',
      'start_iso',
      'end_iso',
      'label',
      'arrival_afternoon',
      'morning_departure',
      'paid_out',
      'paid_amount',
      'paid_at',
    ],
    (state.stays || []).map(s => [
      s.stayId,
      s.startDate,
      s.endDate,
      s.startIso,
      s.endIso,
      s.label,
      s.arrivalAfternoon ? 'TRUE' : 'FALSE',
      s.morningDeparture ? 'TRUE' : 'FALSE',
      s.paidOut ? 'TRUE' : 'FALSE',
      s.paidAmount !== undefined ? String(s.paidAmount) : '',
      s.paidAt || '',
    ])
  );

  const progressRows = [];
  const byStay = state.progressByStay || {};
  Object.keys(byStay).forEach(sid => {
    const p = byStay[sid];
    Object.keys(p.choreStatus || {}).forEach(k => {
      const st = p.choreStatus[k];
      if (st) progressRows.push([sid, k, 'chore', st.toUpperCase(), '', nowIso]);
    });
    Object.keys(p.cellOverrides || {}).forEach(k => {
      if (p.cellOverrides[k]) progressRows.push([sid, k, 'override', p.cellOverrides[k], '', nowIso]);
    });
    Object.keys(p.gigCounts || {}).forEach(k => {
      const gc = p.gigCounts[k];
      if (gc && gc.approved > 0) progressRows.push([sid, k, 'gig_approved', String(gc.approved), '', nowIso]);
      if (gc && gc.pending > 0) progressRows.push([sid, k, 'gig_pending', String(gc.pending), '', nowIso]);
    });
    (p.customGigs || []).forEach(cg => {
      progressRows.push([
        sid,
        cg.id,
        'custom_gig',
        (cg.status || 'pending').toUpperCase(),
        JSON.stringify({ title: cg.title, category: cg.category, value: cg.value }),
        cg.createdAt || nowIso,
      ]);
    });
    Object.keys(p.lessonStatus || {}).forEach(k => {
      const ls = p.lessonStatus[k];
      if (ls && ls.status) {
        progressRows.push([sid, k, 'lesson', ls.status.toUpperCase(), '', ls.updatedAt || nowIso]);
      }
    });
    Object.keys(p.celebratedDays || {}).forEach(d => {
      if (p.celebratedDays[d]) progressRows.push([sid, d, 'celebrated_day', p.celebratedDays[d], '', nowIso]);
    });
  });

  writeSheetTable(
    ss,
    'Progress',
    ['stay_id', 'entry_key', 'entry_type', 'value', 'note', 'updated_at'],
    progressRows
  );

  writeSheetTable(
    ss,
    'Profile',
    ['key', 'value', 'updated_at'],
    [
      ['seen_animations', JSON.stringify(state.seenAnimations || []), nowIso],
      ['goals', JSON.stringify(state.goals || []), nowIso],
    ]
  );

  return jsonResponse({ ok: true, syncedAt: nowIso });
}
