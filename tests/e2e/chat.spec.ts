import { expect, test, type Page } from "@playwright/test";
import path from "node:path";

const fixture = (name: string) => path.resolve(__dirname, "../fixtures", name);
const shot = (page: Page, name: string) => page.screenshot({ path: `test-results/shots/${name}.png` });

const EMAIL = process.env.E2E_EMAIL ?? "social-test@example.com";
const PASSWORD = process.env.E2E_PASSWORD ?? "TestPass123!";

test.describe.configure({ mode: "serial" });

let page: Page;
const createdConversations = new Set<string>();

async function login(p: Page) {
  await p.goto("/login");
  await p.getByLabel("Email").fill(EMAIL);
  await p.getByLabel("Password").fill(PASSWORD);
  await p.getByRole("button", { name: "Sign in" }).click();
  await p.waitForURL("**/overview");
}

const currentConversationId = (p: Page) => p.url().match(/\/chat\/([^/?#]+)/)?.[1];

/** Waits for the reply to finish streaming, then returns the last assistant message text. */
async function finishedReply(p: Page): Promise<string> {
  // Stop shows for the whole life of a reply; wait for it to appear (unless the reply was instant), then to go.
  await p.getByTestId("stop").waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
  await expect(p.getByTestId("stop")).toBeHidden({ timeout: 240_000 });
  const last = p.getByTestId("message-assistant").last();
  await expect(last).not.toHaveText("", { timeout: 10_000 });
  return (await last.innerText()).trim();
}

async function send(p: Page, text: string) {
  await p.getByTestId("composer-input").fill(text);
  await p.getByTestId("send").click();
}

test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ["microphone"] });
  page = await context.newPage();
  await login(page);
});

test.afterAll(async () => {
  // Leave the account as we found it.
  for (const id of createdConversations) {
    await page.request.delete(`/api/chat/${id}`).catch(() => undefined);
  }
  await page?.context().close();
});

test("the whole app is dark", async () => {
  for (const route of ["/overview", "/seo", "/social", "/settings", "/chat"]) {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(true);
    const luminance = await page.evaluate(() => {
      const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+(\.\d+)?/g)!.map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    });
    expect(luminance).toBeLessThan(0.15);
    await shot(page, `dark-${route.slice(1)}`);
  }
});

test("empty state matches the ChatGPT layout", async () => {
  await page.goto("/chat");
  await expect(page.getByRole("heading", { name: "Ready when you are." })).toBeVisible();
  await expect(page.getByTestId("composer-input")).toBeFocused();
  await expect(page.getByTestId("voice-mode")).toBeVisible(); // blue waveform button when the box is empty
  await expect(page.getByTestId("suggestion")).toHaveCount(3);
  await expect(page.getByTestId("new-chat")).toBeVisible();
  await expect(page.getByTestId("open-library")).toBeVisible();
  await shot(page, "chat-empty");

  await page.getByTestId("composer-input").fill("hello");
  await expect(page.getByTestId("send")).toBeVisible(); // becomes Send once there's text
  await page.getByTestId("composer-input").fill("");
});

test("sends a message, streams a reply, titles the chat, and syncs the URL", async () => {
  await send(page, "In one sentence, what is a meta description in SEO?");
  await expect(page.getByTestId("message-user").last()).toContainText("meta description");
  await expect(page.getByTestId("stop")).toBeVisible(); // Stop replaces Send while streaming
  const reply = await finishedReply(page);
  expect(reply.length).toBeGreaterThan(20);
  expect(reply.toLowerCase()).toMatch(/search|snippet|page|summary|description/);

  await expect.poll(() => currentConversationId(page), { timeout: 5_000 }).toBeTruthy();
  createdConversations.add(currentConversationId(page)!);

  // The sidebar gets an auto-generated title, not the raw first line.
  const row = page.getByTestId("conversation-row").first();
  await expect(row).toBeVisible();
  await expect(row).not.toContainText("In one sentence, what is", { timeout: 60_000 });
  await shot(page, "chat-reply");
});

