import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

type RetryableConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _rvRetries?: number;
};

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL?.trim()
    ? process.env.NEXT_PUBLIC_API_URL
    : "/api/v1",
  withCredentials: true,
  timeout: 30_000,
});

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("rv_access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined;
    const status = error.response?.status;

    if (original && !original._retry && status === 401) {
      original._retry = true;
      try {
        await api.post("/auth/refresh");
        return await api(original);
      } catch {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem("rv_access_token");
        }
      }
    }

    const cfg = original;
    const retries = cfg?._rvRetries ?? 0;
    if (cfg && retries < 3 && (!status || status >= 500)) {
      cfg._rvRetries = retries + 1;
      const backoff = 300 * 2 ** retries;
      await sleep(backoff);
      return api(cfg);
    }

    return Promise.reject(error);
  },
);
