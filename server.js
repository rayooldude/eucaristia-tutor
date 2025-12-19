import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // serve index.html + static files

const OPENAI_KEY = process.env.OPENAI_KEY; // from Render env variables

app.post("/evaluate", async (req, res) => {
  const { expected, studentAnswer } = req.body;

  const prompt = `
Eres un tutor católico amable para una niña de 10 años.

Respuesta esperada:
"${expected}"

Respuesta del estudiante:
"${studentAnswer}"

Evalúa si el significado es correcto.

Devuelve SOLO JSON:
{
  "result": "correct | partial | incorrect",
  "feedback": "mensaje corto y alentador"
}
`;

  try {
    const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3
      })
    });

    const json = await aiRes.json();
    res.json(JSON.parse(json.choices[0].message.content));
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: "error", feedback: "Hubo un error, intenta de nuevo." });
  }
});

// Use PORT from environment (Render sets it) or default 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
