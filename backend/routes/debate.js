const express = require("express");
const router = express.Router();
const { generateText, generateChatReply, parseJsonResponse } = require("../utils/geminiClient");
const { debateOpeningPrompt, debateTurnPrompt } = require("../prompts/templates");

// POST /api/debate/start
// body: { notes: string, stance: string }
router.post("/start", async (req, res) => {
  const { notes, stance } = req.body;

  if (!notes || typeof notes !== "string" || notes.trim().length < 20) {
    return res.status(400).json({
      error: "NOTES_TOO_SHORT",
      message: "Please paste at least a few sentences of notes before starting a debate.",
    });
  }
  if (!stance || typeof stance !== "string" || stance.trim().length === 0) {
    return res.status(400).json({
      error: "MISSING_STANCE",
      message: "Please choose or type a stance to argue before starting.",
    });
  }

  try {
    const raw = await generateText(debateOpeningPrompt(notes, stance));
    const parsed = parseJsonResponse(raw);

    if (!parsed.message) throw new Error("EMPTY_MESSAGE");

    res.json({ message: parsed.message });
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/debate/reply
// body: { notes: string, stance: string, history: [{role: 'user'|'model', text}], userMessage: string }
router.post("/reply", async (req, res) => {
  const { notes, stance, history = [], userMessage } = req.body;

  if (!userMessage || typeof userMessage !== "string" || userMessage.trim().length === 0) {
    return res.status(400).json({
      error: "MISSING_MESSAGE",
      message: "Please type a response before sending.",
    });
  }

  try {
    // Prepend the system framing as the first "user" turn context via the debate turn prompt,
    // then continue the multi-turn chat with the actual conversation history.
    const systemFrame = debateTurnPrompt(notes, stance);
    const fullHistory = [{ role: "user", text: systemFrame }, { role: "model", text: "Understood, I'm ready to debate." }, ...history];

    const reply = await generateChatReply(fullHistory, userMessage);
    res.json({ message: reply.trim() });
  } catch (err) {
    handleError(res, err);
  }
});

function handleError(res, err) {
  console.error("[debate] error:", err.message);
  if (err.message === "GEMINI_BAD_JSON" || err.message === "EMPTY_MESSAGE") {
    return res.status(502).json({
      error: "GENERATION_FAILED",
      message: "The AI had trouble responding. Please try again.",
    });
  }
  res.status(502).json({
    error: "GEMINI_UNAVAILABLE",
    message: "Couldn't reach the AI service right now. Please try again in a moment.",
  });
}

module.exports = router;
