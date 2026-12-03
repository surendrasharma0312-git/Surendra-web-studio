import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import { fetchPublishedProjects, fetchSiteContent } from '../lib/firestoreService';
import { DEFAULT_SITE_CONTENT, INITIAL_PROJECTS } from '../data/studioData';
import { TRANSLATIONS, type Translations } from '../data/translations';
import type { Language, PortfolioProject, SiteContentConfig, ThemeMode } from '../types';
import { applyBrowserTheme, resolveStoredTheme } from '../utils/browserTheme';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  siteContent: SiteContentConfig;
  refreshSiteContent: () => Promise<void>;
  projects: PortfolioProject[];
  refreshProjects: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function detectInitialTheme(): ThemeMode {
  try {
    return resolveStoredTheme(localStorage.getItem('sws-theme'));
  } catch {
    return 'dark';
  }
}

function detectInitialLanguage(): Language {
  try {
    const stored = localStorage.getItem('sws-lang');
    if (stored === 'en' || stored === 'hi') return stored;
  } catch {
    // fallback
  }
  return 'en';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(detectInitialTheme);
  const [language, setLanguageState] = useState<Language>(detectInitialLanguage);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(DEFAULT_SITE_CONTENT);
  const [projects, setProjects] = useState<PortfolioProject[]>(INITIAL_PROJECTS);

  useEffect(() => {
    applyBrowserTheme(theme);
    try {
      localStorage.setItem('sws-theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
    try {
      localStorage.setItem('sws-lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const refreshSiteContent = useCallback(async () => {
    const content = await fetchSiteContent();
    setSiteContent(content);
  }, []);

  const refreshProjects = useCallback(async () => {
    const list = await fetchPublishedProjects();
    setProjects(list);
  }, []);

  useEffect(() => {
    void refreshSiteContent();
    void refreshProjects();
  }, [refreshSiteContent, refreshProjects]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        language,
        setLanguage,
        t: TRANSLATIONS[language],
        user,
        authReady,
        isAdmin,
        signInWithGoogle,
        signOutUser,
        siteContent,
        refreshSiteContent,
        projects,
        refreshProjects,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
