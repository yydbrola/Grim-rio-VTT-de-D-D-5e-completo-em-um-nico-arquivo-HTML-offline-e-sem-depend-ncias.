// tools/normalizar-sprites.mjs — normaliza sprites gerados (Gemini) numa coleção
// coesa: recorte automático → 96×96 → snap na paleta (14 cores, sem dithering) →
// fundo transparente (flood-fill dos cantos). Determinístico e repetível.
// Uso:
//   node tools/normalizar-sprites.mjs [pasta|arquivo] [--out DIR] [--size N] [--self-test]
// Padrão: entrada = imagens/ , saída = imagens/_normalizado/ (espelha subpastas).
// Dev-only (não faz parte do app/runtime). Requer: npm i -D jimp
import Jimp from 'jimp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Paleta "Codex" v2 (32): as 14 brutalistas (tinta/sépia/pergaminho/ouro/sangue/verde/azul)
// + tons de pele, metais e pares saturados — cores vivas SEM perder a coesão da coleção.
const PALETA = [
  // tinta → pergaminho (6)
  [0x14, 0x11, 0x0d], [0x2a, 0x24, 0x1a], [0x54, 0x49, 0x3f], [0x7d, 0x74, 0x5e],
  [0xb3, 0xa9, 0x8e], [0xef, 0xe7, 0xd2],
  // ouro (2) + sangue (2)
  [0xb3, 0x86, 0x2b], [0xc9, 0xa2, 0x27], [0x9e, 0x2a, 0x2b], [0xb2, 0x3a, 0x34],
  // verdes (2) + azuis (2) originais
  [0x1e, 0x40, 0x2f], [0x5f, 0x9e, 0x5f], [0x27, 0x4b, 0x6b], [0x6f, 0x8f, 0xb3],
  // pele: claro → escuro (4)
  [0xf2, 0xc9, 0xa0], [0xd9, 0xa0, 0x66], [0xa5, 0x69, 0x41], [0x6e, 0x4a, 0x2f],
  // metais: aço claro / aço / aço escuro (3)
  [0xc8, 0xcc, 0xd4], [0x8a, 0x8f, 0x98], [0x5c, 0x63, 0x6e],
  // vermelhos vivos (2) + laranjas (2)
  [0xd9, 0x4a, 0x3d], [0x7a, 0x1f, 0x22], [0xe0, 0x7b, 0x39], [0x8f, 0x4e, 0x1e],
  // azuis vivos (2) + verdes vivos (2)
  [0x3d, 0x7d, 0xbf], [0x16, 0x32, 0x4f], [0x7f, 0xbf, 0x5f], [0x27, 0x4a, 0x1e],
  // roxos (2) + creme quente (1)
  [0x6b, 0x3f, 0xa0], [0x3a, 0x23, 0x54], [0xff, 0xf8, 0xe7],
  // verdes dessaturados (pele de orc/goblinoide) (2)
  [0x6e, 0x8a, 0x5e], [0x4e, 0x64, 0x46],
];

// Saturação (0-1) de um pixel/cor — para o snap saturação-consciente.
function satDe(r, g, b) { const mx = Math.max(r, g, b); if (!mx) return 0; return (mx - Math.min(r, g, b)) / mx; }
// Candidatos "quase-neutros" da paleta (aços + rampa tinta/sépia de baixa croma):
// um pixel-fonte SATURADO nunca deve cair neles (evita orc cinza).
const NEUTRO = PALETA.map((c) => satDe(c[0], c[1], c[2]) < 0.18);

const CFG = { size: 96, margin: 0.08, bgTolSq: 70 * 70 * 2 };

function distSq(r, g, b, c) { const dr = r - c[0], dg = g - c[1], db = b - c[2]; return dr * dr + dg * dg + db * db; }
// Assinatura do magenta (fundo): vermelho≈azul e verde bem menor que ambos.
// Pega o degradê anti-aliased do fundo SEM comer pele vermelha (tiefling), sangue ou roxo.
function isMagenta(r, g, b) { return Math.abs(r - b) < 45 && (Math.min(r, b) - g) > 28; }
function nearest(r, g, b) {
  const saturado = satDe(r, g, b) >= 0.22; // pixel colorido não pode virar cinza/sépia neutro
  let bi = -1, bd = Infinity;
  for (let i = 0; i < PALETA.length; i++) {
    if (saturado && NEUTRO[i]) continue;
    const d = distSq(r, g, b, PALETA[i]);
    if (d < bd) { bd = d; bi = i; }
  }
  return PALETA[bi < 0 ? 0 : bi];
}

// mediana por canal da média de cada um dos 4 cantos (robusto a faísca num canto).
function corBg(D, W, H) {
  const patch = (x0, y0) => {
    let r = 0, g = 0, b = 0, n = 0;
    for (let y = y0; y < y0 + 8; y++) for (let x = x0; x < x0 + 8; x++) { const i = (y * W + x) * 4; r += D[i]; g += D[i + 1]; b += D[i + 2]; n++; }
    return [r / n, g / n, b / n];
  };
  const cs = [patch(0, 0), patch(W - 8, 0), patch(0, H - 8), patch(W - 8, H - 8)];
  const med = (k) => { const v = cs.map((c) => c[k]).sort((a, b) => a - b); return (v[1] + v[2]) / 2; };
  return [med(0), med(1), med(2)];
}

