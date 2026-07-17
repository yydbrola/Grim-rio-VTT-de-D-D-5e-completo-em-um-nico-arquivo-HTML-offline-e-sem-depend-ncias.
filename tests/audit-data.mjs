// Auditoria dos dados SRD contra os mínimos do §13 e contratos do calc.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const g = { window: undefined };
const ctx = vm.createContext(globalThis === undefined ? {} : { console, Math, JSON, Date, Array, Object, String, Number, parseInt, parseFloat });

function load(f) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}
// vendor/lz-string primeiro: o bestiário estendido é armazenado comprimido (base64) e
// descomprime no load via g.LZString — sem isso o array volta vazio (fallback) e a contagem falha.
['vendor/lz-string.min.js','data/srd.classes.js','data/srd.classes.extra.js','data/srd.races.js','data/srd.backgrounds.js','data/srd.spells.js','data/srd.spells.extra.js','data/srd.equipment.js','data/srd.monsters.js','data/srd.monsters.extra.js','data/srd.world.js','data/tables.js'].filter((f) => fs.existsSync(path.join(ROOT, f))).forEach(load);
const D = vm.runInContext('globalThis.DND_DATA', ctx);

let fails = 0;
const check = (nome, cond, det) => {
  if (cond) console.log('PASS', nome);
  else { console.log('FAIL', nome, det || ''); fails++; }
};

// Classes
const cls = D.classes || {};
check('12 classes', Object.keys(cls).length === 12, Object.keys(cls).join(','));
for (const [id, c] of Object.entries(cls)) {
  check(`classe ${id}: dadoVida/salvaguardas/asiNiveis`, c.dadoVida >= 6 && Array.isArray(c.salvaguardas) && c.salvaguardas.length === 2 && Array.isArray(c.asiNiveis));
  if (c.conjuracao) {
    const cj = c.conjuracao;
    if (cj.truquesConhecidos) check(`classe ${id}: truques[20]`, cj.truquesConhecidos.length === 20);
    if (cj.magiasConhecidas) check(`classe ${id}: conhecidas[20]`, cj.magiasConhecidas.length === 20);
  }
}
check('guerreiro asiNiveis = [4,6,8,12,14,16,19]', JSON.stringify(cls.guerreiro?.asiNiveis) === '[4,6,8,12,14,16,19]');

// SUBCLASSES COMPLETAS (srd.classes.extra.js): 105 no total, elenco cheio por classe
const totSub = Object.values(cls).reduce((s, c) => s + (c.subclasses || []).length, 0);
check('105 subclasses no total', totSub === 105, totSub);
for (const [id, c] of Object.entries(cls)) {
  const subs = c.subclasses || [];
  check(`classe ${id}: ≥7 subclasses`, subs.length >= 7, subs.length);
  const subIds = new Set();
  let subRuim = null;
  for (const s of subs) {
    if (subIds.has(s.id)) { subRuim = 'id duplicado: ' + s.id; break; }
    subIds.add(s.id);
    if (!(s.nome && s.nomeOriginal && s.descricao && s.tags && Array.isArray(s.features) && s.features.length >= 3 && s.nivelEscolha >= 1)) { subRuim = s.id + ' incompleto'; break; }
  }
  check(`classe ${id}: subclasses íntegras (ids únicos, features≥3, tags)`, subRuim === null, subRuim || '');
}
const mb = (cls.guerreiro?.subclasses || []).find((s) => s.id === 'mestre-batalha');
check('Mestre de Batalha tem ≥8 manobras (opcoesInternas)', !!(mb && mb.opcoesInternas && (mb.opcoesInternas.opcoes || []).length >= 8), mb ? (mb.opcoesInternas?.opcoes || []).length : 'ausente');
check('ladino asiNiveis = [4,8,10,12,16,19]', JSON.stringify(cls.ladino?.asiNiveis) === '[4,8,10,12,16,19]');
check('18 perícias', (D.pericias || []).length === 18);

// Raças
const racas = Array.isArray(D.racas) ? D.racas : Object.values(D.racas || {});
check('9 raças', racas.length === 9, racas.map(r => r.id).join(','));
check('anão pvBonusPorNivel=1', racas.find(r => r.id === 'anao')?.pvBonusPorNivel === 1);

// Antecedentes
const ants = Array.isArray(D.antecedentes) ? D.antecedentes : Object.values(D.antecedentes || {});
check('6 antecedentes', ants.length === 6);
for (const a of ants) check(`antecedente ${a.id}: tabelas 8/6/6/6`, a.tracos?.length >= 8 && a.ideais?.length >= 6 && a.vinculos?.length >= 6 && a.defeitos?.length >= 6);

