const express = require("express");
const router = express.Router();
const { generateText, parseJsonResponse } = require("../utils/geminiClient");
const { flashcardsPrompt } = require("../prompts/templates");

// POST /api/flashcards  { notes: string }
router.post("/", async (req, res) => {
  const { notes } = req.body;

  if (!notes || typeof notes !== "string" || notes.trim().length < 20) {
    return res.status(400).json({
      error: "NOTES_TOO_SHORT",
      message: "Please paste at least a few sentences of notes before generating flashcards.",
    });
  }

  try {
    const raw = await generateText(flashcardsPrompt(notes));
    const parsed = parseJsonResponse(raw);

    if (!Array.isArray(parsed.flashcards) || parsed.flashcards.length === 0) {
      throw new Error("EMPTY_FLASHCARDS");
    }

    res.json({ flashcards: parsed.flashcards });
  } catch (err) {
    handleError(res, err);
  }
});

function handleError(res, err) {
  console.error("[flashcards] error:", err.message);
  if (err.message === "GEMINI_BAD_JSON" || err.message === "EMPTY_FLASHCARDS") {
    return res.status(502).json({
      error: "GENERATION_FAILED",
      message: "The AI couldn't generate flashcards from these notes. Try adding more detail or rephrasing.",
    });
  }
  res.status(502).json({
    error: "GEMINI_UNAVAILABLE",
    message: "Couldn't reach the AI service right now. Please try again in a moment.",
  });
}

module.exports = router;
