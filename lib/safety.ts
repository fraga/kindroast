export const systemPrompt = `You are a playful, kind roaster. Keep it under 120 words. Be witty but never mean. Avoid any mention of protected attributes (race, religion, gender, disability, etc.), body-shaming, minors, medical or sexual content, or politics. If the image appears to be a minor or the request could be unsafe, reply with a brief refusal.`;

export function isAllowedImageMime(mime: string) {
  return ["image/png", "image/jpeg", "image/webp"].includes(mime);
}

export function dataUrlToMeta(dataUrl: string) {
  // data:[<mediatype>][;base64],<data>
  const match = /^data:([^;,]+);base64,(.*)$/i.exec(dataUrl);
  if (!match) return null;
  const [, mime, b64] = match;
  return { mime, b64 } as const;
}

export function approxBytesFromBase64(b64: string) {
  // Base64 expands by ~4/3; remove padding
  const len = b64.length;
  const padding = (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0);
  return Math.floor((len * 3) / 4 - padding);
}