function ehFundo(r, g, b, bg) { return isMagenta(r, g, b) || distSq(r, g, b, bg) < CFG.bgTolSq; }

// Processa 1 imagem (jimp) → { out: Jimp 96×96 RGBA, cores:Set }.
function processar(img) {
  const { width: W, height: H, data: D } = img.bitmap;
  const bg = corBg(D, W, H);
  // bbox do sujeito (não-fundo)
  let minx = W, miny = H, maxx = -1, maxy = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (!ehFundo(D[i], D[i + 1], D[i + 2], bg)) { if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; }
  }
  if (maxx < 0) { minx = 0; miny = 0; maxx = W - 1; maxy = H - 1; }
  const bw = maxx - minx + 1, bh = maxy - miny + 1;
  const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
  const side = Math.round(Math.max(bw, bh) * (1 + CFG.margin));
  const sx0 = Math.round(cx - side / 2), sy0 = Math.round(cy - side / 2);
  // canvas quadrado preenchido com o fundo; copia o recorte
  const sq = new Jimp(side, side, Jimp.rgbaToInt(Math.round(bg[0]), Math.round(bg[1]), Math.round(bg[2]), 255));
  const S = sq.bitmap.data;
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const srcx = sx0 + x, srcy = sy0 + y;
    if (srcx < 0 || srcy < 0 || srcx >= W || srcy >= H) continue;
    const si = (srcy * W + srcx) * 4, di = (y * side + x) * 4;
    S[di] = D[si]; S[di + 1] = D[si + 1]; S[di + 2] = D[si + 2]; S[di + 3] = 255;
  }
  sq.resize(CFG.size, CFG.size, Jimp.RESIZE_BICUBIC);
  const N = CFG.size, R = sq.bitmap.data;
  // flood-fill dos 4 cantos sobre "fundo" → alfa 0 (para no contorno)
  const vis = new Uint8Array(N * N);
  const stack = [];
  const push = (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N && !vis[y * N + x]) { vis[y * N + x] = 1; stack.push(x, y); } };
  push(0, 0); push(N - 1, 0); push(0, N - 1); push(N - 1, N - 1);
  while (stack.length) {
    const y = stack.pop(), x = stack.pop(), i = (y * N + x) * 4;
    if (!ehFundo(R[i], R[i + 1], R[i + 2], bg)) continue; // contorno: para
    R[i] = 0; R[i + 1] = 0; R[i + 2] = 0; R[i + 3] = 0; // zera RGBA (transparente uniforme comprime muito melhor)
    push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
  }
  // de-fringe: pixel opaco "fundo-ish" tocando transparente → transparente (2 passes)
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      if (R[i + 3] === 0) continue;
      if (!ehFundo(R[i], R[i + 1], R[i + 2], bg) && !isMagenta(R[i], R[i + 1], R[i + 2])) continue;
      let borda = false;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N || R[(ny * N + nx) * 4 + 3] === 0) { borda = true; break; } }
      if (borda) { R[i] = 0; R[i + 1] = 0; R[i + 2] = 0; R[i + 3] = 0; }
    }
  }
  // varredura GLOBAL anti-magenta: bolsões de fundo ENCRAVADOS (fechados pelo
  // contorno, fora do alcance do flood-fill) também viram transparente.
  for (let p = 0; p < N * N; p++) {
    const i = p * 4;
    if (R[i + 3] !== 0 && isMagenta(R[i], R[i + 1], R[i + 2])) { R[i] = 0; R[i + 1] = 0; R[i + 2] = 0; R[i + 3] = 0; }
  }
  // snap dos opacos restantes na paleta
  const cores = new Set();
  for (let p = 0; p < N * N; p++) { const i = p * 4; if (R[i + 3] === 0) continue; const c = nearest(R[i], R[i + 1], R[i + 2]); R[i] = c[0]; R[i + 1] = c[1]; R[i + 2] = c[2]; R[i + 3] = 255; cores.add(c[0] << 16 | c[1] << 8 | c[2]); }
  return { out: sq, cores };
}

function previewX4(out) {
  const N = CFG.size, k = 4, P = new Jimp(N * k, N * k, Jimp.rgbaToInt(40, 38, 34, 255));
  const R = out.bitmap.data, PD = P.bitmap.data, WP = N * k;
  for (let y = 0; y < N * k; y++) for (let x = 0; x < N * k; x++) {
    const si = ((Math.floor(y / k)) * N + Math.floor(x / k)) * 4; if (R[si + 3] === 0) continue;
    const di = (y * WP + x) * 4; PD[di] = R[si]; PD[di + 1] = R[si + 1]; PD[di + 2] = R[si + 2]; PD[di + 3] = 255;
  }
  return P;
}

