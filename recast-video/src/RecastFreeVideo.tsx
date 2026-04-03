import React from "react";
import { AbsoluteFill, Audio, Sequence } from "remotion";
import { VideoProps } from "./types";
import { IntroScene } from "./scenes/IntroScene";
import { CareerScene } from "./scenes/CareerScene";
import { PaywallOverlay } from "./components/PaywallOverlay";
import { RecastWatermark } from "./components/RecastWatermark";

// Free version: 10s at 30fps = 300 frames
//   Intro:   0   – 149  (5s)
//   Career:  150 – 239  (3s, partial)
//   Paywall: 240 – 299  (2s)

export const RecastFreeVideo: React.FC<VideoProps> = ({ assessment, audioUrl }) => {
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {audioUrl && <Audio src={audioUrl} endAt={240} />}

      <Sequence from={0} durationInFrames={150}>
        <IntroScene
          name={assessment.name}
          currentTitle={assessment.currentTitle}
          location={assessment.location}
        />
      </Sequence>

      <Sequence from={150} durationInFrames={150}>
        <CareerScene companies={assessment.companies} />
      </Sequence>

      {/* Paywall overlay fades in at frame 240 */}
      <Sequence from={240} durationInFrames={60}>
        <PaywallOverlay />
      </Sequence>

      <RecastWatermark />
    </AbsoluteFill>
  );
};
