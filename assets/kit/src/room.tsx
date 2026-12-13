import React from "react";
import { Img, interpolateColors, staticFile } from "remotion";
import { Pose, POSE, POSE_READY } from "./cast";
import { c01, lerp, rnd } from "./ui";

/**
 * Иллюстрированная комната с арочным окном: главная «живая сцена» ролика (герой, предметы, графика в окне).
 * Слои с параллаксом: небо (дальше) → стена с проёмом арки, пол, декор, герой → фонари (ближе).
 * Камера Cam {x, y, z, r}: точка (x, y) комнаты встаёт в центр кадра, z — увеличение.
 * События: облака у луны, мерцание и качание фонарей, пыль в луче, пар над чаем, огни города, птицы на рассвете.
 */
export const WIN = { x0: 120, x1: 960, top: 200, spring: 570, sill: 1150 };
export const HORIZON = 1045;
export const MOON = { x: 300, y: 405 };

const archPath = (x0: number, x1: number, top: number, spring: number, bottom: number) => {
  const cx = (x0 + x1) / 2;
  const w = x1 - x0;
  return `M ${x0} ${bottom} L ${x0} ${spring} C ${x0} ${spring - w * 0.36}, ${cx - w * 0.16} ${top + w * 0.06}, ${cx} ${top} C ${cx + w * 0.16} ${top + w * 0.06}, ${x1} ${spring - w * 0.36}, ${x1} ${spring} L ${x1} ${bottom} Z`;
};
export const WIN_PATH = archPath(WIN.x0 + 34, WIN.x1 - 34, WIN.top + 40, WIN.spring + 10, WIN.sill);

