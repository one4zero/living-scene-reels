import React from "react";
import { Cam, Lantern, layerTf, Olive, SkyLayer } from "./room";
import { lerp, rnd } from "./ui";

/**
 * Та же комната, камера повёрнута на 90°: перед нами боковая стена, окно — справа, на стене,
 * уходящей к зрителю (точки стены проецируются в перспективе; вид за окном плоский — он далеко). Герой стоит боком и смотрит в ту же сторону, что и
 * в стоячих сценах, — к окну (кибла одна).
 */
export const SIDE = { P: 2400, vx: 250, vy: 820, corner: 700, floor: 1180 };
/** Точка пола (X — координата на задней стене, z — глубина к зрителю) → экран. */
export const sidePt = (X: number, z: number, y = SIDE.floor) => {
  const s = SIDE.P / (SIDE.P - z);
  return { x: SIDE.vx + (X - SIDE.vx) * s, y: SIDE.vy + (y - SIDE.vy) * s, s };
};
const pts = (a: { x: number; y: number }[]) => a.map((p) => `${p.x},${p.y}`).join(" ");

const BackWall: React.FC<{ fr: number; glow: number }> = ({ fr, glow }) => {
  const C = SIDE.corner;
  const F = SIDE.floor;
  const fl = 0.85 + 0.15 * Math.sin(fr / 5) * Math.sin(fr / 11);
  // лунный свет на полу: от окна (X = C) влево
  const light = [sidePt(C, 220), sidePt(C, 880), sidePt(C - 560, 1000), sidePt(C - 560, 360)];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id="sideWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#59645f" />
          <stop offset="1" stopColor="#6d7871" />
        </linearGradient>
        <linearGradient id="sideFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6c7671" />
          <stop offset="1" stopColor="#4c5652" />
        </linearGradient>
        <linearGradient id="moonFloor" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="rgba(214,226,255,0.30)" />
          <stop offset="1" stopColor="rgba(214,226,255,0)" />
        </linearGradient>
        <radialGradient id="sideHalo">
          <stop offset="0" stopColor="rgba(255,206,140,0.5)" />
          <stop offset="0.45" stopColor="rgba(255,206,140,0.14)" />
          <stop offset="1" stopColor="rgba(255,206,140,0)" />
        </radialGradient>
        <linearGradient id="nicheG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f4a47" />
          <stop offset="1" stopColor="#4d5854" />
        </linearGradient>
      </defs>
      {/* пол: плитка в перспективе */}
      <rect x={-300} y={F} width={1680} height={1100} fill="url(#sideFloor)" />
      {Array.from({ length: 14 }, (_, i) => {
        const X = -620 + i * 105;
        const a = sidePt(X, 0);
        const b = sidePt(X, 1150);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgba(30,35,30,0.2)" strokeWidth={2} />;
      })}
      {[110, 260, 430, 620, 830, 1040].map((z) => {
        const y = sidePt(0, z).y;
        return <line key={z} x1={-300} y1={y} x2={1380} y2={y} stroke="rgba(30,35,30,0.16)" strokeWidth={2} />;
      })}
      <polygon points={pts(light)} fill="url(#moonFloor)" />
      {/* задняя (боковая) стена */}
      <rect x={-300} y={-300} width={C + 300} height={F - 30 + 300} fill="url(#sideWall)" />
      {Array.from({ length: 15 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => {
          const y = r * 92 - 230;
          const x = c * 220 - (r % 2) * 110 - 240;
          return <rect key={`${r}-${c}`} x={x + 2} y={y + 2} width={216} height={88} rx={6} fill="none" stroke="rgba(30,42,38,0.14)" strokeWidth={2} />;
        }),
      )}
      <rect x={-300} y={F - 30} width={C + 300} height={30} fill="#565d55" />
      {/* ниша-арка с полкой: книги и масляная лампа */}
      <path d="M 150 1040 L 150 800 C 150 700, 230 640, 290 620 C 350 640, 430 700, 430 800 L 430 1040 Z" fill="#e2dac6" opacity={0.9} />
      <path d="M 168 1030 L 168 804 C 168 714, 240 662, 290 644 C 340 662, 412 714, 412 804 L 412 1030 Z" fill="url(#nicheG)" />
      <rect x={160} y={1030} width={260} height={16} rx={4} fill="#d9d0bb" />
      {[
        ["#2f5b5f", 0],
        ["#e8dcc4", 1],
        ["#5e6f4e", 2],
      ].map(([c, i]) => (
        <rect key={i as number} x={196 + (i as number) * 4} y={1030 - 20 * ((i as number) + 1)} width={120 - (i as number) * 12} height={18} rx={3} fill={c as string} />
      ))}
      <circle cx={360} cy={985} r={120} fill="url(#sideHalo)" opacity={glow * fl} />
      <path d="M 340 1028 C 340 1010, 380 1010, 380 1028 Z" fill="#c9a77d" />
      <path d={`M 360 1012 C ${354 + Math.sin(fr / 6) * 2} 1000, ${362 + Math.sin(fr / 5) * 2} 992, 360 ${982 - fl * 4} C 366 994, 368 1004, 360 1012 Z`} fill={`rgba(255,${200 + 30 * fl},140,0.95)`} />
      {/* тень в углу у окна */}
      <rect x={C - 60} y={-300} width={60} height={F + 300} fill="rgba(20,30,28,0.18)" />
    </svg>
  );
};

