import type { ThemeMode } from '../types';

export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: '#09090F',
  light: '#FAFAFC',
};

export interface BrowserThemeMetadata {
  themeColor: string;
  colorScheme: ThemeMode;
  appleStatusBarStyle: 'black-translucent' | 'default';
}

export function resolveStoredTheme(stored: string | null | undefined): ThemeMode {
  return stored === 'light' ? 'light' : 'dark';
}

export function getBrowserThemeMetadata(theme: ThemeMode): BrowserThemeMetadata {
  if (theme === 'light') {
    return {
      themeColor: THEME_COLORS.light,
      colorScheme: 'light',
      appleStatusBarStyle: 'default',
    };
  }
  return {
    themeColor: THEME_COLORS.dark,
    colorScheme: 'dark',
    appleStatusBarStyle: 'black-translucent',
  };
}

interface MinimalMetaElement {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
  removeAttribute?(name: string): void;
  remove(): void;
}

export interface MinimalDocumentLike<TMeta extends MinimalMetaElement = MinimalMetaElement> {
  documentElement: {
    classList: {
      toggle(token: string, force?: boolean): boolean;
    };
    style: {
      colorScheme: string;
    };
    dataset: Record<string, string | undefined>;
  };
  head: {
    appendChild(node: TMeta): unknown;
  } | null;
  querySelectorAll(selector: string): ArrayLike<TMeta>;
  createElement(tagName: 'meta'): TMeta;
}

function upsertMetaTag<TMeta extends MinimalMetaElement>(
  doc: MinimalDocumentLike<TMeta>,
  name: string,
  content: string
): void {
  const existing = Array.from(doc.querySelectorAll(`meta[name="${name}"]`));
  let primary = existing[0];

  if (!primary) {
    if (!doc.head) return;
    primary = doc.createElement('meta');
    primary.setAttribute('name', name);
    doc.head.appendChild(primary);
  } else {
    // Remove duplicate tags (e.g. media-scoped duplicates) so browsers read the active theme color unambiguously.
    for (let i = 1; i < existing.length; i += 1) {
      existing[i].remove();
    }
    if (primary.getAttribute('media') !== null) {
      if (primary.removeAttribute) {
        primary.removeAttribute('media');
      } else {
        primary.setAttribute('media', '');
      }
    }
  }

  primary.setAttribute('content', content);
}

export function applyBrowserTheme(
  theme: ThemeMode,
  doc: Document | MinimalDocumentLike | undefined = typeof document !== 'undefined' ? document : undefined
): BrowserThemeMetadata {
  const meta = getBrowserThemeMetadata(theme);
  if (!doc) return meta;

  const target = doc as MinimalDocumentLike;
  target.documentElement.classList.toggle('dark', theme === 'dark');
  target.documentElement.style.colorScheme = meta.colorScheme;
  target.documentElement.dataset.theme = theme;

  upsertMetaTag(target, 'theme-color', meta.themeColor);
  upsertMetaTag(target, 'color-scheme', meta.colorScheme);
  upsertMetaTag(target, 'apple-mobile-web-app-status-bar-style', meta.appleStatusBarStyle);
  upsertMetaTag(target, 'msapplication-navbutton-color', meta.themeColor);

  return meta;
}
