// Smoke de navegação: renderiza cada tela registrada nos dois papéis e
// falha se qualquer render lançar exceção (o shell captura e mostra
// .estado-erro — aqui detectamos isso).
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
vc.on('jsdomError', (e) => console.error('[jsdom]', e.message));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc });
const w = dom.window;
if (!w.matchMedia) w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
await new Promise((r) => setTimeout(r, 300));

const App = w.App;
App.garantirCampanha();

// Popula a campanha com um pouco de tudo para os renders exercitarem dados.
App.commit('seed de teste', (c) => {
  const S = w.DND.state;
  const pc = S.novoPersonagem();
  pc.identidade.nome = 'Teste';
  pc.racas = ['humano'];
  pc.classes = [{ classe: 'mago', nivel: 3, subclasse: null }];
  pc.magias.conhecidas = ['bola-de-fogo'].filter((id) => (w.DND_DATA.magias || []).some((m) => m.id === id));
  c.personagens.push(pc);
  const npc = S.novoNpc();
  npc.nome = 'Taverneiro';
  c.npcs.push(npc);
  const mapa = S.novoMapa('M1', 'masmorra', 20, 20, 11);
  const ger = w.DND.mapas.gerar('masmorra', 20, 20, 11);
  mapa.camadas.terreno = ger.terreno;
  mapa.camadas.objetos = ger.objetos || [];
  mapa.camadas.fog = S.fogEncode(new Array(400).fill(1));
  c.mapas.push(mapa);
  const mis = S.novaMissao();
  mis.titulo = 'Achar a cripta';
  c.missoes.push(mis);
  c.diario.push({ id: S.uid('dia'), quando: new Date().toISOString(), sessao: 1, titulo: 'Recap', texto: 'ok', mestreOnly: true });
  const enc = S.novoEncontro();
  enc.ativo = true;
  enc.combatentes.push({ id: S.uid('cb'), nome: 'Goblin 1', tipo: 'monstro', refId: 'goblin', iniciativa: 12, pv: 7, pvMax: 7, pvTemp: 0, ca: 15, condicoes: [], concentracao: false, notas: '' });
  c.encontros.push(enc);
  const sp = w.DND.snapshots.criar(c, 'marco', 'manual', null);
  c.savePoints.push(sp);
});

let fails = 0;
// Guarda C1: HTML de desenvolvedor (ex.: icon() → <svg class="ico ...">) NUNCA deve
// aparecer como texto visível. Se aparecer, foi escapado por engano (esc()/textContent).
function vazamentoHtml(rotulo) {
  const cont = w.document.getElementById('conteudo');
  const txt = cont ? cont.textContent : '';
  if (/<(span|svg|img) class=["']ico/.test(txt)) {
    console.log(`FAIL ${rotulo}: HTML de ícone vazou como texto (esc() sobre markup?)`);
    return true;
  }
  return false;
}
const telas = Object.keys(w.DND.telas);
for (const papel of ['mestre', 'jogador']) {
  App.state.papel = papel;
  for (const tela of telas) {
    try {
      App.state.tela = tela;
      App.state.params = {};
      App.render();
      const erroEl = w.document.querySelector('.conteudo .estado-erro[role="alert"]');
      const erro = erroEl && /Erro ao renderizar/.test(erroEl.textContent);
      if (erro) { console.log(`FAIL ${papel}/${tela}: ${erroEl.textContent.trim().slice(0, 140)}`); fails++; }
      else if (vazamentoHtml(`${papel}/${tela}`)) { fails++; }
      else console.log(`PASS ${papel}/${tela}`);
    } catch (e) {
      console.log(`FAIL ${papel}/${tela}: exceção ${e.message}`);
      fails++;
    }
  }
}
// Subtabs da ficha e do compêndio.
App.state.papel = 'jogador';
// 'magias' foi dobrada em Combate (§3.3) — não é mais sub-aba própria da ficha.
for (const sub of ['combate', 'inventario', 'historia']) {
  try {
    App.state.tela = 'ficha';
    App.state.params = { sub };
    App.render();
    const erroEl = w.document.querySelector('.conteudo .estado-erro[role="alert"]');
    if (erroEl && /Erro ao renderizar/.test(erroEl.textContent)) { console.log(`FAIL ficha/${sub}: ${erroEl.textContent.trim().slice(0, 140)}`); fails++; }
    else if (vazamentoHtml(`ficha/${sub}`)) { fails++; }
    else console.log(`PASS ficha/${sub}`);
  } catch (e) { console.log(`FAIL ficha/${sub}: ${e.message}`); fails++; }
}
for (const sub of ['magias', 'mundo', 'equipamento']) {
  try {
    App.state.tela = 'compendio';
    App.state.params = { sub };
    App.render();
    const erroEl = w.document.querySelector('.conteudo .estado-erro[role="alert"]');
    if (erroEl && /Erro ao renderizar/.test(erroEl.textContent)) { console.log(`FAIL compendio/${sub}: ${erroEl.textContent.trim().slice(0, 140)}`); fails++; }
    else if (vazamentoHtml(`compendio/${sub}`)) { fails++; }
    else console.log(`PASS compendio/${sub}`);
  } catch (e) { console.log(`FAIL compendio/${sub}: ` + e.message); fails++; }
}
App.state.papel = 'mestre';
for (const sub of ['jogador', 'mestre', 'glossario', 'atalhos']) {
  try {
    App.state.tela = 'ajuda';
    App.state.params = { sub };
    App.render();
    const erroEl = w.document.querySelector('.conteudo .estado-erro[role="alert"]');
    if (erroEl && /Erro ao renderizar/.test(erroEl.textContent)) { console.log(`FAIL ajuda/${sub}: ${erroEl.textContent.trim().slice(0, 140)}`); fails++; }
    else if (vazamentoHtml(`ajuda/${sub}`)) { fails++; }
    else console.log(`PASS ajuda/${sub}`);
  } catch (e) { console.log(`FAIL ajuda/${sub}: ` + e.message); fails++; }
}

console.log(fails ? `\n${fails} FALHAS DE NAVEGAÇÃO` : '\nSMOKE NAV OK');
process.exit(fails ? 1 : 0);
