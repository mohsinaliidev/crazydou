import dns from "node:dns/promises";
import { isPublicAddress } from "./ip-guard";

export class InvalidSiteError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidSiteError";
  }
}

const INTERNAL_SUFFIXES = [".local", ".internal", ".localhost", ".lan", ".home", ".corp"];

/**
 * Normalizes what a user typed ("Example.com/", "http://example.com/x") into
 * the site's origin and refuses anything that isn't a public website. This is
 * the friendly, early check; the connection-time check in safeFetch is the one
 * that can't be bypassed.
 */
export async function normalizePublicSite(input: string): Promise<string> {
  const raw = input.trim();
  if (!raw) throw new InvalidSiteError("Enter a website address.");

  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new InvalidSiteError("That doesn't look like a website address.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new InvalidSiteError("Only http and https sites can be audited.");
  if (url.username || url.password) throw new InvalidSiteError("Remove the username and password from the address.");

  const host = url.hostname.toLowerCase();
  if (host === "localhost" || (!host.includes(".") && !host.includes(":")) || INTERNAL_SUFFIXES.some((s) => host.endsWith(s))) {
    throw new InvalidSiteError("Only public websites can be audited — that address is internal.");
  }

  let addresses: { address: string }[];
  try {
    addresses = await dns.lookup(host, { all: true });
  } catch {
    throw new InvalidSiteError(`Couldn't find ${host} — check the spelling.`);
  }
  if (addresses.some((a) => !isPublicAddress(a.address))) {
    throw new InvalidSiteError("Only public websites can be audited — that address points at a private network.");
  }

  return url.origin;
}
