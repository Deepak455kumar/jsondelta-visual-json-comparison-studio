import React from 'react';

export function AmbientWaves() {
  return (
    <svg
      className="ambient-waves"
      viewBox="0 0 1440 900"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M-60,340 C95,390 190,520 340,620 C210,670 70,630 -60,540 Z"
        fill="var(--wave-fill-primary)"
      />
      <path
        d="M-80,140 C60,180 150,260 220,380 C110,360 10,300 -80,240 Z"
        fill="var(--wave-fill-secondary)"
      />
      <path
        d="M1500,560 C1370,620 1280,740 1150,900 L1500,900 Z"
        fill="var(--wave-fill-primary)"
      />
      <path
        d="M1500,690 C1390,740 1320,820 1260,910 L1500,910 Z"
        fill="var(--wave-fill-secondary)"
      />
    </svg>
  );
}
