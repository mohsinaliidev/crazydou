import { defineConfig, devices } from "@playwright/test";
import path from "node:path";

// Drives the *deployed* app in a real Chromium. The microphone is a real
// audio stream too: Chromium plays tests/fixtures/question.wav (a spoken
// question, synthesized by the server's own TTS) into getUserMedia, so voice
// mode is exercised end to end — VAD, Whisper, the model, and TTS playback.
const spokenQuestion = path.resolve(__dirname, "tests/fixtures/question.wav");

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 300_000,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "https://187.127.124.135.sslip.io",
    permissions: ["microphone"],
    launchOptions: {
      // Playwright 1.63 has no Chromium download for macOS 13, so use the
      // build already in the cache (override with E2E_CHROMIUM_PATH).
      executablePath:
        process.env.E2E_CHROMIUM_PATH ??
        `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1223/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`,
      args: [
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        `--use-file-for-fake-audio-capture=${spokenQuestion}%noloop`,
        "--autoplay-policy=no-user-gesture-required",
      ],
    },
    trace: "retain-on-failure",
  },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
});