export type Cam = { x: number; y: number; z: number; r?: number };
export const camLerp = (a: Cam, b: Cam, t: number): Cam => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t), r: lerp(a.r ?? 0, b.r ?? 0, t) });
/** Трансформ слоя глубины d (1 — плоскость комнаты, <1 — дальше, >1 — ближе). */
export const layerTf = (cam: Cam, d: number): React.CSSProperties => {
  const z = 1 + (cam.z - 1) * d;
  const x = 540 + (cam.x - 540) * d;
  const y = 960 + (cam.y - 960) * d;
  return { position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(540px, 960px) rotate(${(cam.r ?? 0) * d}deg) scale(${z}) translate(${-x}px, ${-y}px)` };
};

/* ------------------------------ небо (дальний слой) ------------------------------ */
const Cloud: React.FC<{ x: number; y: number; s: number; o: number; tint: string }> = ({ x, y, s, o, tint }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} filter="url(#cloudBlur)">
    <ellipse cx={0} cy={0} rx={190} ry={26} fill={tint} />
    <ellipse cx={-70} cy={-14} rx={90} ry={24} fill={tint} />
    <ellipse cx={60} cy={-20} rx={110} ry={30} fill={tint} />
    <ellipse cx={150} cy={4} rx={80} ry={16} fill={tint} />
  </g>
);

const Bird: React.FC<{ x: number; y: number; s: number; ph: number; c: string }> = ({ x, y, s, ph, c }) => {
  const w = Math.sin(ph) * 9;
  return <path d={`M ${x - 14 * s} ${y - w * s} Q ${x - 6 * s} ${y - 4 * s} ${x} ${y} Q ${x + 6 * s} ${y - 4 * s} ${x + 14 * s} ${y - w * s}`} fill="none" stroke={c} strokeWidth={2.6 * s} strokeLinecap="round" />;
};

/** Дуга ночи в окне: луна идёт слева направо; u — доля ночи (0…1), hl — подсветка пройденной части. */
export const NIGHT = { cx: 540, cy: 1010, r: 360 };
export const nightPt = (u: number) => {
  const a = Math.PI * (1 - u);
  return { x: NIGHT.cx + NIGHT.r * Math.cos(a), y: NIGHT.cy - NIGHT.r * Math.sin(a) };
};

export const SkyLayer: React.FC<{ fr: number; dawn: number; moon: number; birdsAt?: number; night?: { u: number; hl: number; o: number; draw?: number } }> = ({ fr, dawn, moon, birdsAt, night }) => {
  const M = night ? nightPt(night.u) : MOON;
  const top = interpolateColors(dawn, [0, 0.6, 1], ["#1d2943", "#4a5a86", "#8fa2c4"]);
  const mid = interpolateColors(dawn, [0, 0.6, 1], ["#2c3a5a", "#7b7fa3", "#e9c3a8"]);
  const low = interpolateColors(dawn, [0, 0.6, 1], ["#41507a", "#c7a3a0", "#ffd9b5"]);
  const city = interpolateColors(dawn, [0, 1], ["#1b2540", "#6c6f8f"]);
  const city2 = interpolateColors(dawn, [0, 1], ["#25304f", "#8b88a6"]);
  const cloudTint = interpolateColors(dawn, [0, 1], ["rgba(190,204,236,1)", "rgba(255,226,214,1)"]);
  const stars = 1 - c01(dawn * 1.6);
  const sunY = lerp(HORIZON + 60, HORIZON - 80, c01((dawn - 0.4) / 0.6));
  const H = HORIZON;
  // облака медленно плывут; первое проходит перед луной в начале ролика
  const c1x = -220 + ((fr * 0.55) % 1700);
  const c2x = 1300 - ((fr * 0.32 + 600) % 1900);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="skyG" x1="0" y1="-400" x2="0" y2={H + 200} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={top} />
          <stop offset="0.62" stopColor={mid} />
          <stop offset="0.92" stopColor={low} />
        </linearGradient>
        <radialGradient id="moonHalo">
          <stop offset="0" stopColor="rgba(255,244,222,0.35)" />
          <stop offset="1" stopColor="rgba(255,244,222,0)" />
        </radialGradient>
        <radialGradient id="sunHalo">
          <stop offset="0" stopColor="rgba(255,236,205,0.7)" />
          <stop offset="0.25" stopColor="rgba(255,214,170,0.4)" />
          <stop offset="1" stopColor="rgba(255,214,170,0)" />
        </radialGradient>
        <mask id="cresM" maskUnits="userSpaceOnUse" x={-400} y={-400} width={1880} height={2400}>
          <rect x={-400} y={-400} width={1880} height={2400} fill="black" />
          <circle cx={M.x} cy={M.y} r={44} fill="white" />
          <circle cx={M.x + 19} cy={M.y - 10} r={40} fill="black" />
        </mask>
        <filter id="cloudBlur" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation={10} />
        </filter>
      </defs>
      <rect x={-400} y={-400} width={1880} height={H + 600} fill="url(#skyG)" />
      {stars > 0
        ? Array.from({ length: 90 }, (_, i) => {
            const x = -200 + rnd(i) * 1480;
            const y = -100 + rnd(i + 50) * (H - 150);
            const tw = 0.45 + 0.55 * Math.sin(fr / (18 + rnd(i + 9) * 20) + i);
            return <circle key={i} cx={x} cy={y} r={1 + rnd(i + 3) * 1.8} fill="#fff6e6" opacity={stars * tw * (0.35 + rnd(i + 7) * 0.5)} />;
          })
        : null}
      <g opacity={(1 - c01(dawn * 1.3)) * (0.35 + 0.65 * Math.min(1, moon))}>
        <circle cx={M.x} cy={M.y} r={130 + 70 * Math.max(0, moon - 1)} fill="url(#moonHalo)" opacity={Math.min(1.7, moon)} />
        <rect x={-400} y={-400} width={1880} height={2400} fill="#fff1d8" mask="url(#cresM)" />
      </g>
      {night ? (
        <g opacity={night.o}>
          {Array.from({ length: 49 }, (_, i) => {
            const t = i / 48;
            if (t > (night.draw ?? 1) + 0.001) return null;
            const q = nightPt(t);
            return <circle key={i} cx={q.x} cy={q.y} r={i % 12 === 0 ? 5 : 2.4} fill="rgba(255,248,238,0.6)" />;
          })}
          <path d={`M ${NIGHT.cx - NIGHT.r} ${NIGHT.cy} A ${NIGHT.r} ${NIGHT.r} 0 0 1 ${NIGHT.cx + NIGHT.r} ${NIGHT.cy}`} fill="none" stroke="#c4f0e2" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${night.hl} 1`} />
        </g>
      ) : null}
      <Cloud x={c1x} y={MOON.y + 18} s={1} o={0.2 + 0.1 * dawn} tint={cloudTint} />
      <Cloud x={c2x} y={680} s={1.4} o={0.14 + 0.1 * dawn} tint={cloudTint} />
      {dawn > 0.35 ? (
        <g opacity={c01((dawn - 0.35) / 0.3)}>
          <circle cx={640} cy={sunY} r={260} fill="url(#sunHalo)" />
          <circle cx={640} cy={sunY} r={46} fill="#fff3df" />
        </g>
      ) : null}
      {birdsAt !== undefined && fr > birdsAt
        ? Array.from({ length: 5 }, (_, i) => {
            const t = (fr - birdsAt - i * 6) / 150;
            if (t < 0 || t > 1) return null;
            const x = lerp(-60, 1140, t) - i * 26;
            const y = 560 + i * 18 - Math.sin(t * 3 + i) * 20 - t * 60;
            return <Bird key={i} x={x} y={y} s={0.9 + (i % 2) * 0.25} ph={fr / 3 + i} c="#3d4560" />;
          })
        : null}
      {/* город */}
      <path d={`M -400 ${H} L -400 ${H - 50} L 0 ${H - 50} L 0 ${H - 30} L 120 ${H - 30} L 120 ${H - 40} L 230 ${H - 40} L 230 ${H - 70} L 300 ${H - 70} L 300 ${H - 30} L 380 ${H - 30} L 380 ${H - 55} L 460 ${H - 55} L 460 ${H - 25} L 700 ${H - 25} L 700 ${H - 60} L 790 ${H - 60} L 790 ${H - 35} L 1000 ${H - 35} L 1000 ${H - 60} L 1480 ${H - 60} L 1480 ${H + 400} L -400 ${H + 400} Z`} fill={city2} />
      <g fill={city}>
        <path d={`M 700 ${H - 20} L 700 ${H - 66} C 700 ${H - 146}, 840 ${H - 146}, 840 ${H - 66} L 840 ${H - 20} Z`} />
        <rect x={766} y={H - 164} width={8} height={24} />
        <rect x={664} y={H - 236} width={20} height={226} />
        <path d={`M 660 ${H - 236} L 674 ${H - 280} L 688 ${H - 236} Z`} />
        <rect x={658} y={H - 176} width={32} height={8} />
        <rect x={858} y={H - 206} width={18} height={196} />
        <path d={`M 854 ${H - 206} L 867 ${H - 244} L 880 ${H - 206} Z`} />
        <rect x={852} y={H - 150} width={30} height={8} />
        <rect x={-400} y={H - 20} width={1880} height={420} />
      </g>
      {/* огонёк на минарете мерцает */}
      <circle cx={674} cy={H - 182} r={5} fill="#ffd9a0" opacity={(1 - dawn) * (0.6 + 0.4 * Math.sin(fr / 9))} />
      {Array.from({ length: 30 }, (_, i) => {
        const x = -100 + rnd(i + 70) * 1280;
        const y = H - 10 - rnd(i + 90) * 40;
        const on = Math.sin(fr / (40 + rnd(i) * 60) + i * 1.7) > -0.3 ? 1 : 0.15;
        return <rect key={i} x={x} y={y} width={6} height={8} fill="#ffcf8f" opacity={(1 - dawn) * on * 0.85} />;
      })}
      {[310, 905].map((x, k) => (
        <g key={x} fill={city} transform={`translate(${x} ${H - 10}) scale(${k ? -1 : 1} 1)`}>
          <path d="M -3 0 C -2 -50, 4 -100, 10 -150 L 15 -150 C 9 -100, 4 -50, 4 0 Z" />
          {[-60, -25, 10, 40, 75].map((a, j) => (
            <path key={j} d="M 12 -150 C 30 -165, 60 -160, 80 -140 C 60 -150, 34 -150, 12 -146 Z" transform={`rotate(${a + Math.sin(fr / 20 + j + k) * 3} 12 -150)`} />
          ))}
        </g>
      ))}
    </svg>
  );
};

