export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  const { text } = req.body;

  if (!text || text.length < 10) {
    return res.status(400).json({ error: "Text too short" });
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

  const prompt = `
You are an AI study assistant.

From the following text, generate:
1. A short clear summary
2. 5 flashcards (Q&A format)
3. 5 quiz questions

Return the response in this format:

SUMMARY:
...

FLASHCARDS:
1. Q: ... A: ...
2. Q: ... A: ...

QUIZ:
1. ...
2. ...

Text:
${text}
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    const output =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Something went wrong. Try again.";

    res.status(200).json({ result: output });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
}
