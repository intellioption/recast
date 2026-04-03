export type MarkerType = "highlight" | "pop" | "fade" | "normal";

export interface TextSegment {
  type: MarkerType;
  text: string;
}

export interface ParsedLine {
  segments: TextSegment[];
}

/**
 * Parses onScreenText like:
 * "[HIGHLIGHT]BIG NAME[/HIGHLIGHT]\n[POP]Cool Title[/POP]\n[FADE]detail[/FADE]"
 * into an array of lines, each with typed segments.
 */
export function parseOnScreenText(raw: string): ParsedLine[] {
  if (!raw) return [];

  // Handle both literal \n and actual newlines
  const lines = raw.replace(/\\n/g, "\n").split("\n").filter((l) => l.trim());

  return lines.map((line) => {
    const segments: TextSegment[] = [];
    const markerRe = /\[(HIGHLIGHT|POP|FADE)\](.*?)\[\/(?:HIGHLIGHT|POP|FADE)\]/gi;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = markerRe.exec(line)) !== null) {
      // Text before marker
      if (match.index > lastIndex) {
        const before = line.slice(lastIndex, match.index).trim();
        if (before) segments.push({ type: "normal", text: before });
      }
      segments.push({
        type: match[1].toLowerCase() as MarkerType,
        text: match[2].trim(),
      });
      lastIndex = match.index + match[0].length;
    }

    // Remaining text after last marker
    const tail = line.slice(lastIndex).trim();
    if (tail) segments.push({ type: "normal", text: tail });

    // If no markers found, whole line is normal
    if (segments.length === 0 && line.trim()) {
      segments.push({ type: "normal", text: line.trim() });
    }

    return { segments };
  });
}

/**
 * Combines all voiceoverText fields from scenes into a single script
 * with natural pauses between scenes.
 */
export function buildVoiceoverScript(scenes: Array<{ voiceoverText: string }>): string {
  return scenes
    .map((s) => s.voiceoverText.trim())
    .filter(Boolean)
    .join(" ... ");
}

/**
 * Maps visualCues string to an animation style key.
 */
export type VisualStyle =
  | "explode"
  | "slow-fade"
  | "slide-left"
  | "bounce"
  | "dramatic"
  | "default";

export function detectVisualStyle(visualCues: string): VisualStyle {
  const c = (visualCues || "").toLowerCase();
  if (c.includes("explode") || c.includes("burst") || c.includes("confetti")) return "explode";
  if (c.includes("dramatic") || c.includes("tension") || c.includes("reveal")) return "dramatic";
  if (c.includes("slow") || c.includes("calm") || c.includes("gentle")) return "slow-fade";
  if (c.includes("slide") || c.includes("timeline") || c.includes("scroll")) return "slide-left";
  if (c.includes("bounce") || c.includes("pop") || c.includes("spring")) return "bounce";
  return "default";
}
