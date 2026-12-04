export type ApiClientOptions = {
  baseUrl: string;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly field?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ErrorPayload = {
  message?: string;
  field?: string;
};

export class ApiClient {
  constructor(private readonly options: ApiClientOptions) {}

  get<T>(path: string): Promise<T> {
    return this.request<T>(path);
  }

  request<T>(path: string, init?: RequestInit): Promise<T> {
    const headers = new Headers(init?.headers);
    const secret = process.env.NEXT_PUBLIC_JWT_SECRET;
    if (secret) {
      headers.set("X-Jwt-Secret", secret);
    }
    return fetch(`${this.options.baseUrl}${path}`, { ...init, headers }).then(async (response) => {
      const payload = (await response.json().catch(() => null)) as
        | (T & ErrorPayload)
        | null;
      if (!response.ok) {
        throw new ApiError(
          response.status,
          payload?.message ?? `Request failed with status ${response.status}`,
          payload?.field,
        );
      }
      return payload as T;
    });
  }
}

export const apiClient = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000",
});
