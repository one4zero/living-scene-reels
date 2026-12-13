import React from "react";
import { Img, staticFile } from "remotion";
import { ObjK, OBJ, OBJ_READY } from "./cast";
import { OrnaBg } from "./ornament";
import { BOOK, c01, DISPLAY, easeInOut, easeOut, lerp, P, prog, rnd, vis, WIDE } from "./ui";

/** Длительность перехода между шотами (кадры). */
export const TR = 20;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** «Пустые» буквы: контур строится фильтром (расширение формы минус сама форма). */
export const Hollow: React.FC<{ r: number }> = ({ r }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={`hollow${r}`} x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
      <feMorphology in="SourceGraphic" operator="dilate" radius={r} result="d" />
      <feComposite in="d" in2="SourceAlpha" operator="out" />
    </filter>
  </svg>
);
export const hollow = (size: number) => Math.max(2, Math.round(size * 0.012));

/** Крупное слово: влетает с увеличения; outline — «пустые» буквы; echo — расходящиеся контурные копии. */
export const BigWord: React.FC<{ fr: number; at: number; text: string; cy: number; size: number; color: string; cx?: number; weight?: number; id?: string; outline?: boolean; echo?: "s" | "v"; font?: string; ls?: number; o?: number; jit?: number }> = ({
  fr,
  at,
  text,
  cy,
  size,
  color,
  cx = 540,
  weight = 700,
  id,
  outline,
  echo,
  font = DISPLAY,
  ls = 0,
  o = 1,
  jit = 0,
}) => {
  if (fr < at - 1 || o <= 0) return null;
  const r = hollow(size);
  const jx = jit ? jit * 10 * Math.sin(fr * 1.7) : 0;
  const jy = jit ? jit * 6 * Math.cos(fr * 2.3) : 0;
  const base: React.CSSProperties = { position: "absolute", left: cx - 520 + jx, width: 1040, top: cy - size / 2 + jy, height: size, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: `${ls}em`, whiteSpace: "nowrap", transformOrigin: "50% 50%", color };
  const z = prog(fr, at, at + 16, easeOut);
  const e0 = at + 12;
  const ghosts: React.ReactNode[] = [];
  if (echo) {
    const u = (fr - e0) / 20;
    if (u > 0 && u < 1) {
      const eu = easeOut(u);
      const list = echo === "s" ? [{ k: 1, tr: `scale(${1 + 0.3 * eu})` }, { k: 2, tr: `scale(${1 + 0.15 * eu})` }] : [-2, -1, 1, 2].map((d) => ({ k: Math.abs(d), tr: `translateY(${d * size * 0.5 * eu}px)` }));
      list.forEach((g, i) =>
        ghosts.push(
          <div key={i} style={{ ...base, filter: `url(#hollow${Math.max(2, r - 1)})`, opacity: (((1 - u) * 0.55) / g.k) * o, transform: g.tr }}>
            {text}
          </div>,
        ),
      );
    }
  }
  return (
    <>
      {outline || echo ? <Hollow r={r} /> : null}
      {echo ? <Hollow r={Math.max(2, r - 1)} /> : null}
      {ghosts}
      <div data-safe={`big ${id ?? text}`} style={{ ...base, filter: outline ? `url(#hollow${r})` : undefined, opacity: c01(z * 2.2) * o, transform: `scale(${lerp(2.2, 1, z)})` }}>
        {text}
      </div>
    </>
  );
};

export const Small: React.FC<{ x: number; y: number; w?: number; o: number; size?: number; color?: string; italic?: boolean; ls?: number; weight?: number; id: string; align?: "center" | "left" | "right"; children: React.ReactNode }> = ({
  x,
  y,
  w = 600,
  o,
  size = 26,
  color = P.cream,
  italic,
  ls = 0.14,
  weight = 500,
  id,
  align = "center",
  children,
}) =>
  o > 0 ? (
    <div
      data-safe={id}
      style={{
        position: "absolute",
        left: align === "center" ? x - w / 2 : align === "left" ? x : x - w,
        width: w,
        top: y,
        textAlign: align,
        fontFamily: italic ? BOOK : WIDE,
        fontStyle: italic ? "italic" : "normal",
        fontWeight: weight,
        fontSize: size,
        letterSpacing: `${ls}em`,
        color,
        opacity: o,
        whiteSpace: "nowrap",
        textShadow: "0 1px 8px rgba(10,20,26,0.6)",
      }}
    >
      {children}
    </div>
  ) : null;

/** Ударная волна: кольцо расходится от точки. */
export const Shock: React.FC<{ fr: number; at: number; x: number; y: number; r?: number; color?: string }> = ({ fr, at, x, y, r = 200, color = "#fff3e6" }) => {
  const t = (fr - at) / 22;
  if (t < 0 || t > 1) return null;
  const e = easeOut(t);
  return (
    <g>
      <circle cx={x} cy={y} r={20 + r * e} fill="none" stroke={color} strokeWidth={5 * (1 - t) + 1} opacity={(1 - t) * 0.8} />
      <circle cx={x} cy={y} r={10 + r * 0.6 * e} fill="none" stroke={color} strokeWidth={2} opacity={(1 - t) * 0.5} />
    </g>
  );
};

