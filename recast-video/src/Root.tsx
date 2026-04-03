import React from "react";
import { Composition } from "remotion";
import { RecastScriptVideo, VideoScript } from "./RecastScriptVideo";

const SAMPLE_SCRIPT: VideoScript = {
  title: "The Saurabh Shah Story",
  scenes: [
    {
      sceneNumber: 1,
      duration: 5,
      voiceoverText:
        "Meet Saurabh. He's spent years making sure enterprise systems don't fall over — and somehow, they mostly haven't.",
      onScreenText:
        "[HIGHLIGHT]SAURABH SHAH[/HIGHLIGHT]\n[POP]Solutions Architect[/POP]\n[FADE]The person companies call when things break[/FADE]",
      visualCues: "name explodes onto screen with spring bounce, title slides up",
      soundEffectCues: "whoosh",
    },
    {
      sceneNumber: 2,
      duration: 6,
      voiceoverText:
        "The journey started at the deep end — complex systems, tight deadlines, and the occasional all-nighter. Three companies later, he's basically fluent in chaos.",
      onScreenText:
        "[POP]THE JOURNEY[/POP]\n[HIGHLIGHT]3 Companies[/HIGHLIGHT]\n[FADE]Lots of coffee. Zero system crashes.[/FADE]",
      visualCues: "timeline slides in from left, company cards appear with stagger",
      soundEffectCues: "subtle",
    },
    {
      sceneNumber: 3,
      duration: 5,
      voiceoverText:
        "So what makes him dangerous? System design, cloud architecture, and an almost supernatural ability to talk to both engineers and executives.",
      onScreenText:
        "[POP]SUPERPOWERS[/POP]\n[HIGHLIGHT]System Design · Cloud · Leadership[/HIGHLIGHT]\n[FADE]Speaks fluent Human AND Engineer[/FADE]",
      visualCues: "cards bounce in with spring stagger from bottom",
      soundEffectCues: "pop",
    },
    {
      sceneNumber: 4,
      duration: 4,
      voiceoverText:
        "Okay, real talk. Pure implementation roles? AI is coming for those. But here's the thing — Saurabh designs the systems AI runs on.",
      onScreenText:
        "[HIGHLIGHT]HONEST TRUTH[/HIGHLIGHT]\n[FADE]AI is coming... for the roles BELOW him[/FADE]",
      visualCues: "slow dramatic fade in, slight tension",
      soundEffectCues: "subtle",
    },
    {
      sceneNumber: 5,
      duration: 7,
      voiceoverText:
        "And the next move? This is the part you've been waiting for. The market is screaming for one thing right now — and Saurabh has built his entire career pointing straight at it.",
      onScreenText:
        "[FADE]The market is ready...[/FADE]\n[FADE]The skills are there...[/FADE]\n[POP]Principal Architect[/POP]\n[HIGHLIGHT]or VP of Engineering[/HIGHLIGHT]",
      visualCues: "dramatic slow build, text reveals one by one, big reveal on role title",
      soundEffectCues: "dramatic-reveal",
    },
    {
      sceneNumber: 6,
      duration: 3,
      voiceoverText: "This is Saurabh's ReCast. What's yours?",
      onScreenText: "[POP]ReCast[/POP]",
      visualCues: "purple gradient outro, logo scales in",
      soundEffectCues: "none",
    },
  ],
};

export const Root: React.FC = () => (
  <>
    {/* Full 30s script-driven video — shown in studio with sample data */}
    <Composition
      id="RecastFull"
      component={RecastScriptVideo}
      durationInFrames={SAMPLE_SCRIPT.scenes.reduce((acc, s) => acc + s.duration * 30, 0)}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ script: SAMPLE_SCRIPT, isPaid: true }}
    />

    {/* Free 10s version */}
    <Composition
      id="RecastFree"
      component={RecastScriptVideo}
      durationInFrames={10 * 30}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ script: SAMPLE_SCRIPT, isPaid: false }}
    />
  </>
);
