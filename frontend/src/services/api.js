
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  timeout: 180000,
});

// ---------------- AUTHENTICATION ----------------

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("interviq_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------- ERROR HANDLING ----------------

function readableError(error, fallback) {
  if (error.response) {
    const detail = error.response.data?.detail;

    if (typeof detail === "string") return detail;

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg).join(", ");
    }

    return fallback;
  }

  if (error.request) {
    return "Cannot connect to FastAPI. Check that your backend is running.";
  }

  return error.message || fallback;
}

// ---------------- INTERVIEW APIs ----------------

// Generate interview question
export const generateInterviewQuestion = async (data) => {
  try {
    const { data: result } = await api.post(
      "/api/interview/question",
      data
    );
    return result;
  } catch (error) {
    throw new Error(
      readableError(error, "The backend could not generate a question.")
    );
  }
};

// Create interview session
export const createInterviewSession = async (data) => {
  try {
    const { data: result } = await api.post(
      "/api/interview/sessions",
      data
    );
    return result;
  } catch (error) {
    throw new Error(
      readableError(error, "Unable to create interview session.")
    );
  }
};

// Recover interview session after refresh
export const getInterviewSession = async (interviewId) => {
  try {
    const { data: result } = await api.get(
      `/api/interview/sessions/${interviewId}`
    );
    return result;
  } catch (error) {
    throw new Error(
      readableError(error, "Unable to recover interview session.")
    );
  }
};

// Submit interview answer
export const submitInterviewAnswer = async (interviewId, answer) => {
  try {
    const { data: result } = await api.post(
      `/api/interview/sessions/${interviewId}/answer`,
      { answer }
    );
    return result;
  } catch (error) {
    throw new Error(
      readableError(error, "Unable to submit interview answer.")
    );
  }
};

// Generate next interview question
export const getNextInterviewQuestion = async (interviewId) => {
  try {
    const { data: result } = await api.post(
      `/api/interview/sessions/${interviewId}/next-question`
    );
    return result;
  } catch (error) {
    throw new Error(
      readableError(error, "Unable to generate the next question.")
    );
  }
};

// Get interview history
export const getMyInterviewSessions = async () => {
  try {
    const { data: result } = await api.get(
      "/api/interview/sessions"
    );
    return result;
  } catch (error) {
    throw new Error(
      readableError(error, "Unable to load interview history.")
    );
  }
};


// ---------------- FINAL INTERVIEW REPORT API ----------------

// Get final report for a completed interview
export const getFinalInterviewReport = async (interviewId) => {
  try {
    const { data: result } = await api.get(
      `/api/interview/sessions/${encodeURIComponent(interviewId)}/report`
    );

    return result.report || result;
  } catch (error) {
    throw new Error(
      readableError(error, "Unable to generate the final interview report.")
    );
  }
};


// ---------------- RESUME APIs ----------------

// Upload PDF and extract its text
export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const { data } = await api.post(
      "/api/resume/upload",
      formData
    );
    return data;
  } catch (error) {
    throw new Error(
      readableError(error, "Resume upload failed. Please try again.")
    );
  }
};

// Keep old function name for compatibility
export const analyzeResume = uploadResume;

// Extract candidate information using Ollama/Qwen
export const extractResumeProfile = async (extractedText) => {
  try {
    const { data } = await api.post(
      "/api/resume/extract",
      { extracted_text: extractedText }
    );
    return data;
  } catch (error) {
    throw new Error(
      readableError(error, "Could not extract profile information.")
    );
  }
};

// ---------------- PROFILE APIs ----------------

// Get logged-in user's profile
export const getMyProfile = async () => {
  try {
    const { data } = await api.get("/api/profile/");
    return data;
  } catch (error) {
    throw new Error(
      readableError(error, "Could not load your profile.")
    );
  }
};

// Update logged-in user's profile
export const updateMyProfile = async (profileData) => {
  try {
    const { data } = await api.put(
      "/api/profile/",
      profileData
    );
    return data;
  } catch (error) {
    throw new Error(
      readableError(error, "Could not save your profile.")
    );
  }
};

export default api;
