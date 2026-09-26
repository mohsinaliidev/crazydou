// Captures the real app (dark, with real data) into public/screens for the homepage.
// Usage: node scripts/capture-screens.mjs   (E2E_BASE_URL / E2E_EMAIL / E2E_PASSWORD optional)
import fs from "node:fs";
import { chromium } from "@playwright/test";

const base = process.env.E2E_BASE_URL ?? "https://187.127.124.135.sslip.io";
const email = process.env.E2E_EMAIL ?? "social-test@example.com";
const password = process.env.E2E_PASSWORD ?? "TestPass123!";
const executablePath =
  process.env.E2E_CHROMIUM_PATH ??
  `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1223/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;

const browser = await chromium.launch({ executablePath });
const context = await browser.newContext({ baseURL: base, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const api = context.request;

await page.goto("/login");
await page.getByLabel("Email").fill(email);
await page.getByLabel("Password").fill(password);
await page.getByRole("button", { name: "Sign in" }).click();
await page.waitForURL("**/overview");

const json = async (res) => (res.ok() ? res.json() : Promise.reject(new Error(`${res.url()} -> ${res.status()}`)));
const cleanup = [];

try {
  // ---- Chat: a real conversation — a PDF attached, answered from its contents, with a code block
  const upload = await json(
    await api.post("/api/chat/attachments", {
      multipart: { file: { name: "invoice.pdf", mimeType: "application/pdf", buffer: fs.readFileSync("tests/fixtures/invoice.pdf") } },
    })
  );
  const { conversation } = await json(await api.post("/api/chat"));
  cleanup.push(() => api.delete(`/api/chat/${conversation.id}`));
  await api.post(`/api/chat/${conversation.id}/messages`, {
    data: {
      content: "What's the total due on this invoice? Then write a short Python function that adds a 5% late fee to it.",
      attachmentIds: [upload.attachment.id],
      mode: "balanced",
    },
    timeout: 240000,
  }); // resolves once the streamed reply has fully finished
  await page.waitForTimeout(6000); // let the auto-generated title land
  await page.goto(`/chat/${conversation.id}`);
  await page.getByTestId("message-assistant").waitFor();
  await page.getByTestId("message-scroll").evaluate((el) => el.scrollTo(0, 0)); // show the attached PDF and the question
  await page.waitForTimeout(800);
  await page.screenshot({ path: "public/screens/chat.png" });
  console.log("chat.png captured");

  // ---- SEO: audit the deployed site itself (a real crawl + a real Lighthouse run)
  const { website } = await json(await api.post("/api/websites", { data: { domainUrl: base } }));
  cleanup.push(() => api.delete(`/api/websites/${website.id}`));
  const { auditRun } = await json(await api.post(`/api/websites/${website.id}/audits`));
  await api.post(`/api/websites/${website.id}/keywords/expand`, { data: { seedKeyword: "self hosted seo tool" } });

  for (let i = 0; i < 90; i++) {
    const { auditRun: run } = await json(await api.get(`/api/websites/${website.id}/audits/${auditRun.id}`));
    if (run.status === "COMPLETED" || run.status === "FAILED") break;
    await page.waitForTimeout(4000);
  }
  await api.post(`/api/websites/${website.id}/clusters`);

  await page.goto("/seo");
  await page.getByRole("tab", { name: "Audits" }).click();
  await page.getByRole("row").nth(1).waitFor({ timeout: 30000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "public/screens/seo.png" });
  console.log("seo.png captured");

  // ---- Social: a realistic review queue — captions in different states, plus a voice-over and a campaign
  const prompts = [
    ["CAPTION", "Launch announcement for a self-hosted SEO and social media tool"],
    ["CAPTION", "Three quick tips for writing better meta descriptions"],
    ["CAPTION", "Why owning your AI stack beats paying per token"],
    ["CAPTION", "Behind the scenes: how we audit a site in under two minutes"],
    ["VOICE", "Welcome to Crazydou. Your content, drafted on your own server."],
  ];
  const items = [];
  for (const [type, prompt] of prompts) {
    const { content } = await json(await api.post("/api/content", { data: { type, prompt } }));
    items.push(content);
    cleanup.push(() => api.delete(`/api/content/${content.id}`));
  }
  const { campaign } = await json(
    await api.post("/api/campaigns", { data: { name: "Spring launch", budget: 1500, startDate: "2026-10-01", endDate: "2026-10-31" } })
  );
  cleanup.push(() => api.delete(`/api/campaigns/${campaign.id}`));

  for (let i = 0; i < 90; i++) {
    const { content } = await json(await api.get("/api/content"));
    if (content.filter((c) => items.some((x) => x.id === c.id) && c.status === "PENDING_REVIEW").length === items.length) break;
    await page.waitForTimeout(3000);
  }
  await api.patch(`/api/content/${items[0].id}`, { data: { status: "APPROVED" } });
  await api.patch(`/api/content/${items[1].id}`, { data: { status: "APPROVED" } });
  await api.patch(`/api/content/${items[1].id}`, { data: { status: "PUBLISHED" } });

  await page.goto("/social");
  await page.getByRole("row").nth(5).waitFor({ timeout: 30000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "public/screens/social.png" });
  console.log("social.png captured");
} finally {
  for (const undo of cleanup) await undo().catch(() => undefined);
  await browser.close();
}
