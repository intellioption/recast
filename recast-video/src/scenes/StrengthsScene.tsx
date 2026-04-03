import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, AbsoluteFill } from "remotion";
import { COLORS, SPRING } from "../types";

const ICONS = ["⚡", "🎯", "🚀", "💡", "🔥", "✨"];

interface StrengthCardProps {
  strength: string;
  index: number;
  delay: number;
}

const StrengthCard: React.FC<StrengthCardProps> = ({ strength, index, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s = spring({ frame, fps, config: SPRING, delay });
  const y = interpolate(s, [0, 1], [40, 0]);
  const scale = interpolate(s, [0, 1], [0.9, 1]);
  const opacity = interpolate(s, [0, 1], [0, 1]);

  // Split strength into title and description if contains ":"
  const parts = strength.includes(":") ? strength.split(":") : [strength, ""];
  const title = parts[0].trim();
  const description = parts[1]?.trim() || "";

  return (
    <div
      style={{
        transform: `translateY(${y}px) scale(${scale})`,
        opacity,
        background: "#fff",
        borderRadius: 20,
        padding: "28px 32px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        flex: 1,
        minWidth: 260,
        maxWidth: 340,
        boxShadow: "0 8px 32px rgba(124,58,237,0.10)",
        borderLeft: `4px solid ${COLORS.primary}`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background accent */}
      <div
        style={{
          position: "absolute",
          top: -30,
          right: -30,
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: COLORS.primaryLight,
          opacity: 0.5,
        }}
      />

      {/* Icon */}
      <div style={{ fontSize: 36 }}>{ICONS[index % ICONS.length]}</div>

      {/* Title */}
      <div
        style={{
          fontFamily: "sans-serif",
          fontWeight: 800,
          fontSize: 20,
          color: COLORS.textPrimary,
          letterSpacing: -0.4,
          lineHeight: 1.2,
        }}
      >
        {title}
      </div>

      {/* Description */}
      {description && (
        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 400,
            fontSize: 14,
            color: COLORS.textSecondary,
            lineHeight: 1.5,
          }}
        >
          {description.length > 80 ? description.substring(0, 80) + "…" : description}
        </div>
      )}
    </div>
  );
};

interface Props {
  strengths: string[];
}

export const StrengthsScene: React.FC<Props> = ({ strengths }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingSpring = spring({ frame, fps, config: SPRING, delay: 3 });
  const headingY = interpolate(headingSpring, [0, 1], [20, 0]);
  const headingOpacity = interpolate(headingSpring, [0, 1], [0, 1]);

  const displayStrengths = strengths.slice(0, 3);

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #F5F3FF 0%, #FFFFFF 60%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 100px",
        gap: 40,
      }}
    >
      {/* Heading */}
      <div
        style={{
          transform: `translateY(${headingY}px)`,
          opacity: headingOpacity,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 800,
            fontSize: 18,
            color: COLORS.primary,
            textTransform: "uppercase",
            letterSpacing: 3,
          }}
        >
          What I Bring
        </div>
        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 900,
            fontSize: 52,
            color: COLORS.textPrimary,
            letterSpacing: -2,
            lineHeight: 1.1,
          }}
        >
          My Superpowers
        </div>
      </div>

      {/* Cards row */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 24,
          width: "100%",
          justifyContent: "center",
        }}
      >
        {displayStrengths.map((strength, i) => (
          <StrengthCard key={i} strength={strength} index={i} delay={20 + i * 18} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
