import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 120000,
});

function readableError(error, fallback) {
  if (error.response) {
    const detail = error.response.data?.detail;
    return typeof detail === "string" ? detail : fallback;
  }
  if (error.request) return "Cannot connect to FastAPI. Check that your backend is running.";
  return error.message || fallback;
}

export const generateInterviewQuestion = async (data) => {
  try {
    const { data: result } = await api.post("/api/interview/question", data);
    return result;
  } catch (error) {
    throw new Error(readableError(error, "The backend could not generate a question."));
  }
};

// Requires a FastAPI POST /api/resume/analyze endpoint that accepts multipart field "file".
export const analyzeResume = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const { data } = await api.post("/api/resume/analyze", formData);
    return data;
  } catch (error) {
    if (error.response?.status === 404 || error.response?.status === 405) {
      throw new Error("Resume upload is ready in the frontend, but the backend is missing POST /api/resume/analyze. Add that FastAPI endpoint to enable resume analysis.");
    }
    throw new Error(readableError(error, "Resume analysis failed. Please try again."));
  }
};

export default api;
