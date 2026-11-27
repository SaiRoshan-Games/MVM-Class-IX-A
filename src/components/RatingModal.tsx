import React, { useState, useEffect, useMemo } from 'react';
import { Star, X, Send, AlertCircle, CheckCircle2, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ProjectTeam, ALL_STUDENT_CATALOG } from '../data/projectsData';
import { RaterRole } from '../hooks/useExhibitionData';
import { BotanicalLotusCorner, FloralRibbonAccent } from './BioDecor';

interface RatingModalProps {
  team: ProjectTeam | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitRating: (
    teamId: string,
    stars: number,
    feedback: string,
    attendeeName: string,
    raterRole: RaterRole,
    parentOfStudent: string
  ) => Promise<{ success: boolean; message: string }>;
}

const QUICK_PRAISE_TAGS = [
  'Clear student explanation!',
  'Impressive working model!',
  'Strong SDG 3 health impact!',
  'Creative scientific thinking!',
];

const STAR_LABELS: Record<number, string> = {
  1: '1 ★ · Fair Attempt',
  2: '2 ★ · Developing Idea',
  3: '3 ★ · Good Project',
  4: '4 ★ · Very Impressive',
  5: '5 ★ · Outstanding Innovation!',
};

const ROLE_OPTIONS: { id: RaterRole; label: string }[] = [
  { id: 'parent', label: 'Parent' },
  { id: 'guest', label: 'Guest' },
  { id: 'teacher', label: 'Teacher' },
  { id: 'student', label: 'Student' },
];

