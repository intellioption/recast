const express = require("express");
const path = require("path");
const fs = require("fs");
const os = require("os");

const { generateVoiceover, buildScriptFromVideoScript } = require("./src/lib/voiceover");

const app = express();
app.use(express.json({ limit: "5mb" }));

// Serve temp audio files so Remotion can load them during render
const audioDir = path.join(os.tmpdir(), "recast-audio");
fs.mkdirSync(audioDir, { recursive: true });
app.use("/audio", express.static(audioDir));

// Health check
app.get("/health", (req, res) => res.json({ status: "ok" }));

let bundleUrl = null;

async function getBundle() {
  if (bundleUrl) return bundleUrl;

  console.log("Bundling Remotion compositions — this takes ~30s on first run...");
  const { bundle } = await import("@remotion/bundler");
  const { createRequire } = await import("module");

  bundleUrl = await bundle({
    entryPoint: path.join(__dirname, "src/index.ts"),
    webpackOverride: (config) => config,
  });

  console.log("Bundle ready:", bundleUrl);
  return bundleUrl;
}

// Pre-bundle on startup
getBundle().catch((err) => {
  console.error("Bundle failed:", err.message);
});

app.post("/render", async (req, res) => {
  const { script, isPaid = true, elevenLabsKey, avatarVideoUrl } = req.body;

  if (!script) {
    return res.status(400).json({ error: "script is required" });
  }

  let audioPath = null;
  let audioFilename = null;

  try {
    // Step 1: Generate voiceover from the script's combined voiceover texts
    if (elevenLabsKey) {
      try {
        const voiceoverText = buildScriptFromVideoScript(script);
        console.log("Voiceover text:", voiceoverText.substring(0, 100) + "...");
        // Use a custom assessment-like object just to pass the pre-built script
        const result = await generateVoiceover({ _prebuiltScript: voiceoverText }, elevenLabsKey);
        audioPath = result.audioPath;
        audioFilename = result.filename;
        console.log("Voiceover generated:", audioFilename);
      } catch (err) {
        console.warn("Voiceover generation failed, rendering without audio:", err.message);
      }
    }

    // Step 2: Calculate total frames from script duration
    const totalSeconds = script.scenes
      ? script.scenes.reduce((acc, s) => acc + (s.duration || 5), 0)
      : 30;
    const totalFrames = isPaid ? totalSeconds * 30 : 10 * 30;

    // Step 3: Render video
    const { renderMedia, selectComposition } = await import("@remotion/renderer");

    const serveUrl = await getBundle();
    const compositionId = isPaid ? "RecastFull" : "RecastFree";

    const audioUrl = audioFilename
      ? `http://localhost:${PORT}/audio/${audioFilename}`
      : undefined;

    const inputProps = { script, audioUrl, avatarVideoUrl, isPaid };

    console.log(`Rendering composition: ${compositionId}`);

    const composition = await selectComposition({
      serveUrl,
      id: compositionId,
      inputProps,
    });

    const outputPath = path.join(os.tmpdir(), `recast-${Date.now()}.mp4`);

    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      outputLocation: outputPath,
      inputProps,
      timeoutInMilliseconds: 300000, // 5 min max
      onProgress: ({ progress }) => {
        process.stdout.write(`\rRendering: ${Math.round(progress * 100)}%`);
      },
    });

    console.log("\nRender complete:", outputPath);

    // Step 3: Send video back
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", `attachment; filename="recast.mp4"`);

    const stream = fs.createReadStream(outputPath);
    stream.pipe(res);
    stream.on("end", () => {
      fs.unlink(outputPath, () => {});
      if (audioPath) fs.unlink(audioPath, () => {});
    });
    stream.on("error", (err) => {
      console.error("Stream error:", err);
      if (!res.headersSent) res.status(500).json({ error: "Stream failed" });
    });
  } catch (err) {
    console.error("Render error:", err);
    if (audioPath) fs.unlink(audioPath, () => {});
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`ReCast Remotion render server listening on :${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
});
