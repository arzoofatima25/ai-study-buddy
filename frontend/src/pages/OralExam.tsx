import { useEffect, useState } from "react";
import { Send, CheckCircle2, AlertCircle, XCircle, Award } from "lucide-react";
import { useNotes } from "../context/NotesContext";
import { fetchExamQuestion, submitExamAnswer, getErrorMessage } from "../lib/api";
import type { ExamTurn, ExamVerdict } from "../lib/types";
import Spinner from "../components/Spinner";
import ErrorBanner from "../components/ErrorBanner";
import NotesRequired from "../components/NotesRequired";

const VERDICT_CONFIG: Record<ExamVerdict, { icon: typeof CheckCircle2; color: string; label: string }> = {
  correct: { icon: CheckCircle2, color: "text-green-500", label: "Correct" },
  partial: { icon: AlertCircle, color: "text-gold dark:text-gold-dark", label: "Partial" },
  incorrect: { icon: XCircle, color: "text-coral dark:text-coral-dark", label: "Incorrect" },
};

export default function OralExam() {
  const { notes } = useNotes();
  const hasNotes = notes.trim().length >= 20;

  const [history, setHistory] = useState<ExamTurn[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const score = history.filter((h) => h.verdict === "correct").length;

  useEffect(() => {
    if (!hasNotes) return;
    void loadNextQuestion([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadNextQuestion(withHistory: ExamTurn[]) {
    setLoadingQuestion(true);
    setError(null);
    try {
      const q = await fetchExamQuestion(
        notes,
        withHistory.map(({ question, answer, verdict }) => ({ question, answer, verdict })),
        withHistory.length + 1
      );
      setCurrentQuestion(q);
      setAnswer("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingQuestion(false);
    }
  }

  async function handleSubmit() {
    if (!currentQuestion || answer.trim().length === 0 || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const { verdict, feedback } = await submitExamAnswer(notes, currentQuestion, answer);
      const newTurn: ExamTurn = { question: currentQuestion, answer, verdict, feedback };
      const newHistory = [...history, newTurn];
      setHistory(newHistory);
      setCurrentQuestion(null);
      await loadNextQuestion(newHistory);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (!hasNotes) return <NotesRequired />;

  return (
    <div className="max-w-2xl mx-auto px-6 md:px-10 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl mb-1">Oral Exam</h1>
          <p className="text-sm text-muted dark:text-muted-dark">
            Question {history.length + (currentQuestion ? 1 : 0)}
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark">
          <Award className="w-4 h-4 text-gold dark:text-gold-dark" />
          <span className="text-sm font-semibold">
            {score} / {history.length}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      {/* Past turns */}
      <div className="space-y-4 mb-6">
        {history.map((turn, i) => {
          const { icon: Icon, color, label } = VERDICT_CONFIG[turn.verdict];
          return (
            <div key={i} className="rounded-card bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark p-5 animate-fade-in">
              <p className="text-sm font-medium mb-2">{turn.question}</p>
              <p className="text-sm text-muted dark:text-muted-dark mb-3 italic">"{turn.answer}"</p>
              <div className={`flex items-center gap-1.5 text-xs font-semibold mb-1.5 ${color}`}>
                <Icon className="w-3.5 h-3.5" />
                {label}
              </div>
              <p className="text-xs text-muted dark:text-muted-dark leading-relaxed">{turn.feedback}</p>
            </div>
          );
        })}
      </div>

      {/* Current question */}
      {loadingQuestion && <Spinner label="Preparing the next question..." />}

      {!loadingQuestion && currentQuestion && (
        <div className="rounded-card bg-gradient-to-br from-coral to-coral/85 dark:from-coral-dark dark:to-coral-dark/85 shadow-lift dark:shadow-lift-dark p-6 animate-fade-in">
          <p className="text-white font-display font-semibold text-lg mb-4">{currentQuestion}</p>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer..."
            rows={3}
            className="w-full rounded-xl bg-white/95 dark:bg-bg-dark/90 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-white/50 resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit();
            }}
          />
          <div className="flex items-center justify-between mt-3">
            <span className="text-xs text-white/70">Tip: Cmd/Ctrl + Enter to submit</span>
            <button
              onClick={handleSubmit}
              disabled={answer.trim().length === 0 || submitting}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white text-coral dark:text-coral-dark text-sm font-semibold disabled:opacity-50 hover:scale-105 active:scale-95 transition-transform"
            >
              {submitting ? "Checking..." : "Submit"}
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
