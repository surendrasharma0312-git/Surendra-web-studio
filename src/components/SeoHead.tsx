import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { buildSeoMetadata } from '../utils/seo';

interface SeoHeadProps {
  title: string;
  description: string;
  noIndex?: boolean;
}

export function SeoHead({ title, description, noIndex = false }: SeoHeadProps) {
  const location = useLocation();
  const { siteContent } = useApp();

  useEffect(() => {
    const resolved = buildSeoMetadata({
      title,
      description,
      pathname: location.pathname,
      noIndex,
      canonicalDomainConfigured: siteContent.canonicalDomainConfigured,
      currentOrigin: window.location.origin,
    });

    document.title = resolved.title;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        const [k, v] = attr.split('=');
        el.setAttribute(k, v);
        document.head.appendChild(el);
      }
      el.content = value;
    };

    setMeta('meta[name="description"]', 'name=description', resolved.description);
    setMeta('meta[property="og:site_name"]', 'property=og:site_name', resolved.siteName);
    setMeta('meta[property="og:title"]', 'property=og:title', resolved.title);
    setMeta('meta[property="og:description"]', 'property=og:description', resolved.description);
    setMeta('meta[property="og:url"]', 'property=og:url', resolved.ogUrl);
    setMeta('meta[property="og:image"]', 'property=og:image', resolved.ogImage);
    setMeta('meta[property="og:image:secure_url"]', 'property=og:image:secure_url', resolved.ogImage);
    setMeta('meta[property="og:image:width"]', 'property=og:image:width', resolved.ogImageWidth);
    setMeta('meta[property="og:image:height"]', 'property=og:image:height', resolved.ogImageHeight);
    setMeta('meta[property="og:image:alt"]', 'property=og:image:alt', resolved.ogImageAlt);
    setMeta('meta[name="twitter:card"]', 'name=twitter:card', resolved.twitterCard);
    setMeta('meta[name="twitter:title"]', 'name=twitter:title', resolved.title);
    setMeta('meta[name="twitter:description"]', 'name=twitter:description', resolved.description);
    setMeta('meta[name="twitter:image"]', 'name=twitter:image', resolved.twitterImage);
    setMeta('meta[name="twitter:image:alt"]', 'name=twitter:image:alt', resolved.twitterImageAlt);
    setMeta('meta[name="robots"]', 'name=robots', resolved.robots);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = resolved.canonicalUrl;
  }, [title, description, noIndex, location.pathname, siteContent.canonicalDomainConfigured]);

  return null;
}
