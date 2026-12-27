import React, { useEffect, useRef, useState } from 'react';
import { Delete, Lock, X } from 'lucide-react';

interface PapaPinModalProps {
  expectedPin: string;
  reason?: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const PapaPinModal: React.FC<PapaPinModalProps> = ({
  expectedPin,
  reason,
  onSuccess,
  onClose,
}) => {
  const [digits, setDigits] = useState('');
  const [error, setError] = useState(false);
  const submittedRef = useRef(false);

  const pushDigit = (d: string) => {
    if (submittedRef.current || digits.length >= 4) return;
    setError(false);
    const next = digits + d;
    setDigits(next);
    if (next.length === 4) {
      if (next === expectedPin) {
        submittedRef.current = true;
        setTimeout(() => onSuccess(), 80);
      } else {
        setError(true);
        setTimeout(() => setDigits(''), 420);
      }
    }
  };

  const backspace = () => {
    setError(false);
    setDigits(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        pushDigit(e.key);
      } else if (e.key === 'Backspace') {
        backspace();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enter Papa PIN"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border-2 border-indigo-100 animate-pop">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-indigo-950">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="font-display text-xl font-bold">Enter Papa PIN</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500"
            aria-label="Close PIN pad"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {reason && <p className="text-xs font-bold text-slate-500 mb-4">{reason}</p>}

        <div className="flex justify-center gap-4 my-4">
          {[0, 1, 2, 3].map(i => {
            const filled = digits.length > i;
            return (
              <div
                key={i}
                className={`w-5 h-5 rounded-full border-2 transition-all ${
                  error
                    ? 'bg-rose-500 border-rose-600 scale-110'
                    : filled
                    ? 'bg-indigo-600 border-indigo-700 scale-110'
                    : 'bg-slate-100 border-slate-300'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-center text-xs font-extrabold text-rose-600 mb-2">
            Oops, wrong PIN! Try again.
          </p>
        )}

        <div className="grid grid-cols-3 gap-2.5 mt-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(n => (
            <button
              key={n}
              type="button"
              onClick={() => pushDigit(n)}
              className="btn-3d h-14 rounded-2xl bg-slate-100 hover:bg-indigo-50 active:bg-indigo-100 border-b-4 border-slate-300 font-display text-2xl font-bold text-indigo-950"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setDigits('')}
            className="btn-3d h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 border-b-4 border-slate-300 text-xs font-black text-slate-600"
          >
            CLEAR
          </button>
          <button
            type="button"
            onClick={() => pushDigit('0')}
            className="btn-3d h-14 rounded-2xl bg-slate-100 hover:bg-indigo-50 border-b-4 border-slate-300 font-display text-2xl font-bold text-indigo-950"
          >
            0
          </button>
          <button
            type="button"
            onClick={backspace}
            aria-label="Backspace"
            className="btn-3d h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 border-b-4 border-slate-300 flex items-center justify-center text-slate-700"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        {expectedPin === '1234' && (
          <p className="text-center text-[11px] font-bold text-slate-400 mt-4">
            Default PIN is 1234 (changeable in Papa Manage → Settings)
          </p>
        )}
      </div>
    </div>
  );
};
