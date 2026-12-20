import { Main } from "@/shared/components/layout/main";
import { DashboardStatus } from "@/shared/dashboard/loading";
import { useDomainData } from "@/shared/dashboard/use-domain-data";
import { useLanguage } from "@/shared/language/language";
import { CryptoShell } from "./shell";
import { CryptoOverview } from "./crypto-overview";

export default function CryptoDashboard() {
  const { state, retry } = useDomainData("crypto");
  const { t } = useLanguage();
  return (
    <CryptoShell>
      <Main id="content" className="space-y-5">
        <h1 className="text-2xl font-bold tracking-tight">{t("dashboard")}</h1>
        {state.status === "ready" ? (
          <CryptoOverview
            market={state.data.series.market}
            table={state.data.table}
          />
        ) : (
          <DashboardStatus error={state.status === "error"} retry={retry} />
        )}
      </Main>
    </CryptoShell>
  );
}
