/** Cherry blossom SVG branch drawn inline */
export function CherryBlossomBranch({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 280 120"
      className="h-auto w-[230px] sm:w-[280px]"
      aria-hidden
      style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}
    >
      {/* Main branch */}
      <path
        d="M10,110 Q60,80 100,60 Q140,40 180,50 Q220,60 260,40"
        fill="none"
        stroke="#7a4a38"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      {/* Sub-branches */}
      <path d="M80,68 Q90,48 100,38" fill="none" stroke="#7a4a38" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.45" />
      <path d="M130,52 Q138,32 148,22" fill="none" stroke="#7a4a38" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.45" />
      <path d="M180,50 Q185,30 192,18" fill="none" stroke="#7a4a38" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.4" />
      <path d="M220,45 Q228,28 235,16" fill="none" stroke="#7a4a38" strokeWidth="1.0" strokeLinecap="round" strokeOpacity="0.38" />

      {/* Blossoms — 5-petal flowers */}
      {([
        [100, 38, 10],
        [86, 58, 9],
        [148, 22, 11],
        [136, 42, 8],
        [192, 18, 10],
        [178, 44, 8],
        [235, 16, 9],
        [220, 40, 7],
        [260, 40, 8],
        [60, 82, 7],
        [165, 34, 6],
      ] as [number, number, number][]).map(([cx, cy, r], i) => (
        <g key={i} transform={`translate(${cx},${cy})`} opacity={0.85 + (i % 3) * 0.05}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx={0}
              cy={-r * 0.55}
              rx={r * 0.42}
              ry={r * 0.52}
              fill={i % 2 === 0 ? "#f0a0b0" : "#f8ccd8"}
              fillOpacity={0.82}
              transform={`rotate(${a})`}
            />
          ))}
          <circle cx={0} cy={0} r={r * 0.28} fill="#fce8ec" fillOpacity={0.95} />
          <circle cx={0} cy={0} r={r * 0.14} fill="#e07888" fillOpacity={0.9} />
        </g>
      ))}

      {/* Falling petals */}
      {([
        [112, 75, 14],
        [155, 62, 18],
        [200, 70, 10],
        [240, 60, 22],
        [70, 95, 16],
      ] as [number, number, number][]).map(([cx, cy, rot], i) => (
        <ellipse
          key={`p-${i}`}
          cx={cx}
          cy={cy}
          rx={4.5}
          ry={3}
          fill="#f0a0b0"
          fillOpacity={0.45}
          transform={`rotate(${rot},${cx},${cy})`}
        />
      ))}
    </svg>
  );
}

/** Gold filigree corner ornament drawn inline */
export function FiligreeCorner({ size = 80 }: { size?: number }) {
  return (
    <svg viewBox="0 0 80 80" width={size} height={size} aria-hidden style={{ overflow: "visible" }}>
      <path
        d="M2,2 L30,2 M2,2 L2,30"
        stroke="#d4af37"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.7"
        fill="none"
      />
      <path
        d="M8,2 Q8,8 2,8"
        stroke="#d4af37"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity="0.5"
        fill="none"
      />
      <path
        d="M18,2 Q18,14 10,18 Q4,20 2,18"
        stroke="#d4af37"
        strokeWidth="0.8"
        strokeLinecap="round"
        strokeOpacity="0.45"
        fill="none"
      />
      <circle cx="30" cy="2" r="1.8" fill="#d4af37" fillOpacity="0.6" />
      <circle cx="2" cy="30" r="1.8" fill="#d4af37" fillOpacity="0.6" />
      <circle cx="2" cy="2" r="2.5" fill="#d4af37" fillOpacity="0.55" />
    </svg>
  );
}