test("survives a reload and deep links to the conversation", async () => {
  const id = currentConversationId(page)!;
  await page.reload();
  await expect(page.getByTestId("message-user").first()).toContainText("meta description");
  await expect(page.getByTestId("message-assistant").first()).not.toHaveText("");
  expect(currentConversationId(page)).toBe(id);
});

test("regenerate replaces the last reply", async () => {
  await page.getByRole("button", { name: "Regenerate" }).click();
  await expect(page.getByTestId("stop")).toBeVisible();
  const reply = await finishedReply(page);
  expect(reply.length).toBeGreaterThan(20);
  await expect(page.getByTestId("message-assistant")).toHaveCount(1); // replaced, not appended
});

test("edit the last message and resend", async () => {
  const user = page.getByTestId("message-user").last();
  await user.hover();
  await user.getByRole("button", { name: "Edit message" }).click();
  await user.getByRole("textbox").fill("In one sentence, what is a title tag in SEO?");
  await user.getByRole("button", { name: "Send" }).click();
  await expect(page.getByTestId("message-user").last()).toContainText("title tag");
  const reply = await finishedReply(page);
  expect(reply.toLowerCase()).toMatch(/title|tag|page|search|browser/);
  await expect(page.getByTestId("message-user")).toHaveCount(1);
});

test("Listen plays the reply through the real TTS", async () => {
  const speak = page.waitForResponse((r) => r.url().includes("/api/chat/speak") && r.status() === 200, { timeout: 60_000 });
  await page.getByTestId("message-assistant").last().hover();
  await page.getByRole("button", { name: "Listen" }).last().click();
  const response = await speak;
  expect(response.headers()["content-type"]).toContain("audio");
  await expect(page.getByRole("button", { name: "Stop listening" }).last()).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Stop listening" }).last().click();
});

test("pin, rename, search and delete from the sidebar", async () => {
  const row = page.getByTestId("conversation-row").first();
  await row.hover();
  await row.getByTestId("conversation-menu").click();
  await page.getByRole("menuitem", { name: "Pin" }).click();
  await expect(page.getByTestId("pinned-section")).toBeVisible();

  const pinned = page.getByTestId("pinned-section").getByTestId("conversation-row").first();
  await pinned.hover();
  await pinned.getByTestId("conversation-menu").click();
  await page.getByRole("menuitem", { name: "Rename" }).click();
  await page.getByLabel("Rename chat").fill("Zebra SEO notes");
  await page.getByLabel("Rename chat").press("Enter");
  await expect(page.getByTestId("pinned-section")).toContainText("Zebra SEO notes");
  await shot(page, "sidebar-pinned");

  // Search hits titles *and* message contents.
  await page.getByTestId("search-toggle").click();
  await page.getByTestId("search-input").fill("Zebra");
  await expect(page.getByTestId("conversation-list")).toContainText("Zebra SEO notes");
  await page.getByTestId("search-input").fill("title tag");
  await expect(page.getByTestId("conversation-list")).toContainText("Zebra SEO notes");
  await page.getByTestId("search-input").fill("qqqqnotfoundqqqq");
  await expect(page.getByTestId("conversation-list")).toContainText("No chats found");
  await page.getByTestId("search-toggle").click();

  // Unpin again
  const row2 = page.getByTestId("pinned-section").getByTestId("conversation-row").first();
  await row2.hover();
  await row2.getByTestId("conversation-menu").click();
  await page.getByRole("menuitem", { name: "Unpin" }).click();
  await expect(page.getByTestId("pinned-section")).toBeHidden();
});

