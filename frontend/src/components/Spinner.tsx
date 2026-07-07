export default function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted dark:text-muted-dark">
      <div className="w-8 h-8 rounded-full border-2 border-coral/30 dark:border-coral-dark/30 border-t-coral dark:border-t-coral-dark animate-spin" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}
