export class AiProviderError extends Error {
  constructor(message, statusCode = 502, code = "provider_error") {
    super(message);
    this.name = "AiProviderError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function configuration(env) {
  const url = env.AI_PROVIDER_URL?.trim();
  const apiKey = env.AI_PROVIDER_API_KEY?.trim();
  const model = env.AI_MODEL?.trim();
  if (!url || !apiKey || !model) throw new AiProviderError("AI provider is not configured", 503, "provider_not_configured");
  let parsedUrl;
  try { parsedUrl = new URL(url); } catch { throw new AiProviderError("AI provider configuration is invalid", 503, "provider_misconfigured"); }
  const localHttp = parsedUrl.protocol === "http:" && ["localhost", "127.0.0.1", "::1"].includes(parsedUrl.hostname);
  if (parsedUrl.protocol !== "https:" && !localHttp) throw new AiProviderError("AI provider configuration is invalid", 503, "provider_misconfigured");
  const configuredTimeout = Number(env.AI_REQUEST_TIMEOUT_MS || 20000);
  const timeoutMs = Number.isInteger(configuredTimeout) && configuredTimeout >= 1000 && configuredTimeout <= 60000 ? configuredTimeout : 20000;
  const configuredTokens = Number(env.AI_MAX_OUTPUT_TOKENS || 2000);
  const maxTokens = Number.isInteger(configuredTokens) && configuredTokens >= 256 && configuredTokens <= 4000 ? configuredTokens : 2000;
  return { url, apiKey, model, timeoutMs, maxTokens };
}

function extractContent(payload) {
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) return content.map((part) => part?.text || "").join("");
  return null;
}

export function createAiProvider({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  const readConfig = () => configuration(env);
  return {
    assertConfigured() { readConfig(); },
    async complete(messages, { maxTokens } = {}) {
      const config = readConfig();
      let response;
      try {
        response = await fetchImpl(config.url, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model,
            messages,
            max_tokens: maxTokens || config.maxTokens,
            temperature: 0.5,
          }),
          signal: AbortSignal.timeout(config.timeoutMs),
        });
      } catch (error) {
        if (error?.name === "TimeoutError" || error?.name === "AbortError") throw new AiProviderError("AI provider request timed out", 504, "provider_timeout");
        throw new AiProviderError("AI provider is unavailable", 503, "provider_unavailable");
      }
      let responseText;
      try { responseText = await response.text(); } catch { throw new AiProviderError("AI provider returned an invalid response", 502, "provider_invalid_response"); }
      if (responseText.length > 1024 * 1024) throw new AiProviderError("AI provider response exceeded the allowed size", 502, "provider_invalid_response");
      if (!response.ok) throw new AiProviderError("AI provider request failed", 502, "provider_http_error");
      let payload;
      try { payload = JSON.parse(responseText); } catch { throw new AiProviderError("AI provider returned an invalid response", 502, "provider_invalid_response"); }
      const content = extractContent(payload);
      if (typeof content !== "string" || !content.trim()) throw new AiProviderError("AI provider returned no content", 502, "provider_empty_response");
      const rawUsage = payload.usage;
      const inputTokens = Number(rawUsage?.prompt_tokens ?? rawUsage?.input_tokens);
      const outputTokens = Number(rawUsage?.completion_tokens ?? rawUsage?.output_tokens);
      const validInput = Number.isSafeInteger(inputTokens) && inputTokens >= 0 && inputTokens <= 2147483647;
      const validOutput = Number.isSafeInteger(outputTokens) && outputTokens >= 0 && outputTokens <= 2147483647;
      const usage = validInput || validOutput
        ? {
            inputTokens: validInput ? inputTokens : null,
            outputTokens: validOutput ? outputTokens : null,
            model: typeof payload.model === "string" ? payload.model.slice(0, 100) : config.model.slice(0, 100),
          }
        : null;
      return { content: content.trim(), usage };
    },
  };
}

const aiProvider = createAiProvider();
export default aiProvider;
