import axios from "axios";
import { ApiError, ErrorCode } from "@/shared/errors";

type ErrorBody = {
  code?: string;
  message?: string;
  data?: { errors?: { field: string; messages: string[] }[] } | null;
};

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isCancel(error) || !axios.isAxiosError<ErrorBody>(error)) {
      return Promise.reject(error);
    }

    if (!error.response) {
      const code =
        error.code === "ECONNABORTED" || error.code === "ETIMEDOUT"
          ? ErrorCode.TIMEOUT
          : ErrorCode.NETWORK_ERROR;
      return Promise.reject(new ApiError(code));
    }

    const { data, status } = error.response;
    const details = data?.data?.errors?.reduce<Record<string, string[]>>(
      (fields, item) => {
        fields[item.field] = item.messages;
        return fields;
      },
      {},
    );
    return Promise.reject(
      new ApiError(
        data?.code ?? ErrorCode.UNKNOWN,
        status,
        details,
        data?.message,
      ),
    );
  },
);
