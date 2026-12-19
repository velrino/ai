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

function language(search: string) {
  const query = new URLSearchParams(search);
  const portuguese = query.get("lang")?.toLowerCase() === "pt-br";
  const locale = portuguese ? "pt-BR" : "en";
  const t = createTranslator({ locale, messages: portuguese ? ptBR : en });
  const otherLocale = portuguese ? "en" : "pt-BR";
  query.set("lang", otherLocale);

  return {
    t,
    locale,
    otherLocale,
    switchUrl: `?${query}`,
    href: (path: string) => path + search,
  };
}

const LanguageContext = createContext(language(""));

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState(() => language(""));
  useEffect(() => {
    const current = language(window.location.search);
    document.documentElement.lang = current.locale;
    setValue(current);
  }, []);

  return <LanguageContext value={value}>{children}</LanguageContext>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
