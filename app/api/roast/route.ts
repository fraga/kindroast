import { NextRequest } from "next/server";
import { z } from "zod";
import { rateLimitCheck } from "../../../lib/rateLimit";
import { approxBytesFromBase64, dataUrlToMeta, isAllowedImageMime } from "../../../lib/safety";
import { createRoastFromImage } from "../../../lib/openai";

const BodySchema = z.object({ image: z.string().min(1) });
const MAX_BYTES = 5 * 1024 * 1024;

// Simple in-memory session store for last 5 roasts per session id
type RoastRecord = { roast: string; id: string; createdAt: number };
const sessions = new Map<string, RoastRecord[]>();

function getClientIp(req: NextRequest) {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const xrip = req.headers.get("x-real-ip");
  if (xrip) return xrip;
  return "unknown";
}

function getOrCreateSid(req: NextRequest) {
  const cookie = req.cookies.get("sid")?.value;
  if (cookie) return cookie;
  return crypto.randomUUID();
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = rateLimitCheck(ip);
  if (!rl.allowed) {
    return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try later." }), {
      status: 429,
      headers: { "Content-Type": "application/json" }
    });
  }

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch (e:any) {
    return new Response(JSON.stringify({ error: "Invalid JSON body" }), { status: 400 });
  }

  const meta = dataUrlToMeta(body.image);
  if (!meta) {
    return new Response(JSON.stringify({ error: "Expected base64 data URL" }), { status: 400 });
  }
  if (!isAllowedImageMime(meta.mime)) {
    return new Response(JSON.stringify({ error: "Unsupported image type" }), { status: 400 });
  }
  const size = approxBytesFromBase64(meta.b64);
  if (size > MAX_BYTES) {
    return new Response(JSON.stringify({ error: "Image exceeds 5 MB limit" }), { status: 400 });
  }

  try {
    const roast = await createRoastFromImage(body.image);
    if (!roast) {
      return new Response(JSON.stringify({ error: "No response generated" }), { status: 502 });
    }
    const record: RoastRecord = { roast, id: crypto.randomUUID(), createdAt: Date.now() };
    const sid = getOrCreateSid(req);
    const arr = sessions.get(sid) ?? [];
    arr.unshift(record);
    sessions.set(sid, arr.slice(0, 5));

    const headers = new Headers({ "Content-Type": "application/json" });
    if (!req.cookies.get("sid")?.value) {
      headers.set("Set-Cookie", `sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=15552000`);
    }
    return new Response(JSON.stringify(record), { status: 200, headers });
  } catch (e:any) {
    const message = e?.message || "Upstream error";
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}
