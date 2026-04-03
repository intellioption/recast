import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, AbsoluteFill } from "remotion";
import { COLORS, SPRING, SPRING_SLOW } from "../types";

interface Props {
  name: string;
  currentTitle: string;
  location: string;
}

export const IntroScene: React.FC<Props> = ({ name, currentTitle, location }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Background circle decoration
  const circleScale = spring({ frame, fps, config: SPRING_SLOW });

  // Name animation
  const nameSpring = spring({ frame, fps, config: SPRING, delay: 8 });
  const nameY = interpolate(nameSpring, [0, 1], [40, 0]);
  const nameOpacity = interpolate(nameSpring, [0, 1], [0, 1]);

  // Underline expansion
  const lineSpring = spring({ frame, fps, config: SPRING, delay: 18 });
  const lineScaleX = interpolate(lineSpring, [0, 1], [0, 1]);

  // Title animation
  const titleSpring = spring({ frame, fps, config: SPRING, delay: 28 });
  const titleY = interpolate(titleSpring, [0, 1], [20, 0]);
  const titleOpacity = interpolate(titleSpring, [0, 1], [0, 1]);

  // Location animation
  const locOpacity = interpolate(frame, [50, 70], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Subtle pulse on name (after frame 80)
  const pulseProgress = frame > 90 ? (frame - 90) / 30 : 0;
  const pulse = Math.sin(pulseProgress * Math.PI * 2) * 0.008 + 1;

  // Background gradient circle (top-right decorative)
  const circleOpacity = interpolate(frame, [0, 30], [0, 0.15], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #F5F3FF 0%, #FFFFFF 55%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 120px",
      }}
    >
      {/* Decorative circle top-right */}
      <div
        style={{
          position: "absolute",
          top: -180,
          right: -180,
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.primary} 0%, transparent 70%)`,
          opacity: circleOpacity * circleScale,
          transform: `scale(${circleScale})`,
        }}
      />

      {/* Small dot grid decoration */}
      <div
        style={{
          position: "absolute",
          bottom: 80,
          left: 80,
          opacity: 0.06,
          display: "grid",
          gridTemplateColumns: "repeat(8, 1fr)",
          gap: 16,
        }}
      >
        {Array.from({ length: 48 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: COLORS.primary,
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        {/* Name */}
        <div
          style={{
            transform: `translateY(${nameY}px) scale(${pulse})`,
            opacity: nameOpacity,
            fontFamily: "sans-serif",
            fontWeight: 900,
            fontSize: 92,
            color: COLORS.textPrimary,
            letterSpacing: -3,
            lineHeight: 1,
            textAlign: "center",
            textTransform: "uppercase",
          }}
        >
          {name}
        </div>

        {/* Purple underline */}
        <div
          style={{
            marginTop: 12,
            height: 5,
            width: 320,
            borderRadius: 3,
            background: `linear-gradient(90deg, ${COLORS.primary}, #A78BFA)`,
            transformOrigin: "left center",
            transform: `scaleX(${lineScaleX})`,
          }}
        />

        {/* Title */}
        <div
          style={{
            marginTop: 24,
            transform: `translateY(${titleY}px)`,
            opacity: titleOpacity,
            fontFamily: "sans-serif",
            fontWeight: 600,
            fontSize: 38,
            color: COLORS.primary,
            letterSpacing: -0.5,
            textAlign: "center",
          }}
        >
          {currentTitle}
        </div>

        {/* Location */}
        <div
          style={{
            marginTop: 12,
            opacity: locOpacity,
            fontFamily: "sans-serif",
            fontWeight: 400,
            fontSize: 22,
            color: COLORS.textSecondary,
            textAlign: "center",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span>📍</span>
          <span>{location}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
