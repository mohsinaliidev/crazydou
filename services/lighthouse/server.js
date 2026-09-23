/**
 * Minimal HTTP wrapper around Lighthouse (https://github.com/GoogleChrome/lighthouse) —
 * Google's own open-source auditing engine, run entirely self-hosted
 * against headless Chrome. This is what gives us real Core Web Vitals
 * and mobile-friendliness checks — fetch+cheerio (used elsewhere in this
 * project's crawler) can't measure rendered layout, only markup.
 */
import express from "express";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.post("/api/audit", async (req, res) => {
  const { url } = req.body ?? {};
  if (!url) {
    return res.status(422).json({ error: "url is required" });
  }

  let chrome;
  try {
    chrome = await chromeLauncher.launch({
      chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
    });

    const result = await lighthouse(
      url,
      { port: chrome.port, output: "json", logLevel: "error" },
      undefined // default config: mobile form factor, throttled — matches real-world ranking conditions
    );

    const audits = result.lhr.audits;
    const categories = result.lhr.categories;

    res.json({
      url,
      performanceScore: scoreToPercent(categories.performance?.score),
      seoScore: scoreToPercent(categories.seo?.score),
      accessibilityScore: scoreToPercent(categories.accessibility?.score),
      coreWebVitals: {
        lcpMs: audits["largest-contentful-paint"]?.numericValue ?? null,
        clsScore: audits["cumulative-layout-shift"]?.numericValue ?? null,
        // Lighthouse is a lab tool — it can't measure real-user INP (that
        // needs field data from actual visitors). Total Blocking Time is
        // Google's own recommended lab proxy for responsiveness.
        tbtMs: audits["total-blocking-time"]?.numericValue ?? null,
        speedIndexMs: audits["speed-index"]?.numericValue ?? null,
      },
      mobileFriendliness: {
        viewportPassed: audits["viewport"]?.score === 1,
        tapTargetsPassed: audits["tap-targets"]?.score === 1 || audits["tap-targets"] === undefined,
        fontSizePassed: audits["font-size"]?.score === 1,
      },
    });
  } catch (error) {
    console.error("Lighthouse audit failed:", error);
    res.status(500).json({ error: String(error?.message ?? error) });
  } finally {
    if (chrome) await chrome.kill();
  }
});

function scoreToPercent(score) {
  return score === null || score === undefined ? null : Math.round(score * 100);
}

const port = process.env.PORT ?? 5003;
app.listen(port, () => console.log(`[lighthouse] listening on ${port}`));
