"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/shared/components/ui/dialog";
import { createRegistry } from "@/lib/domains/registry";
import type { DomainId } from "./types";
import { useLanguage } from "@/shared/language/language";
import { useDomain } from "./use-domain-data";
import styles from "./context-switcher.module.css";

const scenes = {
  crypto: {
    color: "#ffb360",
    title: "cryptoTitle",
    path: "cryptoPath",
  },
  universe: {
    color: "#c3afff",
    title: "universeTitle",
    path: "universePath",
  },
  cve: { color: "#52f6d2", title: "cveTitle", path: "cvePath" },
} as const;
const accent = (id: DomainId) =>
  ({ "--tone": scenes[id].color }) as CSSProperties;
const seenKey = "ai.experience-picker.seen";
let shown = false;
let focusAfterSwitch: DomainId | null = null;

function ExperienceMark({ domain }: { domain: DomainId }) {
  return (
    <span aria-hidden="true" className={styles.mark} data-mark={domain}>
      <span />
    </span>
  );
}

export function ContextSwitcherModal() {
  const home = usePathname() === "/";
  const { t, pushQuery, search } = useLanguage();
  const trigger = useRef<HTMLButtonElement>(null);
  const group = useRef<HTMLFieldSetElement>(null);
  const active = useDomain() ?? "crypto";
  const [selected, select] = useState<DomainId>(active);
  const [open, toggle] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const domains = createRegistry(t);
  const scene = scenes[selected];
  useEffect(() => {
    if (
      !home ||
      search === null ||
      shown ||
      new URLSearchParams(search).has("domain")
    )
      return;
    shown = true;
    try {
      if (localStorage.getItem(seenKey)) return;
      localStorage.setItem(seenKey, "1");
    } catch {
      /* In private storage mode, remember this visit in memory. */
    }
    setWelcome(true);
    toggle(true);
  }, [home, search]);
  useEffect(() => {
    if (!open) return;
    document.body.setAttribute("data-choosing-experience", "");
    document.dispatchEvent(new Event("experiencechange"));
    return () => {
      document.body.removeAttribute("data-choosing-experience");
      document.dispatchEvent(new Event("experiencechange"));
    };
  }, [open]);
  useEffect(() => {
    if (focusAfterSwitch !== active) return;
    focusAfterSwitch = null;
    trigger.current?.focus({ preventScroll: true });
  }, [active]);
  function apply() {
    if (
      selected !== active ||
      !new URLSearchParams(search ?? "").has("domain")
    ) {
      if (selected !== active) {
        focusAfterSwitch = selected;
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      pushQuery("domain", selected);
    }
    toggle(false);
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          select(active);
          setWelcome(false);
        }
        toggle(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          ref={trigger}
          data-context-trigger=""
          variant="ghost"
          style={accent(active)}
          className={styles.trigger}
          aria-label={t("contexts.context") + ": " + domains[active].label}
        >
          <ExperienceMark domain={active} />
          <span className="truncate">
            {domains[active].label.split(" / ")[0]}
          </span>
          <span className={styles.indicator}>
            <ChevronDown />
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-modal="true"
        data-experience-picker=""
        style={accent(selected)}
        className={`dark ${styles.dialog}`}
        onOpenAutoFocus={(event) => {
          const checked =
            group.current?.querySelector<HTMLInputElement>("input:checked");
          if (checked) {
            event.preventDefault();
            checked.focus({ preventScroll: true });
          }
        }}
      >
        <div className={styles.choices}>
          <div className={styles.eyebrow}>
            <span /> {t("title")}
          </div>
          <DialogTitle className={styles.heading}>
            {t("contexts.choose")}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {t("contexts.hint")}
          </DialogDescription>
          <fieldset ref={group} className="grid gap-2">
            <legend className="sr-only">{t("contexts.context")}</legend>
            {Object.values(domains).map(({ id, label, description }) => {
              return (
                <label key={id} style={accent(id)} className={styles.option}>
                  <input
                    type="radio"
                    name="domain"
                    className="sr-only"
                    value={id}
                    checked={selected === id}
                    onChange={() => select(id)}
                  />
                  <ExperienceMark domain={id} />
                  <span className="flex-1">
                    <strong>{label}</strong>
                    {!welcome && id === active && (
                      <small>{t("contexts.current")}</small>
                    )}
                    <span className={styles.desc}>{description}</span>
                  </span>
                  <span className={styles.radio}>
                    {selected === id && <Check size={12} strokeWidth={3} />}
                  </span>
                </label>
              );
            })}
          </fieldset>
          <div className={styles.actions}>
            <DialogClose asChild>
              <Button variant="ghost">{t("contexts.cancel")}</Button>
            </DialogClose>
            <Button onClick={apply}>
              {t(welcome ? "contexts.start" : "contexts.apply")} <ArrowRight />
            </Button>
          </div>
        </div>
        <div
          key={selected}
          data-preview={selected}
          className={styles.preview}
          aria-hidden
        >
          <div
            className={styles.art}
            style={{
              backgroundImage: `url("${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/resources/experiences/${selected}.webp")`,
            }}
          />
          <div className={styles.previewMark}>
            <ExperienceMark domain={selected} />
          </div>
          <div className={styles.caption}>
            <span>{t(`contexts.${scene.path}`)}</span>
            <strong>{t(`contexts.${scene.title}`)}</strong>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
