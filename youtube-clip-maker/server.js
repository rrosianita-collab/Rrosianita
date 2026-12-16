const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { spawn } = require("child_process");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const TMP = path.join(os.tmpdir(), "yt-clip-maker");
fs.mkdirSync(TMP, { recursive: true });

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.get("/healthz", (_req, res) => res.json({ ok: true }));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, TMP),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("video/")) return cb(new Error("File harus berupa video."));
    cb(null, true);
  }
});

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args);
    let err = "";
    proc.stderr.on("data", d => err += d.toString());
    proc.on("error", reject);
    proc.on("close", code => code === 0 ? resolve() : reject(new Error(err.slice(-1800) || "FFmpeg gagal memproses video.")));
  });
}

app.post("/api/clip", upload.single("video"), async (req, res) => {
  const input = req.file?.path;
  if (!input) return res.status(400).json({ error: "Pilih file video terlebih dahulu." });

  const start = Number(req.body.start);
  const duration = Number(req.body.duration);
  const format = req.body.format === "vertical" ? "vertical" : "horizontal";

  if (!Number.isFinite(start) || !Number.isFinite(duration) || start < 0 || duration <= 0 || duration > 600) {
    fs.rmSync(input, { force: true });
    return res.status(400).json({ error: "Waktu mulai harus ≥ 0 dan durasi 1–600 detik." });
  }

  const output = path.join(TMP, `${crypto.randomUUID()}.mp4`);
  const common = ["-ss", String(start), "-i", input, "-t", String(duration), "-map", "0:v:0", "-map", "0:a?", "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-c:a", "aac", "-movflags", "+faststart"];
  const videoArgs = format === "vertical"
    ? ["-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"]
    : ["-vf", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2"];

  try {
    await runFfmpeg([...common, ...videoArgs, output]);
    res.download(output, "youtube-clip.mp4", () => {
      fs.rmSync(input, { force: true });
      fs.rmSync(output, { force: true });
    });
  } catch (e) {
    fs.rmSync(input, { force: true });
    fs.rmSync(output, { force: true });
    res.status(500).json({ error: "Gagal membuat clip. Pastikan FFmpeg terpasang dan file video valid.", detail: e.message });
  }
});

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || "Permintaan tidak valid." });
});

app.listen(PORT, "0.0.0.0", () => console.log(`YouTube Clip Maker berjalan di port ${PORT}`));
