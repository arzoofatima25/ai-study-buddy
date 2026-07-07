export interface Flashcard {
  question: string;
  answer: string;
}

export interface ConceptNode {
  id: string;
  label: string;
  explanation: string;
}

export interface ConceptEdge {
  source: string;
  target: string;
  label: string;
}

export interface ConceptGraph {
  nodes: ConceptNode[];
  edges: ConceptEdge[];
}

export type ExamVerdict = "correct" | "partial" | "incorrect";

export interface ExamTurn {
  question: string;
  answer: string;
  verdict: ExamVerdict;
  feedback: string;
}

export interface DebateMessage {
  role: "user" | "model";
  text: string;
}

export interface ApiError {
  error: string;
  message: string;
}
