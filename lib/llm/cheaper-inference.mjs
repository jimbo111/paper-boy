import { makeProvider } from './openai-compat.mjs';

export default makeProvider({
  name: 'cheaper-inference',
  defaultModel: 'gpt-5.4-mini',
  pinBase: true,
  defaultBase: 'https://api.cheaperinference.com/v1',
  tokenParam: 'max_completion_tokens',
});
