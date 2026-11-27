import React, { useState, useEffect } from 'react';
import { Star, X, Send, AlertCircle, CheckCircle2, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ALL_STUDENT_CATALOG } from '../data/projectsData';
import { RaterRole } from '../hooks/useExhibitionData';
import { BotanicalLotusCorner, FloralRibbonAccent } from './BioDecor';

interface AppRatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitAppRating: (
    stars: number,
    feedback: string,
    attendeeName: string,
    raterRole: RaterRole,
    parentOfStudent: string
  ) => Promise<{ success: boolean; message: string }>;
  isAutoPrompted?: boolean;
}

const APP_QUICK_TAGS = [
  'Beautiful floral design!',
  'Very easy to use on phone!',
  'Smooth 3D DNA & video reels!',
  'Great student work showcase!',
];

const STAR_LABELS: Record<number, string> = {
  1: '1 ★ · Needs Work',
  2: '2 ★ · Fair Website',
  3: '3 ★ · Good Website',
  4: '4 ★ · Very Helpful App',
  5: '5 ★ · Amazing Science Expo Website!',
};

const ROLE_OPTIONS: { id: RaterRole; label: string }[] = [
  { id: 'parent', label: 'Parent' },
  { id: 'guest', label: 'Guest' },
  { id: 'teacher', label: 'Teacher' },
  { id: 'student', label: 'Student' },
];

