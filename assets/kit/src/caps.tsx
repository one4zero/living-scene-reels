import React from "react";
import { f, norm, WORDS } from "./timing";
import { Cap } from "./type";

/**
 * Титры строго по озвучке: одна строка, не больше трёх слов.
 * Каждая фраза «съедает» столько слов озвучки, сколько в ней слов; «21{2}» — цифры вместо двух слов.
 * q — прямая речь и перевод аята (курсив).
 */
type Chunk = { t: string; q?: boolean };

const L: Chunk[] = [
  // 0
  { t: "Это *живая сцена:*" },
  { t: "комната, герой" },
  { t: "и предметы," },
  { t: "которые появляются" },
  { t: "точно *на словах.*" },
  // 1
  { t: "Каждые *две секунды*" },
  { t: "на экране" },
  { t: "происходит" },
  { t: "*новое событие.*" },
  // 2
  { t: "*Отправьте* это видео" },
  { t: "тому, кому" },
  { t: "оно пригодится." },
];

export type Built = Chunk & { at: number; end: number; until: number; show: string; i: number };

const build = (): Built[] => {
  let ptr = 0;
  const out: Built[] = [];
  L.forEach((c, i) => {
    const toks = c.t.split(/\s+/).filter(Boolean);
    if (toks.length > 3) throw new Error(`more than 3 words: «${c.t}»`);
    const first = ptr;
    for (const tk of toks) {
      const nt = norm(tk);
      const mult = tk.match(/\{(\d+)\}/);
      if (mult) {
        // цифра или знак ﷺ заменяет несколько слов озвучки
        ptr += Number(mult[1]);
        continue;
      }
      if (!nt) continue;
      const w = WORDS[ptr];
      if (!w) throw new Error(`caption overflow at «${tk}» in «${c.t}»`);
      const nw = norm(w.text);
      if (nw !== nt && !/\d/.test(nt)) throw new Error(`caption mismatch: «${tk}» vs voice «${w.text}» in «${c.t}»`);
      ptr++;
    }
    out.push({ ...c, i, at: f(WORDS[first].startMs), end: f(WORDS[ptr - 1].endMs), until: 0, show: c.t.replace(/\{\d+\}/g, "") });
  });
  if (ptr !== WORDS.length) throw new Error(`captions used ${ptr} of ${WORDS.length} words`);
  out.forEach((c, i) => {
    const next = out[i + 1];
    const hold = c.end + 60;
    c.until = next ? Math.min(next.at, Math.max(hold, c.at + 14)) : c.end + 40;
  });
  return out;
};

export const CAPS = build();
export const CAP_Y = 1418;

export const Captions: React.FC<{ fr: number }> = ({ fr }) => (
  <>
    {CAPS.map((c) => {
      if (fr < c.at - 6 || fr > c.until + 2) return null;
      return <Cap key={c.i} fr={fr} at={c.at} until={c.until} y={CAP_Y} text={c.show} quote={c.q} />;
    })}
  </>
);
