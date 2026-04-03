import React from "react";
import { interpolate, useCurrentFrame, spring } from "remotion";
import { COLORS, SPRING } from "../types";

export const PaywallOverlay: React.FC = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = spring({ frame, fps: 30, config: SPRING, delay: 5 });
  const scaleValue = interpolate(scale, [0, 1], [0.92, 1]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backdropFilter: "blur(18px)",
        background: "rgba(245, 243, 255, 0.88)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity,
        zIndex: 50,
      }}
    >
      <div
        style={{
          transform: `scale(${scaleValue})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
        }}
      >
        {/* Lock icon */}
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            background: COLORS.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
          }}
        >
          🔒
        </div>

        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 800,
            fontSize: 36,
            color: COLORS.textPrimary,
            textAlign: "center",
            letterSpacing: -1,
            lineHeight: 1.2,
          }}
        >
          Unlock your full
          <br />
          <span style={{ color: COLORS.primary }}>30-second ReCast</span>
        </div>

        <p
          style={{
            fontFamily: "sans-serif",
            fontSize: 18,
            color: COLORS.textSecondary,
            margin: 0,
            textAlign: "center",
          }}
        >
          Career timeline · Strengths · Market signal · Ideal next role
        </p>

        <div
          style={{
            marginTop: 8,
            background: COLORS.primary,
            color: "#fff",
            borderRadius: 14,
            padding: "16px 40px",
            fontFamily: "sans-serif",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: -0.3,
          }}
        >
          Upgrade at recast.app
        </div>
      </div>
    </div>
  );
};
