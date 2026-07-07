const { GoogleGenerativeAI } = require("@google/generative-ai");

if (!process.env.GEMINI_API_KEY) {
  console.warn(
    "[gemini] WARNING: GEMINI_API_KEY is not set. Requests to Gemini will fail until it is configured in backend/.env"
  );
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

/**
 * Sends a single-turn prompt to Gemini and returns the raw text response.
 * Throws a normalized error the routes can catch and translate into a clean HTTP response.
 */
async function generateText(prompt, { temperature = 0.7 } = {}) {
  try {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature },
    });
    return result.response.text();
  } catch (err) {
    console.error("[gemini] generateText failed:", err.message);
    throw new Error("GEMINI_REQUEST_FAILED");
  }
}

/**
 * Sends a multi-turn chat history to Gemini and returns the model's reply.
 * `history` is an array of { role: 'user' | 'model', text: string }.
 */
async function generateChatReply(history, newUserMessage, { temperature = 0.8 } = {}) {
  try {
    const chat = model.startChat({
      history: history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      generationConfig: { temperature },
    });
    const result = await chat.sendMessage(newUserMessage);
    return result.response.text();
  } catch (err) {
    console.error("[gemini] generateChatReply failed:", err.message);
    throw new Error("GEMINI_REQUEST_FAILED");
  }
}

/**
 * Strips markdown code fences and parses a JSON response from Gemini.
 * Gemini often wraps JSON in ```json ... ``` even when told not to.
 */
function parseJsonResponse(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    console.error("[gemini] Failed to parse JSON response:", cleaned.slice(0, 500));
    throw new Error("GEMINI_BAD_JSON");
  }
}

module.exports = { generateText, generateChatReply, parseJsonResponse };
