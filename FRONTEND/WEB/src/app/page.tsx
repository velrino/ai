"use client"

import { useEffect, useState } from "react"
import { createTranslator } from "next-intl"
import { Button } from "@/components/ui/button"
import en from "../../messages/en.json"
import ptBR from "../../messages/pt-BR.json"

export default function Home() {
  const [search, setSearch] = useState("")
  useEffect(() => {
    setSearch(window.location.search)
  }, [])

  const query = new URLSearchParams(search)
  const english = query.get("lang")?.toLowerCase() !== "pt-br"
  const locale = english ? "en" : "pt-BR"
  const t = createTranslator({ locale, messages: english ? en : ptBR })
  const otherLocale = english ? "pt-BR" : "en"
  query.set("lang", otherLocale)

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-4xl font-semibold tracking-tight">{t("title")}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Button asChild variant="outline">
        <a href={`?${query}`} lang={otherLocale}>
          {english ? "Português (Brasil)" : "English"}
        </a>
      </Button>
    </main>
  )
}