test("attaches a PDF and the assistant answers from its contents", async () => {
  await page.getByTestId("new-chat").click();
  await expect(page.getByRole("heading", { name: "Ready when you are." })).toBeVisible();

  await page.getByTestId("file-input").setInputFiles(fixture("invoice.pdf"));
  const chip = page.getByTestId("pending-uploads").getByTestId("attachment-file");
  await expect(chip).toContainText("invoice.pdf");
  await expect(chip).toContainText("PDF");
  await expect(page.getByTestId("send")).toBeEnabled({ timeout: 30_000 });
  await shot(page, "chat-pending-upload");

  await send(page, "What is the total amount due on this invoice?");
  // The file is now an asset of the message, rendered as a card inside it.
  await expect(page.getByTestId("message-user").last().getByTestId("attachment-file")).toContainText("invoice.pdf");
  await expect(page.getByTestId("pending-uploads")).toBeHidden();

  const reply = await finishedReply(page);
  expect(reply.replace(/[,\s]/g, "")).toContain("4280");
  createdConversations.add(currentConversationId(page)!);
  await shot(page, "chat-pdf-answer");

  // Follow-up without re-attaching: the document stays in context.
  await send(page, "And what is the invoice number?");
  const followUp = await finishedReply(page);
  expect(followUp).toContain("7731");
});

test("attached assets persist across reloads and appear in the Library", async () => {
  await page.reload();
  await expect(page.getByTestId("message-user").first().getByTestId("attachment-file")).toContainText("invoice.pdf");

  await page.getByTestId("open-library").click();
  await expect(page.getByTestId("library-dialog")).toContainText("invoice.pdf");
  await shot(page, "library");
  await page.keyboard.press("Escape");
});

test("attaches a Word document and a text file together", async () => {
  await page.getByTestId("new-chat").click();
  await page.getByTestId("file-input").setInputFiles([fixture("memo.docx"), fixture("notes.txt")]);
  await expect(page.getByTestId("pending-uploads").getByTestId("attachment-file")).toHaveCount(2);
  await expect(page.getByTestId("send")).toBeEnabled({ timeout: 30_000 });

  await send(page, "What is the project codename, and what monthly budget was approved?");
  const reply = await finishedReply(page);
  expect(reply).toMatch(/Marigold/i);
  expect(reply.replace(/[,\s]/g, "")).toContain("900");
  createdConversations.add(currentConversationId(page)!);
});

test("attaches an image: it shows as a thumbnail asset and the vision model answers", async () => {
  await page.getByTestId("new-chat").click();
  await page.getByTestId("file-input").setInputFiles(fixture("red-circle.png"));
  await expect(page.getByTestId("pending-uploads").getByTestId("attachment-image")).toBeVisible();
  await expect(page.getByTestId("send")).toBeEnabled({ timeout: 30_000 });

  await send(page, "What shape is in this image and what color is it?");
  await expect(page.getByTestId("message-user").last().getByTestId("attachment-image")).toBeVisible();
  const reply = await finishedReply(page);
  expect(reply.toLowerCase()).toMatch(/circle|round|red|dot|ball/);
  createdConversations.add(currentConversationId(page)!);
  await shot(page, "chat-image-answer");

  // Clicking the thumbnail opens the lightbox.
  await page.getByTestId("message-user").last().getByTestId("attachment-image").locator("img").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await shot(page, "image-lightbox");
  await page.keyboard.press("Escape");
});

test("rejects unsupported and unreadable files with a clear message", async () => {
  await page.getByTestId("new-chat").click();
  await page.getByTestId("file-input").setInputFiles({ name: "malware.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") });
  const chip = page.getByTestId("pending-uploads").getByTestId("attachment-file");
  await expect(chip).toContainText("Unsupported file type", { timeout: 20_000 });
  await expect(page.getByTestId("send")).toBeHidden(); // nothing sendable
  await chip.getByRole("button", { name: /Remove/ }).click();
  await expect(page.getByTestId("pending-uploads")).toBeHidden();
});

test("personalization saves custom instructions that shape replies", async () => {
  await page.getByTestId("user-menu").click();
  await page.getByTestId("open-personalization").click();
  const box = page.getByLabel("Custom instructions");
  await expect(box).toBeVisible();
  await box.fill("Always end every reply with the exact phrase: Stay curious.");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("personalization-dialog")).toBeHidden();

  await send(page, "Name one primary color.");
  const reply = await finishedReply(page);
  expect(reply).toMatch(/Stay curious/i);
  createdConversations.add(currentConversationId(page)!);

  // Reset so it doesn't leak into other sessions.
  await page.request.put("/api/chat/preferences", { data: { customInstructions: "" } });
});

