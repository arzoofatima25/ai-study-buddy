const express = require("express");
const router = express.Router();
const { generateText, parseJsonResponse } = require("../utils/geminiClient");
const { examQuestionPrompt, examFeedbackPrompt } = require("../prompts/templates");

// POST /api/oral-exam/question
// body: { notes: string, history: [{question, answer, verdict}], questionNumber: number }
router.post("/question", async (req, res) => {
  const { notes, history = [], questionNumber = 1 } = req.body;

  if (!notes || typeof notes !== "string" || notes.trim().length < 20) {
    return res.status(400).json({
      error: "NOTES_TOO_SHORT",
      message: "Please paste at least a few sentences of notes before starting the oral exam.",
    });
  }

  const historyText = history
    .map(
      (turn, i) =>
        `Q${i + 1}: ${turn.question}\nStudent answer: ${turn.answer}\nVerdict: ${turn.verdict}`
    )
    .join("\n\n");

  try {
    const raw = await generateText(examQuestionPrompt(notes, historyText, questionNumber));
    const parsed = parseJsonResponse(raw);

    if (!parsed.question) throw new Error("EMPTY_QUESTION");

    res.json({ question: parsed.question });
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/oral-exam/answer
// body: { notes: string, question: string, answer: string }
router.post("/answer", async (req, res) => {
  const { notes, question, answer } = req.body;

  if (!notes || !question || !answer || typeof answer !== "string" || answer.trim().length === 0) {
    return res.status(400).json({
      error: "MISSING_ANSWER",
      message: "Please type an answer before submitting.",
    });
  }

  try {
    const raw = await generateText(examFeedbackPrompt(notes, question, answer));
    const parsed = parseJsonResponse(raw);

    if (!parsed.verdict || !parsed.feedback) throw new Error("EMPTY_FEEDBACK");

    res.json({ verdict: parsed.verdict, feedback: parsed.feedback });
  } catch (err) {
    handleError(res, err);
  }
});

function handleError(res, err) {
  console.error("[oral-exam] error:", err.message);
  if (err.message === "GEMINI_BAD_JSON" || err.message === "EMPTY_QUESTION" || err.message === "EMPTY_FEEDBACK") {
    return res.status(502).json({
      error: "GENERATION_FAILED",
      message: "The AI had trouble with that step. Please try again.",
    });
  }
  res.status(502).json({
    error: "GEMINI_UNAVAILABLE",
    message: "Couldn't reach the AI service right now. Please try again in a moment.",
  });
}

module.exports = router;
