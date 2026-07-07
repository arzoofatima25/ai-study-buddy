import { useRef, useState, useEffect } from "react";
import { Send, Swords, Loader2 } from "lucide-react";
import { useNotes } from "../context/NotesContext";
import { startDebate, sendDebateReply, getErrorMessage } from "../lib/api";
import type { DebateMessage } from "../lib/types";
import ErrorBanner from "../components/ErrorBanner";
import NotesRequired from "../components/NotesRequired";

export default function Debate() {
  const { notes } = useNotes();
  const hasNotes = notes.trim().length >= 20;

  const [stance, setStance] = useState("");
  const [started, setStarted] = useState(false);
  const [starting, setStarting] = useState(false);
  const [messages, setMessages] = useState<DebateMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function handleStart() {
    if (stance.trim().length === 0 || starting) return;
    setStarting(true);
    setError(null);
    try {
      const opening = await startDebate(notes, stance);
      setMessages([{ role: "model", text: opening }]);
      setStarted(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setStarting(false);
    }
  }

  async function handleSend() {
    if (input.trim().length === 0 || sending) return;
    const userMsg: DebateMessage = { role: "user", text: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setSending(true);
    setError(null);
    try {
      const reply = await sendDebateReply(notes, stance, messages, userMsg.text);
      setMessages([...newMessages, { role: "model", text: reply }]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  if (!hasNotes) return <NotesRequired />;

  if (!started) {
    return (
      <div className="max-w-xl mx-auto px-6 md:px-10 py-16">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gold/10 dark:bg-gold-dark/10 flex items-center justify-center mx-auto mb-5">
            <Swords className="w-7 h-7 text-gold dark:text-gold-dark" />
          </div>
          <h1 className="font-display font-bold text-2xl md:text-3xl mb-2">Debate Partner</h1>
          <p className="text-sm text-muted dark:text-muted-dark">
            Pick a stance from your notes. The AI will argue the opposite side.
          </p>
        </div>

        {error && (
          <div className="mb-5">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          </div>
        )}

        <div className="rounded-card bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark p-6">
          <label htmlFor="stance-input" className="text-sm font-medium mb-2 block">
            Your stance
          </label>
          <textarea
            id="stance-input"
            value={stance}
            onChange={(e) => setStance(e.target.value)}
            placeholder="e.g. 'Renewable energy should fully replace fossil fuels within a decade'"
            rows={3}
            className="w-full resize-none rounded-xl bg-bg dark:bg-bg-dark border border-black/5 dark:border-white/10 px-4 py-3 text-sm outline-none focus:border-gold dark:focus:border-gold-dark transition-colors"
          />
          <button
            onClick={handleStart}
            disabled={stance.trim().length === 0 || starting}
            className="mt-4 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-gold to-gold/80 dark:from-gold-dark dark:to-gold-dark/80 text-white text-sm font-semibold disabled:opacity-50 hover:scale-[1.02] active:scale-95 transition-transform"
          >
            {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Swords className="w-4 h-4" />}
            {starting ? "Preparing opening argument..." : "Start the debate"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 md:px-10 py-12 flex flex-col h-[calc(100vh-4rem)]">
      <div className="mb-4">
        <h1 className="font-display font-bold text-2xl mb-1">Debate Partner</h1>
        <p className="text-xs text-muted dark:text-muted-dark">
          Arguing for: <span className="font-medium text-ink dark:text-ink-dark">"{stance}"</span>
        </p>
      </div>

      {error && (
        <div className="mb-4">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto thin-scroll space-y-3 pr-1 pb-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed animate-fade-in ${
                msg.role === "user"
                  ? "bg-coral dark:bg-coral-dark text-white rounded-br-sm"
                  : "bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark rounded-bl-sm"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark rounded-2xl rounded-bl-sm px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin text-muted dark:text-muted-dark" />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-end gap-2 pt-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Make your counter-argument..."
          rows={2}
          className="flex-1 resize-none rounded-xl bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-coral/30 dark:focus:ring-coral-dark/30"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <button
          onClick={handleSend}
          disabled={input.trim().length === 0 || sending}
          aria-label="Send message"
          className="w-11 h-11 shrink-0 rounded-xl bg-coral dark:bg-coral-dark text-white flex items-center justify-center disabled:opacity-50 hover:scale-105 active:scale-95 transition-transform"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
