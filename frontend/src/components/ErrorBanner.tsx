import { AlertTriangle, X } from "lucide-react";

export default function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-coral/30 dark:border-coral-dark/30 bg-coral/5 dark:bg-coral-dark/10 px-4 py-3 animate-fade-in">
      <AlertTriangle className="w-5 h-5 text-coral dark:text-coral-dark shrink-0 mt-0.5" />
      <p className="text-sm text-ink dark:text-ink-dark flex-1">{message}</p>
      {onDismiss && (
        <button
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="text-muted dark:text-muted-dark hover:text-ink dark:hover:text-ink-dark transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
