import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Calendar,
  Check,
  Cloud,
  Copy,
  ExternalLink,
  Plus,
  QrCode,
  RefreshCw,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import {
  AppState,
  ChoreItem,
  GigCategoryDef,
  GigItem,
  LessonCategory,
  PapaLesson,
  PapaStay,
  ScheduleRule,
} from '../types';
import { APPS_SCRIPT_SOURCE } from '../utils/googleSheetsSync';
import { resolveGigCategories } from '../utils/schedule';

interface PapaManagerModalProps {
  state: AppState;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error' | 'local';
  syncMessage?: string;
  onUpdateState: (updater: (prev: AppState) => AppState) => void;
  onUpdateSyncConfig: (updater: (prev: AppState) => AppState) => void;
  onSyncNow: (pullCalendar?: boolean) => Promise<void>;
  onClose: () => void;
}

export const PapaManagerModal: React.FC<PapaManagerModalProps> = ({
  state,
  syncStatus,
  syncMessage,
  onUpdateState,
  onUpdateSyncConfig,
  onSyncNow,
  onClose,
}) => {
  const [tab, setTab] = useState<'sync' | 'chores' | 'gigs' | 'lessons' | 'stays'>('sync');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedTabletLink, setCopiedTabletLink] = useState(false);
  const [copiedPhoneLink, setCopiedPhoneLink] = useState(false);
  const [tabletQrUrl, setTabletQrUrl] = useState<string>('');
  const [phoneQrUrl, setPhoneQrUrl] = useState<string>('');

  const categories = resolveGigCategories(state);

  // New Chore
  const [newChoreTitle, setNewChoreTitle] = useState('');
  const [newChoreIcon, setNewChoreIcon] = useState('✨');
  const [newChoreRule, setNewChoreRule] = useState<ScheduleRule>('every_day');

  // New Gig Category
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('🚀');
  const [newCatColor, setNewCatColor] = useState<GigCategoryDef['color']>('sky');

  // New Gig (Default $1)
  const [newGigTitle, setNewGigTitle] = useState('');
  const [newGigIcon, setNewGigIcon] = useState('💵');
  const [newGigCat, setNewGigCat] = useState(categories[0]?.name || 'Chore Gigs');
  const [newGigValue, setNewGigValue] = useState(1);

  // New Lesson
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonCat, setNewLessonCat] = useState<LessonCategory>('Success');

  // New Stay
  const [newStayStart, setNewStayStart] = useState('');
  const [newStayEnd, setNewStayEnd] = useState('');

  const tabletPairingUrl = (() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href.split('?')[0].split('#')[0]);
    if (state.config.appsScriptUrl) {
      url.searchParams.set('syncUrl', state.config.appsScriptUrl);
      url.searchParams.set('token', state.config.syncToken);
    }
    return url.toString();
  })();

  const phonePairingUrl = (() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href.split('?')[0].split('#')[0]);
    url.searchParams.set('view', 'papa');
    if (state.config.appsScriptUrl) {
      url.searchParams.set('syncUrl', state.config.appsScriptUrl);
      url.searchParams.set('token', state.config.syncToken);
    }
    return url.toString();
  })();

  useEffect(() => {
    if (tabletPairingUrl) {
      QRCode.toDataURL(tabletPairingUrl, { width: 180, margin: 1 })
        .then(setTabletQrUrl)
        .catch(() => setTabletQrUrl(''));
    }
    if (phonePairingUrl) {
      QRCode.toDataURL(phonePairingUrl, { width: 180, margin: 1 })
        .then(setPhoneQrUrl)
        .catch(() => setPhoneQrUrl(''));
    }
  }, [tabletPairingUrl, phonePairingUrl]);

  const handleCopyAppsScript = async () => {
    await navigator.clipboard.writeText(APPS_SCRIPT_SOURCE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleCopyTabletLink = async () => {
    await navigator.clipboard.writeText(tabletPairingUrl);
    setCopiedTabletLink(true);
    setTimeout(() => setCopiedTabletLink(false), 2500);
  };

  const handleCopyPhoneLink = async () => {
    await navigator.clipboard.writeText(phonePairingUrl);
    setCopiedPhoneLink(true);
    setTimeout(() => setCopiedPhoneLink(false), 2500);
  };

  const addChore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChoreTitle.trim()) return;
    const item: ChoreItem = {
      id: `chore_${Date.now()}`,
      title: newChoreTitle.trim(),
      icon: newChoreIcon || '✨',
      scheduleRule: newChoreRule,
      active: true,
      sortOrder: state.chores.length + 1,
    };
    onUpdateState(prev => ({ ...prev, chores: [...prev.chores, item] }));
    setNewChoreTitle('');
  };

  const addCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const cat: GigCategoryDef = {
      id: `cat_${Date.now()}`,
      name: newCatName.trim(),
      icon: newCatIcon || '⭐',
      color: newCatColor,
      sortOrder: categories.length + 1,
    };
    onUpdateState(prev => ({ ...prev, gigCategories: [...(prev.gigCategories || []), cat] }));
    setNewGigCat(cat.name);
    setNewCatName('');
  };

  const addGig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGigTitle.trim()) return;
    const item: GigItem = {
      id: `gig_${Date.now()}`,
      title: newGigTitle.trim(),
      category: newGigCat || categories[0]?.name || 'Chore Gigs',
      icon: newGigIcon || '💵',
      value: Math.max(0.25, Number(newGigValue) || 1),
      active: true,
      sortOrder: state.gigs.length + 1,
    };
    onUpdateState(prev => ({ ...prev, gigs: [...prev.gigs, item] }));
    setNewGigTitle('');
    setNewGigValue(1);
  };

  const addLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLessonTitle.trim()) return;
    const item: PapaLesson = {
      id: `lesson_${Date.now()}`,
      category: newLessonCat,
      title: newLessonTitle.trim(),
      icon: newLessonCat === 'Success' ? '🚀' : newLessonCat === 'Smart' ? '💡' : '💗',
      description: 'Great job practicing this value!',
      active: true,
      sortOrder: state.lessons.length + 1,
    };
    onUpdateState(prev => ({ ...prev, lessons: [...prev.lessons, item] }));
    setNewLessonTitle('');
  };

  const addManualStay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStayStart || !newStayEnd || newStayEnd < newStayStart) return;
    const s = new Date(newStayStart + 'T12:00:00Z');
    const end = new Date(newStayEnd + 'T12:00:00Z');
    const fmt = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
    const stay: PapaStay = {
      stayId: `manual_${newStayStart}`,
      startDate: newStayStart,
      endDate: newStayEnd,
      startIso: `${newStayStart}T15:30:00`,
      endIso: `${newStayEnd}T08:30:00`,
      label: `${fmt.format(s)} – ${fmt.format(end)}`,
      arrivalAfternoon: true,
      morningDeparture: true,
    };
    onUpdateState(prev => ({ ...prev, stays: [...prev.stays, stay] }));
    setNewStayStart('');
    setNewStayEnd('');
  };

  const sheetUrl = `https://docs.google.com/spreadsheets/d/${state.config.spreadsheetId}/edit`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Papa Control Center"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
    >
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl border-2 border-indigo-100 overflow-hidden">
        <div className="bg-indigo-950 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">Papa Control Center</h2>
            <p className="text-xs font-bold text-indigo-200">
              Manage Must-Do Chores, Paid Gigs &amp; Categories ($ values), Lessons, Visits &amp; Sheets Sync
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-indigo-100"
            aria-label="Close Papa Control Center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="shrink-0 flex flex-wrap gap-1.5 px-4 py-2.5 bg-slate-100 border-b border-slate-200">
          {[
            { id: 'sync', label: '☁️ Sync & Phone QR' },
            { id: 'gigs', label: '💵 Paid Gigs & Categories' },
            { id: 'chores', label: '📋 Must-Do Checklist' },
            { id: 'lessons', label: '🔺 Papa’s Lessons' },
            { id: 'stays', label: '📅 Calendar Visits' },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold shrink-0 transition ${
                tab === t.id
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-600 hover:bg-white hover:text-indigo-950'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          {tab === 'sync' && (
            <div className="space-y-5">
              <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-200">
                <h3 className="font-display text-lg font-bold text-indigo-950 mb-2">
                  PIN &amp; Profile Settings
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-600 mb-1">
                      Papa 4-Digit PIN
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={state.config.papaPin}
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        onUpdateState(p => ({ ...p, config: { ...p.config, papaPin: val || '1234' } }));
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white border-2 border-slate-200 font-bold tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-600 mb-1">Child Name</label>
                    <input
                      type="text"
                      value={state.config.childName}
                      onChange={e =>
                        onUpdateState(p => ({
                          ...p,
                          config: { ...p.config, childName: e.target.value || 'Leon' },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border-2 border-slate-200 font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* QR Codes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-amber-50/70 rounded-2xl p-4 border-2 border-amber-200 flex items-center justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-indigo-950">
                      <Smartphone className="w-5 h-5 text-amber-600" />
                      <h3 className="font-display text-base font-bold">Papa’s Phone Approval UI</h3>
                    </div>
                    <p className="text-xs font-bold text-slate-600">
                      Scan with your phone to open the simplified mobile PIN approval inbox!
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyPhoneLink}
                      className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold"
                    >
                      {copiedPhoneLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedPhoneLink ? 'Copied!' : 'Copy Phone Link'}</span>
                    </button>
                  </div>
                  {phoneQrUrl && (
                    <img
                      src={phoneQrUrl}
                      alt="Papa Phone Approval QR Code"
                      className="w-28 h-28 rounded-2xl border-2 border-amber-300 bg-white p-1 shrink-0"
                    />
                  )}
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-200 flex items-center justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-indigo-950">
                      <QrCode className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-display text-base font-bold">Pixel Tablet / TV Board</h3>
                    </div>
                    <p className="text-xs font-bold text-slate-600">
                      Scan on the Pixel Tablet to open {state.config.childName}’s synced board!
                    </p>
                    <button
                      type="button"
                      onClick={handleCopyTabletLink}
                      className="btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold"
                    >
                      {copiedTabletLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedTabletLink ? 'Copied!' : 'Copy Board Link'}</span>
                    </button>
                  </div>
                  {tabletQrUrl && (
                    <img
                      src={tabletQrUrl}
                      alt="Tablet Pairing QR Code"
                      className="w-28 h-28 rounded-2xl border-2 border-slate-200 bg-white p-1 shrink-0"
                    />
                  )}
                </div>
              </div>

              {/* Google Sheets Sync */}
              <div className="bg-indigo-50/70 rounded-2xl p-4 border-2 border-indigo-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-display text-lg font-bold text-indigo-950">
                      Google Sheets + Leon Calendar Sync
                    </h3>
                  </div>
                  <a
                    href={sheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow"
                  >
                    <span>Open Your Google Sheet</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyAppsScript}
                    className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow"
                  >
                    {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCode ? 'Copied Code.gs!' : 'Copy Apps Script (Code.gs)'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                      Apps Script Web App URL
                    </label>
                    <input
                      type="url"
                      value={state.config.appsScriptUrl}
                      onChange={e =>
                        onUpdateSyncConfig(p => ({
                          ...p,
                          config: { ...p.config, appsScriptUrl: e.target.value.trim() },
                        }))
                      }
                      placeholder="https://script.google.com/macros/s/.../exec"
                      className="w-full px-3 py-2 rounded-xl bg-white border-2 border-indigo-200 text-xs font-bold focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                      Shared Secret Token
                    </label>
                    <input
                      type="text"
                      value={state.config.syncToken}
                      onChange={e =>
                        onUpdateSyncConfig(p => ({
                          ...p,
                          config: { ...p.config, syncToken: e.target.value.trim() },
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-white border-2 border-indigo-200 text-xs font-bold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!state.config.appsScriptUrl || syncStatus === 'syncing'}
                    onClick={() => onSyncNow(false)}
                    className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-extrabold shadow"
                  >
                    <RefreshCw className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                    <span>Sync Sheet Now</span>
                  </button>

                  <button
                    type="button"
                    disabled={!state.config.appsScriptUrl || syncStatus === 'syncing'}
                    onClick={() => onSyncNow(true)}
                    className="btn-3d inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold shadow"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Refresh "Papa" Dates from Calendar</span>
                  </button>

                  {syncMessage && (
                    <span className="text-xs font-bold text-indigo-900 ml-1">{syncMessage}</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PAID GIGS & DYNAMIC CATEGORIES */}
          {tab === 'gigs' && (
            <div className="space-y-5">
              {/* Add New Gig Category */}
              <div className="bg-indigo-50/70 rounded-2xl p-4 border-2 border-indigo-200 space-y-2.5">
                <h3 className="font-display text-base font-bold text-indigo-950">
                  Gig Categories (UI adapts automatically!)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <span
                      key={cat.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-indigo-200 text-xs font-extrabold text-indigo-950"
                    >
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </span>
                  ))}
                </div>
                <form onSubmit={addCategory} className="flex flex-wrap gap-2 pt-1">
                  <input
                    type="text"
                    value={newCatIcon}
                    onChange={e => setNewCatIcon(e.target.value)}
                    className="w-12 px-2 py-2 rounded-xl bg-white border border-indigo-200 text-center text-lg"
                  />
                  <input
                    type="text"
                    value={newCatName}
                    onChange={e => setNewCatName(e.target.value)}
                    placeholder="New category (e.g. Outdoor Gigs)..."
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-bold"
                  />
                  <select
                    value={newCatColor}
                    onChange={e => setNewCatColor(e.target.value as GigCategoryDef['color'])}
                    className="px-2.5 py-2 rounded-xl bg-white border border-indigo-200 text-xs font-extrabold"
                  >
                    <option value="emerald">Green</option>
                    <option value="indigo">Blue</option>
                    <option value="amber">Orange</option>
                    <option value="rose">Pink</option>
                    <option value="sky">Sky</option>
                    <option value="violet">Purple</option>
                  </select>
                  <button
                    type="submit"
                    className="btn-3d px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add Category
                  </button>
                </form>
              </div>

              {/* Edit Existing Gigs & $ Values */}
              <div className="space-y-2.5">
                {state.gigs.map(gig => (
                  <div
                    key={gig.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border-2 border-slate-200"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <input
                        type="text"
                        value={gig.icon}
                        onChange={e =>
                          onUpdateState(p => ({
                            ...p,
                            gigs: p.gigs.map(g => (g.id === gig.id ? { ...g, icon: e.target.value } : g)),
                          }))
                        }
                        className="w-11 h-10 text-center text-xl bg-white rounded-xl border border-slate-200"
                      />
                      <input
                        type="text"
                        value={gig.title}
                        onChange={e =>
                          onUpdateState(p => ({
                            ...p,
                            gigs: p.gigs.map(g => (g.id === gig.id ? { ...g, title: e.target.value } : g)),
                          }))
                        }
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 font-bold text-sm"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={gig.category}
                        onChange={e =>
                          onUpdateState(p => ({
                            ...p,
                            gigs: p.gigs.map(g => (g.id === gig.id ? { ...g, category: e.target.value } : g)),
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold"
                      >
                        {categories.map(c => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <div className="flex items-center bg-white border border-emerald-300 rounded-xl px-2">
                        <span className="text-xs font-black text-emerald-700">$</span>
                        <input
                          type="number"
                          min={0.25}
                          step={0.25}
                          value={gig.value}
                          onChange={e =>
                            onUpdateState(p => ({
                              ...p,
                              gigs: p.gigs.map(g =>
                                g.id === gig.id ? { ...g, value: Math.max(0.25, Number(e.target.value) || 1) } : g
                              ),
                            }))
                          }
                          className="w-14 py-1.5 text-xs font-black text-center focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateState(p => ({
                            ...p,
                            gigs: p.gigs.map(g => (g.id === gig.id ? { ...g, active: !g.active } : g)),
                          }))
                        }
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                          gig.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {gig.active ? 'Active' : 'Hidden'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Gig */}
              <form onSubmit={addGig} className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
                <input
                  type="text"
                  value={newGigIcon}
                  onChange={e => setNewGigIcon(e.target.value)}
                  className="w-12 px-2 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-center text-xl"
                />
                <input
                  type="text"
                  value={newGigTitle}
                  onChange={e => setNewGigTitle(e.target.value)}
                  placeholder="New Paid Gig..."
                  className="flex-1 min-w-[170px] px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm font-bold"
                />
                <select
                  value={newGigCat}
                  onChange={e => setNewGigCat(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold"
                >
                  {categories.map(c => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="flex items-center bg-slate-50 border-2 border-slate-200 rounded-xl px-2">
                  <span className="text-xs font-black text-emerald-700">$</span>
                  <input
                    type="number"
                    min={0.25}
                    step={0.25}
                    value={newGigValue}
                    onChange={e => setNewGigValue(Number(e.target.value))}
                    className="w-14 py-2 text-xs font-black text-center bg-transparent focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-3d px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Gig
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: MUST-DO CHORES */}
          {tab === 'chores' && (
            <div className="space-y-3">
              {state.chores.map(chore => (
                <div
                  key={chore.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200"
                >
                  <div className="flex items-center gap-2.5 flex-1 min-w-[220px]">
                    <input
                      type="text"
                      value={chore.icon}
                      onChange={e =>
                        onUpdateState(p => ({
                          ...p,
                          chores: p.chores.map(c => (c.id === chore.id ? { ...c, icon: e.target.value } : c)),
                        }))
                      }
                      className="w-12 h-11 text-center text-2xl bg-white rounded-xl border border-slate-200"
                    />
                    <input
                      type="text"
                      value={chore.title}
                      onChange={e =>
                        onUpdateState(p => ({
                          ...p,
                          chores: p.chores.map(c => (c.id === chore.id ? { ...c, title: e.target.value } : c)),
                        }))
                      }
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 font-bold text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={chore.scheduleRule}
                      onChange={e =>
                        onUpdateState(p => ({
                          ...p,
                          chores: p.chores.map(c =>
                            c.id === chore.id ? { ...c, scheduleRule: e.target.value as ScheduleRule } : c
                          ),
                        }))
                      }
                      className="px-2.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-extrabold"
                    >
                      <option value="every_day">Every Day</option>
                      <option value="skip_arrival_afternoon">Skip 3:30pm Arrival Day</option>
                      <option value="last_full_day">Last Full Day Only</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState(p => ({
                          ...p,
                          chores: p.chores.map(c => (c.id === chore.id ? { ...c, active: !c.active } : c)),
                        }))
                      }
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold ${
                        chore.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {chore.active ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                </div>
              ))}

              <form onSubmit={addChore} className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
                <input
                  type="text"
                  value={newChoreIcon}
                  onChange={e => setNewChoreIcon(e.target.value)}
                  className="w-12 px-2 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-center text-xl"
                />
                <input
                  type="text"
                  value={newChoreTitle}
                  onChange={e => setNewChoreTitle(e.target.value)}
                  placeholder="New must-do daily chore..."
                  className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm font-bold"
                />
                <select
                  value={newChoreRule}
                  onChange={e => setNewChoreRule(e.target.value as ScheduleRule)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold"
                >
                  <option value="every_day">Every Day</option>
                  <option value="skip_arrival_afternoon">Skip Arrival Afternoon</option>
                  <option value="last_full_day">Last Full Day Only</option>
                </select>
                <button
                  type="submit"
                  className="btn-3d px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Chore
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: LESSONS */}
          {tab === 'lessons' && (
            <div className="space-y-2.5">
              {state.lessons.map(lesson => (
                <div
                  key={lesson.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 border-2 border-slate-200"
                >
                  <div className="flex items-center gap-2 flex-1 min-w-[220px]">
                    <span className="text-xl">{lesson.icon}</span>
                    <input
                      type="text"
                      value={lesson.title}
                      onChange={e =>
                        onUpdateState(p => ({
                          ...p,
                          lessons: p.lessons.map(l => (l.id === lesson.id ? { ...l, title: e.target.value } : l)),
                        }))
                      }
                      className="w-44 px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={lesson.category}
                      onChange={e =>
                        onUpdateState(p => ({
                          ...p,
                          lessons: p.lessons.map(l =>
                            l.id === lesson.id ? { ...l, category: e.target.value as LessonCategory } : l
                          ),
                        }))
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold"
                    >
                      <option value="Success">Success (Top)</option>
                      <option value="Smart">Smart (Middle)</option>
                      <option value="Happy">Happy (Base)</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState(p => ({
                          ...p,
                          lessons: p.lessons.map(l => (l.id === lesson.id ? { ...l, active: !l.active } : l)),
                        }))
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                        lesson.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {lesson.active ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                </div>
              ))}

              <form onSubmit={addLesson} className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
                <select
                  value={newLessonCat}
                  onChange={e => setNewLessonCat(e.target.value as LessonCategory)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-xs font-extrabold"
                >
                  <option value="Success">Success (Top)</option>
                  <option value="Smart">Smart (Middle)</option>
                  <option value="Happy">Happy (Base)</option>
                </select>
                <input
                  type="text"
                  value={newLessonTitle}
                  onChange={e => setNewLessonTitle(e.target.value)}
                  placeholder="New pyramid lesson..."
                  className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 text-sm font-bold"
                />
                <button
                  type="submit"
                  className="btn-3d px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Lesson
                </button>
              </form>
            </div>
          )}

          {/* TAB 5: CALENDAR STAYS */}
          {tab === 'stays' && (
            <div className="space-y-3">
              <form
                onSubmit={addManualStay}
                className="flex flex-wrap items-end gap-2 p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200"
              >
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={newStayStart}
                    onChange={e => setNewStayStart(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">End Date</label>
                  <input
                    type="date"
                    value={newStayEnd}
                    onChange={e => setNewStayEnd(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-3d px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Custom Visit
                </button>
              </form>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {[...state.stays]
                  .sort((a, b) => a.startDate.localeCompare(b.startDate))
                  .map(stay => (
                    <div
                      key={stay.stayId}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200"
                    >
                      <div>
                        <div className="font-extrabold text-sm text-indigo-950">{stay.label}</div>
                        <div className="text-[11px] font-bold text-slate-500">
                          {stay.startDate} → {stay.endDate}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={stay.arrivalAfternoon}
                            onChange={e =>
                              onUpdateState(p => ({
                                ...p,
                                stays: p.stays.map(s =>
                                  s.stayId === stay.stayId ? { ...s, arrivalAfternoon: e.target.checked } : s
                                ),
                              }))
                            }
                          />
                          3:30pm Arrival
                        </label>
                        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={stay.morningDeparture}
                            onChange={e =>
                              onUpdateState(p => ({
                                ...p,
                                stays: p.stays.map(s =>
                                  s.stayId === stay.stayId ? { ...s, morningDeparture: e.target.checked } : s
                                ),
                              }))
                            }
                          />
                          8:30am Drop-off
                        </label>
                        {stay.stayId.startsWith('manual_') && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateState(p => ({
                                ...p,
                                stays: p.stays.filter(s => s.stayId !== stay.stayId),
                              }))
                            }
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
