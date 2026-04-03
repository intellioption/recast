import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, AbsoluteFill } from "remotion";
import { COLORS, SPRING } from "../types";

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({ frame, fps, config: SPRING, delay: 5 });
  const logoScale = interpolate(logoSpring, [0, 1], [0.7, 1]);
  const logoOpacity = interpolate(logoSpring, [0, 1], [0, 1]);

  const textOpacity = interpolate(frame, [25, 45], [0, 1], { extrapolateRight: "clamp" });
  const ctaOpacity = interpolate(frame, [40, 60], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${COLORS.primary} 0%, #A78BFA 100%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
      }}
    >
      {/* Decorative circles */}
      <div
        style={{
          position: "absolute",
          top: -100,
          right: -100,
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.07)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -120,
          left: -80,
          width: 350,
          height: 350,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.05)",
        }}
      />

      {/* Logo */}
      <div
        style={{
          transform: `scale(${logoScale})`,
          opacity: logoOpacity,
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 20,
            background: "rgba(255,255,255,0.2)",
            border: "2px solid rgba(255,255,255,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "sans-serif",
            fontWeight: 900,
            fontSize: 36,
            color: "#fff",
          }}
        >
          R
        </div>
        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 900,
            fontSize: 56,
            color: "#fff",
            letterSpacing: -2,
          }}
        >
          ReCast
        </div>
      </div>

      {/* Tagline */}
      <div
        style={{
          opacity: textOpacity,
          fontFamily: "sans-serif",
          fontWeight: 500,
          fontSize: 24,
          color: "rgba(255,255,255,0.85)",
          letterSpacing: -0.3,
          textAlign: "center",
        }}
      >
        Your career, honestly told.
      </div>

      {/* CTA */}
      <div
        style={{
          opacity: ctaOpacity,
          background: "rgba(255,255,255,0.15)",
          border: "1.5px solid rgba(255,255,255,0.3)",
          borderRadius: 12,
          padding: "12px 32px",
          fontFamily: "sans-serif",
          fontWeight: 600,
          fontSize: 18,
          color: "#fff",
          letterSpacing: 0.5,
        }}
      >
        recast.app
      </div>
    </AbsoluteFill>
  );
};
