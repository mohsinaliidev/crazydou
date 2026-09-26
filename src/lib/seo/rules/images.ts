import { isGenericFileName } from "../images";
import { short, type Rule } from "./types";

const GENERIC_ALT = new Set(["image", "img", "photo", "picture", "pic", "graphic", "banner", "logo", "icon", "thumbnail", "untitled", "image1", "photo1"]);
const FILENAME_LIKE = /\.(jpe?g|png|gif|webp|avif|svg)$|^(img|dsc|image)[-_ ]?\d+/i;
const OVERSIZED_BYTES = 200 * 1024;
const LEGACY_FORMAT_MIN_BYTES = 60 * 1024;

const kb = (bytes: number) => `${Math.round(bytes / 1024)}KB`;

export const imageRules: Rule[] = [
  {
    id: "images.alt-missing",
    category: "IMAGES", severity: "HIGH", effort: "LOW",
    title: "Images without alt text",
    why: "Alt text is how search engines and screen readers understand an image. Missing alt text loses image-search traffic and fails accessibility.",
    fix: "Add a short description of what's in each image (under 125 characters). Use alt=\"\" only for purely decorative images. We can write these by looking at the image.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const bad = p.images.filter((i) => i.alt === null);
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} image${bad.length === 1 ? " has" : "s have"} no alt attribute, e.g. ${short(bad[0].src)}.`, details: { images: bad.slice(0, 20).map((i) => i.src) } }] : [];
      }),
  },
  {
    id: "images.alt-generic",
    category: "IMAGES", severity: "MEDIUM", effort: "LOW",
    title: "Generic or filename alt text",
    why: "Alt text like “image” or “IMG_1234.jpg” tells nobody anything.",
    fix: "Describe the image's content and, where natural, its relevance to the page.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const bad = p.images.filter((i) => i.alt && (GENERIC_ALT.has(i.alt.trim().toLowerCase()) || FILENAME_LIKE.test(i.alt.trim())));
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} image${bad.length === 1 ? " uses" : "s use"} generic alt text like “${bad[0].alt}”.`, details: { images: bad.slice(0, 20).map((i) => i.src) } }] : [];
      }),
  },
  {
    id: "images.alt-long",
    category: "IMAGES", severity: "LOW", effort: "LOW",
    title: "Very long alt text",
    why: "Alt text over ~125 characters is cut off by screen readers and reads as keyword stuffing.",
    fix: "Shorten alt text to a concise description.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const bad = p.images.filter((i) => (i.alt?.length ?? 0) > 125);
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} image${bad.length === 1 ? " has" : "s have"} alt text over 125 characters.` }] : [];
      }),
  },
  {
    id: "images.oversized",
    category: "IMAGES", severity: "MEDIUM", effort: "MEDIUM",
    title: "Oversized images",
    why: "Heavy images are the most common reason pages load slowly — hurting rankings and losing visitors.",
    fix: "Resize images to the size they're displayed at and compress them (or convert to WebP/AVIF).",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const bad = p.images.filter((i) => (i.sizeBytes ?? 0) > OVERSIZED_BYTES);
        return bad.length
          ? [{ pageUrl: p.url, message: `${bad.length} image${bad.length === 1 ? " is" : "s are"} over ${kb(OVERSIZED_BYTES)}; the largest is ${kb(Math.max(...bad.map((i) => i.sizeBytes ?? 0)))} (${short(bad.sort((a, b) => (b.sizeBytes ?? 0) - (a.sizeBytes ?? 0))[0].src)}).`, details: { images: bad.slice(0, 10).map((i) => ({ src: i.src, bytes: i.sizeBytes })) } }]
          : [];
      }),
  },
  {
    id: "images.no-dimensions",
    category: "IMAGES", severity: "MEDIUM", effort: "LOW",
    title: "Images without width and height",
    why: "Without dimensions the browser can't reserve space, so the page jumps as images load — a Core Web Vitals (CLS) problem.",
    fix: "Add width and height attributes to every <img> (the CSS can still make them responsive).",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const bad = p.images.filter((i) => !i.width || !i.height);
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} image${bad.length === 1 ? " has" : "s have"} no width/height, e.g. ${short(bad[0].src)}.` }] : [];
      }),
  },
  {
    id: "images.legacy-format",
    category: "IMAGES", severity: "LOW", effort: "MEDIUM",
    title: "Large images in old formats",
    why: "WebP and AVIF are typically 25–50% smaller than JPEG and PNG at the same quality.",
    fix: "Serve WebP or AVIF (with a fallback if you need one) for larger images.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const bad = p.images.filter((i) => (i.sizeBytes ?? 0) > LEGACY_FORMAT_MIN_BYTES && /image\/(jpeg|png)/.test(i.contentType ?? ""));
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} image${bad.length === 1 ? "" : "s"} over ${kb(LEGACY_FORMAT_MIN_BYTES)} still use JPEG/PNG.` }] : [];
      }),
  },
  {
    id: "images.not-lazy",
    category: "IMAGES", severity: "LOW", effort: "LOW",
    title: "Below-the-fold images aren't lazy-loaded",
    why: "Loading every image up front slows the first paint. Deferring the ones off-screen makes the page feel faster.",
    fix: "Add loading=\"lazy\" to images that aren't visible on first load (not the hero image).",
    run: ({ indexable }) =>
      indexable.flatMap((p) => (p.images.length > 4 && !p.images.some((i) => i.loading === "lazy") ? [{ pageUrl: p.url, message: `${p.images.length} images and none use loading="lazy".` }] : [])),
  },
  {
    id: "images.generic-filename",
    category: "IMAGES", severity: "LOW", effort: "LOW",
    title: "Generic image file names",
    why: "Descriptive file names (blue-plumbing-tools.jpg) give search engines an extra hint about the image.",
    fix: "Rename files to describe their content, using hyphens between words.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const bad = p.images.filter((i) => { try { return isGenericFileName(i.src); } catch { return false; } });
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} image${bad.length === 1 ? " has a" : "s have"} generic file name${bad.length === 1 ? "" : "s"}, e.g. ${short(bad[0].src)}.` }] : [];
      }),
  },
];
