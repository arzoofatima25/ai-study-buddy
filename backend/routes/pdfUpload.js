const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");

const router = express.Router();

// Keep uploads in memory only - we extract text and discard the file, nothing is persisted.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB cap
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("INVALID_FILE_TYPE"));
    }
    cb(null, true);
  },
});

// POST /api/pdf/extract  (multipart/form-data, field name "pdf")
router.post("/extract", (req, res) => {
  upload.single("pdf")(req, res, async (err) => {
    if (err) {
      const message =
        err.message === "INVALID_FILE_TYPE"
          ? "Only PDF files are supported. Please upload a .pdf file."
          : "That file couldn't be uploaded. Please check the size and format and try again.";
      return res.status(400).json({ error: "UPLOAD_FAILED", message });
    }

    if (!req.file) {
      return res.status(400).json({
        error: "NO_FILE",
        message: "No file was received. Please choose a PDF to upload.",
      });
    }

    try {
      const data = await pdfParse(req.file.buffer);
      const text = (data.text || "").trim();

      if (text.length < 20) {
        return res.status(422).json({
          error: "NO_EXTRACTABLE_TEXT",
          message:
            "We couldn't find readable text in this PDF. It may be a scanned image - try pasting the notes as text instead.",
        });
      }

      res.json({ text });
    } catch (parseErr) {
      console.error("[pdf] extraction failed:", parseErr.message);
      res.status(422).json({
        error: "PDF_PARSE_FAILED",
        message: "This PDF couldn't be read. Please try a different file or paste your notes as text.",
      });
    }
  });
});

module.exports = router;
