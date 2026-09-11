import { test, expect } from "@playwright/test";

test.describe("Core navigation", () => {
  test("dashboard loads", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Crazydou Workspace" })).toBeVisible();
    await expect(page.getByText("What do you want Crazydou to do?")).toBeVisible();
  });

  test("sidebar navigation works", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop sidebar only — mobile uses the bottom nav / sheet, asserted separately.");
    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Automations" }).first().click();
    await expect(page).toHaveURL(/\/automations$/);
    await expect(page.getByRole("heading", { name: "Automations" })).toBeVisible();
  });

  test("apps directory loads", async ({ page }) => {
    await page.goto("/apps");
    await expect(page.getByRole("heading", { name: "Apps" })).toBeVisible();
  });

  test("connections page loads", async ({ page }) => {
    await page.goto("/connections");
    await expect(page.getByRole("heading", { name: "Connections" })).toBeVisible();
  });

  test("agents page loads", async ({ page }) => {
    await page.goto("/agents");
    await expect(page.getByRole("heading", { name: "Agents" })).toBeVisible();
  });

  test("admin is a separate shell", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByText("Admin mode")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  });
});

test.describe("Automations & workflow editor", () => {
  test("create workflow opens the empty start state", async ({ page }) => {
    await page.goto("/automations");
    await page.getByRole("button", { name: "New Automation" }).click();
    await expect(page).toHaveURL(/\/automations\/wf-/);
    await expect(page.getByText("Start your automation")).toBeVisible();
  });

  test("existing workflow renders its canvas with nodes", async ({ page }) => {
    await page.goto("/automations/wf-seo-content-engine");
    await expect(page.getByTestId("rf__node-keywords").getByText("Keyword Research")).toBeVisible();
    await expect(page.getByText("SEO Strategist").first()).toBeVisible();
  });

  test("selecting a node opens the inspector", async ({ page, isMobile }) => {
    test.skip(isMobile, "No mobile-adapted workflow editor yet — tracked as a Phase 3 gap.");
    await page.goto("/automations/wf-seo-content-engine");
    await page.getByTestId("rf__node-keywords").click();
    await expect(page.getByRole("tab", { name: "General" })).toBeVisible();
  });

  test("add node via toolbar quick-add", async ({ page, isMobile }) => {
    test.skip(isMobile, "No mobile-adapted workflow editor yet — tracked as a Phase 3 gap.");
    await page.goto("/automations/wf-seo-content-engine");
    await expect(page.getByTestId("rf__node-keywords")).toBeVisible();
    const nodesBefore = await page.locator(".react-flow__node").count();
    await page.getByRole("button", { name: "Add node" }).click();
    await page.getByPlaceholder("Search nodes…").last().fill("HTTP Request");
    await page.getByRole("option", { name: /HTTP Request/ }).click();
    await expect(page.locator(".react-flow__node")).toHaveCount(nodesBefore + 1);
  });

  test("run fake execution updates node status", async ({ page, isMobile }) => {
    test.skip(isMobile, "No mobile-adapted workflow editor yet — tracked as a Phase 3 gap.");
    await page.goto("/automations/wf-seo-content-engine");
    const triggerRow = page.locator("li", { hasText: "Manual Trigger" });
    await page.getByRole("button", { name: "Run", exact: true }).click();
    // Scoped to the execution timeline row so it can't match unrelated
    // library-item copy that happens to contain the same word.
    await expect(triggerRow.getByText("Success", { exact: true })).toBeVisible({ timeout: 8000 });
  });

  test("save workflow shows a success toast", async ({ page }) => {
    await page.goto("/automations/wf-seo-content-engine");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Workflow saved")).toBeVisible();
  });
});

test.describe("Crazydou AI", () => {
  test("dashboard composer generates a workflow", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByPlaceholder("Describe a workflow, agent, or task…").fill("Build an SEO content workflow");
    await page.getByRole("button", { name: "Build", exact: true }).click();
    await expect(page.getByRole("button", { name: "Open workflow" })).toBeVisible({ timeout: 5000 });
  });
});

test.describe("Community & Studios", () => {
  test("community marketplace loads with templates", async ({ page }) => {
    await page.goto("/community");
    await expect(page.getByRole("heading", { name: "Community" })).toBeVisible();
    await expect(page.getByText("Featured")).toBeVisible();
    await expect(page.getByText("SEO Content Engine").first()).toBeVisible();
  });

  test("SEO studio loads with tabs", async ({ page }) => {
    await page.goto("/seo");
    await expect(page.getByRole("heading", { name: "SEO Studio" })).toBeVisible();
    await page.getByRole("tab", { name: "Keywords" }).click();
    await expect(page.getByText("ai workflow automation")).toBeVisible();
  });

  test("run detail page shows a timeline", async ({ page }) => {
    await page.goto("/runs/run-1");
    await expect(page.getByRole("tab", { name: "Timeline" })).toBeVisible();
  });
});

test.describe("Mobile", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("mobile dashboard has bottom nav and no horizontal overflow", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(hasOverflow).toBe(false);
  });

  test("mobile nav sheet opens", async ({ page }) => {
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Open navigation" }).click();
    await expect(page.getByRole("heading", { name: "Crazydou" })).toBeVisible();
  });
});
