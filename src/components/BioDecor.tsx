import React from 'react';

interface SpinningDnaHelixProps {
  className?: string;
  compact?: boolean;
}

/**
 * Compact DNA double-helix icon ornament for badges, modals, and projector closing cards.
 */
export const SpinningDnaHelix: React.FC<SpinningDnaHelixProps> = ({
  className = 'w-20 h-44',
  compact = false,
}) => {
  const rungs = compact
    ? [18, 34, 50, 66, 82, 98, 114, 130]
    : [16, 30, 44, 58, 72, 86, 100, 114, 128, 142];

  return (
    <div className={`relative select-none pointer-events-none ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 90 158"
        className="w-full h-full overflow-visible drop-shadow-[0_0_16px_rgba(16,185,129,0.4)]"
      >
        <defs>
          <linearGradient id="dnaEmeraldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="50%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id="dnaGoldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>

        {rungs.map((y, idx) => {
          const phase = (idx * 0.45).toFixed(2);
          return (
            <g
              key={y}
              className="dna-rung"
              style={{ animationDelay: `-${phase}s`, transformOrigin: `45px ${y}px` }}
            >
              <line
                x1="16"
                y1={y}
                x2="74"
                y2={y}
                stroke={idx % 2 === 0 ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 191, 36, 0.5)'}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="16" cy={y} r="3.6" fill={idx % 2 === 0 ? '#34D399' : '#22D3EE'} />
              <circle cx="74" cy={y} r="3.6" fill={idx % 2 === 0 ? '#FBBF24' : '#FB7185'} />
            </g>
          );
        })}

        <path
          d="M16 8 C 74 28, 74 52, 16 78 C -10 92, 74 116, 16 148"
          fill="none"
          stroke="url(#dnaEmeraldGrad)"
          strokeWidth="3.8"
          strokeLinecap="round"
          className="dna-strand-a"
        />

        <path
          d="M74 8 C 16 28, 16 52, 74 78 C 100 92, 16 116, 74 148"
          fill="none"
          stroke="url(#dnaGoldGrad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="dna-strand-b"
        />
      </svg>
    </div>
  );
};

interface BotanicalLotusCornerProps {
  className?: string;
  flipX?: boolean;
}

/**
 * Rich multi-flower corner garland: pink lotus bloom, golden marigold,
 * violet orchid, sky-cyan hydrangea bud, coral hibiscus petals, and lush emerald leaves.
 */
export const BotanicalLotusCorner: React.FC<BotanicalLotusCornerProps> = ({
  className = 'w-44 h-44',
  flipX = false,
}) => {
  return (
    <svg
      viewBox="0 0 240 240"
      className={`select-none pointer-events-none ${flipX ? '-scale-x-100' : ''} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="lotusPinkGrad" cx="50%" cy="60%" r="60%">
          <stop offset="0%" stopColor="#FCE7F3" stopOpacity="0.98" />
          <stop offset="50%" stopColor="#FB7185" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#E11D48" stopOpacity="0.48" />
        </radialGradient>
        <linearGradient id="hibiscusCoralGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDBA74" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id="orchidVioletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EDE9FE" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="hydrangeaCyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#CFFAFE" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="leafEmeraldVibrant" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#10B981" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#047857" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="marigoldVibrant" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.7" />
        </linearGradient>
      </defs>

      {/* Flowing Tropical Stems & Lush Botanical Leaves */}
      <path
        d="M10 226 C 28 148, 76 90, 192 22"
        fill="none"
        stroke="url(#leafEmeraldVibrant)"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M28 192 C 72 178, 120 150, 174 106"
        fill="none"
        stroke="url(#leafEmeraldVibrant)"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M36 164 C 10 124, 8 88, 34 56 C 58 84, 62 128, 36 164 Z"
        fill="url(#leafEmeraldVibrant)"
        className="petal-float"
      />
      <path
        d="M84 128 C 118 136, 156 122, 188 90 C 154 80, 116 94, 84 128 Z"
        fill="url(#leafEmeraldVibrant)"
      />
      <path
        d="M122 80 C 108 44, 122 18, 154 10 C 164 38, 154 64, 122 80 Z"
        fill="url(#leafEmeraldVibrant)"
        opacity="0.9"
      />
      <path
        d="M18 112 C 4 86, 10 64, 28 48 C 36 68, 32 94, 18 112 Z"
        fill="#2DD4BF"
        opacity="0.65"
      />
      <path
        d="M148 164 C 176 162, 198 148, 212 126 C 188 122, 164 134, 148 164 Z"
        fill="#34D399"
        opacity="0.6"
      />

      {/* Main Pink & Gold Lotus Blossom */}
      <g transform="translate(64, 68)" className="petal-float">
        <ellipse cx="0" cy="-25" rx="12.5" ry="25" fill="url(#lotusPinkGrad)" />
        <ellipse cx="0" cy="-23" rx="11.5" ry="23" fill="url(#lotusPinkGrad)" transform="rotate(38)" />
        <ellipse cx="0" cy="-23" rx="11.5" ry="23" fill="url(#lotusPinkGrad)" transform="rotate(-38)" />
        <ellipse cx="0" cy="-20" rx="10" ry="20" fill="url(#hibiscusCoralGrad)" transform="rotate(72)" />
        <ellipse cx="0" cy="-20" rx="10" ry="20" fill="url(#hibiscusCoralGrad)" transform="rotate(-72)" />
        <circle cx="0" cy="0" r="8.5" fill="#FBBF24" />
        <circle cx="0" cy="0" r="3.8" fill="#FFFFFF" opacity="0.92" />
      </g>

      {/* Vibrant Golden Marigold Bloom */}
      <g transform="translate(168, 44) scale(0.82)">
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" />
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" transform="rotate(45)" />
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" transform="rotate(90)" />
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" transform="rotate(135)" />
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" transform="rotate(180)" />
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" transform="rotate(225)" />
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" transform="rotate(270)" />
        <ellipse cx="0" cy="-17" rx="8.5" ry="17" fill="url(#marigoldVibrant)" transform="rotate(315)" />
        <circle cx="0" cy="0" r="6" fill="#FB7185" />
      </g>

      {/* Violet Orchid Accent Blossom */}
      <g transform="translate(132, 118) scale(0.76)">
        <ellipse cx="0" cy="-15" rx="8" ry="15" fill="url(#orchidVioletGrad)" />
        <ellipse cx="0" cy="-15" rx="8" ry="15" fill="url(#orchidVioletGrad)" transform="rotate(72)" />
        <ellipse cx="0" cy="-15" rx="8" ry="15" fill="url(#orchidVioletGrad)" transform="rotate(144)" />
        <ellipse cx="0" cy="-15" rx="8" ry="15" fill="url(#orchidVioletGrad)" transform="rotate(216)" />
        <ellipse cx="0" cy="-15" rx="8" ry="15" fill="url(#orchidVioletGrad)" transform="rotate(288)" />
        <circle cx="0" cy="0" r="5" fill="#FDE047" />
      </g>

      {/* Sky Cyan Hydrangea Cluster */}
      <g transform="translate(106, 36) scale(0.62)">
        <ellipse cx="0" cy="-14" rx="7.5" ry="14" fill="url(#hydrangeaCyanGrad)" />
        <ellipse cx="0" cy="-14" rx="7.5" ry="14" fill="url(#hydrangeaCyanGrad)" transform="rotate(90)" />
        <ellipse cx="0" cy="-14" rx="7.5" ry="14" fill="url(#hydrangeaCyanGrad)" transform="rotate(180)" />
        <ellipse cx="0" cy="-14" rx="7.5" ry="14" fill="url(#hydrangeaCyanGrad)" transform="rotate(270)" />
        <circle cx="0" cy="0" r="4.5" fill="#FBBF24" />
      </g>

      {/* Coral Hibiscus Bud */}
      <g transform="translate(46, 152) scale(0.6)">
        <ellipse cx="0" cy="-14" rx="7.2" ry="14" fill="url(#hibiscusCoralGrad)" />
        <ellipse cx="0" cy="-14" rx="7.2" ry="14" fill="url(#hibiscusCoralGrad)" transform="rotate(72)" />
        <ellipse cx="0" cy="-14" rx="7.2" ry="14" fill="url(#hibiscusCoralGrad)" transform="rotate(144)" />
        <ellipse cx="0" cy="-14" rx="7.2" ry="14" fill="url(#hibiscusCoralGrad)" transform="rotate(216)" />
        <ellipse cx="0" cy="-14" rx="7.2" ry="14" fill="url(#hibiscusCoralGrad)" transform="rotate(288)" />
        <circle cx="0" cy="0" r="5" fill="#FEF08A" />
      </g>

      {/* Dewdrops & Golden Pollen Accents */}
      <circle cx="196" cy="86" r="3" fill="#FDE68A" opacity="0.9" />
      <circle cx="88" cy="176" r="2.8" fill="#F9A8D4" opacity="0.88" />
      <circle cx="24" cy="116" r="2.6" fill="#C4B5FD" opacity="0.85" />
      <circle cx="170" cy="144" r="2.5" fill="#67E8F9" opacity="0.85" />
    </svg>
  );
};

/**
 * Festive Scalloped Hanging Flower Toran (Marigold, Hibiscus, Jasmine & Emerald Leaves)
 * for draping gracefully across the top edge of exhibition cards.
 */
export const LushFloralToran: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 800 58"
    preserveAspectRatio="none"
    className={`w-full select-none pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="toranVineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#34D399" stopOpacity="0.2" />
        <stop offset="25%" stopColor="#10B981" stopOpacity="0.8" />
        <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.85" />
        <stop offset="75%" stopColor="#FB7185" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.2" />
      </linearGradient>
    </defs>

    {/* Scalloped double vine */}
    <path
      d="M0 8 Q 100 36, 200 12 T 400 14 T 600 12 T 800 8"
      fill="none"
      stroke="url(#toranVineGrad)"
      strokeWidth="2.4"
    />
    <path
      d="M40 6 Q 140 28, 240 8 T 440 10 T 640 8 T 760 6"
      fill="none"
      stroke="#34D399"
      strokeWidth="1.4"
      strokeOpacity="0.45"
    />

    {/* Hanging Flower Strands at Scallop Low Points */}
    {[100, 300, 500, 700].map((x, idx) => {
      const topColor = idx % 2 === 0 ? '#FBBF24' : '#FB7185';
      const bottomColor = idx % 2 === 0 ? '#FB7185' : '#A78BFA';
      return (
        <g key={x} transform={`translate(${x}, 24)`}>
          <line x1="0" y1="0" x2="0" y2="24" stroke="#34D399" strokeWidth="1.4" strokeOpacity="0.65" />
          <path d="M-9 8 C -4 2, -2 4, 0 10 C -5 12, -8 10, -9 8 Z" fill="#34D399" opacity="0.8" />
          <path d="M9 8 C 4 2, 2 4, 0 10 C 5 12, 8 10, 9 8 Z" fill="#2DD4BF" opacity="0.8" />
          <circle cx="0" cy="11" r="5" fill={topColor} opacity="0.92" />
          <circle cx="0" cy="11" r="2" fill="#FEF9C3" />
          <circle cx="0" cy="24" r="4.2" fill={bottomColor} opacity="0.9" />
          <circle cx="0" cy="24" r="1.6" fill="#FFFFFF" />
        </g>
      );
    })}

    {/* Top Crest Blooms */}
    {[200, 400, 600].map((x, idx) => (
      <g key={`crest-${x}`} transform={`translate(${x}, 12)`}>
        <ellipse cx="0" cy="-7" rx="3.8" ry="7" fill={idx === 1 ? '#F472B6' : '#22D3EE'} opacity="0.9" />
        <ellipse cx="0" cy="-7" rx="3.8" ry="7" fill={idx === 1 ? '#FB7185' : '#34D399'} transform="rotate(72)" opacity="0.88" />
        <ellipse cx="0" cy="-7" rx="3.8" ry="7" fill={idx === 1 ? '#F472B6' : '#22D3EE'} transform="rotate(144)" opacity="0.88" />
        <ellipse cx="0" cy="-7" rx="3.8" ry="7" fill={idx === 1 ? '#FB7185' : '#34D399'} transform="rotate(216)" opacity="0.88" />
        <ellipse cx="0" cy="-7" rx="3.8" ry="7" fill={idx === 1 ? '#F472B6' : '#22D3EE'} transform="rotate(288)" opacity="0.88" />
        <circle cx="0" cy="0" r="3.4" fill="#FDE047" />
      </g>
    ))}
  </svg>
);

/**
 * Rich Side Flower Bouquet Cluster (Lotus + Marigold + Violet Orchid + Cyan Blossom + Leaves)
 * Ideal for flanking the 3D DNA showcase or rating banner.
 */
export const BotanicalBouquetAccent: React.FC<{ className?: string; flipX?: boolean }> = ({
  className = 'w-24 h-24',
  flipX = false,
}) => (
  <svg
    viewBox="0 0 120 120"
    className={`select-none pointer-events-none ${flipX ? '-scale-x-100' : ''} ${className}`}
    aria-hidden="true"
  >
    {/* Leaves */}
    <path d="M18 96 C 12 64, 24 38, 48 22 C 56 50, 44 76, 18 96 Z" fill="#10B981" opacity="0.72" />
    <path d="M24 98 C 52 98, 78 86, 98 62 C 74 52, 46 64, 24 98 Z" fill="#2DD4BF" opacity="0.65" />
    {/* Pink Lotus */}
    <g transform="translate(52, 54)">
      <ellipse cx="0" cy="-16" rx="8" ry="16" fill="#FB7185" opacity="0.95" />
      <ellipse cx="0" cy="-15" rx="7.5" ry="15" fill="#F472B6" transform="rotate(42)" opacity="0.9" />
      <ellipse cx="0" cy="-15" rx="7.5" ry="15" fill="#F472B6" transform="rotate(-42)" opacity="0.9" />
      <ellipse cx="0" cy="-12" rx="6.5" ry="12" fill="#FDA4AF" transform="rotate(78)" opacity="0.88" />
      <ellipse cx="0" cy="-12" rx="6.5" ry="12" fill="#FDA4AF" transform="rotate(-78)" opacity="0.88" />
      <circle cx="0" cy="0" r="5.5" fill="#FBBF24" />
    </g>
    {/* Golden Marigold */}
    <g transform="translate(86, 40) scale(0.72)">
      <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FDE047" opacity="0.95" />
      <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FBBF24" transform="rotate(60)" opacity="0.92" />
      <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FB923C" transform="rotate(120)" opacity="0.9" />
      <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FDE047" transform="rotate(180)" opacity="0.95" />
      <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FBBF24" transform="rotate(240)" opacity="0.92" />
      <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FB923C" transform="rotate(300)" opacity="0.9" />
      <circle cx="0" cy="0" r="4.5" fill="#FB7185" />
    </g>
    {/* Orchid Violet */}
    <g transform="translate(76, 86) scale(0.65)">
      <ellipse cx="0" cy="-12" rx="6" ry="12" fill="#A78BFA" opacity="0.92" />
      <ellipse cx="0" cy="-12" rx="6" ry="12" fill="#C4B5FD" transform="rotate(72)" opacity="0.88" />
      <ellipse cx="0" cy="-12" rx="6" ry="12" fill="#A78BFA" transform="rotate(144)" opacity="0.92" />
      <ellipse cx="0" cy="-12" rx="6" ry="12" fill="#C4B5FD" transform="rotate(216)" opacity="0.88" />
      <ellipse cx="0" cy="-12" rx="6" ry="12" fill="#A78BFA" transform="rotate(288)" opacity="0.92" />
      <circle cx="0" cy="0" r="4" fill="#FEF08A" />
    </g>
  </svg>
);

/**
 * Colorful Horizontal Botanical Flower Garland Banner for hero headers & showcase dividers.
 */
export const FloralGarlandBanner: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`w-full flex items-center justify-center gap-2 select-none pointer-events-none ${className}`} aria-hidden="true">
    <svg viewBox="0 0 640 54" className="w-full max-w-3xl h-10 sm:h-12 overflow-visible">
      <defs>
        <linearGradient id="vineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FB7185" stopOpacity="0.15" />
          <stop offset="28%" stopColor="#34D399" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#FBBF24" stopOpacity="0.95" />
          <stop offset="72%" stopColor="#2DD4BF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <path
        d="M12 28 Q 160 10, 320 26 T 628 26"
        fill="none"
        stroke="url(#vineGrad)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Far Left Jasmine/Daisy */}
      <g transform="translate(56, 26) scale(0.55)">
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#FDE68A" opacity="0.92" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#F9A8D4" transform="rotate(72)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#FDE68A" transform="rotate(144)" opacity="0.92" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#F9A8D4" transform="rotate(216)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#FDE68A" transform="rotate(288)" opacity="0.92" />
        <circle cx="0" cy="0" r="4.2" fill="#34D399" />
      </g>
      {/* Left Coral-Pink Lotus */}
      <g transform="translate(132, 22) scale(0.75)">
        <ellipse cx="0" cy="-14" rx="7" ry="14" fill="#FB7185" opacity="0.95" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#F472B6" transform="rotate(55)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#F472B6" transform="rotate(-55)" opacity="0.9" />
        <circle cx="0" cy="0" r="4.5" fill="#FDE047" />
      </g>
      {/* Left-Mid Orchid */}
      <g transform="translate(226, 20) scale(0.62)">
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#A78BFA" opacity="0.95" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#C4B5FD" transform="rotate(72)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#A78BFA" transform="rotate(144)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#C4B5FD" transform="rotate(216)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#A78BFA" transform="rotate(288)" opacity="0.9" />
        <circle cx="0" cy="0" r="4.2" fill="#FBBF24" />
      </g>
      {/* Center Crown Lotus + Emerald Leaves */}
      <g transform="translate(320, 26) scale(1.06)">
        <path d="M-30 0 C -18 -11, -10 -11, -4 0 C -10 11, -18 11, -30 0 Z" fill="#34D399" opacity="0.95" />
        <path d="M30 0 C 18 -11, 10 -11, 4 0 C 10 11, 18 11, 30 0 Z" fill="#2DD4BF" opacity="0.95" />
        <ellipse cx="0" cy="-15" rx="7" ry="15" fill="#FBBF24" opacity="0.96" />
        <ellipse cx="0" cy="-14" rx="6.5" ry="14" fill="#FB7185" transform="rotate(42)" opacity="0.92" />
        <ellipse cx="0" cy="-14" rx="6.5" ry="14" fill="#FB7185" transform="rotate(-42)" opacity="0.92" />
        <circle cx="0" cy="0" r="5" fill="#FEF08A" />
        <circle cx="0" cy="0" r="2.2" fill="#E11D48" />
      </g>
      {/* Right-Mid Cyan/Teal Blossom */}
      <g transform="translate(414, 21) scale(0.62)">
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#22D3EE" opacity="0.95" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#67E8F9" transform="rotate(72)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#22D3EE" transform="rotate(144)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#67E8F9" transform="rotate(216)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#22D3EE" transform="rotate(288)" opacity="0.9" />
        <circle cx="0" cy="0" r="4.2" fill="#FDE047" />
      </g>
      {/* Right Marigold */}
      <g transform="translate(508, 24) scale(0.75)">
        <ellipse cx="0" cy="-14" rx="7" ry="14" fill="#FBBF24" opacity="0.95" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FB923C" transform="rotate(55)" opacity="0.92" />
        <ellipse cx="0" cy="-13" rx="6.5" ry="13" fill="#FB923C" transform="rotate(-55)" opacity="0.92" />
        <circle cx="0" cy="0" r="4.5" fill="#FB7185" />
      </g>
      {/* Far Right Rose */}
      <g transform="translate(584, 24) scale(0.55)">
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#F43F5E" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#FB7185" transform="rotate(72)" opacity="0.88" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#F43F5E" transform="rotate(144)" opacity="0.9" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#FB7185" transform="rotate(216)" opacity="0.88" />
        <ellipse cx="0" cy="-13" rx="6" ry="13" fill="#F43F5E" transform="rotate(288)" opacity="0.9" />
        <circle cx="0" cy="0" r="4" fill="#FEF08A" />
      </g>
    </svg>
  </div>
);

/**
 * Colorful floral & botanical leaf divider flourish for titles and sections.
 */
export const BotanicalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 select-none pointer-events-none ${className}`} aria-hidden="true">
    <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-rose-400/55 to-emerald-400/80" />
    <svg viewBox="0 0 88 28" className="w-16 h-6 shrink-0">
      <path d="M6 14 C 16 4, 24 6, 30 14 C 24 22, 16 24, 6 14 Z" fill="#34D399" opacity="0.95" />
      <path d="M82 14 C 72 4, 64 6, 58 14 C 64 22, 72 24, 82 14 Z" fill="#2DD4BF" opacity="0.95" />
      <ellipse cx="44" cy="6" rx="4.5" ry="8" fill="#FB7185" opacity="0.95" />
      <ellipse cx="44" cy="22" rx="4.5" ry="8" fill="#FB7185" opacity="0.95" />
      <ellipse cx="36" cy="14" rx="8" ry="4.5" fill="#A78BFA" opacity="0.92" />
      <ellipse cx="52" cy="14" rx="8" ry="4.5" fill="#A78BFA" opacity="0.92" />
      <circle cx="44" cy="14" r="4.6" fill="#FBBF24" />
      <circle cx="44" cy="14" r="2" fill="#FFFFFF" />
    </svg>
    <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-amber-400/55 to-emerald-400/80" />
  </div>
);

