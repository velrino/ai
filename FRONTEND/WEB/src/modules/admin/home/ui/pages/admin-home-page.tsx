"use client";

import { Activity, CircleCheck, FlaskConical } from "lucide-react";
import { Main } from "@/components/layout/main";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/shared/language/language";
import { Button } from "@/components/ui/button";
import type { IApiExperiment } from "@/shared/api/interfaces/experiment";
import { useExperiments } from "../../adapters/hooks/use-experiments";

export function AdminHomePage() {
  const { t } = useLanguage();
  const { state, retry } = useExperiments();

  return (
    <Main id="content" className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">{t("dashboard")}</h1>
        <span className="text-xs text-muted-foreground">{t("sample")}</span>
      </div>
      {state.status === "loading" && <p role="status">{t("loadingExperiments")}</p>}
      {state.status === "error" && (
        <div role="alert" className="space-y-3">
          <p>{t("experimentsError")}</p>
          <Button onClick={retry}>{t("retry")}</Button>
        </div>
      )}
      {state.status === "ready" && <ExperimentOverview experiments={state.records} />}
    </Main>
  );
}

function ExperimentOverview({ experiments }: { experiments: IApiExperiment[] }) {
  const { t } = useLanguage();
  const groups = [
    { key: "all", label: "experiments", icon: FlaskConical, rows: experiments },
    {
      key: "active",
      label: "active",
      icon: Activity,
      rows: experiments.filter((row) => row.status === "active"),
    },
    {
      key: "complete",
      label: "completed",
      icon: CircleCheck,
      rows: experiments.filter((row) => row.status === "complete"),
    },
  ] as const;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {groups.map(({ key, label, icon: Icon, rows }) => (
          <Card key={key}>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">{t(label)}</CardTitle>
              <Icon className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="text-2xl font-bold">
              {rows.length}
            </CardContent>
          </Card>
        ))}
      </div>
      <Tabs defaultValue="all">
        <div className="overflow-x-auto pb-2">
          <TabsList aria-label={t("experiments")}>
            {groups.map(({ key, label }) => (
              <TabsTrigger key={key} value={key}>
                {t(key === "all" ? key : label)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {groups.map(({ key, rows }) => (
          <TabsContent key={key} value={key}>
            <Card className="overflow-x-auto py-0">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-muted-foreground">
                  <tr>
                    {(["experiments", "asset", "status"] as const).map(
                      (key) => (
                        <th key={key} className="px-3 py-3 font-medium sm:px-5">
                          {t(key)}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-5 text-center text-muted-foreground">
                        {t("emptyExperiments")}
                      </td>
                    </tr>
                  )}
                  {rows.map((row) => (
                    <tr
                      key={`${row.asset}-${row.name}`}
                      className="border-t [&>td]:p-3 sm:[&>td]:p-5"
                    >
                      <td className="font-medium">{t(row.name)}</td>
                      <td>{row.asset}</td>
                      <td>
                        <span
                          className={
                            row.status === "active"
                              ? "text-orange-700 dark:text-orange-400"
                              : "text-emerald-700 dark:text-emerald-400"
                          }
                        >
                          {t(row.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}
