import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, AbsoluteFill } from "remotion";
import { COLORS, SPRING, SPRING_SLOW } from "../types";

interface Props {
  marketTrend: string;
  atRiskAspects: string[];
}

const SignalBar: React.FC<{ label: string; value: number; color: string; delay: number }> = ({
  label, value, color, delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: SPRING_SLOW, delay });
  const width = interpolate(s, [0, 1], [0, value]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div
        style={{
          fontFamily: "sans-serif",
          fontWeight: 600,
          fontSize: 13,
          color: COLORS.textSecondary,
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {label}
      </div>
      <div
        style={{
          height: 14,
          background: "#F3F4F6",
          borderRadius: 7,
          overflow: "hidden",
          width: "100%",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${width}%`,
            background: color,
            borderRadius: 7,
            transition: "none",
          }}
        />
      </div>
    </div>
  );
};

export const MarketScene: React.FC<Props> = ({ marketTrend, atRiskAspects }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingSpring = spring({ frame, fps, config: SPRING, delay: 3 });
  const headingY = interpolate(headingSpring, [0, 1], [20, 0]);
  const headingOpacity = interpolate(headingSpring, [0, 1], [0, 1]);

  const trendOpacity = interpolate(frame, [25, 45], [0, 1], { extrapolateRight: "clamp" });
  const trendY = interpolate(
    spring({ frame, fps, config: SPRING, delay: 25 }),
    [0, 1],
    [15, 0]
  );

  const riskOpacity = interpolate(frame, [55, 75], [0, 1], { extrapolateRight: "clamp" });

  const shortTrend = marketTrend.length > 130
    ? marketTrend.substring(0, 130) + "…"
    : marketTrend;

  const riskItem = atRiskAspects[0];
  const shortRisk = riskItem
    ? riskItem.length > 90 ? riskItem.substring(0, 90) + "…" : riskItem
    : null;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(160deg, #F5F3FF 0%, #FFFFFF 60%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 120px",
        gap: 32,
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
          Honest Assessment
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
          Market Signal
        </div>
      </div>

      {/* Signal bars */}
      <div
        style={{
          width: "100%",
          maxWidth: 700,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <SignalBar label="Market Demand for Your Skills" value={78} color={COLORS.primary} delay={20} />
        <SignalBar label="AI Disruption Risk" value={35} color={COLORS.accentOrange} delay={30} />
        <SignalBar label="Career Growth Potential" value={85} color={COLORS.accentGreen} delay={40} />
      </div>

      {/* Market trend text */}
      <div
        style={{
          transform: `translateY(${trendY}px)`,
          opacity: trendOpacity,
          background: "#fff",
          borderRadius: 16,
          padding: "20px 28px",
          borderLeft: `4px solid ${COLORS.primary}`,
          maxWidth: 700,
          width: "100%",
          boxShadow: "0 4px 20px rgba(124,58,237,0.08)",
        }}
      >
        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 500,
            fontSize: 16,
            color: COLORS.textPrimary,
            lineHeight: 1.6,
          }}
        >
          {shortTrend}
        </div>
      </div>

      {/* Risk item */}
      {shortRisk && (
        <div
          style={{
            opacity: riskOpacity,
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            maxWidth: 700,
            width: "100%",
          }}
        >
          <span style={{ fontSize: 18, flexShrink: 0, marginTop: 2 }}>⚠️</span>
          <span
            style={{
              fontFamily: "sans-serif",
              fontWeight: 500,
              fontSize: 15,
              color: COLORS.textSecondary,
              lineHeight: 1.5,
            }}
          >
            {shortRisk}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
