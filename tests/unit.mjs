// Testes unitários da camada determinística (CC.3.2) — sem navegador.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = vm.createContext({ console, Math, JSON, Date, Array, Object, String, Number, parseInt, parseFloat, Infinity, RegExp });

const CORE = [
  'vendor/lz-string.min.js', 'vendor/fuse.min.js',
  'src/core/prng.js', 'src/core/dice.js', 'src/core/state.js', 'src/core/undo.js',
  'src/core/storage.js', 'src/core/uiutil.js', 'src/core/icons.js',
  'data/srd.classes.js', 'data/srd.races.js', 'data/srd.backgrounds.js',
  'data/srd.spells.js', 'data/srd.equipment.js', 'data/srd.monsters.js', 'data/tables.js',
  'src/char/calc.js', 'src/char/avatar.js', 'src/gm/maps.js', 'src/core/snapshots.js',
];
for (const f of CORE) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) { console.log('SKIP (ausente):', f); continue; }
  vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: f });
}
const G = vm.runInContext('globalThis', ctx);
const DND = G.DND, S = DND.state, C = DND.calc;

let fails = 0;
const t = (nome, cond, det) => {
  if (cond) console.log('PASS', nome);
  else { console.log('FAIL', nome, det == null ? '' : String(det)); fails++; }
};