/* ---------- стена с окном: настоящая перспектива, вид за окном не искажается ---------- */
/** Точка на стене с окном (плоскость X = const): z — глубина к зрителю, y — высота. */
const wallPt = (X: number, z: number, y: number) => {
  const s = SIDE.P / (SIDE.P - z);
  return { x: SIDE.vx + (X - SIDE.vx) * s, y: SIDE.vy + (y - SIDE.vy) * s };
};
const bez = (p0: number[], p1: number[], p2: number[], p3: number[], n: number) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n;
    const m = 1 - t;
    return [0, 1].map((k) => m * m * m * p0[k] + 3 * m * m * t * p1[k] + 3 * m * t * t * p2[k] + t * t * t * p3[k]);
  });
/** Контур арки (как в прямом ракурсе) в координатах стены (z, y). */
const archUY = (u0: number, u1: number, top: number, spring: number, bottom: number) => {
  const w = u1 - u0;
  const cx = (u0 + u1) / 2;
  return [
    [u0, bottom],
    [u0, spring],
    ...bez([u0, spring], [u0, spring - w * 0.36], [cx - w * 0.16, top + w * 0.06], [cx, top], 24),
    ...bez([cx, top], [cx + w * 0.16, top + w * 0.06], [u1, spring - w * 0.36], [u1, spring], 24),
    [u1, bottom],
  ];
};
const pathOn = (X: number, uy: number[][]) =>
  uy
    .map(([u, y], i) => {
      const q = wallPt(X, u, y);
      return `${i ? "L" : "M"} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
    })
    .join(" ") + " Z";
const quad = (a: { x: number; y: number }[]) => a.map((q, i) => `${i ? "L" : "M"} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(" ") + " Z";

/** Окно на правой стене: u — глубина вдоль стены. */
export const SWIN = { u0: 170, u1: 900, top: 250, spring: 640, sill: 1140, depth: 60 };
const ZMAX = 1500;

const WindowWall: React.FC<{ fr: number; dawn: number; moon: number }> = ({ fr, dawn, moon }) => {
  const C = SIDE.corner;
  const F = SIDE.floor;
  const W = SWIN;
  const inner = archUY(W.u0, W.u1, W.top, W.spring, W.sill);
  const innerD = pathOn(C, inner);
  const outerD = pathOn(C + W.depth, inner);
  const frameD = pathOn(C, archUY(W.u0 - 40, W.u1 + 40, W.top - 40, W.spring, W.sill)) + " " + innerD;
  const wallD = quad([wallPt(C, 0, -700), wallPt(C, ZMAX, -700), wallPt(C, ZMAX, F), wallPt(C, 0, F)]);
  const rows = Array.from({ length: 21 }, (_, k) => F - 30 - k * 92);
  return (
    <>
      {/* откос (толщина стены) — виден дальний откос и подоконник */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="revealG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9a18d" />
            <stop offset="1" stopColor="#cfc6b0" />
          </linearGradient>
        </defs>
        <path d={innerD} fill="url(#revealG)" />
      </svg>
      {/* вид за окном — далеко, поэтому плоский, без искажения */}
      <div style={{ position: "absolute", inset: 0, clipPath: `path("${outerD}")` }}>
        <div style={{ position: "absolute", inset: 0, transform: "translate(640px, -100px)" }}>
          <SkyLayer fr={fr} dawn={dawn} moon={moon} />
        </div>
        {/* минарет и огни города в проёме */}
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g fill="#1b2540">
            <rect x={894} y={735} width={18} height={215} />
            <path d="M 890 735 L 903 694 L 916 735 Z" />
            <rect x={888} y={790} width={30} height={8} />
            <path d="M 930 950 L 930 905 C 930 850, 1010 850, 1010 905 L 1010 950 Z" />
          </g>
          <circle cx={903} cy={784} r={4} fill="#ffd9a0" opacity={(1 - dawn) * (0.6 + 0.4 * Math.sin(fr / 9))} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={872 + rnd(i + 30) * 150} y={955 + rnd(i + 40) * 120} width={6} height={8} fill="#ffcf8f" opacity={(1 - dawn) * (Math.sin(fr / (40 + rnd(i) * 50) + i) > -0.4 ? 0.8 : 0.15)} />
          ))}
        </svg>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id="winWallG" gradientUnits="userSpaceOnUse" x1={C} y1={0} x2={1100} y2={0}>
            <stop offset="0" stopColor="#7c877f" />
            <stop offset="1" stopColor="#66716a" />
          </linearGradient>
          <clipPath id="winWallClip">
            <path d={wallD + " " + innerD} clipRule="evenodd" />
          </clipPath>
        </defs>
        <path d={wallD + " " + innerD} fill="url(#winWallG)" fillRule="evenodd" />
        <g clipPath="url(#winWallClip)" stroke="rgba(30,42,38,0.14)" strokeWidth={2} fill="none">
          {rows.map((y, k) => {
            const a = wallPt(C, 0, y);
            const b = wallPt(C, ZMAX, y);
            return (
              <g key={k}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
                {Array.from({ length: 8 }, (_, j) => {
                  const z = j * 200 + (k % 2) * 100 + 60;
                  const p = wallPt(C, z, y);
                  const q = wallPt(C, z, y - 92);
                  return <line key={j} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />;
                })}
              </g>
            );
          })}
        </g>
        {/* наличник арки */}
        <path d={frameD} fill="#e7dfcc" fillRule="evenodd" />
        <path d={pathOn(C, archUY(W.u0 - 14, W.u1 + 14, W.top - 14, W.spring, W.sill))} fill="none" stroke="rgba(120,110,90,0.35)" strokeWidth={3} />
        {/* подоконник: верх и лицевая грань */}
        <path d={quad([wallPt(C - 36, W.u0 - 70, W.sill), wallPt(C - 36, W.u1 + 70, W.sill), wallPt(C, W.u1 + 70, W.sill), wallPt(C, W.u0 - 70, W.sill)])} fill="#efe8d8" />
        <path d={quad([wallPt(C - 36, W.u0 - 70, W.sill), wallPt(C - 36, W.u1 + 70, W.sill), wallPt(C - 36, W.u1 + 70, W.sill + 22), wallPt(C - 36, W.u0 - 70, W.sill + 22)])} fill="#d3cab4" />
        {/* плинтус */}
        <path d={quad([wallPt(C, 0, F - 30), wallPt(C, ZMAX, F - 30), wallPt(C, ZMAX, F), wallPt(C, 0, F)])} fill="#565d55" />
      </svg>
    </>
  );
};

