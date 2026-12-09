import axios, { isAxiosError } from "axios";
import { assertApiConfigured } from "@/config/env";
import { notifyUnauthorized } from "@/services/auth/session-events";
import { tokenStorage } from "@/services/auth/token-storage";

export const apiClient = axios.create({
  baseURL: assertApiConfigured(),
  timeout: 15_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (isAxiosError(error) && error.response?.status === 401) {
      void tokenStorage.clear().catch(() => undefined);
      notifyUnauthorized();
    }
    return Promise.reject(error);
  },
);
