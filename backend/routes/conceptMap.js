const express = require("express");
const router = express.Router();
const { generateText, parseJsonResponse } = require("../utils/geminiClient");
const { conceptMapPrompt } = require("../prompts/templates");

// POST /api/concept-map  { notes: string }
router.post("/", async (req, res) => {
  const { notes } = req.body;

  if (!notes || typeof notes !== "string" || notes.trim().length < 20) {
    return res.status(400).json({
      error: "NOTES_TOO_SHORT",
      message: "Please paste at least a few sentences of notes before building a concept map.",
    });
  }

  try {
    const raw = await generateText(conceptMapPrompt(notes));
    const parsed = parseJsonResponse(raw);

    if (!Array.isArray(parsed.nodes) || parsed.nodes.length === 0) {
      throw new Error("EMPTY_GRAPH");
    }

    // Filter out any edges pointing to non-existent nodes, defensively.
    const nodeIds = new Set(parsed.nodes.map((n) => n.id));
    const cleanEdges = (parsed.edges || []).filter(
      (e) => nodeIds.has(e.source) && nodeIds.has(e.target)
    );

    res.json({ nodes: parsed.nodes, edges: cleanEdges });
  } catch (err) {
    handleError(res, err);
  }
});

function handleError(res, err) {
  console.error("[concept-map] error:", err.message);
  if (err.message === "GEMINI_BAD_JSON" || err.message === "EMPTY_GRAPH") {
    return res.status(502).json({
      error: "GENERATION_FAILED",
      message: "The AI couldn't build a concept map from these notes. Try adding more detail.",
    });
  }
  res.status(502).json({
    error: "GEMINI_UNAVAILABLE",
    message: "Couldn't reach the AI service right now. Please try again in a moment.",
  });
}

module.exports = router;
