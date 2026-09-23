/**
 * Generates JSON-LD structured data. Pure templating against the
 * schema.org vocabulary — no AI or external API involved, and no
 * dependency on Google's (non-public) Rich Results Test API. Validation
 * is a structural check against required fields per type, not a live
 * call to Google.
 */

export type SchemaType =
  | "LocalBusiness"
  | "Organization"
  | "WebPage"
  | "Article"
  | "Product"
  | "FAQPage"
  | "HowTo"
  | "Review"
  | "BreadcrumbList"
  | "Service";

interface JsonLd {
  "@context": "https://schema.org";
  "@type": string;
  [key: string]: unknown;
}

export function buildOrganizationSchema(input: {
  name: string;
  url: string;
  logoUrl?: string;
  sameAs?: string[];
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    url: input.url,
    ...(input.logoUrl ? { logo: input.logoUrl } : {}),
    ...(input.sameAs?.length ? { sameAs: input.sameAs } : {}),
  };
}

export function buildLocalBusinessSchema(input: {
  name: string;
  url: string;
  telephone?: string;
  address?: { streetAddress: string; addressLocality: string; addressCountry: string };
  geo?: { latitude: number; longitude: number };
  openingHours?: string[];
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: input.name,
    url: input.url,
    ...(input.telephone ? { telephone: input.telephone } : {}),
    ...(input.address
      ? {
          address: {
            "@type": "PostalAddress",
            ...input.address,
          },
        }
      : {}),
    ...(input.geo
      ? { geo: { "@type": "GeoCoordinates", ...input.geo } }
      : {}),
    ...(input.openingHours?.length ? { openingHoursSpecification: input.openingHours } : {}),
  };
}

export function buildWebPageSchema(input: {
  url: string;
  title: string;
  description?: string;
  datePublished?: string;
  dateModified?: string;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: input.url,
    name: input.title,
    ...(input.description ? { description: input.description } : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  };
}

export function buildArticleSchema(input: {
  url: string;
  headline: string;
  imageUrl?: string;
  authorName?: string;
  publisherName?: string;
  datePublished?: string;
  dateModified?: string;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    mainEntityOfPage: input.url,
    ...(input.imageUrl ? { image: [input.imageUrl] } : {}),
    ...(input.authorName ? { author: { "@type": "Person", name: input.authorName } } : {}),
    ...(input.publisherName
      ? { publisher: { "@type": "Organization", name: input.publisherName } }
      : {}),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
  };
}

export function buildFaqSchema(input: { qa: { question: string; answer: string }[] }): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: input.qa.map((pair) => ({
      "@type": "Question",
      name: pair.question,
      acceptedAnswer: { "@type": "Answer", text: pair.answer },
    })),
  };
}

export function buildHowToSchema(input: {
  name: string;
  steps: { name: string; text: string }[];
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: input.name,
    step: input.steps.map((step) => ({
      "@type": "HowToStep",
      name: step.name,
      text: step.text,
    })),
  };
}

export function buildBreadcrumbSchema(input: { items: { name: string; url: string }[] }): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildServiceSchema(input: {
  name: string;
  providerName: string;
  areaServed?: string;
  description?: string;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    provider: { "@type": "Organization", name: input.providerName },
    ...(input.areaServed ? { areaServed: input.areaServed } : {}),
    ...(input.description ? { description: input.description } : {}),
  };
}

const REQUIRED_FIELDS: Record<SchemaType, string[]> = {
  LocalBusiness: ["name", "url"],
  Organization: ["name", "url"],
  WebPage: ["url", "name"],
  Article: ["headline", "mainEntityOfPage"],
  Product: ["name"],
  FAQPage: ["mainEntity"],
  HowTo: ["name", "step"],
  Review: ["itemReviewed", "reviewRating"],
  BreadcrumbList: ["itemListElement"],
  Service: ["name", "provider"],
};

/**
 * Structural validation only: confirms required fields are present for the
 * declared @type. This is NOT equivalent to Google's Rich Results Test
 * (which also checks live rendering and eligibility) — there is no public
 * API for that, so this checks what a JSON-LD document control we do
 * have full information about.
 */
export function validateSchema(jsonLd: JsonLd): { valid: boolean; missingFields: string[] } {
  const type = jsonLd["@type"] as SchemaType;
  const required = REQUIRED_FIELDS[type] ?? [];
  const missingFields = required.filter((field) => !(field in jsonLd));
  return { valid: missingFields.length === 0, missingFields };
}
