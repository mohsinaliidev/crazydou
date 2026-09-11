export interface PexelsPhoto {
  id: number;
  src: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * Server-only Pexels client. PEXELS_API_KEY never reaches the client —
 * no NEXT_PUBLIC_ prefix, no client component ever imports this file.
 * See skills/security-secrets/SKILL.md.
 *
 * Callers must treat a null return as expected, not exceptional — the
 * homepage renders correctly with a local fallback when Pexels is
 * unconfigured, rate-limited, or unreachable.
 */
export async function searchPexelsPhoto(query: string): Promise<PexelsPhoto | null> {
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`,
      {
        headers: { Authorization: apiKey },
        next: { revalidate: 60 * 60 * 24 },
      },
    );
    if (!response.ok) return null;

    const data = (await response.json()) as {
      photos: { id: number; src: { large: string }; alt: string | null; width: number; height: number }[];
    };
    const photo = data.photos[0];
    if (!photo) return null;

    return {
      id: photo.id,
      src: photo.src.large,
      alt: photo.alt || query,
      width: photo.width,
      height: photo.height,
    };
  } catch {
    return null;
  }
}
