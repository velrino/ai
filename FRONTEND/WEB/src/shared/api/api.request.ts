import { dashboard } from "./dashboard.request";
import { IApiRequestMethod } from "./api.interface";
import { ApiResources } from "./api.resources";
import type {
  IApiExperiment,
  IApiExperimentListResponse,
} from "./interfaces/experiment";

function isExperiment(value: unknown): value is IApiExperiment {
  if (!value || typeof value !== "object") return false;
  const { name, asset, status } = value as Partial<IApiExperiment>;
  return (
    (name === "price" || name === "volume" || name === "sentiment") &&
    typeof asset === "string" &&
    asset.length > 0 &&
    (status === "active" || status === "complete")
  );
}

export const API = {
  dashboard,
  experiment: {
    async list(signal?: AbortSignal): Promise<IApiExperimentListResponse> {
      const data = await ApiResources.request({
        method: IApiRequestMethod.GET,
        path: "/experiments.json",
        signal,
      });

      if (
        !data ||
        typeof data !== "object" ||
        !("records" in data) ||
        !Array.isArray(data.records) ||
        !data.records.every(isExperiment)
      ) {
        throw new Error("Invalid experiment list");
      }
      return { records: data.records };
    },
  },
};
