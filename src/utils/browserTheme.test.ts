import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_COLORS,
  applyBrowserTheme,
  getBrowserThemeMetadata,
  resolveStoredTheme,
  type MinimalDocumentLike,
} from './browserTheme';

function createMockDocument(initialMetas: Array<{ name: string; content: string; media?: string }> = []) {
  const classes = new Set<string>();
  const metas: Array<{
    attrs: Record<string, string>;
    getAttribute(name: string): string | null;
    setAttribute(name: string, value: string): void;
    remove(): void;
  }> = [];

  const makeMeta = (initial: Record<string, string> = {}) => {
    const node = {
      attrs: { ...initial },
      getAttribute(name: string) {
        return name in node.attrs ? node.attrs[name] : null;
      },
      setAttribute(name: string, value: string) {
        node.attrs[name] = value;
      },
      remove() {
        const idx = metas.indexOf(node);
        if (idx >= 0) metas.splice(idx, 1);
      },
    };
    return node;
  };

  for (const m of initialMetas) {
    const attrs: Record<string, string> = { name: m.name, content: m.content };
    if (m.media !== undefined) attrs.media = m.media;
    metas.push(makeMeta(attrs));
  }

  const doc: MinimalDocumentLike = {
    documentElement: {
      classList: {
        toggle(token: string, force?: boolean) {
          const shouldHave = force === undefined ? !classes.has(token) : force;
          if (shouldHave) classes.add(token);
          else classes.delete(token);
          return shouldHave;
        },
      },
      style: { colorScheme: '' },
      dataset: {},
    },
    head: {
      appendChild(node) {
        metas.push(node as (typeof metas)[number]);
      },
    },
    querySelectorAll(selector: string) {
      const match = selector.match(/^meta\[name="(.+)"\]$/);
      if (!match) return [];
      const targetName = match[1];
      return metas.filter((m) => m.attrs.name === targetName);
    },
    createElement() {
      return makeMeta();
    },
  };

  return { doc, classes, metas };
}

test('resolveStoredTheme defaults to dark and respects light preference', () => {
  assert.equal(resolveStoredTheme(null), 'dark');
  assert.equal(resolveStoredTheme(undefined), 'dark');
  assert.equal(resolveStoredTheme('dark'), 'dark');
  assert.equal(resolveStoredTheme('invalid'), 'dark');
  assert.equal(resolveStoredTheme('light'), 'light');
});

test('getBrowserThemeMetadata maps dark and light themes to exact studio palette colors', () => {
  const dark = getBrowserThemeMetadata('dark');
  assert.equal(dark.themeColor, '#09090F');
  assert.equal(dark.colorScheme, 'dark');
  assert.equal(dark.appleStatusBarStyle, 'black-translucent');

  const light = getBrowserThemeMetadata('light');
  assert.equal(light.themeColor, '#FAFAFC');
  assert.equal(light.colorScheme, 'light');
  assert.equal(light.appleStatusBarStyle, 'default');
});

test('applyBrowserTheme syncs dark and light metadata and deduplicates theme-color tags', () => {
  const { doc, classes, metas } = createMockDocument([
    { name: 'theme-color', content: '#FFFFFF', media: '(prefers-color-scheme: light)' },
    { name: 'theme-color', content: '#000000', media: '(prefers-color-scheme: dark)' },
    { name: 'color-scheme', content: 'dark light' },
  ]);

  applyBrowserTheme('dark', doc);
  assert.equal(classes.has('dark'), true);
  assert.equal(doc.documentElement.style.colorScheme, 'dark');
  assert.equal(doc.documentElement.dataset.theme, 'dark');

  const darkThemeMetas = metas.filter((m) => m.attrs.name === 'theme-color');
  assert.equal(darkThemeMetas.length, 1);
  assert.equal(darkThemeMetas[0].attrs.content, THEME_COLORS.dark);
  assert.equal(metas.find((m) => m.attrs.name === 'color-scheme')?.attrs.content, 'dark');

  applyBrowserTheme('light', doc);
  assert.equal(classes.has('dark'), false);
  assert.equal(doc.documentElement.style.colorScheme, 'light');
  assert.equal(doc.documentElement.dataset.theme, 'light');
  assert.equal(metas.find((m) => m.attrs.name === 'theme-color')?.attrs.content, THEME_COLORS.light);
  assert.equal(metas.find((m) => m.attrs.name === 'color-scheme')?.attrs.content, 'light');
  assert.equal(
    metas.find((m) => m.attrs.name === 'apple-mobile-web-app-status-bar-style')?.attrs.content,
    'default'
  );
});