// Magias
const mg = D.magias || [];
const conta = (cl, ci) => mg.filter(s => s.circulo === ci && (s.classes || []).includes(cl)).length;
console.log('  magias total:', mg.length);
console.log('  mago 0..3:', [0,1,2,3].map(c => conta('mago', c)).join('/'));
console.log('  clerigo 0..3:', [0,1,2,3].map(c => conta('clerigo', c)).join('/'));
check('mago círc.0 ≥ 13', conta('mago', 0) >= 13, conta('mago', 0));
check('mago círc.1 ≥ 24', conta('mago', 1) >= 24, conta('mago', 1));
check('mago círc.2 ≥ 24', conta('mago', 2) >= 24, conta('mago', 2));
check('mago círc.3 ≥ 18', conta('mago', 3) >= 18, conta('mago', 3));
check('clerigo círc.0 ≥ 7', conta('clerigo', 0) >= 7, conta('clerigo', 0));
check('clerigo círc.1 ≥ 13', conta('clerigo', 1) >= 13, conta('clerigo', 1));
check('clerigo círc.2 ≥ 15', conta('clerigo', 2) >= 15, conta('clerigo', 2));
check('clerigo círc.3 ≥ 16', conta('clerigo', 3) >= 16, conta('clerigo', 3));
check('magias têm nomeOriginal', mg.every(s => s.nomeOriginal));
check('magiasMeta presente', !!D.magiasMeta);

// SRD COMPLETO (srd.spells.extra.js): 319 magias, todos os círculos, todas as classes
check('SRD completo: 319 magias', mg.length === 319, mg.length);
for (let ci = 0; ci <= 9; ci++) check(`círculo ${ci} tem magias`, mg.some(s => s.circulo === ci));
for (const cl of ['bardo', 'bruxo', 'clerigo', 'druida', 'feiticeiro', 'mago']) {
  check(`${cl}: tem truques e magias`, conta(cl, 0) >= 2 && mg.some(s => s.circulo > 0 && (s.classes || []).includes(cl)), `truques=${conta(cl, 0)}`);
}
for (const cl of ['paladino', 'patrulheiro']) {
  check(`${cl}: tem magias de 1º-5º`, [1, 2, 3, 4, 5].every(ci => conta(cl, ci) >= 1), [1,2,3,4,5].map(ci => conta(cl, ci)).join('/'));
}
const mgIdsDup = (() => { const seen = new Set(); for (const s of mg) { if (seen.has(s.id)) return s.id; seen.add(s.id); } return null; })();
check('ids de magia únicos', mgIdsDup === null, mgIdsDup ? 'duplicado: ' + mgIdsDup : '');
check('magias: campos obrigatórios', mg.every(s => s.id && s.nome && s.circulo != null && s.escola && s.tempo && s.alcance && s.duracao && s.resumo && Array.isArray(s.classes)));
check('cobertura marcada completa (sem aviso parcial)', !!(D.magiasMeta.completas && D.magiasMeta.completas.bardo && D.magiasMeta.completas.druida && !D.magiasMeta.aviso));

// Equipamento
const eq = D.equipamento || {};
check('armaduras ≥ 13 (12+escudo)', (eq.armaduras || []).length >= 13, (eq.armaduras || []).length);
check('armas ≥ 20', (eq.armas || []).length >= 20, (eq.armas || []).length);
check('pacotes ≥ 6', (eq.pacotes || []).length >= 6, (eq.pacotes || []).length);
check('armadura couro caBase=11 somaDes', eq.armaduras?.find(a => a.id === 'couro')?.caBase === 11);

// Integridade referencial: magiasBonus de SUBCLASSE → magias reais, sem duplicata na mesma subclasse.
// (Guarda nova: um id trocado/duplicado — como a perdicao 2× do Domínio da Ordem — passa batido sem isto.)
{
  const idsMagia = new Set((D.magias || []).map((m) => m.id));
  let ruim = null;
  for (const [cid, c] of Object.entries(cls)) {
    for (const s of c.subclasses || []) {
      const vistos = new Set();
      for (const grupo of s.magiasBonus || []) {
        for (const mid of grupo.magiaIds || []) {
          if (!idsMagia.has(mid)) { ruim = `${cid}/${s.id}: magia inexistente '${mid}'`; break; }
          if (vistos.has(mid)) { ruim = `${cid}/${s.id}: magia duplicada '${mid}'`; break; }
          vistos.add(mid);
        }
        if (ruim) break;
      }
      if (ruim) break;
    }
    if (ruim) break;
  }
  check('magiasBonus de subclasses: ids existem e sem duplicatas', ruim === null, ruim || '');
}

