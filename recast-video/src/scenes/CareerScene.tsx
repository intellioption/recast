import React, { useState } from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, AbsoluteFill } from "remotion";
import { CompanyInfo, COLORS, SPRING, SPRING_SLOW } from "../types";

interface Props {
  companies: CompanyInfo[];
}

const CompanyCard: React.FC<{ company: CompanyInfo; delay: number }> = ({ company, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [logoFailed, setLogoFailed] = useState(false);

  const s = spring({ frame, fps, config: SPRING, delay });
  const y = interpolate(s, [0, 1], [30, 0]);
  const opacity = interpolate(s, [0, 1], [0, 1]);
  const scale = interpolate(s, [0, 1], [0.92, 1]);

  const yearsLabel =
    company.endYear
      ? `${company.startYear} – ${company.endYear}`
      : `${company.startYear} – Present`;

  const logoUrl = company.domain
    ? `https://logo.clearbit.com/${company.domain}`
    : null;

  return (
    <div
      style={{
        transform: `translateY(${y}px) scale(${scale})`,
        opacity,
        background: "#fff",
        border: `1.5px solid ${COLORS.primaryLight}`,
        borderRadius: 18,
        padding: "20px 28px",
        display: "flex",
        alignItems: "center",
        gap: 20,
        minWidth: 280,
        maxWidth: 320,
        boxShadow: "0 4px 24px rgba(124,58,237,0.08)",
      }}
    >
      {/* Logo */}
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 12,
          background: COLORS.bgAccent,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          overflow: "hidden",
        }}
      >
        {logoUrl && !logoFailed ? (
          // eslint-disable-next-line @remotion/warn-native-media-tag
          <img
            src={logoUrl}
            style={{ width: 40, height: 40, objectFit: "contain" }}
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <span style={{ fontFamily: "sans-serif", fontWeight: 800, fontSize: 20, color: COLORS.primary }}>
            {company.name.charAt(0)}
          </span>
        )}
      </div>

      {/* Info */}
      <div style={{ display: "flex", flexDirection: "column", gap: 2, overflow: "hidden" }}>
        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 700,
            fontSize: 17,
            color: COLORS.textPrimary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {company.name}
        </div>
        <div
          style={{
            fontFamily: "sans-serif",
            fontWeight: 500,
            fontSize: 13,
            color: COLORS.textSecondary,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {company.title}
        </div>
        <div
          style={{
            marginTop: 4,
            display: "inline-flex",
            background: COLORS.primaryLight,
            borderRadius: 6,
            padding: "2px 8px",
            fontFamily: "sans-serif",
            fontWeight: 600,
            fontSize: 11,
            color: COLORS.primary,
          }}
        >
          {yearsLabel}
        </div>
      </div>
    </div>
  );
};

export const CareerScene: React.FC<Props> = ({ companies }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingSpring = spring({ frame, fps, config: SPRING, delay: 5 });
  const headingY = interpolate(headingSpring, [0, 1], [20, 0]);
  const headingOpacity = interpolate(headingSpring, [0, 1], [0, 1]);

  // Timeline line draw
  const lineProgress = spring({ frame, fps, config: SPRING_SLOW, delay: 20 });

  // Show up to 3 companies (most relevant)
  const displayCompanies = companies.slice(0, 3);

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
      {/* Heading */}
      <div
        style={{
          transform: `translateY(${headingY}px)`,
          opacity: headingOpacity,
          marginBottom: 16,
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
          The Journey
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
          Where I've Built
        </div>
      </div>

      {/* Timeline line */}
      <div
        style={{
          width: `${interpolate(lineProgress, [0, 1], [0, 80])}%`,
          height: 3,
          background: `linear-gradient(90deg, ${COLORS.primary}, #A78BFA)`,
          borderRadius: 2,
          marginBottom: 40,
          alignSelf: "center",
        }}
      />

      {/* Company cards */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          gap: 24,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {displayCompanies.map((company, i) => (
          <CompanyCard key={i} company={company} delay={30 + i * 15} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
