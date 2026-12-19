"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createTranslator } from "next-intl";
import en from "../../../messages/en.json";
import ptBR from "../../../messages/pt-BR.json";

export const languages = [
  { locale: "en-US", label: "English (US)", flag: "us" },
  { locale: "pt-BR", label: "Português (Brasil)", flag: "br" },
] as const;

type Locale = (typeof languages)[number]["locale"];

function language(search: string) {
  const code = new URLSearchParams(search).get("lang")?.toLowerCase();
  const current = languages.find((item) => item.locale.toLowerCase() === code) ?? languages[0];
  const t = createTranslator({
    locale: current.locale,
    messages: current.locale === "pt-BR" ? ptBR : en,
  });

  return { t, current, href: (path: string) => path + search };
}

const LanguageContext = createContext<{
  value: ReturnType<typeof language>;
  selectLanguage: (locale: Locale) => void;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState(() => language(""));

  function syncLanguage() {
    const next = language(window.location.search);
    document.documentElement.lang = next.current.locale;
    setValue(next);
  }

  useEffect(() => {
    syncLanguage();
    window.addEventListener("popstate", syncLanguage);
    return () => window.removeEventListener("popstate", syncLanguage);
  }, []);

  function selectLanguage(locale: Locale) {
    if (locale === value.current.locale) return;
    const url = new URL(window.location.href);
    url.searchParams.set("lang", locale);
    window.history.replaceState(null, "", url);
    syncLanguage();
  }

  return (
    <LanguageContext value={{ value, selectLanguage }}>
      {children}
    </LanguageContext>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is required");
  return { ...context.value, selectLanguage: context.selectLanguage };
}
