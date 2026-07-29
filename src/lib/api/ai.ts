import axios from "axios";
import { API_BASE_URL } from "./client";

/** Base URL of the Vet AI Assistant service (openapi: Vet AI Assistant 0.1.0). */
export const AI_API_BASE_URL =
  (import.meta.env.VITE_AI_API_BASE_URL as string | undefined) ?? API_BASE_URL;

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  response: string;
}

const aiApi = axios.create({
  baseURL: AI_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 60_000,
});

export const aiService = {
  /** POST /chat */
  async chat(message: string, signal?: AbortSignal): Promise<ChatResponse> {
    const { data } = await aiApi.post<ChatResponse>("/chat", { message } satisfies ChatRequest, {
      signal,
    });
    return data;
  },
};

/** Friendly, user-facing message for any assistant failure. */
export function getAiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "The assistant took too long to respond. Please try again.";
    }
    if (!error.response) {
      return "I couldn't reach the assistant service. Check your connection and try again.";
    }
    const detail = (error.response.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail
        .map((item) => {
          const entry = item as { loc?: (string | number)[]; msg?: string };
          const field = entry.loc?.filter((p) => p !== "body").join(".");
          return field ? `${field}: ${entry.msg ?? ""}` : (entry.msg ?? "");
        })
        .filter(Boolean)
        .join("\n");
    }
    if (error.response.status === 429) {
      return "The assistant is busy right now. Please try again in a moment.";
    }
    return `The assistant service returned an error (${error.response.status}).`;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong while contacting the assistant.";
}
