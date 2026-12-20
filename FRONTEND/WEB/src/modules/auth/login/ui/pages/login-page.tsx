"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/shared/components/layout/site-header";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { useLanguage } from "@/shared/language/language";

export function LoginPage() {
  const { t, href } = useLanguage();
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-[calc(100svh-5rem)] place-items-center px-5 pb-20">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <h1 className="text-2xl font-semibold tracking-tight">
              {t("login")}
            </h1>
            <CardDescription>{t("demoInfo")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <label className="grid gap-2 text-sm font-medium">
              {t("demo")}
              <Input
                readOnly
                value="guest@example.com"
                className="h-10 bg-muted"
              />
            </label>
            <Button asChild className="h-10">
              <Link href={href("/admin/")}>
                {t("continue")} <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href={href("/")}>
                <ArrowLeft /> {t("back")}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
