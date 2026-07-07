import { LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ModeCardProps {
  path: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent: "coral" | "gold";
  disabled?: boolean;
  disabledHint?: string;
}

export default function ModeCard({
  path,
  title,
  description,
  icon: Icon,
  accent,
  disabled,
  disabledHint,
}: ModeCardProps) {
  const navigate = useNavigate();

  const accentBg =
    accent === "coral"
      ? "from-coral/15 to-coral/5 dark:from-coral-dark/20 dark:to-coral-dark/5"
      : "from-gold/15 to-gold/5 dark:from-gold-dark/20 dark:to-gold-dark/5";
  const iconColor = accent === "coral" ? "text-coral dark:text-coral-dark" : "text-gold dark:text-gold-dark";

  return (
    <button
      onClick={() => !disabled && navigate(path)}
      disabled={disabled}
      title={disabled ? disabledHint : undefined}
      className={`group relative text-left rounded-card bg-surface dark:bg-surface-dark p-6 shadow-soft dark:shadow-soft-dark transition-all duration-300 ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:shadow-lift dark:hover:shadow-lift-dark hover:-translate-y-1 cursor-pointer"
      }`}
    >
      <div
        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${accentBg} flex items-center justify-center mb-4 transition-transform duration-300 ${
          !disabled ? "group-hover:scale-110 group-hover:-rotate-3" : ""
        }`}
      >
        <Icon className={`w-6 h-6 ${iconColor}`} />
      </div>
      <h3 className="font-display font-bold text-lg mb-1.5">{title}</h3>
      <p className="text-sm text-muted dark:text-muted-dark leading-relaxed">{description}</p>
    </button>
  );
}
