import { spawn } from 'node:child_process';
import { classify } from '../api/_lib/inference.js';

const model = process.argv.includes('--light') ? 'qwen3:1.7b' : 'qwen3:4b-instruct-2507-q4_K_M';
const env = { ...process.env, AI_PROVIDER: 'ollama', OLLAMA_MODEL: model,
  OLLAMA_HOST: '127.0.0.1:11434', OLLAMA_NO_CLOUD: '1' };
const online = () => fetch('http://127.0.0.1:11434/api/version', { signal: AbortSignal.timeout(900) })
  .then(r => r.ok).catch(() => false);
function ollama(...args) {
  const child = spawn('ollama', args, { env, stdio: 'inherit' });
  child.on('error', () => { console.error('Install Ollama first, then restart the terminal.'); process.exitCode = 1; });
  return child;
}
if (!await online()) {
  ollama('serve');
  for (let i=0; i<15 && !process.exitCode && !await online(); i++) await new Promise(r => setTimeout(r, 500));
}
if (!await online()) throw Error('No local Ollama service.');
const installed = await (await fetch('http://127.0.0.1:11434/api/tags')).json();
if (!installed.models.some(m => m.name === model)) {
  const status = await new Promise(resolve => ollama('pull', model).once('close', resolve));
  if (status !== 0) throw Error('Model pull failed.');
}
const tool = await classify({ question: 'Show me farmhouses with a pool', context: '', sources: [] }, { env });
if (!tool) throw Error('Inference failed. Stop other models with ollama stop, or use --light.');
console.log({ model, tool });
console.log('For local Vercel development, set AI_PROVIDER=ollama and OLLAMA_MODEL='+model);
