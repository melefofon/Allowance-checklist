import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Shuffle, Sparkles, X } from 'lucide-react';
import { ChoreItem } from '../types';
import { playAnimationSound, playVictoryFanfare } from '../utils/sounds';

export interface FinaleSceneDef {
  id: string;
  name: string;
  emoji: string;
  headline: string;
  subline: string;
}

export const FINALE_SCENES: FinaleSceneDef[] = [
  {
    id: 'train',
    name: 'Checklist Express Train',
    emoji: '🚂',
    headline: 'ALL ABOARD! CHORES HAULED AWAY!',
    subline: 'The Checklist Express loaded up every single chore and steamed off!',
  },
  {
    id: 'cat_lick',
    name: 'Giant Moustachio Lick-Up',
    emoji: '🐱',
    headline: 'SLUUURP! MOUSTACHIO ATE THE LIST!',
    subline: 'Moustachio licked every chore right off the screen—purr-fect job!',
  },
  {
    id: 'rocket',
    name: 'Space Cargo Blastoff',
    emoji: '🚀',
    headline: '3... 2... 1... CHORE BLASTOFF!',
    subline: 'Today’s checklist just rocketed straight into outer space!',
  },
  {
    id: 'ufo',
    name: 'Alien UFO Tractor Beam',
    emoji: '🛸',
    headline: 'ZAP! ABDUCTED BY ALIENS!',
    subline: 'A friendly UFO beamed up all your finished chores into hyperspace!',
  },
  {
    id: 'trex',
    name: 'Hungry T-Rex Chomp',
    emoji: '🦖',
    headline: 'CHOMP! DINO-MITE FINISH!',
    subline: 'Rexy gobbled up every single item on today’s checklist!',
  },
  {
    id: 'claw',
    name: 'Giant Arcade Claw Prize',
    emoji: '🏗️',
    headline: 'JACKPOT! PRIZE CLAW WINNER!',
    subline: 'The Giant Arcade Claw scooped up all your chores for a Gold Star!',
  },
];

export function pickNextFinaleScene(seenIds: string[]): string {
  const unseen = FINALE_SCENES.filter(s => !seenIds.includes(s.id));
  if (unseen.length > 0) return unseen[0].id;
  const lastId = seenIds[seenIds.length - 1];
  const idx = FINALE_SCENES.findIndex(s => s.id === lastId);
  return FINALE_SCENES[(idx + 1) % FINALE_SCENES.length].id;
}

interface DailyFinaleModalProps {
  sceneId: string;
  completedChores: ChoreItem[];
  dayLabel: string;
  childName: string;
  papaUnlocked: boolean;
  muted: boolean;
  onSwitchScene: (nextSceneId: string) => void;
  onClose: () => void;
}

