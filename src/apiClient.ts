import axios, { AxiosInstance, AxiosError } from "axios";

const apiClient: AxiosInstance = axios.create({
  baseURL: "http://10.10.19.5/GMSAPI/api",
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) config.headers["Authorization"] = `Bearer ${token}`;
    config.headers["Access-Control-Allow-Origin"] = "*";
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const { response } = error;
    const errorMessages: { [key: number]: string } = {
      401: "Unauthorized. Please log in again.",
      403: "Forbidden. You don't have permission.",
      404: "Resource not found. Please check the URL.",
      422: "Validation failed. Please check your input.",
      500: "Server error. Please try again later.",
      502: "Bad Gateway. The server is unreachable.",
      503: "Service Unavailable. Please try again later.",
      408: "Request timed out. Please check your connection and try again.",
    };

    if (response) {
      if (response.status === 422) {
        return Promise.reject(response.data);
      } else if (response.status === 401) {
        localStorage.removeItem("authToken");
        window.location.href = "/login";
        return Promise.reject(new Error("Unauthorized. Please log in again."));
      }

      // Return specific error message based on status code
      return Promise.reject(
        new Error(
          errorMessages[response.status] || "An unexpected error occurred."
        )
      );
    }

    // Handle network or Axios-related errors
    return Promise.reject(
      new Error("Network error. Please check your connection and try again.")
    );
  }
);

export default apiClient;