/* ------------------------------ комната (плоскость) ------------------------------ */
/** Олива в каменной кадке; листья шевелятся. */
export const Olive: React.FC<{ fr: number }> = ({ fr }) => (
  <g>
    <path d="M 40 1250 L 60 1080 L 200 1080 L 220 1250 Z" fill="#76847c" />
    <rect x={50} y={1068} width={160} height={20} rx={6} fill="#86948b" />
    <path d="M 128 1070 C 120 980, 140 900, 118 820 M 126 960 C 150 920, 180 900, 200 860 M 122 900 C 96 860, 80 840, 60 800" stroke="#5d564b" strokeWidth={9} fill="none" strokeLinecap="round" />
    {Array.from({ length: 70 }, (_, i) => {
      const a = rnd(i) * Math.PI * 2;
      const rr = 30 + rnd(i + 5) * 110;
      const cx = 125 + Math.cos(a) * rr * 0.9 + Math.sin(fr / 28 + i * 0.7) * 1.6;
      const cy = 830 + Math.sin(a) * rr * 0.62 + Math.sin(fr / 50 + i) * 1.5;
      return <ellipse key={i} cx={cx} cy={cy} rx={13} ry={4.5} transform={`rotate(${rnd(i + 9) * 180 + Math.sin(fr / 30 + i) * 4} ${cx} ${cy})`} fill={i % 3 ? "#6f8a6a" : "#9cb08f"} />;
    })}
  </g>
);