export const DailyFinaleModal: React.FC<DailyFinaleModalProps> = ({
  sceneId,
  completedChores,
  dayLabel,
  childName,
  papaUnlocked,
  muted,
  onSwitchScene,
  onClose,
}) => {
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(0);
  const [runKey, setRunKey] = useState(0);

  const scene = FINALE_SCENES.find(s => s.id === sceneId) ?? FINALE_SCENES[0];

  useEffect(() => {
    setPhase(0);
    playAnimationSound(scene.id, muted);

    const t1 = window.setTimeout(() => setPhase(1), 250);
    const t2 = window.setTimeout(() => setPhase(2), 1550);
    const t3 = window.setTimeout(() => {
      setPhase(3);
      playVictoryFanfare(muted);
      confetti({ particleCount: 110, spread: 90, origin: { y: 0.6 } });
    }, 2850);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [scene.id, runKey, muted]);

  const handleNextPreview = () => {
    const idx = FINALE_SCENES.findIndex(s => s.id === scene.id);
    const next = FINALE_SCENES[(idx + 1) % FINALE_SCENES.length];
    onSwitchScene(next.id);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Daily Checklist Complete Super Animation"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
    >
      <div className="relative bg-gradient-to-b from-indigo-950 via-violet-950 to-slate-950 text-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl border-2 border-amber-300/70">
        <div className="flex items-center justify-between px-5 py-3.5 bg-indigo-950/80 border-b border-indigo-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <span className="font-display font-bold text-base sm:text-lg text-amber-200">
              {dayLabel} Complete! • Scene: {scene.emoji} {scene.name}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close celebration"
            className="p-2 rounded-xl bg-indigo-900 hover:bg-indigo-800 text-indigo-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative h-72 sm:h-80 w-full overflow-hidden flex flex-col items-center justify-center px-4 select-none">
          <div className="absolute inset-0 pointer-events-none opacity-45">
            <div className="absolute top-6 left-10 text-lg animate-pulse">✨</div>
            <div className="absolute top-12 right-16 text-xl animate-pulse">⭐</div>
            <div className="absolute bottom-16 left-20 text-sm animate-pulse">✨</div>
            <div className="absolute top-24 left-1/2 text-base animate-pulse">🌟</div>
          </div>

          {scene.id === 'train' && (
            <div className="relative w-full h-full flex flex-col justify-end pb-8">
              <div
                className="flex items-center justify-center gap-2.5 sm:gap-3 mb-3 transition-all duration-1000 ease-in-out"
                style={{
                  transform:
                    phase === 0
                      ? 'translate(0px, -24px)'
                      : phase === 1
                      ? 'translate(0px, 22px) scale(0.88)'
                      : 'translate(-120vw, 22px) scale(0.88)',
                }}
              >
                {completedChores.map(c => (
                  <div
                    key={c.id}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white text-slate-900 border-2 border-emerald-400 shadow-lg flex flex-col items-center justify-center"
                  >
                    <span className="text-2xl sm:text-3xl">{c.icon}</span>
                    <span className="text-[10px] font-black text-emerald-700">✓ DONE</span>
                  </div>
                ))}
              </div>
              <div
                className="flex items-end justify-center gap-1 transition-transform duration-1000 ease-in-out"
                style={{
                  transform:
                    phase === 0
                      ? 'translateX(110vw)'
                      : phase === 1
                      ? 'translateX(0px)'
                      : 'translateX(-120vw)',
                }}
              >
                <div className="relative flex items-end">
                  <div className="absolute -top-9 left-3 text-2xl animate-bounce">💨</div>
                  <div className="w-24 h-16 bg-gradient-to-r from-rose-600 to-red-500 rounded-l-2xl rounded-tr-xl border-2 border-amber-300 flex items-center justify-center shadow-xl">
                    <span className="text-4xl">🚂</span>
                  </div>
                </div>
                {completedChores.map(c => (
                  <div
                    key={c.id}
                    className="w-16 sm:w-18 h-10 bg-amber-400 border-2 border-amber-200 rounded-b-xl flex items-center justify-around px-1 shadow-md"
                  >
                    <div className="w-4 h-4 rounded-full bg-slate-900 border-2 border-slate-400 translate-y-4" />
                    <div className="w-4 h-4 rounded-full bg-slate-900 border-2 border-slate-400 translate-y-4" />
                  </div>
                ))}
              </div>
              <div className="w-full h-2.5 bg-slate-600 border-t-2 border-slate-300 mt-3 rounded" />
            </div>
          )}

          {scene.id === 'cat_lick' && (
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <div
                className="flex items-center justify-center gap-3 transition-all duration-700 ease-in"
                style={{
                  transform: phase < 2 ? 'translateY(-22px) scale(1)' : 'translateY(85px) scale(0.15)',
                  opacity: phase >= 3 ? 0 : 1,
                }}
              >
                {completedChores.map(c => (
                  <div
                    key={c.id}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white text-slate-900 border-2 border-pink-300 shadow-lg flex flex-col items-center justify-center"
                  >
                    <span className="text-2xl sm:text-3xl">{c.icon}</span>
                    <span className="text-[10px] font-black text-emerald-600">YUM!</span>
                  </div>
                ))}
              </div>
              <div
                className="w-24 rounded-t-full bg-gradient-to-t from-rose-500 to-pink-400 border-4 border-rose-200 transition-all duration-500"
                style={{ height: phase === 1 ? '135px' : '0px', opacity: phase === 1 ? 1 : 0 }}
              />
              <div
                className="absolute -bottom-3 flex flex-col items-center transition-transform duration-500"
                style={{ transform: phase === 0 ? 'translateY(80px)' : 'translateY(0px) scale(1.1)' }}
              >
                <div className="text-7xl sm:text-8xl drop-shadow-2xl">{phase >= 2 ? '😻' : '🐱'}</div>
                {phase >= 2 && (
                  <span className="font-display font-bold text-sm bg-pink-500 text-white px-3 py-0.5 rounded-full -mt-2 shadow">
                    PURRRRRR! 💖
                  </span>
                )}
              </div>
            </div>
          )}

          {scene.id === 'rocket' && (
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <div
                className="flex items-center justify-center gap-3 transition-all duration-700"
                style={{
                  transform: phase === 0 ? 'scale(1)' : 'scale(0.15) translateY(20px)',
                  opacity: phase === 0 ? 1 : 0,
                }}
              >
                {completedChores.map(c => (
                  <div
                    key={c.id}
                    className="w-14 h-14 rounded-2xl bg-white text-slate-900 border-2 border-sky-400 flex items-center justify-center text-3xl shadow-lg"
                  >
                    {c.icon}
                  </div>
                ))}
              </div>
              <div
                className="flex flex-col items-center transition-all duration-1000 ease-in"
                style={{
                  transform: phase < 2 ? 'translateY(10px) scale(1.15)' : 'translateY(-110vh) scale(1.3)',
                }}
              >
                <div className="text-7xl sm:text-8xl">🚀</div>
                {phase >= 1 && <div className="text-4xl -mt-2 animate-bounce">🔥🔥</div>}
              </div>
            </div>
          )}

          {scene.id === 'ufo' && (
            <div className="relative w-full h-full flex flex-col items-center justify-between py-5">
              <div
                className="z-10 text-6xl sm:text-7xl transition-all duration-700"
                style={{
                  transform:
                    phase === 0
                      ? 'translateX(-80vw)'
                      : phase < 3
                      ? 'translateX(0px)'
                      : 'translateX(90vw) scale(0.5)',
                }}
              >
                🛸
              </div>
              <div
                className="absolute top-16 w-72 h-48 bg-gradient-to-b from-emerald-400/55 to-cyan-300/10 transition-opacity duration-500 pointer-events-none"
                style={{
                  clipPath: 'polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)',
                  opacity: phase === 1 || phase === 2 ? 1 : 0,
                }}
              />
              <div
                className="flex items-center justify-center gap-3 transition-all duration-1000"
                style={{
                  transform:
                    phase < 2
                      ? 'translateY(0px) rotate(0deg) scale(1)'
                      : 'translateY(-155px) rotate(360deg) scale(0.1)',
                  opacity: phase >= 2 ? 0 : 1,
                }}
              >
                {completedChores.map(c => (
                  <div
                    key={c.id}
                    className="w-14 h-14 rounded-2xl bg-white text-slate-900 border-2 border-emerald-400 flex items-center justify-center text-3xl shadow-lg"
                  >
                    {c.icon}
                  </div>
                ))}
              </div>
            </div>
          )}

          {scene.id === 'trex' && (
            <div className="relative w-full h-full flex items-center justify-center">
              <div
                className="flex items-center justify-center gap-3 transition-all duration-700"
                style={{
                  transform: phase < 2 ? 'scale(1)' : 'scale(0)',
                  opacity: phase < 2 ? 1 : 0,
                }}
              >
                {completedChores.map(c => (
                  <div
                    key={c.id}
                    className="w-14 h-14 rounded-2xl bg-white text-slate-900 border-2 border-lime-400 flex items-center justify-center text-3xl shadow-lg"
                  >
                    {c.icon}
                  </div>
                ))}
              </div>
              <div
                className="absolute text-7xl sm:text-8xl transition-all duration-1000 ease-in-out"
                style={{
                  transform:
                    phase === 0
                      ? 'translateX(90vw)'
                      : phase === 1
                      ? 'translateX(20px) rotate(-8deg)'
                      : 'translateX(0px) scale(1.25)',
                }}
              >
                🦖
              </div>
            </div>
          )}

          {scene.id === 'claw' && (
            <div className="relative w-full h-full flex flex-col items-center justify-between pb-8">
              <div
                className="flex flex-col items-center transition-all duration-700"
                style={{
                  transform:
                    phase === 0 ? 'translateY(-90px)' : phase === 1 ? 'translateY(25px)' : 'translateY(-130px)',
                }}
              >
                <div className="w-1.5 h-24 bg-slate-300" />
                <div className="text-5xl -mt-2">🪝</div>
              </div>
              <div
                className="flex items-center justify-center gap-2.5 transition-all duration-700"
                style={{
                  transform: phase < 2 ? 'translateY(0px) scale(1)' : 'translateY(-190px) scale(0.35)',
                  opacity: phase >= 3 ? 0 : 1,
                }}
              >
                {completedChores.map(c => (
                  <div
                    key={c.id}
                    className="w-14 h-14 rounded-2xl bg-white text-slate-900 border-2 border-amber-400 flex items-center justify-center text-3xl shadow-lg"
                  >
                    {c.icon}
                  </div>
                ))}
              </div>
            </div>
          )}

          {phase === 3 && (
            <div className="absolute inset-0 bg-indigo-950/70 backdrop-blur-[2px] flex flex-col items-center justify-center text-center px-6 animate-pop">
              <div className="text-6xl mb-2">{scene.emoji}🌟</div>
              <h3 className="font-display text-2xl sm:text-4xl font-bold text-amber-300 drop-shadow">
                {scene.headline}
              </h3>
              <p className="text-sm sm:text-base font-bold text-indigo-100 mt-2 max-w-md">
                {scene.subline} Way to go, {childName}—now pick some Paid Gigs to earn money!
              </p>
            </div>
          )}
        </div>

        <div className="px-5 py-4 bg-indigo-950 border-t border-indigo-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunKey(k => k + 1)}
              className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-indigo-100 text-xs sm:text-sm font-extrabold"
            >
              <RotateCcw className="w-4 h-4" /> Replay
            </button>

            {papaUnlocked && (
              <button
                type="button"
                onClick={handleNextPreview}
                className="btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-xs sm:text-sm font-extrabold"
              >
                <Shuffle className="w-4 h-4" /> Preview Next Scene
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-3d px-6 py-2.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 font-display font-bold text-base shadow-lg"
          >
            Awesome! 🎉
          </button>
        </div>
      </div>
    </div>
  );
};
