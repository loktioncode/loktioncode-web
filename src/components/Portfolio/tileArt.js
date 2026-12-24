import React from "react";

const INK = "#2e2640";
const Svg = ({ children }) => <svg viewBox="0 0 200 160" aria-hidden>{children}</svg>;

/* One block-shape picture per project. `.a` and `.b` nudge apart on hover. */
export const TILE_ART = {
  "camera-case": (
    <Svg>
      <g className="a">
        <rect x="24" y="52" width="70" height="96" rx="12" fill="#3b4a54" />
        <path d="M44 52V34a16 16 0 0 1 32 0v18Z" fill="#3b4a54" />
        <circle cx="60" cy="36" r="6" fill="#ffd23f" />
      </g>
      <rect x="92" y="78" width="16" height="44" rx="4" fill="#e8590c" />
      <g className="b">
        <rect x="106" y="52" width="70" height="96" rx="12" fill="#6f8796" />
        <circle cx="141" cy="90" r="24" fill={INK} />
        <circle cx="149" cy="82" r="7" fill="#fff" />
      </g>
    </Svg>
  ),
  doctera: (
    <Svg>
      <g transform="translate(20 0) scale(2.5)">
        <path className="a" fill="#fff" d="M8.161 22.919 L22.161 50.919 A11 11 0 0 0 41.839 41.081 L27.839 13.081 A11 11 0 0 0 8.161 22.919 Z" />
        <path className="b" fill="#D7263D" d="M55.839 22.919 L41.839 50.919 A11 11 0 0 1 22.161 41.081 L36.161 13.081 A11 11 0 0 1 55.839 22.919 Z" />
      </g>
    </Svg>
  ),
  firimoni: (
    <Svg>
      <rect x="92" y="62" width="16" height="88" rx="4" fill={INK} />
      <path className="a" d="M92 100A64 64 0 0 1 28 36H60A32 32 0 0 1 92 68Z" fill="#0f766e" />
      <path className="b" d="M108 82A64 64 0 0 0 172 18H140A32 32 0 0 0 108 50Z" fill="#ffd23f" />
    </Svg>
  ),
  rusero: (
    <Svg>
      <path d="M42 72h116M44 72V52M156 72V52" stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
      <rect className="a" x="8" y="38" width="74" height="13" rx="6" fill="#fff" />
      <rect className="b" x="118" y="38" width="74" height="13" rx="6" fill="#fff" />
      <rect x="66" y="54" width="68" height="44" rx="16" fill="#c93f3f" />
      <circle cx="100" cy="112" r="18" fill={INK} />
      <circle cx="106" cy="107" r="6" fill="#4ecdc4" />
    </Svg>
  ),
  healthpassport: (
    <Svg>
      <rect className="a" x="40" y="16" width="104" height="132" rx="14" fill={INK} />
      <g className="b">
        <rect x="60" y="30" width="104" height="118" rx="14" fill="#7466c0" />
        <path d="M112 52v52M86 78h52" stroke="#fff" strokeWidth="18" strokeLinecap="round" />
        <rect x="82" y="124" width="60" height="9" rx="4" fill="#ffd23f" />
      </g>
    </Svg>
  ),
  "mutemo-ai": (
    <Svg>
      <rect x="94" y="22" width="12" height="118" rx="4" fill={INK} />
      <rect x="62" y="136" width="76" height="14" rx="5" fill={INK} />
      <rect x="34" y="30" width="132" height="12" rx="5" fill={INK} />
      <path className="a" d="M10 82h68a34 34 0 0 1-68 0Z" fill="#ffd23f" />
      <path className="b" d="M122 82h68a34 34 0 0 1-68 0Z" fill="#fff" />
      <path d="M44 42 18 82M44 42l26 40M156 42l-26 40M156 42l26 40" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </Svg>
  ),
  "bantu-pay": (
    <Svg>
      <rect className="a" x="22" y="104" width="76" height="40" rx="8" fill={INK} />
      <rect className="a" x="22" y="60" width="76" height="40" rx="8" fill="#0f766e" />
      <g className="b">
        <circle cx="138" cy="92" r="50" fill="#ffd23f" />
        <path d="M138 42a50 50 0 0 1 50 50h-34a16 16 0 0 0-16-16Z" fill="#f5ae00" />
        <circle cx="138" cy="92" r="16" fill={INK} />
      </g>
    </Svg>
  ),
};
