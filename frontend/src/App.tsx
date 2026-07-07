import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Layout from "./components/Layout";
import PageTransition from "./components/PageTransition";
import Home from "./pages/Home";
import Flashcards from "./pages/Flashcards";
import ConceptMap from "./pages/ConceptMap";
import OralExam from "./pages/OralExam";
import Debate from "./pages/Debate";

export default function App() {
  const location = useLocation();

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <Home />
              </PageTransition>
            }
          />
          <Route
            path="/flashcards"
            element={
              <PageTransition>
                <Flashcards />
              </PageTransition>
            }
          />
          <Route
            path="/concept-map"
            element={
              <PageTransition>
                <ConceptMap />
              </PageTransition>
            }
          />
          <Route
            path="/oral-exam"
            element={
              <PageTransition>
                <OralExam />
              </PageTransition>
            }
          />
          <Route
            path="/debate"
            element={
              <PageTransition>
                <Debate />
              </PageTransition>
            }
          />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
