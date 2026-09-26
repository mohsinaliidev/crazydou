import type { RedirectHop } from "./net/safe-fetch";

export interface PageImage {
  src: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  loading: string | null;
  hasSrcset: boolean;
  /** Filled in by the crawler's HEAD checks (a sample of images, not all). */
  sizeBytes?: number | null;
  contentType?: string | null;
}

export interface PageLink {
  href: string;
  text: string;
  rel: string[];
  target: string | null;
  internal: boolean;
}

export interface JsonLdBlock {
  types: string[];
  valid: boolean;
  error?: string;
}

export interface PageSignals {
  url: string;
  finalUrl: string;
  status: number | null;
  redirects: RedirectHop[];
  contentType: string | null;
  ttfbMs: number | null;
  htmlBytes: number;
  truncated: boolean;
  headers: {
    contentEncoding: string | null;
    cacheControl: string | null;
    xRobotsTag: string | null;
    lastModified: string | null;
  };
  /** Set when the fetch failed outright (DNS, TLS, timeout...) rather than returning a status. */
  fetchError: string | null;

  lang: string | null;
  charset: string | null;
  viewport: string | null;
  title: string | null;
  metaDescription: string | null;
  metaRobots: string | null;
  canonical: string | null;
  indexable: boolean;
  hasFavicon: boolean;

  /** Text of the first few H1/H2s, plus the order headings appear in (for skipped-level checks). */
  h1: string[];
  h2: string[];
  headingLevels: number[];
  headingCounts: { h1: number; h2: number; h3: number; h4: number; h5: number; h6: number };

  wordCount: number;
  /** Normalized-text fingerprint: identical hashes are exact duplicates. */
  textHash: string;
  /** Extracted main text (capped) — readability, keyword density and duplicate detection read this. */
  bodyText: string;

  og: Record<string, string>;
  twitter: Record<string, string>;
  hreflang: { lang: string; href: string }[];
  jsonLd: JsonLdBlock[];

  images: PageImage[];
  links: PageLink[];
  mixedContent: string[];
  scripts: { total: number; external: number; renderBlocking: number };

  /** Filled in after the crawl, from the link graph. */
  crawlDepth: number;
  inboundLinks: number;
}

export interface RobotsInfo {
  present: boolean;
  status: number | null;
  blocksAllCrawlers: boolean;
  blocksOurCrawler: boolean;
  sitemaps: string[];
  invalidLines: string[];
  /** Paths the file disallows that look important (home, blog, products...). */
  blockedImportantPaths: string[];
}

export interface SitemapInfo {
  found: boolean;
  /** Where we found it. */
  url: string | null;
  declaredInRobots: boolean;
  urlCount: number;
  problems: string[];
  /** Sampled URLs whose status wasn't a clean 200. */
  badUrls: { url: string; status: number | null; note: string }[];
  sampled: number;
  /** Crawled, indexable pages that the sitemap doesn't list. */
  missingFromSitemap: string[];
}

export interface TlsInfo {
  checked: boolean;
  valid: boolean | null;
  error: string | null;
  daysUntilExpiry: number | null;
  issuer: string | null;
  validTo: string | null;
}

export interface SiteSignals {
  origin: string;
  usesHttps: boolean;
  httpRedirectsToHttps: boolean | null;
  wwwCanonicalized: boolean | null;
  robots: RobotsInfo;
  sitemap: SitemapInfo;
  tls: TlsInfo;
  homepageHeaders: {
    strictTransportSecurity: string | null;
    contentSecurityPolicy: string | null;
    xFrameOptions: string | null;
    xContentTypeOptions: string | null;
    referrerPolicy: string | null;
  };
  externalLinkStatuses: { url: string; status: number | null; redirected: boolean }[];
  crawlLimit: number;
  /** True when the site had more pages than we were allowed to visit. */
  crawlTruncated: boolean;
}
