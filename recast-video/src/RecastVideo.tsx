import React from "react";
import { AbsoluteFill, Audio, Sequence } from "remotion";
import { VideoProps } from "./types";
import { IntroScene } from "./scenes/IntroScene";
import { CareerScene } from "./scenes/CareerScene";
import { StrengthsScene } from "./scenes/StrengthsScene";
import { NextRoleScene } from "./scenes/NextRoleScene";
import { MarketScene } from "./scenes/MarketScene";
import { OutroScene } from "./scenes/OutroScene";
import { RecastWatermark } from "./components/RecastWatermark";

// Total: 30s at 30fps = 900 frames
// Scene timing (frames):
//   Intro:     0   – 149  (5s)
//   Career:    150 – 359  (7s)
//   Strengths: 360 – 539  (6s)
//   NextRole:  540 – 719  (6s)
//   Market:    720 – 839  (4s)
//   Outro:     840 – 899  (2s)

export const RecastVideo: React.FC<VideoProps> = ({ assessment, audioUrl }) => {
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {audioUrl && <Audio src={audioUrl} />}

      <Sequence from={0} durationInFrames={150}>
        <IntroScene
          name={assessment.name}
          currentTitle={assessment.currentTitle}
          location={assessment.location}
        />
      </Sequence>

      <Sequence from={150} durationInFrames={210}>
        <CareerScene companies={assessment.companies} />
      </Sequence>

      <Sequence from={360} durationInFrames={180}>
        <StrengthsScene strengths={assessment.strengths} />
      </Sequence>

      <Sequence from={540} durationInFrames={180}>
        <NextRoleScene
          idealNextRoles={assessment.idealNextRoles}
          recommendedActions={assessment.recommendedActions}
        />
      </Sequence>

      <Sequence from={720} durationInFrames={120}>
        <MarketScene
          marketTrend={assessment.marketTrend}
          atRiskAspects={assessment.atRiskAspects}
        />
      </Sequence>

      <Sequence from={840} durationInFrames={60}>
        <OutroScene />
      </Sequence>

      {/* ReCast watermark — always visible except Outro (it's already there) */}
      <Sequence from={0} durationInFrames={840}>
        <RecastWatermark />
      </Sequence>
    </AbsoluteFill>
  );
};