async function selfTest() {
  // imagem sintética: 300×300 magenta + disco escuro central com um BOLSÃO de
  // magenta FECHADO dentro dele (inalcançável pelo flood-fill) + "faísca" no canto
  const img = new Jimp(300, 300, Jimp.rgbaToInt(255, 0, 255, 255));
  const D = img.bitmap.data;
  for (let y = 0; y < 300; y++) for (let x = 0; x < 300; x++) { const dx = x - 150, dy = y - 150; if (dx * dx + dy * dy < 90 * 90) { const i = (y * 300 + x) * 4; D[i] = 0x2a; D[i + 1] = 0x24; D[i + 2] = 0x1a; } }
  for (let y = 130; y < 170; y++) for (let x = 130; x < 170; x++) { const i = (y * 300 + x) * 4; D[i] = 255; D[i + 1] = 0; D[i + 2] = 255; } // bolsão encravado no CENTRO (o recorte centra no disco → centro da saída = bolsão)
  const a = processar(img);
  const b = processar(img);
  const N = CFG.size, R = a.out.bitmap.data;
  const centroBolsao = R[((N / 2) * N + N / 2) * 4 + 3]; // centro = bolsão → deve sair TRANSPARENTE
  const anelOpaco = R[((N / 2) * N + Math.round(N * 0.30)) * 4 + 3] === 255; // anel do disco segue opaco
  const cantosTransp = [0, N - 1].every((y) => [0, N - 1].every((x) => R[(y * N + x) * 4 + 3] === 0));
  let magentaRestante = 0;
  for (let p = 0; p < N * N; p++) { const i = p * 4; if (R[i + 3] !== 0 && isMagenta(R[i], R[i + 1], R[i + 2])) magentaRestante++; }
  const det = Buffer.compare(a.out.bitmap.data, b.out.bitmap.data) === 0;
  const paletaOk = [...a.cores].every((c) => PALETA.some((p) => (p[0] << 16 | p[1] << 8 | p[2]) === c));
  // snap saturação-consciente: um verde-orc dessaturado NUNCA vira aço cinza
  const orc = nearest(0x7a, 0x8a, 0x5e);
  const orcVerde = orc[1] > orc[0] && orc[1] > orc[2];
  const ok = a.out.bitmap.width === 96 && a.out.bitmap.height === 96 && centroBolsao === 0 && anelOpaco && cantosTransp && magentaRestante === 0 && det && paletaOk && orcVerde;
  console.log('SELF-TEST', ok ? 'OK' : 'FALHOU', `| bolsaoTransp=${centroBolsao === 0} anelOpaco=${anelOpaco} cantosTransp=${cantosTransp} magentaRestante=${magentaRestante} determinístico=${det} paletaOk=${paletaOk} orcVerde=${orcVerde}`);
  process.exit(ok ? 0 : 1);
}

function listarPngs(entrada) {
  const st = fs.statSync(entrada);
  if (st.isFile()) return [entrada];
  const acc = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name === '_normalizado') continue; walk(p); }
      else if (/\.(png|jpg|jpeg|webp)$/i.test(e.name)) acc.push(p);
    }
  })(entrada);
  return acc;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) return selfTest();
  const outIdx = args.indexOf('--out');
  const outBase = outIdx >= 0 ? path.resolve(args[outIdx + 1]) : null;
  const szIdx = args.indexOf('--size'); if (szIdx >= 0) CFG.size = parseInt(args[szIdx + 1], 10) || 96;
  const entrada = path.resolve(args.find((a) => !a.startsWith('--') && a !== String(CFG.size)) || path.join(ROOT, 'imagens'));
  const raiz = fs.statSync(entrada).isFile() ? path.dirname(entrada) : entrada;
  const destBase = outBase || path.join(raiz, '_normalizado');
  const pngs = listarPngs(entrada);
  console.log(`Normalizando ${pngs.length} imagem(ns) → ${destBase} (${CFG.size}×${CFG.size})`);
  let tot = 0;
  for (const p of pngs) {
    const rel = path.relative(raiz, p);
    const destDir = path.join(destBase, path.dirname(rel));
    fs.mkdirSync(destDir, { recursive: true });
    const nome = path.basename(p).replace(/\.(png|jpg|jpeg|webp)$/i, '.png');
    const outFile = path.join(destDir, nome);
    const prevFile = path.join(destDir, nome.replace(/\.png$/, '.preview.png'));
    try {
      const img = await Jimp.read(p);
      const { out } = processar(img);
      out.deflateLevel(9).filterType(Jimp.PNG_FILTER_AUTO);
      await out.writeAsync(outFile);
      await previewX4(out).writeAsync(prevFile);
      const sz = fs.statSync(outFile).size; tot += sz;
      console.log(`  ${rel.padEnd(40)} ${String(sz).padStart(6)} B`);
    } catch (e) { console.log(`  ${rel} — ERRO: ${e.message}`); }
  }
  const n = pngs.length || 1;
  console.log(`\nTotal: ${(tot / 1024).toFixed(1)} KB | média ${Math.round(tot / n)} B/sprite | base64 aprox ${(tot * 4 / 3 / 1024).toFixed(1)} KB`);
}

main();
