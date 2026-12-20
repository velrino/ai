"use client";

import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { languages, useLanguage } from "./language";

function Flag({ code, size }: { code: string; size: number }) {
  return (
    <Image
      src={`${process.env.NEXT_PUBLIC_BASE_PATH}/resources/flags/${code}.svg`}
      alt=""
      width={size}
      height={size}
      unoptimized
      className="rounded-full ring-1 ring-border"
    />
  );
}

export function LanguageSwitch() {
  const { t, current, selectLanguage } = useLanguage();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 gap-2 px-2"
          aria-label={`${t("chooseLanguage")} — ${current.label}`}
        >
          <Flag code={current.flag} size={22} />
          <span className="hidden uppercase sm:inline">{current.locale}</span>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-5 rounded-xl p-5 sm:max-w-sm" aria-describedby={undefined}>
        <DialogTitle className="pe-8">{t("chooseLanguage")}</DialogTitle>
        <div className="grid gap-2">
          {languages.map(({ locale, flag, label }) => {
            const selected = current.locale === locale;
            return (
              <DialogClose asChild key={locale}>
                <Button
                  lang={locale}
                  aria-pressed={selected}
                  variant={selected ? "secondary" : "ghost"}
                  className="h-14 w-full justify-start gap-3 px-3"
                  onClick={() => selectLanguage(locale)}
                >
                  <Flag code={flag} size={28} />
                  {label}
                  {selected && <Check className="ms-auto" />}
                </Button>
              </DialogClose>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
