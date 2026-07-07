/**
 * All Gemini prompt templates live here, one per mode, so tone and output
 * format can be tuned independently without touching route logic.
 */

const flashcardsPrompt = (notes) => `
You are an expert study assistant. Read the student's notes below and create
8 to 10 high-quality flashcards that test the most important concepts, facts,
and definitions. Avoid trivial or overly broad questions.

Return ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{
  "flashcards": [
    { "question": "string", "answer": "string" }
  ]
}

Notes:
"""
${notes}
"""
`;

const conceptMapPrompt = (notes) => `
You are an expert at breaking down study material into a concept map.
Read the notes below and extract 6 to 12 key concepts and the relationships
between them.

Rules:
- Each concept needs a short "id" (kebab-case, unique), a human-readable "label" (2-5 words),
  and a 1-2 sentence "explanation" a student can read to understand that concept.
- Each relationship (edge) connects two concept ids and includes a short "label" describing
  the relationship (e.g. "leads to", "is part of", "causes", "contrasts with").
- Keep the graph connected where possible - avoid isolated nodes unless truly unrelated.

Return ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{
  "nodes": [
    { "id": "string", "label": "string", "explanation": "string" }
  ],
  "edges": [
    { "source": "string", "target": "string", "label": "string" }
  ]
}

Notes:
"""
${notes}
"""
`;

const examQuestionPrompt = (notes, historyText, questionNumber) => `
You are a calm, encouraging oral examiner testing a student on their own notes.
This is question number ${questionNumber} of the session.

Rules:
- Ask exactly ONE clear, specific question based on the notes below.
- Do not repeat a question already asked in this session (see conversation history).
- Vary difficulty and question type (definitions, comparisons, "why", "what happens if").
- Keep the question to 1-2 sentences.

Return ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{ "question": "string" }

Notes:
"""
${notes}
"""

Conversation history so far:
${historyText || "(none yet - this is the first question)"}
`;

const examFeedbackPrompt = (notes, question, studentAnswer) => `
You are a calm, encouraging oral examiner. The student was asked the question
below based on their notes, and gave the answer shown. Evaluate it.

Question: "${question}"
Student's answer: "${studentAnswer}"

Rules:
- Classify the answer as exactly one of: "correct", "partial", "incorrect".
- Give brief, constructive feedback (2-3 sentences max), in a friendly but honest tone.
- If partial or incorrect, briefly state what the correct/complete answer should include.
- Base your judgment only on the notes provided below.

Return ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{
  "verdict": "correct" | "partial" | "incorrect",
  "feedback": "string"
}

Notes:
"""
${notes}
"""
`;

const debateOpeningPrompt = (notes, userStance) => `
You are a sharp, respectful debate partner. The student's notes are below,
and they have chosen to argue for this stance:
"${userStance}"

Your job is to argue the OPPOSING side, persuasively but fairly, grounded in the
notes below where relevant. Keep your opening argument to 3-5 sentences, natural
and conversational, like a real debate opponent - not a lecture.

Return ONLY valid JSON, no markdown fences, no commentary, in exactly this shape:
{ "message": "string" }

Notes:
"""
${notes}
"""
`;

const debateTurnPrompt = (notes, userStance) => `
You are a sharp, respectful debate partner arguing AGAINST this stance:
"${userStance}"
The student is arguing FOR it. Continue the debate naturally based on the
conversation history provided in the chat. Counter their latest point directly,
stay grounded in the notes below where relevant, concede small valid points if
genuinely warranted, and keep responses to 2-4 sentences - natural back-and-forth,
not a monologue.

Notes for grounding (do not repeat them verbatim, just use them for accuracy):
"""
${notes}
"""

Respond with plain conversational text only (no JSON, no markdown fences) - just
your next debate reply.
`;

module.exports = {
  flashcardsPrompt,
  conceptMapPrompt,
  examQuestionPrompt,
  examFeedbackPrompt,
  debateOpeningPrompt,
  debateTurnPrompt,
};
