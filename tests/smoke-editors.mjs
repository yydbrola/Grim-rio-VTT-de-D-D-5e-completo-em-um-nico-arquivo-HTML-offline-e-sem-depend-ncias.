// Smoke de editores: abre os drawers/modais de cada tela (mestre + jogador) e valida
// que cada um: (a) abre sem exceção, (b) tem conteúdo, (c) NÃO vaza HTML de ícone como
// texto ('<span class="ico'), (d) fecha. Cobre "navegação falha" + "texto desestruturado"
// nos editores, onde o smoke-nav (que só renderiza a tela) não chega.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let html = fs.readFileSync(path.join(ROOT, 'dist', 'index.html'), 'utf8');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
  const p = path.join(ROOT, 'dist', src);
  return fs.existsSync(p) ? `<script>${fs.readFileSync(p, 'utf8')}</script>` : m;
});
const vc = new VirtualConsole();
vc.on('jsdomError', (e) => { if (!/scrollTo/.test(e.message)) console.error('[jsdom]', e.message); });
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
w.HTMLElement.prototype.setPointerCapture = function () {};
w.HTMLElement.prototype.releasePointerCapture = function () {};
// jsdom não implementa Blob URL / print — stub para exercitar exports sem ruído
if (!w.URL.createObjectURL) w.URL.createObjectURL = () => 'blob:test';
if (!w.URL.revokeObjectURL) w.URL.revokeObjectURL = () => {};
w.print = () => {};
await new Promise((r) => setTimeout(r, 300));

const App = w.App, S = w.DND.state, doc = w.document;
App.garantirCampanha();

// ---- Semear campanha com um pouco de tudo (para editores de "editar" terem alvo) ----
App.commit('seed editores', (c) => {
  const pc = S.novoPersonagem(); pc.identidade.nome = 'Herói'; pc.racas = ['humano'];
  pc.classes = [{ classe: 'guerreiro', nivel: 3, subclasse: 'campeao' }]; c.personagens.push(pc);
  const npc = S.novoNpc(); npc.nome = 'Taverneiro'; c.npcs.push(npc);
  const npc2 = S.novoNpc(); npc2.nome = 'Vilão'; c.npcs.push(npc2);
  c.faccoes.push({ id: S.uid('fac'), nome: 'A Guilda', objetivo: '', atitude: 'neutra', tipo: 'guilda', poder: { influencia: 50, recursos: 'modesto', alcance: 'local' }, hierarquia: [], reputacao: {}, notas: '' });
  c.locais.push({ id: S.uid('loc'), nome: 'A Cripta', tipo: 'masmorra', descricao: '', notas: '', mestreOnly: true });
  c.deidades.push(S.novaDeidade()); c.deidades[0].nome = 'Pelor';
  c.assentamentos.push(S.novoAssentamento()); c.assentamentos[0].nome = 'Vilarejo';
  c.reinos.push(S.novoReino()); c.reinos[0].nome = 'Reino do Norte';
  const mis = S.novaMissao(); mis.titulo = 'Achar a cripta'; mis.estado = 'ativa'; c.missoes.push(mis);
  const mapa = S.novoMapa('M1', 'masmorra', 20, 20, 11); const ger = w.DND.mapas.gerar('masmorra', 20, 20, 11);
  mapa.camadas.terreno = ger.terreno; mapa.camadas.objetos = ger.objetos || []; mapa.camadas.fog = S.fogEncode(new Array(400).fill(1)); c.mapas.push(mapa);
  c.diario.push({ id: S.uid('dia'), quando: new Date().toISOString(), sessao: 1, titulo: 'Recap', texto: 'ok', mestreOnly: true });
  c.tesouro.push({ id: S.uid('tes'), nome: 'Adaga +1', qtd: 1, notas: '' });
  const rot = c.roteiros[0]; const n1 = S.novoNodo('exposition', 40, 40); n1.payload = { titulo: 'Cena', texto: 'x' }; rot.nodos.push(n1);
  const sp = w.DND.snapshots.criar(c, 'marco', 'manual', null); c.savePoints.push(sp);
  c.meta.calendario.eventos.push({ id: S.uid('ev'), titulo: 'Festa', dia: 5, mes: 1, ano: 1490, nota: '' });
});
App.state.pcAtualId = App.state.campanha.personagens[0].id;

