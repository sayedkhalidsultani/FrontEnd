import axios from "axios";
import { useAuthStore } from "../../store/Shared/Store";

const api = axios.create({
  baseURL: "/", // or import.meta.env.VITE_API_URL
  // Don't set Content-Type globally; axios sets it per request
});

// Prevent concurrent refresh loops
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

// ───────────────────────── REQUEST ─────────────────────────
api.interceptors.request.use(
  async (config) => {
    const { accessToken, refreshTokenIfNeeded } = useAuthStore.getState();

    const url = config.url || "";
    const skip =
      config._skipAuthRefresh ||
      /\/api\/auth\/login/i.test(url) ||
      /\/auth\/login/i.test(url);

    if (!skip && accessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    if (!skip) {
      await refreshTokenIfNeeded?.();
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ───────────────────────── RESPONSE ─────────────────────────
api.interceptors.response.use(
  (response) => {
    const data = response?.data;

    // Enforce ApiResponse: { success, data, message }
    if (
      data &&
      typeof data === "object" &&
      Object.prototype.hasOwnProperty.call(data, "success")
    ) {
      if (data.success !== true) {
        const err = new Error(data?.message || "Request failed");
        err.response = {
          data,
          status: response.status,
          config: response.config,
        };
        throw err;
      }
    }

    // Non-standard endpoints: if it's an error status, throw
    if (response.status >= 400 && response.status <= 599) {
      const err = new Error(
        data?.message || `Request failed with status ${response.status}`
      );
      err.response = { data, status: response.status, config: response.config };
      throw err;
    }

    return response;
  },

  async (error) => {
    const originalRequest = error.config || {};
    const { refreshTokenIfNeeded, logout } = useAuthStore.getState();

    const url = originalRequest.url || "";
    const skip =
      originalRequest._skipAuthRefresh ||
      /\/api\/auth\/login/i.test(url) ||
      /\/auth\/login/i.test(url);

    if (skip) return Promise.reject(error);

    const is401 = error?.response?.status === 401;

    if (is401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers = originalRequest.headers || {};
            originalRequest.headers.Authorization = "Bearer " + newToken;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;

      try {
        await refreshTokenIfNeeded?.();
        const newToken = useAuthStore.getState().accessToken;

        processQueue(null, newToken);

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = "Bearer " + newToken;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        logout?.();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
