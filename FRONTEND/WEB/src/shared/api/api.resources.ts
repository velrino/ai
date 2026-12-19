import type { IApiRequest } from "./api.interface";

export class ApiResources {
  static async request({ method, path, signal }: IApiRequest): Promise<unknown> {
    const url = `${process.env.NEXT_PUBLIC_BASE_API_URL}${path}`;
    const response = await fetch(url, { method, signal });

    if (!response.ok) {
      throw new Error(`${method} ${path} failed with HTTP ${response.status}`);
    }

    return response.json();
  }
}
