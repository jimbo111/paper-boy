import anthropic from './anthropic.mjs';
import openai from './openai.mjs';
import deepseek from './deepseek.mjs';
import cheaperInference from './cheaper-inference.mjs';
import freeai from './freeai.mjs';
import { makeProvider } from './openai-compat.mjs';

const REGISTRY = { anthropic, openai, deepseek, 'cheaper-inference': cheaperInference, freeai };

// Fixed endpoints can be checked during configuration, before any request.
export function fixedBaseFor(name, override) {
  return REGISTRY[name]?.fixedBase?.(override);
}

// Resolve a provider adapter by name. `openai-compat` (aliases: `compatible`,
// `custom`) yields a generic OpenAI-compatible adapter pointed at baseUrl; this is
// how Groq/Together/Ollama/vLLM/Gemini-compat backends are reached. Any other
// unknown name is an error.
export function getProvider(name, { baseUrl } = {}) {
  if (REGISTRY[name]) {
    fixedBaseFor(name, baseUrl);
    return REGISTRY[name];
  }
  if (name === 'openai-compat' || name === 'compatible' || name === 'custom') {
    if (!baseUrl) throw new Error(`provider "${name}" requires a baseUrl (--base-url or PAPER_BOY_BASE_URL)`);
    return makeProvider({ name, defaultModel: undefined, defaultBase: baseUrl });
  }
  throw new Error(`unknown provider "${name}" (expected: ${PROVIDERS.join(', ')}, openai-compat)`);
}

export const PROVIDERS = Object.keys(REGISTRY);
