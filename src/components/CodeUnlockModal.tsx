import React, { useState, useRef, useEffect } from 'react';
import { Lock, ArrowRight, X, AlertCircle, Sparkles } from 'lucide-react';
import { ProjectTeam } from '../data/projectsData';
import { BotanicalLotusCorner } from './BioDecor';

interface CodeUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  teams: ProjectTeam[];
  onTeamUnlocked: (team: ProjectTeam) => void;
  onExploreSdgs: () => void;
}

export const CodeUnlockModal: React.FC<CodeUnlockModalProps> = ({
  isOpen,
  onClose,
  teams,
  onTeamUnlocked,
  onExploreSdgs,
}) => {
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '']);
      setErrorMsg(null);
      setTimeout(() => {
        inputRefs[0].current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleInputChange = (index: number, val: string) => {
    setErrorMsg(null);
    const cleaned = val.toUpperCase().replace(/[^A-Z0-9]/g, '');

    if (cleaned.length <= 1) {
      const newDigits = [...digits];
      newDigits[index] = cleaned;
      setDigits(newDigits);

      if (cleaned && index < 3) {
        inputRefs[index + 1].current?.focus();
      }
    } else if (cleaned.length === 4) {
      const newDigits = cleaned.split('').slice(0, 4);
      setDigits(newDigits);
      inputRefs[3].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
    if (e.key === 'Enter') {
      handleUnlock();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (pasted.length >= 4) {
      const newDigits = pasted.slice(0, 4).split('');
      setDigits(newDigits);
      inputRefs[3].current?.focus();
    }
  };

  const handleUnlock = () => {
    const code = digits.join('').toUpperCase();
    if (code.length < 4) {
      setErrorMsg('Please enter all 4 letters of the team booth code.');
      return;
    }

    const matchedTeam = teams.find(t => t.code.toUpperCase() === code);
    if (matchedTeam) {
      onTeamUnlocked(matchedTeam);
      onClose();
    } else {
      setErrorMsg(`No team found with code "${code}". Please check the booth card.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020E0B]/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm bg-gradient-to-b from-[#07271F] to-[#041813] rounded-3xl p-6 sm:p-7 text-center border border-emerald-400/35 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
        <BotanicalLotusCorner className="absolute -bottom-8 -right-8 w-32 h-32 opacity-25 pointer-events-none" flipX />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="relative z-10 ml-auto flex items-center justify-center w-8 h-8 text-emerald-200/75 hover:text-white rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Lock Badge */}
        <div className="relative z-10 w-16 h-16 mx-auto -mt-2 rounded-2xl bg-emerald-400/15 border border-emerald-400/40 flex items-center justify-center mb-4 shadow-[0_0_24px_rgba(16,185,129,0.25)]">
          <Lock className="w-7 h-7 text-emerald-300" />
        </div>

        <div className="relative z-10">
          <p className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.2em] text-amber-300 font-semibold mb-1">
            <Sparkles className="w-3 h-3" />
            <span>Instant Booth Pass</span>
          </p>
          <h3 className="font-display text-2xl font-bold text-[#F4FBF7] mb-1">
            Enter Team Code
          </h3>
          <p className="text-xs text-emerald-100/75 mb-6">
            Type any team&apos;s 4-letter pass to inspect their model &amp; rate
          </p>
        </div>

        {/* 4 Inputs */}
        <div className="relative z-10 flex justify-center gap-2.5 sm:gap-3 mb-4" onPaste={handlePaste}>
          {[0, 1, 2, 3].map((idx) => (
            <input
              key={idx}
              ref={inputRefs[idx]}
              type="text"
              maxLength={1}
              value={digits[idx]}
              onChange={(e) => handleInputChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-mono font-extrabold text-white bg-[#031612] border-2 border-emerald-400/35 focus:border-amber-400 focus:bg-[#041D17] focus:shadow-[0_0_18px_rgba(251,191,36,0.25)] rounded-xl outline-none transition-all uppercase"
              autoCapitalize="characters"
              enterKeyHint={idx === 3 ? 'go' : 'next'}
              autoComplete="off"
            />
          ))}
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="relative z-10 flex items-center justify-center gap-1.5 text-xs text-rose-200 bg-rose-500/15 border border-rose-400/35 rounded-xl py-2 px-3 mb-4">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Unlock Button */}
        <button
          type="button"
          onClick={handleUnlock}
          className="relative z-10 w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 hover:brightness-105 text-[#031612] font-heading font-extrabold text-sm tracking-wide shadow-[0_10px_28px_rgba(16,185,129,0.3)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer mb-5"
        >
          <span>Unlock Project</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Quick Sample Hints */}
        <div className="relative z-10 mb-4 text-[11px] text-emerald-100/70">
          <span>Quick codes: </span>
          {['CLIN', 'BLNK', 'UDNA', 'WHEL'].map((hint) => (
            <button
              key={hint}
              type="button"
              onClick={() => {
                setDigits(hint.split(''));
                inputRefs[3].current?.focus();
              }}
              className="font-mono font-bold text-amber-300 hover:text-amber-200 hover:underline mx-1 cursor-pointer"
            >
              {hint}
            </button>
          ))}
        </div>

        {/* Bottom Link */}
        <div className="relative z-10 pt-3 border-t border-emerald-400/15">
          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreSdgs();
            }}
            className="text-xs text-emerald-100/70 hover:text-emerald-200 transition-colors cursor-pointer"
          >
            Don&apos;t have a code? <span className="underline text-emerald-300 font-semibold">Explore SDG Information instead!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
