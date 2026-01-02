import axios from "axios";
import { useAuthStore } from "auth/store/authStore";

// Configure default axios settings
const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1",
  timeout: 10000, // 10 seconds
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - useful for adding auth tokens etc.
axiosInstance.interceptors.request.use(
  (config) => {
    // Get token from cookies using js-cookie
    // Get token from zustand store
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle common response scenarios
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      switch (error.response.status) {
        case 401:
          // Handle unauthorized
          sessionStorage.removeItem("token");
          sessionStorage.removeItem("profile");
          sessionStorage.removeItem("role");
          break;
        case 404:
          // Handle not found
          break;
        // Add more cases as needed
      }
      return Promise.reject({
        status: error.response.status,
        message: error.response.data.message || "An error occurred",
        data: error.response.data,
      });
    } else if (error.request) {
      // Request made but no response received
      return Promise.reject({
        message: "No response from server",
        error: error.request,
      });
    } else {
      // Something else happened
      return Promise.reject({
        message: "Request failed",
        error: error.message,
      });
    }
  }
);

// Main API handler function
const apiService = async ({
  url,
  method = "GET",
  data = {},
  params = null,
  headers = {},
}) => {
  try {
    const response = await axiosInstance({
      url,
      method,
      data,
      params,
      headers,
    });

    if (response?.status === "success") {
      return {
        data: response,
        error: null,
      };
    } else {
      return {
        data: null,
        error: response?.message,
      };
    }
  } catch (error) {
    return {
      data: null,
      error: error,
    };
  }
};

export { apiService };