/** Низкий столик: книги, маленький фонарь и стакан чая с паром. */
const SideTable: React.FC<{ fr: number; glow: number }> = ({ fr, glow }) => (
  <g>
    <rect x={860} y={1110} width={230} height={18} rx={4} fill="#34474c" />
    <rect x={880} y={1128} width={14} height={122} fill="#2c3d42" />
    <rect x={1050} y={1128} width={14} height={122} fill="#2c3d42" />
    {[
      ["#2f5b5f", 0],
      ["#e8dcc4", 1],
      ["#5e6f4e", 2],
    ].map(([c, i]) => (
      <rect key={i as number} x={950 + (i as number) * 4} y={1110 - 20 * ((i as number) + 1)} width={110 - (i as number) * 10} height={18} rx={3} fill={c as string} />
    ))}
    {/* стакан-армуду на блюдце, над ним пар */}
    <ellipse cx={905} cy={1108} rx={24} ry={5} fill="#e7dfcc" />
    <path d="M 893 1062 C 889 1076, 898 1084, 896 1092 C 894 1100, 898 1106, 905 1106 C 912 1106, 916 1100, 914 1092 C 912 1084, 921 1076, 917 1062 Z" fill="rgba(178,74,40,0.82)" stroke="rgba(255,246,232,0.75)" strokeWidth={2} />
    <path d="M 893 1062 L 917 1062" stroke="rgba(255,246,232,0.8)" strokeWidth={2} />
    {[0, 1, 2].map((i) => {
      const t = ((fr / 70 + i / 3) % 1 + 1) % 1;
      const y0 = 1058 - t * 90;
      const sx = 905 + Math.sin(fr / 16 + i * 2) * 6;
      return (
        <path
          key={i}
          d={`M ${sx} ${y0 + 30} C ${sx - 10} ${y0 + 18}, ${sx + 10} ${y0 + 10}, ${sx + Math.sin(fr / 11 + i) * 6} ${y0}`}
          fill="none"
          stroke="rgba(255,248,238,0.5)"
          strokeWidth={3}
          strokeLinecap="round"
          opacity={Math.sin(t * Math.PI) * 0.8}
        />
      );
    })}
    <circle cx={1065} cy={1040} r={70} fill="url(#lampHalo)" opacity={0.6 * glow * (0.85 + 0.15 * Math.sin(fr / 4))} />
    <rect x={1050} y={1020} width={30} height={46} rx={4} fill={`rgba(255,205,140,${0.7 + 0.25 * glow})`} stroke="#2f4248" strokeWidth={4} />
  </g>
);

