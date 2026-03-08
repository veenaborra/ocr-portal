import express from "express";
import multer from "multer";
import Tesseract from "tesseract.js";
import cors from "cors";
import  generateDoc  from "./utils/docGenerator.js";
import getTextStats  from "./utils/stats.js";
import { analyzeWord } from "./utils/spellchecker.js";
import fs from "fs";

const app = express();
const PORT=8080;
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const upload = multer({ dest: "uploads/" });

app.post("/upload", upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "Invalid image" });
        }

        const result = await Tesseract.recognize(req.file.path, "tel");
        const text = result.data.text;
        const stats = getTextStats(text);
console.log(text);
        res.json({ text, stats });

    } catch (err) {
        res.status(500).json({ error: "OCR failed" });

    } finally {
        // cleanup uploaded image
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
    }
});
app.post("/spellcheck", (req, res) => {

    try {

        const { text } = req.body;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({ error: "No text provided" });
        }

        const words = text
            .trim()
            .split(/\s+/)
            .filter(w => w.length > 0);

        const results = words.map(word => analyzeWord(word));

        res.json(results);

    } catch (err) {
        res.status(500).json({ error: "Spell check failed" });
    }

});

app.post("/download-docx", async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || text.trim().length === 0) {
            return res.status(400).json({ error: "No text provided" });
        }

        const filePath = await generateDoc(text);

       res.download(filePath, "ocr_output.docx");

       
        res.on("finish", () => {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });

    } catch (err) {
        res.status(500).json({ error: "DOCX generation failed" });
    }
});

app.listen(PORT || 8080, () => {
    console.log("Server running on http://localhost:8080");
});