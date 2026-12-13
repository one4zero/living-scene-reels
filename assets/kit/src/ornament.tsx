import React from "react";
import { rnd } from "./ui";

/* «Гильош-рябь»: медальон из сплетённых волн (как гравировка) и тихих кругов на воде в центре.
   Никаких лучей и лепестков — не звезда и не розетка (амплитуда волн мала по сравнению с радиусом).
   noise 0…1 — «рассеянность»: линии начинают дрожать и ломаться (шёпот, посторонние мысли);
   при noise=0 — идеально ровные круги (спокойная сцена). */

/** Замкнутая волна r = R + A·sin(nθ + ph) + шум. */
const wave = (R: number, A: number, n: number, ph: number, noise: number, fr: number, seed: number, steps = 360): string => {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    let r = R + A * Math.sin(n * a + ph);
    if (noise > 0) {
      r +=
        noise *
        (R * 0.035 * Math.sin(3 * a + fr * 0.09 + seed) +
          R * 0.022 * Math.sin(7 * a - fr * 0.13 + seed * 2.1) +
          R * 0.012 * Math.sin(19 * a + fr * 0.31 + seed * 3.7));
    }
    d += `${i ? "L" : "M"} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)} `;
  }
  return d + "Z";
};

const DOTS = Array.from({ length: 90 }, (_, i) => (i / 90) * Math.PI * 2);

/* ---------- свободные пылинки ---------- */
const MOTES = Array.from({ length: 56 }, (_, i) => ({
  x: rnd(i * 5 + 1) * 1240 - 80,
  y: rnd(i * 5 + 2) * 2100 - 90,
  d: [0.35, 0.7, 1.15][i % 3],
  sp: 0.16 + rnd(i * 5 + 3) * 0.3,
  ph: rnd(i * 5 + 4) * 6.28,
}));
const DROP = 120; // период «капли» в центре

type RingsP = { fr: number; col: string; k: number; tf: (d: number) => string; spin?: number; w?: number; noise?: number };

/** Кольца медальона. tf(depth) — трансформация слоя (параллакс), k — общая прозрачность. */
const Rings: React.FC<RingsP> = ({ fr, col, k, tf, spin = 0, w = 1, noise = 0 }) => {
  const rot = (deg: number) => `rotate(${deg.toFixed(2)})`;
  const sw = (x: number) => x * w;
  const line = { fill: "none", stroke: col, strokeLinejoin: "round" as const };
  // плавное «дыхание» фаз — волны медленно переплетаются
  const ph = fr * 0.012;
  return (
    <>
      {/* внешний пояс: тонкая пара колец + ряд точек */}
      <g transform={`${tf(0.5)} ${rot(fr * 0.025 + spin * 0.5)}`} opacity={0.2 * k}>
        <path d={wave(474, 0, 1, 0, noise * 0.6, fr, 1)} {...line} strokeWidth={sw(1.5)} />
        <path d={wave(462, 0, 1, 0, noise * 0.6, fr, 2)} {...line} strokeWidth={sw(0.8)} />
        {DOTS.map((a, i) => {
          const r = 448 + noise * 9 * Math.sin(a * 5 + fr * 0.2);
          return <circle key={i} cx={r * Math.cos(a)} cy={r * Math.sin(a)} r={sw(i % 3 ? 1.8 : 3)} fill={col} />;
        })}
      </g>
      {/* коса: три волны со сдвигом фаз */}
      <g transform={`${tf(0.62)} ${rot(-fr * 0.04 - spin)}`} opacity={0.24 * k}>
        {[0, 1, 2].map((j) => (
          <path key={j} d={wave(400, 15, 30, ph + (j * 2 * Math.PI) / 3, noise, fr, 3 + j)} {...line} strokeWidth={sw(1.3)} />
        ))}
        <path d={wave(377, 0, 1, 0, noise * 0.8, fr, 7)} {...line} strokeWidth={sw(0.9)} />
        <path d={wave(423, 0, 1, 0, noise * 0.8, fr, 8)} {...line} strokeWidth={sw(0.9)} />
      </g>
      {/* двойное кольцо — по нему идёт край шторки */}
      <g transform={tf(0.7)} opacity={0.2 * k}>
        <path d={wave(346, 0, 1, 0, noise * 0.7, fr, 9)} {...line} strokeWidth={sw(1.4)} />
        <path d={wave(338, 0, 1, 0, noise * 0.7, fr, 10)} {...line} strokeWidth={sw(0.7)} />
      </g>
      {/* второй пояс: две встречные волны (цепочка) */}
      <g transform={`${tf(0.8)} ${rot(fr * 0.06 + spin * 1.3)}`} opacity={0.22 * k}>
        <path d={wave(290, 13, 20, -ph * 1.4, noise, fr, 11)} {...line} strokeWidth={sw(1.4)} />
        <path d={wave(290, 13, 20, -ph * 1.4 + Math.PI, noise, fr, 12)} {...line} strokeWidth={sw(1.4)} />
      </g>
      {/* внутренние кольца */}
      <g transform={`${tf(0.92)} ${rot(-fr * 0.09 - spin * 1.6)}`} opacity={0.2 * k}>
        <path d={wave(232, 0, 1, 0, noise, fr, 13)} {...line} strokeWidth={sw(1.5)} strokeDasharray="4 12" strokeLinecap="round" />
        <path d={wave(196, 0, 1, 0, noise, fr, 14)} {...line} strokeWidth={sw(0.9)} />
      </g>
    </>
  );
};

