import dns from "node:dns";
import { isIP } from "node:net";
import { Agent, fetch as undiciFetch } from "undici";
import { isPublicAddress } from "./ip-guard";

export const CRAWLER_USER_AGENT = "CrazyDouBot/2.0 (+https://github.com/mohsinaliidev/crazydou; SEO audit crawler)";

export class FetchError extends Error {
  constructor(
    message: string,
    readonly code: "BLOCKED" | "TIMEOUT" | "TOO_MANY_REDIRECTS" | "TLS" | "DNS" | "NETWORK" | "BAD_URL",
    /** Underlying error code, e.g. CERT_HAS_EXPIRED. */
    readonly detail?: string
  ) {
    super(message);
    this.name = "FetchError";
  }
}

export interface RedirectHop {
  from: string;
  to: string;
  status: number;
}

export interface SafeResponse {
  /** The URL that finally answered, after redirects. */
  url: string;
  status: number;
  headers: Headers;
  /** null for HEAD requests. */
  body: string | null;
  bytes: number;
  truncated: boolean;
  redirects: RedirectHop[];
  /** Time to first byte of the final response. */
  ttfbMs: number;
  totalMs: number;
}

export interface SafeFetchOptions {
  method?: "GET" | "HEAD" | "POST";
  /** Request body for POST (sent as-is; set Content-Type via headers). Redirects aren't followed for POST. */
  body?: string;
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  headers?: Record<string, string>;
  /** Tests only: lets the suite talk to a local server. Never set by application code. */
  allowPrivateNetworks?: boolean;
}

const TLS_CODES = new Set([
  "CERT_HAS_EXPIRED",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "ERR_TLS_CERT_ALTNAME_INVALID",
  "CERT_NOT_YET_VALID",
  "CERT_UNTRUSTED",
]);

// Address validation happens in the socket's DNS lookup — i.e. on the exact
// address the connection will use — so a hostname that answers "public" to a
// pre-check and "127.0.0.1" a moment later (DNS rebinding) still gets blocked.
function makeAgent(allowPrivate: boolean) {
  return new Agent({
    connect: {
      lookup: ((hostname: string, options: dns.LookupOptions, callback: (...args: unknown[]) => void) => {
        dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
          if (err) return callback(err);
          const list = addresses as dns.LookupAddress[];
          const blocked = list.find((a) => !allowPrivate && !isPublicAddress(a.address));
          if (blocked || list.length === 0) {
            return callback(new FetchError(`Refusing to connect to a non-public address (${hostname})`, "BLOCKED"));
          }
          if (options.all) callback(null, list);
          else callback(null, list[0].address, list[0].family);
        });
      }) as never,
    },
  });
}

const publicAgent = makeAgent(false);
const testAgent = makeAgent(true);

function parseHttpUrl(input: string, allowPrivate: boolean): URL {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new FetchError(`Not a valid URL: ${input}`, "BAD_URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new FetchError(`Only http(s) URLs can be fetched (got ${url.protocol})`, "BAD_URL");
  }
  if (url.username || url.password) throw new FetchError("URLs with embedded credentials aren't allowed", "BAD_URL");

  // The connection-time DNS check never runs for a literal IP (there's nothing
  // to look up), so http://127.0.0.1/ and http://169.254.169.254/ must be
  // caught here. WHATWG URL parsing has already canonicalized exotic forms
  // (decimal 2130706433, hex 0x7f.1, octal) into dotted quads by this point.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!allowPrivate && isIP(host) && !isPublicAddress(host)) {
    throw new FetchError(`Refusing to connect to a non-public address (${host})`, "BLOCKED");
  }
  return url;
}

