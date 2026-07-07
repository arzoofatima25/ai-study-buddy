import axios from "axios";
import type { Flashcard, ConceptGraph, ExamVerdict, DebateMessage } from "./types";

const api = axios.create({ baseURL: "/api" });

/** Normalizes any axios error into a clean, user-facing message string. */
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    if (data?.message) return data.message;
    if (err.code === "ECONNABORTED") return "The request took too long. Please try again.";
    if (!err.response) return "Couldn't reach the server. Is the backend running?";
  }
  return "Something unexpected went wrong. Please try again.";
}

export async function extractPdfText(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("pdf", file);
  const { data } = await api.post<{ text: string }>("/pdf/extract", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.text;
}

export async function fetchFlashcards(notes: string): Promise<Flashcard[]> {
  const { data } = await api.post<{ flashcards: Flashcard[] }>("/flashcards", { notes });
  return data.flashcards;
}

export async function fetchConceptGraph(notes: string): Promise<ConceptGraph> {
  const { data } = await api.post<ConceptGraph>("/concept-map", { notes });
  return data;
}

export async function fetchExamQuestion(
  notes: string,
  history: { question: string; answer: string; verdict: ExamVerdict }[],
  questionNumber: number
): Promise<string> {
  const { data } = await api.post<{ question: string }>("/oral-exam/question", {
    notes,
    history,
    questionNumber,
  });
  return data.question;
}

export async function submitExamAnswer(
  notes: string,
  question: string,
  answer: string
): Promise<{ verdict: ExamVerdict; feedback: string }> {
  const { data } = await api.post<{ verdict: ExamVerdict; feedback: string }>("/oral-exam/answer", {
    notes,
    question,
    answer,
  });
  return data;
}

export async function startDebate(notes: string, stance: string): Promise<string> {
  const { data } = await api.post<{ message: string }>("/debate/start", { notes, stance });
  return data.message;
}

export async function sendDebateReply(
  notes: string,
  stance: string,
  history: DebateMessage[],
  userMessage: string
): Promise<string> {
  const { data } = await api.post<{ message: string }>("/debate/reply", {
    notes,
    stance,
    history,
    userMessage,
  });
  return data.message;
}
