import React from 'react';

interface SnowflakeItem {
  left: string;
  size: number;
  duration: string;
  delay: string;
  variant: 'white' | 'gold' | 'crystal';
}

const SNOWFLAKES: SnowflakeItem[] = [
  { left: '3%', size: 5, duration: '14s', delay: '-2s', variant: 'white' },
  { left: '7%', size: 11, duration: '18s', delay: '-8s', variant: 'crystal' },
  { left: '12%', size: 5, duration: '16s', delay: '-5s', variant: 'gold' },
  { left: '16%', size: 4, duration: '13s', delay: '-11s', variant: 'white' },
  { left: '21%', size: 12, duration: '20s', delay: '-4s', variant: 'crystal' },
  { left: '26%', size: 5, duration: '17s', delay: '-9s', variant: 'gold' },
  { left: '31%', size: 4, duration: '15s', delay: '-13s', variant: 'white' },
  { left: '36%', size: 10, duration: '19s', delay: '-6s', variant: 'crystal' },
  { left: '41%', size: 5, duration: '15s', delay: '-1s', variant: 'gold' },
  { left: '46%', size: 4, duration: '21s', delay: '-7s', variant: 'white' },
  { left: '51%', size: 12, duration: '17s', delay: '-14s', variant: 'crystal' },
  { left: '56%', size: 5, duration: '16s', delay: '-3s', variant: 'gold' },
  { left: '61%', size: 4, duration: '14s', delay: '-10s', variant: 'white' },
  { left: '66%', size: 11, duration: '20s', delay: '-5s', variant: 'crystal' },
  { left: '71%', size: 5, duration: '18s', delay: '-12s', variant: 'gold' },
  { left: '76%', size: 4, duration: '15s', delay: '-2s', variant: 'white' },
  { left: '81%', size: 12, duration: '19s', delay: '-9s', variant: 'crystal' },
  { left: '86%', size: 5, duration: '16s', delay: '-4s', variant: 'gold' },
  { left: '91%', size: 4, duration: '17s', delay: '-11s', variant: 'white' },
  { left: '96%', size: 10, duration: '15s', delay: '-7s', variant: 'crystal' },
];

export const FestiveSnowOverlay: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
  >
    {SNOWFLAKES.map((flake, idx) =>
      flake.variant === 'crystal' ? (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          fill="none"
          className="wam-snowflake absolute -top-4 text-amber-200/65"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        >
          <path
            d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <span
          key={idx}
          className={`wam-snowflake absolute -top-3 rounded-full ${
            flake.variant === 'gold' ? 'bg-amber-300/75 shadow-sm shadow-amber-400/40' : 'bg-white/70'
          }`}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      )
    )}
  </div>
);