/** Фон: медальон с параллаксом, «капли» в центре, пылинки. dim — 1 после перехода, ~0.3 под основным контентом. */
export const OrnaBg: React.FC<{ fr: number; cx?: number; cy?: number; s?: number; tint?: string; dim?: number; noise?: number }> = ({
  fr,
  cx = 540,
  cy = 900,
  s = 1,
  tint = "236,244,238",
  dim = 1,
  noise = 0,
}) => {
  const ox = 42 * Math.sin(fr / 170) + 14 * Math.sin(fr / 61);
  const oy = 30 * Math.sin(fr / 230 + 1) + 10 * Math.cos(fr / 77);
  const col = `rgb(${tint})`;
  const at = (d: number) => `translate(${(cx + ox * d).toFixed(1)} ${(cy + oy * d).toFixed(1)}) scale(${s})`;
  // круги на воде: каждые DROP кадров из центра расходятся 3 тонких круга
  const ripples = [0, 1, 2, 3].map((q) => {
    const u = ((((fr + q * (DROP / 4)) % DROP) + DROP) % DROP) / DROP;
    return { r: 20 + u * 190, o: Math.sin(u * Math.PI) * (1 - u * 0.6) };
  });
  const mk = 0.55 + 0.45 * dim;
  const motes = MOTES.map((m) => {
    const y = ((((m.y - fr * m.sp * m.d) % 2100) + 2100) % 2100) - 90;
    const jit = noise * 14 * Math.sin(fr * 0.4 + m.ph * 7);
    const x = m.x + 24 * Math.sin(fr / 70 + m.ph) * m.d + ox * m.d * 1.4 + jit;
    return { x, y: y + oy * m.d * 1.4, d: m.d, tw: 0.55 + 0.45 * Math.sin(fr / 23 + m.ph * 3) };
  });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <defs>
        <filter id="obFar" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={3} />
        </filter>
        <radialGradient id="obCore">
          <stop offset="0" stopColor={`rgba(${tint},0.09)`} />
          <stop offset="1" stopColor={`rgba(${tint},0)`} />
        </radialGradient>
      </defs>
      <g transform={`${at(0.3)} scale(1.55) rotate(${(fr * 0.02).toFixed(2)})`} filter="url(#obFar)" opacity={0.07 * dim}>
        {[0, 1].map((j) => (
          <path key={j} d={wave(400, 15, 30, j * Math.PI, noise, fr, 20 + j)} fill="none" stroke={col} strokeWidth={2.2} />
        ))}
      </g>
      <g transform={at(0.5)} opacity={0.5 + 0.5 * dim}>
        <circle r={480} fill="url(#obCore)" />
      </g>
      <g transform={at(0.95)}>
        {ripples.map((p, i) => (
          <path key={i} d={wave(p.r, 0, 1, 0, noise * 1.4, fr, 30 + i, 120)} fill="none" stroke={col} strokeWidth={1.2} opacity={0.16 * p.o * dim} />
        ))}
      </g>
      <Rings fr={fr} col={col} k={dim} tf={at} noise={noise} />
      {motes.map((m, i) => (
        <circle
          key={`m${i}`}
          cx={m.x}
          cy={m.y}
          r={1 + 1.5 * m.d}
          fill={col}
          opacity={Math.min(0.55, (0.1 + 0.2 * m.d) * m.tw * mk)}
          filter={m.d > 1 ? "url(#obFar)" : undefined}
        />
      ))}
    </svg>
  );
};

/** Переход: медальон налетает из центра и раскручивается; его кольцо (r=346) идёт по краю шторки-ириса R. */
export const OrnaWipe: React.FC<{ fr: number; t: number; R: number; cx?: number; cy?: number; tint?: string }> = ({ fr, t, R, cx = 540, cy = 900, tint = "240,248,242" }) => {
  if (t <= 0 || t >= 1) return null;
  const s = Math.max(0.02, R / 346);
  const k = 2.3 * Math.pow(Math.sin(Math.PI * t), 0.7);
  const col = `rgb(${tint})`;
  const tf = () => `translate(${cx} ${cy}) scale(${s.toFixed(3)})`;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={col} strokeWidth={3} opacity={0.5 * Math.sin(Math.PI * t)} />
      <Rings fr={fr} col={col} k={k} tf={tf} spin={t * 140} w={Math.max(1, 1.6 / Math.sqrt(s))} />
    </svg>
  );
};