export const RatingModal: React.FC<RatingModalProps> = ({
  team,
  isOpen,
  onClose,
  onSubmitRating,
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
  }, [isOpen, team?.id]);

  // Prioritize this team's own students first, then the remaining Class 9-A roster
  const studentSuggestions = useMemo(() => {
    const teamMemberNames = new Set((team?.members || []).map((m) => m.name));
    const currentTeamStudents = (team?.members || []).map((m) => m.name);
    const otherStudents = ALL_STUDENT_CATALOG.map((s) => s.name).filter((n) => !teamMemberNames.has(n));
    return [...currentTeamStudents, ...otherStudents];
  }, [team]);

  if (!isOpen || !team) return null;

  const handleToggleQuickTag = (tag: string) => {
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
      setStatusMsg({ type: 'error', text: 'Please pick or type your child’s name under "Parent of".' });
      return;
    }
    if (!feedback.trim()) {
      setStatusMsg({ type: 'error', text: 'Please write at least a word of encouraging feedback (or tap a quick tag below).' });
      return;
    }

    setIsSubmitting(true);
    setStatusMsg(null);

    const result = await onSubmitRating(
      team.id,
      stars,
      feedback,
      attendeeName,
      raterRole,
      raterRole === 'parent' ? parentOfStudent.trim() : ''
    );
    setIsSubmitting(false);

    if (result.success) {
      confetti({
        particleCount: 85,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#fbbf24', '#fb7185'],
      });

      setStatusMsg({ type: 'success', text: result.message });
      setTimeout(() => {
        onClose();
        setStatusMsg(null);
        setFeedback('');
      }, 1500);
    } else {
      setStatusMsg({ type: 'error', text: result.message });
    }
  };

  const activeStars = hoverStars || stars;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#020E0B]/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full sm:max-w-md bg-gradient-to-b from-[#082B22] via-[#06211A] to-[#041813] rounded-t-3xl sm:rounded-3xl p-5 sm:p-7 border border-emerald-400/40 overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.75)] max-h-[93vh] overflow-y-auto text-[#F4FBF7]">
        <BotanicalLotusCorner className="absolute -top-7 -left-7 w-28 h-28 opacity-45 pointer-events-none" />
        <BotanicalLotusCorner flipX className="absolute -bottom-7 -right-7 w-28 h-28 opacity-40 pointer-events-none rotate-180" />

        {/* Mobile sheet drag handle */}
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-emerald-300/35 mx-auto mb-3 relative z-10" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 min-w-[40px] min-h-[40px] flex items-center justify-center text-emerald-200/80 hover:text-white rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 text-center mb-4 pr-6 pl-6">
          <div className="flex items-center justify-center gap-2 mb-1">
            <FloralRibbonAccent className="w-12 h-4" />
            <span className="text-[11px] font-mono font-bold text-amber-300 uppercase tracking-wider">
              Team #{team.number} · {team.code}
            </span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
            Rate {team.name}
          </h3>
          <p className="text-xs text-emerald-100/80 mt-1">
            By {team.members.map((m) => m.name).join(' & ')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative z-10 space-y-4">
          {/* Touch-Optimized 5-Star Bar */}
          <div className="flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl bg-[#031612]/90 border border-emerald-400/30">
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
                    aria-label={`Rate ${starNum} stars`}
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

          {/* Rater Role Selector (Parent vs Guest vs Teacher vs Student) */}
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
                        ? 'bg-gradient-to-r from-emerald-400 to-amber-300 text-[#031612] shadow-sm'
                        : 'text-emerald-100/80 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {roleOpt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visitor Name */}
          <div>
            <label className="block text-[11px] font-mono font-semibold text-emerald-100/85 uppercase tracking-wider mb-1.5">
              Your Full Name <span className="text-amber-300">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={100}
              placeholder={raterRole === 'parent' ? 'e.g. Rajesh Kumar / Lakshmi S.' : 'e.g. Dr. Ramesh / Guest Visitor'}
              value={attendeeName}
              onChange={(e) => setAttendeeName(e.target.value)}
              className="w-full px-4 py-2.5 min-h-[44px] bg-[#031612] border border-emerald-400/35 rounded-xl text-sm text-white placeholder-emerald-200/40 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
            />
          </div>

          {/* Parent Of Student Picker (When Parent Role Selected) */}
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
                placeholder="Type or tap your child's name below..."
                value={parentOfStudent}
                onChange={(e) => setParentOfStudent(e.target.value)}
                className="w-full px-3.5 py-2 min-h-[42px] bg-[#06221B] border border-emerald-400/30 rounded-xl text-xs sm:text-sm text-white placeholder-emerald-200/40 focus:outline-none focus:border-rose-300"
              />
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1 pt-0.5">
                {studentSuggestions.map((studentName) => {
                  const selected = parentOfStudent.trim().toLowerCase() === studentName.toLowerCase();
                  return (
                    <button
                      key={studentName}
                      type="button"
                      onClick={() => setParentOfStudent(studentName)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-rose-400 text-[#031612] font-bold'
                          : 'bg-white/5 hover:bg-white/10 text-emerald-100 border border-white/10'
                      }`}
                    >
                      {studentName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Praise Tags & Mandatory Feedback */}
          <div>
            <label className="block text-[11px] font-mono font-semibold text-emerald-100/85 uppercase tracking-wider mb-1.5">
              Encouraging Words <span className="text-amber-300">*</span> <span className="text-[10px] font-normal normal-case text-emerald-200/70">(at least 1 word required)</span>
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {QUICK_PRAISE_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleToggleQuickTag(tag)}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/25 text-[11px] font-medium text-emerald-200 transition-colors cursor-pointer"
                >
                  + {tag}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              required
              maxLength={1000}
              placeholder="Write at least a word or tap a tag above to encourage the students..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#031612] border border-emerald-400/35 rounded-xl text-sm text-white placeholder-emerald-200/40 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 resize-none"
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
            className="w-full py-3.5 min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-300 hover:brightness-105 text-[#031612] font-heading font-extrabold text-sm tracking-wide shadow-[0_10px_28px_rgba(16,185,129,0.3)] active:scale-[0.98] disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <span>Saving Your Rating...</span>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Project Rating ({stars}★)</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
