/** Hosts that often serve images from addresses with no file extension. */
const HOSTS_WITHOUT_EXTENSIONS = [
  'images.theconversation.com',
  'media.guim.co.uk',
  'imageio.forbes.com',
  'abc-cdn.net.au',
  'googleusercontent.com',
  'wp.com',
  'wordpress.com',
  'cloudfront.net',
  'amazonaws.com',
  'cosmosmagazine.com',
  'forbesimg.com',
  'oceanographicmagazine.com',
];

/** Hosts (and their subdomains) that never serve an article photo. */
const BLOCKED_HOSTS = [
  'counter.theconversation.com',
  'stats.wp.com',
  'pixel.wp.com',
  'doubleclick.net',
  'google.com',
];

const IMAGE_EXTENSION = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i;

/** Subdomains such as `ads.example.com` or `analytics.example.com`. */
const BLOCKED_SUBDOMAIN = /^(ad|ads|adserver|analytics|beacon|pixel|tracking)$/;

/** File names used by tracking pixels and empty stand-ins. */
const BLOCKED_FILE_NAME =
  /^(1x1|analytics|beacon|blank|count|pixel|placeholder|tracking|transparent)\.(gif|jpg|jpeg|png|svg|webp)$/;

/**
 * Adverts and page furniture. Compared against whole words of the path, so
 * "ad" does not match "uploads" and "icon" does not match "silicon".
 */
const UNWANTED_WORD =
  /^(ad|ads|advert|adverts|advertisement|advertisements|icon|icons|favicon|logo|logos|avatar|avatars|gravatar|banner|banners|button|buttons)\d*$/;

function isHostOrSubdomain(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

/** Whether a media item's image address looks like a photo worth showing. */
export function isValidImageUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return false;
  }

  const hostname = parsed.hostname.toLowerCase();
  const path = parsed.pathname.toLowerCase();

  if (BLOCKED_HOSTS.some((host) => isHostOrSubdomain(hostname, host))) {
    return false;
  }
  if (hostname.split('.').slice(0, -2).some((label) => BLOCKED_SUBDOMAIN.test(label))) {
    return false;
  }
  if (isHostOrSubdomain(hostname, 'facebook.com') && path === '/tr') {
    return false;
  }
  if (BLOCKED_FILE_NAME.test(path.slice(path.lastIndexOf('/') + 1))) {
    return false;
  }
  if (path.split(/[/._-]+/).some((word) => UNWANTED_WORD.test(word))) {
    return false;
  }

  return (
    IMAGE_EXTENSION.test(url) ||
    HOSTS_WITHOUT_EXTENSIONS.some((host) => isHostOrSubdomain(hostname, host))
  );
}