/**
 * Festive scattered blossoms & pollen dots overlay for hero and page headers.
 */
export const FloatingBioPetals: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 800 200"
    preserveAspectRatio="none"
    className={`select-none pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <g transform="translate(86, 42)" className="petal-float">
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FB7185" opacity="0.65" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#F472B6" transform="rotate(72)" opacity="0.6" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#F472B6" transform="rotate(144)" opacity="0.6" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FB7185" transform="rotate(216)" opacity="0.6" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FB7185" transform="rotate(288)" opacity="0.6" />
      <circle cx="0" cy="0" r="3.6" fill="#FDE047" opacity="0.88" />
    </g>
    <g transform="translate(260, 146) scale(0.9)" className="petal-float" style={{ animationDelay: '-2.2s' }}>
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#34D399" opacity="0.55" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#2DD4BF" transform="rotate(90)" opacity="0.55" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#34D399" transform="rotate(180)" opacity="0.55" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#2DD4BF" transform="rotate(270)" opacity="0.55" />
      <circle cx="0" cy="0" r="3.5" fill="#FBBF24" opacity="0.82" />
    </g>
    <g transform="translate(530, 34) scale(0.95)" className="petal-float" style={{ animationDelay: '-4s' }}>
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#A78BFA" opacity="0.62" />
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#C4B5FD" transform="rotate(72)" opacity="0.58" />
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#A78BFA" transform="rotate(144)" opacity="0.58" />
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#C4B5FD" transform="rotate(216)" opacity="0.58" />
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#A78BFA" transform="rotate(288)" opacity="0.58" />
      <circle cx="0" cy="0" r="3.2" fill="#FDE047" opacity="0.86" />
    </g>
    <g transform="translate(712, 128)" className="petal-float" style={{ animationDelay: '-1.5s' }}>
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FBBF24" opacity="0.64" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FB923C" transform="rotate(60)" opacity="0.6" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FB7185" transform="rotate(120)" opacity="0.6" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FBBF24" transform="rotate(180)" opacity="0.6" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FB923C" transform="rotate(240)" opacity="0.6" />
      <ellipse cx="0" cy="-10" rx="5" ry="10" fill="#FB7185" transform="rotate(300)" opacity="0.6" />
      <circle cx="0" cy="0" r="3.8" fill="#FEF08A" opacity="0.9" />
    </g>
    <g transform="translate(410, 174) scale(0.75)" className="petal-float" style={{ animationDelay: '-3.1s' }}>
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#22D3EE" opacity="0.55" />
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#67E8F9" transform="rotate(90)" opacity="0.52" />
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#22D3EE" transform="rotate(180)" opacity="0.55" />
      <ellipse cx="0" cy="-9" rx="4.5" ry="9" fill="#67E8F9" transform="rotate(270)" opacity="0.52" />
      <circle cx="0" cy="0" r="3.2" fill="#FDE047" opacity="0.8" />
    </g>
    <circle cx="170" cy="96" r="2.8" fill="#6EE7B7" opacity="0.65" />
    <circle cx="385" cy="24" r="3" fill="#F9A8D4" opacity="0.65" />
    <circle cx="620" cy="96" r="2.6" fill="#FDE68A" opacity="0.65" />
    <circle cx="445" cy="148" r="2.4" fill="#38BDF8" opacity="0.55" />
  </svg>
);

/**
 * Compact floral ribbon cluster for card headers and badges.
 */
export const FloralRibbonAccent: React.FC<{ className?: string }> = ({ className = 'w-14 h-5' }) => (
  <svg viewBox="0 0 84 28" className={`select-none pointer-events-none shrink-0 ${className}`} aria-hidden="true">
    <path d="M4 14 C 14 5, 22 6, 28 14 C 22 22, 14 23, 4 14 Z" fill="#34D399" opacity="0.92" />
    <path d="M80 14 C 70 5, 62 6, 56 14 C 62 22, 70 23, 80 14 Z" fill="#2DD4BF" opacity="0.92" />
    <g transform="translate(42, 14)">
      <ellipse cx="0" cy="-8" rx="4" ry="8" fill="#FB7185" opacity="0.96" />
      <ellipse cx="0" cy="-8" rx="4" ry="8" fill="#F472B6" transform="rotate(72)" opacity="0.92" />
      <ellipse cx="0" cy="-8" rx="4" ry="8" fill="#A78BFA" transform="rotate(144)" opacity="0.92" />
      <ellipse cx="0" cy="-8" rx="4" ry="8" fill="#F472B6" transform="rotate(216)" opacity="0.92" />
      <ellipse cx="0" cy="-8" rx="4" ry="8" fill="#FB7185" transform="rotate(288)" opacity="0.92" />
      <circle cx="0" cy="0" r="3.6" fill="#FBBF24" />
    </g>
  </svg>
);
