"use client";
import { useEffect, useRef, useState } from "react";
import {
  ChartCandlestick,
  Check,
  ChevronDown,
  ShieldCheck,
  Orbit,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "@/shared/components/ui/dialog";
import { createRegistry } from "@/lib/domains/registry";
import type { DomainId } from "@/shared/dashboard/types";
import { useLanguage } from "@/shared/language/language";
import { useDomain } from "./use-domain-data";

const icons = { crypto: ChartCandlestick, cve: ShieldCheck, universe: Orbit };
// Applying a context can replace the entire header before Radix restores focus.
let focusAfterSwitch: DomainId | null = null;

export function ContextSwitcherModal() {
  const { t, pushQuery } = useLanguage();
  const trigger = useRef<HTMLButtonElement>(null);
  const group = useRef<HTMLFieldSetElement>(null);
  const active = useDomain() ?? "crypto";
  const [selected, select] = useState<DomainId>(active);
  const [open, toggle] = useState(false);
  const domains = createRegistry(t);
  const Icon = icons[active];
  useEffect(() => {
    if (focusAfterSwitch !== active) return;
    focusAfterSwitch = null;
    trigger.current?.focus({ preventScroll: true });
  }, [active]);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) select(active);
        toggle(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          ref={trigger}
          data-context-trigger=""
          className="me-auto min-w-0 shrink px-2"
          aria-label={t("contexts.context") + ": " + domains[active].label}
        >
          <Icon className="hidden sm:block" />
          <span className="truncate">
            <span className="hidden @[550px]/content:inline">
              {t("contexts.context")}:{" "}
            </span>
            <span className="hidden @[440px]/content:inline">
              {domains[active].label}
            </span>
            <span className="@[440px]/content:hidden">
              {domains[active].label.split(" / ")[0]}
            </span>
          </span>
          <ChevronDown />
        </Button>
      </DialogTrigger>
      <DialogContent
        onOpenAutoFocus={(event) => {
          const checked =
            group.current?.querySelector<HTMLInputElement>("input:checked");
          if (checked) {
            event.preventDefault();
            checked.focus();
          }
        }}
        aria-modal="true"
        className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
      >
        <div className="space-y-1.5 pe-6">
          <DialogTitle>{t("contexts.choose")}</DialogTitle>
          <DialogDescription>{t("contexts.hint")}</DialogDescription>
        </div>
        <fieldset ref={group} className="space-y-2">
          <legend className="sr-only">{t("contexts.context")}</legend>
          {Object.values(domains).map(({ id, label, description }) => {
            const Symbol = icons[id];
            return (
              <label
                key={id}
                className="relative flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:bg-muted/60 has-checked:border-primary has-checked:bg-muted/60 has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <input
                  type="radio"
                  className="sr-only"
                  name="domain"
                  value={id}
                  checked={selected === id}
                  onChange={() => select(id)}
                />
                <Symbol className="size-5 shrink-0" />
                <span className="flex-1">
                  <span className="text-sm font-semibold">{label}</span>
                  {active === id && (
                    <span className="ms-2 inline-block rounded bg-background px-1.5 py-0.5 text-xs text-muted-foreground ring-1 ring-border">
                      {t("contexts.current")}
                    </span>
                  )}
                  <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                    {description}
                  </span>
                </span>
                {selected === id && <Check className="size-4" />}
              </label>
            );
          })}
        </fieldset>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("contexts.cancel")}</Button>
          </DialogClose>
          <Button
            onClick={() => {
              if (selected !== active) {
                focusAfterSwitch = selected;
                window.scrollTo({top:0,behavior:"instant"});
                pushQuery("domain", selected);
              }
              toggle(false);
            }}
          >
            {t("contexts.apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
