import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text, systemPrompt } = req.body;

  try {
    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: text },
      ],
      max_output_tokens: 220,
    });

    res.status(200).json({
      message: response.output_text,
    });
  } catch (e) {
    res.status(500).json({ error: "We can wait a moment." });
  }
}