export const AppRatingModal: React.FC<AppRatingModalProps> = ({
  isOpen,
  onClose,
  onSubmitAppRating,
  isAutoPrompted = false,
}) => {
  const [stars, setStars] = useState<number>(5);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [attendeeName, setAttendeeName] = useState<string>(() => {
    try {
      return localStorage.getItem('mvm_visitor_name') || '';
    } catch {
      return '';
    }
  });
  const [raterRole, setRaterRole] = useState<RaterRole>(() => {
    try {
      const saved = localStorage.getItem('mvm_visitor_role') as RaterRole | null;
      return saved === 'parent' || saved === 'guest' || saved === 'teacher' || saved === 'student'
        ? saved
        : 'parent';
    } catch {
      return 'parent';
    }
  });
  const [parentOfStudent, setParentOfStudent] = useState<string>(() => {
    try {
      return localStorage.getItem('mvm_parent_of_student') || '';
    } catch {
      return '';
    }
  });
  const [feedback, setFeedback] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStatusMsg(null);
      setStars(5);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleTag = (tag: string) => {
    setFeedback((prev) => {
      if (prev.includes(tag)) return prev;
      return prev.trim() ? `${prev.trim()} ${tag}` : tag;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendeeName.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter your name.' });
      return;
    }
    if (raterRole === 'parent' && !parentOfStudent.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter or select your child’s name under "Parent of".' });
      return;
    }
    if (!feedback.trim()) {
      setStatusMsg({ type: 'error', text: 'Please write at least a word of feedback (or tap a quick tag below).' });
      return;
    }

    setIsSubmitting(true);
    setStatusMsg(null);

    const res = await onSubmitAppRating(
      stars,
      feedback,
      attendeeName,
      raterRole,
      raterRole === 'parent' ? parentOfStudent.trim() : ''
    );
    setIsSubmitting(false);

    if (res.success) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#fbbf24', '#fb7185', '#34d399', '#38bdf8'],
      });
      setStatusMsg({ type: 'success', text: res.message });
      setTimeout(() => {
        onClose();
        setStatusMsg(null);
        setFeedback('');
      }, 1500);
    } else {
      setStatusMsg({ type: 'error', text: res.message });
    }
  };

  const activeStars = hoverStars || stars;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#020E0B]/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full sm:max-w-md bg-gradient-to-b from-[#092E24] via-[#06211A] to-[#041813] rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 border border-amber-300/45 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.78)] max-h-[93vh] overflow-y-auto text-[#F4FBF7]">
        <BotanicalLotusCorner className="absolute -top-7 -left-7 w-28 h-28 opacity-50 pointer-events-none" />
        <BotanicalLotusCorner flipX className="absolute -bottom-7 -right-7 w-28 h-28 opacity-45 pointer-events-none rotate-180" />

        <div className="sm:hidden w-10 h-1.5 rounded-full bg-amber-300/40 mx-auto mb-3 relative z-10" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 min-w-[40px] min-h-[40px] flex items-center justify-center text-emerald-200/80 hover:text-white rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {isAutoPrompted && (
          <div className="relative z-10 mb-3 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400/20 via-rose-400/15 to-emerald-400/20 border border-amber-300/45 text-xs text-amber-100 leading-snug pr-10">
            <strong className="text-amber-300">Dear Parents &amp; Guests:</strong> Thank you for exploring our Class 9-A Science Expo! Would you like to rate our website?
          </div>
        )}

        {/* Science Expo 9-A Website Created By Sai Roshan.P Identity Header */}
        <div className="relative z-10 flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#031612]/90 border border-amber-300/40 mb-4">
          <img
            src="/assets/aistudio/SaiRoshanMVM_220b6317.jpg"
            alt="Sai Roshan.P"
            className="w-16 h-16 rounded-2xl object-cover object-center bg-white border-2 border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.35)] shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <FloralRibbonAccent className="w-10 h-3.5" />
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                Rate App Experience
              </span>
            </div>
            <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug mt-0.5">
              Science Expo 9-A Website
            </h3>
            <p className="text-xs font-heading font-bold text-emerald-200">
              Created By Sai Roshan.P
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 border border-emerald-400/40 text-[10px] font-mono font-bold text-emerald-200">
                IX-A
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-400/40 text-[10px] font-mono font-bold text-amber-200">
                ASPL
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
          {/* Touch 5-Star Bar */}
          <div className="flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl bg-[#031612]/90 border border-amber-400/30">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {[1, 2, 3, 4, 5].map((starNum) => {
                const isLit = activeStars >= starNum;
                return (
                  <button
                    key={starNum}
                    type="button"
                    onMouseEnter={() => setHoverStars(starNum)}
                    onMouseLeave={() => setHoverStars(0)}
                    onClick={() => setStars(starNum)}
                    className="min-w-[46px] min-h-[46px] flex items-center justify-center hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                    aria-label={`Rate website ${starNum} stars`}
                  >
                    <Star
                      className={`w-9 h-9 sm:w-10 sm:h-10 transition-all ${
                        isLit
                          ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                          : 'text-emerald-900'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-mono text-amber-300 font-bold tabular-nums">
              {STAR_LABELS[activeStars]}
            </span>
          </div>

          {/* Role Selector */}
          <div>
            <label className="block text-[11px] font-mono font-semibold text-emerald-100/85 uppercase tracking-wider mb-1.5">
              I am visiting as <span className="text-amber-300">*</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#031612] border border-emerald-400/25">
              {ROLE_OPTIONS.map((roleOpt) => {
                const active = raterRole === roleOpt.id;
                return (
                  <button
                    key={roleOpt.id}
                    type="button"
                    onClick={() => setRaterRole(roleOpt.id)}
                    className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-amber-300 to-rose-300 text-[#031612] shadow-sm'
                        : 'text-emerald-100/80 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {roleOpt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-[11px] font-mono font-semibold text-emerald-100/85 uppercase tracking-wider mb-1.5">
              Your Full Name <span className="text-amber-300">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={100}
              placeholder={raterRole === 'parent' ? 'e.g. Anand M. / Kavitha R.' : 'e.g. Principal / Guest'}
              value={attendeeName}
              onChange={(e) => setAttendeeName(e.target.value)}
              className="w-full px-4 py-2.5 min-h-[44px] bg-[#031612] border border-emerald-400/35 rounded-xl text-sm text-white placeholder-emerald-200/40 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Parent of Student */}
          {raterRole === 'parent' && (
            <div className="p-3 rounded-2xl bg-[#031612]/80 border border-rose-300/30 space-y-2">
              <label className="flex items-center gap-1.5 text-[11px] font-mono font-semibold text-rose-200 uppercase tracking-wider">
                <Users className="w-3.5 h-3.5 text-rose-300" />
                <span>Parent of (Student Name)</span>
                <span className="text-amber-300">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={100}
                placeholder="Type or pick your child's name..."
                value={parentOfStudent}
                onChange={(e) => setParentOfStudent(e.target.value)}
                className="w-full px-3.5 py-2 min-h-[42px] bg-[#06221B] border border-emerald-400/30 rounded-xl text-xs sm:text-sm text-white placeholder-emerald-200/40 focus:outline-none focus:border-rose-300"
              />
              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pr-1 pt-0.5">
                {ALL_STUDENT_CATALOG.map((student) => {
                  const selected = parentOfStudent.trim().toLowerCase() === student.name.toLowerCase();
                  return (
                    <button
                      key={student.name}
                      type="button"
                      onClick={() => setParentOfStudent(student.name)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-rose-400 text-[#031612] font-bold'
                          : 'bg-white/5 hover:bg-white/10 text-emerald-100 border border-white/10'
                      }`}
                    >
                      {student.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mandatory Feedback */}
          <div>
            <label className="block text-[11px] font-mono font-semibold text-emerald-100/85 uppercase tracking-wider mb-1.5">
              Feedback on the Website <span className="text-amber-300">*</span> <span className="text-[10px] font-normal normal-case text-emerald-200/70">(at least 1 word required)</span>
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {APP_QUICK_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleToggleTag(tag)}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/25 text-[11px] font-medium text-amber-200 transition-colors cursor-pointer"
                >
                  + {tag}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              required
              maxLength={1000}
              placeholder="Write at least a word or tap a tag above to share your thoughts..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#031612] border border-emerald-400/35 rounded-xl text-sm text-white placeholder-emerald-200/40 focus:outline-none focus:border-amber-400 resize-none"
            />
          </div>

          {statusMsg && (
            <div
              className={`p-3 rounded-xl flex items-center gap-2 text-xs ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-400/15 border border-emerald-400/35 text-emerald-200'
                  : 'bg-rose-500/15 border border-rose-400/35 text-rose-200'
              }`}
            >
              {statusMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 min-h-[48px] rounded-2xl bg-gradient-to-r from-amber-300 via-rose-300 to-emerald-400 hover:brightness-105 text-[#031612] font-heading font-extrabold text-sm tracking-wide shadow-[0_10px_28px_rgba(251,191,36,0.3)] active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <span>Saving Website Rating...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Website Rating ({stars}★)</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