/* ---------- обстановка: дорожка, олива в углу, столик у окна, фонарь ---------- */
type V = { x: number; y: number };
const poly = (a: V[]) => a.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(" ");
/** Ящик в комнате: видны верх, грань к зрителю (z1) и левая грань (X0). */
const Box: React.FC<{ X0: number; X1: number; z0: number; z1: number; yT: number; yB: number; top: string; front: string; side: string }> = ({ X0, X1, z0, z1, yT, yB, top, front, side }) => (
  <g>
    <polygon points={poly([wallPt(X0, z0, yB), wallPt(X0, z1, yB), wallPt(X0, z1, yT), wallPt(X0, z0, yT)])} fill={side} />
    <polygon points={poly([wallPt(X0, z1, yB), wallPt(X1, z1, yB), wallPt(X1, z1, yT), wallPt(X0, z1, yT)])} fill={front} />
    <polygon points={poly([wallPt(X0, z0, yT), wallPt(X1, z0, yT), wallPt(X1, z1, yT), wallPt(X0, z1, yT)])} fill={top} />
  </g>
);

/** Дальний план: дорожка под ковриком и олива в углу у окна (за героем). */
const BackDecor: React.FC<{ fr: number }> = ({ fr }) => {
  const C = SIDE.corner;
  const F = SIDE.floor;
  // коврик героя (низ на y 1345) лежит посередине дорожки
  const z0 = 212;
  const z1 = 815;
  const olive = sidePt(C - 100, 50);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* длинная дорожка к окну — как в прямом ракурсе */}
      <polygon points={poly([wallPt(-500, z0, F), wallPt(C - 8, z0, F), wallPt(C - 8, z1, F), wallPt(-500, z1, F)])} fill="#2f4f55" opacity={0.85} />
      <polygon points={poly([wallPt(-500, z0 + 14, F), wallPt(C - 22, z0 + 14, F), wallPt(C - 22, z1 - 14, F), wallPt(-500, z1 - 14, F)])} fill="none" stroke="#e7dccb" strokeWidth={2.5} opacity={0.7} />
      {/* олива в каменной кадке, в углу между нишей и окном */}
      <g transform={`translate(${olive.x} ${olive.y}) scale(${0.95 * olive.s}) translate(-130 -1250)`}>
        <ellipse cx={130} cy={1250} rx={110} ry={14} fill="rgba(20,30,28,0.35)" />
        <Olive fr={fr} />
      </g>
    </svg>
  );
};

