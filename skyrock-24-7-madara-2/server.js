import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent";

app.post("/api/generate", async (req, res) => {
  const prompt = req.body?.prompt;
  if (!prompt) return res.status(400).json({ error: "missing prompt" });
  if (!API_KEY) return res.status(500).json({ error: "missing server api key" });

  try {
    const response = await fetch(`${MODEL_URL}?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!response.ok) {
      const msg =
        data?.error?.message || data?.error || response.statusText || "proxy error";
      return res.status(response.status).json({ error: msg });
    }
    if (!text) return res.status(502).json({ error: "empty response" });
    res.json({ text });
  } catch (e) {
    res.status(500).json({ error: e.message || "proxy error" });
  }
});

// Serve the static site from the current directory (index.html + assets)
app.use(express.static("."));
app.get("*", (req, res) => {
  res.sendFile(new URL("./index.html", import.meta.url));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Proxy listening on http://localhost:${port}`);
});