/** Вспышка искр: точки разлетаются по кругу. */
export const Burst: React.FC<{ fr: number; at: number; x: number; y: number; color: string; n?: number; r?: number }> = ({ fr, at, x, y, color, n = 18, r = 130 }) => {
  const t = (fr - at) / 30;
  if (t < 0 || t > 1) return null;
  const e = easeOut(t);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rnd(i) * 0.3;
        const d = r * (0.6 + 0.4 * rnd(i + 4)) * e;
        return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d} r={4 * (1 - t) + 1} fill={color} opacity={1 - t} />;
      })}
    </g>
  );
};

/** Пружинка с лёгким перелётом. */
export const backOut = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

/* ------------------------------ холст для графики ------------------------------ */
/** Спокойная фактура + медальон-«гильош». noise — дрожь медальона (рассеянность). */
export const Canvas: React.FC<{ fr: number; a?: number; calm?: number; tone?: "dusk" | "teal"; noise?: number }> = ({ fr, a, calm, tone = "dusk", noise = 0 }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#1e2c44" }}>
    <Img
      src={staticFile(`art/silk_${tone}.jpg`)}
      style={{ position: "absolute", left: -60, top: -60, width: 1200, height: 2040, transform: `translate(${Math.sin(fr / 90) * 22}px, ${Math.cos(fr / 110) * 18}px) scale(1.04)`, filter: `brightness(${tone === "teal" ? 0.7 : 0.82}) saturate(0.9)` }}
    />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(14,22,40,0.5) 0%, rgba(14,22,40,0.1) 45%, rgba(14,22,40,0.2) 72%, rgba(10,16,28,0.55) 100%)" }} />
    <OrnaBg fr={fr} noise={noise} dim={a === undefined ? 1 : 1 - 0.7 * prog(fr, calm ?? a + TR, (calm ?? a + TR) + 24, easeInOut)} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 70 }, (_, i) => {
        const x = rnd(i * 3 + 1) * 1080;
        const y = rnd(i * 3 + 2) * 1300;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(fr / (14 + rnd(i) * 20) + i));
        return <circle key={i} cx={x} cy={y} r={0.8 + rnd(i * 7) * 1.6} fill="#fff8ee" opacity={0.45 * tw * (1 - y / 1500)} />;
      })}
    </svg>
  </div>
);

/* ------------------------------ PNG-объекты (реестр — в cast.ts) ------------------------------ */
/** Объект с центром в (x, y), ширина w. */
export const Obj: React.FC<{ k: ObjK; x: number; y: number; w: number; o?: number; rot?: number; s?: number; blur?: number; shadow?: boolean }> = ({ k, x, y, w, o = 1, rot = 0, s = 1, blur = 0, shadow = true }) => {
  if (o <= 0.01 || s <= 0.01) return null;
  const O = OBJ[k];
  const h = w * O.ar;
  const st: React.CSSProperties = { position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `rotate(${rot}deg) scale(${s})`, filter: `${shadow ? "drop-shadow(0 18px 24px rgba(6,12,20,0.45))" : ""} ${blur ? `blur(${blur}px)` : ""}` };
  if (OBJ_READY.has(k)) return <Img src={staticFile(O.src)} style={st} />;
  return (
    <div style={{ ...st, borderRadius: 22, border: "3px dashed rgba(255,248,238,0.7)", background: "rgba(255,248,238,0.14)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: WIDE, fontWeight: 600, fontSize: Math.max(16, w * 0.09), letterSpacing: "0.12em", color: P.cream }}>
      {O.label}
    </div>
  );
};


export const INK = "#22383e";
export const Tag: React.FC<{ fr: number; at: number; until: number; text: string; sub?: string; y?: number }> = ({ fr, at, until, text, sub, y = 262 }) => {
  const o = vis(fr, at, until, 12, 10);
  if (o <= 0) return null;
  const p = prog(fr, at, at + 16, easeOut);
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, display: "flex", justifyContent: "center" }}>
      <div data-safe={`tag ${text}`} style={{ padding: sub ? "12px 30px 12px" : "13px 30px", borderRadius: 18, background: "rgba(246,241,231,0.94)", boxShadow: "0 10px 26px rgba(8,16,20,0.35)", textAlign: "center", opacity: o, transform: `translateY(${(1 - p) * -14}px)` }}>
        <div style={{ fontFamily: WIDE, fontWeight: 600, fontSize: 21, letterSpacing: "0.24em", paddingLeft: "0.24em", color: INK, whiteSpace: "nowrap", lineHeight: 1.2 }}>{text}</div>
        {sub ? <div style={{ fontFamily: BOOK, fontStyle: "italic", fontWeight: 500, fontSize: 23, color: "#5d726f", whiteSpace: "nowrap", marginTop: 4 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

