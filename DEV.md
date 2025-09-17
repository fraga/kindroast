Development notes

- Keep API keys on the server only. Never expose `OPENAI_API_KEY` to the client.
- For production, replace the in-memory rate limiter and session store with Redis (e.g., Vercel KV / Upstash).
- If switching to Next `<Image>`, configure `images.remotePatterns` or ensure sources are allowed (data/public).
- Models change; confirm current Response API vision-capable model names before deploying.
- Log `_request_id` when available from the OpenAI SDK for easier support tracing.
- Consider unit tests for `/api/roast` using small image fixtures and prompt snapshot tests.