/** Передний план: низкий столик у стены с окном (чай, книги, лампа) и фонарь у окна. */
const FrontDecor: React.FC<{ fr: number; glow: number }> = ({ fr, glow }) => {
  const C = SIDE.corner;
  const F = SIDE.floor;
  const X0 = C - 125;
  const X1 = C - 4;
  const z0 = 960;
  const z1 = 1150;
  const yT = 1085;
  const leg = (X: number, z: number) => {
    const a = wallPt(X, z, yT + 14);
    const b = wallPt(X, z, F);
    return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#2c3d42" strokeWidth={12 * sidePt(X, z).s} />;
  };
  const glass = wallPt(X0 + 34, z1 - 40, yT);
  const gs = sidePt(X0 + 34, z1 - 40).s;
  const lamp = wallPt(X0 + 70, z0 + 40, yT);
  const ls = sidePt(X0 + 70, z0 + 40).s;
  const fl = 0.85 + 0.15 * Math.sin(fr / 4);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <radialGradient id="tblHalo">
          <stop offset="0" stopColor="rgba(255,206,140,0.5)" />
          <stop offset="0.45" stopColor="rgba(255,206,140,0.14)" />
          <stop offset="1" stopColor="rgba(255,206,140,0)" />
        </radialGradient>
      </defs>
      <polygon points={poly([wallPt(X0 - 10, z0 - 10, F), wallPt(X1, z0 - 10, F), wallPt(X1, z1 + 20, F), wallPt(X0 - 10, z1 + 20, F)])} fill="rgba(20,30,28,0.3)" />
      {leg(X0 + 10, z0 + 12)}
      {leg(X0 + 10, z1 - 12)}
      {leg(X1 - 10, z1 - 12)}
      <Box X0={X0} X1={X1} z0={z0} z1={z1} yT={yT} yB={yT + 14} top="#3d5257" front="#2c3d42" side="#34474c" />
      {/* книги */}
      {[
        ["#2f5b5f", "#24494c", 0],
        ["#e8dcc4", "#cfc3aa", 1],
        ["#5e6f4e", "#4c5b3f", 2],
      ].map(([c, d, i]) => {
        const k = i as number;
        return <Box key={k} X0={X0 + 14 + k * 4} X1={X1 - 30 - k * 6} z0={z0 + 14} z1={z0 + 118 - k * 10} yT={yT - 16 * (k + 1)} yB={yT - 16 * k} top={c as string} front={d as string} side={d as string} />;
      })}
      {/* лампа на книгах */}
      <circle cx={lamp.x} cy={lamp.y - 70 * ls} r={110 * ls} fill="url(#tblHalo)" opacity={glow * fl} />
      <rect x={lamp.x - 13 * ls} y={lamp.y - 48 * ls - 40 * ls} width={26 * ls} height={40 * ls} rx={4} fill={`rgba(255,205,140,${0.7 + 0.25 * glow})`} stroke="#2f4248" strokeWidth={3.5 * ls} />
      {/* стакан чая с паром */}
      <g transform={`translate(${glass.x} ${glass.y}) scale(${gs * 0.62}) translate(-905 -1108)`}>
        <ellipse cx={905} cy={1108} rx={24} ry={5} fill="#e7dfcc" />
        <path d="M 893 1062 C 889 1076, 898 1084, 896 1092 C 894 1100, 898 1106, 905 1106 C 912 1106, 916 1100, 914 1092 C 912 1084, 921 1076, 917 1062 Z" fill="rgba(178,74,40,0.82)" stroke="rgba(255,246,232,0.75)" strokeWidth={2} />
        {[0, 1, 2].map((i) => {
          const t = ((fr / 70 + i / 3) % 1 + 1) % 1;
          const y0 = 1058 - t * 90;
          const sx = 905 + Math.sin(fr / 16 + i * 2) * 6;
          return <path key={i} d={`M ${sx} ${y0 + 30} C ${sx - 10} ${y0 + 18}, ${sx + 10} ${y0 + 10}, ${sx + Math.sin(fr / 11 + i) * 6} ${y0}`} fill="none" stroke="rgba(255,248,238,0.5)" strokeWidth={3} strokeLinecap="round" opacity={Math.sin(t * Math.PI) * 0.8} />;
        })}
      </g>
    </svg>
  );
};

