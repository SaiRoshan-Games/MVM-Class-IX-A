import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  CheckCircle2,
  ArrowLeft,
  Users,
  Globe2,
  Lightbulb,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  HeartPulse,
  ArrowUpRight,
  Smartphone,
  Play,
  Download,
  ExternalLink,
  FileCode2,
  Film,
  Image as ImageIcon,
  Globe,
  Cpu,
  RotateCw
} from 'lucide-react';
import { ProjectTeam } from '../data/projectsData';
import { RatingRecord, getOrCreateDeviceId } from '../hooks/useExhibitionData';
import { ProjectBanner } from './ProjectBanner';
import { MakingShowcaseMedia } from './MakingShowcaseMedia';
import { BotanicalLotusCorner } from './BioDecor';
import { getFallbackMemberPhotoUrl } from '../utils/mediaPreloader';

const WELLNESS_SLICES = [
  {
    label: 'Hydration Check',
    short: 'Water',
    color: '#10B981',
    tip: 'Drink one full glass of fresh water now to boost focus and energy!',
  },
  {
    label: '20-20-20 Eye Rest',
    short: 'Eye Rest',
    color: '#06B6D4',
    tip: 'Look 20 feet away for 20 seconds to relax your eye muscles.',
  },
  {
    label: '1-Min Desk Stretch',
    short: 'Stretch',
    color: '#F59E0B',
    tip: 'Reach both arms up high and roll your shoulders back 5 slow times.',
  },
  {
    label: '4-7-8 Deep Breath',
    short: 'Breathe',
    color: '#EC4899',
    tip: 'Inhale calmly for 4s, hold 7s, and exhale gently for 8s.',
  },
  {
    label: 'Colorful Veggie Plate',
    short: 'Veggies',
    color: '#22C55E',
    tip: 'Add 2 bright natural fruits or leafy greens to your next meal.',
  },
  {
    label: 'Screen-Free Sleep',
    short: 'Sleep',
    color: '#8B5CF6',
    tip: 'Power down screens 30 minutes before bed for deeper rest.',
  },
  {
    label: 'Kindness & Gratitude',
    short: 'Smile',
    color: '#F43F5E',
    tip: 'Share one genuine compliment or thank-you with someone nearby.',
  },
  {
    label: 'Posture Reset',
    short: 'Posture',
    color: '#14B8A6',
    tip: 'Sit tall, relax your neck, and align your ears gently above your shoulders.',
  },
];

