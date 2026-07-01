import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000, // second-pass verification can add latency; give it room
  headers: { "Content-Type": "application/json" },
});

/**
 * Normalizes any error (network failure, timeout, or a structured backend
 * error response) into a single shape the UI can render consistently.
 */
function normalizeError(error) {
  if (error.response?.data?.error) {
    return {
      message: error.response.data.message || "Something went wrong.",
      code: error.response.data.code || "SERVER_ERROR",
      status: error.response.status,
    };
  }
  if (error.code === "ECONNABORTED") {
    return { message: "The request timed out. Please try again.", code: "SERVER_ERROR", status: null };
  }
  if (error.message === "Network Error") {
    return {
      message: "Could not reach the NewsCraft backend. Check your connection and try again.",
      code: "SERVER_ERROR",
      status: null,
    };
  }
  return { message: error.message || "An unexpected error occurred.", code: "SERVER_ERROR", status: null };
}

export async function generateBrief({ inputType, content, skipVerification = false }) {
  try {
    const response = await apiClient.post(
      "/api/v1/generate",
      { input_type: inputType, content },
      { params: skipVerification ? { skip_verification: true } : {} }
    );
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function checkHealth() {
  try {
    const response = await apiClient.get("/api/v1/health");
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export { API_BASE_URL };
