import { ApiResources } from "@/shared/api/api.resources";
import { IApiRequestMethod } from "@/shared/api/api.interface";
import { MockProvider } from "@/shared/dashboard/provider";
import type { Finding } from "./adapter";
function valid(row: unknown): row is Finding {
  if (!row || typeof row !== "object") return false;
  const r = row as Partial<Finding>;
  return (
    typeof r.id === "string" &&
    typeof r.product === "string" &&
    typeof r.published === "string" &&
    Number.isFinite(Date.parse(r.published)) &&
    ["critical", "high", "medium", "low"].includes(r.severity ?? "") &&
    (r.status === "open" || r.status === "resolved")
  );
}

export const cveProvider = new MockProvider<Finding[]>(async (signal) => {
  const rows = await ApiResources.request({
    method: IApiRequestMethod.GET,
    path: "/security/dashboard/findings.json",
    signal,
  });
  if (!Array.isArray(rows) || !rows.every(valid))
    throw new Error("Invalid findings");
  return rows;
});
