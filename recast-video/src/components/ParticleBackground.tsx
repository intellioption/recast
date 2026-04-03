import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  color: string;
}

const PARTICLES: Particle[] = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 137.5) % 100,
  y: (i * 97.3) % 100,
  size: 3 + (i % 4) * 2,
  speed: 0.4 + (i % 5) * 0.15,
  opacity: 0.12 + (i % 3) * 0.08,
  color: i % 3 === 0 ? "#A78BFA" : i % 3 === 1 ? "#06B6D4" : "#F59E0B",
}));

export const ParticleBackground: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {PARTICLES.map((p, i) => {
        const yOffset = (frame * p.speed) % 100;
        const xWave = Math.sin((frame * 0.02 + i) * 0.8) * 3;
        const currentY = (p.y - yOffset + 100) % 100;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${p.x + xWave}%`,
              top: `${currentY}%`,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: p.color,
              opacity: p.opacity,
              filter: `blur(${p.size > 6 ? 1 : 0}px)`,
            }}
          />
        );
      })}
    </div>
  );
};
