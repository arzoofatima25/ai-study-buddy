import { useEffect, useMemo, useState } from "react";
import { RotateCw, X } from "lucide-react";
import { useNotes } from "../context/NotesContext";
import { fetchConceptGraph, getErrorMessage } from "../lib/api";
import type { ConceptGraph, ConceptNode } from "../lib/types";
import Spinner from "../components/Spinner";
import ErrorBanner from "../components/ErrorBanner";
import NotesRequired from "../components/NotesRequired";

const WIDTH = 720;
const HEIGHT = 560;
const CENTER_X = WIDTH / 2;
const CENTER_Y = HEIGHT / 2;
const RADIUS = Math.min(WIDTH, HEIGHT) / 2 - 90;

const ACCENTS = ["#E85A48", "#C99A2E", "#6B7280", "#8A93AB"];

export default function ConceptMap() {
  const { notes } = useNotes();
  const [graph, setGraph] = useState<ConceptGraph | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const hasNotes = notes.trim().length >= 20;

  useEffect(() => {
    if (!hasNotes) return;
    void loadGraph();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadGraph() {
    setLoading(true);
    setError(null);
    setSelectedId(null);
    try {
      const data = await fetchConceptGraph(notes);
      setGraph(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const positions = useMemo(() => {
    if (!graph) return {};
    const map: Record<string, { x: number; y: number }> = {};
    const n = graph.nodes.length;
    graph.nodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      map[node.id] = {
        x: CENTER_X + RADIUS * Math.cos(angle),
        y: CENTER_Y + RADIUS * Math.sin(angle),
      };
    });
    return map;
  }, [graph]);

  if (!hasNotes) return <NotesRequired />;

  const selectedNode: ConceptNode | undefined = graph?.nodes.find((n) => n.id === selectedId);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl mb-1">Concept Map</h1>
          <p className="text-sm text-muted dark:text-muted-dark">
            Click any concept to see what it means.
          </p>
        </div>
        {graph && (
          <button
            onClick={loadGraph}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            Regenerate
          </button>
        )}
      </div>

      {loading && <Spinner label="Mapping out your concepts..." />}

      {error && !loading && (
        <div className="mb-6">
          <ErrorBanner message={error} onDismiss={() => setError(null)} />
          <button onClick={loadGraph} className="mt-3 text-sm font-medium text-coral dark:text-coral-dark hover:underline">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && graph && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-card bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark p-4 overflow-x-auto">
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full h-auto min-w-[480px]">
              {/* Edges */}
              {graph.edges.map((edge, i) => {
                const from = positions[edge.source];
                const to = positions[edge.target];
                if (!from || !to) return null;
                const midX = (from.x + to.x) / 2;
                const midY = (from.y + to.y) / 2;
                return (
                  <g key={i}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke="currentColor"
                      className="text-black/10 dark:text-white/10"
                      strokeWidth={1.5}
                    />
                    <text
                      x={midX}
                      y={midY}
                      textAnchor="middle"
                      className="fill-muted dark:fill-muted-dark"
                      fontSize={10}
                    >
                      {edge.label}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {graph.nodes.map((node, i) => {
                const pos = positions[node.id];
                if (!pos) return null;
                const isSelected = node.id === selectedId;
                const color = ACCENTS[i % ACCENTS.length];
                return (
                  <g
                    key={node.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => setSelectedId(node.id)}
                    className="cursor-pointer"
                  >
                    <circle
                      r={isSelected ? 38 : 32}
                      fill={color}
                      opacity={isSelected ? 1 : 0.85}
                      className="transition-all duration-200"
                      stroke={isSelected ? "white" : "none"}
                      strokeWidth={3}
                    />
                    <foreignObject x={-55} y={-12} width={110} height={40} className="pointer-events-none">
                      <div className="text-white text-[10px] font-semibold text-center leading-tight px-1">
                        {node.label}
                      </div>
                    </foreignObject>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-card bg-surface dark:bg-surface-dark shadow-soft dark:shadow-soft-dark p-6 h-fit lg:sticky lg:top-24">
            {selectedNode ? (
              <div className="animate-fade-in">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-display font-bold text-lg">{selectedNode.label}</h3>
                  <button
                    onClick={() => setSelectedId(null)}
                    aria-label="Close explanation"
                    className="text-muted dark:text-muted-dark hover:text-ink dark:hover:text-ink-dark"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-muted dark:text-muted-dark leading-relaxed">
                  {selectedNode.explanation}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted dark:text-muted-dark">
                Select a concept from the map to read its explanation here.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