/** Пылинки в луче света из окна. */
const Dust: React.FC<{ fr: number; dawn: number }> = ({ fr, dawn }) => (
  <g>
    {Array.from({ length: 34 }, (_, i) => {
      const per = 260 + rnd(i) * 200;
      const u = (((fr + rnd(i + 3) * per) / per) % 1 + 1) % 1;
      const y = 1180 + rnd(i + 11) * 600 - u * 160;
      const span = (y - 1150) / 770;
      const x = lerp(WIN.x0 + 60, WIN.x0 - 120, span) + rnd(i + 7) * lerp(WIN.x1 - WIN.x0 - 120, WIN.x1 - WIN.x0 + 280, span) + Math.sin(fr / 40 + i) * 12;
      return <circle key={i} cx={x} cy={y} r={1.2 + rnd(i + 5) * 1.8} fill={dawn > 0.5 ? "#fff0d8" : "#e6eeff"} opacity={Math.sin(u * Math.PI) * (0.25 + 0.35 * rnd(i + 2))} />;
    })}
  </g>
);

const Defs: React.FC<{ dawn: number }> = ({ dawn }) => {
  const wallTop = interpolateColors(dawn, [0, 1], ["#8f9a8c", "#b9b3a0"]);
  const wallLow = interpolateColors(dawn, [0, 1], ["#77837a", "#a39c8a"]);
  const floorA = interpolateColors(dawn, [0, 1], ["#7f8983", "#97a097"]);
  const floorB = interpolateColors(dawn, [0, 1], ["#5e6863", "#79827a"]);
  const shaft = interpolateColors(dawn, [0, 1], ["rgba(214,226,255,0.16)", "rgba(255,222,185,0.3)"]);
  return (
    <defs>
      <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={wallTop} />
        <stop offset="1" stopColor={wallLow} />
      </linearGradient>
      <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={floorA} />
        <stop offset="1" stopColor={floorB} />
      </linearGradient>
      <radialGradient id="lampHalo">
        <stop offset="0" stopColor="rgba(255,206,140,0.55)" />
        <stop offset="0.4" stopColor="rgba(255,206,140,0.18)" />
        <stop offset="1" stopColor="rgba(255,206,140,0)" />
      </radialGradient>
      <linearGradient id="shaftG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={shaft} />
        <stop offset="1" stopColor="rgba(214,226,255,0)" />
      </linearGradient>
      <linearGradient id="floorShade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="rgba(18,30,32,0)" />
        <stop offset="0.25" stopColor="rgba(18,30,32,0.22)" />
        <stop offset="1" stopColor="rgba(18,30,32,0.4)" />
      </linearGradient>
      <mask id="wallHole" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2400}>
        <rect x={-200} y={-200} width={1480} height={2400} fill="white" />
        <path d={WIN_PATH} fill="black" />
      </mask>
      <filter id="paper" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={4} />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.06" />
        </feComponentTransfer>
      </filter>
    </defs>
  );
};

