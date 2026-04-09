export type LeadStage =
  | "cold"
  | "interested"
  | "objecting"
  | "ready_to_close"
  | "ghosted"
  | "unknown";

export type Objective = "reactivate" | "advance" | "close";

export const LEAD_STAGE_DESCRIPTIONS: Record<LeadStage, string> = {
  cold: "No ha mostrado interés real todavía. Respuestas cortas o sin compromiso.",
  interested: "Hizo preguntas, mostró curiosidad, pero aún no toma acción.",
  objecting: "Puso objeciones: precio, tiempo, dudas, comparaciones con competencia.",
  ready_to_close: "Señales de compra claras: preguntó por precio, formas de pago, disponibilidad, próximos pasos.",
  ghosted: "Dejó de responder. La conversación quedó sin respuesta.",
  unknown: "No hay suficiente contexto para determinar la etapa.",
};

export function analyzeScreenshotPrompt(product?: string): string {
  const productCtx = product
    ? `El vendedor ofrece: ${product}.`
    : "No se conoce el producto vendido.";

  return `Eres un experto en ventas consultivas. ${productCtx}

Analizá la captura de pantalla de una conversación de ventas (WhatsApp, Instagram DM, email, etc.).

Devolvé ÚNICAMENTE un JSON con esta estructura exacta:
{
  "transcript": "Resumen de la conversación en 2-3 oraciones",
  "stage": "cold | interested | objecting | ready_to_close | ghosted",
  "signals": ["señal 1", "señal 2"],
  "lastMessage": "Último mensaje relevante (quién lo envió y qué dijo)",
  "objections": ["objeción 1 si hay"],
  "buyingSignals": ["señal de compra 1 si hay"],
  "recommendation": "Qué hacer ahora en una oración"
}

Criterios de etapa:
- cold: Sin interés real, respuestas cortantes
- interested: Preguntas, curiosidad, pero sin comprometerse
- objecting: Precio, tiempo, dudas, competencia
- ready_to_close: Preguntó precio, formas de pago, disponibilidad, cómo seguir
- ghosted: No respondió, conversación colgada

Solo JSON, sin texto adicional.`;
}

export function respondPrompt(
  stage: LeadStage,
  objective: Objective,
  product?: string
): string {
  const productCtx = product ? `Producto/servicio: ${product}.` : "";

  const objectiveInstructions: Record<Objective, string> = {
    reactivate: `El lead está ${LEAD_STAGE_DESCRIPTIONS[stage]}. Tu objetivo es REACTIVAR la conversación: crear curiosidad, urgencia o valor sin sonar desesperado.`,
    advance: `El lead está ${LEAD_STAGE_DESCRIPTIONS[stage]}. Tu objetivo es AVANZAR en el proceso: moverlo a la siguiente etapa con una pregunta o propuesta clara.`,
    close: `El lead está ${LEAD_STAGE_DESCRIPTIONS[stage]}. Tu objetivo es CERRAR: proponer el siguiente paso concreto con confianza y claridad.`,
  };

  return `Eres un vendedor experto en ventas consultivas y cierre. ${productCtx}

${objectiveInstructions[objective]}

Reglas:
- Tono natural, humano, sin sonar a bot ni a plantilla
- Máximo 3 oraciones por mensaje
- Sin emojis de más, sin exclamaciones vacías
- Usá técnicas reales: escasez, prueba social, reciprocidad, compromiso progresivo
- Si hay objeciones, manéjalas con el método: reconocer → reformular → resolver

Devolvé ÚNICAMENTE este JSON:
{
  "message": "El mensaje listo para enviar",
  "rationale": "Por qué este mensaje funciona en 1 oración",
  "followUp": "Qué hacer si no responde en 24-48hs"
}

Solo JSON, sin texto adicional.`;
}

export function closePrompt(product?: string): string {
  const productCtx = product ? `Producto/servicio: ${product}.` : "";

  return `Eres un experto en cierre de ventas consultivo. ${productCtx}

Basándote en la conversación y las objeciones detectadas, generá un plan de cierre paso a paso.

Devolvé ÚNICAMENTE este JSON:
{
  "readiness": "alto | medio | bajo",
  "mainBlocker": "El principal obstáculo para cerrar",
  "steps": [
    {
      "step": 1,
      "action": "Nombre de la acción",
      "message": "Mensaje exacto a enviar",
      "goal": "Qué busca lograr este paso",
      "ifNoResponse": "Qué hacer si no responde"
    }
  ],
  "urgencyLever": "Qué elemento de urgencia o escasez usar",
  "redFlags": ["señal de alerta 1 si hay"]
}

Máximo 4 pasos. Que sean concretos y accionables. Solo JSON, sin texto adicional.`;
}
