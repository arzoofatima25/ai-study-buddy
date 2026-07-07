import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Upload, FileText, Loader2, BookOpen, Share2, Mic, Swords } from "lucide-react";
import { useNotes } from "../context/NotesContext";
import { extractPdfText, getErrorMessage } from "../lib/api";
import ModeCard from "../components/ModeCard";
import ErrorBanner from "../components/ErrorBanner";

export default function Home() {
  const { notes, setNotes } = useNotes();
  const [uploading, setUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasNotes = notes.trim().length >= 20;

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const text = await extractPdfText(file);
      setNotes(text);
      setUploadedFileName(file.name);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 md:py-16">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-12 md:mb-16"
      >
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight mb-4">
          AI Study <span className="text-coral dark:text-coral-dark">Buddy</span>
        </h1>
        <p className="text-lg text-muted dark:text-muted-dark max-w-xl mx-auto">
          Drop in your notes once. Study four different ways.
        </p>
      </motion.section>

      {/* Shared input */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="rounded-card bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark p-6 md:p-8 mb-10"
      >
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <label htmlFor="notes-input" className="font-display font-semibold text-sm">
            Your notes
          </label>
          <div className="flex items-center gap-2">
            {uploadedFileName && (
              <span className="flex items-center gap-1.5 text-xs text-muted dark:text-muted-dark bg-black/5 dark:bg-white/5 px-2.5 py-1 rounded-full">
                <FileText className="w-3.5 h-3.5" />
                {uploadedFileName}
              </span>
            )}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {uploading ? "Reading PDF..." : "Upload PDF"}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        <textarea
          id="notes-input"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste your lecture notes, textbook summary, or any study material here..."
          rows={8}
          className="w-full resize-y rounded-xl bg-bg dark:bg-bg-dark border border-black/5 dark:border-white/10 px-4 py-3 text-sm leading-relaxed focus:border-coral dark:focus:border-coral-dark outline-none transition-colors placeholder:text-muted dark:placeholder:text-muted-dark"
        />

        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted dark:text-muted-dark">
            {notes.trim().length} characters {!hasNotes && "· add a bit more detail to unlock the study modes"}
          </p>
        </div>

        {error && (
          <div className="mt-3">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          </div>
        )}
      </motion.section>

      {/* Mode cards */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        <ModeCard
          path="/flashcards"
          title="Flashcards"
          description="Flip through AI-generated Q&A cards built from your notes."
          icon={BookOpen}
          accent="coral"
          disabled={!hasNotes}
          disabledHint="Add your notes above first"
        />
        <ModeCard
          path="/concept-map"
          title="Concept Map"
          description="See how key ideas in your notes connect to each other."
          icon={Share2}
          accent="gold"
          disabled={!hasNotes}
          disabledHint="Add your notes above first"
        />
        <ModeCard
          path="/oral-exam"
          title="Oral Exam"
          description="Answer questions out loud (well, typed) and get instant feedback."
          icon={Mic}
          accent="coral"
          disabled={!hasNotes}
          disabledHint="Add your notes above first"
        />
        <ModeCard
          path="/debate"
          title="Debate Partner"
          description="Pick a stance and argue it out with an AI that takes the other side."
          icon={Swords}
          accent="gold"
          disabled={!hasNotes}
          disabledHint="Add your notes above first"
        />
      </motion.section>
    </div>
  );
}