/** Боковой ракурс комнаты. hero — в координатах кадра (пол героя ~ FEET). */
export const RoomSideView: React.FC<{ fr: number; cam: Cam; dawn?: number; moon?: number; glow?: number; hero?: React.ReactNode; extra?: React.ReactNode }> = ({
  fr,
  cam,
  dawn = 0,
  moon = 1,
  glow = 1,
  hero,
  extra,
}) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#1d2943" }}>
    <div style={layerTf(cam, 1)}>
      <BackWall fr={fr} glow={glow} />
      <WindowWall fr={fr} dawn={dawn} moon={moon} />
      {/* пылинки в лунном луче */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {Array.from({ length: 26 }, (_, i) => {
          const per = 280 + rnd(i) * 200;
          const u = (((fr + rnd(i + 3) * per) / per) % 1 + 1) % 1;
          const x = lerp(900, 260, rnd(i + 7)) - u * 60;
          const y = 760 + rnd(i + 11) * 520 + u * 40;
          return <circle key={i} cx={x} cy={y} r={1.2 + rnd(i + 5) * 1.8} fill="#e6eeff" opacity={Math.sin(u * Math.PI) * (0.2 + 0.3 * rnd(i + 2))} />;
        })}
      </svg>
      <BackDecor fr={fr} />
      {hero}
      <FrontDecor fr={fr} glow={glow} />
      {extra}
    </div>
    <div style={layerTf(cam, 1.12)}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <radialGradient id="lampHalo2">
            <stop offset="0" stopColor="rgba(255,206,140,0.55)" />
            <stop offset="0.4" stopColor="rgba(255,206,140,0.18)" />
            <stop offset="1" stopColor="rgba(255,206,140,0)" />
          </radialGradient>
        </defs>
        <Lantern x={70} len={230} fr={fr} glow={glow} k={1} />
        <Lantern x={1000} len={170} fr={fr} glow={glow} s={1.2} k={3} />
      </svg>
    </div>
  </div>
);
