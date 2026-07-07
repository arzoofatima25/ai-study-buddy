import { createContext, useContext, useState, ReactNode } from "react";

interface NotesContextValue {
  notes: string;
  setNotes: (notes: string) => void;
}

const NotesContext = createContext<NotesContextValue | undefined>(undefined);

export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState("");
  return <NotesContext.Provider value={{ notes, setNotes }}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error("useNotes must be used within NotesProvider");
  return ctx;
}