const WheelOfWellnessInteractive: React.FC = () => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selectedSlice, setSelectedSlice] = useState<(typeof WELLNESS_SLICES)[number] | null>(null);

  const handleSpin = () => {
    if (spinning) return;
    const count = WELLNESS_SLICES.length;
    const sliceDeg = 360 / count;
    const pickIndex = Math.floor(Math.random() * count);
    // Top arrow sits at -90deg (0deg in wheel top coordinates); rotate slice center to top
    const targetRemainder = (360 - (pickIndex * sliceDeg + sliceDeg / 2) + 360) % 360;
    const baseRotation = Math.ceil(rotation / 360) * 360;
    const nextRot = baseRotation + 1440 + targetRemainder;
    setSpinning(true);
    setRotation(nextRot);
    window.setTimeout(() => {
      setSpinning(false);
      setSelectedSlice(WELLNESS_SLICES[pickIndex]);
    }, 2850);
  };

  const radius = 100;
  const center = 110;
  const sliceAngle = (2 * Math.PI) / WELLNESS_SLICES.length;

  return (
    <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#093229] via-[#062226] to-[#1A1332] border border-amber-300/45 shadow-lg space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-amber-300 font-bold">
            Interactive Wellness Showcase · Team IX-A
          </p>
          <h4 className="font-heading font-extrabold text-base sm:text-lg text-white">
            Wheel of Wellness (Spin the Wheel)
          </h4>
        </div>
        <button
          type="button"
          onClick={handleSpin}
          disabled={spinning}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 via-rose-300 to-emerald-300 hover:brightness-105 text-[#031612] font-heading font-extrabold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-65 shadow-md"
        >
          <RotateCw className={`w-3.5 h-3.5 ${spinning ? 'animate-spin' : ''}`} />
          <span>{spinning ? 'Spinning...' : 'Spin the Wheel'}</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative w-52 h-52 sm:w-56 sm:h-56 shrink-0 flex items-center justify-center">
          {/* Pointer arrow at top */}
          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[16px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow" />
          <svg
            viewBox="0 0 220 220"
            className="w-full h-full drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition-transform duration-[2800ms] ease-out"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            {WELLNESS_SLICES.map((slice, idx) => {
              const startAngle = idx * sliceAngle - Math.PI / 2;
              const endAngle = startAngle + sliceAngle;
              const x1 = center + radius * Math.cos(startAngle);
              const y1 = center + radius * Math.sin(startAngle);
              const x2 = center + radius * Math.cos(endAngle);
              const y2 = center + radius * Math.sin(endAngle);
              const midAngle = startAngle + sliceAngle / 2;
              const tx = center + 64 * Math.cos(midAngle);
              const ty = center + 64 * Math.sin(midAngle);
              const textDeg = (midAngle * 180) / Math.PI;
              return (
                <g key={slice.label}>
                  <path
                    d={`M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`}
                    fill={slice.color}
                    stroke="#031612"
                    strokeWidth="2"
                  />
                  <text
                    x={tx}
                    y={ty}
                    fill="#031612"
                    fontSize="10"
                    fontWeight="800"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${textDeg}, ${tx}, ${ty})`}
                  >
                    {slice.short}
                  </text>
                </g>
              );
            })}
            <circle cx={center} cy={center} r="20" fill="#031612" stroke="#FCD34D" strokeWidth="3" />
            <text
              x={center}
              y={center}
              fill="#FCD34D"
              fontSize="9"
              fontWeight="800"
              textAnchor="middle"
              dominantBaseline="middle"
            >
              IX-A
            </text>
          </svg>
        </div>

        <div className="flex-1 w-full p-4 rounded-2xl bg-[#031612]/90 border border-emerald-400/30 space-y-2 text-center sm:text-left">
          {selectedSlice ? (
            <>
              <span
                className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-mono font-extrabold text-[#031612] uppercase"
                style={{ backgroundColor: selectedSlice.color }}
              >
                Today&rsquo;s Wellness Challenge
              </span>
              <h5 className="font-heading font-bold text-base sm:text-lg text-white">
                {selectedSlice.label}
              </h5>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                {selectedSlice.tip}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold">
                Tap Spin to Pick a Daily Habit
              </p>
              <p className="text-xs sm:text-sm text-emerald-100/85 leading-relaxed">
                Try spinning the Class IX-A Wheel of Wellness for a quick 1-minute healthy habit parents and students can practice together today!
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface ProjectDetailModalProps {
  team: ProjectTeam | null;
  onClose: () => void;
  onOpenRating: (team: ProjectTeam) => void;
  onExploreSubdomain: (subdomainId: string) => void;
  ratings: RatingRecord[];
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  team,
  onClose,
  onOpenRating,
  onExploreSubdomain,
  ratings,
}) => {
  const [liveAppOpen, setLiveAppOpen] = useState(false);
  const [mediaMode, setMediaMode] = useState<'making' | 'poster'>('making');

  useEffect(() => {
    setMediaMode('making');
    setLiveAppOpen(false);
  }, [team?.id]);

  if (!team) return null;

  const deviceId = getOrCreateDeviceId();
  const teamReviews = ratings.filter((r) => r.teamId === team.id);
  const myDeviceRating = teamReviews.find((r) => r.deviceId === deviceId);
  const writtenReviews = teamReviews.filter((r) => Boolean(r.feedback));
  const hasInteractiveApp = Boolean(team.demoHtmlUrl || team.demoApkUrl || team.demoAndroidZipUrl);
  const dur = Math.max(2, Math.min(30, Number(team.makingDurationSec) || 5));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#020E0B]/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-[#07271F] to-[#041813] text-[#F4FBF7] rounded-3xl p-4 sm:p-7 border border-emerald-400/35 overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.7)] my-auto max-h-[94vh] flex flex-col">
        <BotanicalLotusCorner className="absolute -top-8 -left-8 w-28 h-28 opacity-35 pointer-events-none" />
        <BotanicalLotusCorner flipX className="absolute -top-8 -right-8 w-28 h-28 opacity-35 pointer-events-none" />
        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between pb-3.5 border-b border-emerald-400/20 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200/80 hover:text-white transition-colors cursor-pointer min-h-[40px] px-1"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-300" />
            <span>Back</span>
          </button>

          <div className="text-center truncate px-2">
            <span className="font-heading font-bold text-sm sm:text-base text-white truncate">
              {team.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-400/15 text-emerald-300 border border-emerald-400/35">
              {team.code}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-emerald-200/80 hover:text-white rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-1 py-4 space-y-5">
          {/* Model Making Video / Poster Switcher */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono font-semibold text-emerald-300 uppercase tracking-wider">
                {mediaMode === 'making' ? `${dur}-Second Model Making Showcase` : 'Project Concept Artwork'}
              </span>
              <div className="inline-flex p-0.5 rounded-lg bg-[#031612] border border-emerald-400/25">
                <button
                  type="button"
                  onClick={() => setMediaMode('making')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    mediaMode === 'making'
                      ? 'bg-emerald-400 text-[#031612] font-bold'
                      : 'text-emerald-100/75 hover:text-white'
                  }`}
                >
                  <Film className="w-3 h-3" />
                  <span>{dur}s Reel</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode('poster')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    mediaMode === 'poster'
                      ? 'bg-emerald-400 text-[#031612] font-bold'
                      : 'text-emerald-100/75 hover:text-white'
                  }`}
                >
                  <ImageIcon className="w-3 h-3" />
                  <span>Banner</span>
                </button>
              </div>
            </div>

            {mediaMode === 'making' ? (
              <MakingShowcaseMedia
                team={team}
                heightClass="h-52 sm:h-64"
                showTopMeta={true}
                showTitlePlate={true}
                showReelBadge={true}
                roundedClass="rounded-2xl border border-emerald-400/25"
              />
            ) : (
              <ProjectBanner
                team={team}
                heightClass="h-52 sm:h-64"
                showTopMeta={true}
                showSubtitle={true}
                hoverZoom={false}
                roundedClass="rounded-2xl border border-emerald-400/25"
              />
            )}
          </div>

          {/* Interactive Spin the Wheel inside Wheel of Wellness Display */}
          {team.code === 'WHEL' && <WheelOfWellnessInteractive />}

          {/* Student Faces Row Directly Below Model */}
          <div className="bg-[#031612]/80 rounded-2xl p-4 sm:p-5 border border-emerald-400/20">
            <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-300 mb-4 flex items-center gap-2 font-semibold">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>
                {team.isDisplayOnly
                  ? 'Exhibition Display Credits · Team IX-A (All Students)'
                  : 'Team Innovators · Class 9-A'}
              </span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {team.members.map((member, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#07271F]/80 border border-emerald-400/20"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-emerald-400/60 shadow-[0_0_16px_rgba(16,185,129,0.2)] mb-2.5 shrink-0 bg-[#031612]">
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      onError={(e) => {
                        const fallback = getFallbackMemberPhotoUrl(member.name, member.photoUrl);
                        if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                      }}
                      className="w-full h-full object-cover object-top"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h4 className="font-heading font-bold text-sm text-white leading-tight">
                    {member.name}
                  </h4>
                  <p className="text-[11px] text-emerald-300 font-semibold mt-0.5 line-clamp-2">
                    {member.role || 'Class 9-A Innovator'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Linked SDG 3 Subdomain Card */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onExploreSubdomain(team.subdomainId);
            }}
            className="w-full text-left bg-emerald-400/10 hover:bg-emerald-400/15 rounded-2xl p-4 border border-emerald-400/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-400/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shrink-0">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] font-mono text-emerald-300 font-semibold uppercase tracking-wider">
                  SDG 3 Subdomain Focus
                </p>
                <p className="font-heading font-bold text-sm sm:text-base text-white">
                  {team.subdomainName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-amber-300 font-semibold shrink-0">
              <span className="hidden sm:inline">Explore Domain</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </button>

          {/* Upgraded Sai Roshan / Interactive Companion App & Android Suite */}
          {hasInteractiveApp && (
            <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#082E26] via-[#062226] to-[#041813] border border-cyan-400/40 shadow-[0_12px_36px_rgba(6,182,212,0.14)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/25 to-emerald-400/25 border border-cyan-300/45 flex items-center justify-center text-cyan-200 shrink-0 shadow-inner">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold flex items-center gap-1.5">
                      <Cpu className="w-3 h-3" />
                      <span>Interactive Software &amp; Mobile Downloads</span>
                    </p>
                    <h4 className="font-heading font-extrabold text-sm sm:text-base text-white mt-0.5">
                      {team.name} Live Companion Suite
                    </h4>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-400/15 border border-emerald-400/35 text-[10px] font-mono font-bold text-emerald-200">
                  {team.demoApkUrl ? 'HTML + APK Ready' : 'HTML + Android Source'}
                </span>
              </div>

              {team.demoHtmlUrl && (
                <button
                  type="button"
                  onClick={() => setLiveAppOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-300 via-emerald-300 to-teal-300 hover:brightness-105 text-[#031612] font-heading font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(45,212,191,0.3)] cursor-pointer transition-all active:scale-[0.99]"
                >
                  <Play className="w-4 h-4 fill-[#031612] shrink-0" />
                  <span>Launch Interactive App Right Now</span>
                </button>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {team.demoHtmlUrl && (
                  <a
                    href={team.demoHtmlUrl}
                    download={team.demoHtmlName || `${team.code}_App.html`}
                    className="p-3 rounded-xl bg-[#031612]/90 hover:bg-[#04211B] border border-emerald-400/30 flex items-center justify-between gap-2 transition-all group"
                    title="Save single-file offline web app to phone or laptop"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 shrink-0">
                        <Globe className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-heading font-bold text-white truncate">
                          Offline Web App (.html)
                        </p>
                        <p className="text-[10px] text-emerald-200/70 truncate">
                          {team.demoHtmlName || `${team.code}_App.html`}
                        </p>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-emerald-300 group-hover:translate-y-0.5 transition-transform shrink-0" />
                  </a>
                )}

                {team.demoApkUrl && (
                  <a
                    href={team.demoApkUrl}
                    download={team.demoApkName || `${team.code}_App.apk`}
                    className="p-3 rounded-xl bg-[#031612]/90 hover:bg-[#04211B] border border-amber-400/40 flex items-center justify-between gap-2 transition-all group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-heading font-bold text-white truncate">
                          Android Installer (.apk)
                        </p>
                        <p className="text-[10px] text-amber-200/80 truncate">
                          {team.demoApkName || 'Direct Android Install'}
                        </p>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-amber-300 group-hover:translate-y-0.5 transition-transform shrink-0" />
                  </a>
                )}

                {team.demoAndroidZipUrl && (
                  <a
                    href={team.demoAndroidZipUrl}
                    download={`${team.code}_AndroidStudio_Project.zip`}
                    className={`p-3 rounded-xl bg-[#031612]/90 hover:bg-[#04211B] border border-cyan-400/30 flex items-center justify-between gap-2 transition-all group ${
                      !team.demoApkUrl ? '' : 'sm:col-span-2'
                    }`}
                    title="Complete Android Studio Kotlin WebView APK Source Bundle"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
                        <FileCode2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-heading font-bold text-white truncate">
                          Android Studio Project (.zip)
                        </p>
                        <p className="text-[10px] text-cyan-200/75 truncate">
                          Ready-to-compile Kotlin WebView APK bundle
                        </p>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-cyan-300 group-hover:translate-y-0.5 transition-transform shrink-0" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Problem & Solution */}
          <div className="grid grid-cols-1 gap-3.5">
            <div className="bg-rose-500/10 rounded-2xl p-4 sm:p-5 border border-rose-400/30">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-300 mb-2 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                <span>Health Problem Solved</span>
              </h4>
              <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
                {team.problem}
              </p>
            </div>

            <div className="bg-emerald-400/10 rounded-2xl p-4 sm:p-5 border border-emerald-400/30">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 mb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>How Our Model Works</span>
              </h4>
              <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
                {team.solution}
              </p>
            </div>
          </div>

          {/* Features & Innovation */}
          <div className="bg-[#031612]/80 rounded-2xl p-4 sm:p-5 border border-emerald-400/20">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>Key Highlights &amp; Innovation</span>
            </h4>
            <ul className="space-y-2">
              {team.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-emerald-50/90">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Real-World Applications */}
          <div className="bg-[#031612]/80 rounded-2xl p-4 sm:p-5 border border-emerald-400/20">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 mb-2 flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-emerald-400" />
              <span>Real-World Community Impact</span>
            </h4>
            <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
              {team.applications}
            </p>
          </div>

          {/* Audience Ratings & Written Feedback (Competitive Booths Only) */}
          {!team.isDisplayOnly && (
            <div className="bg-[#031612]/80 rounded-2xl p-4 sm:p-5 border border-emerald-400/20 space-y-3">
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-200 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Visitor Reviews ({teamReviews.length})</span>
              </h4>

              {writtenReviews.length === 0 ? (
                <p className="text-xs text-emerald-100/70">
                  No written reviews yet. Tap &ldquo;Rate This Project&rdquo; below after reading to encourage {team.members.map((m) => m.name).join(' & ')}!
                </p>
              ) : (
                <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                  {writtenReviews.map((rev) => {
                    const roleLabel =
                      rev.raterRole === 'parent' && rev.parentOfStudent
                        ? `Parent of ${rev.parentOfStudent}`
                        : rev.raterRole === 'parent'
                        ? 'Parent'
                        : rev.raterRole === 'teacher'
                        ? 'Teacher'
                        : rev.raterRole === 'student'
                        ? 'Student'
                        : 'Guest';
                    return (
                      <div key={rev.id} className="p-3 rounded-xl bg-[#07271F]/80 border border-emerald-400/20 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <span className="text-xs font-semibold text-white">{rev.attendeeName}</span>
                            <span className="ml-2 text-[10px] font-mono text-rose-300 font-semibold">
                              · {roleLabel}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            {Array.from({ length: rev.stars }).map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-emerald-100/80 leading-relaxed">{rev.feedback}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Sticky Bar: Rating CTA for booths OR Collective Display footer */}
        {team.isDisplayOnly ? (
          <div className="pt-3.5 border-t border-emerald-400/20 shrink-0 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
              <div className="min-w-0">
                <p className="font-heading font-bold text-xs sm:text-sm text-white truncate">
                  Class IX-A Collective Display Showcase
                </p>
                <p className="text-[11px] text-emerald-200/80 truncate">
                  Credits: Team IX-A (All Students) · Exhibition Display Only
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 min-h-[44px] rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-[#031612] font-heading font-extrabold text-xs sm:text-sm cursor-pointer shrink-0"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="pt-3.5 border-t border-emerald-400/20 shrink-0 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Star className={`w-5 h-5 shrink-0 ${team.ratingCount > 0 ? 'fill-amber-400 text-amber-400' : 'text-emerald-700'}`} />
              <div>
                <p className="font-mono font-extrabold text-sm sm:text-base text-white tabular-nums leading-none">
                  {team.ratingAverage.toFixed(1)}
                </p>
                <p className="text-[11px] text-emerald-100/70 tabular-nums">
                  {team.ratingCount > 0 ? `(${team.ratingCount} ratings)` : 'Be first to rate!'}
                </p>
              </div>
            </div>

            {myDeviceRating ? (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 text-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-300" />
                <span>You Rated ★ {myDeviceRating.stars}/5</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenRating(team)}
                className="flex-1 sm:flex-none sm:px-7 py-3 min-h-[48px] rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 hover:brightness-105 text-[#031612] font-heading font-extrabold text-sm tracking-wide shadow-[0_10px_24px_rgba(16,185,129,0.28)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Rate This Project</span>
                <Star className="w-4 h-4 fill-[#031612]" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Live Interactive Student HTML App Viewport Modal */}
      {liveAppOpen && team.demoHtmlUrl && (
        <div className="fixed inset-0 z-[60] bg-[#020E0B]/85 backdrop-blur-md flex flex-col p-2 sm:p-4 animate-in fade-in duration-200">
          <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col rounded-3xl border border-emerald-400/35 overflow-hidden bg-[#041813] shadow-2xl">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-emerald-400/20 bg-[#07271F]">
              <div className="flex items-center gap-2 min-w-0">
                <Smartphone className="w-4 h-4 text-emerald-300 shrink-0" />
                <span className="font-heading font-bold text-sm text-white truncate">
                  {team.name} — Live Interactive App
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={team.demoHtmlUrl}
                  download={team.demoHtmlName || `${team.code}_App.html`}
                  className="px-3 py-1.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/35 text-emerald-200 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <a
                  href={team.demoHtmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5"
                  title="Open in full browser tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Full Tab</span>
                </a>
                <button
                  type="button"
                  onClick={() => setLiveAppOpen(false)}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 cursor-pointer"
                  aria-label="Close live demo"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-white relative">
              <iframe
                src={team.demoHtmlUrl}
                title={`${team.name} Live Demo`}
                allow="camera; microphone; autoplay; clipboard-write"
                className="w-full h-full border-0 bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
