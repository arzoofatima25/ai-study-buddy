import { useNavigate } from "react-router-dom";
import { NotebookPen } from "lucide-react";

export default function NotesRequired() {
  const navigate = useNavigate();
  return (
    <div className="max-w-md mx-auto text-center py-20 px-6">
      <div className="w-14 h-14 rounded-2xl bg-coral/10 dark:bg-coral-dark/10 flex items-center justify-center mx-auto mb-5">
        <NotebookPen className="w-7 h-7 text-coral dark:text-coral-dark" />
      </div>
      <h2 className="font-display font-bold text-xl mb-2">Add your notes first</h2>
      <p className="text-sm text-muted dark:text-muted-dark mb-6">
        This mode needs some study material to work with. Head back to the home page and paste
        in your notes or upload a PDF.
      </p>
      <button
        onClick={() => navigate("/")}
        className="px-5 py-2.5 rounded-xl bg-coral dark:bg-coral-dark text-white text-sm font-medium hover:opacity-90 transition-opacity"
      >
        Go to Home
      </button>
    </div>
  );
}
