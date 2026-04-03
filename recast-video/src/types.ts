export interface CompanyInfo {
  name: string;
  title: string;
  startYear: number;
  endYear?: number;
  domain?: string;
}

export interface AssessmentData {
  name: string;
  currentTitle: string;
  location: string;
  summary: string;
  companies: CompanyInfo[];
  strengths: string[];
  idealNextRoles: string[];
  marketTrend: string;
  atRiskAspects: string[];
  recommendedActions: string[];
  yearsOfExperience?: number;
}

export interface VideoProps {
  assessment: AssessmentData;
  audioUrl?: string;
}

// Brand colors
export const COLORS = {
  primary: "#7C3AED",
  primaryLight: "#EDE9FE",
  primaryDark: "#4C1D95",
  bg: "#FFFFFF",
  bgAccent: "#F5F3FF",
  textPrimary: "#1E1B4B",
  textSecondary: "#6B7280",
  white: "#FFFFFF",
  accentGreen: "#10B981",
  accentOrange: "#F59E0B",
};

// Spring config - snappy, startup energetic
export const SPRING = { mass: 0.5, damping: 22, stiffness: 280 };
export const SPRING_SLOW = { mass: 0.8, damping: 28, stiffness: 180 };
