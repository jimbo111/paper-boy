import { makeProvider } from './openai-compat.mjs';

export default makeProvider({
  name: 'freeai',
  defaultModel: 'auto/chat:free',
  pinBase: true,
  defaultBase: 'https://www.freeai.com/api/v1',
});
