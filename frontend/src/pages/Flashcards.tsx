import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Shuffle, RotateCw, Sparkles } from "lucide-react";
import { useNotes } from "../context/NotesContext";
import { fetchFlashcards, getErrorMessage } from "../lib/api";
import type { Flashcard } from "../lib/types";
import Spinner from "../components/Spinner";
import ErrorBanner from "../components/ErrorBanner";
import NotesRequired from "../components/NotesRequired";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function Flashcards() {
  const { notes } = useNotes();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasNotes = notes.trim().length >= 20;

  useEffect(() => {
    if (!hasNotes) return;
    void loadCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadCards() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFlashcards(notes);
      setCards(data);
      setIndex(0);
      setFlipped(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function goNext() {
    setFlipped(false);
    setIndex((i) => (i + 1) % cards.length);
  }
  function goPrev() {
    setFlipped(false);
    setIndex((i) => (i - 1 + cards.length) % cards.length);
  }
  function shuffle() {
    setCards((prev) => shuffleArray(prev));
    setIndex(0);
    setFlipped(false);
  }

  if (!hasNotes) return <NotesRequired />;

  return (
    <div className="max-w-2xl mx-auto px-6 md:px-10 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl mb-1">Flashcards</h1>
          <p className="text-sm text-muted dark:text-muted-dark">
            {cards.length > 0 ? `Card ${index + 1} of ${cards.length}` : "Generating from your notes..."}
          </p>
        </div>
        {cards.length > 0 && (
          <button
            onClick={loadCards}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Regenerate
          </button>
        )}
      </div>

      {loading && <Spinner label="Building your flashcards..." />}

      {error && !loading && (
        <div className="mb-6">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
          <button
            onClick={loadCards}
            className="mt-3 text-sm font-medium text-coral dark:text-coral-dark hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && cards.length > 0 && (
        <>
          <div className="flip-card-scene h-72 md:h-80 mb-8" onClick={() => setFlipped((f) => !f)}>
            <div className={`flip-card-inner relative w-full h-full cursor-pointer ${flipped ? "flipped" : ""}`}>
              {/* Front */}
              <div className="flip-card-face absolute inset-0 rounded-card bg-surface dark:bg-surface-dark shadow-lift dark:shadow-lift-dark p-8 flex flex-col items-center justify-center text-center">
                <Sparkles className="w-5 h-5 text-coral dark:text-coral-dark mb-4" />
                <p className="font-display font-semibold text-lg md:text-xl leading-relaxed">
                  {cards[index].question}
                </p>
                <span className="mt-6 text-xs text-muted dark:text-muted-dark">Tap to reveal answer</span>
              </div>
              {/* Back */}
              <div className="flip-card-face flip-card-back absolute inset-0 rounded-card bg-gradient-to-br from-coral to-coral/80 dark:from-coral-dark dark:to-coral-dark/80 shadow-lift dark:shadow-lift-dark p-8 flex flex-col items-center justify-center text-center">
                <p className="text-white font-medium text-base md:text-lg leading-relaxed">
                  {cards[index].answer}
                </p>
                <span className="mt-6 text-xs text-white/70">Tap to flip back</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={goPrev}
              className="w-11 h-11 rounded-xl bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
              aria-label="Previous card"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={shuffle}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark text-sm font-medium hover:scale-105 active:scale-95 transition-transform"
            >
              <Shuffle className="w-4 h-4" />
              Shuffle
            </button>
            <button
              onClick={goNext}
              className="w-11 h-11 rounded-xl bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
              aria-label="Next card"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
