import React from "react";
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  Video,
  OffthreadVideo,
} from "remotion";
import {
  parseOnScreenText,
  detectVisualStyle,
  TextSegment,
  VisualStyle,
} from "../lib/scriptParser";
import { SPRING, SPRING_SLOW } from "../types";
import { ParticleBackground } from "../components/ParticleBackground";
import { AnimatedBar, StatCard, GlowLine } from "../components/AnimatedChart";

// ─── Brand colors (dark theme) ───────────────────────────────────────
const C = {
  bg: "#0D0B1E",
  bgMid: "#13102B",
  purple: "#A78BFA",
  cyan: "#06B6D4",
  yellow: "#F59E0B",
  pink: "#F472B6",
  white: "#FFFFFF",
  dim: "rgba(255,255,255,0.55)",
  card: "rgba(255,255,255,0.05)",
  border: "rgba(255,255,255,0.1)",
};

interface SceneData {
  sceneNumber: number;
  duration: number;
  voiceoverText: string;
  onScreenText: string;
  visualCues: string;
  soundEffectCues: string;
}

// ─── Scene progress pill ─────────────────────────────────────────────
const ProgressPill: React.FC<{ current: number; total: number }> = ({ current, total }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: SPRING, delay: 5 });
  const opacity = interpolate(s, [0, 1], [0, 0.7]);
  if (current === total) return null;

  return (
    <div style={{ position: "absolute", top: 36, left: 52, opacity, display: "flex", gap: 8, zIndex: 20 }}>
      {Array.from({ length: total - 1 }).map((_, i) => (
        <div
          key={i}
          style={{
            height: 3,
            width: i + 1 === current ? 32 : 14,
            borderRadius: 2,
            background: i + 1 === current ? C.purple : "rgba(255,255,255,0.2)",
            boxShadow: i + 1 === current ? `0 0 8px ${C.purple}88` : "none",
            transition: "width 0.3s",
          }}
        />
      ))}
    </div>
  );
};

// ─── Animated text segment ───────────────────────────────────────────
const SegmentText: React.FC<{ segment: TextSegment; delay: number; style: VisualStyle }> = ({
  segment, delay, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cfg =
    segment.type === "pop" || style === "bounce" || style === "explode"
      ? { mass: 0.35, damping: 16, stiffness: 350 }
      : SPRING_SLOW;

  const s = spring({ frame, fps, config: cfg, delay });

  const getTransform = () => {
    switch (segment.type) {
      case "highlight":
        return `translateY(${interpolate(s, [0, 1], [30, 0])}px)`;
      case "pop": {
        const ps = interpolate(s, [0, 0.55, 1], [0, 1.15, 1]);
        return `scale(${ps})`;
      }
      case "fade":
        return `translateY(${interpolate(s, [0, 1], [12, 0])}px)`;
      default:
        return style === "slide-left"
          ? `translateX(${interpolate(s, [0, 1], [-80, 0])}px)`
          : `translateY(${interpolate(s, [0, 1], [20, 0])}px)`;
    }
  };

  const opacity = interpolate(s, [0, 1], [0, 1]);

  const styleMap: Record<TextSegment["type"], React.CSSProperties> = {
    highlight: {
      fontFamily: "sans-serif",
      fontWeight: 900,
      fontSize: 96,
      color: C.white,
      letterSpacing: -4,
      textTransform: "uppercase",
      textShadow: `0 0 60px ${C.purple}55`,
    },
    pop: {
      fontFamily: "sans-serif",
      fontWeight: 900,
      fontSize: 72,
      background: `linear-gradient(135deg, ${C.purple}, ${C.cyan})`,
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      letterSpacing: -2.5,
      filter: `drop-shadow(0 0 24px ${C.purple}66)`,
    },
    fade: {
      fontFamily: "sans-serif",
      fontWeight: 400,
      fontSize: 26,
      color: C.dim,
      letterSpacing: 0.5,
      fontStyle: "italic",
    },
    normal: {
      fontFamily: "sans-serif",
      fontWeight: 700,
      fontSize: 44,
      color: C.white,
      letterSpacing: -0.8,
    },
  };

  return (
    <span
      style={{
        display: "inline-block",
        transform: getTransform(),
        opacity,
        ...styleMap[segment.type],
      }}
    >
      {segment.text}
    </span>
  );
};

// ─── Scene-specific decorative elements ─────────────────────────────
const SceneDecor: React.FC<{ sceneNumber: number }> = ({ sceneNumber }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (sceneNumber === 3) {
    // Skill bars scene — show animated data bars on the right
    const skills = [
      { label: "Technical Depth", value: 88, color: C.purple },
      { label: "Leadership", value: 76, color: C.cyan },
      { label: "Innovation", value: 82, color: C.yellow },
      { label: "Communication", value: 71, color: C.pink },
    ];

    return (
      <div
        style={{
          position: "absolute",
          right: 100,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 18,
          width: 380,
        }}
      >
        <div
          style={{
            fontFamily: "sans-serif",
            fontSize: 12,
            fontWeight: 700,
            color: C.dim,
            textTransform: "uppercase",
            letterSpacing: 3,
            marginBottom: 4,
          }}
        >
          Skill Index
        </div>
        {skills.map((s, i) => (
          <AnimatedBar key={i} {...s} delay={20 + i * 18} />
        ))}
      </div>
    );
  }

  if (sceneNumber === 2) {
    // Career journey — stat cards
    return (
      <div
        style={{
          position: "absolute",
          right: 80,
          bottom: 120,
          display: "flex",
          gap: 20,
        }}
      >
        <StatCard value={8} suffix="+" label="Years" color={C.purple} delay={40} />
        <StatCard value={3} label="Companies" color={C.cyan} delay={55} />
      </div>
    );
  }

  if (sceneNumber === 4) {
    // Honest truth — two signal bars
    return (
      <div
        style={{
          position: "absolute",
          right: 100,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          width: 360,
        }}
      >
        <div style={{ fontFamily: "sans-serif", fontSize: 12, fontWeight: 700, color: C.dim, textTransform: "uppercase", letterSpacing: 3 }}>
          Market Signals
        </div>
        <AnimatedBar label="Demand for Skills" value={81} color={C.purple} delay={20} />
        <AnimatedBar label="AI Disruption Risk" value={32} color={C.yellow} delay={35} />
        <AnimatedBar label="Growth Potential" value={87} color={C.cyan} delay={50} />
      </div>
    );
  }

  if (sceneNumber === 5) {
    // Dramatic spotlight ring
    const ringS = spring({ frame, fps, config: SPRING_SLOW, delay: 30 });
    const ringScale = interpolate(ringS, [0, 1], [0.4, 1]);
    const ringOpacity = interpolate(ringS, [0, 1], [0, 0.35]);

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        {[1, 2, 3].map((r) => (
          <div
            key={r}
            style={{
              position: "absolute",
              width: 300 * r,
              height: 300 * r,
              borderRadius: "50%",
              border: `1px solid ${C.purple}`,
              opacity: ringOpacity / r,
              transform: `scale(${ringScale})`,
            }}
          />
        ))}
      </div>
    );
  }

  return null;
};

