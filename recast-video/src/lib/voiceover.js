const axios = require("axios");
const fs = require("fs");
const path = require("path");
const os = require("os");

// ElevenLabs voice: "Aria" — warm, energetic, professional
const VOICE_ID = "9BWtsMINqrJLrRacOk9x";

/**
 * Build voiceover from a Claude-generated VideoScript object.
 * Joins all scene voiceoverTexts with natural pauses.
 */
function buildScriptFromVideoScript(videoScript) {
  if (!videoScript || !videoScript.scenes) return "";
  return videoScript.scenes
    .map((s) => (s.voiceoverText || "").trim())
    .filter(Boolean)
    .join(" ");
}

function buildScript(assessment) {
  const name = assessment.name?.split(" ")[0] || "I";
  const title = assessment.currentTitle || "professional";
  const topCompanies = (assessment.companies || [])
    .slice(0, 2)
    .map((c) => c.name)
    .join(" and ");
  const strength1 = (assessment.strengths?.[0] || "")
    .split(":")[0]
    .trim()
    .toLowerCase();
  const strength2 = (assessment.strengths?.[1] || "")
    .split(":")[0]
    .trim()
    .toLowerCase();
  const nextRole = assessment.idealNextRoles?.[0] || "my next role";
  const marketSnippet = (assessment.marketTrend || "")
    .split(".")[0]
    .trim();

  // ~75 words → ~28-32 seconds at natural pace
  return [
    `Hi, I'm ${name}, a ${title}.`,
    topCompanies
      ? `Over the years I've built my career at companies like ${topCompanies}.`
      : "",
    strength1 && strength2
      ? `My core strengths are ${strength1} and ${strength2}.`
      : "",
    marketSnippet ? `${marketSnippet}.` : "",
    `My ideal next move is ${nextRole} — where I can bring real impact from day one.`,
    `This is my ReCast.`,
  ]
    .filter(Boolean)
    .join(" ");
}

async function generateVoiceover(assessment, apiKey) {
  // Support pre-built scripts (from Claude's VideoScript)
  const script = assessment._prebuiltScript
    ? assessment._prebuiltScript
    : buildScript(assessment);
  console.log("Voiceover script:", script);

  const response = await axios.post(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
    {
      text: script,
      model_id: "eleven_turbo_v2",
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.82,
        style: 0.35,
        use_speaker_boost: true,
      },
    },
    {
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      responseType: "arraybuffer",
    }
  );

  const audioDir = path.join(os.tmpdir(), "recast-audio");
  fs.mkdirSync(audioDir, { recursive: true });
  const filename = `vo-${Date.now()}.mp3`;
  const audioPath = path.join(audioDir, filename);
  fs.writeFileSync(audioPath, Buffer.from(response.data));

  console.log("Voiceover saved to:", audioPath);
  return { audioPath, filename };
}

module.exports = { generateVoiceover, buildScript, buildScriptFromVideoScript };
