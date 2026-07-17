// Teste funcional das features novas (jsdom): gerador de panteão salva em
// deidades; editor de facção mostra sliders de reputação por PC.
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
const App = w.App, S = w.DND.state;
let fails = 0;
const t = (n, c, d) => { if (c) console.log('PASS', n); else { console.log('FAIL', n, d || ''); fails++; } };

App.garantirCampanha();
App.commit('seed', (c) => {
  const pc = S.novoPersonagem(); pc.identidade.nome = 'Kira'; pc.racas = ['humano']; pc.classes = [{ classe: 'ladino', nivel: 3 }];
  c.personagens.push(pc);
  const f = { id: S.uid('fac'), nome: 'Guilda das Sombras', objetivo: 'x', atitude: 'neutra', tipo: 'guilda', poder: { influencia: 50, recursos: 'modesto', alcance: 'local' }, hierarquia: [], reputacao: {}, deidadeId: null, localBaseId: null, notas: '' };
  c.faccoes.push(f);
});
App.state.pcAtualId = App.state.campanha.personagens[0].id;

// 1) Gerador de panteão
App.state.papel = 'mestre';
App.navegar('ferramentas');
let card = w.document.querySelector('[data-card="panteon"]');
t('card do gerador de panteão existe', !!card, 'nenhum [data-card=panteon]');
if (card) {
  const btn = card.querySelector('[data-gerar="panteon"]');
  t('botão gerar panteão existe', !!btn);
  if (btn) {
    btn.click();
    const res = card.querySelector('[data-resultado="panteon"]');
    t('gerou resultado de panteão', res && res.textContent.trim().length > 0);
    const salvar = card.querySelector('[data-salvar-panteon]') || w.document.querySelector('[data-salvar-panteon]');
    t('botão salvar panteão existe', !!salvar);
    if (salvar) {
      const antes = App.state.campanha.deidades.length;
      salvar.click();
      const depois = App.state.campanha.deidades.length;
      t('salvar panteão adiciona deidades', depois > antes, `antes=${antes} depois=${depois}`);
    }
  }
}

// 2) Editor de facção com reputação
App.navegar('visao-geral');
// abre a seção de facções e o editor da primeira facção
const fid = App.state.campanha.faccoes[0].id;
if (w.DND.telas['visao-geral']) {
  // chama editorFaccao indiretamente pelo botão de editar
  App.render();
  // Dashboard 5-col: a seção Facções vive num card compacto — "Ver tudo" expande a tabela.
  let edBtn = w.document.querySelector(`[data-ed-faccao="${fid}"]`);
  if (!edBtn) {
    const verTudo = w.document.querySelector('[data-vg-expandir="faccoes"]');
    if (verTudo) verTudo.click();
    edBtn = w.document.querySelector(`[data-ed-faccao="${fid}"]`);
  }
  t('botão editar facção existe', !!edBtn);
  if (edBtn) {
    edBtn.click();
    const sliders = w.document.querySelectorAll('#fc-reputacao [data-rep]');
    t('editor de facção mostra slider de reputação por PC', sliders.length === 1, `sliders=${sliders.length}`);
    if (sliders.length) {
      const s = sliders[0];
      s.value = '75';
      s.dispatchEvent(new w.Event('input'));
      const salvar = w.document.querySelector('#fc-salvar');
      salvar.click();
      const f = App.state.campanha.faccoes.find((x) => x.id === fid);
      const pcId = App.state.campanha.personagens[0].id;
      t('reputação persiste após salvar', f.reputacao[pcId] === 75, JSON.stringify(f.reputacao));
    }
  }
}

// 3) Card de reputação aparece na ficha do PC
App.state.papel = 'jogador';
App.navegar('ficha', { sub: 'historia' });
const temRep = /Reputação com facções/.test(w.document.querySelector('.conteudo').innerHTML);
t('ficha mostra card de reputação com facções', temRep);

// 4) Calendário: criar evento
App.state.papel = 'mestre';
App.navegar('visao-geral');
// Dashboard é panorama: criar evento vive na seção expandida ("Ver tudo" → +Novo).
const verEventos = w.document.querySelector('[data-vg-expandir="eventos"]');
if (verEventos) verEventos.click();
let novoEv = w.document.querySelector('[data-vg-novo="eventos"]');
t('botão novo evento existe (na seção expandida)', !!novoEv);
if (novoEv) {
  novoEv.click();
  const tit = w.document.querySelector('#ev-titulo');
  t('drawer de evento abre', !!tit);
  if (tit) {
    tit.value = 'Festival da Colheita';
    w.document.querySelector('#ev-dia').value = '5';
    w.document.querySelector('#ev-mes').value = '9';
    w.document.querySelector('#ev-salvar').click();
    const evs = (App.state.campanha.meta.calendario.eventos || []);
    t('evento persiste no calendário', evs.some((e) => e.titulo === 'Festival da Colheita'), JSON.stringify(evs));
  }
}

// 5) Exportar mundo: modal + geração de markdown (vive no hero do hub Mundo)
App.navegar('mundoHub');
const expBtn = w.document.querySelector('#mundo-exportar');
t('botão exportar mundo existe (hub Mundo)', !!expBtn);
if (expBtn) {
  expBtn.click();
  const opt = w.document.querySelector('[data-exp="md-jogador"]');
  t('modal de exportar mundo abre com opções', !!opt);
}

// 6) Mapa político removido: card salvo é inerte (só apagar), abrir volta à lista sem editor
App.commit('mapa politico legado', (c) => {
  const mp = S.novoMapa('Reino de Teste', null, null, null, null, 'politico');
  c.mapas.push(mp);
});
const mpId = App.state.campanha.mapas.find((m) => m.tipoMapa === 'politico').id;
App.state.papel = 'mestre';
App.navegar('mapas');
const cardInerte = Array.from(w.document.querySelectorAll('.card')).some((c) => /recurso descontinuado/i.test(c.textContent));
t('mapa político salvo vira card inerte (recurso descontinuado)', cardInerte);
App.navegar('mapas', { abrir: mpId });
t('abrir mapa político não abre editor (sem toolbar política)', !w.document.querySelector('[data-ferp]'));

