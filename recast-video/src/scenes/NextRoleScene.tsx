import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, AbsoluteFill } from "remotion";
import { COLORS, SPRING, SPRING_SLOW } from "../types";

interface Props {
  idealNextRoles: string[];
  recommendedActions: string[];
}

export const NextRoleScene: React.FC<Props> = ({ idealNextRoles, recommendedActions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingSpring = spring({ frame, fps, config: SPRING, delay: 3 });
  const headingY = interpolate(headingSpring, [0, 1], [20, 0]);
  const headingOpacity = interpolate(headingSpring, [0, 1], [0, 1]);

  const roleSpring = spring({ frame, fps, config: SPRING_SLOW, delay: 20 });
  const roleScale = interpolate(roleSpring, [0, 1], [0.85, 1]);
  const roleOpacity = interpolate(roleSpring, [0, 1], [0, 1]);

  const primaryRole = idealNextRoles[0] || "Senior Leadership";
  const secondaryRole = idealNextRoles[1];

  return (
    <AbsoluteFill
      style={{
        background: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 100px",
        gap: 0,
      }}
    >
      {/* Background large circle decoration */}
      <div
        style={{
          position: "absolute",
          bottom: -200,
          left: -200,
          width: 600,
          height: 600,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${COLORS.primaryLight} 0%, transparent 70%)`,
          opacity: 0.6,
        }}
      />

      {/* Heading */}
      <div
        style={{
          transform: `translateY(${headingY}px)`,
          opacity: headingOpacity,
          textAlign: "center",
          marginBottom: 32,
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
          Where I'm Headed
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
          My Next Chapter
        </div>
      </div>

      {/* Primary role - big */}
      <div
        style={{
          transform: `scale(${roleScale})`,
          opacity: roleOpacity,
          textAlign: "center",
          marginBottom: 24,
        }}
      >
        <div
          style={{
            background: `linear-gradient(135deg, ${COLORS.primary}, #A78BFA)`,
            borderRadius: 20,
            padding: "20px 48px",
            display: "inline-block",
          }}
        >
          <div
            style={{
              fontFamily: "sans-serif",
              fontWeight: 900,
              fontSize: 42,
              color: "#fff",
              letterSpacing: -1.5,
              lineHeight: 1.1,
              textAlign: "center",
            }}
          >
            {primaryRole.length > 40 ? primaryRole.substring(0, 40) + "…" : primaryRole}
          </div>
        </div>
      </div>

      {/* Secondary role if exists */}
      {secondaryRole && (
        <div
          style={{
            opacity: interpolate(frame, [50, 70], [0, 1], { extrapolateRight: "clamp" }),
            transform: `translateY(${interpolate(
              spring({ frame, fps, config: SPRING, delay: 55 }),
              [0, 1],
              [15, 0]
            )}px)`,
            fontFamily: "sans-serif",
            fontWeight: 500,
            fontSize: 22,
            color: COLORS.textSecondary,
            textAlign: "center",
          }}
        >
          or{" "}
          <span style={{ color: COLORS.primary, fontWeight: 700 }}>
            {secondaryRole.length > 50 ? secondaryRole.substring(0, 50) + "…" : secondaryRole}
          </span>
        </div>
      )}

      {/* Key action */}
      {recommendedActions[0] && (
        <div
          style={{
            marginTop: 32,
            opacity: interpolate(frame, [70, 90], [0, 1], { extrapolateRight: "clamp" }),
            display: "flex",
            alignItems: "center",
            gap: 12,
            background: COLORS.bgAccent,
            borderRadius: 14,
            padding: "14px 28px",
          }}
        >
          <span style={{ fontSize: 20 }}>✅</span>
          <span
            style={{
              fontFamily: "sans-serif",
              fontWeight: 500,
              fontSize: 16,
              color: COLORS.textPrimary,
              maxWidth: 600,
            }}
          >
            {recommendedActions[0].length > 90
              ? recommendedActions[0].substring(0, 90) + "…"
              : recommendedActions[0]}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