// ─── Floating geometric accent shapes ───────────────────────────────
const FloatingShapes: React.FC<{ sceneNumber: number }> = ({ sceneNumber }) => {
  const frame = useCurrentFrame();

  const shapes = [
    { x: 88, y: 12, size: 120, color: C.purple, speed: 0.3, blur: 40 },
    { x: 5, y: 75, size: 80, color: C.cyan, speed: 0.2, blur: 30 },
    { x: 70, y: 80, size: 60, color: C.yellow, speed: 0.5, blur: 20 },
  ];

  return (
    <>
      {shapes.map((s, i) => {
        const yDrift = Math.sin(frame * 0.015 + i * 2) * 8;
        const xDrift = Math.cos(frame * 0.012 + i) * 5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              borderRadius: "50%",
              background: s.color,
              opacity: 0.08,
              filter: `blur(${s.blur}px)`,
              transform: `translate(${xDrift}px, ${yDrift}px)`,
            }}
          />
        );
      })}
    </>
  );
};

// ─── Outro scene ────────────────────────────────────────────────────
const OutroContent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoS = spring({ frame, fps, config: SPRING, delay: 5 });
  const logoScale = interpolate(logoS, [0, 1], [0.6, 1]);
  const logoOpacity = interpolate(logoS, [0, 1], [0, 1]);
  const taglineOpacity = interpolate(frame, [22, 42], [0, 1], { extrapolateRight: "clamp" });
  const ctaOpacity = interpolate(frame, [40, 58], [0, 1], { extrapolateRight: "clamp" });

  return (
    <>
      {/* Bright burst behind logo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 70% 60% at 50% 50%, ${C.purple}30 0%, transparent 65%)`,
        }}
      />

      <div style={{ transform: `scale(${logoScale})`, opacity: logoOpacity, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, background: C.purple, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif", fontWeight: 900, fontSize: 36, color: "#fff", boxShadow: `0 0 40px ${C.purple}88` }}>R</div>
        <span style={{ fontFamily: "sans-serif", fontWeight: 900, fontSize: 58, color: C.white, letterSpacing: -2, textShadow: `0 0 40px ${C.purple}66` }}>ReCast</span>
      </div>

      <div style={{ opacity: taglineOpacity, fontFamily: "sans-serif", fontWeight: 400, fontSize: 22, color: C.dim, letterSpacing: 0.5, marginTop: 8 }}>
        Your career, honestly told.
      </div>

      <div style={{ opacity: ctaOpacity, marginTop: 16, background: `linear-gradient(135deg, ${C.purple}44, ${C.cyan}33)`, border: `1px solid ${C.purple}66`, borderRadius: 14, padding: "14px 36px", fontFamily: "sans-serif", fontWeight: 700, fontSize: 18, color: C.white, letterSpacing: 1, boxShadow: `0 0 24px ${C.purple}44` }}>
        recast.app
      </div>
    </>
  );
};

// ─── Avatar video frame (Scene 1) ───────────────────────────────────
const AvatarFrame: React.FC<{ avatarVideoUrl: string }> = ({ avatarVideoUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { mass: 0.6, damping: 22, stiffness: 200 }, delay: 5 });
  const scale = interpolate(s, [0, 1], [0.7, 1]);
  const opacity = interpolate(s, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: "absolute",
        right: 120,
        top: "50%",
        transform: `translateY(-50%) scale(${scale})`,
        opacity,
        width: 420,
        height: 420,
        borderRadius: "50%",
        overflow: "hidden",
        border: `3px solid ${C.purple}88`,
        boxShadow: `0 0 60px ${C.purple}55, 0 0 120px ${C.purple}22`,
      }}
    >
      <OffthreadVideo
        src={avatarVideoUrl}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        muted={true} // ElevenLabs handles the audio
      />
      {/* Glow ring overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          boxShadow: `inset 0 0 40px ${C.bg}88`,
        }}
      />
    </div>
  );
};

// ─── Main ScriptScene ───────────────────────────────────────────────
export const ScriptScene: React.FC<{ scene: SceneData; isLast?: boolean; avatarVideoUrl?: string }> = ({
  scene, isLast, avatarVideoUrl,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const parsedLines = parseOnScreenText(scene.onScreenText);
  const visualStyle = detectVisualStyle(scene.visualCues);
  const isOutro = scene.sceneNumber === 6;

  // Fade out last 10 frames of every non-last scene
  const fadeOut = isLast
    ? 1
    : interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  // Scene bg gradient (each scene has unique tint)
  const bgTints: Record<number, string> = {
    1: `radial-gradient(ellipse 80% 50% at 20% 30%, ${C.purple}20 0%, transparent 60%)`,
    2: `radial-gradient(ellipse 70% 60% at 80% 70%, ${C.cyan}18 0%, transparent 60%)`,
    3: `radial-gradient(ellipse 60% 50% at 15% 50%, ${C.yellow}15 0%, transparent 60%)`,
    4: `radial-gradient(ellipse 70% 60% at 85% 30%, ${C.pink}18 0%, transparent 60%)`,
    5: `radial-gradient(ellipse 80% 70% at 50% 50%, ${C.purple}28 0%, transparent 65%)`,
    6: `radial-gradient(ellipse 90% 80% at 50% 50%, ${C.purple}40 0%, ${C.cyan}20 80%, transparent 100%)`,
  };

  let lineDelay = 8;

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {/* Base gradient tint per scene */}
      <div style={{ position: "absolute", inset: 0, background: bgTints[scene.sceneNumber] ?? bgTints[1] }} />

      {/* Subtle grid overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
        }}
      />

      {/* Floating ambient blobs */}
      <FloatingShapes sceneNumber={scene.sceneNumber} />

      {/* Particle system */}
      <ParticleBackground />

      {/* D-ID avatar video for Scene 1 */}
      {scene.sceneNumber === 1 && avatarVideoUrl && (
        <AvatarFrame avatarVideoUrl={avatarVideoUrl} />
      )}

      {/* Scene-specific data decorations */}
      <SceneDecor sceneNumber={scene.sceneNumber} />

      {/* Progress pills */}
      <ProgressPill current={scene.sceneNumber} total={6} />

      {/* Main content */}
      <div
        style={{
          opacity: fadeOut,
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: isOutro ? "center" : "flex-start",
          justifyContent: "center",
          padding: "0 100px",
          gap: 14,
          // Limit width on scenes with right-side charts or avatar
          maxWidth: [3, 4].includes(scene.sceneNumber) || (scene.sceneNumber === 1 && avatarVideoUrl) ? "55%" : "100%",
        }}
      >
        {isOutro ? (
          <OutroContent />
        ) : (
          <>
            {parsedLines.map((line, lineIdx) => (
              <div key={lineIdx} style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "baseline" }}>
                {line.segments.map((seg, segIdx) => {
                  const d = lineDelay;
                  lineDelay += 14;
                  return <SegmentText key={segIdx} segment={seg} delay={d} style={visualStyle} />;
                })}
              </div>
            ))}

            {/* Glow divider under first HIGHLIGHT */}
            {parsedLines.length > 1 && (
              <GlowLine color={C.purple} delay={lineDelay} />
            )}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};
