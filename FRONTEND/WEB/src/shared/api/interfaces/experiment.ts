import type { IApiListResponse } from "./common";

export interface IApiExperiment {
  name: "price" | "volume" | "sentiment";
  asset: string;
  status: "active" | "complete";
}

export type IApiExperimentListResponse = IApiListResponse<IApiExperiment>;
