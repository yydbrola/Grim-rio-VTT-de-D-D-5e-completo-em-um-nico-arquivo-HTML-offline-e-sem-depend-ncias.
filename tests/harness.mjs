// Harness headless (CC.3.3): carrega dist/index.html no jsdom, executa as
// MESMAS asserções do Painel de Diagnóstico (§21), imprime X/N e sai ≠0 se FAIL.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(ROOT, 'dist', 'index.html');
if (!fs.existsSync(htmlPath)) {
  console.error('dist/index.html não existe — rode `node build.mjs` antes.');
  process.exit(2);
}
let html = fs.readFileSync(htmlPath, 'utf8');

// Irmãos .js (se o build os emitiu): inline neles para o jsdom (que não
// resolve <script src> de file:// por padrão com runScripts dangerously + resources).
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
  const p = path.join(ROOT, 'dist', src);
  return fs.existsSync(p) ? `<script>${fs.readFileSync(p, 'utf8')}</script>` : m;
});

const virtualConsole = new (await import('jsdom')).VirtualConsole();
virtualConsole.on('jsdomError', (e) => console.error('[jsdom]', e.message));

const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  url: 'file:///' + htmlPath.replace(/\\/g, '/'),
  virtualConsole,
});
const w = dom.window;
// Polyfills mínimos que o app pode tocar.
if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });

// Espera o boot (DOMContentLoaded já disparou com runScripts; dá um tick).
await new Promise((r) => setTimeout(r, 300));

if (!w.DND || !w.DND.diagnostico) {
  console.error('FAIL bootstrap: DND.diagnostico ausente — o app não inicializou.');
  process.exit(2);
}

// Modo offline simulado (§21): liga a flag antes de rodar.
if (w.App) w.App.state.offlineSimulado = true;

const { resultados, pass, total } = w.DND.diagnostico.rodar();
for (const r of resultados) {
  console.log((r.pass ? 'PASS' : 'FAIL') + '  ' + r.nome + (r.detalhe ? ' — ' + r.detalhe : ''));
}
console.log(`\n${pass}/${total} asserções OK`);
process.exit(pass === total ? 0 : 1);
