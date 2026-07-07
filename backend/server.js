require("dotenv").config();
const express = require("express");
const cors = require("cors");

const flashcardsRoute = require("./routes/flashcards");
const conceptMapRoute = require("./routes/conceptMap");
const oralExamRoute = require("./routes/oralExam");
const debateRoute = require("./routes/debate");
const pdfUploadRoute = require("./routes/pdfUpload");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

app.use("/api/flashcards", flashcardsRoute);
app.use("/api/concept-map", conceptMapRoute);
app.use("/api/oral-exam", oralExamRoute);
app.use("/api/debate", debateRoute);
app.use("/api/pdf", pdfUploadRoute);

// Catch-all error handler so a thrown error never crashes the process
// or leaks a raw stack trace to the client.
app.use((err, req, res, next) => {
  console.error("[server] Unhandled error:", err);
  res.status(500).json({
    error: "INTERNAL_ERROR",
    message: "Something went wrong on our end. Please try again.",
  });
});

app.listen(PORT, () => {
  console.log(`AI Study Buddy backend running on http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn("Set GEMINI_API_KEY in backend/.env before using any AI features.");
  }
});
