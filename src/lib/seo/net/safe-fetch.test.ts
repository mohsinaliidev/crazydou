import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { FetchError, safeFetch } from "./safe-fetch";
import { InvalidSiteError, normalizePublicSite } from "./public-url";

let server: http.Server;
let base: string;

beforeAll(async () => {
  server = http.createServer((req, res) => {
    const url = req.url ?? "/";
    if (url === "/ok") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "x-test": "yes" });
      return res.end("<html><title>Hi</title></html>");
    }
    if (url === "/r1") return void res.writeHead(301, { location: "/r2" }).end();
    if (url === "/r2") return void res.writeHead(302, { location: "/r3" }).end();
    if (url === "/r3") return void res.writeHead(200, { "content-type": "text/html" }).end("final");
    if (url === "/loop-a") return void res.writeHead(302, { location: "/loop-b" }).end();
    if (url === "/loop-b") return void res.writeHead(302, { location: "/loop-a" }).end();
    if (url === "/to-file") return void res.writeHead(302, { location: "file:///etc/passwd" }).end();
    if (url === "/big") {
      res.writeHead(200, { "content-type": "text/plain" });
      return void res.end("x".repeat(500_000));
    }
    if (url === "/slow") return void setTimeout(() => res.writeHead(200).end("late"), 2_000);
    res.writeHead(404).end("nope");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

describe("safeFetch — the SSRF guard", () => {
  it("refuses loopback, private and metadata addresses by default", async () => {
    for (const target of [`${base}/ok`, "http://localhost:3000/", "http://[::1]/", "http://169.254.169.254/latest/meta-data/", "http://10.0.0.1/", "http://192.168.1.1/"]) {
      await expect(safeFetch(target, { timeoutMs: 3000 }), target).rejects.toMatchObject({ name: "FetchError", code: "BLOCKED" });
    }
  });

  it("refuses IP literals in every spelling the URL parser canonicalizes", async () => {
    for (const target of ["http://2130706433/", "http://0x7f.0.0.1/", "http://0177.0.0.1/", "http://127.1/", "http://[::ffff:127.0.0.1]/", "http://[::ffff:7f00:1]/", "http://0/", "http://100.64.0.1/"]) {
      await expect(safeFetch(target, { timeoutMs: 3000 }), target).rejects.toMatchObject({ code: "BLOCKED" });
    }
  });

  it("refuses non-http schemes and embedded credentials", async () => {
    await expect(safeFetch("file:///etc/passwd")).rejects.toMatchObject({ code: "BAD_URL" });
    await expect(safeFetch("ftp://example.com/x")).rejects.toMatchObject({ code: "BAD_URL" });
    await expect(safeFetch("https://user:pass@example.com/")).rejects.toMatchObject({ code: "BAD_URL" });
    await expect(safeFetch("not a url")).rejects.toBeInstanceOf(FetchError);
  });

  it("won't follow a redirect to a non-http scheme", async () => {
    await expect(safeFetch(`${base}/to-file`, { allowPrivateNetworks: true })).rejects.toMatchObject({ code: "BAD_URL" });
  });
});

describe("safeFetch — fetching", () => {
  it("returns status, headers and body", async () => {
    const res = await safeFetch(`${base}/ok`, { allowPrivateNetworks: true });
    expect(res.status).toBe(200);
    expect(res.headers.get("x-test")).toBe("yes");
    expect(res.body).toContain("<title>Hi</title>");
    expect(res.redirects).toEqual([]);
    expect(res.ttfbMs).toBeGreaterThanOrEqual(0);
  });

  it("records the whole redirect chain, in order", async () => {
    const res = await safeFetch(`${base}/r1`, { allowPrivateNetworks: true });
    expect(res.url).toBe(`${base}/r3`);
    expect(res.body).toBe("final");
    expect(res.redirects.map((r) => [r.status, r.from.replace(base, ""), r.to.replace(base, "")])).toEqual([
      [301, "/r1", "/r2"],
      [302, "/r2", "/r3"],
    ]);
  });

  it("detects redirect loops quickly", async () => {
    await expect(safeFetch(`${base}/loop-a`, { allowPrivateNetworks: true })).rejects.toMatchObject({ code: "TOO_MANY_REDIRECTS" });
  });

  it("caps the body size and says so", async () => {
    const res = await safeFetch(`${base}/big`, { allowPrivateNetworks: true, maxBytes: 100_000 });
    expect(res.truncated).toBe(true);
    expect(res.bytes).toBeLessThan(500_000);
  });

  it("times out", async () => {
    await expect(safeFetch(`${base}/slow`, { allowPrivateNetworks: true, timeoutMs: 300 })).rejects.toMatchObject({ code: "TIMEOUT" });
  });

  it("supports HEAD without reading a body", async () => {
    const res = await safeFetch(`${base}/ok`, { allowPrivateNetworks: true, method: "HEAD" });
    expect(res.status).toBe(200);
    expect(res.body).toBeNull();
  });

  it("returns 404s as responses, not errors (a 404 is data for an audit)", async () => {
    expect((await safeFetch(`${base}/missing`, { allowPrivateNetworks: true })).status).toBe(404);
  });
});

describe("normalizePublicSite", () => {
  it("normalizes to an origin", async () => {
    expect(await normalizePublicSite("Example.com/some/path?q=1")).toBe("https://example.com");
    expect(await normalizePublicSite("http://example.com/")).toBe("http://example.com");
  });

  it("rejects internal and private targets with friendly messages", async () => {
    for (const bad of ["localhost", "http://localhost:3000", "redis", "http://ollama:11434", "127.0.0.1", "http://169.254.169.254", "10.0.0.1", "192.168.0.10", "printer.local", "db.internal", "user:pw@example.com", "ftp://example.com", ""]) {
      await expect(normalizePublicSite(bad), bad).rejects.toBeInstanceOf(InvalidSiteError);
    }
  });

  it("rejects names that don't exist", async () => {
    await expect(normalizePublicSite("definitely-not-a-real-domain-xyz123.com")).rejects.toThrow(/Couldn't find/);
  });
});
