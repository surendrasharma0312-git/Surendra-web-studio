import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CUSTOM_SITE_ORIGIN,
  FAVICON_48_PATH,
  FAVICON_512_PATH,
  PRIMARY_SITE_ORIGIN,
  SITE_NAME,
  SOCIAL_SHARE_IMAGE_PATH,
  buildSeoMetadata,
  resolveSiteOrigin,
} from './seo';

test('resolveSiteOrigin defaults to surendra-web.ai.studio and supports optional surendrasharma.link custom domain', () => {
  assert.equal(resolveSiteOrigin(false, 'http://localhost:3000'), PRIMARY_SITE_ORIGIN);
  assert.equal(resolveSiteOrigin(false, 'https://surendra-web.ai.studio'), PRIMARY_SITE_ORIGIN);
  assert.equal(resolveSiteOrigin(true, 'http://localhost:3000'), CUSTOM_SITE_ORIGIN);
  assert.equal(resolveSiteOrigin(false, 'https://surendrasharma.link'), CUSTOM_SITE_ORIGIN);
  assert.equal(resolveSiteOrigin(false, 'https://www.surendrasharma.link'), CUSTOM_SITE_ORIGIN);
});

test('buildSeoMetadata produces full OpenGraph, Twitter, and canonical metadata on surendra-web.ai.studio', () => {
  const meta = buildSeoMetadata({
    title: 'Projects — Surendra Web Studio',
    description: 'Explore websites built by Surendra Web Studio.',
    pathname: '/projects',
    canonicalDomainConfigured: false,
    currentOrigin: 'http://localhost:3000',
  });

  assert.equal(meta.siteName, SITE_NAME);
  assert.equal(meta.canonicalUrl, 'https://surendra-web.ai.studio/projects');
  assert.equal(meta.ogUrl, 'https://surendra-web.ai.studio/projects');
  assert.equal(meta.ogImage, `https://surendra-web.ai.studio${SOCIAL_SHARE_IMAGE_PATH}`);
  assert.equal(meta.twitterImage, `https://surendra-web.ai.studio${SOCIAL_SHARE_IMAGE_PATH}`);
  assert.equal(meta.ogImageWidth, '816');
  assert.equal(meta.ogImageHeight, '816');
  assert.equal(meta.twitterCard, 'summary_large_image');
  assert.equal(meta.robots, 'index, follow');

  const noIndexMeta = buildSeoMetadata({
    title: 'Admin — Surendra Web Studio',
    description: 'Studio management portal.',
    pathname: '/admin',
    noIndex: true,
  });
  assert.equal(noIndexMeta.robots, 'noindex, nofollow');
});

test('index.html declares Google Search Site Name, multi-size SS monogram favicons, OpenGraph share image, and clean JSON-LD', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const flatHtml = html.replace(/\s+/g, ' ');
  const expectedShareUrl = `${PRIMARY_SITE_ORIGIN}${SOCIAL_SHARE_IMAGE_PATH}`;
  const expectedLogoUrl = `${PRIMARY_SITE_ORIGIN}${FAVICON_512_PATH}`;

  assert.match(flatHtml, /<title>Surendra Web Studio — Ideas Into Digital Experiences\.<\/title>/);
  assert.match(flatHtml, /<link rel="canonical" href="https:\/\/surendra-web\.ai\.studio\/" \/>/);
  assert.match(flatHtml, /<meta property="og:site_name" content="Surendra Web Studio" \/>/);
  assert.match(flatHtml, /<meta name="application-name" content="Surendra Web Studio" \/>/);
  assert.match(flatHtml, /<meta name="apple-mobile-web-app-title" content="Surendra Web Studio" \/>/);
  assert.ok(flatHtml.includes(`property="og:image" content="${expectedShareUrl}"`));
  assert.ok(flatHtml.includes(`property="og:image:secure_url" content="${expectedShareUrl}"`));
  assert.ok(flatHtml.includes(`name="twitter:image" content="${expectedShareUrl}"`));

  // Exact non-duplicate favicon declarations
  assert.ok(flatHtml.includes('<link rel="icon" href="/favicon.ico" sizes="any" />'));
  assert.ok(flatHtml.includes(`<link rel="icon" type="image/png" sizes="48x48" href="${FAVICON_48_PATH}" />`));
  assert.ok(flatHtml.includes('<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png" />'));
  assert.ok(flatHtml.includes('<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png" />'));
  assert.ok(flatHtml.includes(`<link rel="icon" type="image/png" sizes="512x512" href="${FAVICON_512_PATH}" />`));
  assert.ok(flatHtml.includes('<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />'));
  assert.ok(flatHtml.includes('<link rel="manifest" href="/site.webmanifest" />'));
  assert.ok(!flatHtml.includes('shortcut icon'), 'Avoid redundant shortcut icon link');
  assert.ok(!flatHtml.includes('favicon.svg'), 'No conflicting legacy SVG favicon link');

  const jsonLdMatch = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
  );
  assert.ok(jsonLdMatch, 'JSON-LD script must exist in index.html');
  const parsed = JSON.parse(jsonLdMatch[1]);
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.ok(Array.isArray(parsed['@graph']));

  const websiteNode = parsed['@graph'].find(
    (node: { '@type'?: string | string[] }) => node['@type'] === 'WebSite'
  );
  assert.ok(websiteNode, 'WebSite JSON-LD node must exist for Google Site Name');
  assert.equal(websiteNode.name, 'Surendra Web Studio');
  assert.deepEqual(websiteNode.alternateName, ['Surendra Studio', 'surendra-web.ai.studio']);
  assert.equal(websiteNode.url, 'https://surendra-web.ai.studio/');

  const orgNode = parsed['@graph'].find((node: { '@type'?: string | string[] }) =>
    Array.isArray(node['@type'])
      ? node['@type'].includes('Organization')
      : node['@type'] === 'Organization'
  );
  assert.ok(orgNode, 'Organization JSON-LD node must exist for Google Brand Logo');
  assert.equal(orgNode.name, 'Surendra Web Studio');
  assert.equal(orgNode.logo?.url, expectedLogoUrl);
  assert.equal(orgNode.logo?.width, 512);
  assert.equal(orgNode.logo?.height, 512);
});

test('all generated favicon assets exist in public/, legacy favicon.svg is removed, and robots/sitemap/manifest are consistent', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  for (const file of [
    'favicon.ico',
    'favicon-48x48.png',
    'favicon-96x96.png',
    'favicon-192x192.png',
    'favicon-512x512.png',
    'apple-touch-icon.png',
  ]) {
    assert.ok(fs.existsSync(path.join(publicDir, file)), `${file} must exist in public/`);
  }
  assert.equal(fs.existsSync(path.join(publicDir, 'favicon.svg')), false, 'legacy favicon.svg should be removed');

  const sitemap = fs.readFileSync(path.join(publicDir, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('<loc>https://surendra-web.ai.studio/</loc>'));
  assert.ok(!sitemap.includes('surendrasharma.link'));

  const robots = fs.readFileSync(path.join(publicDir, 'robots.txt'), 'utf8');
  assert.ok(robots.includes('Allow: /'));
  assert.ok(robots.includes('Sitemap: https://surendra-web.ai.studio/sitemap.xml'));
  assert.ok(!robots.includes('Disallow: /favicon'));

  const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'site.webmanifest'), 'utf8'));
  assert.equal(manifest.name, 'Surendra Web Studio');
  assert.equal(manifest.short_name, 'Surendra Web Studio');
  const iconSizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
  assert.deepEqual(iconSizes, ['48x48', '96x96', '192x192', '512x512']);
});
