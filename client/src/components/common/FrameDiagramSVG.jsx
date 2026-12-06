import React from 'react';

export function FrameDiagramSVG({
  frameShape = 'round',
  category = 'eyeglasses',
  colorHex = '#3e2723',
  secondaryHex = '#8d6e63',
  lensTintHex = '#eef6f9',
  lensOpacity = 0.18,
  showMeasurements = false,
  measurements = {},
  overlayOnly = false,
  className = 'w-full h-auto',
}) {
  const uid = React.useId().replace(/:/g, '');
  const strokeW =
    frameShape === 'aviator' || frameShape === 'geometric' ? 4.2 : 7.5;
  const accent = secondaryHex || colorHex;

  if (category === 'contact-lenses' && !overlayOnly) {
    return (
      <svg viewBox="0 0 320 180" className={className} fill="none">
        <defs>
          <radialGradient id={`contactGlow-${uid}`} cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="55%" stopColor={colorHex} stopOpacity="0.35" />
            <stop offset="100%" stopColor={colorHex} stopOpacity="0.85" />
          </radialGradient>
        </defs>
        <ellipse cx="160" cy="138" rx="88" ry="14" fill="#e5dfd5" opacity="0.7" />
        {/* Blister Pack */}
        <rect x="74" y="42" width="172" height="90" rx="18" fill="#ffffff" stroke="#d5cec2" strokeWidth="2" />
        <rect x="84" y="52" width="152" height="70" rx="12" fill="#f5f9fc" stroke="#cbd5e1" strokeWidth="1.5" />
        {/* Contact Lens */}
        <circle cx="160" cy="87" r="28" fill={`url(#contactGlow-${uid})`} stroke={colorHex} strokeWidth="2" />
        <path d="M145 76 C152 69, 165 69, 172 75" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
        <text x="160" y="158" textAnchor="middle" fill="#6b655d" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
          Sterile Hydrogel · UV Blocking · High Dk/t
        </text>
      </svg>
    );
  }

  if (category === 'accessories' && !overlayOnly) {
    return (
      <svg viewBox="0 0 320 180" className={className} fill="none">
        <ellipse cx="160" cy="144" rx="112" ry="12" fill="#e5dfd5" opacity="0.75" />
        {/* Leather Hard Case */}
        <rect x="46" y="64" width="166" height="72" rx="14" fill={colorHex} />
        <rect x="46" y="64" width="166" height="32" rx="14" fill={secondaryHex || colorHex} opacity="0.45" />
        <path d="M54 96 H204" stroke="#f5efe6" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.7" />
        <rect x="114" y="88" width="30" height="14" rx="4" fill="#d4af37" opacity="0.9" />
        {/* Optical Spray Bottle */}
        <rect x="228" y="58" width="34" height="78" rx="8" fill="#2c4a3e" />
        <rect x="236" y="42" width="18" height="16" rx="3" fill="#1a1917" />
        <rect x="232" y="76" width="26" height="34" rx="2" fill="#faf8f5" opacity="0.92" />
        <line x1="237" y1="88" x2="253" y2="88" stroke="#2c4a3e" strokeWidth="2" />
        <line x1="237" y1="95" x2="250" y2="95" stroke="#6b655d" strokeWidth="1.5" />
      </svg>
    );
  }

  const renderLenses = () => {
    switch (frameShape) {
      case 'round':
        return (
          <>
            {/* Bridge */}
            <path d="M142 84 C150 72, 170 72, 178 84" stroke={colorHex} strokeWidth={strokeW} strokeLinecap="round" />
            {/* Left & Right Round Rims */}
            <circle cx="104" cy="90" r="39" fill={lensTintHex} fillOpacity={lensOpacity} stroke={colorHex} strokeWidth={strokeW} />
            <circle cx="216" cy="90" r="39" fill={lensTintHex} fillOpacity={lensOpacity} stroke={colorHex} strokeWidth={strokeW} />
            {/* Reflections */}
            <path d="M80 78 L98 60" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <path d="M192 78 L210 60" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          </>
        );
      case 'cat-eye':
        return (
          <>
            <path d="M143 84 C151 74, 169 74, 177 84" stroke={colorHex} strokeWidth={strokeW} strokeLinecap="round" />
            {/* Left Cat-Eye */}
            <path
              d="M54 64 C76 58, 126 62, 144 82 C146 112, 126 128, 99 128 C70 128, 57 104, 54 64 Z"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {/* Right Cat-Eye */}
            <path
              d="M266 64 C244 58, 194 62, 176 82 C174 112, 194 128, 221 128 C250 128, 263 104, 266 64 Z"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <path d="M72 78 L92 66" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
            <path d="M192 78 L212 66" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
          </>
        );
      case 'aviator':
        return (
          <>
            {/* Double Bridge */}
            <path d="M132 63 H188" stroke={colorHex} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M142 79 C152 72, 168 72, 178 79" stroke={colorHex} strokeWidth="3.5" strokeLinecap="round" />
            {/* Teardrop Rims */}
            <path
              d="M62 66 C84 60, 124 62, 142 76 C144 108, 128 134, 100 134 C72 134, 58 106, 62 66 Z"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <path
              d="M258 66 C236 60, 196 62, 178 76 C176 108, 192 134, 220 134 C248 134, 262 106, 258 66 Z"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <path d="M78 82 L98 68" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
            <path d="M194 82 L214 68" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
          </>
        );
      case 'geometric':
        return (
          <>
            <path d="M142 84 H178" stroke={colorHex} strokeWidth={strokeW} strokeLinecap="round" />
            <polygon
              points="74,62 128,58 144,82 134,122 80,124 62,92"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <polygon
              points="246,62 192,58 176,82 186,122 240,124 258,92"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <path d="M84 78 L104 65" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
            <path d="M198 78 L218 65" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          </>
        );
      case 'oval':
        return (
          <>
            <path d="M142 86 C150 76, 170 76, 178 86" stroke={colorHex} strokeWidth={strokeW} strokeLinecap="round" />
            <ellipse cx="102" cy="90" rx="41" ry="30" fill={lensTintHex} fillOpacity={lensOpacity} stroke={colorHex} strokeWidth={strokeW} />
            <ellipse cx="218" cy="90" rx="41" ry="30" fill={lensTintHex} fillOpacity={lensOpacity} stroke={colorHex} strokeWidth={strokeW} />
            <path d="M78 80 L96 68" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.55" />
            <path d="M194 80 L212 68" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.55" />
          </>
        );
      case 'wayfarer':
        return (
          <>
            <path d="M140 76 H180" stroke={colorHex} strokeWidth={strokeW + 1} strokeLinecap="round" />
            <path
              d="M56 64 L142 68 L136 118 C134 126, 124 130, 100 130 C76 130, 64 122, 60 106 Z"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <path
              d="M264 64 L178 68 L184 118 C186 126, 196 130, 220 130 C244 130, 256 122, 260 106 Z"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            <circle cx="64" cy="70" r="2.2" fill={accent} />
            <circle cx="256" cy="70" r="2.2" fill={accent} />
            <path d="M76 84 L96 72" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.48" />
            <path d="M194 84 L214 72" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.48" />
          </>
        );
      case 'rectangle':
      default:
        return (
          <>
            <path d="M143 82 H177" stroke={colorHex} strokeWidth={strokeW} strokeLinecap="round" />
            <rect
              x="60"
              y="62"
              width="84"
              height="56"
              rx="14"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
            />
            <rect
              x="176"
              y="62"
              width="84"
              height="56"
              rx="14"
              fill={lensTintHex}
              fillOpacity={lensOpacity}
              stroke={colorHex}
              strokeWidth={strokeW}
            />
            <path d="M76 80 L96 68" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.52" />
            <path d="M192 80 L212 68" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" opacity="0.52" />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 320 180" className={className} fill="none" aria-labelledby={uid}>
      {!overlayOnly && (
        <>
          <ellipse cx="160" cy="152" rx="108" ry="10" fill="#e5dfd5" opacity="0.65" />
          {/* Subtle Temple Arms */}
          <path d="M60 72 L30 56 C24 53, 20 56, 20 62" stroke={accent} strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
          <path d="M260 72 L290 56 C296 53, 300 56, 300 62" stroke={accent} strokeWidth="4.5" strokeLinecap="round" opacity="0.65" />
        </>
      )}

      {/* Hinge Endpieces */}
      <line x1="50" y1="73" x2="62" y2="73" stroke={accent} strokeWidth="5" strokeLinecap="round" />
      <line x1="258" y1="73" x2="270" y2="73" stroke={accent} strokeWidth="5" strokeLinecap="round" />

      {renderLenses()}

      {showMeasurements && !overlayOnly && (
        <g fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif" fill="#6b655d">
          {/* Total Width */}
          <line x1="52" y1="32" x2="268" y2="32" stroke="#b47b44" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="52" cy="32" r="2.5" fill="#b47b44" />
          <circle cx="268" cy="32" r="2.5" fill="#b47b44" />
          <rect x="122" y="21" width="76" height="18" rx="9" fill="#faf8f5" stroke="#e5dfd5" />
          <text x="160" y="33" textAnchor="middle" fill="#1a1917" fontWeight="600">
            {measurements.totalWidth || 138} mm
          </text>

          {/* Lens Width */}
          <line x1="62" y1="145" x2="142" y2="145" stroke="#2c4a3e" strokeWidth="1.2" />
          <text x="102" y="160" textAnchor="middle" fill="#2c4a3e" fontWeight="600">
            Lens {measurements.lensWidth || 50}mm
          </text>

          {/* Bridge */}
          <line x1="144" y1="145" x2="176" y2="145" stroke="#b47b44" strokeWidth="1.2" />
          <text x="160" y="160" textAnchor="middle" fill="#b47b44" fontWeight="600">
            {measurements.bridgeWidth || 20}mm
          </text>

          {/* Lens Height */}
          <line x1="278" y1="62" x2="278" y2="124" stroke="#2c4a3e" strokeWidth="1.2" />
          <text x="294" y="96" textAnchor="middle" fill="#2c4a3e" fontWeight="600">
            {measurements.lensHeight || 42}mm
          </text>
        </g>
      )}
    </svg>
  );
}