// Integridade referencial: equipInicial estruturado → toda Concessao {cat,id} resolve no catálogo.
{
  const cat = {
    arma: new Set((eq.armas || []).map((a) => a.id)),
    armadura: new Set((eq.armaduras || []).map((a) => a.id)),
    pacote: new Set((eq.pacotes || []).map((p) => p.id)),
    item: new Set((eq.itensGerais || []).map((i) => i.id)),
  };
  let ruim = null;
  const validaCon = (con, onde) => {
    if (!con || con.escolherArma || con.nome) return;
    if (!con.cat || !cat[con.cat]) { ruim = `${onde}: cat inválida '${con && con.cat}'`; return; }
    if (!cat[con.cat].has(con.id)) ruim = `${onde}: ${con.cat} inexistente '${con.id}'`;
  };
  for (const [cid, c] of Object.entries(cls)) {
    const ki = c.equipInicial || {};
    check(`classe ${cid}: equipInicial estruturado (fixo+escolhas+ouro)`, Array.isArray(ki.fixo) && Array.isArray(ki.escolhas) && !!ki.ouroAlternativo);
    (ki.fixo || []).forEach((con) => validaCon(con, cid + '/fixo'));
    (ki.escolhas || []).forEach((linha, li) => (linha.opcoes || []).forEach((op) => (op.itens || []).forEach((con) => validaCon(con, `${cid}/escolha${li}`))));
    if (ruim) break;
  }
  check('equipInicial: toda concessão {cat,id} resolve no catálogo', ruim === null, ruim || '');
}

// Monstros
const ms = D.monstros || [];
const crNum = (cr) => cr === '1/8' ? 0.125 : cr === '1/4' ? 0.25 : cr === '1/2' ? 0.5 : parseFloat(cr);
const f = { baixo: 0, medio: 0, alto: 0, epico: 0 };
const tipos = new Set();
for (const m of ms) {
  const n = crNum(m.cr);
  if (n <= 1) f.baixo++; else if (n <= 4) f.medio++; else if (n <= 10) f.alto++; else f.epico++;
  tipos.add(m.tipo);
}
console.log('  monstros:', ms.length, 'CR0-1:', f.baixo, 'CR2-4:', f.medio, 'CR5-10:', f.alto, 'CR11+:', f.epico, 'tipos:', tipos.size, [...tipos].join(','));
check('≥24 monstros', ms.length >= 24, ms.length);
check('CR 0–1 ≥ 8', f.baixo >= 8);
check('CR 2–4 ≥ 8', f.medio >= 8);
check('CR 5–10 ≥ 5', f.alto >= 5);
check('CR 11+ ≥ 3', f.epico >= 3);
check('≥6 tipos', tipos.size >= 6);
for (const m of ms) {
  const l = m.lore || {};
  if (!(l.descricao && l.ecologia && l.comportamento && l.taticas && Array.isArray(l.ganchos) && l.fraseMestre)) {
    check(`monstro ${m.id}: lore completo`, false); break;
  }
}
check('monstros têm lore completo', ms.every(m => m.lore && m.lore.descricao && m.lore.ecologia && m.lore.comportamento && m.lore.taticas && m.lore.fraseMestre));
check('monstros têm nomeOriginal/xp/atributos', ms.every(m => m.nomeOriginal && typeof m.xp === 'number' && m.atributos && m.atributos.for));

// Bestiário expandido (pipeline): integridade das ações e ids
check('bestiário ampliado (≥300 no total após pipeline)', ms.length >= 300, ms.length);
const idsDup = (() => { const seen = new Set(); for (const m of ms) { if (seen.has(m.id)) return m.id; seen.add(m.id); } return null; })();
check('ids de monstro únicos', idsDup === null, idsDup ? 'duplicado: ' + idsDup : '');
let acaoRuim = null;
for (const m of ms) {
  for (const a of (m.acoes || []).concat(m.acoesLendarias || [])) {
    if (a.tipo === 'ataque') {
      if (typeof a.bonus !== 'number') { acaoRuim = `${m.id}/${a.nome}: bonus não numérico`; break; }
      if (a.dano != null && !/^\d+d\d+([+-]\d+)?$/.test(a.dano)) { acaoRuim = `${m.id}/${a.nome}: dano malformado "${a.dano}"`; break; }
    }
  }
  if (acaoRuim) break;
}
check('ações de ataque: bonus numérico e dano bem-formado', acaoRuim === null, acaoRuim || '');
const autoTrad = ms.filter(m => m.autoTraduzido).length;
console.log('  monstros com prosa autoTraduzido (badge):', autoTrad);
check('todo monstro tem token válido (id p/ svg)', ms.every(m => m.id && m.arte), '');