// ===== PRNG =====
{
  const a = DND.prng.createRng('x'), b = DND.prng.createRng('x'), c = DND.prng.createRng('y');
  t('PRNG mesma seed ⇒ mesma sequência', [a.next(), a.next()].join() === [b.next(), b.next()].join());
  t('PRNG seeds distintas ⇒ distintas', DND.prng.createRng('x').next() !== c.next());
  const rng = DND.prng.createRng(1);
  let ok = true;
  for (let i = 0; i < 200; i++) { const v = rng.int(1, 6); if (v < 1 || v > 6) ok = false; }
  t('PRNG int respeita faixa', ok);
}
// ===== Grep: Math.random proibido em caminhos procedurais =====
{
  const alvos = [];
  const varre = (dir) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      if (e.isDirectory()) varre(dir + '/' + e.name);
      else if (e.name.endsWith('.js')) alvos.push(dir + '/' + e.name);
    }
  };
  varre('src'); varre('data');
  // Detecta USO (com parênteses) — comentários que citam a proibição não contam.
  const infratores = alvos.filter((f) => /Math\.random\s*\(/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  t('Math.random ausente de src/ e data/', infratores.length === 0, infratores.join(','));

  // G1 (estático): tip()/<button> DENTRO de um <button> = HTML inválido (o parser ejeta e
  // quebra o layout). Checagem no fonte porque o DOM já vem "des-aninhado" pelo parser.
  const nested = /<button\b[^>]*>(?:(?!<\/button>)[\s\S])*?(?:\btip\(|<button\b)/;
  const btnInfr = alvos.filter((f) => nested.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  t('Nenhum tip()/<button> aninhado dentro de <button>', btnInfr.length === 0, btnInfr.join(','));

  // G3 (estático): mutação/navegação de tela deve usar App.renderConteudo(), NÃO App.render()
  // (que reconstrói a shell = "reload"). Só shell.js (define) e diagnostics.js (auto-teste) podem chamar.
  const permitido = new Set(['src/ui/shell.js', 'src/ui/diagnostics.js']);
  const chamaRender = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/).some((ln) => {
    const i = ln.indexOf('App.render('); if (i < 0) return false;
    const antes = ln.slice(0, i);
    return !antes.includes('//') && !antes.trimStart().startsWith('*'); // ignora comentários
  });
  const renderInfr = alvos.filter((f) => !permitido.has(f) && chamaRender(f));
  t('App.render() só em shell.js/diagnostics.js (telas usam renderConteudo)', renderInfr.length === 0, renderInfr.join(','));

  // G6 (estático): o título de App.drawer/App.confirmar é ESCAPADO (esc) — não pode conter
  // icon()/HTML (senão vaza como texto). O ícone vai no corpo (html cru), não no título.
  const tituloComHtml = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').split(/\r?\n/).some((ln) => {
    const m = ln.match(/App\.(?:drawer|confirmar)\(/);
    if (!m) return false;
    const resto = ln.slice(m.index + m[0].length);
    const virg = resto.indexOf(','); // título = 1º argumento (nenhum título do app tem vírgula literal)
    const titulo = virg >= 0 ? resto.slice(0, virg) : resto;
    return /\bicon\(|<[a-z]/i.test(titulo);
  });
  const tituloInfr = alvos.filter(tituloComHtml);
  t('Título de drawer/confirmar sem icon()/HTML (é escapado)', tituloInfr.length === 0, tituloInfr.join(','));

  // G8 (estático): comentário CSS não pode conter prosa acentuada — sinal de que a sequência
  // fecha-comentário (asterisco+barra) vazou no meio de um comentário e "engoliu" a regra
  // seguinte (foi o que zerou o padding de .card). Após remover os comentários, o CSS restante
  // não deve ter acentos/travessão (conteúdo legítimo usa escapes \25C6, não unicode cru).
  const cssFiles = fs.readdirSync(path.join(ROOT, 'src/css')).filter((f) => f.endsWith('.css')).map((f) => 'src/css/' + f);
  const cssVazado = cssFiles.filter((f) => {
    const semComent = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    return /[—áéíóúâêôãõçÁÉÍÓÚÂÊÔÃÕÇ]/.test(semComent);
  });
  t('Comentário CSS não vaza (sem asterisco+barra no meio engolindo regra)', cssVazado.length === 0, cssVazado.join(','));
}
// ===== Cálculos de ficha (§21) =====
{
  const pc = S.novoPersonagem();
  pc.classes = [{ classe: 'guerreiro', nivel: 5 }];
  t('guerreiro nv5 → prof +3', C.derivar(pc).prof === 3);
}
{
  const pc = S.novoPersonagem();
  pc.classes = [{ classe: 'mago', nivel: 1 }];
  pc.atributos.int = 16;
  const d = C.derivar(pc);
  t('mago INT 16 → CD 13', d.conjuracao && d.conjuracao.cd === 13, d.conjuracao && d.conjuracao.cd);
  t('mago nv1 → 2 espaços de 1º', d.conjuracao && d.conjuracao.slots[0] === 2);
}
{
  // Conjurador 1/3 (Cavaleiro Éldrico/Trapaceiro Arcano): tabela EXATA do PHB —
  // floor(nv/3) sobre a tabela completa erraria nos níveis fora dos múltiplos de 3.
  const T = C.SLOTS_TERCO;
  t('SLOTS_TERCO tem 20 níveis', Array.isArray(T) && T.length === 20);
  t('1/3: nv3 = 2 espaços de 1º', JSON.stringify(T[2]) === '[2,0,0,0]', JSON.stringify(T[2]));
  t('1/3: nv4 = 3 de 1º (não 2)', T[3][0] === 3, JSON.stringify(T[3]));
  t('1/3: nv7 = [4,2]', JSON.stringify(T[6]) === '[4,2,0,0]', JSON.stringify(T[6]));
  t('1/3: nv13 = [4,3,2]', JSON.stringify(T[12]) === '[4,3,2,0]', JSON.stringify(T[12]));
  t('1/3: nv20 = [4,3,3,1]', JSON.stringify(T[19]) === '[4,3,3,1]', JSON.stringify(T[19]));
}
{
  const pc = S.novoPersonagem();
  pc.classes = [{ classe: 'barbaro', nivel: 1 }];
  pc.atributos.con = 16;
  pc.racas = ['humano'];
  const d = C.derivar(pc);
  // humano: +1 em tudo → CON 17 (+3); bárbaro d12 → 12+3 = 15
  t('PV nv1 = dado máx + CON (bárbaro CON 17 → 15)', d.pvMax === 15, d.pvMax);
}
{
  t('Point Buy 27 aceito', C.custoPointBuy({ for: 15, des: 15, con: 15, int: 8, sab: 8, car: 8 }) === 27);
  t('Point Buy fora de faixa → null', C.custoPointBuy({ for: 16, des: 8, con: 8, int: 8, sab: 8, car: 8 }) === null);
}
{
  const pc = S.novoPersonagem();
  pc.classes = [{ classe: 'monge', nivel: 1 }];
  pc.atributos.des = 16; pc.atributos.sab = 14;
  t('CA monge sem armadura = 10+DES+SAB', C.derivar(pc).ca === 15, C.derivar(pc).ca);
}
{
  const pc = S.novoPersonagem();
  pc.classes = [{ classe: 'guerreiro', nivel: 1 }];
  pc.atributos.des = 16;
  pc.armadura = { armaduraId: 'cota-de-malha', escudo: true };
  const d = C.derivar(pc);
  t('CA cota de malha (16, sem DES) + escudo = 18', d.ca === 18, d.ca + ' (' + d.caFonte + ')');
}
// ===== Dados =====
{
  const rng = DND.prng.createRng(7);
  const r = DND.dice.roll('4d6dl', { rng });
  t('4d6dl rola 4 e descarta 1', r.detalhes[0].rolagens.length === 4 && r.detalhes[0].descartado != null);
  t('expressão inválida → erro amigável', !!DND.dice.roll('abc').erro);
}
// ===== Dados: vantagem/desvantagem (d20) e drop-highest (dh) — invariantes, sem hardcode =====
{
  const rAdv = DND.dice.roll('1d20', { rng: DND.prng.createRng(3), vantagem: 'adv' });
  const dA = rAdv.detalhes[0];
  t('vantagem: mantém o MAIOR dos 2 d20', dA.tipo === 'd20' && dA.rolagens.length === 2 && dA.mantido === Math.max(dA.rolagens[0], dA.rolagens[1]) && rAdv.total === dA.mantido, JSON.stringify(dA));
  const rDis = DND.dice.roll('1d20', { rng: DND.prng.createRng(3), vantagem: 'dis' });
  const dD = rDis.detalhes[0];
  t('desvantagem: mantém o MENOR dos 2 d20', dD.mantido === Math.min(dD.rolagens[0], dD.rolagens[1]) && rDis.total === dD.mantido, JSON.stringify(dD));
  // Mesma seed ⇒ mesmo par de rolagens ⇒ max ≥ min.
  t('mesma seed: vantagem ≥ desvantagem', rAdv.total >= rDis.total, rAdv.total + ' vs ' + rDis.total);
  // Vantagem só se aplica a d20 ÚNICO — 2d20 rola normal (2 dados, sem par extra).
  const r2 = DND.dice.roll('2d20', { rng: DND.prng.createRng(3), vantagem: 'adv' });
  t('vantagem ignora 2d20 (só d20 único)', r2.detalhes[0].tipo === '2d20' && r2.detalhes[0].rolagens.length === 2, JSON.stringify(r2.detalhes[0]));
  // Drop-highest: descarta o MAIOR; subtotal = soma − maior.
  const rDh = DND.dice.roll('4d6dh', { rng: DND.prng.createRng(9) });
  const dh = rDh.detalhes[0];
  const semMax = dh.rolagens.reduce((a, b) => a + b, 0) - Math.max(...dh.rolagens);
  t('4d6dh descarta o MAIOR (subtotal = soma − maior)', dh.rolagens.length === 4 && dh.descartado === Math.max(...dh.rolagens) && dh.subtotal === semMax, JSON.stringify(dh));
}
// ===== esc(): escape de HTML (defesa XSS — < > & " ' viram entidades) =====
{
  const esc = DND.ui.esc;
  t('esc escapa < > & " \'', esc('<b>"Tom & Jerry" \'x\'</b>') === '&lt;b&gt;&quot;Tom &amp; Jerry&quot; &#39;x&#39;&lt;/b&gt;', esc('<b>"Tom & Jerry" \'x\'</b>'));
  t('esc trata & primeiro (sem dupla-escapada)', esc('&lt;') === '&amp;lt;', esc('&lt;'));
  t('esc trata null/undefined/número', esc(null) === '' && esc(undefined) === '' && esc(5) === '5');
}
// ===== Round-trip export→import =====
{
  const c = S.novaCampanha('RT');
  const pc = S.novoPersonagem();
  pc.identidade.nome = 'Ana';
  c.personagens.push(pc);
  const json = JSON.stringify(DND.storage.sanitizar(c));
  const res = DND.storage.importarJson(json);
  t('round-trip idêntico', res.ok && JSON.stringify(res.dados) === json);
}
{
  const r = DND.storage.importarJson(JSON.stringify({ schemaVersion: 999 }));
  t('schema futuro falha com mensagem', !r.ok && /999/.test(r.erro));
  const r0 = DND.storage.importarJson(JSON.stringify({ schemaVersion: 0, meta: { nome: 'V' } }));
  t('schema v0 migra', r0.ok && r0.dados.schemaVersion === S.SCHEMA_VERSION);
}
// ===== v5: roteiros (editor de nós) =====
{
  const c = S.novaCampanha('R');
  t('novaCampanha traz roteiros com 1 roteiro', Array.isArray(c.roteiros) && c.roteiros.length === 1);
  const rot = c.roteiros[0];
  t('roteiro tem nodos/arestas/viewport', Array.isArray(rot.nodos) && Array.isArray(rot.arestas) && !!rot.viewport);
  const no = S.novoNodo('skill-check', 5, 7);
  t('novoNodo válido', no.id && no.tipo === 'skill-check' && no.x === 5 && no.y === 7 && ('ref' in no) && typeof no.payload === 'object');
  const ar = S.novaAresta('n1', 'sucesso', 'n2', 'in');
  t('novaAresta válida', ar.id && ar.de === 'n1' && ar.deHandle === 'sucesso' && ar.para === 'n2' && ar.paraHandle === 'in');
  // migração v4→v5 injeta roteiros
  const c4 = S.novaCampanha('M'); c4.schemaVersion = 4; delete c4.roteiros;
  const rm = S.migrar(c4);
  t('migração v4→v5 injeta roteiros', rm.ok && rm.dados.schemaVersion === S.SCHEMA_VERSION && Array.isArray(rm.dados.roteiros));
  // Defesa em profundidade: save legado sem diario/tesouro/coleções ganha-as na migração
  // (senão um push posterior — encerrar encontro, gerador → diário — estoura).
  const cLeg = S.novaCampanha('L'); cLeg.schemaVersion = 5;
  delete cLeg.diario; delete cLeg.tesouro; delete cLeg.favoritosBestiario; delete cLeg.prepChecklist; delete cLeg.meta.calendario;
  const rl = S.migrar(cLeg);
  t('migração backfill: diario/tesouro/coleções e meta.calendario garantidos',
    rl.ok && Array.isArray(rl.dados.diario) && Array.isArray(rl.dados.tesouro)
    && Array.isArray(rl.dados.favoritosBestiario) && rl.dados.prepChecklist && typeof rl.dados.prepChecklist === 'object'
    && rl.dados.meta.calendario && typeof rl.dados.meta.calendario === 'object', JSON.stringify(Object.keys(rl.dados)));
}
{
  const c = S.novaCampanha('K');
  c.apiKey = 'sk-vaza';
  t('export sem chave de API', DND.storage.exportarJson === undefined || JSON.stringify(DND.storage.sanitizar(c)).indexOf('sk-vaza') < 0);
}
// ===== Save points =====
{
  const c = S.novaCampanha('SP');
  c.diario.push({ texto: 'a' });
  const kf = DND.snapshots.criar(c, 'k', 'manual', null);
  c.diario.push({ texto: 'b' });
  const delta = DND.snapshots.criarDelta(c, 'd', kf);
  const volta = DND.snapshots.materializar(delta, [kf, delta]);
  t('delta restaura estado', volta && volta.diario.length === 2);
  const hist = DND.undo.createHistory();
  hist.push('x', {});
  const rest = DND.snapshots.restaurar(kf, hist);
  t('restore keyframe + zera undo', rest && rest.diario.length === 1 && !hist.canUndo());
}
// ===== Fog RLE =====
{
  const arr = Array.from({ length: 3600 }, (_, i) => (i % 7 === 0 ? 0 : 1)); // 60×60
  const rle = S.fogEncode(arr);
  t('fog RLE 60×60 sem perda e compacto', S.fogDecode(rle, 3600).join('') === arr.join('') && rle.length < arr.length);
}
// ===== Mapas =====
if (DND.mapas && DND.mapas.gerar) {
  const a = DND.mapas.gerar('masmorra', 30, 30, 42);
  const b = DND.mapas.gerar('masmorra', 30, 30, 42);
  const c2 = DND.mapas.gerar('masmorra', 30, 30, 43);
  t('mapa mesma seed ⇒ idêntico', JSON.stringify(a) === JSON.stringify(b));
  t('mapa seed distinta ⇒ distinto', JSON.stringify(a) !== JSON.stringify(c2));
  let okBiomas = true;
  for (const bi of ['masmorra', 'castelo', 'floresta', 'deserto', 'caverna', 'montanha', 'neve']) {
    const m = DND.mapas.gerar(bi, 20, 20, 5);
    if (!m || !Array.isArray(m.terreno) || m.terreno.length !== 400) { okBiomas = false; console.log('  bioma inválido:', bi); }
  }
  t('7 biomas geram 20×20 válido', okBiomas);
} else {
  t('módulo mapas presente', false, 'DND.mapas.gerar ausente');
}
// ===== Mapa político removido: renderMapaPolitico não deve mais existir (schema fica p/ saves antigos) =====
t('renderMapaPolitico removido do módulo', !(DND.mapas && DND.mapas.renderMapaPolitico));
{
  const mp = S.novoMapa('Reino', null, null, null, null, 'politico');
  t('novoMapa ainda aceita tipo politico (compat de saves)', mp.tipoMapa === 'politico' && mp.politico && Array.isArray(mp.politico.marcadores));
}

// ===== Iniciais (avatar/token) =====
{
  const svg = DND.avatar.iniciais('Kira Sombra', 100);
  t('iniciais com width/height/viewBox', /width=/.test(svg) && /height=/.test(svg) && /viewBox/.test(svg));
  t('iniciais usa 1-2 letras', />KS<\/text>/.test(svg));
  t('tokenMonstro determinístico', DND.avatar.tokenMonstro('Goblin', 64) === DND.avatar.tokenMonstro('Goblin', 64));
  t('tokenMonstro é alias de iniciais', DND.avatar.tokenMonstro('Goblin', 64) === DND.avatar.iniciais('Goblin', 64));
}

console.log(fails === 0 ? '\nUNIT OK' : `\n${fails} FALHAS`);
process.exit(fails ? 1 : 0);