// 7) Integração: hub de Local com refChips + clique delegado navega de verdade
App.commit('seed integração', (c) => {
  const mapa = S.novoMapa('Cripta do Hub', 'masmorra', 10, 10, 3); c.mapas.push(mapa);
  const loc = S.novoLocal(); loc.nome = 'Vila Hub'; loc.mapaId = mapa.id; c.locais.push(loc);
  const npc = S.novoNpc(); npc.nome = 'Ferreiro Hub'; npc.localId = loc.id; c.npcs.push(npc);
});
const locHub = App.state.campanha.locais.find((l) => l.nome === 'Vila Hub');
App.state.papel = 'mestre';
App.navegar('visao-geral', { abrir: locHub.id, tipo: 'local' });
await new Promise((r) => setTimeout(r, 50)); // consumirAbrir abre o drawer via setTimeout(0)
const drawerLocal = w.document.getElementById('drawer');
t('deep-link {abrir,tipo:local} abre o editor de local', !!(drawerLocal && /Editar local/.test(drawerLocal.textContent || '')));
const chipNpc = drawerLocal && drawerLocal.querySelector('[data-ref-abrir][data-ref-tipo="npc"]');
const chipMapa = drawerLocal && drawerLocal.querySelector('[data-ref-abrir][data-ref-tipo="mapa"]');
t('hub do local mostra chips de NPC e Mapa', !!(chipNpc && chipMapa));
if (chipNpc) {
  chipNpc.click(); // clique DELEGADO (listener no document) → abrirEntidade → navegar (npcs → mundoHub/npcs)
  t('clicar no chip de NPC navega para o hub Mundo (sub NPCs)', App.state.tela === 'mundoHub' && App.state.params.sub === 'npcs', `tela=${App.state.tela} sub=${App.state.params.sub}`);
  await new Promise((r) => setTimeout(r, 50));
  const drawerNpc = w.document.getElementById('drawer');
  const nomeInput = drawerNpc && drawerNpc.querySelector('#np-nome');
  t('editor do NPC abre após o clique no chip', !!(nomeInput && nomeInput.value === 'Ferreiro Hub'), nomeInput ? `value=${nomeInput.value}` : 'sem drawer/#np-nome');
  App.fecharDrawer();
}

// 8) Testes contra a morte: tracker aparece a 0 PV, marca bolinha, e curar zera (5e)
App.state.papel = 'jogador';
const pcMorteId = App.state.campanha.personagens[0].id;
App.commit('zera PV p/ teste', (c) => { const p = c.personagens.find((x) => x.id === pcMorteId); p.pv.max = 10; p.pv.atual = 0; p.testesMorte = { sucessos: 0, falhas: 0 }; });
App.state.pcAtualId = pcMorteId;
App.navegar('ficha', { sub: 'combate' });
const dot = w.document.querySelector('[data-tm="suc"][data-i="0"]');
t('tracker de morte aparece a 0 PV', !!dot);
if (dot) {
  dot.click();
  const p = App.state.campanha.personagens.find((x) => x.id === pcMorteId);
  t('marcar bolinha registra 1 sucesso', p.testesMorte.sucessos === 1, JSON.stringify(p.testesMorte));
  const cura = w.document.querySelector('#pv-cura'); w.document.querySelector('#pv-delta').value = '5';
  cura.click();
  const p2 = App.state.campanha.personagens.find((x) => x.id === pcMorteId);
  t('curar de 0 PV zera os testes de morte', p2.testesMorte.sucessos === 0 && p2.pv.atual === 5, JSON.stringify(p2.testesMorte) + ' pv=' + p2.pv.atual);
}

// 9) Dano em área: marca 2 combatentes e aplica num único commit
App.state.papel = 'mestre';
App.commit('encontro p/ área', (c) => {
  const en = S.novoEncontro(); en.ativo = true;
  en.combatentes = [
    { id: 'ga1', nome: 'Goblin A', tipo: 'monstro', refId: 'goblin', iniciativa: 12, pv: 7, pvMax: 7, pvTemp: 0, ca: 15, condicoes: [], concentracao: false, notas: '' },
    { id: 'ga2', nome: 'Goblin B', tipo: 'monstro', refId: 'goblin', iniciativa: 9, pv: 7, pvMax: 7, pvTemp: 0, ca: 15, condicoes: [], concentracao: false, notas: '' },
  ];
  c.encontros.push(en);
});
App.navegar('sessao');
const sels = w.document.querySelectorAll('[data-sel]');
t('checkboxes de dano em área presentes (2)', sels.length === 2, 'sels=' + sels.length);
if (sels.length === 2) {
  sels.forEach((s) => { s.checked = true; });
  w.document.querySelector('#ses-area-val').value = '5';
  w.document.querySelector('#ses-area-full').click();
  const en = App.state.campanha.encontros.find((e) => e.ativo);
  t('dano em área atinge ambos num commit (7→2)', en.combatentes.every((cb) => cb.pv === 2), en.combatentes.map((c) => c.pv).join(','));
}

// 9b) Concentração: dano num combatente concentrando faz surgir o botão de teste; clicar resolve
App.commit('encontro concentração', (c) => {
  (c.encontros || []).forEach((en0) => { en0.ativo = false; }); // só o novo fica ativo
  const en = S.novoEncontro(); en.ativo = true;
  en.combatentes = [{ id: 'cc1', nome: 'Mago Teste', tipo: 'pc', refId: null, iniciativa: 10, pv: 20, pvMax: 20, pvTemp: 0, ca: 12, condicoes: [], concentracao: true, notas: '', conBonus: 2 }];
  c.encontros.push(en);
});
App.navegar('sessao');
{
  const enc = App.state.campanha.encontros.find((e) => e.ativo && e.combatentes.some((cb) => cb.id === 'cc1'));
  const qtd = w.document.querySelector('[data-qtd="cc1"]'); if (qtd) qtd.value = '10';
  const btnDano = w.document.querySelector('[data-dano="cc1"]');
  t('combatente concentrando tem botão de dano', !!btnDano);
  if (btnDano) {
    btnDano.click();
    const btnConc = w.document.querySelector('[data-conc-teste="cc1"]');
    t('dano em quem concentra faz surgir o teste de concentração', !!btnConc);
    if (btnConc) {
      btnConc.click();
      t('resolver o teste some com o botão (concentração resolvida)', !w.document.querySelector('[data-conc-teste="cc1"]'));
    }
  }
}

