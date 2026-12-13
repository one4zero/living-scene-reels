import React, { useEffect } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { BRAND } from "./brand";
import "./fonts.gen";
import { FPS } from "./timing";

/* ------------------------------ Шрифты и палитра — из brand.ts (выбираются при настройке) ------------------------------ */

/** WIDE — гротеск для титров и подписей; BOOK — антиква (цитаты, курсив); DISPLAY — крупные слова. */
export const WIDE = `${BRAND.fonts.sans}, ${BRAND.fonts.arabic}`;
export const BOOK = `${BRAND.fonts.serif}, ${BRAND.fonts.arabic}`;
export const DISPLAY = `${BRAND.fonts.display}, ${BRAND.fonts.arabic}`;
export const ARABIC = BRAND.fonts.arabic;
export const P = BRAND.palette;

/** Безопасная зона Reels (1080×1920). Весь текст — внутри. */
export const SAFE = { top: 250, bottom: 1480, left: 100, right: 950 };
export const SAFE_W = 830;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.55, 0, 1, 0.45);
export const prog = (fr: number, a: number, b: number, easing: (x: number) => number = easeOut) => interpolate(fr, [a, b], [0, 1], { ...clamp, easing });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Видимость блока: вход с кадра a, выход к кадру b. */
export const vis = (fr: number, a: number, b: number, fin = 10, fout = 10) => Math.min(interpolate(fr, [a, a + fin], [0, 1], clamp), interpolate(fr, [b - fout, b], [1, 0], clamp));

/* ------------------------------ Плёнка и водяной знак ------------------------------ */

export const Grain: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.16 }}>
      <filter id="grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={fr % 12} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  );
};

/**
 * Водяной знак: 5 появлений по 2 секунды, мелко, плавает, только в безопасной зоне и там, где нет текста.
 * t — секунды; места подобраны по стоп-кадрам.
 */
export const WATERMARK = {
  text: BRAND.watermark,
  shots: [
    { t: 9.0, x: 820, y: 1255, dx: -70, dy: -8 },
    { t: 31.0, x: 250, y: 1255, dx: 80, dy: 8 },
    { t: 53.0, x: 820, y: 1255, dx: -80, dy: -8 },
    { t: 76.0, x: 250, y: 1255, dx: 80, dy: 8 },
    { t: 97.0, x: 820, y: 1255, dx: -70, dy: -8 },
    { t: 120.0, x: 250, y: 1255, dx: 80, dy: 8 },
    { t: 141.0, x: 820, y: 1255, dx: -70, dy: -8 },
  ],
};

export const Watermark: React.FC = () => {
  const fr = useCurrentFrame();
  if (!WATERMARK.text) return null;
  const shot = WATERMARK.shots.find((w) => fr >= w.t * FPS && fr < w.t * FPS + 60);
  if (!shot) return null;
  const p = (fr - shot.t * FPS) / 60;
  const o = interpolate(p, [0, 0.15, 0.85, 1], [0, 1, 1, 0]);
  const ease = 0.5 - 0.5 * Math.cos(p * Math.PI);
  return (
    <div
      data-safe="watermark"
      style={{
        position: "absolute",
        left: shot.x + shot.dx * ease + Math.sin(p * Math.PI * 2) * 14,
        top: shot.y + shot.dy * ease + Math.cos(p * Math.PI * 2) * 10,
        translate: "-50% -50%",
        rotate: `${(p - 0.5) * 6}deg`,
        display: "flex",
        alignItems: "center",
        gap: 10,
        whiteSpace: "nowrap",
        fontFamily: WIDE,
        fontWeight: 400,
        fontSize: 17,
        letterSpacing: "0.22em",
        color: "rgba(255,248,238,0.92)",
        textShadow: "0 1px 3px rgba(15,35,42,0.7)",
        opacity: o * 0.8,
        pointerEvents: "none",
      }}
    >
      <span style={{ width: 30, height: 1, background: "linear-gradient(90deg, rgba(196,240,226,0), rgba(196,240,226,0.85))" }} />
      <span style={{ marginRight: "-0.22em" }}>{WATERMARK.text}</span>
      <span style={{ width: 30, height: 1, background: "linear-gradient(90deg, rgba(196,240,226,0.85), rgba(196,240,226,0))" }} />
    </div>
  );
};

/**
 * Проверка безопасной зоны (inputProps.probe = true): для каждого [data-safe] пишет в консоль рамку текста
 * в пикселях кадра и число строк у [data-lines]. Лог разбирает scripts/check_safe.py.
 */
export const SafeProbe: React.FC = () => {
  const fr = useCurrentFrame();
  useEffect(() => {
    const root = document.querySelector("[data-reel-root]")?.getBoundingClientRect();
    const ox = root?.left ?? 0;
    const oy = root?.top ?? 0;
    const sc = root && root.width ? root.width / 1080 : 1;
    const out = Array.from(document.querySelectorAll<HTMLElement | SVGElement>("[data-safe]")).map((el) => {
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      const add = (r: DOMRect) => {
        if (r.width < 1 || r.height < 1) return;
        x0 = Math.min(x0, r.left);
        y0 = Math.min(y0, r.top);
        x1 = Math.max(x1, r.right);
        y1 = Math.max(y1, r.bottom);
      };
      if (el instanceof SVGElement && !(el instanceof SVGSVGElement)) add(el.getBoundingClientRect());
      else {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let n: Node | null;
        while ((n = walker.nextNode())) {
          if (!n.textContent?.trim()) continue;
          const r = document.createRange();
          r.selectNodeContents(n);
          Array.from(r.getClientRects()).forEach(add);
        }
      }
      const ln = el.querySelector<HTMLElement>("[data-lines]");
      const words = ln ? Array.from(ln.querySelectorAll<HTMLElement>("[data-w]")) : [];
      const lines = new Set(words.map((w) => w.offsetTop)).size;
      const f = (v: number, o: number) => (Number.isFinite(v) ? Math.round((v - o) / sc) : 0);
      return { id: el.getAttribute("data-safe"), o: Number(getComputedStyle(el as Element).opacity), x0: f(x0, ox), y0: f(y0, oy), x1: f(x1, ox), y1: f(y1, oy), lines, exp: ln ? Number(ln.dataset.lines) : 0 };
    });
    console.log(`SAFE ${fr} ${JSON.stringify(out)}`);
  });
  return null;
};
