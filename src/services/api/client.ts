import axios from "axios";
import { env } from "@/config/env";
import { tokenStorage } from "@/services/auth/token-storage";

export const apiClient = axios.create({
  baseURL: env.apiUrl || undefined,
  timeout: 15_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
