import OpenAI from "openai";
import { closePrompt } from "../lib/salesPrompts.js";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * POST /api/close
 *
 * Generates a step-by-step closing plan for a lead.
 * Takes the conversation context and returns a structured sequence
 * of messages and actions to drive the sale to a close.
 *
 * Body:
 *   transcript  - summary or raw text of the conversation
 *   product     - optional description of what is being sold
 *   objections  - optional array of known objections
 *   stage       - optional current lead stage for extra context
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { transcript, product, objections, stage } = req.body;

  if (!transcript) {
    return res.status(400).json({ error: "transcript es requerido" });
  }

  const objCtx =
    objections && objections.length > 0
      ? `\nObjeciones conocidas: ${objections.join(", ")}`
      : "";

  const stageCtx = stage ? `\nEtapa actual del lead: ${stage}` : "";

  const userMessage = `Conversación:\n${transcript}${stageCtx}${objCtx}\n\nGenerá el plan de cierre.`;

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: closePrompt(product),
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
      max_tokens: 700,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content ?? "{}";
    const plan = JSON.parse(raw);

    return res.status(200).json(plan);
  } catch (e) {
    console.error("close error:", e);
    return res.status(500).json({ error: "Error generando el plan de cierre." });
  }
}
