"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/shared/language/language";
import { BitcoinStack } from "../bitcoin-stack";

export function SiteHomePage() {
  const { t, href } = useLanguage();
  return (
    <>
      <SiteHeader showLogin />
      <main className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-6xl items-center gap-8 px-6 py-10 sm:px-8 md:grid-cols-[1.25fr_1fr] md:pb-28">
        <div>
          <h1 className="text-[clamp(2.25rem,5.4vw,4.4rem)] leading-[1.06] font-semibold tracking-[-0.06em]">
            {t("hero")}
            <br />
            <span className="text-orange-600">{t("accent")}</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            {t("description")}
          </p>
          <Button asChild className="mt-8 h-11 px-5">
            <Link href={href("/admin/")}>
              {t("preview")} <ArrowRight />
            </Link>
          </Button>
        </div>
        <BitcoinStack />
      </main>
    </>
  );
}
