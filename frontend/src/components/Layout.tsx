import { ReactNode } from "react";
import Navbar from "./Navbar";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <footer className="text-center text-xs text-muted dark:text-muted-dark py-6">
        Built for focused, no-frills studying.
      </footer>
    </div>
  );
}
