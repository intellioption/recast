import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { SPRING_SLOW } from "../types";

// ─── Animated Bar Chart ───────────────────────────────────────────────
interface BarProps {
  label: string;
  value: number; // 0-100
  color: string;
  delay: number;
}

const DARK_TEXT = "rgba(255,255,255,0.85)";
const TRACK_BG = "rgba(255,255,255,0.1)";

export const AnimatedBar: React.FC<BarProps> = ({ label, value, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: SPRING_SLOW, delay });
  const width = interpolate(s, [0, 1], [0, value]);
  const opacity = interpolate(s, [0, 1], [0, 1]);

  return (
    <div style={{ opacity, display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "sans-serif", fontSize: 16, fontWeight: 600, color: DARK_TEXT }}>
          {label}
        </span>
        <span style={{ fontFamily: "sans-serif", fontSize: 16, fontWeight: 700, color }}>
          {Math.round(width)}%
        </span>
      </div>
      <div style={{ height: 10, background: TRACK_BG, borderRadius: 5, overflow: "hidden" }}>
        <div
          style={{
            height: "100%",
            width: `${width}%`,
            background: `linear-gradient(90deg, ${color}, ${color}88)`,
            borderRadius: 5,
            boxShadow: `0 0 12px ${color}66`,
          }}
        />
      </div>
    </div>
  );
};

// ─── Count-Up Number ─────────────────────────────────────────────────
interface CountUpProps {
  from?: number;
  to: number;
  suffix?: string;
  delay?: number;
  fontSize?: number;
  color?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  from = 0,
  to,
  suffix = "",
  delay = 0,
  fontSize = 72,
  color = "#A78BFA",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: SPRING_SLOW, delay });
  const value = Math.round(interpolate(s, [0, 1], [from, to]));

  return (
    <span
      style={{
        fontFamily: "sans-serif",
        fontWeight: 900,
        fontSize,
        color,
        letterSpacing: -2,
        textShadow: `0 0 30px ${color}55`,
      }}
    >
      {value}{suffix}
    </span>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────
interface StatCardProps {
  value: number;
  suffix?: string;
  label: string;
  color: string;
  delay: number;
}

export const StatCard: React.FC<StatCardProps> = ({ value, suffix, label, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { mass: 0.5, damping: 20, stiffness: 280 }, delay });
  const scale = interpolate(s, [0, 1], [0.7, 1]);
  const opacity = interpolate(s, [0, 1], [0, 1]);

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        opacity,
        background: "rgba(255,255,255,0.06)",
        border: `1px solid ${color}44`,
        borderRadius: 20,
        padding: "24px 32px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        backdropFilter: "blur(8px)",
        boxShadow: `0 8px 32px ${color}22`,
        minWidth: 180,
      }}
    >
      <CountUp to={value} suffix={suffix ?? ""} delay={delay} fontSize={56} color={color} />
      <span
        style={{
          fontFamily: "sans-serif",
          fontSize: 14,
          fontWeight: 500,
          color: "rgba(255,255,255,0.5)",
          textTransform: "uppercase",
          letterSpacing: 2,
          textAlign: "center",
        }}
      >
        {label}
      </span>
    </div>
  );
};

// ─── Glowing Divider Line ─────────────────────────────────────────────
export const GlowLine: React.FC<{ color?: string; delay?: number }> = ({
  color = "#A78BFA",
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: SPRING_SLOW, delay });
  const scaleX = interpolate(s, [0, 1], [0, 1]);

  return (
    <div
      style={{
        height: 2,
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        borderRadius: 1,
        transformOrigin: "left center",
        transform: `scaleX(${scaleX})`,
        boxShadow: `0 0 12px ${color}88`,
        width: "100%",
        margin: "4px 0",
      }}
    />
  );
};
