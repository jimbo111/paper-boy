// Generic OpenAI-compatible chat-completions adapter. The chat request/response
// shape lives only here. Named adapters are thin presets over it,
// and any other OpenAI-compatible server (Groq, Together, Ollama, vLLM,
// Gemini-compat) works by passing its baseUrl.

// `tokenParam` names the output-cap field: classic servers take `max_tokens`, but
// newer OpenAI models (o-series, gpt-5 family) reject it and require
// `max_completion_tokens`; the openai preset opts in via this knob.
export function makeProvider({ name, defaultModel, defaultBase, tokenParam = 'max_tokens', pinBase = false }) {
  function resolveBase(baseUrl) {
    const base = (baseUrl || defaultBase).replace(/\/$/, '');
    if (pinBase && base !== defaultBase) {
      throw new Error(`provider "${name}" has a fixed endpoint. Use openai-compat for a custom --base-url.`);
    }
    return base;
  }

  return {
    name,
    defaultModel,
    ...(pinBase ? { fixedBase: resolveBase } : {}),

    buildRequest({ model, apiKey, baseUrl, system, prompt, schema, maxTokens = 4096 }) {
      const messages = [];
      if (system) messages.push({ role: 'system', content: system });
      messages.push({ role: 'user', content: prompt });
      const body = { model, [tokenParam]: maxTokens, messages };
      // Best-effort structured output; some compatible servers reject this, so the
      // json.mjs repair ladder remains the real guarantee.
      if (schema) body.response_format = { type: 'json_object' };
      return {
        url: `${resolveBase(baseUrl)}/chat/completions`,
        method: 'POST',
        headers: {
          authorization: `Bearer ${apiKey}`,
          'content-type': 'application/json',
        },
        body,
      };
    },

    parseResponse(res) {
      const choice = res && res.choices && res.choices[0];
      const finish = choice && choice.finish_reason;
      const text = (choice && choice.message && choice.message.content) || '';
      return { text, usage: res && res.usage, stopReason: finish };
    },
  };
}
