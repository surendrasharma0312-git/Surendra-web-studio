export const SITE_NAME = 'Surendra Web Studio';
export const SITE_SHORT_NAME = 'Surendra Web Studio';
export const PRIMARY_SITE_ORIGIN = 'https://surendra-web.ai.studio';
export const CUSTOM_SITE_ORIGIN = 'https://surendrasharma.link';
export const FAVICON_48_PATH = '/favicon-48x48.png';
export const FAVICON_512_PATH = '/favicon-512x512.png';
export const SOCIAL_SHARE_IMAGE_PATH = '/assets/aistudio/IMG_20261202_064440_5210f73a.png';
export const SOCIAL_SHARE_IMAGE_WIDTH = 816;
export const SOCIAL_SHARE_IMAGE_HEIGHT = 816;
export const SOCIAL_SHARE_IMAGE_ALT =
  'Surendra Web Studio — Ideas Into Digital Experiences.';

export interface SeoMetadataInput {
  title: string;
  description: string;
  pathname: string;
  noIndex?: boolean;
  canonicalDomainConfigured?: boolean;
  currentOrigin?: string;
}

export interface ResolvedSeoMetadata {
  title: string;
  description: string;
  siteName: string;
  robots: string;
  canonicalUrl: string;
  ogUrl: string;
  ogImage: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogImageAlt: string;
  twitterCard: 'summary_large_image';
  twitterImage: string;
  twitterImageAlt: string;
}

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.startsWith('/') ? pathname : `/${pathname}`;
}

export function resolveSiteOrigin(
  canonicalDomainConfigured: boolean,
  currentOrigin?: string
): string {
  if (canonicalDomainConfigured) {
    return CUSTOM_SITE_ORIGIN;
  }
  if (currentOrigin && /^https?:\/\//i.test(currentOrigin)) {
    try {
      const parsed = new URL(currentOrigin);
      if (parsed.hostname === 'surendrasharma.link' || parsed.hostname === 'www.surendrasharma.link') {
        return CUSTOM_SITE_ORIGIN;
      }
    } catch {
      return PRIMARY_SITE_ORIGIN;
    }
  }
  return PRIMARY_SITE_ORIGIN;
}

export function buildSeoMetadata(input: SeoMetadataInput): ResolvedSeoMetadata {
  const origin = resolveSiteOrigin(
    input.canonicalDomainConfigured ?? false,
    input.currentOrigin
  );
  const path = normalizePathname(input.pathname);
  const canonicalUrl = `${origin}${path}`;
  const shareImageUrl = `${origin}${SOCIAL_SHARE_IMAGE_PATH}`;

  return {
    title: input.title,
    description: input.description,
    siteName: SITE_NAME,
    robots: input.noIndex ? 'noindex, nofollow' : 'index, follow',
    canonicalUrl,
    ogUrl: canonicalUrl,
    ogImage: shareImageUrl,
    ogImageWidth: String(SOCIAL_SHARE_IMAGE_WIDTH),
    ogImageHeight: String(SOCIAL_SHARE_IMAGE_HEIGHT),
    ogImageAlt: SOCIAL_SHARE_IMAGE_ALT,
    twitterCard: 'summary_large_image',
    twitterImage: shareImageUrl,
    twitterImageAlt: SOCIAL_SHARE_IMAGE_ALT,
  };
}