// 10) Integração Fase C: missao.npcIds (toggle no editor) + grafo com aresta de missão + nó clicável
App.state.papel = 'mestre';
App.commit('seed missão+npcs', (c) => {
  const n1 = S.novoNpc(); n1.nome = 'Barão Corvo'; c.npcs.push(n1);
  const n2 = S.novoNpc(); n2.nome = 'Espiã Vera'; c.npcs.push(n2);
  const mis = S.novaMissao(); mis.titulo = 'O Selo Roubado'; mis.npcIds = [n1.id, n2.id]; c.missoes.push(mis);
});
const misId = App.state.campanha.missoes.find((m) => m.titulo === 'O Selo Roubado').id;
App.navegar('missoes', { abrir: misId });
await new Promise((r) => setTimeout(r, 30));
let drMis = w.document.getElementById('drawer');
const chipsNpc = drMis ? drMis.querySelectorAll('[data-ms-npc]') : [];
const marcados = drMis ? drMis.querySelectorAll('[data-ms-npc][aria-pressed="true"]').length : 0;
t('editor de missão mostra NPCs envolvidos (2 marcados)', chipsNpc.length >= 2 && marcados === 2, `chips=${chipsNpc.length} marcados=${marcados}`);
App.fecharDrawer();
// grafo: aresta de missão (dashed accent) + nó clicável → abre NPC
App.navegar('npcs');
const grBtn = w.document.querySelector('#npc-grafo');
if (grBtn) {
  grBtn.click();
  const ov = w.document.getElementById('modal-overlay');
  // O SVG do grafo (não os ícones <svg class="ico"> do título do modal).
  const svg = ov && (ov.querySelector('svg[aria-label="Grafo de relações entre NPCs"]') || ov.querySelector('svg:not(.ico-svg)'));
  const dashed = svg ? svg.querySelectorAll('line[stroke-dasharray]').length : 0;
  t('grafo desenha aresta de missão (tracejada)', dashed >= 1, `dashed=${dashed}`);
  const no = ov && ov.querySelector('[data-npc]');
  if (no) {
    no.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    const foiNpcs = App.state.tela === 'mundoHub' && App.state.params.sub === 'npcs'; // npcs → hub Mundo
    await new Promise((r) => setTimeout(r, 40)); // editorNpc abre via setTimeout(0)
    t('clicar num nó do grafo abre o NPC', foiNpcs && !!w.document.querySelector('#np-nome'), `tela=${App.state.tela}`);
    App.fecharDrawer();
  }
  else { t('nó do grafo presente', false); }
} else { t('botão do grafo presente', false); }

// 11) Roteamento do registro (usado pela paleta): missão agora cai na casca Crônica (sub missoes)
App.abrirEntidade('missao', misId);
t('registro navega para missão (via casca Crônica)', App.state.tela === 'cronica' && App.state.params.sub === 'missoes', `tela=${App.state.tela} sub=${App.state.params.sub}`);
App.fecharDrawer();

// 12) Núcleo de geração de aventura: _gerarFallback → _aplicar liga entidades num commit
// (o modal antigo foi removido; o núcleo puro é reusado pelo roteiroGen N1–N5.)
App.state.papel = 'mestre';
const AV = w.DND.aventura;
t('aventura expõe só o núcleo puro (sem modal abrir)', typeof AV.abrir === 'undefined' && typeof AV._gerarFallback === 'function' && typeof AV._aplicar === 'function');
const nLoc0 = App.state.campanha.locais.length, nNpc0 = App.state.campanha.npcs.length, nMis0 = App.state.campanha.missoes.length;
const draft = AV._gerarFallback(w.DND.prng.createRng('aventura-teste'), { tamanho: 'media', tema: 'cripta afundada', tom: 'sombrio' });
t('_gerarFallback produz aventura interligada (locais+npcs+missões)', !!(draft && draft.locais.length >= 2 && draft.npcs.length >= 1 && draft.missoes.length >= 1), draft && `${draft.locais.length}/${draft.npcs.length}/${draft.missoes.length}`);
const npcComLocal = draft.npcs.find((n) => n.localKey);
t('draft liga NPC a local por _key', !!npcComLocal && draft.locais.some((l) => l._key === npcComLocal.localKey));
let resumo = null;
App.commit('inserir aventura (teste)', (cc) => { resumo = AV._aplicar(cc, draft); });
const c = App.state.campanha;
t('_aplicar insere locais/NPCs/missões num único commit', c.locais.length === nLoc0 + draft.locais.length && c.npcs.length > nNpc0 && c.missoes.length > nMis0, `loc ${nLoc0}->${c.locais.length}`);
const npcLigado = c.npcs.slice(nNpc0).find((n) => n.localId);
t('NPC inserido fica ligado a um local real (ref _key→id resolvida)', !!npcLigado && c.locais.some((l) => l.id === npcLigado.localId));

// 13) Wizard master-detail: raça pela lista → painel de detalhe; nome no topo grava no draft
w.DND.wizard._reset();
App.navegar('criar');
const wzCorpo = w.document.getElementById('wizard-corpo');
t('wizard abre no passo Raça com lista master', !!(wzCorpo && wzCorpo.querySelector('.wz-lista [data-raca]')));
if (wzCorpo) {
  const itemAnao = wzCorpo.querySelector('[data-raca="anao"]');
  if (itemAnao) itemAnao.click(); // seleciona → rerender
  const det = w.document.querySelector('#wizard-corpo .wz-detalhe');
  t('painel de detalhe da raça mostra os traços', !!(det && det.textContent.includes('Traços raciais')));
  const nomeInp = w.document.getElementById('wz-nome');
  t('nome vive no topo persistente do wizard', !!nomeInp);
  if (nomeInp) {
    nomeInp.value = 'Teste Master';
    nomeInp.dispatchEvent(new w.Event('input'));
    t('nome digitado no topo grava no draft', w.DND.wizard._getDraft().identidade.nome === 'Teste Master');
  }
  const tabClasse = w.document.querySelector('[data-passo="1"]');
  if (tabClasse) tabClasse.click();
  const itemGuerreiro = w.document.querySelector('[data-classe="guerreiro"]');
  if (itemGuerreiro) itemGuerreiro.click();
  const detCl = w.document.querySelector('#wizard-corpo .wz-detalhe');
  t('detalhe da classe mostra o que ganha cedo (features nv 1–3)', !!(detCl && detCl.textContent.includes('O que você ganha cedo')));
  // Revisão: galeria de retratos — clicar grava draft.spriteId
  const tabRev = w.document.querySelector('[data-passo="7"]');
  if (tabRev) tabRev.click();
  const retrato = w.document.querySelector('[data-retrato="pc-bardo-humano"]') || w.document.querySelector('[data-retrato]');
  t('revisão tem galeria de retratos', !!retrato);
  if (retrato) {
    const alvo = retrato.dataset.retrato;
    retrato.click();
    t('clicar num retrato grava draft.spriteId', w.DND.wizard._getDraft().spriteId === alvo, alvo);
  }
}
w.DND.wizard._reset();

