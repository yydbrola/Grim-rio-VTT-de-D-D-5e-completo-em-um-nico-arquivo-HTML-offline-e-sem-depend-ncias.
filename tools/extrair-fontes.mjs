/* Dev-time: extrai a fonte Cinzel (variável, OFL) do bundle da proposta visual
 * "Guia Salao da Guilda.html" e gera src/css/fonts.css com @font-face em data URI
 * (contrato offline: nada de Google Fonts/CDN em runtime).
 * Uso: node tools/extrair-fontes.mjs [caminho-do-guia.html]
 * Determinístico e re-executável; o fonts.css gerado é versionado. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.argv[2] || 'C:/Users/Yvens Yan/Downloads/Guia Salao da Guilda.html';
const OUT = path.join(ROOT, 'src/css/fonts.css');

// UUIDs dos woff2 de Cinzel dentro do bundle (fonte variável: 1 arquivo cobre os pesos 400-900).
const CINZEL = [
  { uuid: 'c258270a-c740-463c-bd2f-26506903ca76', nome: 'latin', range: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' },
  { uuid: '33e9cea4-2dac-4556-850d-ab50e1818e1b', nome: 'latin-ext', range: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' },
];

const html = fs.readFileSync(SRC, 'utf8');
const m = /<script type="__bundler\/manifest">([\s\S]*?)<\/scr(?:)ipt>/.exec(html);
if (!m) { console.error('[fontes] manifest não encontrado em', SRC); process.exit(1); }
const manifest = JSON.parse(m[1]);

const blocos = CINZEL.map(({ uuid, nome, range }) => {
  const entry = manifest[uuid];
  if (!entry) { console.error('[fontes] asset ausente:', uuid); process.exit(1); }
  if (entry.compressed) { console.error('[fontes] asset comprimido não suportado:', uuid); process.exit(1); }
  console.log(`[fontes] Cinzel ${nome}: ${(entry.data.length / 1024).toFixed(0)} KB (base64)`);
  return `/* ${nome} */
@font-face {
  font-family: 'Cinzel';
  font-style: normal;
  font-weight: 400 900;
  font-display: swap;
  src: url("data:font/woff2;base64,${entry.data}") format('woff2');
  unicode-range: ${range};
}`;
});

fs.writeFileSync(OUT, `/* GERADO por tools/extrair-fontes.mjs — não editar à mão.
 * Cinzel (variável, SIL Open Font License) embutida como data URI p/ uso offline. */
${blocos.join('\n')}\n`, 'utf8');
console.log('[fontes] gravado', path.relative(ROOT, OUT));
