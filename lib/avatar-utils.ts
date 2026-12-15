const ALLOWED_AVATAR_HOST_SUFFIXES = [
  'scholar.googleusercontent.com',
  'scholar.google.com',
  'googleusercontent.com',
  'gravatar.com',
  'avatarapi.com',
  'api.dicebear.com',
  'ui-avatars.com',
  'graph.microsoft.com',
  'wp.com',
] as const;

const SCHOLAR_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
const IPV4_PATTERN = /^\d{1,3}(?:\.\d{1,3}){3}$/;

/** Strip academic titles and honorifics before matching or generating avatar initials. */
export function cleanName(name: string): string {
  return name
    .replace(/^(dr\.|dr|professor|prof\.|prof|mr\.|mr|mrs\.|mrs|ms\.|ms|mx\.|mx)\s+/i, '')
    .trim();
}

/** Validate a Google Scholar author identifier against safe URL path characters. */
export function validateScholarId(scholarId: string | null): string | null {
  if (!scholarId) return null;
  if (!SCHOLAR_ID_PATTERN.test(scholarId)) {
    return null;
  }
  return scholarId;
}

function isHostAllowed(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === 'localhost' || lower.endsWith('.local') || lower.includes(':')) {
    return false;
  }
  if (IPV4_PATTERN.test(lower)) {
    return false;
  }
  return ALLOWED_AVATAR_HOST_SUFFIXES.some(
    (allowed) => lower === allowed || lower.endsWith(`.${allowed}`),
  );
}

/** Validate an upstream avatar image URL is HTTPS, non-traversal, and on a trusted host. */
export function isAllowedAvatarImageUrl(imageUrl: string): string | null {
  if (!imageUrl || imageUrl.includes('/../') || /\/%2e%2e\//i.test(imageUrl)) {
    return null;
  }

  try {
    const url = new URL(imageUrl);
    if (url.protocol !== 'https:') {
      return null;
    }
    if (!isHostAllowed(url.hostname)) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}
