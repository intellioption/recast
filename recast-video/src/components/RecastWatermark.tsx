import React from "react";
import { COLORS } from "../types";

export const RecastWatermark: React.FC = () => (
  <div
    style={{
      position: "absolute",
      bottom: 32,
      right: 40,
      display: "flex",
      alignItems: "center",
      gap: 8,
      zIndex: 100,
    }}
  >
    <div
      style={{
        width: 28,
        height: 28,
        borderRadius: 8,
        background: COLORS.primary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "sans-serif",
        fontWeight: 800,
        fontSize: 14,
        color: "#fff",
        letterSpacing: -0.5,
      }}
    >
      R
    </div>
    <span
      style={{
        fontFamily: "sans-serif",
        fontWeight: 700,
        fontSize: 16,
        color: COLORS.primary,
        letterSpacing: -0.3,
      }}
    >
      ReCast
    </span>
  </div>
);
