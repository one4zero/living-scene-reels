/**
 * ОБРАЗЕЦ, не компилируется в наборе как есть: монтаж настоящего ролика (~2 мин, 27 шотов) про посторонние мысли в намазе.
 * Свои имена поз (qiyam, sujud, salamBack…), предметов и фраз. Смотрите, как устроены: якоря T, шоты, события на словах,
 * предметы-мысли, дуга ночи в окне, вид комнаты сбоку для суджуда, карточки источников (Tag), встряски, монтаж SHOTS.
 */
import React from "react";
import { RoomSideView } from "./roomSide";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { Captions } from "./caps";
import { OrnaBg, OrnaWipe } from "./ornament";
import { Cam, camLerp, Hero, nightPt, Pose, RoomView } from "./room";
import { f, norm, TOTAL, W, WE, WORDS } from "./timing";
import { ARABIC, BOOK, c01, clamp, DISPLAY, easeIn, easeInOut, easeOut, lerp, P, prog, rnd, vis, WIDE } from "./ui";

const E = (para: number, text: string) => {
  const t = norm(text);
  const w = WORDS.find((x) => x.para === para && norm(x.text).startsWith(t));
  if (!w) throw new Error(`Word not found: ${para} ${text}`);
  return f(w.endMs);
};

/** Кадры ключевых слов озвучки. */
export const T = {
  postor: W(0, "посторонние"),
  vy1: W(1, "Вы"),
  allahu: W(1, "Аллаху"),
  fatihu: W(1, "Фатиху"),
  vdrug: W(1, "вдруг"),
  rabota: W(1, "работа"),
  schet: W(1, "счёт"),
  mysli1: W(1, "мысли"),
  salam: W(2, "салям"),
  pomnite: W(2, "помните"),
  vnutri: W(3, "внутри"),
  primet: W(3, "примет"),
  dlya: W(4, "Для"),
  odni: W(4, "одни"),
  prorok5: W(5, "Пророк"),
  azan: W(5, "азан"),
  ubeg: W(5, "убегает"),
  a6: WE(6, "А"),
  vozvr: W(6, "возвращается"),
  shepchet: W(6, "шепчет"),
  vspomni1: W(6, "вспомни", 0),
  vspomni2: W(6, "вспомни", 1),
  chem: W(6, "чём"),
  dohodit: W(7, "доходит"),
  zabyv: W(7, "забывает"),
  rakaat: W(7, "ракаатов"),
  rasskaz: W(8, "Рассказывают"),
  abu: W(8, "Абу"),
  prishel: W(8, "пришёл"),
  zakopal: W(8, "закопал"),
  dengi: W(8, "деньги"),
  zabyl: W(8, "забыл"),
  gde: W(8, "где"),
  imam9: W(9, "Имам"),
  idi: W(9, "Иди"),
  molis: W(9, "молись"),
  noch9: W(9, "ночь"),
  utra9: W(9, "утра"),
  neprosh: W(10, "Не"),
  chetv: W(10, "четверти"),
  vspomnil: W(10, "вспомнил"),
  a11: WE(11, "А"),
  znal: W(11, "знал"),
  utra11: W(11, "утра"),
  podum: W(12, "Подумайте"),
  vor: W(12, "вор"),
  pustoy: W(12, "пустой"),
  idet: W(12, "идёт"),
  sokr: W(12, "сокровище"),
  esli13: W(13, "Если"),
  starat: W(13, "старается"),
  cennoe: W(13, "ценное"),
  radost: W(14, "радостная"),
  prorok14: W(14, "Пророк"),
  prostil: W(14, "простил"),
  obshine: W(14, "общине"),
  dushu: W(14, "душу"),
  poka: W(14, "пока"),
  skazhut: W(14, "скажут"),
  sdelayut: W(14, "сделают"),
  za15: W(15, "За"),
  greh: W(15, "грех"),
  namaz15: W(15, "намаз"),
  nedeyst: W(15, "недействительным"),
  tak16: W(16, "Так"),
  delat: W(16, "делать"),
  pervoe: W(17, "Первое"),
  hadise: W(18, "хадисе"),
  govorite: W(18, "говорите"),
  alham: W(18, "Альхамдулиллахи"),
  otv18: W(18, "отвечает"),
  moy: W(18, "Мой"),
  menya18: E(18, "Меня"),
  tolko: W(19, "Только"),
  gospod: W(19, "Господь"),
  vtoroe: W(20, "Второе"),
  vremya: W(20, "время"),
  izbav: W(20, "избавьтесь"),
  otvlek: W(20, "отвлекает"),
  prorok21: W(21, "Пророк"),
  net21: WE(21, "нет"),
  eda: W(21, "еда"),
  sderzh: W(21, "сдерживает"),
  trete: W(22, "Третье"),
  mesto22: W(22, "место"),
  prishla: W(23, "Пришла"),
  sporte: W(23, "спорьте"),
  idite: W(23, "идите"),
  spodv: W(24, "Сподвижник"),
  usman: W(24, "Усман"),
  pozhal: W(24, "пожаловался"),
  putaet: W(24, "путает"),
  prorok25: W(25, "Пророк"),
  velel: W(25, "велел"),
  zashity: W(25, "защиты"),
  izbavil: W(25, "избавил"),
  nego: E(25, "него"),
  nedarom: W(26, "Недаром"),
  lyudi: W(26, "Люди"),
  hannas: W(26, "ханнас"),
  otstup: W(26, "отступает"),
  allah26: W(26, "Аллаха"),
  hushu: W(27, "Хушу"),
  den: W(27, "день"),
  segodnya: W(28, "Сегодня"),
  ayat: W(28, "аят"),
  zavtra: W(28, "завтра"),
  sura: W(28, "сура"),
  glavnoe: W(29, "Главное"),
  brosayte: W(29, "бросайте"),
  ved: W(30, "Ведь"),
  isportit: W(30, "испортить"),
  brosili: W(30, "бросили"),
  esli31: W(31, "Если"),
  proigraet: W(31, "проиграет"),
  esli32: W(32, "Если"),
  otpravte: W(32, "отправьте"),
  video: W(32, "видео"),
};

/* ------------------------------ общие элементы ------------------------------ */
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** «Пустые» буквы: контур строится фильтром (расширение формы минус сама форма). */
const Hollow: React.FC<{ r: number }> = ({ r }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={`hollow${r}`} x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
      <feMorphology in="SourceGraphic" operator="dilate" radius={r} result="d" />
      <feComposite in="d" in2="SourceAlpha" operator="out" />
    </filter>
  </svg>
);
const hollow = (size: number) => Math.max(2, Math.round(size * 0.012));

