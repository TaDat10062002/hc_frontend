import axios from "axios";
import { ApiError } from "@/shared/errors";

type ErrorBody = {
  success?: boolean;
  code?: string;
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => {
    const body = response.data as ErrorBody | null;
    if (body?.success === false) {
      return Promise.reject(new ApiError(body.code ?? "UNKNOWN", response.status));
    }
    return response;
  },
  (error: unknown) => {
    if (axios.isCancel(error) || !axios.isAxiosError<ErrorBody>(error)) {
      return Promise.reject(error);
    }

    if (!error.response) {
      const code =
        error.code === "ECONNABORTED" || error.code === "ETIMEDOUT"
          ? "TIMEOUT"
          : "NETWORK_ERROR";
      return Promise.reject(new ApiError(code));
    }

    const { data, status } = error.response;
    return Promise.reject(
      new ApiError(
        data?.code ?? "UNKNOWN",
        status,
      ),
    );
  },
);
