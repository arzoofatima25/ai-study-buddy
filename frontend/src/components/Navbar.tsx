import { Link, useLocation } from "react-router-dom";
import { Sun, Moon, BookOpen, Share2, Mic, Swords, GraduationCap } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const NAV_ITEMS = [
  { path: "/flashcards", label: "Flashcards", icon: BookOpen },
  { path: "/concept-map", label: "Concept Map", icon: Share2 },
  { path: "/oral-exam", label: "Oral Exam", icon: Mic },
  { path: "/debate", label: "Debate", icon: Swords },
];

export default function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 dark:border-white/5 bg-bg/80 dark:bg-bg-dark/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-coral to-gold dark:from-coral-dark dark:to-gold-dark flex items-center justify-center shadow-soft dark:shadow-soft-dark group-hover:scale-105 transition-transform">
            <GraduationCap className="w-5 h-5 text-white" />
          </span>
          <span className="font-display font-bold text-lg tracking-tight hidden sm:block">
            Study Buddy
          </span>
        </Link>

        <nav className="flex items-center gap-1 overflow-x-auto thin-scroll">
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`relative flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? "text-white bg-gradient-to-r from-coral to-coral/80 dark:from-coral-dark dark:to-coral-dark/80 shadow-soft dark:shadow-soft-dark"
                    : "text-muted dark:text-muted-dark hover:text-ink dark:hover:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={toggleTheme}
          aria-label="Toggle light and dark mode"
          className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark hover:scale-105 active:scale-95 transition-transform"
        >
          {theme === "dark" ? (
            <Sun className="w-4.5 h-4.5 text-gold-dark" />
          ) : (
            <Moon className="w-4.5 h-4.5 text-coral" />
          )}
        </button>
      </div>
    </header>
  );
}