function classify(error: unknown): FetchError {
  if (error instanceof FetchError) return error;
  const cause = (error as { cause?: unknown })?.cause as { code?: string; message?: string; name?: string; cause?: unknown } | undefined;
  const root = cause?.cause as FetchError | undefined; // undici wraps a lookup failure one level deeper
  if (root instanceof FetchError) return root;
  if (cause instanceof FetchError) return cause;
  const code = cause?.code ?? (error as { code?: string })?.code;
  const name = (error as { name?: string })?.name;
  if (name === "TimeoutError" || name === "AbortError" || code === "UND_ERR_CONNECT_TIMEOUT" || code === "UND_ERR_HEADERS_TIMEOUT") {
    return new FetchError("The request timed out", "TIMEOUT", code);
  }
  if (code && TLS_CODES.has(code)) return new FetchError(`TLS certificate problem: ${code}`, "TLS", code);
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") return new FetchError("The domain couldn't be found", "DNS", code);
  return new FetchError(cause?.message ?? (error as Error)?.message ?? "Network error", "NETWORK", code);
}

async function readBody(res: Awaited<ReturnType<typeof undiciFetch>>, maxBytes: number) {
  if (!res.body) return { text: "", bytes: 0, truncated: false };
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  let truncated = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.length;
    chunks.push(value);
    if (bytes >= maxBytes) {
      truncated = true;
      await reader.cancel().catch(() => undefined);
      break;
    }
  }
  const charset = /charset=([\w-]+)/i.exec(res.headers.get("content-type") ?? "")?.[1] ?? "utf-8";
  let decoder: TextDecoder;
  try {
    decoder = new TextDecoder(charset);
  } catch {
    decoder = new TextDecoder("utf-8");
  }
  return { text: decoder.decode(Buffer.concat(chunks)), bytes, truncated };
}

/**
 * Fetches a URL on behalf of a user: public addresses only, redirects followed
 * by hand (so the whole chain is recorded — chains are an SEO finding),
 * bounded in time and size, with an honest user agent.
 */
export async function safeFetch(input: string, opts: SafeFetchOptions = {}): Promise<SafeResponse> {
  const method = opts.method ?? "GET";
  const timeoutMs = opts.timeoutMs ?? 12_000;
  const maxBytes = opts.maxBytes ?? 3 * 1024 * 1024;
  const maxRedirects = method === "POST" ? 0 : (opts.maxRedirects ?? 10);
  const dispatcher = opts.allowPrivateNetworks ? testAgent : publicAgent;

  const started = Date.now();
  const deadline = AbortSignal.timeout(timeoutMs);
  const redirects: RedirectHop[] = [];
  let current = parseHttpUrl(input, Boolean(opts.allowPrivateNetworks)).toString();

  for (let hop = 0; ; hop++) {
    const hopStart = Date.now();
    let res: Awaited<ReturnType<typeof undiciFetch>>;
    try {
      res = await undiciFetch(current, {
        method,
        body: method === "POST" ? opts.body : undefined,
        redirect: "manual",
        dispatcher,
        signal: deadline,
        headers: { "User-Agent": CRAWLER_USER_AGENT, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", ...opts.headers },
      });
    } catch (error) {
      throw classify(error);
    }
    const ttfbMs = Date.now() - hopStart;

    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel().catch(() => undefined);
      let next: URL;
      try {
        next = parseHttpUrl(new URL(location, current).toString(), Boolean(opts.allowPrivateNetworks));
      } catch (error) {
        throw classify(error);
      }
      redirects.push({ from: current, to: next.toString(), status: res.status });
      if (redirects.length > maxRedirects) {
        throw new FetchError(method === "POST" ? "The endpoint redirected (POST requests aren't followed)" : `Stopped after ${maxRedirects} redirects`, "TOO_MANY_REDIRECTS");
      }
      // A loop is just a chain that revisits itself; catch it early instead of waiting for the cap.
      if (redirects.some((r) => r.from === next.toString())) throw new FetchError("Redirect loop", "TOO_MANY_REDIRECTS");
      current = next.toString();
      continue;
    }

    try {
      const body = method === "HEAD" ? { text: null, bytes: 0, truncated: false } : await readBody(res, maxBytes);
      if (method === "HEAD") await res.body?.cancel().catch(() => undefined);
      return {
        url: current,
        status: res.status,
        headers: res.headers as unknown as Headers,
        body: body.text,
        bytes: body.bytes,
        truncated: body.truncated,
        redirects,
        ttfbMs,
        totalMs: Date.now() - started,
      };
    } catch (error) {
      throw classify(error);
    }
  }
}