// 14) Equipamento enxuto v3: kit pré-preenchido (opção a) via selects; remoção; loja em extras; só-ouro
w.DND.wizard._reset();
App.navegar('criar');
w.document.querySelector('[data-raca="humano"]').click();
w.document.querySelector('[data-passo="1"]').click();
w.document.querySelector('[data-classe="guerreiro"]').click();
w.document.querySelector('[data-passo="4"]').click(); // tab Equipamento
{
  const dEq = () => w.DND.wizard._getDraft();
  const tem = (nome) => (dEq().equipamento || []).some((i) => i.nome === nome);
  const setSel = (sel, val) => { const e = w.document.querySelector(sel); e.value = val; e.dispatchEvent(new w.Event('change')); };
  t('kit vira selects de escolha (um por linha)', w.document.querySelectorAll('[data-kit-sel]').length >= 4);
  t('kit entra PRÉ-PREENCHIDO na opção (a) — cota de malha equipada', tem('Cota de Malha') && dEq().armadura.armaduraId === 'cota-de-malha');
  // trocar o select da armadura para (b) → swap limpo
  setSel('[data-kit-sel="0"]', 'b');
  t('trocar o select p/ (b) faz swap limpo (couro+arco+flechas; cota sai)', !tem('Cota de Malha') && tem('Couro') && tem('Arco Longo') && tem('Flechas (20)') && dEq().armadura.armaduraId === 'couro');
  // escolha genérica de arma (linha 1 opção a = arma marcial + escudo)
  const selArma = w.document.querySelector('[data-kit-arma="1:a:0"]');
  t('opção com arma à escolha mostra o select de arma', !!selArma);
  if (selArma) {
    selArma.value = 'espada-longa'; selArma.dispatchEvent(new w.Event('change'));
    t('arma escolhida entra na mochila (+ escudo do kit)', tem('Espada Longa') && tem('Escudo') && dEq().armadura.escudo === true);
  }
  // pacote (linha 3 opção a por padrão = explorador de masmorras) expande em itens reais
  const tochas = (dEq().equipamento || []).find((i) => i.nome === 'Tochas');
  t('pacote do kit expande em itens reais e contáveis', tem('Mochila') && !!tochas && tochas.qtd === 10 && !(dEq().equipamento || []).some((i) => i.pacote));
  // remover um item do kit → some e NÃO volta ao re-sincronizar
  const remBtn = w.document.querySelector('[data-eq-rem-kit]');
  t('itens do kit têm botão remover', !!remBtn);
  if (remBtn) {
    const alvo = remBtn.dataset.eqRemKit.split('|')[1];
    remBtn.click();
    t('remover item do kit some e não volta', !tem(alvo));
    // restaurar kit traz de volta
    const rest = w.document.getElementById('eq-restaurar-kit');
    t('botão restaurar kit aparece', !!rest);
    if (rest) { rest.click(); t('restaurar kit traz o item de volta', tem(alvo)); }
  }
  // toggle só-ouro: kit sai da mochila, rolagem liberada, compra na loja debita
  const soOuro = w.document.getElementById('eq-so-ouro');
  t('toggle só-ouro existe', !!soOuro);
  if (soOuro) {
    soOuro.checked = true; soOuro.dispatchEvent(new w.Event('change'));
    t('só-ouro remove os itens do kit da mochila', !(dEq().equipamento || []).some((i) => i.origem && String(i.origem).indexOf('kit') === 0));
    t('só-ouro libera a rolagem do ouro alternativo', !!w.document.getElementById('rolar-ouro'));
    const ouroIn = w.document.getElementById('eq-ouro-in');
    ouroIn.value = '50'; ouroIn.dispatchEvent(new w.Event('change'));
    t('ouro manual grava no draft', dEq().moedas.po === 50);
    const comprarClava = w.document.querySelector('[data-comprar="clava"]');
    t('loja (extras) lista itens compráveis', !!comprarClava);
    if (comprarClava) {
      comprarClava.click();
      const saldo = (dEq().moedas.po || 0) * 100 + (dEq().moedas.pp || 0) * 10 + (dEq().moedas.pc || 0);
      t('compra entra na mochila e debita o preço', tem('Clava') && saldo === 4990, `saldo=${saldo}`);
    }
    const soOuro2 = w.document.getElementById('eq-so-ouro');
    soOuro2.checked = false; soOuro2.dispatchEvent(new w.Event('change'));
    t('desligar só-ouro re-materializa o kit (compra preservada)', tem('Couro') && tem('Espada Longa') && tem('Clava'));
  }
}
w.DND.wizard._reset();

