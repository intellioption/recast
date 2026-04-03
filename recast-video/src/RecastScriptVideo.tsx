import React from "react";
import { AbsoluteFill, Audio, Sequence } from "remotion";
import { ScriptScene } from "./scenes/ScriptScene";
import { RecastWatermark } from "./components/RecastWatermark";
import { PaywallOverlay } from "./components/PaywallOverlay";

export interface VideoScript {
  title: string;
  scenes: Array<{
    sceneNumber: number;
    duration: number; // seconds
    voiceoverText: string;
    onScreenText: string;
    visualCues: string;
    soundEffectCues: string;
  }>;
}

export interface ScriptVideoProps {
  script: VideoScript;
  audioUrl?: string;
  avatarVideoUrl?: string;
  isPaid?: boolean;
}

/**
 * Full 30-second script-driven video.
 * Each scene's duration comes directly from the Claude-generated script.
 */
export const RecastScriptVideo: React.FC<ScriptVideoProps> = ({
  script,
  audioUrl,
  avatarVideoUrl,
  isPaid = true,
}) => {
  const fps = 30;
  const scenes = script?.scenes ?? [];

  // Build cumulative start frames
  let cursor = 0;
  const positioned = scenes.map((scene) => {
    const start = cursor;
    const frames = scene.duration * fps;
    cursor += frames;
    return { scene, start, frames };
  });

  // Total frames for the paid version
  const totalFrames = cursor;

  // Free version: show first 10 seconds then paywall
  const freeFrames = 10 * fps;
  const paywallStart = freeFrames - fps; // blur starts 1s before cutoff

  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {audioUrl && <Audio src={audioUrl} />}

      {positioned.map(({ scene, start, frames }, i) => {
        // For free version: skip scenes beyond 10s entirely
        if (!isPaid && start >= freeFrames) return null;

        // For free version: clip last visible scene's duration
        const clippedFrames = !isPaid
          ? Math.min(frames, freeFrames - start)
          : frames;

        return (
          <Sequence key={i} from={start} durationInFrames={clippedFrames}>
            <ScriptScene
              scene={scene}
              isLast={i === scenes.length - 1}
              avatarVideoUrl={i === 0 ? avatarVideoUrl : undefined}
            />
          </Sequence>
        );
      })}

      {/* Paywall overlay for free version */}
      {!isPaid && (
        <Sequence from={paywallStart} durationInFrames={fps * 2}>
          <PaywallOverlay />
        </Sequence>
      )}

      {/* ReCast watermark on all scenes except the outro (which has its own branding) */}
      <Sequence from={0} durationInFrames={isPaid ? totalFrames - scenes[scenes.length - 1]?.duration * fps : freeFrames}>
        <RecastWatermark />
      </Sequence>
    </AbsoluteFill>
  );
};
