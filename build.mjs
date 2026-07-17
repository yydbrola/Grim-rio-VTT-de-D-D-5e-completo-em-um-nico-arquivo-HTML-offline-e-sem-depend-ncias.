// build.mjs — concatena e inlina css/js/dados em dist/index.html
// Se o resultado passar de ~2MB, emite irmãos .js clássicos (window.DND_DATA.*)
// e injeta <script src> — nunca fetch, nunca type="module" (§3.1).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));

const CSS_FILES = ['src/css/fonts.css', 'src/css/main.css', 'src/css/redesign.css']; // fontes (data URI) antes dos tokens; redesign aditivo por último

// Ordem importa: vendor → core → dados → módulos → shell por último (bootstrap).
const JS_FILES = [
  'vendor/lz-string.min.js',
  'vendor/fuse.min.js',
  'src/core/prng.js',
  'src/core/dice.js',
  'src/core/state.js',
  'src/core/undo.js',
  'src/core/storage.js',
  'src/core/uiutil.js',
  'src/core/icons.js',
  'src/core/entidades.js',
  'data/srd.classes.js',
  'data/srd.classes.extra.js',
  'data/srd.races.js',
  'data/srd.backgrounds.js',
  'data/srd.spells.js',
  'data/srd.spells.extra.js',
  'data/srd.equipment.js',
  'data/srd.monsters.js',
  'data/srd.monsters.extra.js',
  'data/srd.world.js',
  'data/tables.js',
  'data/sprites.js',
  'data/icones.js',
  'src/char/calc.js',
  'src/char/avatar.js',
  'src/char/wizard.js',
  'src/char/sheet.js',
  'src/compendium/index.js',
  'src/ai/provider.js',
  'src/ai/ui.js',
  'src/gm/campaign.js',
  'src/gm/maps.js',
  'src/gm/roteiro.js',
  'src/gm/session.js',
  'src/gm/tools.js',
  'src/gm/aventura.js',
  'src/gm/gerador.js',
  'src/core/snapshots.js',
  'src/ui/help.js',
  'src/ui/diagnostics.js',
  'src/ui/palette.js',
  'src/ui/quickroll.js',
  'src/ui/shell.js',
];

// Blocos de dados elegíveis a virar irmãos se o HTML passar de ~2MB.
const SPLITTABLE = new Set(['data/srd.monsters.js', 'data/srd.monsters.extra.js', 'data/srd.spells.js', 'data/srd.spells.extra.js', 'data/sprites.js', 'data/icones.js']);
const SIZE_LIMIT = 2 * 1024 * 1024;
const SOFT_LIMIT = 2000 * 1024; // margem de aviso: perto do split silencioso, o single-file corre risco

const present = JS_FILES.filter((f) => {
  if (exists(f)) return true;
  console.warn(`[build] AVISO: ${f} ausente — pulado.`);
  return false;
});

const css = CSS_FILES.filter(exists).map(read).join('\n');

// Um literal/comentário com a sequência de fechamento de tag script encerraria o <script> inline
// no meio do arquivo (HTML quebrado SILENCIOSO). Dentro de string JS, '<\/script' é equivalente.
const escaparFechamentoScript = (js) => js.replace(/<\/script/gi, '<\\/script');

function assemble(inlineFiles, siblingFiles) {
  const scripts = inlineFiles
    .map((f) => `<script>/* ==== ${f} ==== */\n${escaparFechamentoScript(read(f))}\n</script>`)
    .join('\n');
  const siblingTags = siblingFiles
    .map((f) => `<script src="${path.basename(f).replace(/\.js$/, '')}.js"></script>`)
    .join('\n');
  return read('src/template.html')
    .replace('/*__CSS__*/', () => css)
    .replace('<!--__SIBLINGS__-->', () => siblingTags)
    .replace('<!--__SCRIPTS__-->', () => scripts);
}

fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
let html = assemble(present, []);
let siblings = [];
if (Buffer.byteLength(html) > SIZE_LIMIT) {
  siblings = present.filter((f) => SPLITTABLE.has(f));
  const inline = present.filter((f) => !SPLITTABLE.has(f));
  html = assemble(inline, siblings);
  for (const f of siblings) {
    fs.copyFileSync(path.join(ROOT, f), path.join(ROOT, 'dist', path.basename(f)));
  }
}
fs.writeFileSync(path.join(ROOT, 'dist/index.html'), html);
const bytes = Buffer.byteLength(html);
const margemKB = (SIZE_LIMIT - bytes) / 1024;
console.log(
  `[build] dist/index.html: ${(bytes / 1024).toFixed(0)} KB` +
    (siblings.length ? ` + irmãos: ${siblings.map((s) => path.basename(s)).join(', ')}` : ` (autocontido, margem ${margemKB.toFixed(0)} KB)`)
);
// Guardrail: o split é silencioso e quebra a promessa single-file para o usuário — avisa alto.
if (siblings.length) {
  console.warn(`[build] ⚠ inline passou de ${(SIZE_LIMIT / 1024).toFixed(0)} KB e foi QUEBRADO em ${siblings.length} irmão(s) — single-file perdido. Reduza dados inline ou revise SPLITTABLE.`);
} else if (bytes > SOFT_LIMIT) {
  console.warn(`[build] ⚠ margem apertada: só ${margemKB.toFixed(0)} KB até o split silencioso (soft-cap ${(SOFT_LIMIT / 1024).toFixed(0)} KB). Conteúdo inline novo pode quebrar o single-file.`);
}
