import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AllScenes } from "./Scenes";
import { Sfx } from "./Sfx";
import { Grain, P, SafeProbe, Watermark } from "./ui";

const Visuals: React.FC = () => {
  const fr = useCurrentFrame();
  return <AllScenes fr={fr} />;
};

/** probe=true — режим проверки безопасной зоны (без звука), см. scripts/probe.mjs. */
export const Reel: React.FC<{ probe?: boolean }> = ({ probe }) => (
  <AbsoluteFill data-reel-root style={{ backgroundColor: P.ink }}>
    <Visuals />
    <Watermark />
    <Grain />
    {probe ? <SafeProbe /> : <Sfx />}
  </AbsoluteFill>
);