// 15) Gerenciar magias (master-detail): ficha completa no painel + limite de conhecidas trava
{
  const pcB = w.DND.state.novoPersonagem();
  pcB.classes = [{ classe: 'bardo', nivel: 1, subclasse: null }];
  pcB.racas = ['humano'];
  pcB.identidade.nome = 'Bardo Teste';
  App.commit('seed bardo', (c) => { c.personagens.push(pcB); });
  App.state.pcAtualId = pcB.id;
  App.navegar('ficha', { sub: 'combate' }); // magias dobradas em Combate (§3.3)
  const btnG = w.document.getElementById('btn-gerenciar-magias');
  t('ficha tem botão Gerenciar magias (na aba Combate)', !!btnG);
  if (btnG) {
    btnG.click();
    const lista = w.document.getElementById('gm-lista');
    const det = w.document.getElementById('gm-det');
    t('gerenciador abre em master-detail (lista + detalhe)', !!(lista && det));
    t('painel de detalhe mostra a ficha da magia', !!(det && det.textContent.includes('Tempo de conjuração')));
    // adiciona 4 magias de círculo >0 (limite do bardo nv1 = 4); a 5ª deve travar
    const itens = () => Array.from(w.document.querySelectorAll('[data-gm-foco]')).filter((b) => b.textContent.includes('círculo'));
    for (let i = 0; i < 5; i++) {
      const its = itens();
      if (!its[i]) break;
      its[i].click();
      const tg = w.document.querySelector('[data-gm-toggle]');
      if (tg) tg.click();
    }
    const marcadas = () => Array.from(w.document.querySelectorAll('[data-gm-foco]')).filter((b) => b.textContent.trim().startsWith('✓') && b.textContent.includes('círculo')).length;
    t('limite de magias conhecidas trava a 5ª seleção (bardo nv1 = 4)', marcadas() === 4, 'marcadas=' + marcadas());
    const badges = w.document.getElementById('gm-badges');
    t('badge de magias mostra o máximo atingido', !!(badges && badges.textContent.includes('magias 4/4')));
    const okBtn = w.document.getElementById('gm-ok');
    if (okBtn) okBtn.click();
    const pcSalvo = App.state.campanha.personagens.find((p) => p.id === pcB.id);
    const qtdSalva = (pcSalvo.magias.conhecidas || []).length;
    t('salvar grava o repertório no personagem', qtdSalva === 4, 'salvas=' + qtdSalva);
  }
}

// 16) Preparado puro (clérigo): gerenciador escolhe PREPARADAS com trava no limite real
{
  const pcC = w.DND.state.novoPersonagem();
  pcC.classes = [{ classe: 'clerigo', nivel: 1, subclasse: 'vida' }];
  pcC.racas = ['humano'];
  pcC.atributos.sab = 16; // mod +3 → prepara 3+1=4 no nv1
  pcC.identidade.nome = 'Clériga Teste';
  App.commit('seed clerigo', (c) => { c.personagens.push(pcC); });
  App.state.pcAtualId = pcC.id;
  App.navegar('ficha', { sub: 'combate' }); // magias dobradas em Combate (§3.3)
  const fichaTxt = w.document.getElementById('conteudo').textContent;
  t('ficha do preparado lista a classe toda (Curar Ferimentos visível sem escolher)', fichaTxt.includes('Curar Ferimentos'));
  const btnG2 = w.document.getElementById('btn-gerenciar-magias');
  if (btnG2) {
    btnG2.click();
    const badges2 = w.document.getElementById('gm-badges');
    t('gerenciador do clérigo mostra badge de PREPARADAS com limite', !!(badges2 && /preparadas 0\/4/.test(badges2.textContent)));
    // marca 4 magias de círculo>0 (limite = 4); a 5ª trava
    const itens2 = () => Array.from(w.document.querySelectorAll('[data-gm-foco]')).filter((b) => b.textContent.includes('círculo'));
    for (let i = 0; i < 5; i++) {
      const its = itens2();
      if (!its[i]) break;
      its[i].click();
      const tg = w.document.querySelector('[data-gm-toggle]');
      if (tg) tg.click();
    }
    const marcadas2 = () => Array.from(w.document.querySelectorAll('[data-gm-foco]')).filter((b) => b.textContent.trim().startsWith('✓') && b.textContent.includes('círculo')).length;
    t('trava impede a 5ª preparada (clérigo SAB16 nv1 = 4/dia)', marcadas2() === 4, 'marcadas=' + marcadas2());
    const okBtn2 = w.document.getElementById('gm-ok');
    if (okBtn2) okBtn2.click();
    const salvo2 = App.state.campanha.personagens.find((p) => p.id === pcC.id);
    t('salvar grava as preparadas do dia', (salvo2.magias.preparadas || []).length === 4, 'prep=' + (salvo2.magias.preparadas || []).length);
  }
}

// 17) BUG level-up + subclasse: o detalhe destrói o modal → deve REABRIR e o nível ser aplicado
{
  const pcM = w.DND.state.novoPersonagem();
  pcM.classes = [{ classe: 'monge', nivel: 2, subclasse: null }];
  pcM.racas = ['humano'];
  pcM.identidade.nome = 'Monge Teste';
  App.commit('seed monge', (c) => { c.personagens.push(pcM); });
  App.state.pcAtualId = pcM.id;
  App.navegar('ficha', { sub: 'combate' });
  const btnLU = w.document.getElementById('btn-levelup');
  t('ficha tem botão Subir de nível', !!btnLU);
  if (btnLU) {
    btnLU.click();
    w.document.getElementById('lu-media').click(); // PV pela média
    const subBtn = w.document.querySelector('[data-lu-sub="sombra-monge"]') || w.document.querySelector('[data-lu-sub]');
    t('level-up nv3 do monge oferece subclasses', !!subBtn);
    if (subBtn) {
      const alvoSub = subBtn.dataset.luSub;
      subBtn.click(); // abre o DETALHE (destrói o modal do level-up)
      const conf = w.document.getElementById('det-confirmar');
      t('detalhe da subclasse abriu', !!conf);
      if (conf) conf.click(); // confirma → deve REABRIR o level-up com estado preservado
      const res = w.document.getElementById('lu-sub-res');
      t('modal do level-up REABRE com a subclasse marcada', !!(res && res.textContent.includes('escolhida')));
      const okLU = w.document.getElementById('lu-ok');
      t('PV escolhido sobreviveu à reabertura (Confirmar habilitado)', !!(okLU && !okLU.disabled));
      if (okLU && !okLU.disabled) okLU.click();
      const salvo = App.state.campanha.personagens.find((p) => p.id === pcM.id);
      t('nível FOI atribuído (2→3) com a subclasse gravada', salvo.classes[0].nivel === 3 && salvo.classes[0].subclasse === alvoSub, `nv=${salvo.classes[0].nivel} sub=${salvo.classes[0].subclasse}`);
    }
  }
}