export const RoomLayer: React.FC<{ fr: number; dawn: number; glow: number; wallOnly?: boolean }> = ({ fr, dawn, glow, wallOnly }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <Defs dawn={dawn} />
    <g mask="url(#wallHole)">
      <rect x={-200} y={-200} width={1480} height={1400} fill="url(#wallG)" />
      {Array.from({ length: 16 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => {
          const y = r * 92 - 184;
          const x = c * 220 - (r % 2) * 110 - 220;
          return <rect key={`${r}-${c}`} x={x + 2} y={y + 2} width={216} height={88} rx={6} fill="none" stroke="rgba(40,55,50,0.10)" strokeWidth={2} />;
        }),
      )}
      <rect width={1080} height={1200} filter="url(#paper)" />
      <path d={archPath(WIN.x0 - 24, WIN.x1 + 24, WIN.top - 26, WIN.spring, WIN.sill + 30)} fill="#e7dfcc" />
      <path d={archPath(WIN.x0 - 8, WIN.x1 + 8, WIN.top - 8, WIN.spring, WIN.sill + 20)} fill="none" stroke="rgba(120,110,90,0.35)" strokeWidth={3} />
      <path d={archPath(WIN.x0, WIN.x1, WIN.top, WIN.spring, WIN.sill)} fill="#b9b19c" />
    </g>
    <path d={WIN_PATH} fill="none" stroke="#e7dfcc" strokeWidth={10} />
    <path d={archPath(WIN.x0 + 50, WIN.x1 - 50, WIN.top + 58, WIN.spring + 14, WIN.sill)} fill="none" stroke="rgba(231,223,204,0.45)" strokeWidth={2} />
    {[WIN.x0 + 22, WIN.x1 - 22].map((x) => (
      <rect key={x} x={x - 22} y={WIN.spring - 4} width={44} height={18} rx={3} fill="#efe8d8" />
    ))}
    {wallOnly ? null : <rect x={-200} y={1180} width={1480} height={900} fill="url(#floorG)" />}
    <rect x={-200} y={WIN.sill} width={1480} height={30} fill="#6c7268" />
    <rect x={WIN.x0 - 40} y={WIN.sill} width={WIN.x1 - WIN.x0 + 80} height={30} rx={6} fill="#efe8d8" />
    <rect x={WIN.x0 - 40} y={WIN.sill + 30} width={WIN.x1 - WIN.x0 + 80} height={10} fill="rgba(40,50,45,0.25)" />
    {wallOnly ? null : <FloorDecor fr={fr} dawn={dawn} glow={glow} />}
  </svg>
);

const FloorDecor: React.FC<{ fr: number; dawn: number; glow: number }> = ({ fr, dawn, glow }) => (
  <g>
    {Array.from({ length: 11 }, (_, i) => {
      const x = -510 + i * 210;
      return <line key={i} x1={540 + (x - 540) * 0.35} y1={1190} x2={x} y2={1920} stroke="rgba(30,35,30,0.18)" strokeWidth={2} />;
    })}
    {[1240, 1310, 1410, 1550, 1760].map((y) => (
      <line key={y} x1={-200} y1={y} x2={1280} y2={y} stroke="rgba(30,35,30,0.14)" strokeWidth={2} />
    ))}
    <path d="M 400 1190 L 680 1190 L 860 1920 L 220 1920 Z" fill="#2f4f55" opacity={0.85} />
    <path d="M 414 1198 L 666 1198 L 836 1920 L 244 1920 Z" fill="none" stroke="#e7dccb" strokeWidth={3} opacity={0.7} />
    <path d={`M ${WIN.x0 + 60} ${WIN.sill} L ${WIN.x1 - 60} ${WIN.sill} L ${WIN.x1 + 160} 1920 L ${WIN.x0 - 120} 1920 Z`} fill="url(#shaftG)" />
    <Dust fr={fr} dawn={dawn} />
    <g transform="translate(0 -20)">
      <Olive fr={fr} />
      <SideTable fr={fr} glow={glow} />
    </g>
    <rect x={-200} y={1300} width={1480} height={700} fill="url(#floorShade)" />
  </g>
);

/** Кованый фонарь на цепи (тёмный металл, тёплое стекло). */
export const Lantern: React.FC<{ x: number; len: number; fr: number; glow: number; s?: number; k: number }> = ({ x, len, fr, glow, s = 1, k }) => {
  const sw = Math.sin(fr / 40 + k) * 2.2;
  const fl = 0.85 + 0.15 * Math.sin(fr / 5 + k * 3) * Math.sin(fr / 11 + k);
  return (
    <g transform={`rotate(${sw} ${x} -200)`}>
      <line x1={x} y1={-200} x2={x} y2={len} stroke="#2a3a40" strokeWidth={3} />
      <g transform={`translate(${x} ${len}) scale(${s})`}>
        <circle cx={0} cy={70} r={170} fill="url(#lampHalo2)" opacity={glow * fl} />
        <path d="M -16 0 L 16 0 L 30 26 L -30 26 Z" fill="#2f4248" />
        <path d="M -30 26 L 30 26 L 38 70 L 30 118 L -30 118 L -38 70 Z" fill={`rgba(255,${190 + 30 * fl},${120 + 20 * fl},${0.55 + 0.35 * glow})`} stroke="#2f4248" strokeWidth={5} />
        <path d="M 0 26 L 0 118 M -34 70 L 34 70" stroke="#2f4248" strokeWidth={3} />
        <path d="M -30 118 L 30 118 L 16 140 L -16 140 Z" fill="#2f4248" />
        <circle cx={0} cy={150} r={6} fill="#2f4248" />
      </g>
    </g>
  );
};

