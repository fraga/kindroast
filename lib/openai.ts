import OpenAI from "openai";
import { systemPrompt } from "./safety";

const MODEL = process.env.OPENAI_RESPONSES_MODEL || "gpt-4o-mini";

function getClient() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    // Defer error to runtime; avoids build-time failure
    throw new Error("Missing OPENAI_API_KEY env var");
  }
  return new OpenAI({ apiKey: key });
}

export async function createRoastFromImage(dataUrl: string): Promise<string> {
  const client = getClient();
  const res = await client.responses.create({
    model: MODEL,
    input: [
      {
        role: "system",
        content: [
          { type: "input_text", text: systemPrompt }
        ]
      },
      {
        role: "user",
        content: [
          { type: "input_text", text: "Roast this picture lightly and kindly. Focus on benign details (pose, setting, props, fashion, vibe). End with one short compliment." },
          { type: "input_image", image_url: dataUrl, detail: "low" }
        ]
      }
    ],
    max_output_tokens: 300
  });

  // Convenience field in SDK; fallback to parse if absent
  const text = (res as any).output_text as string | undefined;
  if (text) return text.trim();

  // Fallback: try to pull from output[0].content[0].text
  try {
    const anyRes = res as any;
    const c = anyRes.output?.[0]?.content?.find((p: any) => p.type === "output_text");
    if (c?.text) return String(c.text).trim();
  } catch {}
  return "";
}