test("Stop cancels a running reply and keeps the partial text", async () => {
  await page.getByTestId("new-chat").click();
  await send(page, "Write a detailed 600 word essay about the history of search engines.");
  await expect(page.getByTestId("message-assistant").last()).not.toHaveText("", { timeout: 120_000 });
  await page.getByTestId("stop").click();
  await expect(page.getByTestId("stop")).toBeHidden({ timeout: 10_000 });
  const partial = (await page.getByTestId("message-assistant").last().innerText()).trim();
  expect(partial.length).toBeGreaterThan(5);
  expect(partial.length).toBeLessThan(2500);
  createdConversations.add(currentConversationId(page)!);
  await page.reload();
  await expect(page.getByTestId("message-assistant").last()).not.toHaveText(""); // partial persisted
});

test("real-time voice mode: speak a question, hear an answer, hands-free", async () => {
  await page.goto("/chat");
  await expect(page.getByRole("heading", { name: "Ready when you are." })).toBeVisible();

  // Record every state the overlay passes through from inside the page, so a slow
  // screenshot or a fast transition can't make the test miss one.
  await page.evaluate(() => {
    const w = window as unknown as { __voiceStates: string[] };
    w.__voiceStates = [];
    new MutationObserver(() => {
      const el = document.querySelector("[data-testid=voice-overlay]");
      const state = el?.getAttribute("data-state");
      if (state && w.__voiceStates[w.__voiceStates.length - 1] !== state) w.__voiceStates.push(state);
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-state"] });
  });

  await page.getByTestId("voice-mode").click();
  const overlay = page.getByTestId("voice-overlay");
  await expect(overlay).toBeVisible();

  // The fake microphone "speaks" the recorded question; wait for the whole turn to complete and hand control back.
  await expect
    .poll(
      async () => {
        const states = await page.evaluate(() => (window as unknown as { __voiceStates: string[] }).__voiceStates);
        const speakingAt = states.indexOf("speaking");
        return speakingAt !== -1 && states.slice(speakingAt).includes("listening");
      },
      { timeout: 240_000, intervals: [500] }
    )
    .toBe(true);

  const states = await page.evaluate(() => (window as unknown as { __voiceStates: string[] }).__voiceStates);
  const order = ["listening", "hearing", "transcribing", "thinking", "speaking", "listening"];
  let cursor = -1;
  for (const stage of order) {
    const next = states.indexOf(stage, cursor + 1);
    expect(next, `voice pipeline skipped "${stage}" (saw: ${states.join(" → ")})`).toBeGreaterThan(cursor);
    cursor = next;
  }
  await expect(page.getByTestId("voice-user-text")).toContainText(/france/i);
  await shot(page, "voice-after-turn");

  await page.getByTestId("voice-end").click();
  await expect(overlay).toBeHidden();

  // The spoken turn is a normal message in the conversation, and the answer is right.
  await expect(page.getByTestId("message-user").last()).toContainText(/capital of france/i);
  const reply = await finishedReply(page);
  expect(reply).toMatch(/paris/i);
  createdConversations.add(currentConversationId(page)!);
});

test("mobile layout: sidebar becomes a drawer", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ["microphone"] });
  const mobile = await context.newPage();
  await login(mobile);
  await mobile.goto("/chat");
  await expect(mobile.getByRole("heading", { name: "Ready when you are." })).toBeVisible();
  await expect(mobile.getByTestId("chat-sidebar")).toHaveAttribute("data-open", "false");
  await shot(mobile, "mobile-empty");
  await mobile.getByTestId("sidebar-open").click();
  await expect(mobile.getByTestId("chat-sidebar")).toHaveAttribute("data-open", "true");
  await shot(mobile, "mobile-drawer");
  await context.close();
});
