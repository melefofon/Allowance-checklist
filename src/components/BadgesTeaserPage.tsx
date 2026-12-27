import React from 'react';
import { ArrowLeft, Lock, Sparkles, Zap } from 'lucide-react';

interface TeaserBadge {
  id: string;
  title: string;
  powerUp: string;
  icon: string;
  description: string;
  gradient: string;
  border: string;
  pill: string;
}

const TEASER_BADGES: TeaserBadge[] = [
  {
    id: 'brain_multiplier',
    title: 'Brainiac Boost',
    powerUp: '1.5× Brain Gigs',
    icon: '🧠',
    description: 'Complete 3 Brain Gigs in a visit to boost your Brain Gig payouts by 1.5×!',
    gradient: 'from-indigo-600/20 via-blue-500/15 to-cyan-500/20',
    border: 'border-indigo-300',
    pill: 'bg-indigo-600 text-white',
  },
  {
    id: 'chore_double',
    title: 'Super Helper Token',
    powerUp: '2× Next Chore Gig',
    icon: '⚡',
    description: 'Finish every Daily Checklist on time to unlock a Double-Pay Chore Gig token!',
    gradient: 'from-emerald-500/20 via-teal-500/15 to-lime-500/20',
    border: 'border-emerald-300',
    pill: 'bg-emerald-600 text-white',
  },
  {
    id: 'creator_bonus',
    title: 'Master Creator',
    powerUp: '+$2 Bonus',
    icon: '🎨',
    description: 'Complete 3 Creative Gigs (Lego, drawings, building) in one visit for a $2 bonus!',
    gradient: 'from-amber-500/20 via-orange-500/15 to-yellow-500/20',
    border: 'border-amber-300',
    pill: 'bg-amber-500 text-slate-950',
  },
  {
    id: 'triple_threat',
    title: 'Triple Threat',
    powerUp: '1.25× Whole Visit!',
    icon: '🏆',
    description: 'Complete at least one Gig in EVERY category during a visit to multiply your whole payout!',
    gradient: 'from-fuchsia-600/20 via-purple-500/15 to-pink-500/20',
    border: 'border-fuchsia-300',
    pill: 'bg-fuchsia-600 text-white',
  },
  {
    id: 'perfect_streak',
    title: 'Unstoppable Streak',
    powerUp: '+$3 Streak Bonus',
    icon: '🔥',
    description: 'Unlock your payout 2 visits in a row without missing a single checklist item!',
    gradient: 'from-rose-500/20 via-orange-500/15 to-amber-500/20',
    border: 'border-rose-300',
    pill: 'bg-rose-600 text-white',
  },
  {
    id: 'moustachio_vip',
    title: "Moustachio's VIP",
    powerUp: 'Secret Cat Animation',
    icon: '🐱',
    description: 'Feed Moustachio every single day for 3 visits to unlock a secret golden cat animation!',
    gradient: 'from-sky-500/20 via-indigo-500/15 to-violet-500/20',
    border: 'border-sky-300',
    pill: 'bg-sky-600 text-white',
  },
  {
    id: 'early_bird',
    title: 'Early Bird',
    powerUp: '+$1 Fast Finish',
    icon: '🌅',
    description: 'Finish all morning chores before 10:00 AM to snag a surprise $1 speed bonus!',
    gradient: 'from-yellow-400/25 via-amber-400/15 to-orange-400/20',
    border: 'border-yellow-300',
    pill: 'bg-yellow-400 text-slate-950',
  },
  {
    id: 'mystery_gold',
    title: 'Mystery Golden Badge',
    powerUp: '??? Secret Power',
    icon: '👑',
    description: 'A top-secret multiplier badge unlocked only by Papa for legendary effort!',
    gradient: 'from-slate-800/15 via-amber-500/20 to-slate-800/15',
    border: 'border-amber-400',
    pill: 'bg-slate-900 text-amber-300',
  },
];

export const BadgesTeaserPage: React.FC<{ childName: string; onBackToBoard: () => void }> = ({
  childName,
  onBackToBoard,
}) => {
  return (
    <div className="space-y-6">
      {/* Hero Teaser Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-fuchsia-950 text-white p-6 sm:p-8 shadow-2xl border-2 border-amber-300/60">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider shadow">
              <Sparkles className="w-3.5 h-3.5" /> Coming Soon — Sneak Peek!
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Power-Up Badges &amp; Multipliers!
            </h2>
            <p className="text-sm sm:text-base font-bold text-indigo-100 leading-relaxed">
              Soon, {childName}, you’ll be able to earn collectible Power-Up Badges that multiply your Gig
              earnings, add bonus cash, and unlock secret Super Animations! Here’s a preview of what’s
              coming next:
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToBoard}
            className="btn-3d inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-indigo-950 font-display font-bold text-base shadow-lg hover:bg-indigo-50"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Quest Board</span>
          </button>
        </div>
      </section>

      {/* Collectible Teaser Badge Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {TEASER_BADGES.map(badge => (
          <div
            key={badge.id}
            className={`relative rounded-3xl p-5 bg-gradient-to-br ${badge.gradient} bg-white border-2 ${badge.border} shadow-lg flex flex-col justify-between overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="w-16 h-16 rounded-2xl bg-white/90 border-2 border-white shadow flex items-center justify-center text-4xl select-none">
                {badge.icon}
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 text-amber-300 text-[10px] font-black uppercase tracking-wider">
                <Lock className="w-3 h-3" /> Coming Soon
              </span>
            </div>

            <div className="space-y-2">
              <div className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black ${badge.pill} shadow-sm`}>
                <Zap className="w-3.5 h-3.5" />
                <span>{badge.powerUp}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-indigo-950 leading-tight">
                {badge.title}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-slate-600 leading-snug">
                {badge.description}
              </p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