// 18) Enxoval: equipamento do ANTECEDENTE entra sozinho (idempotente, ouro vira moeda) e o
//     personagem concluído sai sem chaves _equip* e sem linhas-texto pacote:true
w.DND.wizard._reset();
App.navegar('criar');
w.document.querySelector('[data-raca="humano"]').click();
w.document.querySelector('[data-passo="1"]').click();
w.document.querySelector('[data-classe="guerreiro"]').click();
{
  const dA = () => w.DND.wizard._getDraft();
  dA().identidade.antecedente = 'acolito';
  w.document.querySelector('[data-passo="4"]').click(); // Equipamento → sincroniza
  const doAnt = () => (dA().equipamento || []).filter((i) => i.origem === 'antecedente');
  t('itens do antecedente entram sozinhos na mochila', doAnt().length === 5, 'itens=' + doAnt().length);
  t('a linha de ouro do antecedente vira moeda (15 po), não item', dA().moedas.po === 15 && !doAnt().some((i) => /\bpo\b/.test(i.nome)), 'po=' + dA().moedas.po);
  // revisitar o passo não duplica nada
  w.document.querySelector('[data-passo="3"]').click();
  w.document.querySelector('[data-passo="4"]').click();
  t('revisitar o passo é idempotente (nada duplica)', doAnt().length === 5 && dA().moedas.po === 15);
  // trocar de antecedente re-sincroniza itens e ouro
  dA().identidade.antecedente = 'soldado';
  w.document.querySelector('[data-passo="3"]').click();
  w.document.querySelector('[data-passo="4"]').click();
  t('trocar o antecedente re-sincroniza itens e estorna/concede o ouro', doAnt().length === 4 && dA().moedas.po === 10, `itens=${doAnt().length} po=${dA().moedas.po}`);
  // concluir: o kit já vem na opção (a) por padrão (Cota de Malha); só dá nome e finaliza
  dA().identidade.nome = 'Enxoval Teste';
  const idNovo = dA().id;
  w.document.querySelector('[data-passo="7"]').click();
  const btnFim = w.document.getElementById('rev-concluir');
  t('revisão tem botão concluir', !!btnFim);
  if (btnFim) {
    btnFim.click();
    const pcFim = App.state.campanha.personagens.find((p) => p.id === idNovo);
    t('personagem concluído existe com o enxoval real', !!pcFim && (pcFim.equipamento || []).some((i) => i.nome === 'Cota de Malha'));
    if (pcFim) {
      t('pc final sem chaves _equip* e sem linhas pacote:true', !('_equipKit' in pcFim) && !('_equipAnt' in pcFim) && !('_equipSoOuro' in pcFim) && !(pcFim.equipamento || []).some((i) => i.pacote));
    }
  }
}

// 19) Pós-level-up ENCADEADO: subclasse com opções internas abre o seletor automaticamente
//     (guerreiro→Mestre de Batalha; sem timers paralelos destruindo modais)
{
  const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
  const pcG = w.DND.state.novoPersonagem();
  pcG.classes = [{ classe: 'guerreiro', nivel: 2, subclasse: null }];
  pcG.racas = ['humano'];
  pcG.identidade.nome = 'Guerreiro Teste';
  App.commit('seed guerreiro', (c) => { c.personagens.push(pcG); });
  App.state.pcAtualId = pcG.id;
  App.navegar('ficha', { sub: 'combate' });
  const btnLU2 = w.document.getElementById('btn-levelup');
  if (btnLU2) {
    btnLU2.click();
    w.document.getElementById('lu-media').click();
    const subBtn2 = w.document.querySelector('[data-lu-sub="mestre-batalha"]');
    t('level-up nv3 do guerreiro oferece Mestre de Batalha', !!subBtn2);
    if (subBtn2) {
      subBtn2.click();
      const conf2 = w.document.getElementById('det-confirmar');
      if (conf2) conf2.click();
      const okLU2 = w.document.getElementById('lu-ok');
      if (okLU2 && !okLU2.disabled) okLU2.click();
      await dorme(700); // encadeamento pós-level-up dispara em ~400ms
      t('seletor de manobras abre sozinho após confirmar o nível (encadeado)', !!w.document.getElementById('eo-ok'));
      t('nenhum gerenciador de magias concorrente (guerreiro não conjura)', !w.document.getElementById('gm-ok'));
      if (App.fecharModal) App.fecharModal();
    }
  }
}

// 20) Diagnóstico NÃO suja a campanha: abrir o painel não cria pc, não marca dirty e mostra o painel
{
  App.state.exportadoLimpo = true;
  const nPcs = App.state.campanha.personagens.length;
  App.navegar('diagnostico');
  await new Promise((r) => setTimeout(r, 100));
  const corpo = w.document.getElementById('conteudo');
  t('painel de diagnóstico renderiza os resultados (não termina noutra tela)', !!(corpo && corpo.textContent.includes('asserções OK')));
  t('abrir o diagnóstico não injeta personagens na campanha', App.state.campanha.personagens.length === nPcs, `antes=${nPcs} depois=${App.state.campanha.personagens.length}`);
  t('abrir o diagnóstico não marca a campanha como não-exportada', App.state.exportadoLimpo === true);
  t('estado de tela restaurado após a suíte', App.state.tela === 'diagnostico', App.state.tela);
}

