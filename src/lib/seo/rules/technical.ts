import { CORE_WEB_VITALS_TARGETS } from "../lighthouse";
import { short, type Rule } from "./types";

const SLOW_TTFB_MS = 800;
const VERY_SLOW_TTFB_MS = 1800;
const MIN_COMPRESSIBLE_BYTES = 10 * 1024;

export const technicalRules: Rule[] = [
  // ---- HTTPS & security -------------------------------------------------
  {
    id: "security.no-https",
    category: "SECURITY", severity: "CRITICAL", effort: "MEDIUM",
    title: "Site isn't served over HTTPS",
    why: "Browsers label HTTP sites “Not secure”, Google treats HTTPS as a ranking signal, and visitors' data travels in the clear.",
    fix: "Install a TLS certificate (free from Let's Encrypt) and serve the whole site over HTTPS.",
    run: ({ site }) => (!site.usesHttps ? [{ message: "The site is served over plain HTTP." }] : []),
  },
  {
    id: "security.http-no-redirect",
    category: "SECURITY", severity: "HIGH", effort: "LOW",
    title: "HTTP doesn't redirect to HTTPS",
    why: "Visitors who type or follow an http:// link stay on the insecure version, and search engines see two copies of the site.",
    fix: "Add a site-wide 301 redirect from http:// to https://.",
    run: ({ site }) => (site.usesHttps && site.httpRedirectsToHttps === false ? [{ message: "http:// requests are not redirected to https://." }] : []),
  },
  {
    id: "security.tls-invalid",
    category: "SECURITY", severity: "CRITICAL", effort: "LOW",
    title: "TLS certificate problem",
    why: "An invalid certificate makes browsers show a full-page security warning, so most visitors leave.",
    fix: "Renew or reinstall the certificate, and make sure it covers this exact domain.",
    run: ({ site }) => (site.tls.checked && site.tls.valid === false ? [{ message: `The certificate isn't valid: ${site.tls.error}.` }] : []),
  },
  {
    id: "security.tls-expiring",
    category: "SECURITY", severity: "HIGH", effort: "LOW",
    title: "TLS certificate expires soon",
    why: "When the certificate expires, browsers block the site until it's renewed.",
    fix: "Renew the certificate now, and set up automatic renewal (for example certbot or your host's auto-TLS).",
    run: ({ site }) => (site.tls.daysUntilExpiry !== null && site.tls.valid !== false && site.tls.daysUntilExpiry < 21 ? [{ message: site.tls.daysUntilExpiry < 0 ? "The certificate has expired." : `The certificate expires in ${site.tls.daysUntilExpiry} day${site.tls.daysUntilExpiry === 1 ? "" : "s"}.` }] : []),
  },
  {
    id: "security.mixed-content",
    category: "SECURITY", severity: "HIGH", effort: "LOW",
    title: "Mixed content (HTTP resources on HTTPS pages)",
    why: "Browsers block or warn about insecure images, scripts and styles on secure pages, which can break the page.",
    fix: "Change these resource URLs to https:// (or protocol-relative), and update them in your CMS.",
    run: ({ loaded }) => loaded.filter((p) => p.mixedContent.length).map((p) => ({ pageUrl: p.url, message: `${p.mixedContent.length} insecure resource${p.mixedContent.length === 1 ? "" : "s"}, e.g. ${short(p.mixedContent[0])}.`, details: { resources: p.mixedContent } })),
  },
  {
    id: "security.hsts-missing",
    category: "SECURITY", severity: "MEDIUM", effort: "LOW",
    title: "No HSTS header",
    why: "Strict-Transport-Security tells browsers to only ever use HTTPS for your site, blocking downgrade attacks.",
    fix: "Send `Strict-Transport-Security: max-age=31536000; includeSubDomains` on HTTPS responses.",
    run: ({ site }) => (site.usesHttps && !site.homepageHeaders.strictTransportSecurity ? [{ message: "The homepage response has no Strict-Transport-Security header." }] : []),
  },
  {
    id: "security.csp-missing",
    category: "SECURITY", severity: "LOW", effort: "HIGH",
    title: "No Content-Security-Policy header",
    why: "A CSP limits which scripts and resources a page may load, which is the strongest defence against cross-site scripting.",
    fix: "Start with a report-only policy, tighten it, then enforce it via the Content-Security-Policy header.",
    run: ({ site }) => (!site.homepageHeaders.contentSecurityPolicy ? [{ message: "The homepage response has no Content-Security-Policy header." }] : []),
  },
  {
    id: "security.frame-protection-missing",
    category: "SECURITY", severity: "LOW", effort: "LOW",
    title: "Clickjacking protection missing",
    why: "Without X-Frame-Options (or CSP frame-ancestors), other sites can embed yours in an invisible frame to trick visitors into clicking.",
    fix: "Send `X-Frame-Options: SAMEORIGIN` or `Content-Security-Policy: frame-ancestors 'self'`.",
    run: ({ site }) => (!site.homepageHeaders.xFrameOptions && !/frame-ancestors/i.test(site.homepageHeaders.contentSecurityPolicy ?? "") ? [{ message: "No X-Frame-Options header or CSP frame-ancestors directive." }] : []),
  },
  {
    id: "security.nosniff-missing",
    category: "SECURITY", severity: "LOW", effort: "LOW",
    title: "No X-Content-Type-Options header",
    why: "Without `nosniff`, browsers may guess a file's type and run something that was only meant to be data.",
    fix: "Send `X-Content-Type-Options: nosniff`.",
    run: ({ site }) => (!site.homepageHeaders.xContentTypeOptions ? [{ message: "The homepage response has no X-Content-Type-Options header." }] : []),
  },
  {
    id: "security.referrer-policy-missing",
    category: "SECURITY", severity: "LOW", effort: "LOW",
    title: "No Referrer-Policy header",
    why: "Without one, full page URLs (which can contain private data) may be sent to other sites you link to.",
    fix: "Send `Referrer-Policy: strict-origin-when-cross-origin`.",
    run: ({ site }) => (!site.homepageHeaders.referrerPolicy ? [{ message: "The homepage response has no Referrer-Policy header." }] : []),
  },

  // ---- Speed -----------------------------------------------------------
  {
    id: "speed.slow-response",
    category: "TECHNICAL", severity: "MEDIUM", effort: "HIGH",
    title: "Slow server response",
    why: "Time to first byte sets the floor for how fast anything else can load. Over ~800ms drags down every speed metric.",
    fix: "Add page caching or a CDN, and look for slow database queries or heavy server-side work on these pages.",
    run: ({ loaded }) => loaded.filter((p) => (p.ttfbMs ?? 0) > SLOW_TTFB_MS).map((p) => ({ pageUrl: p.url, message: `Server took ${p.ttfbMs}ms to start responding${(p.ttfbMs ?? 0) > VERY_SLOW_TTFB_MS ? " — very slow" : ""} (target: under ${SLOW_TTFB_MS}ms).`, details: { ttfbMs: p.ttfbMs } })),
  },
  {
    id: "speed.no-compression",
    category: "TECHNICAL", severity: "MEDIUM", effort: "LOW",
    title: "Text isn't compressed",
    why: "Compressing HTML with gzip or Brotli typically cuts its size by 70% or more.",
    fix: "Enable gzip/Brotli compression in your web server or CDN.",
    run: ({ loaded }) => loaded.filter((p) => p.htmlBytes > MIN_COMPRESSIBLE_BYTES && !p.headers.contentEncoding).map((p) => ({ pageUrl: p.url, message: `${Math.round(p.htmlBytes / 1024)}KB of HTML sent without compression.` })),
  },
  {
    id: "speed.render-blocking-scripts",
    category: "TECHNICAL", severity: "LOW", effort: "MEDIUM",
    title: "Render-blocking scripts in the head",
    why: "Scripts in <head> without async or defer stop the page from painting until they've downloaded and run.",
    fix: "Add `defer` (or `async`) to these scripts, or move them to the end of the body.",
    run: ({ loaded }) => loaded.filter((p) => p.scripts.renderBlocking >= 3).map((p) => ({ pageUrl: p.url, message: `${p.scripts.renderBlocking} scripts in <head> block rendering.` })),
  },
  {
    id: "speed.lcp",
    category: "TECHNICAL", severity: "MEDIUM", effort: "MEDIUM",
    title: "Slow Largest Contentful Paint",
    why: "LCP is how long the main content takes to appear. Above 2.5 seconds is “needs improvement” for Google's page-experience signals.",
    fix: "Preload the hero image or font, serve properly sized images, and cut server response time.",
    run: ({ lighthouse, homepage }) => {
      const lcp = lighthouse?.coreWebVitals.lcpMs;
      if (!lcp || lcp < CORE_WEB_VITALS_TARGETS.lcpMs) return [];
      return [{ pageUrl: homepage?.url, message: `LCP is ${(lcp / 1000).toFixed(1)}s on mobile (target: under 2.5s).`, details: { lcpMs: lcp, severity: lcp > 4000 ? "HIGH" : "MEDIUM" } }];
    },
  },
  {
    id: "speed.cls",
    category: "TECHNICAL", severity: "MEDIUM", effort: "MEDIUM",
    title: "Layout shifts while loading",
    why: "Content that jumps as the page loads makes people misclick. Google measures it as Cumulative Layout Shift; over 0.1 is a problem.",
    fix: "Set width and height on images and embeds, and reserve space for ads and late-loading content.",
    run: ({ lighthouse, homepage }) => {
      const cls = lighthouse?.coreWebVitals.clsScore;
      if (cls === null || cls === undefined || cls < CORE_WEB_VITALS_TARGETS.clsScore) return [];
      return [{ pageUrl: homepage?.url, message: `CLS is ${cls.toFixed(2)} (target: under 0.1).`, details: { cls } }];
    },
  },
  {
    id: "speed.blocking-time",
    category: "TECHNICAL", severity: "MEDIUM", effort: "HIGH",
    title: "Heavy JavaScript blocks interaction",
    why: "Total Blocking Time is the lab measure of how long the page is unresponsive while scripts run — the main predictor of poor Interaction to Next Paint.",
    fix: "Defer non-critical JavaScript, split large bundles, and remove third-party scripts you don't need.",
    run: ({ lighthouse, homepage }) => {
      const tbt = lighthouse?.coreWebVitals.tbtMs;
      if (!tbt || tbt < CORE_WEB_VITALS_TARGETS.tbtMs) return [];
      return [{ pageUrl: homepage?.url, message: `Total Blocking Time is ${Math.round(tbt)}ms (target: under 200ms).`, details: { tbtMs: tbt } }];
    },
  },
  {
    id: "speed.low-score",
    category: "TECHNICAL", severity: "HIGH", effort: "HIGH",
    title: "Low overall performance score",
    why: "A Lighthouse performance score under 50 means visitors on a typical phone wait a long time for the page to become usable.",
    fix: "Work through the specific speed findings above — images, JavaScript and server response usually account for most of the gap.",
    run: ({ lighthouse, homepage }) => (lighthouse?.performanceScore !== null && lighthouse?.performanceScore !== undefined && lighthouse.performanceScore < 50 ? [{ pageUrl: homepage?.url, message: `Mobile performance score is ${lighthouse.performanceScore}/100.` }] : []),
  },

  // ---- Mobile ----------------------------------------------------------
  {
    id: "mobile.viewport-missing",
    category: "MOBILE", severity: "HIGH", effort: "LOW",
    title: "Pages without a mobile viewport",
    why: "Without a viewport tag, phones render a zoomed-out desktop page. Google indexes the mobile version first.",
    fix: "Add `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">` to the <head>.",
    run: ({ indexable }) => indexable.filter((p) => !p.viewport || !/width\s*=\s*device-width/i.test(p.viewport)).map((p) => ({ pageUrl: p.url, message: p.viewport ? `Viewport is “${p.viewport}”, which isn't responsive.` : "No viewport meta tag." })),
  },
  {
    id: "mobile.tap-targets",
    category: "MOBILE", severity: "MEDIUM", effort: "MEDIUM",
    title: "Tap targets too small or too close",
    why: "Buttons and links smaller than about 48px are hard to hit on a phone.",
    fix: "Make interactive elements at least 48×48px with some spacing around them.",
    run: ({ lighthouse, homepage }) => (lighthouse && !lighthouse.mobileFriendliness.tapTargetsPassed ? [{ pageUrl: homepage?.url, message: "Some tap targets are too small or too close together on mobile." }] : []),
  },
  {
    id: "mobile.font-size",
    category: "MOBILE", severity: "MEDIUM", effort: "LOW",
    title: "Text too small on mobile",
    why: "Text under 16px forces visitors to pinch-zoom.",
    fix: "Use a base font size of at least 16px for body text.",
    run: ({ lighthouse, homepage }) => (lighthouse && !lighthouse.mobileFriendliness.fontSizePassed ? [{ pageUrl: homepage?.url, message: "Body text is smaller than the recommended minimum on mobile." }] : []),
  },

  // ---- Small technical hygiene ------------------------------------------
  {
    id: "technical.favicon-missing",
    category: "TECHNICAL", severity: "LOW", effort: "LOW",
    title: "No favicon",
    why: "The favicon appears next to your listing in mobile search results and in browser tabs.",
    fix: "Add a favicon and reference it with `<link rel=\"icon\" href=\"/favicon.ico\">`.",
    run: ({ homepage }) => (homepage && homepage.status === 200 && !homepage.hasFavicon ? [{ pageUrl: homepage.url, message: "The homepage doesn't declare a favicon." }] : []),
  },
  {
    id: "technical.charset-missing",
    category: "TECHNICAL", severity: "LOW", effort: "LOW",
    title: "No character encoding declared",
    why: "Without a declared encoding, browsers may guess wrong and show garbled text.",
    fix: "Add `<meta charset=\"utf-8\">` as the first tag in <head>.",
    run: ({ loaded }) => loaded.filter((p) => !p.charset).map((p) => ({ pageUrl: p.url, message: "No charset declared in the HTML or the Content-Type header." })),
  },
];