// Tabelas GM
const T = D.tabelas || {};
check('tabelas: nomes/tavernas/rumores/loot/encontrosPorBioma', !!(T.nomes && T.tavernas && T.rumores && T.loot && T.encontrosPorBioma));
const idsMonstros = new Set(ms.map(m => m.id));
let refsRuins = [];
for (const [bioma, faixas] of Object.entries(T.encontrosPorBioma || {})) {
  for (const [faixa, ids] of Object.entries(faixas)) {
    for (const id of ids) if (!idsMonstros.has(id)) refsRuins.push(`${bioma}/${faixa}/${id}`);
  }
}
check('encontrosPorBioma referencia só ids existentes', refsRuins.length === 0, refsRuins.slice(0, 5).join(' '));
check('7 biomas em encontrosPorBioma', Object.keys(T.encontrosPorBioma || {}).length >= 7, Object.keys(T.encontrosPorBioma || {}).join(','));

// Sprites (retratos de PC) + ícones — integridade da arte embutida (base64).
// Hoje só sprites tem conteúdo; icones.js é vazio por contrato (fallback → emoji).
['data/sprites.js', 'data/icones.js'].filter((f) => fs.existsSync(path.join(ROOT, f))).forEach(load);
{
  const spriteIds = (typeof D.spritesIds === 'function' ? D.spritesIds() : []) || [];
  check('sprites: mapa de retratos não-vazio', spriteIds.length >= 16, spriteIds.length);
  const PREFIXO = 'data:image/png;base64,';
  let ruim = null;
  for (const id of spriteIds) {
    const uri = D.spriteURI(id);
    if (!uri || uri.indexOf(PREFIXO) !== 0) { ruim = id + ': não é data:image/png;base64'; break; }
    const b64 = uri.slice(PREFIXO.length);
    const buf = Buffer.from(b64, 'base64');
    // round-trip detecta truncamento/corrupção; magic bytes confirmam PNG real.
    if (buf.length < 100 || buf.toString('base64') !== b64) { ruim = id + ': base64 corrompido/truncado'; break; }
    if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47)) { ruim = id + ': bytes não são PNG'; break; }
  }
  check('sprites: todo id resolve a PNG base64 íntegro (assinatura + round-trip)', ruim === null, ruim || (spriteIds.length + ' sprites'));
  // Toda classe precisa de ao menos um retrato (spriteRetratoPC cai no da classe se não houver o combo exato).
  const semArte = Object.keys(cls).filter((cid) => !D.spriteRetratoPC(cid, 'humano'));
  check('sprites: toda classe tem retrato (fallback por classe)', semArte.length === 0, semArte.join(','));
  check('spriteRetratoPC: combo exato mago-elfo resolve', D.spriteRetratoPC('mago', 'elfo') === 'pc-mago-elfo');
  check('spriteRetratoPC: classe inexistente → null (graceful)', D.spriteRetratoPC('__nao_existe__', 'humano') === null);
  // Ícones: contrato de fallback + integridade de qualquer arte futura.
  const icoIds = (typeof D.iconesIds === 'function' ? D.iconesIds() : []) || [];
  let icoRuim = null;
  for (const k of icoIds) {
    const uri = D.iconeURI(k);
    if (!uri || !/^data:image\/png;base64,/.test(uri)) { icoRuim = k + ': URI inválida'; break; }
    const b64 = uri.replace(/^data:image\/png;base64,/, '');
    if (Buffer.from(b64, 'base64').toString('base64') !== b64) { icoRuim = k + ': base64 corrompido'; break; }
  }
  check('ícones: iconeURI(desconhecido) → null (contrato de fallback → emoji)', D.iconeURI('__nao_existe__') === null);
  check('ícones: todo id (se houver) decodifica base64', icoRuim === null, icoRuim || (icoIds.length + ' ícones'));
}

// Proibições
for (const fpath of ['data/srd.classes.js','data/srd.races.js','data/srd.backgrounds.js','data/srd.spells.js','data/srd.spells.extra.js','data/srd.equipment.js','data/srd.monsters.js','data/srd.monsters.extra.js','data/srd.world.js','data/tables.js','data/sprites.js','data/icones.js'].filter((f) => fs.existsSync(path.join(ROOT, f)))) {
  const src = fs.readFileSync(path.join(ROOT, fpath), 'utf8');
  check(`${fpath}: sem Math.random`, !/Math\.random\s*\(/.test(src));
  check(`${fpath}: sem </` + 'script> literal', !src.includes('</' + 'script>'));
}
const nVerificar = JSON.stringify(D).match(/verificar/g);
console.log('  campos "verificar":', nVerificar ? nVerificar.length : 0);

console.log(fails === 0 ? '\nAUDITORIA OK' : `\n${fails} FALHAS`);
process.exit(fails === 0 ? 0 : 1);