export const FestiveGarlandBar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const bulbs = [
    { x: 40, y: 12, color: '#FACC15', delay: '0s' },
    { x: 115, y: 15, color: '#EF4444', delay: '0.5s' },
    { x: 195, y: 11, color: '#10B981', delay: '1.1s' },
    { x: 275, y: 15, color: '#FACC15', delay: '0.3s' },
    { x: 355, y: 12, color: '#EF4444', delay: '1.4s' },
    { x: 435, y: 15, color: '#FDE047', delay: '0.7s' },
    { x: 515, y: 11, color: '#10B981', delay: '0.2s' },
    { x: 595, y: 15, color: '#EF4444', delay: '1.2s' },
    { x: 675, y: 12, color: '#FACC15', delay: '0.6s' },
    { x: 755, y: 15, color: '#10B981', delay: '1.5s' },
    { x: 835, y: 11, color: '#EF4444', delay: '0.4s' },
    { x: 915, y: 15, color: '#FACC15', delay: '0.9s' },
    { x: 995, y: 12, color: '#EF4444', delay: '1.3s' },
    { x: 1075, y: 15, color: '#10B981', delay: '0.1s' },
    { x: 1155, y: 12, color: '#FACC15', delay: '0.8s' },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden h-5 ${className}`}
    >
      <svg
        viewBox="0 0 1200 22"
        preserveAspectRatio="none"
        fill="none"
        className="w-full h-full"
      >
        {/* Festive pine festoon cord */}
        <path
          d="M0 3 Q75 18 150 4 T300 4 T450 4 T600 4 T750 4 T900 4 T1050 4 T1200 4"
          stroke="rgba(16, 185, 129, 0.45)"
          strokeWidth="1.6"
          fill="none"
        />
        <path
          d="M0 4 Q75 16 150 3 T300 3 T450 3 T600 3 T750 3 T900 3 T1050 3 T1200 3"
          stroke="rgba(250, 204, 21, 0.22)"
          strokeWidth="1"
          strokeDasharray="3 5"
          fill="none"
        />
        {/* Twinkling warm Christmas lights */}
        {bulbs.map((bulb, i) => (
          <g
            key={i}
            className="wam-twinkle"
            style={{ animationDelay: bulb.delay }}
          >
            <circle cx={bulb.x} cy={bulb.y} r="5.5" fill={bulb.color} opacity="0.22" />
            <circle cx={bulb.x} cy={bulb.y} r="2.4" fill={bulb.color} opacity="0.92" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const FestiveCornerOrnament: React.FC<{
  className?: string;
  flip?: boolean;
}> = ({ className = '', flip = false }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 210 140"
    fill="none"
    className={`pointer-events-none select-none ${flip ? '-scale-x-100' : ''} ${className}`}
  >
    {/* Lush winter pine boughs */}
    <path
      d="M208 4C168 12 135 32 106 64"
      stroke="rgba(16, 185, 129, 0.55)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M196 4C178 24 166 44 160 66"
      stroke="rgba(16, 185, 129, 0.35)"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M188 9L176 31M173 16L162 42M156 26L149 52M138 38L134 62M120 51L118 72"
      stroke="rgba(16, 185, 129, 0.42)"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    <path
      d="M192 8L204 26M178 15L192 34M162 24L177 44M145 36L158 55M127 49L139 66"
      stroke="rgba(16, 185, 129, 0.38)"
      strokeWidth="1.3"
      strokeLinecap="round"
    />

    {/* Hanging Crimson Christmas Bauble */}
    <line x1="176" y1="22" x2="176" y2="52" stroke="rgba(250, 204, 21, 0.5)" strokeWidth="1" />
    <rect x="173" y="50" width="6" height="3" rx="1" fill="rgba(250, 204, 21, 0.8)" />
    <circle cx="176" cy="63" r="10.5" fill="rgba(220, 38, 38, 0.72)" stroke="rgba(252, 165, 165, 0.45)" strokeWidth="1" />
    <circle cx="173" cy="60" r="2.2" fill="rgba(255, 255, 255, 0.4)" />

    {/* Hanging Gold Christmas Bauble */}
    <line x1="142" y1="36" x2="142" y2="70" stroke="rgba(250, 204, 21, 0.5)" strokeWidth="1" />
    <rect x="139.5" y="68" width="5" height="3" rx="1" fill="rgba(250, 204, 21, 0.85)" />
    <circle cx="142" cy="79" r="8.5" fill="rgba(250, 204, 21, 0.72)" stroke="rgba(254, 240, 138, 0.5)" strokeWidth="1" />
    <circle cx="139.5" cy="76.5" r="1.8" fill="rgba(255, 255, 255, 0.45)" />

    {/* Glowing 8-point Gold Bethlehem Star */}
    <path
      d="M110 82L112.8 92.2L123 95L112.8 97.8L110 108L107.2 97.8L97 95L107.2 92.2L110 82Z"
      fill="rgba(250, 204, 21, 0.78)"
      className="wam-twinkle"
    />

    {/* Holly berries & sparkle dots */}
    <circle cx="152" cy="18" r="2.6" fill="rgba(239, 68, 68, 0.8)" />
    <circle cx="158" cy="22" r="2.2" fill="rgba(239, 68, 68, 0.75)" />
    <circle cx="122" cy="40" r="2.3" fill="rgba(250, 204, 21, 0.75)" />
    <circle cx="96" cy="64" r="2.2" fill="rgba(239, 68, 68, 0.7)" />
  </svg>
);
