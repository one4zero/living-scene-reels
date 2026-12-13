import React from "react";
import { interpolate } from "remotion";
import { wordTimes } from "./timing";
import { BOOK, clamp, P, prog, SAFE_W, WIDE } from "./ui";

/**
 * Титры: одна строка, не больше трёх слов. Слова проявляются точно по озвучке (подъём на несколько пикселей).
 * `*слово*` — латунный акцент, `~слово~` — приглушённый красный (отброшенное, «ничего»).
 */
export type Tok = { t: string; hi: 0 | 1 | 2 };

export const parse = (text: string): Tok[] => {
  const out: Tok[] = [];
  let hi: 0 | 1 | 2 = 0;
  for (const raw of text.split(/\s+/).filter(Boolean)) {
    let t = raw;
    let h: 0 | 1 | 2 = hi;
    for (const [mk, v] of [
      ["*", 1],
      ["~", 2],
    ] as const) {
      if (t.startsWith(mk)) {
        h = v;
        hi = v;
        t = t.slice(1);
      }
      if (t.includes(mk)) {
        t = t.replace(mk, "");
        hi = 0;
      }
    }
    out.push({ t, hi: h });
  }
  return out;
};

const HI = ["", P.accent, P.red];

const Words: React.FC<{ fr: number; toks: Tok[]; times: number[]; dur?: number; rise?: number }> = ({ fr, toks, times, dur = 8, rise = 12 }) => (
  <>
    {toks.map((tk, i) => {
      const at = times[i];
      const p = prog(fr, at - 1, at + dur);
      return (
        <React.Fragment key={i}>
          <span data-w="1" style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * rise}px)`, color: tk.hi ? HI[tk.hi] : undefined }}>
            {tk.t}
          </span>
          {i < toks.length - 1 ? " " : ""}
        </React.Fragment>
      );
    })}
  </>
);

const DARK = "0 1px 2px rgba(14,32,40,0.75), 0 2px 10px rgba(14,32,40,0.55), 0 4px 26px rgba(14,32,40,0.4)";

/** Ширина строки в «em» (грубо): широкий Unbounded капсом ≈ 0.8 em на знак, курсив Alegreya ≈ 0.5. */
export const capFit = (text: string, size: number, quote: boolean) => {
  const n = text.length;
  const k = quote ? 0.5 : 0.74;
  return Math.min(size, Math.floor(SAFE_W / (n * k)));
};

/** Титр снизу: одна строка. quote — прямая речь и перевод аята (курсив, обычный регистр). */
export const Cap: React.FC<{ fr: number; at: number; until: number; y: number; text: string; size?: number; quote?: boolean }> = ({ fr, at, until, y, text, size, quote }) => {
  if (fr < at - 2 || fr > until) return null;
  const shown = quote ? text : text.toUpperCase();
  const toks = parse(shown);
  const times = wordTimes(
    toks.map((t) => t.t),
    at,
  );
  const plain = toks.map((t) => t.t).join(" ");
  const fs = capFit(plain, size ?? (quote ? 62 : 52), !!quote);
  const out = interpolate(fr, [until - 7, until], [1, 0], clamp);
  return (
    <div data-safe={`cap ${text.slice(0, 26)}`} style={{ position: "absolute", left: (1080 - SAFE_W) / 2 - 5, width: SAFE_W, top: y - fs / 2, textAlign: "center", opacity: out, transform: `translateY(${(1 - out) * -6}px)` }}>
      <div
        data-lines={1}
        style={{
          fontFamily: quote ? BOOK : WIDE,
          fontStyle: quote ? "italic" : "normal",
          fontWeight: quote ? 500 : 650,
          fontSize: fs,
          lineHeight: 1.15,
          letterSpacing: quote ? "0" : "0.02em",
          color: P.cream,
          textShadow: DARK,
          whiteSpace: "nowrap",
        }}
      >
        <Words fr={fr} toks={toks} times={times} />
      </div>
    </div>
  );
};
