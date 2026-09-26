import { describe, expect, it } from "vitest";
import { blocksEverything, isAllowed, parseRobots } from "./robots";

const UA = "CrazyDouBot/2.0";

describe("robots.txt", () => {
  it("applies the most specific user-agent group, not just *", () => {
    const robots = parseRobots(`User-agent: *\nDisallow: /private\n\nUser-agent: crazydoubot\nDisallow: /only-for-us`);
    expect(isAllowed(robots, UA, "/private/x")).toBe(true); // our group has no rule for it
    expect(isAllowed(robots, UA, "/only-for-us")).toBe(false);
    expect(isAllowed(robots, "Otherbot", "/private/x")).toBe(false);
  });

  it("longest match wins, and Allow beats Disallow on a tie", () => {
    const robots = parseRobots(`User-agent: *\nDisallow: /shop\nAllow: /shop/sale\nDisallow: /a\nAllow: /a`);
    expect(isAllowed(robots, UA, "/shop/shoes")).toBe(false);
    expect(isAllowed(robots, UA, "/shop/sale/summer")).toBe(true);
    expect(isAllowed(robots, UA, "/a")).toBe(true);
  });

  it("supports * and $ wildcards", () => {
    const robots = parseRobots(`User-agent: *\nDisallow: /*.pdf$\nDisallow: /tmp/*/cache`);
    expect(isAllowed(robots, UA, "/docs/report.pdf")).toBe(false);
    expect(isAllowed(robots, UA, "/docs/report.pdf?x=1")).toBe(true);
    expect(isAllowed(robots, UA, "/tmp/abc/cache")).toBe(false);
    expect(isAllowed(robots, UA, "/tmp/abc/other")).toBe(true);
  });

  it("shares one group between consecutive User-agent lines", () => {
    const robots = parseRobots(`User-agent: a\nUser-agent: crazydoubot\nDisallow: /x`);
    expect(isAllowed(robots, UA, "/x")).toBe(false);
  });

  it("treats an empty Disallow as allow-all and detects a full block", () => {
    expect(isAllowed(parseRobots(`User-agent: *\nDisallow:`), UA, "/anything")).toBe(true);
    expect(blocksEverything(parseRobots(`User-agent: *\nDisallow: /`), UA)).toBe(true);
    expect(blocksEverything(parseRobots(`User-agent: *\nDisallow: /admin`), UA)).toBe(false);
    expect(blocksEverything(null, UA)).toBe(false);
  });

  it("collects sitemaps and crawl-delay, and flags junk lines", () => {
    const robots = parseRobots(`Sitemap: https://x.com/sitemap.xml\nUser-agent: *\nCrawl-delay: 2\nDisallow: /a # comment\nthis is not a directive\nAllow /missing-colon`);
    expect(robots.sitemaps).toEqual(["https://x.com/sitemap.xml"]);
    expect(robots.groups[0].crawlDelay).toBe(2);
    expect(isAllowed(robots, UA, "/a")).toBe(false);
    expect(robots.invalidLines).toHaveLength(2);
  });

  it("allows everything when there's no file", () => {
    expect(isAllowed(null, UA, "/x")).toBe(true);
  });
});