// 21) Compêndio: busca fuzzy + facetas + homebrew round-trip (protege o memo do índice Fuse)
{
  App.state.papel = 'mestre';
  App.navegar('compendio'); // sub 'monstros' (default)
  await new Promise((r) => setTimeout(r, 60));
  const doc = w.document;
  const contagem = () => (doc.getElementById('comp-contagem') || {}).textContent || '';
  const filtradosDe = () => Number((contagem().match(/de (\d+) monstros/) || [])[1] || 0);
  const cardsIds = () => Array.from(doc.querySelectorAll('#comp-lista [data-abrir]')).map((c) => c.getAttribute('data-abrir'));
  const total = filtradosDe();
  t('compêndio lista o bestiário cheio (≥300)', total >= 300, 'total=' + total);
  t('compêndio pinta cards de monstro', cardsIds().length > 0, 'cards=' + cardsIds().length);

  // Busca fuzzy: "goblin" reduz o conjunto e traz o card do goblin.
  const busca = doc.getElementById('comp-busca');
  busca.value = 'goblin';
  busca.dispatchEvent(new w.Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 220)); // debounce 150 ms
  const filtGoblin = filtradosDe();
  t('busca "goblin" filtra (subconjunto < total)', filtGoblin > 0 && filtGoblin < total, `filtrados=${filtGoblin} total=${total}`);
  t('busca "goblin" traz o card do goblin', cardsIds().some((id) => /goblin/.test(id)), cardsIds().slice(0, 3).join(','));

  // Faceta de ND combina com a busca vazia (subconjunto correto).
  busca.value = '';
  busca.dispatchEvent(new w.Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 220));
  const semFaceta = filtradosDe();
  const chip = doc.querySelector('[data-fg="cr"][data-fv="0-1"]');
  t('faceta de ND 0–1 existe', !!chip);
  if (chip) {
    chip.click();
    await new Promise((r) => setTimeout(r, 60));
    const comFaceta = filtradosDe();
    t('faceta ND 0–1 reduz o conjunto', comFaceta > 0 && comFaceta < semFaceta, `com=${comFaceta} sem=${semFaceta}`);
    chip.click(); // limpa a faceta
    await new Promise((r) => setTimeout(r, 60));
  }

  // Homebrew round-trip: monstro criado passa a ser BUSCÁVEL — o índice Fuse memoizado
  // PRECISA invalidar quando o homebrew muda (senão o novo monstro nunca apareceria).
  App.commit('add homebrew', (c) => {
    c.bestiarioHomebrew.push({ id: 'hb-zoltar', nome: 'Aberração de Teste Zoltar', tipo: 'aberração', tamanho: 'Médio', cr: '1', xp: 200, pv: 10, ca: 12, atributos: {}, arte: 'medalhao', tags: [] });
  });
  App.navegar('compendio');
  await new Promise((r) => setTimeout(r, 60));
  const busca2 = doc.getElementById('comp-busca');
  busca2.value = 'Zoltar';
  busca2.dispatchEvent(new w.Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 220));
  t('homebrew recém-criado é buscável (memo do Fuse invalida)', cardsIds().indexOf('hb-zoltar') >= 0, 'cards=' + cardsIds().slice(0, 3).join(','));
}

// 22) Calendário das FERRAMENTAS expira missões (antes só a Visão Geral fazia) — via o botão real
{
  App.state.papel = 'mestre';
  App.commit('seed missao com prazo', (c) => {
    c.meta.calendario = { dia: 1, mes: 1, ano: 1490, notas: '', eventos: [] };
    const m = S.novaMissao();
    m.titulo = 'Selar a cripta'; m.estado = 'ativa'; m.prazoDias = 5;
    m.dataInicio = { dia: 1, mes: 1, ano: 1490 };
    c.missoes.push(m);
  });
  const missaoId = App.state.campanha.missoes[App.state.campanha.missoes.length - 1].id;
  const estadoDe = () => (App.state.campanha.missoes.find((x) => x.id === missaoId) || {}).estado;
  t('missão começa ativa', estadoDe() === 'ativa', estadoDe());
  App.navegar('ferramentas');
  await new Promise((r) => setTimeout(r, 40));
  const btnSemana = w.document.querySelector('[data-cal="7"]'); // +1 semana = 7 dias > prazo 5
  t('botão +1 semana existe na tela Ferramentas', !!btnSemana);
  if (btnSemana) {
    btnSemana.click(); // ANTES: só mexia na data; missão nunca expirava por aqui
    t('avançar o calendário pelas Ferramentas expira a missão vencida', estadoDe() === 'expirada', estadoDe());
  }
  t('ferramentas.avancarDias (util puro) preservado', typeof w.DND.ferramentas.avancarDias === 'function');
}

// 23) Névoa no editor de mapa: alternarFog agora funciona (a nav é mundoHub, não 'mapas')
{
  App.state.papel = 'mestre';
  App.commit('novo mapa p/ névoa', (c) => { c.mapas.push(S.novoMapa('Mapa Névoa', 'masmorra', 8, 6, 77)); });
  const mapaId = App.state.campanha.mapas[App.state.campanha.mapas.length - 1].id;
  App.navegar('mapas', { abrir: mapaId }); // redireciona p/ mundoHub{sub:mapas,abrir}
  await new Promise((r) => setTimeout(r, 60));
  const btnNevoa = () => w.document.querySelector('[data-fer="nevoa"]');
  t('editor de mapa abriu (barra [data-fer] presente)', !!w.document.querySelector('[data-fer]'), 'tela=' + App.state.tela);
  t('estado real: mundoHub{sub:mapas} (não "mapas")', App.state.tela === 'mundoHub' && App.state.params.sub === 'mapas', App.state.tela + '/' + (App.state.params && App.state.params.sub));
  const b = btnNevoa();
  if (b) {
    const antes = b.getAttribute('aria-pressed');
    w.DND.mapas.alternarFog(App); // o BUG era: checava state.tela==='mapas' → nunca ativava
    t('alternarFog ativa a ferramenta Névoa', btnNevoa().getAttribute('aria-pressed') === 'true', 'antes=' + antes + ' depois=' + btnNevoa().getAttribute('aria-pressed'));
    w.DND.mapas.alternarFog(App); // volta à anterior
    t('alternarFog restaura a ferramenta anterior', btnNevoa().getAttribute('aria-pressed') === 'false');
  }
  // Fora do editor é no-op (sem [data-fer] no DOM).
  App.navegar('visao-geral');
  await new Promise((r) => setTimeout(r, 40));
  let erro = null;
  try { w.DND.mapas.alternarFog(App); } catch (e) { erro = e.message; }
  t('alternarFog é no-op fora do editor (não lança)', erro === null, erro || '');
}

