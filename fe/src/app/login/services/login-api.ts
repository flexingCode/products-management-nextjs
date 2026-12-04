import { apiClient } from "@/services/api-client";

export type LoginResult = {
  accessToken: string;
};

export function login(username: string, password: string): Promise<LoginResult> {
  const params = new URLSearchParams({ username, password });
  return apiClient.request<LoginResult>(`/auth/login?${params.toString()}`);
}
