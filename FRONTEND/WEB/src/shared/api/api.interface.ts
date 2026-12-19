export enum IApiRequestMethod {
  GET = "GET",
}

export interface IApiRequest {
  method: IApiRequestMethod;
  path: `/${string}.json`;
  signal?: AbortSignal;
}