// 24) Camada de IA: portões, request/response, mapeamento de NPC e DEGRADAÇÃO OFFLINE
{
  const AI = w.DND.aiProvider, P = w.DND.aiPrompts;
  const fetchReal = w.fetch, lerConfigReal = w.DND.storage.lerConfig;
  // Mocka a config (jsdom about:blank não tem localStorage) — isolado e sem I/O.
  const setCfg = (obj) => { w.DND.storage.lerConfig = () => obj; };
  // Portão 1 (sem config) fechado.
  setCfg({});
  t('IA sem config: configurada()=false e ativa()=false', !AI.configurada() && !AI.ativa());
  // Configura + liga → Portões abertos.
  setCfg({ ia: { baseURL: 'https://api.exemplo.com/v1', modelo: 'test-model', ativa: true }, apiKey: 'sk-teste' });
  t('IA configurada+ligada: configurada() && ativa()', AI.configurada() && AI.ativa());
  // Request building + mapeamento da resposta (fetch mockado).
  let cap = null;
  w.fetch = async (url, init) => { cap = { url, init }; return { ok: true, json: async () => ({ choices: [{ message: { content: '  olá do modelo  ' } }] }) }; };
  const txt = await AI.chamar([{ role: 'user', content: 'oi' }], { max_tokens: 50 });
  t('chamar() monta a URL /chat/completions', cap && cap.url === 'https://api.exemplo.com/v1/chat/completions', cap && cap.url);
  t('chamar() manda Authorization Bearer com a chave', cap && cap.init.headers['Authorization'] === 'Bearer sk-teste');
  t('chamar() manda o modelo no body', cap && JSON.parse(cap.init.body).model === 'test-model');
  t('chamar() retorna o content (trim)', txt === 'olá do modelo', JSON.stringify(txt));
  // Mapeamento de NPC: JSON do modelo → campos do editor.
  w.fetch = async () => ({ ok: true, json: async () => ({ choices: [{ message: { content: '{"aparencia":"alto e pálido","voz":"rouca","segredos":"é um espião"}' } }] }) });
  const npc = await P.gerarNpc({ nome: 'Vex', papel: 'informante' });
  t('gerarNpc mapeia JSON → {aparencia,voz,segredos}', npc.aparencia === 'alto e pálido' && npc.voz === 'rouca' && npc.segredos === 'é um espião', JSON.stringify(npc));
  // Erro HTTP → mensagem legível (não crash).
  w.fetch = async () => ({ ok: false, status: 401, json: async () => ({ error: { message: 'chave inválida' } }) });
  let erroHttp = null; try { await AI.chamar([{ role: 'user', content: 'x' }]); } catch (e) { erroHttp = e.message; }
  t('chamar() erro HTTP vira mensagem legível', /401/.test(erroHttp || '') && /chave inválida/.test(erroHttp || ''), erroHttp);
  // Falha de rede (offline) → erro de conexão legível, sem crash silencioso.
  w.fetch = async () => { throw new Error('network down'); };
  let erroNet = null; try { await AI.chamar([{ role: 'user', content: 'x' }]); } catch (e) { erroNet = e.message; }
  t('chamar() falha de rede → erro de conexão legível', /conex/i.test(erroNet || ''), erroNet);
  // Gerador N3 com IA ATIVA mas quebrada: cai no fallback offline SEM lançar.
  const nRot0 = App.state.campanha.roteiros.length;
  let genErro = null;
  try { await w.DND.roteiroGen.gerar(App, 'N3', { tema: 'teste offline' }); } catch (e) { genErro = e.message; }
  t('roteiroGen N3 com IA quebrada cai no fallback offline (sem lançar)', genErro === null && App.state.campanha.roteiros.length === nRot0 + 1, genErro || ('roteiros ' + nRot0 + '→' + App.state.campanha.roteiros.length));
  // Restaura fetch e a config real (não vaza p/ outros cenários).
  w.fetch = fetchReal;
  w.DND.storage.lerConfig = lerConfigReal;
}

// 25) Rolagem Rápida (quickroll): parsing da expressão, roll pelo motor + log, e vantagem
{
  App.state.papel = 'jogador';
  App.state.pcAtualId = App.state.campanha.personagens[0].id;
  const QR = w.DND.quickroll, doc = w.document;
  t('quickroll inicializou (bandeja no DOM após init)', typeof QR.abrirComExpressao === 'function');
  // Parser: face fora de FACES (7) → false; expressão válida → true e abre a bandeja.
  t('abrirComExpressao rejeita face inválida (3d7)', QR.abrirComExpressao('3d7') === false);
  t('abrirComExpressao aceita 2d6+3 e abre a bandeja', QR.abrirComExpressao('2d6+3') === true && !!doc.getElementById('qr-overlay'));
  // sync() reflete o pool na bandeja (regressão: abrirComExpressao abria "Pool vazio").
  const expr = (doc.getElementById('qr-expr') || {}).textContent || '';
  t('bandeja reflete o pool 2d6+3 (não "Pool vazio")', /2d6/.test(expr) && /3/.test(expr) && !/vazio/i.test(expr), expr);
  // Rola pelo motor real → registra no log do PC e o total cai na faixa de 2d6+3.
  const nLog0 = (App.pcAtual().logRolagens || []).length;
  doc.getElementById('qr-rolar').click();
  const log1 = App.pcAtual().logRolagens || [];
  t('rolar pela bandeja registra no log do PC', log1.length === nLog0 + 1, `${nLog0}→${log1.length}`);
  const totalM = log1[0] && log1[0].resultado && log1[0].resultado.match(/=\s*(\d+)\s*$/);
  const total = totalM ? Number(totalM[1]) : NaN;
  t('total de 2d6+3 fica em [5,15]', total >= 5 && total <= 15, log1[0] && log1[0].resultado);
  // Vantagem: pool 1d20 puro → botão Vantagem → o motor recebe vantagem.
  QR.abrirComExpressao('1d20');
  const btnAdv = doc.querySelector('#qr-advrow [data-adv="adv"]');
  t('pool 1d20 puro oferece o botão de Vantagem', !!btnAdv);
  if (btnAdv) {
    btnAdv.click();
    doc.getElementById('qr-rolar').disabled = false; // jsdom não roda a animação que reabilita o botão
    doc.getElementById('qr-rolar').click();
    const res = (App.pcAtual().logRolagens[0] || {}).resultado || '';
    t('rolar 1d20 com Vantagem passa vantagem ao motor', /vantagem/i.test(res), res);
  }
}

console.log(fails ? `\n${fails} FALHAS` : '\nSMOKE FEATURES OK');
process.exit(fails ? 1 : 0);