/** Крупное слово: влетает с увеличения; outline — «пустые» буквы; echo — расходящиеся контурные копии. */
const BigWord: React.FC<{ fr: number; at: number; text: string; cy: number; size: number; color: string; cx?: number; weight?: number; id?: string; outline?: boolean; echo?: "s" | "v"; font?: string; ls?: number; o?: number; jit?: number }> = ({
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

const Small: React.FC<{ x: number; y: number; w?: number; o: number; size?: number; color?: string; italic?: boolean; ls?: number; weight?: number; id: string; align?: "center" | "left" | "right"; children: React.ReactNode }> = ({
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
const Shock: React.FC<{ fr: number; at: number; x: number; y: number; r?: number; color?: string }> = ({ fr, at, x, y, r = 200, color = "#fff3e6" }) => {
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
const Burst: React.FC<{ fr: number; at: number; x: number; y: number; color: string; n?: number; r?: number }> = ({ fr, at, x, y, color, n = 18, r = 130 }) => {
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
const backOut = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);

/* ------------------------------ холст для графики ------------------------------ */
/** Спокойная фактура + медальон-«гильош». noise — дрожь медальона (рассеянность). */
const Canvas: React.FC<{ fr: number; a?: number; calm?: number; tone?: "dusk" | "teal"; noise?: number }> = ({ fr, a, calm, tone = "dusk", noise = 0 }) => (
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

/* ------------------------------ PNG-объекты (с заглушками, пока нет картинок) ------------------------------ */
/** ar — высота/ширина после вырезки. */
const OBJ = {
  laptop: { src: "obj/laptop.png", ar: 757 / 887, label: "НОУТБУК" },
  bill: { src: "obj/bill.png", ar: 1364 / 887, label: "СЧЁТ" },
  phone: { src: "obj/phone.png", ar: 1465 / 712, label: "ТЕЛЕФОН" },
  pouch: { src: "obj/pouch.png", ar: 1005 / 851, label: "МЕШОЧЕК" },
  chest: { src: "obj/chest.png", ar: 939 / 858, label: "СУНДУК" },
  tray: { src: "obj/tray.png", ar: 1049 / 1136, label: "ПОДНОС" },
  rug: { src: "obj/rug_top.png", ar: 1516 / 809, label: "КОВРИК" },
};
type ObjK = keyof typeof OBJ;
/** Какие PNG уже вырезаны и лежат в public/obj. */
const AVAIL = new Set<ObjK>(["laptop", "bill", "phone", "pouch", "chest", "tray", "rug"]);

/** Объект с центром в (x, y), ширина w. */
const Obj: React.FC<{ k: ObjK; x: number; y: number; w: number; o?: number; rot?: number; s?: number; blur?: number; shadow?: boolean }> = ({ k, x, y, w, o = 1, rot = 0, s = 1, blur = 0, shadow = true }) => {
  if (o <= 0.01 || s <= 0.01) return null;
  const O = OBJ[k];
  const h = w * O.ar;
  const st: React.CSSProperties = { position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `rotate(${rot}deg) scale(${s})`, filter: `${shadow ? "drop-shadow(0 18px 24px rgba(6,12,20,0.45))" : ""} ${blur ? `blur(${blur}px)` : ""}` };
  if (AVAIL.has(k)) return <Img src={staticFile(O.src)} style={st} />;
  return (
    <div style={{ ...st, borderRadius: 22, border: "3px dashed rgba(255,248,238,0.7)", background: "rgba(255,248,238,0.14)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: WIDE, fontWeight: 600, fontSize: Math.max(16, w * 0.09), letterSpacing: "0.12em", color: P.cream }}>
      {O.label}
    </div>
  );
};

/* ------------------------------ шёпот: тёмная дымка (без лица, без фигуры) ------------------------------ */
const Wisp: React.FC<{ fr: number; x: number; y: number; s?: number; o?: number; vx?: number; light?: boolean }> = ({ fr, x, y, s = 1, o = 1, vx = 0, light }) => {
  if (o <= 0.01) return null;
  const blobs = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + fr * 0.02 * (i % 2 ? 1 : -1);
    const r = (26 + 22 * rnd(i + 3)) * s;
    const tail = vx * (i / 8) * 7;
    return { cx: x + Math.cos(a) * r * 0.9 - tail, cy: y + Math.sin(a) * r * 0.6 + Math.sin(fr / 13 + i) * 6 * s, rx: (46 + 22 * rnd(i)) * s, ry: (30 + 16 * rnd(i + 7)) * s };
  });
  const col = light ? "rgba(40,44,62,0.55)" : "rgba(16,20,34,0.62)";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: o }}>
      <defs>
        <filter id="wispBlur" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={14} />
        </filter>
      </defs>
      <g filter="url(#wispBlur)">
        {blobs.map((b, i) => (
          <ellipse key={i} cx={b.cx} cy={b.cy} rx={b.rx} ry={b.ry} fill={col} />
        ))}
      </g>
      {/* тонкие завитки дыма */}
      {[0, 1, 2, 3].map((i) => {
        const ph = fr / 18 + i * 1.7;
        const x0 = x + (i - 1.5) * 26 * s - vx * 3;
        const y0 = y + 20 * s;
        return (
          <path
            key={i}
            d={`M ${x0} ${y0} C ${x0 + 30 * Math.sin(ph) * s} ${y0 - 50 * s}, ${x0 - 40 * Math.cos(ph) * s} ${y0 - 90 * s}, ${x0 + 20 * Math.sin(ph * 1.3) * s} ${y0 - 130 * s}`}
            fill="none"
            stroke="rgba(214,220,255,0.22)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
};

/** Шёпот: курсивные слова плывут и тают. */
const Whisper: React.FC<{ fr: number; at: number; x: number; y: number; text: string; dur?: number }> = ({ fr, at, x, y, text, dur = 60 }) => {
  const t = (fr - at) / dur;
  if (t < 0 || t > 1) return null;
  const o = Math.min(1, t * 5) * (1 - c01((t - 0.6) / 0.4));
  return (
    <Small x={x + Math.sin(t * 4) * 12} y={y - t * 40} w={420} o={o} size={34} italic weight={500} ls={0.02} color="#d9dcf5" id={`whisper ${text}`}>
      {text}
    </Small>
  );
};

/** Клубок нежеланной мысли: спутанная линия рисуется и дрожит. */
const SCRIB = Array.from({ length: 16 }, (_, i) => ({ a: rnd(i + 40) * Math.PI * 2, r: 0.35 + 0.65 * rnd(i + 60) }));
const Scribble: React.FC<{ fr: number; x: number; y: number; R: number; p: number; o?: number; color?: string }> = ({ fr, x, y, R, p, o = 1, color = P.red }) => {
  if (p <= 0 || o <= 0) return null;
  const pts = SCRIB.map((q, i) => [x + Math.cos(q.a + Math.sin(fr / 20 + i) * 0.08) * q.r * R, y + Math.sin(q.a + Math.cos(fr / 23 + i) * 0.08) * q.r * R * 0.8]);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q ${pts[i][0]} ${pts[i][1]} ${mx} ${my}`;
  }
  return <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1`} opacity={0.85 * o} />;
};

/* ------------------------------ арабский текст ------------------------------ */
const ArabicLines: React.FC<{ fr: number; lines: string[][]; from: number; to: number; top: number; size?: number; hi?: Record<string, number>; id: string; o?: number; jit?: number }> = ({ fr, lines, from, to, top, size = 58, hi = {}, id, o = 1, jit = 0 }) => {
  const all = lines.flat();
  let k = 0;
  return (
    <div data-safe={id} style={{ position: "absolute", left: 120, width: 840, top, direction: "rtl", textAlign: "center", fontFamily: ARABIC, fontWeight: 700, fontSize: size, lineHeight: 1.85, color: P.cream, textShadow: "0 2px 18px rgba(6,14,18,0.7)", opacity: o }}>
      {lines.map((ln, li) => (
        <div key={li}>
          {ln.map((wd) => {
            const i = k++;
            const t = lerp(from, to, i / Math.max(1, all.length - 1));
            const q = prog(fr, t - 4, t + 12);
            const h = hi[wd] !== undefined ? prog(fr, hi[wd] - 4, hi[wd] + 6) : 0;
            const jx = jit ? jit * 26 * Math.sin(fr * 0.9 + i * 2.1) : 0;
            const jy = jit ? jit * 18 * Math.cos(fr * 1.3 + i * 1.7) : 0;
            return (
              <span key={i} style={{ display: "inline-block", opacity: (0.22 + 0.78 * q) * (1 - 0.5 * jit * (i % 2)), color: h > 0 ? `rgba(255,196,155,${0.4 + 0.6 * h})` : undefined, transform: jit ? `translate(${jx}px, ${jy}px) rotate(${jit * 8 * Math.sin(fr * 0.7 + i)}deg)` : undefined, filter: jit ? `blur(${(jit * 2 * (0.5 + 0.5 * Math.sin(fr * 0.5 + i))).toFixed(1)}px)` : undefined, marginLeft: size * 0.25 }}>
                {wd}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const TAKBIR = [["اللَّهُ", "أَكْبَرُ"]];
const FATIHA = [
  ["بِسْمِ", "اللَّهِ", "الرَّحْمَٰنِ", "الرَّحِيمِ"],
  ["الْحَمْدُ", "لِلَّهِ", "رَبِّ", "الْعَالَمِينَ"],
];
const HAMD = [["الْحَمْدُ", "لِلَّهِ", "رَبِّ", "الْعَالَمِينَ"]];
const HAMIDANI = [["حَمِدَنِي", "عَبْدِي"]];
const AUDHU = [["أَعُوذُ", "بِاللَّهِ", "مِنَ", "الشَّيْطَانِ", "الرَّجِيمِ"]];
const NAS4 = [["مِن", "شَرِّ", "الْوَسْوَاسِ", "الْخَنَّاسِ"]];

/* ------------------------------ ярлыки (светлая плашка) ------------------------------ */
const INK = "#22383e";
const Tag: React.FC<{ fr: number; at: number; until: number; text: string; sub?: string; y?: number }> = ({ fr, at, until, text, sub, y = 262 }) => {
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

/** Капсула-итог: значок ✓/✕ + надпись. */
const Verdict: React.FC<{ fr: number; at: number; y: number; ok: boolean; title: string; text: string }> = ({ fr, at, y, ok, title, text }) => {
  const p = prog(fr, at, at + 16, backOut);
  if (p <= 0) return null;
  const mark = prog(fr, at + 8, at + 22, easeInOut);
  const col = ok ? P.mint : P.accent;
  return (
    <div data-safe={`verdict ${title}`} style={{ position: "absolute", left: 540 - 330, top: y, width: 660, height: 120, borderRadius: 60, border: `2px solid ${col}`, background: "rgba(14,24,34,0.42)", display: "flex", alignItems: "center", gap: 26, paddingLeft: 26, opacity: c01(p * 1.5), transform: `translateY(${(1 - p) * 30}px) scale(${0.9 + 0.1 * p})` }}>
      <svg width={72} height={72} viewBox="0 0 72 72">
        <circle cx={36} cy={36} r={33} fill="none" stroke={col} strokeWidth={3} />
        {ok ? (
          <path d="M 20 37 L 31 48 L 53 25" fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${mark} 1`} />
        ) : (
          <>
            <path d="M 23 23 L 49 49" stroke={col} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${mark} 1`} />
            <path d="M 49 23 L 23 49" stroke={col} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={`${mark} 1`} />
          </>
        )}
      </svg>
      <div>
        <div style={{ fontFamily: WIDE, fontWeight: 650, fontSize: 34, letterSpacing: "0.14em", color: col, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontFamily: BOOK, fontStyle: "italic", fontWeight: 500, fontSize: 28, color: P.cream, marginTop: 4 }}>{text}</div>
      </div>
    </div>
  );
};

/* ================================ ШОТЫ ================================ */
type ShotC = React.FC<{ fr: number; a: number; b: number }>;

/** Комната: камера едет от ca к cb за время шота. */
const roomCam = (fr: number, a: number, b: number, ca: Cam, cb: Cam) => camLerp(ca, cb, easeInOut(c01((fr - a) / Math.max(1, b - a))));
/** Голова героя в позе стоя (координаты комнаты). */
const HEAD = { x: 540, y: 740 };

/** Мысли-предметы вокруг головы: всплывают по очереди и покачиваются. */
const THOUGHTS: { k: ObjK; dx: number; dy: number; w: number; rot: number }[] = [
  { k: "laptop", dx: -250, dy: -250, w: 200, rot: -8 },
  { k: "bill", dx: 230, dy: -300, w: 140, rot: 10 },
  { k: "phone", dx: 260, dy: -40, w: 96, rot: 8 },
];
const ThoughtRing: React.FC<{ fr: number; at: number; step?: number; s?: number }> = ({ fr, at, step = 8, s = 1 }) => (
  <>
    {THOUGHTS.map((t, i) => {
      const p = prog(fr, at + i * step, at + i * step + 16, backOut);
      const bob = Math.sin(fr / 18 + i * 2) * 8;
      return <Obj key={t.k} k={t.k} x={HEAD.x + t.dx * s} y={HEAD.y + t.dy * s + bob} w={t.w * s} o={c01(p * 1.6)} s={Math.max(0.01, p)} rot={t.rot + Math.sin(fr / 25 + i) * 3} />;
    })}
  </>
);

/* 1. Крючок: стоит в намазе спиной к нам; вокруг головы всплывают мысли-предметы. */
const ShotHook: ShotC = ({ fr, a, b }) => (
  <>
    <RoomView fr={fr} cam={roomCam(fr, a, b + 10, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 900, z: 1.08 })} hero={<Hero fr={fr} pose="qiyam" />} extra={<ThoughtRing fr={fr} at={T.postor - 14} step={7} />} />
  </>
);

/* 2. Такбир и «Фатиха» — и вдруг их заваливают мысли: ноутбук, счёт, клубок. */
const ShotTakbir: ShotC = ({ fr, a }) => {
  const hit = prog(fr, T.vdrug - 4, T.vdrug + 10);
  const noise = 0.15 + 0.85 * hit;
  const jit = 0.6 * hit;
  const dimAr = 1 - 0.55 * hit;
  const fly = (at: number, x0: number, y0: number) => {
    const p = prog(fr, at - 6, at + 12, easeOut);
    return { p, x: (x: number) => lerp(x0, x, p), y: (y: number) => lerp(y0, y, p) };
  };
  const L = fly(T.rabota, -300, 1300);
  const B = fly(T.schet, 1400, 500);
  return (
    <>
      <Canvas fr={fr} a={a} noise={noise} />
      <ArabicLines fr={fr} lines={TAKBIR} from={T.allahu} to={T.allahu + 10} top={420} size={110} id="takbir" o={dimAr} jit={jit} />
      {fr >= T.fatihu - 10 ? <ArabicLines fr={fr} lines={FATIHA} from={T.fatihu} to={T.vdrug - 2} top={650} size={54} id="fatiha" o={dimAr * prog(fr, T.fatihu - 10, T.fatihu + 4)} jit={jit} /> : null}
      <Obj k="laptop" x={L.x(330)} y={L.y(1060)} w={330} o={c01(L.p * 2)} rot={lerp(-40, -9, L.p) + Math.sin(fr / 20) * 2} />
      <Obj k="bill" x={B.x(770)} y={B.y(930)} w={230} o={c01(B.p * 2)} rot={lerp(50, 12, B.p) + Math.sin(fr / 23) * 2} />
      <Svg>
        <Scribble fr={fr} x={560} y={1150} R={170} p={prog(fr, T.mysli1 - 4, T.mysli1 + 22, easeInOut)} />
      </Svg>
    </>
  );
};

/* 3. Салям: сидит в конце намаза; строки уходят из памяти — «?». */
const ShotSalam: ShotC = ({ fr, a, b }) => {
  const fade = prog(fr, T.pomnite - 14, T.pomnite + 12, easeInOut);
  return (
    <>
      <RoomView fr={fr} cam={roomCam(fr, a, b + 10, { x: 560, y: 1000, z: 1.06, r: 0.5 }, { x: 540, y: 990, z: 1.12 })} hero={<Hero fr={fr} pose="salamBack" />} />
      {fade < 1 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-fade * 60}px)`, filter: `blur(${fade * 6}px)` }}>
          <ArabicLines fr={fr} lines={FATIHA} from={a} to={a + 20} top={440} size={46} id="salam fatiha" o={0.75 * (1 - fade)} />
        </div>
      ) : null}
      <BigWord fr={fr} at={T.pomnite + 12} text="?" cx={540} cy={560} size={260} color={P.cream} outline echo="s" id="q salam" />
    </>
  );
};

/* 4. Задумался: «Примет ли Аллах такой намаз?» */
const ShotThink: ShotC = ({ fr, a, b }) => (
  <>
    <RoomView
      fr={fr}
      cam={roomCam(fr, a, b + 10, { x: 520, y: 980, z: 1.05, r: -0.6 }, { x: 540, y: 990, z: 1.12, r: 0 })}
      hero={<Hero fr={fr} pose="dumaet" />}
      extra={
        <>
          <Svg>
            {[0, 14, 28].map((d) => (
              <Shock key={d} fr={fr} at={T.vnutri + d} x={560} y={1040} r={130} color="#e2fff5" />
            ))}
          </Svg>
          {[0, 1, 2].map((i) => {
            const at = T.vnutri + 6 + i * 9;
            const u = c01((fr - at) / 45);
            return u > 0 && u < 1 ? (
              <Small key={i} x={560 + (i - 1) * 70 + Math.sin(u * 5 + i) * 14} y={980 - u * 220} w={80} o={Math.sin(u * Math.PI)} size={46} weight={600} ls={0} color={P.mint} id={`think q${i}`}>
                ?
              </Small>
            ) : null;
          })}
        </>
      }
    />
    <BigWord fr={fr} at={T.primet - 2} text="ПРИМЕТ?" cx={540} cy={540} size={130} color={P.cream} outline echo="s" weight={600} ls={0.04} id="primet" />
  </>
);

/* 5. «Вы не одни»: в центре ваша точка, по кольцам медальона загораются сотни точек. */
const DOTS5 = (() => {
  const out: { x: number; y: number; d: number }[] = [];
  [196, 232, 290, 346, 400, 448].forEach((r, ri) => {
    const n = Math.round(r / 9);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ri * 0.3;
      out.push({ x: 540 + Math.cos(a) * r, y: 900 + Math.sin(a) * r, d: ri + rnd(i + ri * 50) * 0.9 });
    }
  });
  return out;
})();
const ShotAlone: ShotC = ({ fr, a }) => {
  const me = prog(fr, a + 6, a + 20, backOut);
  const spread = prog(fr, T.odni - 24, T.odni + 20, (x) => x) * 6;
  return (
    <>
      <Canvas fr={fr} a={a} tone="teal" />
      <Svg>
        <defs>
          <radialGradient id="dotGlow">
            <stop offset="0" stopColor="rgba(196,240,226,0.9)" />
            <stop offset="1" stopColor="rgba(196,240,226,0)" />
          </radialGradient>
        </defs>
        {DOTS5.map((d, i) => {
          const p = c01(spread - d.d);
          if (p <= 0) return null;
          const tw = 0.7 + 0.3 * Math.sin(fr / 9 + i);
          return (
            <g key={i} opacity={p * tw}>
              <circle cx={d.x} cy={d.y} r={14} fill="url(#dotGlow)" opacity={0.6} />
              <circle cx={d.x} cy={d.y} r={3.6} fill={i % 5 ? P.cream : P.accent} />
            </g>
          );
        })}
        <circle cx={540} cy={900} r={70 * me} fill="url(#dotGlow)" opacity={0.8} />
        <circle cx={540} cy={900} r={11 * Math.max(0, me)} fill={P.mint} />
      </Svg>
      <Small x={540} y={936} w={200} o={c01(me)} size={24} ls={0.24} weight={600} color={P.mint} id="alone you">
        ВЫ
      </Small>
      <BigWord fr={fr} at={T.odni - 2} text="НЕ ОДНИ" cx={540} cy={360} size={110} color={P.cream} outline echo="s" weight={600} ls={0.06} />
    </>
  );
};

/* 6. Азан: минарет, волны азана; тёмная дымка убегает. */
const Minaret: React.FC<{ x: number; base: number; p: number; glow: number }> = ({ x, base, p, glow }) => {
  const st = { fill: "rgba(255,248,238,0.06)", stroke: P.cream, strokeWidth: 3, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: `${p} 1` };
  const top = base - 720;
  return (
    <g>
      <rect x={x - 70} y={base - 120} width={140} height={120} {...st} />
      <path d={`M ${x - 46} ${base - 120} L ${x - 40} ${top + 230} L ${x + 40} ${top + 230} L ${x + 46} ${base - 120} Z`} {...st} />
      <rect x={x - 66} y={top + 205} width={132} height={26} rx={6} {...st} />
      <path d={`M ${x - 76} ${top + 205} L ${x + 76} ${top + 205}`} {...st} />
      <rect x={x - 32} y={top + 110} width={64} height={95} {...st} />
      <path d={`M ${x - 18} ${top + 205} L ${x - 18} ${top + 150} Q ${x} ${top + 128} ${x + 18} ${top + 150} L ${x + 18} ${top + 205}`} fill={`rgba(255,214,170,${0.25 + 0.5 * glow})`} stroke="none" opacity={p} />
      <path d={`M ${x - 38} ${top + 110} Q ${x} ${top + 10} ${x + 38} ${top + 110} Z`} {...st} />
      <line x1={x} y1={top + 40} x2={x} y2={top - 10} stroke={P.cream} strokeWidth={3} opacity={p} />
      <circle cx={x} cy={top - 22} r={10} fill="none" stroke={P.accent} strokeWidth={3} opacity={p} />
      {[0, 1, 2, 3].map((k) => (
        <line key={k} x1={x - 30 + k * 20} y1={base - 120} x2={x - 30 + k * 20} y2={top + 232} stroke="rgba(255,248,238,0.18)" strokeWidth={1.5} opacity={p} />
      ))}
    </g>
  );
};
const ShotAzan: ShotC = ({ fr, a }) => {
  const p = prog(fr, a + 4, T.azan - 6, easeInOut);
  const call = prog(fr, T.azan - 6, T.azan + 6);
  const run = prog(fr, T.ubeg - 4, T.ubeg + 26, easeIn);
  const SRC = { x: 540, y: 1250 - 720 + 218 };
  return (
    <>
      <Canvas fr={fr} a={a} />
      <Svg>
        <Minaret x={540} base={1250} p={p} glow={call} />
        {call > 0
          ? [0, 1, 2, 3, 4].map((k) => {
              const per = 50;
              const u = (((fr - T.azan + k * (per / 5)) / per) % 1 + 1) % 1;
              const R = 60 + u * 520;
              return (
                <g key={k} opacity={call * Math.sin(u * Math.PI) * 0.8}>
                  <path d={`M ${SRC.x - R * 0.7} ${SRC.y - R * 0.55} A ${R} ${R} 0 0 0 ${SRC.x - R * 0.7} ${SRC.y + R * 0.55}`} fill="none" stroke={P.cream} strokeWidth={3} strokeLinecap="round" />
                  <path d={`M ${SRC.x + R * 0.7} ${SRC.y - R * 0.55} A ${R} ${R} 0 0 1 ${SRC.x + R * 0.7} ${SRC.y + R * 0.55}`} fill="none" stroke={P.cream} strokeWidth={3} strokeLinecap="round" />
                </g>
              );
            })
          : null}
      </Svg>
      <Wisp fr={fr} x={lerp(790, 1400, run)} y={lerp(1060, 900, run)} s={1.1} vx={run * 14} o={prog(fr, a + 10, a + 26) * (1 - c01((run - 0.8) * 5))} light />
    </>
  );
};

/* 7. Возвращается и шепчет: дымка подбирается к голове, плывут «вспомни это… вспомни то». */
const ShotWhisper: ShotC = ({ fr, a, b }) => {
  const come = prog(fr, T.vozvr - 6, T.vozvr + 30, easeInOut);
  return (
    <RoomView
      fr={fr}
      cam={roomCam(fr, a, b + 10, { x: 600, y: 900, z: 1.12, r: 0.6 }, { x: 570, y: 860, z: 1.2 })}
      moon={0.6}
      glow={0.7}
      hero={<Hero fr={fr} pose="qiyam" />}
      extra={
        <>
          <Wisp fr={fr} x={lerp(1250, 700, come)} y={lerp(560, 640, come)} s={0.9} vx={-(1 - come) * 10} o={prog(fr, T.vozvr - 6, T.vozvr + 10)} />
          <Svg>
            {fr > T.shepchet - 4
              ? [0, 1, 2].map((k) => {
                  const u = (((fr - T.shepchet + k * 10) / 30) % 1 + 1) % 1;
                  const R0 = 20 + u * 80;
                  return <path key={k} d={`M ${690 - R0} ${650 - R0 * 0.6} A ${R0} ${R0} 0 0 0 ${690 - R0} ${650 + R0 * 0.6}`} fill="none" stroke="rgba(217,220,245,0.8)" strokeWidth={3} strokeLinecap="round" opacity={Math.sin(u * Math.PI) * 0.8} />;
                })
              : null}
          </Svg>
          <Whisper fr={fr} at={T.vspomni1 - 2} x={790} y={520} text="вспомни это…" dur={70} />
          <Whisper fr={fr} at={T.vspomni2 - 2} x={340} y={600} text="вспомни то…" dur={70} />
          <ThoughtRing fr={fr} at={T.chem - 4} step={5} s={0.8} />
        </>
      }
    />
  );
};

/* 8. Ракааты: 1 → 2 → 3 → и счёт сбивается. */
const ShotRakat: ShotC = ({ fr, a }) => {
  const ticks = [a + 8, a + 26, a + 44];
  const lost = prog(fr, T.zabyv - 4, T.zabyv + 10);
  const n = fr < ticks[1] ? 1 : fr < ticks[2] ? 2 : 3;
  const shown = lost > 0.5 ? (Math.floor(fr / 5) % 2 ? "3" : "4") : String(n);
  return (
    <>
      <Canvas fr={fr} a={a} noise={0.2 + 0.8 * lost} />
      <Svg>
        {[0, 1, 2, 3].map((i) => {
          const on = i < n ? 1 : 0;
          return <circle key={i} cx={420 + i * 80} cy={1130} r={14} fill={on ? (lost > 0.5 ? "rgba(255,248,238,0.4)" : P.accent) : "none"} stroke={P.cream} strokeWidth={2.5} opacity={0.9} />;
        })}
      </Svg>
      {lost > 0.5 ? (
        <BigWord fr={fr} at={T.zabyv - 4} text={shown} cy={740} size={320} color={P.cream} outline weight={600} id="rakat lost" jit={lost} />
      ) : fr >= ticks[0] ? (
        <BigWord key={n} fr={fr} at={ticks[n - 1]} text={shown} cy={740} size={320} color={P.cream} outline echo="s" weight={600} id="rakat" />
      ) : null}
      <Small x={540} y={1040} w={400} o={prog(fr, a + 10, a + 24)} size={24} ls={0.3} weight={600} id="rakat label">
        РАКААТ
      </Small>
      <BigWord fr={fr} at={T.rakaat} text="?" cx={800} cy={600} size={150} color={P.accent} outline echo="s" id="q rakat" />
    </>
  );
};

/* 9. Абу Ханифа: мешочек уходит под землю; «забыл, где» — знаки вопроса над землёй. */
const GROUND = 1120;
const ShotPouch: ShotC = ({ fr, a }) => {
  const g = prog(fr, a + 4, a + 30, easeInOut);
  const drop = prog(fr, T.dengi - 2, T.dengi + 16, easeIn);
  const cover = prog(fr, T.dengi + 16, T.dengi + 34, easeInOut);
  const pin = prog(fr, T.zakopal - 8, T.zakopal + 6, backOut);
  const qs = [
    { x: 260, at: T.zabyl - 2 },
    { x: 820, at: T.zabyl + 8 },
    { x: 520, at: T.gde - 2 },
  ];
  return (
    <>
      <Canvas fr={fr} a={a} tone="teal" />
      <Svg>
        <defs>
          <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(26,40,48,0.85)" />
            <stop offset="1" stopColor="rgba(14,22,30,0.95)" />
          </linearGradient>
          <clipPath id="soilClip">
            <rect x={0} y={GROUND} width={1080} height={900} />
          </clipPath>
        </defs>
        <rect x={0} y={GROUND} width={1080 * g} height={900} fill="url(#soil)" />
        {[60, 130, 220].map((d, i) => (
          <path key={d} d={`M 0 ${GROUND + d} C 300 ${GROUND + d - 14}, 700 ${GROUND + d + 16}, 1080 ${GROUND + d - 6}`} fill="none" stroke="rgba(255,248,238,0.12)" strokeWidth={2} pathLength={1} strokeDasharray={`${g} 1`} opacity={1 - i * 0.2} />
        ))}
        <line x1={0} y1={GROUND} x2={1080 * g} y2={GROUND} stroke={P.cream} strokeWidth={3} />
        {/* ямка и холмик */}
        <path d={`M 470 ${GROUND} Q 540 ${GROUND + 120} 610 ${GROUND}`} fill="rgba(8,14,20,0.9)" stroke="rgba(255,248,238,0.4)" strokeWidth={2} opacity={prog(fr, T.zakopal - 8, T.zakopal + 2) * (1 - cover)} />
        {/* следы человека приходят к месту */}
        {Array.from({ length: 8 }, (_, i) => {
          const at = T.prishel - 4 + i * 4;
          const x = lerp(80, 450, i / 7);
          const y = GROUND - 26 + (i % 2 ? -12 : 12);
          return <ellipse key={i} cx={x} cy={y} rx={14} ry={7} fill={P.cream} opacity={0.7 * prog(fr, at, at + 6) * (1 - 0.6 * prog(fr, T.zabyl, T.zabyl + 20))} />;
        })}
        <path d={`M 455 ${GROUND} Q 540 ${GROUND - 34 * cover} 625 ${GROUND}`} fill="rgba(26,40,48,0.95)" stroke={P.cream} strokeWidth={2.5} opacity={cover} />
      </Svg>
      <div style={{ position: "absolute", inset: 0, clipPath: drop > 0.6 ? `inset(0 0 ${1920 - GROUND - 10}px 0)` : undefined }}>
        <Obj k="pouch" x={540} y={lerp(760, GROUND + 60, drop)} w={240} o={c01(pin * 1.5) * (1 - cover)} s={Math.max(0.01, pin)} rot={Math.sin(fr / 14) * 4 * (1 - drop)} />
      </div>
      <Svg>
        <path d={`M 140 ${GROUND - 40} C 260 ${GROUND - 140}, 420 ${GROUND - 20}, 520 ${GROUND - 90} S 760 ${GROUND - 150}, 900 ${GROUND - 50}`} fill="none" stroke="rgba(255,248,238,0.5)" strokeWidth={3} strokeDasharray="3 14" strokeLinecap="round" pathLength={1} opacity={prog(fr, T.zabyl - 6, T.zabyl + 4)} />
      </Svg>
      {qs.map((q, i) => (
        <BigWord key={i} fr={fr} at={q.at} text="?" cx={q.x} cy={GROUND - 170} size={110} color={i === 2 ? P.accent : P.cream} outline echo="s" id={`q pouch ${i}`} />
      ))}
    </>
  );
};

/* 10. «Молись всю ночь»: стоит в намазе, луна идёт по дуге окна; на четверти ночи вспыхивает метка. */
const ShotNightRoom: ShotC = ({ fr, a, b }) => {
  const u = 0.03 + 0.22 * prog(fr, T.neprosh, T.chetv + 14, easeInOut);
  const o = prog(fr, T.idi - 6, T.idi + 10);
  const draw = prog(fr, T.molis - 4, T.utra9 + 10, easeInOut);
  const lN = prog(fr, T.noch9 - 4, T.noch9 + 8);
  const lU = prog(fr, T.utra9 - 4, T.utra9 + 8);
  const hit = prog(fr, T.vspomnil - 2, T.vspomnil + 12, backOut);
  const q = nightPt(0.25);
  return (
    <RoomView
      fr={fr}
      cam={roomCam(fr, a, b + 10, { x: 540, y: 930, z: 1.02 }, { x: 520, y: 900, z: 1.08 })}
      moon={1.2}
      night={{ u, hl: u, o, draw }}
      hero={<Hero fr={fr} pose="qiyam" />}
      extra={
        <>
          <Svg>
            <Shock fr={fr} at={T.vspomnil} x={q.x} y={q.y - 110} r={140} color="#e2fff5" />
            <Burst fr={fr} at={T.vspomnil} x={q.x} y={q.y - 110} color="#e2fff5" r={120} />
          </Svg>
          <Small x={q.x} y={q.y + 34} w={160} o={prog(fr, T.chetv - 2, T.chetv + 12)} size={30} weight={650} ls={0.06} color={P.mint} id="night quarter">
            1/4
          </Small>
          <Obj k="pouch" x={q.x} y={q.y - 110} w={130} o={c01(hit * 1.5)} s={Math.max(0.01, hit)} />
          <Svg>
            <Shock fr={fr} at={T.idi} x={540} y={1000} r={200} color="#e2fff5" />
          </Svg>
          <Small x={NIGHTL(0).x + 80} y={NIGHTL(0).y - 66} w={110} o={lN * 0.9} size={20} weight={600} ls={0.2} id="night start">
            НОЧЬ
          </Small>
          <Small x={NIGHTL(1).x - 100} y={NIGHTL(1).y - 66} w={110} o={lU * 0.9} size={20} weight={600} ls={0.2} id="night end">
            УТРО
          </Small>
        </>
      }
    />
  );
};
const NIGHTL = (u: number) => nightPt(u);

/* 11. «Я знал, что шайтан не даст тебе молиться до утра»: дуга ночи — пройдена лишь четверть. */
const ShotQuote: ShotC = ({ fr, a }) => {
  const C = { x: 540, y: 1060, r: 380 };
  const pt = (u: number) => ({ x: C.x - C.r * Math.cos(Math.PI * u), y: C.y - C.r * Math.sin(Math.PI * u) });
  const d = prog(fr, a + 4, a + 30, easeInOut);
  const fill = 0.25 * prog(fr, a + 14, a + 34, easeInOut);
  const q = pt(0.25);
  const end = pt(1);
  const flash = prog(fr, T.utra11 - 4, T.utra11 + 8) * (1 - prog(fr, T.utra11 + 20, T.utra11 + 40));
  const arc = `M ${C.x - C.r} ${C.y} A ${C.r} ${C.r} 0 0 1 ${C.x + C.r} ${C.y}`;
  return (
    <>
      <Canvas fr={fr} a={a} />
      <Svg>
        <path d={arc} fill="none" stroke={`rgba(255,248,238,${0.45 + 0.4 * flash})`} strokeWidth={3 + 2 * flash} strokeDasharray="2 14" strokeLinecap="round" pathLength={1} opacity={d} />
        <path d={arc} fill="none" stroke={P.mint} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${fill} 1`} />
        <circle cx={q.x} cy={q.y} r={16} fill={P.mint} opacity={prog(fr, a + 30, a + 40)} />
        <g opacity={d * (0.4 + 0.6 * flash)}>
          <circle cx={end.x} cy={end.y} r={30} fill="none" stroke={P.accent} strokeWidth={3} />
          {Array.from({ length: 8 }, (_, i) => {
            const an = (i / 8) * Math.PI * 2;
            return <line key={i} x1={end.x + Math.cos(an) * 40} y1={end.y + Math.sin(an) * 40} x2={end.x + Math.cos(an) * 52} y2={end.y + Math.sin(an) * 52} stroke={P.accent} strokeWidth={3} strokeLinecap="round" />;
          })}
        </g>
      </Svg>
      <Wisp fr={fr} x={q.x + 40} y={q.y - 30} s={0.8} o={prog(fr, T.znal - 4, T.znal + 14)} light />
      <BigWord fr={fr} at={a + 26} text="1/4" cx={540} cy={900} size={170} color={P.mint} outline echo="s" weight={600} id="quarter" />
      <Small x={end.x - 60} y={end.y + 64} w={140} o={d} size={22} weight={600} ls={0.22} color={P.accent} id="quote dawn">
        УТРО
      </Small>
    </>
  );
};

/* 12. Вор не лезет в пустой дом: два дома; следы идут мимо пустого — к дому с сундуком. */
const House: React.FC<{ x: number; base: number; p: number; lit: number }> = ({ x, base, p, lit }) => {
  const w = 300;
  const h = 250;
  const st = { fill: "rgba(255,248,238,0.05)", stroke: P.cream, strokeWidth: 3, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: `${p} 1` };
  return (
    <g>
      <rect x={x - w / 2} y={base - h} width={w} height={h} {...st} />
      <path d={`M ${x - w / 2 - 14} ${base - h} L ${x + w / 2 + 14} ${base - h}`} {...st} />
      <path d={`M ${x - w / 2 + 10} ${base - h} L ${x - w / 2 + 10} ${base - h - 26} L ${x + w / 2 - 10} ${base - h - 26} L ${x + w / 2 - 10} ${base - h}`} {...st} />
      <path d={`M ${x - 50} ${base} L ${x - 50} ${base - 120} Q ${x} ${base - 175} ${x + 50} ${base - 120} L ${x + 50} ${base} Z`} fill={lit > 0 ? `rgba(255,200,150,${0.35 * lit})` : "rgba(8,14,20,0.55)"} stroke={P.cream} strokeWidth={3} opacity={p} />
      {[-1, 1].map((sd) => (
        <rect key={sd} x={x + sd * 95 - 22} y={base - 190} width={44} height={50} rx={22} fill={lit > 0 ? `rgba(255,214,170,${0.4 * lit})` : "rgba(8,14,20,0.5)"} stroke={P.cream} strokeWidth={2.5} opacity={p} />
      ))}
    </g>
  );
};
const STEPS12 = Array.from({ length: 9 }, (_, i) => {
  const t = i / 8;
  return { x: lerp(120, 760, t), y: 1340 - Math.sin(t * Math.PI) * 60 - t * 90, side: i % 2 ? 1 : -1 };
});
const ShotThief: ShotC = ({ fr, a }) => {
  const p = prog(fr, a + 4, a + 34, easeInOut);
  const lit = prog(fr, T.sokr - 8, T.sokr + 12);
  const empty = prog(fr, T.pustoy - 4, T.pustoy + 10);
  return (
    <>
      <Canvas fr={fr} a={a} tone="teal" />
      <Svg>
        <defs>
          <radialGradient id="treasure">
            <stop offset="0" stopColor="rgba(255,214,170,0.6)" />
            <stop offset="1" stopColor="rgba(255,214,170,0)" />
          </radialGradient>
        </defs>
        <line x1={60} y1={1150} x2={1020} y2={1150} stroke="rgba(255,248,238,0.4)" strokeWidth={2} opacity={p} />
        <House x={290} base={1150} p={p} lit={0} />
        <House x={790} base={1150} p={p} lit={lit} />
        <circle cx={790} cy={1060} r={220} fill="url(#treasure)" opacity={lit} />
        {STEPS12.map((s, i) => {
          const at = T.idet - 6 + i * 4;
          const o = prog(fr, at, at + 6);
          const ang = Math.atan2(STEPS12[Math.min(8, i + 1)].y - s.y, STEPS12[Math.min(8, i + 1)].x - s.x + 0.001);
          const nx = -Math.sin(ang) * 14 * s.side;
          const ny = Math.cos(ang) * 14 * s.side;
          return <ellipse key={i} cx={s.x + nx} cy={s.y + ny} rx={13} ry={7} transform={`rotate(${(ang * 180) / Math.PI} ${s.x + nx} ${s.y + ny})`} fill={P.cream} opacity={0.75 * o} />;
        })}
      </Svg>
      <Obj k="chest" x={790} y={1092} w={120} o={prog(fr, T.sokr - 6, T.sokr + 8)} shadow={false} />
      <Small x={290} y={1172} w={300} o={empty} size={22} weight={600} ls={0.22} id="house empty">
        ПУСТО
      </Small>
      <Small x={790} y={1172} w={300} o={lit} size={22} weight={600} ls={0.22} color={P.accent} id="house treasure">
        СОКРОВИЩЕ
      </Small>
    </>
  );
};

/* 13. «Значит, там есть что-то ценное»: вокруг стоящего в намазе — тёплый свет. */
const ShotTreasureRoom: ShotC = ({ fr, a, b }) => {
  const g = prog(fr, T.esli13 + 10, T.cennoe + 6, easeInOut);
  return (
    <RoomView
      fr={fr}
      cam={roomCam(fr, a, b + 10, { x: 540, y: 1000, z: 1.04 }, { x: 540, y: 960, z: 1.1 })}
      hero={<Hero fr={fr} pose="salamBack" />}
      behindHero={
        <Svg>
          <defs>
            <radialGradient id="heroWarm">
              <stop offset="0" stopColor="rgba(255,214,170,0.85)" />
              <stop offset="0.5" stopColor="rgba(255,214,170,0.35)" />
              <stop offset="1" stopColor="rgba(255,214,170,0)" />
            </radialGradient>
          </defs>
          <ellipse cx={540} cy={1000} rx={380} ry={480} fill="url(#heroWarm)" opacity={g * (0.9 + 0.1 * Math.sin(fr / 9))} />
        </Svg>
      }
      extra={
        <>
        <Wisp fr={fr} x={540 + Math.cos((fr - T.starat) / 14) * lerp(260, 520, g)} y={900 + Math.sin((fr - T.starat) / 14) * 120} s={0.8} o={prog(fr, T.esli13 - 4, T.starat) * (1 - prog(fr, T.cennoe - 10, T.cennoe + 8))} />
        <Svg>
          {Array.from({ length: 22 }, (_, i) => {
            const per = 60 + rnd(i) * 40;
            const u = (((fr - a) / per + rnd(i + 20)) % 1 + 1) % 1;
            const x = 540 + (rnd(i + 5) - 0.5) * 380;
            const y = 1260 - u * 600;
            return <circle key={i} cx={x} cy={y} r={2.5 + rnd(i + 2) * 3.5} fill="#fff3e2" opacity={Math.sin(u * Math.PI) * 0.95 * g} />;
          })}
          <Shock fr={fr} at={T.cennoe} x={540} y={980} r={360} color="#ffe6d2" />
        </Svg>
        </>
      }
    />
  );
};

/* 14. «Аллах простил моей общине…»: клубки мыслей растворяются в свет; граница: мысль | слово, дело. */
const CLOUDS14 = [
  { x: 330, y: 760, R: 90 },
  { x: 720, y: 690, R: 110 },
  { x: 560, y: 1000, R: 100 },
  { x: 260, y: 1080, R: 70 },
  { x: 820, y: 1060, R: 80 },
];
const ShotForgive: ShotC = ({ fr, a }) => {
  const dis = prog(fr, T.prostil - 2, T.prostil + 26, easeInOut);
  const diag = prog(fr, T.dushu - 10, T.dushu + 10, easeInOut);
  const umma = prog(fr, T.obshine - 6, T.obshine + 16) * (1 - prog(fr, T.dushu - 4, T.dushu + 12));
  const edge = prog(fr, T.poka - 6, T.poka + 12, easeInOut);
  const drift = prog(fr, T.dushu - 8, T.dushu + 14, easeOut);
  const say = prog(fr, T.skazhut - 4, T.skazhut + 12, backOut);
  const doo = prog(fr, T.sdelayut - 4, T.sdelayut + 12, backOut);
  const out = 1 - prog(fr, T.obshine - 8, T.obshine + 8);
  return (
    <>
      <Canvas fr={fr} a={a} tone="teal" />
      <Svg>
        {CLOUDS14.map((c, i) => (
          <g key={i} opacity={out}>
            <Scribble fr={fr + i * 30} x={c.x} y={c.y} R={c.R} p={prog(fr, a + 6 + i * 5, a + 30 + i * 5, easeInOut)} o={1 - dis} color="rgba(214,220,255,0.9)" />
            {dis > 0 && dis < 1
              ? Array.from({ length: 10 }, (_, j) => {
                  const an = rnd(i * 20 + j) * Math.PI * 2;
                  const rr = c.R * rnd(i * 20 + j + 7);
                  return <circle key={j} cx={c.x + Math.cos(an) * rr} cy={c.y + Math.sin(an) * rr * 0.8 - dis * 160 * (0.5 + rnd(j))} r={3 + 2 * rnd(j)} fill="#fff3e2" opacity={Math.sin(dis * Math.PI)} />;
                })
              : null}
          </g>
        ))}
        {umma > 0
          ? Array.from({ length: 60 }, (_, i) => {
              const x = 170 + (i % 10) * 82 + (Math.floor(i / 10) % 2) * 41;
              const y = 700 + Math.floor(i / 10) * 70;
              const p = c01(umma * 2 - rnd(i) * 0.8);
              return <circle key={i} cx={x} cy={y} r={6} fill={i % 7 ? P.mint : P.accent} opacity={p * (0.6 + 0.4 * Math.sin(fr / 8 + i))} />;
            })
          : null}
        {diag > 0 ? (
          <g opacity={diag}>
            <circle cx={360} cy={860} r={150} fill="rgba(196,240,226,0.08)" stroke={P.mint} strokeWidth={3} />
            <circle cx={lerp(120, 360, drift)} cy={lerp(620, 880, drift)} r={14} fill="rgba(217,220,245,0.9)" />
          </g>
        ) : null}
        {edge > 0 ? <line x1={600} y1={600} x2={600} y2={lerp(600, 1160, edge)} stroke="rgba(255,248,238,0.6)" strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" /> : null}
      </Svg>
      <Small x={360} y={838} w={260} o={diag} size={30} weight={650} ls={0.14} color={P.mint} id="forgive thought">
        МЫСЛЬ
      </Small>
      <Small x={360} y={1030} w={300} o={diag} size={24} italic weight={500} ls={0.02} id="forgive ok">
        прощена
      </Small>
      {[
        { t: "СЛОВО", y: 720, p: say },
        { t: "ДЕЛО", y: 920, p: doo },
      ].map((c) =>
        c.p > 0 ? (
          <div key={c.t} data-safe={`forgive ${c.t}`} style={{ position: "absolute", left: 790 - 130, top: c.y, width: 260, height: 90, borderRadius: 45, border: `2px solid ${P.accent}`, background: "rgba(14,24,34,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: WIDE, fontWeight: 650, fontSize: 30, letterSpacing: "0.14em", color: P.accent, opacity: c01(c.p * 1.5), transform: `scale(${Math.max(0, c.p)})` }}>
            {c.t}
          </div>
        ) : null,
      )}
    </>
  );
};

/* 15. Итог: «грех не записывается», «намаз в силе». */
const ShotValid: ShotC = ({ fr, a }) => (
  <>
    <Canvas fr={fr} a={a} />
    <Verdict fr={fr} at={T.greh - 4} y={700} ok={false} title="ГРЕХ" text="не записывается" />
    <Verdict fr={fr} at={T.namaz15 - 4} y={880} ok title="НАМАЗ" text="действителен" />
  </>
);

/* 16. Комната: «Так что же делать?» — читает Коран; «?» сменяется «1». */
const ShotKoranRoom: ShotC = ({ fr, a, b }) => (
  <>
    <RoomView fr={fr} cam={roomCam(fr, a, b + 10, { x: 560, y: 990, z: 1.06, r: 0.5 }, { x: 560, y: 1000, z: 1.14 })} hero={<Hero fr={fr} pose="koran" />} />
    <BigWord fr={fr} at={T.delat - 4} text="?" cx={540} cy={540} size={240} color={P.cream} outline echo="s" id="q delat" o={1 - prog(fr, T.pervoe - 6, T.pervoe)} />
    <BigWord fr={fr} at={T.pervoe} text="1" cx={540} cy={540} size={280} color={P.accent} outline echo="s" weight={600} id="step1" />
  </>
);

/* 17. Хадис кудси: «Альхамдулиллях…» поднимается светом вверх — сверху приходит ответ. */
const ShotQudsi: ShotC = ({ fr, a }) => {
  const rise = prog(fr, T.alham + 30, T.otv18, easeInOut);
  const reply = prog(fr, T.moy - 8, T.moy + 10);
  const yLine = lerp(1080, 960, rise);
  return (
    <>
      <Canvas fr={fr} a={a} />
      <Svg>
        <line x1={540} y1={yLine - 20} x2={540} y2={520} stroke="rgba(255,248,238,0.35)" strokeWidth={2} strokeDasharray="2 12" strokeLinecap="round" opacity={prog(fr, T.alham, T.alham + 20)} />
        {fr > T.alham + 20
          ? Array.from({ length: 6 }, (_, i) => {
              const per = 40;
              const u = (((fr - T.alham - 20 + i * (per / 6)) / per) % 1 + 1) % 1;
              const dir = fr < T.moy ? 1 : -1;
              const y = dir > 0 ? lerp(yLine - 30, 530, u) : lerp(530, yLine - 30, u);
              return <circle key={i} cx={540} cy={y} r={5} fill={dir > 0 ? P.mint : P.accent} opacity={Math.sin(u * Math.PI)} />;
            })
          : null}
        <Shock fr={fr} at={T.moy} x={540} y={470} r={240} color="#ffe6d2" />
      </Svg>
      {fr >= T.alham - 8 ? <ArabicLines fr={fr} lines={HAMD} from={T.alham} to={T.alham + 30} top={yLine - 50} size={56} id="hamd" o={prog(fr, T.alham - 8, T.alham + 6)} /> : null}
      {reply > 0 ? <ArabicLines fr={fr} lines={HAMIDANI} from={T.moy} to={T.moy + 12} top={400} size={84} id="hamidani" o={reply} hi={{ حَمِدَنِي: T.moy + 6, عَبْدِي: T.moy + 10 }} /> : null}
      <Svg>
        <circle cx={540} cy={1130} r={12} fill={P.mint} opacity={prog(fr, a + 14, a + 26)} />
        {fr > T.govorite - 4
          ? [0, 1, 2].map((k) => {
              const u = (((fr - T.govorite + k * 12) / 36) % 1 + 1) % 1;
              return <circle key={k} cx={540} cy={1130} r={16 + u * 90} fill="none" stroke={P.mint} strokeWidth={3} opacity={Math.sin(u * Math.PI) * 0.7 * (1 - prog(fr, T.alham + 30, T.alham + 44))} />;
            })
          : null}
      </Svg>
      <Small x={540} y={1160} w={500} o={prog(fr, a + 14, a + 26) * (1 - reply * 0.4)} size={22} weight={600} ls={0.22} color={P.mint} id="qudsi you">
        ВЫ
      </Small>
    </>
  );
};

/* 18. «Ваш Господь вам отвечает»: из окна на стоящего в намазе опускается мягкий свет. */
const DescendLight: React.FC<{ fr: number; at: number }> = ({ fr, at }) => {
  const d = prog(fr, at, at + 40, easeInOut);
  return (
    <Svg>
      <defs>
        <linearGradient id="descend" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgba(255,240,222,0)" />
          <stop offset="0.5" stopColor="rgba(255,240,222,0.28)" />
          <stop offset="1" stopColor="rgba(255,240,222,0.05)" />
        </linearGradient>
      </defs>
      <path d={`M ${540 - 70} 240 L ${540 + 70} 240 L ${540 + 210} ${lerp(240, 1330, d)} L ${540 - 210} ${lerp(240, 1330, d)} Z`} fill="url(#descend)" opacity={d} />
      {Array.from({ length: 18 }, (_, i) => {
        if (fr < at) return null;
        const per = 70 + rnd(i) * 40;
        const u = (((fr - at) / per + rnd(i + 20)) % 1 + 1) % 1;
        const y = lerp(260, 1300, u);
        const x = 540 + (rnd(i + 5) - 0.5) * lerp(120, 380, u);
        return <circle key={i} cx={x} cy={y} r={2 + rnd(i + 2) * 2.6} fill="#fff6ea" opacity={Math.sin(u * Math.PI) * 0.8 * d} />;
      })}
    </Svg>
  );
};
const ShotAnswerRoom: ShotC = ({ fr, a, b }) => (
  <RoomView fr={fr} cam={roomCam(fr, a, b + 10, { x: 540, y: 960, z: 1.02 }, { x: 540, y: 920, z: 1.08 })} moon={1.3} hero={<Hero fr={fr} pose="qiyam" />} extra={<DescendLight fr={fr} at={a + 4} />} />
);

/* 19. Второе: убрать то, что отвлекает — поднос с едой; «нужда» — шкала давления. */
const Gauge: React.FC<{ x: number; y: number; v: number; o: number }> = ({ x, y, v, o }) => {
  const R = 110;
  const an = Math.PI * (1 - v);
  return (
    <g opacity={o}>
      <path d={`M ${x - R} ${y} A ${R} ${R} 0 0 1 ${x + R} ${y}`} fill="none" stroke="rgba(255,248,238,0.35)" strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${x - R} ${y} A ${R} ${R} 0 0 1 ${x + R} ${y}`} fill="none" stroke={P.red} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={`${v} 1`} />
      <line x1={x} y1={y} x2={x + Math.cos(an) * (R - 26)} y2={y - Math.sin(an) * (R - 26)} stroke={P.cream} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={10} fill={P.cream} />
    </g>
  );
};
const ShotFood: ShotC = ({ fr, a }) => {
  const away = prog(fr, T.otvlek - 6, T.otvlek + 18, easeIn);
  const tray = prog(fr, T.prorok21 + 2, T.prorok21 + 20, backOut);
  const clock = prog(fr, T.vremya - 6, T.vremya + 8, backOut) * (1 - prog(fr, T.otvlek, T.otvlek + 14));
  const side = prog(fr, T.sderzh - 8, T.sderzh + 12, easeInOut);
  const need = prog(fr, T.sderzh, T.sderzh + 30, easeInOut);
  return (
    <>
      <Canvas fr={fr} a={a} />
      <BigWord fr={fr} at={T.vtoroe} text="2" cx={540} cy={460} size={220} color={P.accent} outline echo="s" weight={600} id="step2" o={1 - prog(fr, T.prorok21 - 10, T.prorok21)} />
      {fr < T.prorok21 ? (
        <>
          <Obj k="phone" x={lerp(400, -200, away)} y={900} w={130} rot={-10 - away * 30} o={prog(fr, T.izbav - 10, T.izbav + 4)} />
          <Obj k="laptop" x={lerp(680, 1300, away)} y={920} w={280} rot={6 + away * 30} o={prog(fr, T.izbav - 6, T.izbav + 8)} />
        </>
      ) : null}
      <Obj k="tray" x={lerp(540, 330, side)} y={lerp(860, 900, side)} w={lerp(520, 380, side)} o={c01(tray * 1.5)} s={Math.max(0.01, tray)} />
      <Svg>
        {tray > 0
          ? [0, 1, 2].map((i) => {
              const t = ((fr / 60 + i / 3) % 1 + 1) % 1;
              const x0 = lerp(540, 330, side) + (i - 1) * 40 * lerp(1, 0.75, side);
              const y0 = lerp(760, 820, side) - t * 120;
              return <path key={i} d={`M ${x0} ${y0 + 40} C ${x0 - 14} ${y0 + 24}, ${x0 + 14} ${y0 + 12}, ${x0 + Math.sin(fr / 11 + i) * 8} ${y0}`} fill="none" stroke="rgba(255,248,238,0.55)" strokeWidth={4} strokeLinecap="round" opacity={Math.sin(t * Math.PI) * tray} />;
            })
          : null}
        <Gauge x={760} y={940} v={0.15 + 0.75 * need} o={side} />
        {clock > 0 ? (
          <g opacity={c01(clock * 1.5)} transform={`translate(540 700) scale(${Math.max(0.01, clock)})`}>
            <circle r={62} fill="rgba(14,24,34,0.4)" stroke={P.cream} strokeWidth={4} />
            <line x1={0} y1={0} x2={0} y2={-42} stroke={P.cream} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(fr - T.vremya) * 9})`} />
            <line x1={0} y1={0} x2={30} y2={0} stroke={P.accent} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(fr - T.vremya) * 0.8})`} />
            <circle r={6} fill={P.cream} />
          </g>
        ) : null}
        <Shock fr={fr} at={T.net21} x={lerp(540, 330, side)} y={860} r={300} color="#ffe6d2" />
      </Svg>
      <Small x={330} y={1090} w={300} o={side} size={22} weight={600} ls={0.22} id="food label">
        ЕДА
      </Small>
      <Small x={760} y={1000} w={300} o={side} size={22} weight={600} ls={0.22} color={P.red} id="need label">
        НУЖДА
      </Small>
    </>
  );
};

/* 20. Третье: взгляд на место земного поклона; мысль проплывает мимо — взгляд не идёт за ней. */
const ShotGaze: ShotC = ({ fr, a }) => {
  const rug = prog(fr, T.mesto22 - 10, T.mesto22 + 12, easeOut);
  const spot = { x: 540, y: 660 };
  const ring = prog(fr, T.mesto22 + 6, T.mesto22 + 24, backOut);
  const pass = prog(fr, T.prishla - 4, T.idite + 30, (x) => x);
  const tx = lerp(-160, 1240, pass);
  const ty = 1010 + Math.sin(pass * 9) * 24;
  const tug = prog(fr, T.sporte - 4, T.sporte + 8) * (1 - prog(fr, T.idite, T.idite + 10));
  return (
    <>
      <Canvas fr={fr} a={a} tone="teal" />
      <BigWord fr={fr} at={T.trete} text="3" cx={540} cy={420} size={170} color={P.accent} outline echo="s" weight={600} id="step3" o={1 - prog(fr, T.mesto22 + 10, T.mesto22 + 24)} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - rug) * 160}px) scale(${lerp(0.9, 1, rug)})`, transformOrigin: "540px 900px", opacity: rug }}>
        <Obj k="rug" x={540} y={900} w={360} />
      </div>
      <Svg>
        <circle cx={spot.x} cy={spot.y} r={62 * ring + 6 * Math.sin(fr / 8)} fill="rgba(196,240,226,0.14)" stroke={P.mint} strokeWidth={4} opacity={c01(ring)} />
        <circle cx={spot.x} cy={spot.y} r={8} fill={P.mint} opacity={c01(ring)} />
        {tug > 0 ? <line x1={spot.x} y1={spot.y} x2={lerp(spot.x, tx, 0.5)} y2={lerp(spot.y, ty, 0.5)} stroke="rgba(255,248,238,0.6)" strokeWidth={3} strokeDasharray="4 10" opacity={tug} /> : null}
      </Svg>
      <Obj k="phone" x={tx} y={ty} w={110} rot={Math.sin(fr / 12) * 10} o={pass > 0 && pass < 1 ? 0.9 : 0} blur={2} />
    </>
  );
};

/* 21. Усман ибн Абу аль-Ас: шайтан путает чтение — строки «Фатихи» сбиваются. */
const ShotUthman: ShotC = ({ fr, a }) => {
  const mess = prog(fr, T.putaet - 6, T.putaet + 14);
  return (
    <>
      <Canvas fr={fr} a={a} noise={0.25 + 0.75 * mess} />
      <Small x={540} y={470} w={800} o={prog(fr, T.usman - 4, T.usman + 10)} size={30} weight={600} ls={0.12} color={P.accent} id="uthman name">
        УСМАН ИБН АБУ АЛЬ-АС
      </Small>
      <Small x={540} y={515} w={600} o={prog(fr, T.usman + 4, T.usman + 18)} size={24} italic weight={500} ls={0.02} id="uthman sub">
        сподвижник
      </Small>
      <ArabicLines fr={fr} lines={FATIHA} from={a + 10} to={a + 40} top={640} size={60} id="uthman fatiha" jit={mess} />
      <Wisp fr={fr} x={lerp(1250, 820, prog(fr, T.pozhal - 4, T.putaet + 10, easeInOut))} y={1000} s={1} o={prog(fr, T.pozhal - 4, T.pozhal + 10)} light />
    </>
  );
};

/* 22. Комната: просить у Аллаха защиты — кольцо света вокруг героя отталкивает дымку. */
const ShotProtect: ShotC = ({ fr, a, b }) => {
  const ring = prog(fr, T.zashity - 6, T.zashity + 24, easeOut);
  const gone = prog(fr, T.izbavil - 2, T.izbavil + 20, easeIn);
  const wisps = [0, 1];
  return (
    <>
      <RoomView
        fr={fr}
        cam={roomCam(fr, a, b + 10, { x: 540, y: 940, z: 1.06 }, { x: 540, y: 920, z: 1.12 })}
        hero={<Hero fr={fr} pose="qiyam" />}
        extra={
          <>
            <Svg>
              <ellipse cx={540} cy={1000} rx={60 + 300 * ring} ry={80 + 360 * ring} fill="rgba(196,240,226,0.08)" stroke={P.mint} strokeWidth={4} opacity={c01(ring * 2) * (0.7 + 0.3 * Math.sin(fr / 7))} />
              <Shock fr={fr} at={T.izbavil} x={540} y={1000} r={420} color="#e2fff5" />
            </Svg>
            {wisps.map((_, i) => {
              const near = prog(fr, a + 4, T.zashity - 4, easeInOut) * (1 - ring);
              const ang = (fr - a) / 22 + i * Math.PI;
              const rad = lerp(380, 190, near) + ring * 260 + gone * 400;
              return <Wisp key={i} fr={fr + i * 40} x={540 + Math.cos(ang) * rad} y={940 + Math.sin(ang) * rad * 0.45} s={0.85} o={prog(fr, a + 4, a + 16) * (1 - gone)} />;
            })}
          </>
        }
      />
      {fr >= T.zashity - 10 ? <ArabicLines fr={fr} lines={AUDHU} from={T.zashity - 4} to={T.zashity + 16} top={420} size={50} id="audhu" o={prog(fr, T.zashity - 10, T.zashity + 4)} /> : null}
    </>
  );
};

/* 23. Сура «Люди», 4: «аль-ханнас» — отступающий при поминании Аллаха. Медальон успокаивается. */
const ShotHannas: ShotC = ({ fr, a }) => {
  const back = prog(fr, T.otstup - 4, T.allah26 + 10, easeInOut);
  const calm = prog(fr, T.allah26 - 4, T.allah26 + 30, easeInOut);
  return (
    <>
      <Canvas fr={fr} a={a} noise={0.7 * (1 - calm)} />
      <Small x={540} y={400} w={800} o={prog(fr, a + 4, a + 18)} size={22} ls={0.26} weight={600} id="nas label">
        СУРА 114 · «ЛЮДИ» · АЯТ 4
      </Small>
      <ArabicLines fr={fr} lines={NAS4} from={a + 10} to={T.lyudi + 20} top={500} size={70} hi={{ الْخَنَّاسِ: T.hannas }} id="nas4" />
      <Svg>
        <Shock fr={fr} at={T.allah26} x={540} y={600} r={380} color="#fff3e6" />
        <Shock fr={fr} at={T.allah26 + 10} x={540} y={600} r={300} color="#fff3e6" />
      </Svg>
      <Wisp fr={fr} x={lerp(540, 1150, back)} y={lerp(980, 1250, back)} s={lerp(1.2, 0.5, back)} vx={back * 10} o={prog(fr, a + 6, a + 20) * (1 - c01((back - 0.75) * 4))} light />
    </>
  );
};

/* 24. Хушу растёт как росток: сегодня аят — лист, завтра сура — ещё листья. */
const LEAVES = [
  { h: 0.35, sd: -1, at: "ayat" as const },
  { h: 0.55, sd: 1, at: "sura" as const },
  { h: 0.72, sd: -1, at: "sura" as const },
  { h: 0.88, sd: 1, at: "sura" as const },
];
const ShotSprout: ShotC = ({ fr, a }) => {
  const base = 1200;
  const grow = 0.25 + 0.4 * prog(fr, T.ayat - 10, T.ayat + 14, easeInOut) + 0.35 * prog(fr, T.sura - 12, T.sura + 20, easeInOut);
  const H = 560 * grow * prog(fr, a + 6, a + 30, easeOut);
  const sx = (t: number) => 540 + Math.sin(t * 3) * 18;
  return (
    <>
      <Canvas fr={fr} a={a} tone="teal" />
      <BigWord fr={fr} at={T.hushu} text="ХУШУ" cx={540} cy={390} size={130} color={P.cream} outline echo="s" weight={600} ls={0.08} />
      <Svg>
        <path d={`M 360 ${base} Q 540 ${base - 50} 720 ${base} Z`} fill="rgba(14,24,30,0.7)" stroke={P.cream} strokeWidth={2.5} />
        <path d={Array.from({ length: 21 }, (_, i) => `${i ? "L" : "M"} ${sx(i / 20)} ${base - 20 - (H * i) / 20}`).join(" ")} fill="none" stroke={P.mint} strokeWidth={9} strokeLinecap="round" />
        {LEAVES.map((l, i) => {
          const at = l.at === "ayat" ? T.ayat : T.sura + (i - 1) * 6;
          const p = prog(fr, at - 4, at + 14, backOut);
          if (p <= 0 || l.h * 560 * grow > H + 30) return null;
          const y = base - 20 - l.h * 560 * grow;
          const x = sx(l.h);
          const L = 120 * p;
          return (
            <path
              key={i}
              d={`M ${x} ${y} Q ${x + l.sd * L * 0.5} ${y - L * 0.55} ${x + l.sd * L} ${y - L * 0.2} Q ${x + l.sd * L * 0.5} ${y + L * 0.15} ${x} ${y} Z`}
              fill="rgba(196,240,226,0.35)"
              stroke={P.mint}
              strokeWidth={3}
            />
          );
        })}
      </Svg>
      <Svg>
        {Array.from({ length: 7 }, (_, i) => {
          const at = [T.den, T.segodnya + 6, T.ayat + 6, T.zavtra + 4, T.sura - 4, T.sura + 6, T.sura + 14][i];
          const p = prog(fr, at - 4, at + 8, backOut);
          return <circle key={i} cx={360 + i * 60} cy={1270} r={13} fill={p > 0.5 ? P.mint : "none"} stroke={P.cream} strokeWidth={2.5} opacity={prog(fr, T.den - 30, T.den - 14)} transform={`translate(${360 + i * 60} 1270) scale(${0.8 + 0.2 * Math.max(0.01, p)}) translate(${-(360 + i * 60)} -1270)`} />;
        })}
      </Svg>
      <Small x={540} y={1300} w={300} o={prog(fr, T.den - 30, T.den - 14)} size={20} weight={600} ls={0.3} id="sprout days">
        ДНИ
      </Small>
      <Small x={360} y={940} w={240} o={prog(fr, T.ayat, T.ayat + 12)} size={24} weight={600} ls={0.22} color={P.mint} id="sprout ayat">
        АЯТ
      </Small>
      <Small x={740} y={780} w={240} o={prog(fr, T.sura, T.sura + 12)} size={24} weight={600} ls={0.22} color={P.mint} id="sprout sura">
        СУРА
      </Small>
    </>
  );
};

/* 25. Комната: земной поклон — «не бросайте». */
const ShotSujud: ShotC = ({ fr, a, b }) => (
  <>
    <RoomSideView fr={fr} cam={roomCam(fr, a, b + 10, { x: 520, y: 1000, z: 1.04 }, { x: 540, y: 990, z: 1.1 })} glow={1.1} hero={
        <div style={{ position: "absolute", inset: 0, transformOrigin: "370px 1330px", transform: "translateY(15px) scale(0.95)" }}>
          <Hero fr={fr} pose="sujud" x={370} />
        </div>
      } />
    <BigWord fr={fr} at={T.brosayte - 4} text="НЕ БРОСАЙТЕ" cx={540} cy={420} size={76} color={P.cream} outline echo="s" weight={600} ls={0.05} id="ne brosayte" o={1 - prog(fr, T.ved + 30, T.ved + 44)} />
    <Small x={540} y={300} w={700} o={prog(fr, T.ved + 30, T.ved + 44)} size={26} weight={600} ls={0.26} color={P.accent} id="cel label">
      ЦЕЛЬ ШАЙТАНА
    </Small>
    {[
      { t: "ИСПОРТИТЬ ОДИН НАМАЗ", at: T.isportit - 4, y: 350, strike: T.brosili - 2, c: P.cream },
      { t: "ЧТОБЫ ВЫ БРОСИЛИ СОВСЕМ", at: T.brosili - 2, y: 455, strike: 0, c: P.accent },
    ].map((c) => {
      const p = prog(fr, c.at, c.at + 14, backOut);
      if (p <= 0) return null;
      const st = c.strike ? prog(fr, c.strike, c.strike + 12, easeInOut) : 0;
      return (
        <div key={c.t} data-safe={`cel ${c.t}`} style={{ position: "absolute", left: 540 - 330, top: c.y, width: 660, height: 84, borderRadius: 42, border: `2px solid ${c.c}`, background: "rgba(14,24,34,0.45)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: WIDE, fontWeight: 650, fontSize: 26, letterSpacing: "0.1em", color: c.c, opacity: c01(p * 1.5) * (1 - 0.5 * st), transform: `scale(${0.9 + 0.1 * p})` }}>
          {c.t}
          <div style={{ position: "absolute", left: 40, top: 41, height: 3, width: 580 * st, background: c.c }} />
        </div>
      );
    })}
  </>
);

/* 26. «Если вы не сдадитесь, проиграет он»: медальон ровный, дымка рассыпается. */
const ShotWin: ShotC = ({ fr, a }) => {
  const k = prog(fr, T.proigraet - 2, T.proigraet + 24, easeInOut);
  return (
    <>
      <Canvas fr={fr} a={a} tone="teal" />
      <Wisp fr={fr} x={540} y={900} s={1.1 * (1 - 0.7 * k)} o={prog(fr, a + 4, a + 14) * (1 - k)} light />
      <Svg>
        <Burst fr={fr} at={T.proigraet} x={540} y={900} color="#fff3e2" n={26} r={260} />
        <Shock fr={fr} at={T.proigraet} x={540} y={900} r={420} color="#e2fff5" />
      </Svg>
      <BigWord fr={fr} at={T.proigraet} text="ПРОИГРАЕТ ОН" cx={540} cy={560} size={80} color={P.mint} outline echo="s" weight={600} ls={0.05} />
    </>
  );
};

/* 27. Рассвет: герой у окна; кнопка «Отправить». */
const ShotCta: ShotC = ({ fr, a, b }) => {
  const press = vis(fr, T.video + 6, T.video + 18, 3, 6);
  const pIn = prog(fr, T.otpravte, T.otpravte + 16, easeOut);
  const fly = prog(fr, T.video + 10, T.video + 40, easeIn);
  const dawn = prog(fr, a, a + 70, easeInOut);
  return (
    <>
      <RoomView fr={fr} cam={roomCam(fr, a, b, { x: 540, y: 950, z: 1.0 }, { x: 530, y: 940, z: 1.05 })} dawn={dawn} glow={1 - 0.6 * dawn} birdsAt={a + 20} hero={<Hero fr={fr} pose="okno" x={360} />} />
      <Small x={650} y={420} w={500} o={prog(fr, T.otpravte + 6, T.otpravte + 20)} size={26} weight={500} ls={0.14} id="cta handle">
        @your_handle
      </Small>
      <div
        data-safe="cta button"
        style={{
          position: "absolute",
          top: 700,
          left: 650 - 190,
          width: 380,
          height: 88,
          borderRadius: 44,
          background: "linear-gradient(180deg, #fff8ee, #ffe2cc)",
          boxShadow: "0 14px 34px rgba(14,32,40,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          fontFamily: WIDE,
          fontWeight: 650,
          fontSize: 28,
          letterSpacing: "0.1em",
          color: "#21414b",
          opacity: pIn,
          transform: `translateY(${(1 - pIn) * 40}px) scale(${1 - 0.05 * press})`,
        }}
      >
        <svg width={38} height={38} viewBox="0 0 40 40" style={{ transform: `translate(${fly * 60}px, ${-fly * 40}px)`, opacity: 1 - fly }}>
          <path d="M4 19 L36 5 L28 35 L19 23 Z M19 23 L36 5" fill="none" stroke="#21414b" strokeWidth={3} strokeLinejoin="round" />
        </svg>
        ОТПРАВИТЬ
      </div>
    </>
  );
};

/* ------------------------------ монтаж ------------------------------ */
type Shot = { id: string; at: number; C: ShotC };
const SHOTS: Shot[] = [
  { id: "hook", at: 0, C: ShotHook },
  { id: "takbir", at: T.vy1 - 8, C: ShotTakbir },
  { id: "salam", at: T.salam - 14, C: ShotSalam },
  { id: "think", at: T.vnutri - 10, C: ShotThink },
  { id: "alone", at: T.dlya - 8, C: ShotAlone },
  { id: "azan", at: T.prorok5 - 8, C: ShotAzan },
  { id: "whisper", at: T.a6 - 6, C: ShotWhisper },
  { id: "rakat", at: T.dohodit - 10, C: ShotRakat },
  { id: "pouch", at: T.rasskaz - 8, C: ShotPouch },
  { id: "nightroom", at: T.imam9 - 8, C: ShotNightRoom },
  { id: "quote", at: T.a11 - 6, C: ShotQuote },
  { id: "thief", at: T.podum - 6, C: ShotThief },
  { id: "treasure", at: T.esli13 - 8, C: ShotTreasureRoom },
  { id: "forgive", at: T.radost - 10, C: ShotForgive },
  { id: "valid", at: T.za15 - 6, C: ShotValid },
  { id: "koranroom", at: T.tak16 - 6, C: ShotKoranRoom },
  { id: "qudsi", at: T.hadise - 12, C: ShotQudsi },
  { id: "answer", at: T.tolko - 6, C: ShotAnswerRoom },
  { id: "food", at: T.vtoroe - 8, C: ShotFood },
  { id: "gaze", at: T.trete - 6, C: ShotGaze },
  { id: "uthman", at: T.spodv - 8, C: ShotUthman },
  { id: "protect", at: T.prorok25 - 6, C: ShotProtect },
  { id: "hannas", at: T.nedarom - 6, C: ShotHannas },
  { id: "sprout", at: T.hushu - 10, C: ShotSprout },
  { id: "sujud", at: T.glavnoe - 8, C: ShotSujud },
  { id: "win", at: T.esli31 - 10, C: ShotWin },
  { id: "cta", at: T.esli32 - 10, C: ShotCta },
];
const TR = 20;
/** Для звука: начало каждой смены и её длительность. */
export const SC = SHOTS.map((s) => ({ at: s.at, dur: TR }));
/** Позы героя (для проверки, какие PNG нужны). */
export const POSES_USED: Pose[] = ["qiyam", "salamBack", "dumaet", "koran", "sujud", "okno"];

const shotIndex = (fr: number) => {
  let k = 0;
  for (let j = 0; j < SHOTS.length; j++) if (SHOTS[j].at <= fr) k = j;
  return k;
};
const endOf = (k: number) => (SHOTS[k + 1]?.at ?? TOTAL) + TR;

const Layer: React.FC<{ o: number; st?: React.CSSProperties; children: React.ReactNode }> = ({ o, st, children }) =>
  o > 0.001 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, overflow: "hidden", ...st }}>{children}</div> : null;

/** Смена шотов: медальон налетает из центра, его кольцо — край круглой шторки. */
const Shots: React.FC<{ fr: number }> = ({ fr }) => {
  const k = shotIndex(fr);
  const B = SHOTS[k];
  const bEnd = endOf(k);
  if (k === 0 || fr >= B.at + TR)
    return (
      <Layer o={1}>
        <B.C fr={fr} a={B.at} b={bEnd} />
      </Layer>
    );
  const A = SHOTS[k - 1];
  const t = c01((fr - B.at) / TR);
  const e = easeInOut(t);
  const R = lerp(0, 1200, e);
  return (
    <>
      <Layer o={1} st={{ transform: `scale(${lerp(1, 1.05, e)})` }}>
        <A.C fr={fr} a={A.at} b={endOf(k - 1)} />
      </Layer>
      <Layer o={1} st={{ clipPath: `circle(${R.toFixed(1)}px at 540px 900px)`, transform: `scale(${lerp(1.08, 1, e)})` }}>
        <B.C fr={fr} a={B.at} b={bEnd} />
      </Layer>
      <OrnaWipe fr={fr} t={t} R={R} />
      <AbsoluteFill style={{ background: "#fff4e6", opacity: 0.06 * Math.sin(Math.PI * t), pointerEvents: "none" }} />
    </>
  );
};

/* ------------------------------ встряски ------------------------------ */
const SHAKES: [number, number][] = [
  [T.vdrug, 7],
  [T.zabyv, 4],
  [T.putaet, 4],
  [T.proigraet, 5],
];
const shakeAt = (fr: number) => {
  let sx = 0;
  let sy = 0;
  for (const [at, amp] of SHAKES) {
    const t = fr - at;
    if (t < 0 || t > 30) continue;
    const e = amp * Math.exp(-t / 5);
    sx += e * Math.sin(t * 2.7);
    sy += e * Math.cos(t * 3.3);
  }
  return { x: sx, y: sy };
};

const Labels: React.FC<{ fr: number }> = ({ fr }) => (
  <>
    <Tag fr={fr} at={T.prorok5 - 2} until={T.rasskaz - 10} text="ХАДИС" sub="аль-Бухари 608 · Муслим 389" />
    <Tag fr={fr} at={T.rasskaz - 2} until={T.podum - 8} text="РАССКАЗ ОБ АБУ ХАНИФЕ" />
    <Tag fr={fr} at={T.prorok14 - 2} until={T.tak16 - 8} text="ХАДИС" sub="аль-Бухари 5269 · Муслим 127" />
    <Tag fr={fr} at={T.hadise - 4} until={T.vtoroe - 8} text="ХАДИС КУДСИ" sub="Муслим 395" />
    <Tag fr={fr} at={T.prorok21 - 2} until={T.trete - 8} text="ХАДИС" sub="Муслим 560" />
    <Tag fr={fr} at={T.spodv - 2} until={T.nedarom - 8} text="ХАДИС" sub="Муслим 2203" />
  </>
);

export const AllScenes: React.FC<{ fr: number }> = ({ fr }) => {
  const sh = shakeAt(fr);
  return (
    <>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(1.01)` }}>
        <Shots fr={fr} />
      </AbsoluteFill>
      <Labels fr={fr} />
      <Captions fr={fr} />
      <AbsoluteFill style={{ background: "#13222a", opacity: interpolate(fr, [TOTAL - 14, TOTAL], [0, 1], clamp) }} />
    </>
  );
};
