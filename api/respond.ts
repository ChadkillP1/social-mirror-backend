import OpenAI from "openai";
import {
  LeadStage,
  Objective,
  respondPrompt,
} from "../lib/salesPrompts.js";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * POST /api/respond
 *
 * Generates a ready-to-send sales message based on the lead's stage
 * and the desired objective.
 *
 * Body:
 *   transcript  - summary or raw text of the conversation so far
 *   stage       - lead stage: cold | interested | objecting | ready_to_close | ghosted
 *   objective   - reactivate | advance | close
 *   product     - optional description of what is being sold
 *   objections  - optional array of detected objections
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { transcript, stage, objective, product, objections } = req.body;

  if (!transcript || !stage || !objective) {
    return res
      .status(400)
      .json({ error: "transcript, stage y objective son requeridos" });
  }

  const validStages: LeadStage[] = [
    "cold",
    "interested",
    "objecting",
    "ready_to_close",
    "ghosted",
    "unknown",
  ];
  const validObjectives: Objective[] = ["reactivate", "advance", "close"];

  if (!validStages.includes(stage)) {
    return res.status(400).json({ error: `stage inválido. Opciones: ${validStages.join(", ")}` });
  }
  if (!validObjectives.includes(objective)) {
    return res.status(400).json({ error: `objective inválido. Opciones: ${validObjectives.join(", ")}` });
  }

  const objectionsCtx =
    objections && objections.length > 0
      ? `\n\nObjeciones detectadas: ${objections.join(", ")}`
      : "";

  const userMessage = `Conversación hasta ahora:\n${transcript}${objectionsCtx}\n\nGenerá el mensaje.`;

  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: respondPrompt(stage as LeadStage, objective as Objective, product),
        },
        {
          role: "user",
          content: userMessage,
        },
      ],
      max_tokens: 400,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0].message.content ?? "{}";
    const result = JSON.parse(raw);

    return res.status(200).json(result);
  } catch (e) {
    console.error("respond error:", e);
    return res.status(500).json({ error: "Error generando la respuesta." });
  }
}
