import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useLanguage } from "@/shared/language/language";
export function DashboardStatus({
  error = false,
  retry,
}: {
  error?: boolean;
  retry?: () => void;
}) {
  const { t } = useLanguage();
  if (error)
    return (
      <div role="alert" className="space-y-3 p-6">
        <p>{t("contexts.error")}</p>
        <Button onClick={retry}>{t("retry")}</Button>
      </div>
    );
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">{t("contexts.loading")}</span>
      <Skeleton className="h-6 w-48" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}
