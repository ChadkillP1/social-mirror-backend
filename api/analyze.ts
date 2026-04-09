import OpenAI from "openai";
import { analyzeScreenshotPrompt } from "../lib/salesPrompts.js";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * POST /api/analyze
 *
 * Reads a screenshot of a sales conversation and returns a structured
 * analysis: lead stage, signals, objections, and recommendation.
 *
 * Body:
 *   image   - base64 data URL (data:image/...;base64,...) or public image URL
 *   product - optional description of what is being sold
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { image, product } = req.body;

  if (!image) {
    return res.status(400).json({ error: "image is required" });
  }

  const imageContent =
    image.startsWith("http://") || image.startsWith("https://")
      ? { type: "image_url" as const, image_url: { url: image } }
      : { type: "image_url" as const, image_url: { url: image } }; // base64 data URL works as-is

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: analyzeScreenshotPrompt(product),
        },
        {
          role: "user",
          content: [
            imageContent,
            {
              type: "text",
              text: "Analizá esta conversación de ventas y devolvé el JSON.",
            },
          ],
        },
      ],
      max_tokens: 600,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content ?? "{}";
    const analysis = JSON.parse(raw);

    return res.status(200).json(analysis);
  } catch (e) {
    console.error("analyze error:", e);
    return res.status(500).json({ error: "Error analizando la imagen." });
  }
}
