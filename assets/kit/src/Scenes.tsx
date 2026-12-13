import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Captions } from "./caps";
import { BigWord, Burst, Canvas, Obj, Shock, Small, Svg, TR, backOut } from "./gfx";
import { OrnaWipe } from "./ornament";
import { Cam, camLerp, Hero, RoomView } from "./room";
import { RoomSideView } from "./roomSide";
import { TOTAL, W } from "./timing";
import { c01, clamp, easeInOut, easeOut, lerp, P, prog, vis, WIDE } from "./ui";

/**
 * ДЕМО-монтаж набора: три шота на трёх абзацах script.txt.
 * Для настоящего ролика: заменить T (якоря слов), шоты и SHOTS. Полный рабочий пример —
 * assets/examples/example-Scenes.tsx (27 шотов, ~2 минуты).
 */

/** Кадры ключевых слов озвучки: W(абзац, "начало слова"). Сдвинулась озвучка — сдвинулось всё. */
export const T = {
  zhivaya: W(0, "живая"),
  predmety: W(0, "предметы"),
  slovah: W(0, "словах"),
  kazhdye: W(1, "Каждые"),
  sobytie: W(1, "событие"),
  otpravte: W(2, "Отправьте"),
  video: W(2, "видео"),
};

type ShotC = React.FC<{ fr: number; a: number; b: number }>;
/** Камера в комнате едет от ca к cb за время шота: план никогда не стоит на месте. */
const roomCam = (fr: number, a: number, b: number, ca: Cam, cb: Cam) => camLerp(ca, cb, easeInOut(c01((fr - a) / Math.max(1, b - a))));

/* 1. Комната целиком: герой у окна, на словах в окне всплывают предметы, крупное «пустое» слово. */
const ShotRoom: ShotC = ({ fr, a, b }) => {
  const pop = (at: number) => prog(fr, at, at + 16, backOut);
  return (
    <>
      <RoomView
        fr={fr}
        cam={roomCam(fr, a, b + TR, { x: 540, y: 960, z: 1.0 }, { x: 540, y: 900, z: 1.08 })}
        hero={<Hero fr={fr} pose="stand" />}
        extra={
          <>
            <Obj k="lamp" x={300} y={560} w={190} o={c01(pop(T.predmety) * 1.6)} s={Math.max(0.01, pop(T.predmety))} rot={-6 + Math.sin(fr / 22) * 3} />
            <Obj k="book" x={780} y={520} w={170} o={c01(pop(T.predmety + 8) * 1.6)} s={Math.max(0.01, pop(T.predmety + 8))} rot={8 + Math.sin(fr / 25) * 3} />
          </>
        }
      />
      <BigWord fr={fr} at={T.zhivaya} text="ЖИВАЯ СЦЕНА" cy={350} size={78} color={P.cream} outline echo="s" o={vis(fr, T.zhivaya, b + TR, 6, 12)} />
      <Svg>
        <Shock fr={fr} at={T.slovah} x={540} y={540} r={260} />
      </Svg>
    </>
  );
};

/* 2. Холст с медальоном: «2 с» влетает с увеличения, часы в центре, ударная волна на «событие». */
const ShotCanvas: ShotC = ({ fr, a }) => {
  const p = prog(fr, T.kazhdye, T.kazhdye + 18, backOut);
  return (
    <>
      <Canvas fr={fr} a={a} />
      <BigWord fr={fr} at={T.kazhdye} text="2 с" cy={470} size={220} color={P.accent} echo="v" />
      <Obj k="clock" x={540} y={830} w={300} o={c01(p * 1.5)} s={Math.max(0.01, p)} rot={Math.sin(fr / 20) * 4} />
      <Svg>
        <Shock fr={fr} at={T.sobytie} x={540} y={830} r={300} />
        <Burst fr={fr} at={T.sobytie + 2} x={540} y={830} color={P.accent} />
      </Svg>
      <Small x={540} y={1040} o={prog(fr, T.sobytie, T.sobytie + 12)} size={30} weight={600} ls={0.2} id="event label">
        НОВОЕ СОБЫТИЕ
      </Small>
    </>
  );
};

/* 3. Та же комната сбоку (честная перспектива) + кнопка «отправить». */
const ShotCta: ShotC = ({ fr, a, b }) => {
  const pIn = prog(fr, T.otpravte, T.otpravte + 16, easeOut);
  const press = vis(fr, T.video + 6, T.video + 18, 3, 6);
  return (
    <>
      <RoomSideView fr={fr} cam={roomCam(fr, a, b + 10, { x: 520, y: 1000, z: 1.04 }, { x: 540, y: 990, z: 1.1 })} glow={1.1} hero={<Hero fr={fr} pose="sitBack" x={420} />} />
      <div
        data-safe="cta button"
        style={{
          position: "absolute",
          top: 520,
          left: 540 - 190,
          width: 380,
          height: 88,
          borderRadius: 44,
          background: P.card,
          boxShadow: "0 14px 34px rgba(14,32,40,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: WIDE,
          fontWeight: 650,
          fontSize: 28,
          letterSpacing: "0.1em",
          color: P.cardText,
          opacity: pIn,
          transform: `translateY(${(1 - pIn) * 40}px) scale(${1 - 0.05 * press})`,
        }}
      >
        ОТПРАВИТЬ
      </div>
    </>
  );
};

/* ------------------------------ монтаж ------------------------------ */
type Shot = { id: string; at: number; C: ShotC };
const SHOTS: Shot[] = [
  { id: "room", at: 0, C: ShotRoom },
  { id: "canvas", at: T.kazhdye - 10, C: ShotCanvas },
  { id: "cta", at: T.otpravte - 12, C: ShotCta },
];
/** Для звука: начало каждой смены шота. */
export const SC = SHOTS.map((s) => ({ at: s.at, dur: TR }));

const shotIndex = (fr: number) => {
  let k = 0;
  for (let j = 0; j < SHOTS.length; j++) if (SHOTS[j].at <= fr) k = j;
  return k;
};
const endOf = (k: number) => (SHOTS[k + 1]?.at ?? TOTAL) + TR;

const Layer: React.FC<{ o: number; st?: React.CSSProperties; children: React.ReactNode }> = ({ o, st, children }) =>
  o > 0.001 ? <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: o, overflow: "hidden", ...st }}>{children}</div> : null;

/** Смена шотов: орнамент налетает из центра, его кольцо — край круглой шторки. */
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
    </>
  );
};

/** Встряски кадра на ударных словах: [кадр, сила]. */
const SHAKES: [number, number][] = [[T.sobytie, 5]];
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

export const AllScenes: React.FC<{ fr: number }> = ({ fr }) => {
  const sh = shakeAt(fr);
  return (
    <>
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(1.01)` }}>
        <Shots fr={fr} />
      </AbsoluteFill>
      <Captions fr={fr} />
      <AbsoluteFill style={{ background: "#13222a", opacity: interpolate(fr, [TOTAL - 14, TOTAL], [0, 1], clamp) }} />
    </>
  );
};
