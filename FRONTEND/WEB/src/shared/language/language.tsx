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

const translators = {
  "en-US": createTranslator({ locale: "en-US", messages: en }),
  "pt-BR": createTranslator({ locale: "pt-BR", messages: ptBR }),
};

function language(search: string | null) {
  const code = new URLSearchParams(search ?? "").get("lang")?.toLowerCase();
  const current =
    languages.find((item) => item.locale.toLowerCase() === code) ??
    languages[0];
  const t = translators[current.locale];
  return { t, current, search, href: (path: string) => path + (search ?? "") };
}

const LanguageContext = createContext<{
  value: ReturnType<typeof language>;
  replaceQuery: (key: string, value: string) => void;
  pushQuery: (key: string, value: string) => void;
  selectLanguage: (locale: Locale) => void;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState(() => language(null));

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

  function pushQuery(key: string, value: string) {
    const url = new URL(window.location.href);
    url.searchParams.set(key, value);
    window.history.pushState(null, "", url);
    syncLanguage();
  }

  function replaceQuery(key: string, next: string) {
    const url = new URL(window.location.href);
    url.searchParams.set(key, next);
    window.history.replaceState(null, "", url);
    syncLanguage();
  }

  function selectLanguage(locale: Locale) {
    if (locale !== value.current.locale) replaceQuery("lang", locale);
  }
  return (
    <LanguageContext value={{ value, selectLanguage, pushQuery, replaceQuery }}>
      {children}
    </LanguageContext>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is required");
  return {
    ...context.value,
    pushQuery: context.pushQuery,
    replaceQuery: context.replaceQuery,
    selectLanguage: context.selectLanguage,
  };
}
