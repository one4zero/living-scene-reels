import React from "react";
import { interpolate, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { BRAND } from "./brand";
import { SC, T } from "./Scenes";
import { TOTAL } from "./timing";
import { clamp } from "./ui";

/**
 * Звук: голос, тихий фон (нашид без инструментов / эмбиент / музыка — по выбору), эффекты на кадрах событий.
 * Файлы эффектов синтезирует scripts/gen_sfx.py (whoosh, riser, thud, tick, pop, lock, boom, roll, crack, leaf, sparkle, shimmer…).
 * Эффекты почти неслышные: громкость 0.1–0.3 × SFX_GAIN.
 */
type Cue = { at: number; file: string; vol: number; dur?: number; fade?: number };

const CUES: Cue[] = [
  { at: T.predmety - 2, file: "pop", vol: 0.2, dur: 14 },
  { at: T.predmety + 6, file: "pop", vol: 0.18, dur: 14 },
  { at: T.kazhdye - 4, file: "riser", vol: 0.16, dur: 40, fade: 16 },
  { at: T.sobytie - 2, file: "thud", vol: 0.26, dur: 40 },
  { at: T.video + 4, file: "tick", vol: 0.2, dur: 12 },
];

const SFX_GAIN = 0.62;
const fadeVol = (base: number) => (f: number) => base * interpolate(f, [0, 30, TOTAL - 50, TOTAL], [0, 1, 1, 0], clamp);

export const Sfx: React.FC = () => (
  <>
    {BRAND.audio.voice ? <Audio name="Голос" src={staticFile(BRAND.audio.voice)} /> : null}
    {BRAND.audio.music ? <Audio name="Фон" src={staticFile(BRAND.audio.music)} loop volume={fadeVol(BRAND.audio.musicVol)} /> : null}
    {BRAND.audio.ambience ? <Audio name="Воздух" src={staticFile(BRAND.audio.ambience)} loop volume={fadeVol(0.045)} /> : null}
    {SC.slice(1).map((k, i) => (
      <Sequence key={`m${i}`} from={Math.max(0, k.at - 3)} durationInFrames={36} layout="none">
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.16 * SFX_GAIN} />
      </Sequence>
    ))}
    {CUES.map((c, i) => (
      <Sequence key={i} from={Math.max(0, c.at)} durationInFrames={c.dur ?? 150} name={`sfx ${c.file}`} layout="none">
        <Audio
          src={staticFile(`sfx/${c.file}.wav`)}
          volume={c.fade ? (f) => c.vol * SFX_GAIN * interpolate(f, [0, 4, (c.dur ?? 150) - c.fade!, c.dur ?? 150], [0, 1, 1, 0], clamp) : c.vol * SFX_GAIN}
        />
      </Sequence>
    ))}
  </>
);