export const LanternLayer: React.FC<{ fr: number; glow: number }> = ({ fr, glow }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <radialGradient id="lampHalo2">
        <stop offset="0" stopColor="rgba(255,206,140,0.55)" />
        <stop offset="0.4" stopColor="rgba(255,206,140,0.18)" />
        <stop offset="1" stopColor="rgba(255,206,140,0)" />
      </radialGradient>
    </defs>
    <Lantern x={80} len={250} fr={fr} glow={glow} k={0} />
    <Lantern x={1000} len={330} fr={fr} glow={glow} s={0.85} k={2} />
  </svg>
);

/* ------------------------------ герой ------------------------------ */
/** Масштаб всех поз (одинаковый, чтобы рост героя не прыгал) и линия пола под ногами. */
export const SCALE = 0.391;
export const FEET = 1330;
/** Мягкий контровой свет: отделяет тёмную одежду от ночного неба. */
const RIM = "drop-shadow(0 0 1.5px rgba(255,236,210,0.5)) drop-shadow(0 0 16px rgba(255,226,190,0.18))";

/** Герой в позе pose + мягкая тень на полу; лёгкое дыхание. x — центр картинки.
 *  Пока PNG позы нет в POSE_READY (cast.ts), рисуется пунктирная заглушка с подписью. */
export const Hero: React.FC<{ fr: number; pose: Pose; o?: number; x?: number }> = ({ fr, pose, o = 1, x = 540 }) => {
  if (o <= 0.001) return null;
  const P0 = POSE[pose];
  const h = P0.h * SCALE;
  const w = P0.w * SCALE;
  const sw = P0.shadow ?? w * 1.05;
  const br = 1 + 0.006 * Math.sin(fr / 24);
  const box: React.CSSProperties = { position: "absolute", left: x - w / 2, top: FEET - h, width: w, height: h, transformOrigin: "50% 100%", transform: `${P0.flip ? "scaleX(-1) " : ""}scaleY(${br})` };
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      <div style={{ position: "absolute", left: x - sw / 2, top: FEET - 30, width: sw, height: 56, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(20,30,28,0.5), rgba(20,30,28,0))" }} />
      {POSE_READY.has(pose) ? (
        <Img src={staticFile(P0.file)} style={{ ...box, filter: RIM }} />
      ) : (
        <div style={{ ...box, borderRadius: w * 0.3, border: "3px dashed rgba(255,248,238,0.75)", background: "rgba(255,248,238,0.12)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff8ee", fontFamily: "sans-serif", fontSize: 22, letterSpacing: "0.1em" }}>
          {P0.file.split("/").pop()}
        </div>
      )}
    </div>
  );
};

/** Комната целиком: небо, комната с героем, фонари. behindHero/extra — графика в плоскости комнаты за и перед героем. */
export const RoomView: React.FC<{ fr: number; cam: Cam; dawn?: number; moon?: number; glow?: number; birdsAt?: number; night?: { u: number; hl: number; o: number; draw?: number }; hero?: React.ReactNode; behindHero?: React.ReactNode; extra?: React.ReactNode }> = ({
  fr,
  cam,
  dawn = 0,
  moon = 1,
  glow = 1,
  birdsAt,
  night,
  hero,
  behindHero,
  extra,
}) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#1d2943" }}>
    <div style={layerTf(cam, 0.8)}>
      <SkyLayer fr={fr} dawn={dawn} moon={moon} birdsAt={birdsAt} night={night} />
    </div>
    <div style={layerTf(cam, 1)}>
      <RoomLayer fr={fr} dawn={dawn} glow={glow} />
      {behindHero}
      {hero}
      {extra}
    </div>
    <div style={layerTf(cam, 1.12)}>
      <LanternLayer fr={fr} glow={glow} />
    </div>
  </div>
);