let fails = 0, aberturas = 0;
const ABRE = /Novo|Nova|Adicionar|Criar|Editar|Exportar|Comparar|Vincular|Renomear|Gerenciar|Detalhes|Subir de n|Level|Descanso|Ver/i;
const EVITA = /Apagar|Remover|Excluir|Limpar|Voltar|Fechar|Cancelar|Salvar|Iniciar|Rolar/i;

function abrirEValidar(rotulo, telaConteudo) {
  // snapshot dos botões-candidatos (refs estáveis enquanto não houver re-render)
  const botoes = Array.from(telaConteudo.querySelectorAll('button')).filter((b) => {
    const t = (b.textContent || '').trim();
    const al = b.getAttribute('aria-label') || '';
    if (b.dataset.nav || b.dataset.passo || b.dataset.sub) return false;
    if (EVITA.test(t) || EVITA.test(al)) return false;
    return ABRE.test(t) || ABRE.test(al);
  });
  for (const b of botoes) {
    if (!b.isConnected) continue; // a tela re-renderizou — ref inválida
    const telaAntes = App.state.tela;
    let abriu = null;
    try { b.click(); } catch (e) { console.log(`FAIL ${rotulo} [${(b.textContent || '').trim().slice(0, 24)}]: exceção ${e.message}`); fails++; continue; }
    abriu = doc.getElementById('drawer') || doc.getElementById('modal-overlay');
    if (abriu) {
      aberturas++;
      const txt = abriu.textContent || '';
      const rot2 = (b.textContent || '').trim().slice(0, 24);
      if (txt.indexOf('<span class="ico') >= 0) { console.log(`FAIL ${rotulo} [${rot2}]: HTML de ícone vazou como texto`); fails++; }
      else if (txt.replace(/\s/g, '').length < 3) { console.log(`FAIL ${rotulo} [${rot2}]: editor vazio`); fails++; }
      App.fecharModal(); App.fecharDrawer();
    } else if (App.state.tela !== telaAntes) {
      App.state.tela = telaAntes; App.state.params = {}; App.render(); // navegou — restaura e para
      break;
    }
  }
}

const telasMestre = ['visao-geral', 'npcs', 'mundo', 'missoes', 'sessao', 'diario', 'timeline', 'mapas', 'roteiro', 'ferramentas', 'compendio'];
for (const tela of telasMestre) {
  App.state.papel = 'mestre'; App.state.tela = tela; App.state.params = {};
  try { App.render(); } catch (e) { console.log(`FAIL render ${tela}: ${e.message}`); fails++; continue; }
  const conteudo = doc.getElementById('conteudo');
  if (!conteudo) { console.log(`FAIL ${tela}: sem #conteudo`); fails++; continue; }
  abrirEValidar(tela, conteudo);
  console.log(`PASS editores/${tela}`);
}
// jogador: ficha subs
for (const sub of ['combate', 'magias', 'inventario', 'historia']) {
  App.state.papel = 'jogador'; App.state.tela = 'ficha'; App.state.params = { sub };
  try { App.render(); } catch (e) { console.log(`FAIL render ficha/${sub}: ${e.message}`); fails++; continue; }
  const conteudo = doc.getElementById('conteudo');
  abrirEValidar(`ficha/${sub}`, conteudo);
  console.log(`PASS editores/ficha/${sub}`);
}

console.log(`\n${aberturas} editores abertos e validados`);
console.log(fails ? `${fails} FALHAS DE EDITOR` : 'SMOKE EDITORS OK');
process.exit(fails ? 1 : 0);
