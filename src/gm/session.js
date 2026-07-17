/* Modo Sessão (§16) — encounter builder com dificuldade por XP, iniciativa,
   PV/condições ao vivo, ações de monstro roláveis em 1 clique, log de combate.
   Expõe g.DND.sessao.proximoTurno(App) (atalho Espaço no shell). */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // ===================== Lógica pura (funciona em Node) =====================

  var CONDICOES = ['caído', 'agarrado', 'atordoado', 'cego', 'envenenado', 'paralisado', 'amedrontado'];
  var NIVEIS_DIFICULDADE = ['fácil', 'médio', 'difícil', 'mortal'];
  var COR_DIFICULDADE = {
    trivial: '#6b7f6b', 'fácil': '#3e7d4e', 'médio': '#a08427', 'difícil': '#b06427', mortal: '#a83232',
  };

  function encontroAtivo(campanha) {
    if (!campanha) return null;
    return (campanha.encontros || []).find(function (e) { return e.ativo; }) || null;
  }

  function logar(encontro, texto) {
    encontro.log = encontro.log || [];
    encontro.log.push({ quando: new Date().toISOString(), texto: texto });
  }

  // Soma dos limiares [fácil, médio, difícil, mortal] de todos os PCs da campanha.
  function limiaresGrupo(campanha) {
    var L = g.DND.calc.LIMIAR_ENCONTRO;
    var soma = [0, 0, 0, 0];
    var pcs = 0;
    var lista = (campanha && campanha.personagens) || [];
    for (var i = 0; i < lista.length; i++) {
      var nivel = 1;
      try { nivel = g.DND.calc.derivar(lista[i]).nivelTotal || 1; } catch (err) { nivel = 1; }
      nivel = Math.min(20, Math.max(1, nivel));
      var lim = L[nivel - 1];
      for (var j = 0; j < 4; j++) soma[j] += lim[j];
      pcs++;
    }
    return { limiares: soma, pcs: pcs };
  }

  // Classifica XP ajustado contra limiares somados do grupo.
  function classificarDificuldade(xpAjustado, limiares) {
    if (!limiares || !limiares[0]) return 'trivial';
    var nome = 'trivial';
    for (var i = 0; i < 4; i++) if (xpAjustado >= limiares[i]) nome = NIVEIS_DIFICULDADE[i];
    return nome;
  }

  function acharMonstro(campanha, id) {
    var srd = (g.DND_DATA && g.DND_DATA.monstros) || [];
    var achou = srd.find(function (m) { return m.id === id; });
    if (achou) return achou;
    var hb = (campanha && campanha.bestiarioHomebrew) || [];
    return hb.find(function (m) { return m.id === id; }) || null;
  }

  function xpDoEncontro(campanha, encontro) {
    var total = 0;
    for (var i = 0; i < encontro.combatentes.length; i++) {
      var cb = encontro.combatentes[i];
      if (cb.tipo !== 'monstro') continue;
      var m = acharMonstro(campanha, cb.refId);
      total += (m && m.xp) || 0;
    }
    return total;
  }

  // Reordena por iniciativa desc (nulos por último), mantendo o turno no mesmo combatente.
  function ordenarCombatentes(encontro, manterAtivoId) {
    encontro.combatentes.sort(function (a, b) {
      var ia = a.iniciativa == null ? -Infinity : a.iniciativa;
      var ib = b.iniciativa == null ? -Infinity : b.iniciativa;
      return ib - ia;
    });
    if (manterAtivoId) {
      var idx = encontro.combatentes.findIndex(function (c) { return c.id === manterAtivoId; });
      if (idx >= 0) encontro.turnoIdx = idx;
    }
  }

  // Avança o turno. NÃO pula inconscientes (pv<=0) — eles ainda têm turno.
  function proximoTurno(App) {
    var c = App.state.campanha;
    var e = encontroAtivo(c);
    if (!e) { App.toast('Nenhum encontro ativo. Abra a tela Sessão para iniciar um.', ''); return; }
    if (!e.combatentes.length) { App.toast('O encontro ativo não tem combatentes.', ''); return; }
    var novoRound = false;
    App.commit('Próximo turno', function (cc) {
      var en = (cc.encontros || []).find(function (x) { return x.id === e.id; });
      if (!en || !en.combatentes.length) return;
      var n = en.combatentes.length;
      var avancar = function () {
        en.turnoIdx = ((en.turnoIdx || 0) + 1) % n;
        if (en.turnoIdx === 0) {
          en.round = (en.round || 1) + 1;
          novoRound = true;
          logar(en, 'Round ' + en.round + ' começou.');
        }
      };
      avancar();
      // Pula os MARCADOS COMO MORTOS (☠, flag cb.morto). Inconsciente (0 PV) ainda tem turno.
      var guarda = 0;
      while (en.combatentes[en.turnoIdx].morto && guarda < n) { avancar(); guarda++; }
      // Início do turno do combatente ativo: decrementa durações de condição e expira as que zeram.
      var ativoAgora = en.combatentes[en.turnoIdx];
      var expiradas = tickCondicoes(ativoAgora);
      if (expiradas.length) logar(en, ativoAgora.nome + ': expirou ' + expiradas.join(', ') + '.');
    });
    var e2 = encontroAtivo(App.state.campanha);
    if (!e2) return;
    var atual = e2.combatentes[e2.turnoIdx || 0];
    var esc = g.DND.ui.esc;
    if (novoRound) {
      App.toast(icon('bell') + ' Round ' + (e2.round || 1) + '! Turno de <b>' + esc(atual ? atual.nome : '?') + '</b>.', 'ok');
    } else if (atual) {
      App.toast('➡ Turno de <b>' + esc(atual.nome) + '</b>' + (atual.pv <= 0 ? ' (inconsciente)' : '') + '.', '');
    }
  }

  // Teste de concentração (pura, testável): mantém se a rolagem total >= CD.
  function passouConcentracao(total, cd) { return total >= cd; }

  g.DND.sessao = {
    proximoTurno: proximoTurno,
    encontroAtivo: encontroAtivo,
    limiaresGrupo: limiaresGrupo,
    classificarDificuldade: classificarDificuldade,
    tickCondicoes: tickCondicoes,
    passouConcentracao: passouConcentracao,
    CONDICOES: CONDICOES,
  };

  if (typeof document === 'undefined') return; // telas só abaixo desta linha

  // Testes de concentração PENDENTES (view-state, fora do save): cbId -> CD a bater.
  const concPendentes = {};

  // ============================ Tela de mestre ==============================

  g.DND.telas = g.DND.telas || {};

  // Estado local do Encounter Builder (não faz parte da campanha até "Iniciar").
  let selQtd = {};        // monstroId → quantidade
  let buscaMonstro = '';
  let nomeNovo = '';
  let mapaNovo = '';

  function bestiario(c) {
    return ((g.DND_DATA && g.DND_DATA.monstros) || []).concat((c && c.bestiarioHomebrew) || []);
  }

  function rolarIniciativa(App) {
    const c = App.state.campanha;
    const e = encontroAtivo(c);
    if (!e || !e.combatentes.length) { App.toast('Nenhum encontro ativo com combatentes.', ''); return; }
    App.commit('Rolar iniciativa', (cc) => {
      const en = cc.encontros.find((x) => x.id === e.id);
      if (!en) return;
      const rng = g.DND.prng.liveRng();
      for (const cb of en.combatentes) {
        let mod = 0;
        if (cb.tipo === 'pc') {
          const pc = (cc.personagens || []).find((p) => p.id === cb.refId);
          try { mod = pc ? g.DND.calc.derivar(pc).iniciativa : 0; } catch (err) { mod = 0; }
        } else if (cb.tipo === 'monstro') {
          const m = acharMonstro(cc, cb.refId);
          mod = m ? g.DND.calc.mod(m.atributos.des) : 0;
        }
        cb.iniciativa = g.DND.dice.roll('1d20', { rng }).total + mod;
      }
      ordenarCombatentes(en, null);
      en.turnoIdx = 0;
      if (!en.round) en.round = 1;
      logar(en, 'Iniciativa rolada para todos os combatentes.');
    });
    App.toast(icon('d20') + ' Iniciativa rolada para todos (1d20 + DES).', 'dado');
  }

  function aplicarDano(App, encId, cbId, qtd) {
    const esc = g.DND.ui.esc;
    let nome = '', caiu = false, tinhaConc = false;
    App.commit('Dano em ' + (nomeDoCombatente(App, encId, cbId) || 'combatente'), (cc) => {
      const en = cc.encontros.find((x) => x.id === encId);
      const cb = en && en.combatentes.find((x) => x.id === cbId);
      if (!cb) return;
      nome = cb.nome;
      tinhaConc = !!cb.concentracao;
      let d = qtd;
      if (cb.pvTemp > 0) {
        const abs = Math.min(cb.pvTemp, d);
        cb.pvTemp -= abs;
        d -= abs;
      }
      cb.pv = Math.max(0, cb.pv - d);
      caiu = cb.pv <= 0;
      logar(en, nome + ' sofreu ' + qtd + ' de dano' + (caiu ? ' e caiu (0 PV)' : '') + '.');
    });
    if (tinhaConc && qtd > 0) {
      const cd = Math.max(10, Math.floor(qtd / 2));
      concPendentes[cbId] = cd; // aparece um botão "manter concentração" no card
      App.toast('✦ <b>' + esc(nome) + '</b> concentra: role CON CD ' + cd + ' no card.', '');
      App.renderConteudo(); // o pending foi setado após o commit → re-render para o botão surgir
    }
  }

  // Dano em área: aplica a mesma quantia a vários combatentes num único commit (um só undo).
  function aplicarDanoArea(App, encId, ids, qtd) {
    const esc = g.DND.ui.esc;
    const concentrando = [];
    App.commit('Dano em área (' + ids.length + ')', (cc) => {
      const en = cc.encontros.find((x) => x.id === encId);
      if (!en) return;
      let atingidos = 0;
      for (const cbId of ids) {
        const cb = en.combatentes.find((x) => x.id === cbId);
        if (!cb) continue;
        if (cb.concentracao) concentrando.push(cb);
        let d = qtd;
        if (cb.pvTemp > 0) { const abs = Math.min(cb.pvTemp, d); cb.pvTemp -= abs; d -= abs; }
        cb.pv = Math.max(0, cb.pv - d);
        atingidos++;
      }
      logar(en, 'Dano em área: ' + qtd + ' em ' + atingidos + ' combatente(s).');
    });
    if (qtd > 0 && concentrando.length) {
      const cd = Math.max(10, Math.floor(qtd / 2));
      concentrando.forEach((cb) => { concPendentes[cb.id] = cd; });
      App.toast('✦ Concentração (CD ' + cd + '): role no card de ' + concentrando.map((cb) => esc(cb.nome)).join(', '), '');
      App.renderConteudo();
    }
  }

  // Decrementa durações de condições de UM combatente (pura, testável). Retorna as que expiraram.
  function tickCondicoes(cb) {
    const expiradas = [];
    if (!cb || !cb.condDur) return expiradas;
    for (const nome of Object.keys(cb.condDur)) {
      cb.condDur[nome] = (cb.condDur[nome] || 0) - 1;
      if (cb.condDur[nome] <= 0) {
        delete cb.condDur[nome];
        if (cb.condicoes) { const i = cb.condicoes.indexOf(nome); if (i >= 0) cb.condicoes.splice(i, 1); }
        expiradas.push(nome);
      }
    }
    return expiradas;
  }

  function aplicarCura(App, encId, cbId, qtd) {
    App.commit('Cura em ' + (nomeDoCombatente(App, encId, cbId) || 'combatente'), (cc) => {
      const en = cc.encontros.find((x) => x.id === encId);
      const cb = en && en.combatentes.find((x) => x.id === cbId);
      if (!cb) return;
      cb.pv = Math.min(cb.pvMax, cb.pv + qtd);
      logar(en, cb.nome + ' recuperou ' + qtd + ' PV.');
    });
  }

  function nomeDoCombatente(App, encId, cbId) {
    const en = (App.state.campanha.encontros || []).find((x) => x.id === encId);
    const cb = en && en.combatentes.find((x) => x.id === cbId);
    return cb ? cb.nome : '';
  }

  // ------------------------- multi-combate: view-state + helpers -------------------------
  let selPcs = {};       // pcId → true (PJs marcados no modal Criar combate)
  let consultaId = null; // combatente aberto em read-only (sem mudar o turno)
  let popupCb = null;    // { id, left } — popup de entidade ancorado ao card da trilha

  function trocarCombate(App, encId) {
    App.commit('Trocar de combate', (cc) => {
      for (const en of cc.encontros) en.ativo = en.id === encId;
      const en = cc.encontros.find((x) => x.id === encId);
      if (en && !en.round) en.round = 1;
    });
  }

  // Fábrica de combatente (PJ ou monstro) — mesma forma do schema v6.
  function combatentePc(pc) {
    let d = null;
    try { d = g.DND.calc.derivar(pc); } catch (err) { d = null; }
    const pvMax = d ? d.pvMax : 10;
    return {
      id: g.DND.state.uid('cmb'),
      nome: (pc.identidade && pc.identidade.nome) || 'Aventureiro',
      tipo: 'pc', refId: pc.id, iniciativa: null,
      pv: pc.pv && pc.pv.atual != null ? Math.min(pvMax, pc.pv.atual) : pvMax,
      pvMax, pvTemp: (pc.pv && pc.pv.temp) || 0,
      ca: d ? d.ca : 10, condicoes: [], concentracao: false, notas: '',
      conBonus: (d && d.mods) ? d.mods.con : 0, // bônus do teste de concentração (CON)
    };
  }
  function combatenteMonstro(m, nome) {
    return {
      id: g.DND.state.uid('cmb'),
      nome: nome || m.nome,
      tipo: 'monstro', refId: m.id, iniciativa: null,
      pv: m.pv, pvMax: m.pv, pvTemp: 0, ca: m.ca,
      condicoes: [], concentracao: false, notas: '',
      conBonus: (m.atributos && g.DND.calc.mod) ? g.DND.calc.mod(m.atributos.con) : 0,
    };
  }
  function rolarIniciativaDe(cc, cb) {
    let mod = 0;
    if (cb.tipo === 'pc') {
      const pc = (cc.personagens || []).find((p) => p.id === cb.refId);
      try { mod = pc ? g.DND.calc.derivar(pc).iniciativa : 0; } catch (err) { mod = 0; }
    } else {
      const m = acharMonstro(cc, cb.refId);
      mod = (m && m.atributos) ? g.DND.calc.mod(m.atributos.des) : 0;
    }
    cb.iniciativa = g.DND.dice.roll('1d20', { rng: g.DND.prng.liveRng() }).total + mod;
  }

  // Limiar do grupo SELECIONADO no modal (a calculadora de XP vive aqui, não em Ferramentas).
  function limiaresSelecionados(c) {
    const L = g.DND.calc.LIMIAR_ENCONTRO;
    const soma = [0, 0, 0, 0];
    let pcs = 0;
    for (const pc of (c.personagens || [])) {
      if (!selPcs[pc.id]) continue;
      let nivel = 1;
      try { nivel = g.DND.calc.derivar(pc).nivelTotal || 1; } catch (err) { nivel = 1; }
      nivel = Math.min(20, Math.max(1, nivel));
      const lim = L[nivel - 1];
      for (let j = 0; j < 4; j++) soma[j] += lim[j];
      pcs++;
    }
    return { limiares: soma, pcs };
  }

  // ---------------- Modal "Criar combate" (também serve p/ ＋ Adicionar a um combate ativo) ----------------
  function abrirModalCombate(App, encIdExistente) {
    const { esc, campo } = g.DND.ui;
    const c = App.state.campanha;
    const adicionar = !!encIdExistente;
    if (!adicionar) { selPcs = {}; selQtd = {}; buscaMonstro = ''; nomeNovo = ''; mapaNovo = ''; }
    else { selQtd = {}; selPcs = {}; buscaMonstro = ''; }
    const enExist = adicionar ? (c.encontros || []).find((x) => x.id === encIdExistente) : null;
    const jaNoCombate = (pcId) => !!(enExist && enExist.combatentes.some((cb) => cb.tipo === 'pc' && cb.refId === pcId));

    const pcsRows = (c.personagens || []).map((pc) => {
      let d = null; try { d = g.DND.calc.derivar(pc); } catch (err) { d = null; }
      const cls = pc.classes && pc.classes[0] ? `${pc.classes[0].classe} ${d ? d.nivelTotal : pc.classes[0].nivel || 1}` : '—';
      const pv = d ? `${pc.pv && pc.pv.atual != null ? pc.pv.atual : d.pvMax}/${d.pvMax}` : '—';
      const dentro = jaNoCombate(pc.id);
      return `<tr><td style="width:28px"><input type="checkbox" data-cc-pc="${esc(pc.id)}" ${selPcs[pc.id] ? 'checked' : ''} ${dentro ? 'disabled title="já está neste combate"' : ''}></td>
        <td><b>${esc((pc.identidade && pc.identidade.nome) || '(sem nome)')}</b>${dentro ? ' <span class="conta">no combate</span>' : ''}</td><td>${esc(cls)}</td><td>${esc(pv)} PV</td></tr>`;
    }).join('');

    App.modal(`
      <div class="modal-titulo"><span class="badge badge-acento" style="font-size:1.05rem;padding:6px 14px;letter-spacing:.06em">⚔ ${adicionar ? 'Adicionar ao combate' : 'Criar combate'}</span>
        <button class="btn btn-sm btn-ghost" onclick="App.fecharModal()" aria-label="Fechar">${icon('close')}</button></div>
      ${adicionar ? '' : campo('Nome do combate', `<input type="text" id="cc-nome" value="${esc(nomeNovo)}" placeholder="Cripta de Vharzum">`)}
      <div class="rotulo-bloco">Jogadores</div>
      ${(c.personagens || []).length ? `<div style="border:1px solid var(--border);background:var(--surface);max-height:180px;overflow:auto">
        <table class="tabela" style="margin:0"><tbody>${pcsRows}</tbody></table>
      </div>` : '<p class="ajuda-inline">Nenhum PJ na campanha — o combate pode ser só entre criaturas.</p>'}
      <div class="rotulo-bloco" style="margin-top:var(--sp-3)">Criaturas</div>
      <input type="search" id="cc-busca" placeholder="Buscar criatura… (bestiário + homebrew)" value="${esc(buscaMonstro)}" aria-label="Buscar criatura">
      <div id="cc-lista" style="border:1px solid var(--border);border-top:0;background:var(--surface);max-height:180px;overflow:auto"></div>
      <div class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);flex-wrap:wrap;align-items:center">
        <span class="rotulo-bloco" style="margin:0">No combate</span>
        <span id="cc-chips" class="linha" style="gap:var(--sp-1);flex-wrap:wrap"></span>
      </div>
      <div class="linha" style="gap:var(--sp-2);margin-top:var(--sp-3);align-items:flex-end;flex-wrap:wrap">
        ${adicionar ? '' : `<label class="campo" style="margin:0;flex:1;min-width:170px"><span class="rotulo">Mapa (opcional)</span>
          <select id="cc-mapa"><option value="">— sem mapa</option>${(c.mapas || []).filter((m) => m.tipoMapa !== 'politico').map((m) => `<option value="${esc(m.id)}" ${mapaNovo === m.id ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select>
        </label>`}
        <button class="btn btn-primary" id="cc-iniciar">${adicionar ? '＋ Adicionar → rolar iniciativa' : 'Iniciar → rolar iniciativa'}</button>
      </div>
      <div id="cc-xp" class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);flex-wrap:wrap"></div>
      <p class="ajuda-inline" id="cc-conta" style="margin:var(--sp-1) 0 0"></p>`, (m) => {
      const pintar = () => pintarModalCombate(m, App, c, adicionar);
      m.querySelectorAll('[data-cc-pc]').forEach((cb) => {
        cb.onchange = () => { if (cb.checked) selPcs[cb.dataset.ccPc] = true; else delete selPcs[cb.dataset.ccPc]; pintar(); };
      });
      const busca = m.querySelector('#cc-busca');
      busca.addEventListener('input', g.DND.ui.debounce(() => { buscaMonstro = busca.value; pintar(); }, 150));
      const nome = m.querySelector('#cc-nome');
      if (nome) nome.oninput = () => { nomeNovo = nome.value; };
      const mapa = m.querySelector('#cc-mapa');
      if (mapa) mapa.onchange = () => { mapaNovo = mapa.value; };
      // Delegação: adicionar/remover criaturas e remover PJs dos chips.
      m.onclick = (ev) => {
        const add = ev.target.closest('[data-cc-add]');
        if (add) { const id = add.dataset.ccAdd; selQtd[id] = (selQtd[id] || 0) + 1; pintar(); return; }
        const rmMon = ev.target.closest('[data-cc-rmmon]');
        if (rmMon) { const id = rmMon.dataset.ccRmmon; selQtd[id] = Math.max(0, (selQtd[id] || 0) - 1); if (!selQtd[id]) delete selQtd[id]; pintar(); return; }
        const rmPc = ev.target.closest('[data-cc-rmpc]');
        if (rmPc) { delete selPcs[rmPc.dataset.ccRmpc]; const chk = m.querySelector(`[data-cc-pc="${rmPc.dataset.ccRmpc}"]`); if (chk) chk.checked = false; pintar(); return; }
      };
      m.querySelector('#cc-iniciar').onclick = () => (adicionar ? adicionarAoCombate(App, encIdExistente) : iniciarCombate(App));
      pintar();
    });
  }

  function pintarModalCombate(m, App, c, adicionar) {
    const { esc } = g.DND.ui;
    const lista = m.querySelector('#cc-lista');
    const chips = m.querySelector('#cc-chips');
    const xpEl = m.querySelector('#cc-xp');
    const contaEl = m.querySelector('#cc-conta');
    if (!lista) return;
    const q = buscaMonstro.trim().toLowerCase();
    const monstros = bestiario(c).filter((mm) => !q
      || (mm.nome || '').toLowerCase().includes(q)
      || (mm.nomeOriginal || '').toLowerCase().includes(q)).slice(0, 8);
    lista.innerHTML = monstros.length ? monstros.map((mm) => `
      <div class="linha" style="justify-content:space-between;align-items:center;padding:var(--sp-1) var(--sp-2);border-top:1px solid var(--border)">
        <span><b>${esc(mm.nome)}</b> <span class="conta">ND ${esc(String(mm.cr))} · ${esc(mm.tipo || '')}</span></span>
        <button class="btn btn-sm" data-cc-add="${esc(mm.id)}">＋ Adicionar</button>
      </div>`).join('') : '<p class="ajuda-inline" style="padding:var(--sp-2)">Nenhuma criatura encontrada.</p>';

    const pcsSel = (c.personagens || []).filter((pc) => selPcs[pc.id]);
    const chipsPcs = pcsSel.map((pc) => `<span class="badge">${esc((pc.identidade && pc.identidade.nome) || '?')} <button class="btn btn-sm btn-ghost" data-cc-rmpc="${esc(pc.id)}" aria-label="tirar" style="min-height:0;padding:0 4px">✕</button></span>`);
    const chipsMon = Object.keys(selQtd).map((id) => {
      const mm = acharMonstro(c, id);
      return `<span class="badge badge-acento">${esc(mm ? mm.nome : id)}${selQtd[id] > 1 ? ' ×' + selQtd[id] : ''} <button class="btn btn-sm btn-ghost" data-cc-rmmon="${esc(id)}" aria-label="tirar" style="min-height:0;padding:0 4px">✕</button></span>`;
    });
    chips.innerHTML = chipsPcs.concat(chipsMon).join('') || '<span class="ajuda-inline">nenhuma entidade ainda</span>';

    // Calculadora de XP AO VIVO: recalcula a cada entidade adicionada.
    let nMon = 0, xpTotal = 0;
    for (const id of Object.keys(selQtd)) {
      const mm = acharMonstro(c, id);
      if (!mm) continue;
      nMon += selQtd[id];
      xpTotal += (mm.xp || 0) * selQtd[id];
    }
    const mult = g.DND.calc.multiplicadorEncontro(nMon);
    const xpAjust = Math.round(xpTotal * mult);
    const grupo = limiaresSelecionados(c);
    const dif = classificarDificuldade(xpAjust, grupo.pcs ? grupo.limiares : null);
    xpEl.innerHTML = nMon ? `
      <span class="badge badge-acento">XP ajustado ${xpAjust.toLocaleString('pt-BR')}${mult !== 1 ? ' (×' + mult + ')' : ''}</span>
      ${grupo.pcs ? `<span class="badge" style="border-color:var(--accent-2);color:var(--accent-2)">${esc(dif.toUpperCase())} p/ ${grupo.pcs} PJ${grupo.pcs > 1 ? 's' : ''}</span>
        <span class="badge">limiar mortal do grupo: ${grupo.limiares[3].toLocaleString('pt-BR')}</span>`
        : '<span class="badge">sem PJs selecionados — dificuldade não se aplica</span>'}` : '';

    const total = pcsSel.length + nMon + (adicionar ? 2 : 0); // no modo adicionar o mínimo já foi atendido
    contaEl.textContent = adicionar
      ? `${pcsSel.length + nMon} entidade(s) a adicionar · a iniciativa delas é rolada na entrada.`
      : `${pcsSel.length + nMon} entidade${pcsSel.length + nMon === 1 ? '' : 's'} ${pcsSel.length + nMon >= 2 ? '✓' : ''} (mín. 2, qualquer combinação — PJ×PJ e criatura×criatura valem) · dificuldade recalcula a cada entidade — a calculadora de XP vive aqui.`;
    const btn = m.querySelector('#cc-iniciar');
    if (btn) btn.disabled = adicionar ? (pcsSel.length + nMon) < 1 : total < 2;
  }

  // Cria o combate com as entidades selecionadas e JÁ rola a iniciativa (um commit só).
  function iniciarCombate(App) {
    const c = App.state.campanha;
    const pcsSel = (c.personagens || []).filter((pc) => selPcs[pc.id]);
    const nMon = Object.keys(selQtd).reduce((s, id) => s + selQtd[id], 0);
    if (pcsSel.length + nMon < 2) { App.toast('Um combate precisa de ao menos 2 entidades (qualquer combinação).', 'erro'); return; }
    const nome = nomeNovo.trim() || 'Combate ' + ((c.encontros || []).length + 1);
    const mapaId = mapaNovo || null;
    const qtds = Object.assign({}, selQtd);
    const pcIds = pcsSel.map((p) => p.id);
    App.fecharModal();
    App.commit('Criar combate', (cc) => {
      for (const outro of cc.encontros) outro.ativo = false;
      const en = g.DND.state.novoEncontro();
      en.nome = nome;
      en.mapaId = mapaId;
      en.round = 1;
      en.turnoIdx = 0;
      en.ativo = true;
      for (const pcId of pcIds) {
        const pc = (cc.personagens || []).find((p) => p.id === pcId);
        if (pc) en.combatentes.push(combatentePc(pc));
      }
      for (const id of Object.keys(qtds)) {
        const m = acharMonstro(cc, id);
        if (!m) continue;
        for (let i = 1; i <= qtds[id]; i++) en.combatentes.push(combatenteMonstro(m, qtds[id] > 1 ? m.nome + ' ' + i : m.nome));
      }
      for (const cb of en.combatentes) rolarIniciativaDe(cc, cb);
      ordenarCombatentes(en, null);
      en.turnoIdx = 0;
      logar(en, 'Combate "' + en.nome + '" iniciado com ' + en.combatentes.length + ' entidades — iniciativa rolada.');
      cc.encontros.push(en);
    });
    selQtd = {}; selPcs = {}; nomeNovo = ''; mapaNovo = ''; buscaMonstro = ''; consultaId = null; popupCb = null;
    App.toast(icon('sword') + ' Combate iniciado — iniciativa rolada (1d20 + DES).', 'ok');
  }

  // ＋ Adicionar entidades a um combate EM ANDAMENTO (rola a iniciativa delas na entrada).
  function adicionarAoCombate(App, encId) {
    const c = App.state.campanha;
    const pcIds = (c.personagens || []).filter((pc) => selPcs[pc.id]).map((p) => p.id);
    const qtds = Object.assign({}, selQtd);
    if (!pcIds.length && !Object.keys(qtds).length) { App.toast('Escolha ao menos uma entidade.', 'erro'); return; }
    App.fecharModal();
    App.commit('Adicionar ao combate', (cc) => {
      const en = cc.encontros.find((x) => x.id === encId);
      if (!en) return;
      const ativoId = en.combatentes[en.turnoIdx || 0] ? en.combatentes[en.turnoIdx || 0].id : null;
      const novos = [];
      for (const pcId of pcIds) {
        if (en.combatentes.some((cb) => cb.tipo === 'pc' && cb.refId === pcId)) continue;
        const pc = (cc.personagens || []).find((p) => p.id === pcId);
        if (pc) novos.push(combatentePc(pc));
      }
      for (const id of Object.keys(qtds)) {
        const m = acharMonstro(cc, id);
        if (!m) continue;
        const jaTem = en.combatentes.filter((cb) => cb.refId === id).length;
        for (let i = 1; i <= qtds[id]; i++) novos.push(combatenteMonstro(m, (jaTem + qtds[id] > 1) ? m.nome + ' ' + (jaTem + i) : m.nome));
      }
      for (const cb of novos) { rolarIniciativaDe(cc, cb); en.combatentes.push(cb); }
      ordenarCombatentes(en, ativoId);
      if (novos.length) logar(en, novos.length + ' entidade(s) entraram no combate.');
    });
    selQtd = {}; selPcs = {};
    App.toast(icon('sword') + ' Entidades adicionadas — iniciativa rolada.', 'ok');
  }

  // ---------------- Abas de combates (multi-combate) + estado vazio ----------------
  function abasCombates(c, e) {
    const { esc } = g.DND.ui;
    const encontros = c.encontros || [];
    if (!encontros.length) return '';
    return `<div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2);flex-wrap:wrap;align-items:center">
      <span class="rotulo-bloco" style="margin:0">Combates</span>
      ${encontros.map((en) => `
        <span class="linha" style="gap:2px">
          <button class="btn btn-sm ${e && en.id === e.id ? 'btn-primary' : ''}" data-trocar="${esc(en.id)}">⚔ ${esc(en.nome)} · rodada ${en.round || 1}</button>
          ${(!e || en.id !== e.id) ? `<button class="btn btn-sm btn-ghost" data-apagar="${esc(en.id)}" aria-label="Apagar ${esc(en.nome)}">${icon('trash', { label: 'Apagar' })}</button>` : ''}
        </span>`).join('')}
      <button class="btn btn-sm btn-ghost" data-novo-combate>＋ Novo combate</button>
    </div>`;
  }
  function bindAbasCombates(el, App) {
    el.querySelectorAll('[data-trocar]').forEach((b) => {
      b.onclick = () => { consultaId = null; popupCb = null; trocarCombate(App, b.dataset.trocar); };
    });
    el.querySelectorAll('[data-apagar]').forEach((b) => {
      b.onclick = () => {
        const en = (App.state.campanha.encontros || []).find((x) => x.id === b.dataset.apagar);
        App.confirmar('Apagar combate', 'Apagar "' + (en ? en.nome : '?') + '" para sempre?', () => {
          App.commit('Apagar combate', (cc) => { cc.encontros = cc.encontros.filter((x) => x.id !== b.dataset.apagar); });
        }, 'Apagar');
      };
    });
    const novo = el.querySelector('[data-novo-combate]');
    if (novo) novo.onclick = () => abrirModalCombate(App, null);
  }

  function renderVazio(el, App, c) {
    el.innerHTML = `
      <div class="hero">
        <div class="hero-tit"><div class="hero-eyebrow">Sessão</div><h1>Nenhum combate ativo</h1></div>
        <div class="hero-acoes"><button class="btn btn-primary" id="ses-criar">⚔ Criar combate</button></div>
      </div>
      ${abasCombates(c, null)}
      <div class="turno-strip">
        ${[1, 2, 3].map(() => '<div class="turno-card" style="opacity:.45;cursor:default"><div class="tc-ini">—</div><div class="tc-nome">aguardando</div><div class="tc-pv">–/–</div></div>').join('')}
      </div>
      <div class="sessao-v2">
        <div class="coluna">
          <div class="card card-pv">
            <div class="card-titulo"><h3>◆ Turno: —</h3></div>
            <div class="linha" style="gap:var(--sp-2);align-items:center"><span class="rotulo-bloco" style="margin:0">PV</span><span style="color:var(--ink-faint)">0 / 0</span></div>
            <div class="pv-barra" style="margin-top:var(--sp-2)" role="progressbar"><div style="width:0%"></div></div>
            <div class="rotulo-bloco" style="margin-top:var(--sp-3)">Condições</div>
            <p class="ajuda-inline" style="margin:0">(vazio — aguardando entidades)</p>
            <div class="rotulo-bloco" style="margin-top:var(--sp-3)">Ações</div>
            <p class="ajuda-inline" style="margin:0">(vazio)</p>
          </div>
          <p class="ajuda-inline" style="margin:0">O painel de criação abre em <b>modal</b> ao clicar em "Criar combate" — qualquer combinação de PJs e criaturas (mín. 2).</p>
        </div>
        <div class="coluna">
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Log de combate</h3></div>
            <p class="ajuda-inline" style="margin:0">(vazio)</p>
          </div>
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Mapa tático</h3></div>
            <div style="height:110px;border:2px dashed var(--border);display:grid;place-items:center;color:var(--ink-faint);font-size:.82rem">(vazio — nenhum mapa selecionado)</div>
          </div>
        </div>
      </div>`;
    el.querySelector('#ses-criar').onclick = () => abrirModalCombate(App, null);
    bindAbasCombates(el, App);
  }

  // ------------------------------------------------------- vista: combate (v2)
  function renderCombate(el, App, c, e) {
    const { esc, estadoVazio } = g.DND.ui;
    const n = e.combatentes.length;
    const turnoIdx = Math.min(e.turnoIdx || 0, Math.max(0, n - 1));
    const atual = e.combatentes[turnoIdx];
    // View-state órfão (combatente removido/troca de combate) é descartado.
    if (consultaId && !e.combatentes.some((cb) => cb.id === consultaId)) consultaId = null;
    if (popupCb && !e.combatentes.some((cb) => cb.id === popupCb.id)) popupCb = null;

    // ---- Dificuldade (XP) p/ o hero
    const monstrosDo = e.combatentes.filter((cb) => cb.tipo === 'monstro');
    const xpTotal = xpDoEncontro(c, e);
    const mult = g.DND.calc.multiplicadorEncontro(monstrosDo.length);
    const xpAjust = Math.round(xpTotal * mult);
    const pcsNoCombate = e.combatentes.filter((cb) => cb.tipo === 'pc');
    const limCombate = (() => {
      const L = g.DND.calc.LIMIAR_ENCONTRO;
      const soma = [0, 0, 0, 0];
      let pcs = 0;
      for (const cb of pcsNoCombate) {
        const pc = (c.personagens || []).find((p) => p.id === cb.refId);
        if (!pc) continue;
        let nivel = 1;
        try { nivel = g.DND.calc.derivar(pc).nivelTotal || 1; } catch (err) { nivel = 1; }
        nivel = Math.min(20, Math.max(1, nivel));
        for (let j = 0; j < 4; j++) soma[j] += L[nivel - 1][j];
        pcs++;
      }
      return { limiares: soma, pcs };
    })();
    const dif = classificarDificuldade(xpAjust, limCombate.pcs ? limCombate.limiares : null);
    const badgeDif = monstrosDo.length && limCombate.pcs
      ? `<span class="badge badge-cond">${esc(dif.charAt(0).toUpperCase() + dif.slice(1))} · ${xpAjust.toLocaleString('pt-BR')} XP</span>` : '';

    // ---- Trilha de turnos: ROTACIONADA — o 1º card é sempre o turno atual.
    const trilha = e.combatentes.map((_, i) => {
      const real = (turnoIdx + i) % n;
      const cb = e.combatentes[real];
      const cls = (i === 0 ? ' ativo' : '') + (cb.morto ? ' morto' : '');
      return `<div class="turno-card${cls}" data-pular="${real}" title="${i === 0 ? 'Turno atual' : 'Clique: pular o turno para ' + esc(cb.nome)}">
        <input type="checkbox" class="tc-sel" data-sel="${esc(cb.id)}" title="Marcar para dano em área" aria-label="Marcar ${esc(cb.nome)} para dano em área">
        <div class="tc-ini">${cb.iniciativa == null ? '—' : cb.iniciativa}</div>
        <div class="tc-nome"><button data-popup="${esc(cb.id)}" style="all:unset;cursor:pointer;font:inherit;color:inherit" title="Abrir ações de ${esc(cb.nome)}">${esc(cb.nome)}</button></div>
        <div class="tc-pv">${cb.pv}/${cb.pvMax}${cb.pv <= 0 && !cb.morto ? ' 💤' : ''}</div>
      </div>`;
    }).join('');

    // ---- Popup de entidade (ancorado ao card clicado)
    let popupHtml = '';
    if (popupCb) {
      const cb = e.combatentes.find((x) => x.id === popupCb.id);
      popupHtml = `
        <div class="card card--compacto turno-popup" style="left:${Math.max(0, popupCb.left || 0)}px">
          <div class="tp-titulo">${esc(cb.nome)}</div>
          <div class="linha" style="gap:var(--sp-1);align-items:center;margin-bottom:6px">
            <span style="font:700 .78rem var(--font-mono)">PV ${cb.pv}/${cb.pvMax}</span>
            <input type="number" data-qtd="${esc(cb.id)}" value="1" min="1" style="width:3.2em;min-height:30px" aria-label="Quantidade">
            <button class="btn btn-sm btn-danger" data-dano="${esc(cb.id)}">−</button>
            <button class="btn btn-sm" data-cura="${esc(cb.id)}">+</button>
          </div>
          <label class="linha" style="gap:4px;font-size:.78rem;color:var(--ink-dim);margin-bottom:6px">Iniciativa
            <input type="number" data-ini="${esc(cb.id)}" value="${cb.iniciativa == null ? '' : cb.iniciativa}" style="width:3.4em;min-height:30px" aria-label="Iniciativa de ${esc(cb.nome)}"></label>
          <button class="btn btn-sm ${cb.morto ? '' : 'btn-danger'}" data-morto="${esc(cb.id)}">${cb.morto ? '↺ Voltar ao combate' : '☠ Marcar como morto'}</button>
          <button class="btn btn-sm" data-consultar="${esc(cb.id)}">${icon('eye')} Consultar (read-only)</button>
          <button class="btn btn-sm btn-ghost" data-remover="${esc(cb.id)}">Remover do combate</button>
          <button class="btn btn-sm btn-ghost" data-popup-fechar>Fechar</button>
        </div>`;
    }

    // ---- Concentração ameaçada (qualquer combatente com teste pendente)
    const pendentes = e.combatentes.filter((cb) => concPendentes[cb.id] != null);
    const concHtml = pendentes.length ? `
      <div class="linha" style="gap:var(--sp-2);align-items:center;flex-wrap:wrap;background:rgba(158,42,43,.1);padding:6px 8px;margin-bottom:var(--sp-3)">
        <span style="font-size:.85rem">✦ Concentração ameaçada</span>
        ${pendentes.map((cb) => `<button class="btn btn-sm btn-danger" data-conc-teste="${esc(cb.id)}">${icon('d20')} ${esc(cb.nome)} — CON CD ${concPendentes[cb.id]}</button>`).join('')}
      </div>` : '';

    // ---- Dano em área (marca nos cards da trilha)
    const areaHtml = n ? `
      <div class="linha" style="gap:var(--sp-2);align-items:center;flex-wrap:wrap;border:1px dashed var(--border);padding:6px 8px;margin-bottom:var(--sp-3)">
        <span style="font-size:.85rem">Dano em área nos marcados ☑ da trilha</span>
        <input type="number" id="ses-area-val" value="1" min="1" style="width:4em;min-height:32px" aria-label="Valor do dano em área">
        <button class="btn btn-sm btn-danger" id="ses-area-full">− cheio</button>
        <button class="btn btn-sm" id="ses-area-half">− metade (salvou)</button>
      </div>` : '';

    // ---- Card do turno em 3 ESTADOS (a/b: ativo criatura|PJ; c: consulta read-only)
    const seletorConsulta = `
      <label class="linha" style="gap:var(--sp-1);margin-left:auto;font-size:.82rem;color:var(--ink-dim)">Consultar
        <select id="ses-consultar" style="width:auto;min-height:34px" aria-label="Consultar combatente">
          <option value="">— combatente…</option>
          ${e.combatentes.map((cb) => `<option value="${esc(cb.id)}" ${consultaId === cb.id ? 'selected' : ''}>${esc(cb.nome)}${cb.tipo === 'pc' ? ' (PJ)' : ''}</option>`).join('')}
        </select>
      </label>`;
    const blocoPvCond = (cb, m) => {
      const condsHtml = CONDICOES.map((cond) => {
        const ativa = (cb.condicoes || []).includes(cond);
        const dur = (cb.condDur && cb.condDur[cond]) || 0;
        return `<button type="button" class="badge badge-cond" data-cond="${esc(cond)}" data-alvo="${esc(cb.id)}" style="cursor:pointer;${ativa ? '' : 'opacity:.35'}" aria-pressed="${ativa}" title="Clique: liga/desliga · Shift+clique: define duração em rodadas">${esc(cond)}${dur ? ' (' + dur + ')' : ''}</button>`;
      }).join('');
      const pct = Math.max(0, Math.min(100, cb.pvMax ? (cb.pv / cb.pvMax) * 100 : 0));
      return `
        <div class="linha" style="gap:var(--sp-2);align-items:center;flex-wrap:wrap">
          <span class="rotulo-bloco" style="margin:0">PV</span>
          <input type="number" data-pv="${esc(cb.id)}" value="${cb.pv}" min="0" style="width:70px;min-height:36px;text-align:center;font-weight:700" aria-label="PV de ${esc(cb.nome)}">
          <span style="color:var(--ink-faint)">/ ${cb.pvMax}</span>
          <input type="number" data-qtd="${esc(cb.id)}" value="1" min="1" style="width:56px;min-height:36px;text-align:center" aria-label="Quantidade de dano ou cura">
          <button class="btn btn-sm btn-danger" data-dano="${esc(cb.id)}">− Dano</button>
          <button class="btn btn-sm" data-cura="${esc(cb.id)}">+ Cura</button>
          <span style="width:1px;align-self:stretch;background:var(--border)"></span>
          <span style="font-size:.82rem;color:var(--ink-dim)">temp</span>
          <input type="number" data-pvtemp="${esc(cb.id)}" value="${cb.pvTemp || 0}" min="0" style="width:56px;min-height:36px;text-align:center" aria-label="PV temporário de ${esc(cb.nome)}">
          <span class="rotulo-bloco" style="margin:0 0 0 auto">CA ${cb.ca}${m && m.deslocamento ? ' · ' + esc(m.deslocamento) : ''}</span>
        </div>
        <div class="pv-barra" style="margin-top:var(--sp-2)" role="progressbar" aria-valuenow="${cb.pv}" aria-valuemax="${cb.pvMax}"><div style="width:${pct}%"></div></div>
        <div class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);flex-wrap:wrap">
          <span class="rotulo-bloco" style="margin:0">Condições</span>
          ${condsHtml}
          <button type="button" class="badge ${cb.concentracao ? 'badge-acento' : ''}" data-conc="${esc(cb.id)}" style="cursor:pointer;${cb.concentracao ? '' : 'opacity:.35'}" title="Concentração" aria-pressed="${!!cb.concentracao}">✦ concentração</button>
        </div>
        <details ${cb.notas ? 'open' : ''} style="margin-top:var(--sp-2)">
          <summary style="cursor:pointer;font-size:.85rem">${icon('note')} Notas</summary>
          <textarea data-notas="${esc(cb.id)}" rows="2" style="width:100%" placeholder="Ex.: abençoado até o fim do próximo turno">${esc(cb.notas || '')}</textarea>
        </details>`;
    };
    // Ação como LINHA CLICÁVEL: abre o montador de dados pré-preenchido (sem botões dedicados).
    const acaoRolavel = (a, i, tipoAttr) => {
      const atq = a.tipo === 'ataque' && a.bonus != null ? '1d20' + g.DND.calc.fmtMod(a.bonus || 0).replace('−', '-') : '';
      const danoM = String(a.dano || a.acerto || '').match(/\d+d\d+(\+\d+)?/);
      const dano = danoM ? danoM[0] : '';
      const expr = [atq, dano].filter(Boolean).join(' · ');
      return `<button class="acao-rolavel" ${tipoAttr}="${i}" data-expr-atq="${esc(atq)}" data-expr-dano="${esc(dano)}" ${!atq && !dano ? 'disabled title="sem expressão de dado"' : ''}>
        <span class="ar-txt"><b>${esc(a.nome)}</b>
          ${a.recarga ? ` <span class="badge badge-acento">recarga ${esc(a.recarga)}</span>` : ''}
          ${a.salvaguarda ? ` <span class="badge">salva: ${esc(a.salvaguarda)}</span>` : ''}
          ${a.custo ? ` <span class="badge">custo ${esc(a.custo)}</span>` : ''}
          ${a.alcance ? ` <span class="badge">${esc(a.alcance)}</span>` : ''}
          ${a.resumo ? `<p>${esc(a.resumo)}</p>` : ''}
        </span>
        <span class="ar-expr">${esc(expr || '—')}</span>
      </button>`;
    };
    let cardAtivo = '';
    if (atual && atual.tipo === 'monstro') {
      const m = acharMonstro(c, atual.refId);
      const frase = m && m.lore && m.lore.fraseMestre ? `<p class="frase-mestre">${esc(m.lore.fraseMestre)}</p>` : '';
      cardAtivo = `
        <div class="card card-pv">
          <div class="card-titulo"><h3>◆ Turno: ${esc(atual.nome)}</h3>
            <span class="linha" style="gap:var(--sp-1)">${m ? `<span class="badge">ND ${esc(String(m.cr))}</span><span class="badge">${esc((m.tamanho || '') + ' ' + (m.tipo || ''))}</span>` : ''}</span></div>
          <div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2);flex-wrap:wrap">
            <span class="badge badge-selo">Turno atual · mestre controla</span>
            ${seletorConsulta}
          </div>
          ${blocoPvCond(atual, m)}
          <div class="rotulo-bloco" style="margin-top:var(--sp-3)">Ações — clique abre no montador de dados</div>
          ${m ? ((m.acoes || []).map((a, i) => acaoRolavel(a, i, 'data-acao')).join('') || '<p class="ajuda-inline">Este monstro não tem ações listadas.</p>') : '<p class="ajuda-inline">Stat block não encontrado no bestiário.</p>'}
          ${m && (m.acoesLendarias || []).length ? `<div class="rotulo-bloco" style="margin-top:var(--sp-2)">Ações lendárias</div>
            ${m.acoesLendarias.map((a, i) => acaoRolavel(a, i, 'data-lendaria')).join('')}` : ''}
          ${frase}
        </div>`;
    } else if (atual) {
      // Turno de PJ — MODO REGISTRO: o mestre não rola pelo jogador; registra ação+resultado no log.
      cardAtivo = `
        <div class="card card-pv">
          <div class="card-titulo"><h3>◆ Turno: ${esc(atual.nome)}</h3><span class="badge badge-acento">PJ</span></div>
          <div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2);flex-wrap:wrap">
            <span class="badge badge-selo">Modo registro — o jogador rola os próprios dados</span>
            ${seletorConsulta}
          </div>
          ${blocoPvCond(atual, null)}
          <div class="rotulo-bloco" style="margin-top:var(--sp-3)">Registrar o turno</div>
          <div class="linha" style="gap:var(--sp-2);align-items:flex-end;flex-wrap:wrap">
            <label class="campo" style="flex:2;min-width:180px;margin:0"><span class="rotulo">Ação de ${esc(atual.nome)}</span><input type="text" id="reg-acao" placeholder="Ataque Imprudente no Devorador"></label>
            <label class="campo" style="flex:1;min-width:120px;margin:0"><span class="rotulo">Resultado</span><input type="text" id="reg-res" placeholder="24 → 15 de dano"></label>
            <button class="btn btn-sm btn-primary" id="reg-log">Registrar no log</button>
          </div>
        </div>`;
    }

    // ---- Consulta read-only (estado c — não muda o turno)
    let consultaHtml = '';
    if (consultaId) {
      const cb = e.combatentes.find((x) => x.id === consultaId);
      const m = cb.tipo === 'monstro' ? acharMonstro(c, cb.refId) : null;
      const acoesRo = m ? (m.acoes || []).map((a) => `<div class="acao-monstro"><b>${esc(a.nome)}</b>${a.recarga ? ` <span class="badge">recarga ${esc(a.recarga)}</span>` : ''}<p>${esc(a.resumo || a.dano || '')}</p></div>`).join('') : '';
      consultaHtml = `
        <div class="card card--compacto">
          <div class="card-titulo"><h3>${icon('eye')} Consulta: ${esc(cb.nome)}</h3>
            <button class="btn btn-sm btn-ghost" id="consulta-fechar" aria-label="Fechar consulta">${icon('close')}</button></div>
          <div class="linha" style="gap:var(--sp-1);flex-wrap:wrap;margin-bottom:var(--sp-1)">
            <span class="badge">${cb.tipo === 'pc' ? 'PJ' : (m ? 'ND ' + esc(String(m.cr)) : 'criatura')}</span>
            <span class="badge">CA ${cb.ca}</span><span class="badge">PV ${cb.pv}/${cb.pvMax}</span>
            ${(cb.condicoes || []).map((cd) => `<span class="badge badge-cond">${esc(cd)}</span>`).join('')}
          </div>
          <p class="ajuda-inline" style="margin:0 0 var(--sp-1)">Read-only — o turno não muda.</p>
          ${acoesRo}
        </div>`;
    }

    // ---- Coluna de apoio: Log + Mapa tático compacto (fit inteiro)
    const ultimas = (e.log || []).slice(-12).reverse();
    const logHtml = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Log de combate</h3></div>
        ${!ultimas.length ? '<p class="ajuda-inline" style="margin:0">Nada registrado ainda.</p>'
          : ultimas.map((l) => {
            let hora = '';
            try { hora = new Date(l.quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch (err) { hora = ''; }
            return `<div class="log-linha"><span class="l-rot">${esc(hora)}</span> <span class="l-res">${esc(l.texto)}</span></div>`;
          }).join('')}
      </div>`;
    const mapasOpts = ['<option value="">— sem mapa —</option>']
      .concat((c.mapas || []).filter((m) => m.tipoMapa !== 'politico').map((m) => `<option value="${esc(m.id)}" ${e.mapaId === m.id ? 'selected' : ''}>${esc(m.nome)}</option>`)).join('');
    let mapaCorpo = '<div style="height:110px;border:2px dashed var(--border);display:grid;place-items:center;color:var(--ink-faint);font-size:.82rem">(sem mapa selecionado)</div>';
    if (e.mapaId) {
      const mapa = (c.mapas || []).find((m) => m.id === e.mapaId);
      if (mapa && g.DND.mapas && typeof g.DND.mapas.renderSvg === 'function') {
        // Mapa INTEIRO da região, ajustado (fit) ao quadro da coluna de apoio.
        const csFit = Math.max(2, Math.floor(340 / Math.max(mapa.grid.largura, mapa.grid.altura)));
        try { mapaCorpo = `<div style="border:1px solid var(--border);overflow:hidden;line-height:0;display:flex;justify-content:center">${g.DND.mapas.renderSvg(mapa, { celula: csFit, mini: true })}</div>`; } catch (err) { mapaCorpo = '<p class="ajuda-inline">Falha ao desenhar o mapa.</p>'; }
      } else if (!mapa) mapaCorpo = '<p class="ajuda-inline">O mapa deste combate foi apagado — escolha outro.</p>';
    }
    const mapaHtml = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Mapa tático</h3>
          <span class="linha" style="gap:var(--sp-1)">
            ${e.mapaId ? `<button class="btn btn-sm" id="ses-mapa-abrir">Abrir</button>` : ''}
            <select id="ses-mapa" aria-label="Trocar mapa" style="width:auto;min-height:32px">${mapasOpts}</select>
          </span></div>
        ${mapaCorpo}
      </div>`;

    el.innerHTML = `
      <div class="hero">
        <div class="hero-tit"><div class="hero-eyebrow">Encontro em andamento · Rodada ${e.round || 1}</div><h1>${esc(e.nome)}</h1></div>
        <div class="hero-acoes">
          ${badgeDif}
          <button class="btn btn-sm" id="ses-add">＋ Adicionar monstro</button>
          <button class="btn btn-sm btn-ghost" id="ses-iniciativa" title="Rolar de novo a iniciativa de todos (atalho I)">${icon('d20', { label: 'Rolar iniciativa' })}</button>
          <button class="btn btn-sm" id="ses-pausar">⏸ Pausar</button>
          <button class="btn btn-sm" id="ses-encerrar">🏳 Encerrar</button>
          <button class="btn btn-primary" id="ses-proximo">Próximo turno →</button>
        </div>
      </div>
      ${abasCombates(c, e)}
      <div style="position:relative">
        <div class="turno-strip">${trilha}</div>
        ${popupHtml}
      </div>
      ${concHtml}
      ${areaHtml}
      <div class="sessao-v2">
        <div class="coluna">${cardAtivo}${consultaHtml}</div>
        <div class="coluna">${logHtml}${mapaHtml}</div>
      </div>
      <p class="ajuda-inline">Espaço = próximo turno · I = rolar iniciativa · clique num card da trilha pula o turno; no NOME, abre as ações (morto/consultar/remover). ☠ marcados são pulados; 0 PV (💤) ainda tem turno.</p>`;

    // ---- Handlers
    el.querySelector('#ses-proximo').onclick = () => proximoTurno(App);
    el.querySelector('#ses-iniciativa').onclick = () => rolarIniciativa(App);
    el.querySelector('#ses-mapa').onchange = (ev) => {
      App.commit('Trocar mapa do encontro', (cc) => {
        const en = cc.encontros.find((x) => x.id === e.id);
        if (en) en.mapaId = ev.target.value || null;
      });
    };
    el.querySelector('#ses-pausar').onclick = () => {
      App.commit('Pausar encontro', (cc) => {
        const en = cc.encontros.find((x) => x.id === e.id);
        if (en) { en.ativo = false; logar(en, 'Encontro pausado.'); }
      });
      App.toast('⏸ Encontro pausado — retome quando quiser na lista.', 'ok');
    };
    el.querySelector('#ses-encerrar').onclick = () => encerrarEncontro(App, e);

    el.querySelectorAll('[data-ini]').forEach((inp) => {
      inp.onchange = () => {
        const v = parseInt(inp.value, 10);
        const cbId = inp.dataset.ini;
        App.commit('Iniciativa de ' + nomeDoCombatente(App, e.id, cbId), (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          const cb = en && en.combatentes.find((x) => x.id === cbId);
          if (!cb) return;
          cb.iniciativa = isNaN(v) ? null : v;
          const ativoId = en.combatentes[en.turnoIdx || 0] ? en.combatentes[en.turnoIdx || 0].id : null;
          ordenarCombatentes(en, ativoId);
        });
      };
    });
    el.querySelectorAll('[data-pv]').forEach((inp) => {
      inp.onchange = () => {
        const v = Math.max(0, parseInt(inp.value, 10) || 0);
        const cbId = inp.dataset.pv;
        App.commit('Ajustar PV de ' + nomeDoCombatente(App, e.id, cbId), (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          const cb = en && en.combatentes.find((x) => x.id === cbId);
          if (!cb) return;
          cb.pv = Math.min(cb.pvMax, v);
          logar(en, 'PV de ' + cb.nome + ' ajustado para ' + cb.pv + '.');
        });
      };
    });
    el.querySelectorAll('[data-pvtemp]').forEach((inp) => {
      inp.onchange = () => {
        const v = Math.max(0, parseInt(inp.value, 10) || 0);
        const cbId = inp.dataset.pvtemp;
        App.commit('PV temporário de ' + nomeDoCombatente(App, e.id, cbId), (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          const cb = en && en.combatentes.find((x) => x.id === cbId);
          if (cb) cb.pvTemp = v;
        });
      };
    });
    el.querySelectorAll('[data-dano]').forEach((b) => {
      b.onclick = () => {
        const qtd = Math.max(1, parseInt(el.querySelector(`[data-qtd="${b.dataset.dano}"]`).value, 10) || 1);
        aplicarDano(App, e.id, b.dataset.dano, qtd);
      };
    });
    el.querySelectorAll('[data-cura]').forEach((b) => {
      b.onclick = () => {
        const qtd = Math.max(1, parseInt(el.querySelector(`[data-qtd="${b.dataset.cura}"]`).value, 10) || 1);
        aplicarCura(App, e.id, b.dataset.cura, qtd);
      };
    });
    el.querySelectorAll('[data-cond]').forEach((b) => {
      b.onclick = (ev) => {
        const cond = b.dataset.cond, cbId = b.dataset.alvo;
        if (ev.shiftKey) { // Shift+clique: define duração em rodadas (modal, no padrão do app)
          const atualDur = (() => {
            const en = (App.state.campanha.encontros || []).find((x) => x.id === e.id);
            const cb = en && en.combatentes.find((x) => x.id === cbId);
            return (cb && cb.condDur && cb.condDur[cond]) || 0;
          })();
          App.modal(`<div class="modal-titulo"><h2>Duração de ${esc(cond)}</h2></div>
            <label class="campo"><span class="rotulo">Rodadas (0 = sem duração)</span><input type="number" id="cd-dur" min="0" max="99" value="${atualDur}" style="width:100px"></label>
            <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)"><button class="btn" onclick="App.fecharModal()">Cancelar</button><button class="btn btn-primary" id="cd-ok">Aplicar</button></div>`, (m) => {
            const inp = m.querySelector('#cd-dur'); inp.focus(); inp.select();
            m.querySelector('#cd-ok').onclick = () => {
              const nr = Math.max(0, parseInt(inp.value, 10) || 0);
              App.fecharModal();
              App.commit('Duração de ' + cond, (cc) => {
                const en = cc.encontros.find((x) => x.id === e.id);
                const cb = en && en.combatentes.find((x) => x.id === cbId);
                if (!cb) return;
                cb.condDur = cb.condDur || {};
                cb.condicoes = cb.condicoes || [];
                if (nr > 0) { cb.condDur[cond] = nr; if (cb.condicoes.indexOf(cond) < 0) cb.condicoes.push(cond); }
                else delete cb.condDur[cond];
              });
            };
          });
          return;
        }
        App.commit('Condição ' + cond + ' em ' + nomeDoCombatente(App, e.id, cbId), (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          const cb = en && en.combatentes.find((x) => x.id === cbId);
          if (!cb) return;
          cb.condicoes = cb.condicoes || [];
          const i = cb.condicoes.indexOf(cond);
          if (i >= 0) { cb.condicoes.splice(i, 1); if (cb.condDur) delete cb.condDur[cond]; logar(en, cb.nome + ' não está mais ' + cond + '.'); }
          else { cb.condicoes.push(cond); logar(en, cb.nome + ' está ' + cond + '.'); }
        });
      };
    });
    // Dano em área nos combatentes marcados (checkbox [data-sel]) — um único commit.
    const areaAplicar = (metade) => {
      const ids = Array.from(el.querySelectorAll('[data-sel]:checked')).map((x) => x.dataset.sel);
      if (!ids.length) { App.toast('Marque ao menos um combatente.', ''); return; }
      const base = Math.max(1, parseInt(el.querySelector('#ses-area-val').value, 10) || 1);
      const qtd = metade ? Math.floor(base / 2) : base;
      aplicarDanoArea(App, e.id, ids, qtd);
    };
    const af = el.querySelector('#ses-area-full'); if (af) af.onclick = () => areaAplicar(false);
    const ah = el.querySelector('#ses-area-half'); if (ah) ah.onclick = () => areaAplicar(true);
    el.querySelectorAll('[data-conc]').forEach((b) => {
      b.onclick = () => {
        const cbId = b.dataset.conc;
        App.commit('Concentração de ' + nomeDoCombatente(App, e.id, cbId), (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          const cb = en && en.combatentes.find((x) => x.id === cbId);
          if (!cb) return;
          cb.concentracao = !cb.concentracao;
          logar(en, cb.nome + (cb.concentracao ? ' começou a se concentrar ✦.' : ' perdeu/encerrou a concentração.'));
        });
      };
    });
    el.querySelectorAll('[data-conc-teste]').forEach((b) => {
      b.onclick = () => {
        const cbId = b.dataset.concTeste;
        const cd = concPendentes[cbId];
        const en0 = (App.state.campanha.encontros || []).find((x) => x.id === e.id);
        const cb0 = en0 && en0.combatentes.find((x) => x.id === cbId);
        if (!cb0 || cd == null) { delete concPendentes[cbId]; App.renderConteudo(); return; }
        const bonus = cb0.conBonus || 0;
        const r = g.DND.dice.roll('1d20' + (bonus >= 0 ? '+' + bonus : String(bonus)));
        const total = r.total;
        const manteve = g.DND.sessao.passouConcentracao(total, cd);
        delete concPendentes[cbId];
        if (manteve) {
          App.toast('✦ ' + esc(cb0.nome) + ' MANTEVE a concentração (' + total + ' vs CD ' + cd + ').', 'ok');
          App.commit('Concentração mantida', (cc) => { const en = cc.encontros.find((x) => x.id === e.id); if (en) logar(en, cb0.nome + ' manteve a concentração (' + total + ' vs CD ' + cd + ').'); });
        } else {
          App.toast('✦ ' + esc(cb0.nome) + ' PERDEU a concentração (' + total + ' vs CD ' + cd + ').', 'erro');
          App.commit('Concentração quebrada', (cc) => {
            const en = cc.encontros.find((x) => x.id === e.id);
            const cb = en && en.combatentes.find((x) => x.id === cbId);
            if (cb) { cb.concentracao = false; logar(en, cb.nome + ' perdeu a concentração (' + total + ' vs CD ' + cd + ').'); }
          });
        }
      };
    });
    el.querySelectorAll('[data-remover]').forEach((b) => {
      b.onclick = () => {
        const cbId = b.dataset.remover;
        const nome = nomeDoCombatente(App, e.id, cbId);
        popupCb = null;
        App.confirmar('💀 Remover combatente', 'Remover "' + nome + '" do combate (morto/fora de cena)?', () => {
          App.commit('Remover ' + nome + ' do combate', (cc) => {
            const en = cc.encontros.find((x) => x.id === e.id);
            if (!en) return;
            const idx = en.combatentes.findIndex((x) => x.id === cbId);
            if (idx < 0) return;
            en.combatentes.splice(idx, 1);
            if (idx < (en.turnoIdx || 0)) en.turnoIdx--;
            if ((en.turnoIdx || 0) >= en.combatentes.length) en.turnoIdx = 0;
            logar(en, nome + ' foi removido do combate.');
          });
        }, 'Remover');
      };
    });
    el.querySelectorAll('[data-notas]').forEach((t) => {
      t.onchange = () => {
        const cbId = t.dataset.notas;
        App.commit('Notas de ' + nomeDoCombatente(App, e.id, cbId), (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          const cb = en && en.combatentes.find((x) => x.id === cbId);
          if (cb) cb.notas = t.value;
        });
      };
    });

    // ---- Binds v2: abas, trilha (pular/popup), consultar, registro PJ, ações roláveis ----
    bindAbasCombates(el, App);
    el.querySelector('#ses-add').onclick = () => abrirModalCombate(App, e.id);
    const mapaAbrir = el.querySelector('#ses-mapa-abrir');
    if (mapaAbrir) mapaAbrir.onclick = () => App.navegar('mapas', { abrir: e.mapaId });

    // Trilha: clique no card pula o turno; no NOME abre o popup de entidade; ☑ não propaga.
    el.querySelectorAll('.turno-card[data-pular]').forEach((card) => {
      card.onclick = (ev) => {
        if (ev.target.closest('[data-popup]') || ev.target.closest('.tc-sel')) return;
        const real = parseInt(card.dataset.pular, 10);
        if (real === turnoIdx) return;
        popupCb = null;
        App.commit('Pular turno', (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          if (!en) return;
          en.turnoIdx = Math.min(real, en.combatentes.length - 1);
          logar(en, 'Turno pulado para ' + (en.combatentes[en.turnoIdx] ? en.combatentes[en.turnoIdx].nome : '?') + '.');
        });
      };
    });
    el.querySelectorAll('[data-popup]').forEach((b) => {
      b.onclick = () => {
        const card = b.closest('.turno-card');
        const strip = card && card.parentElement;
        const left = card ? Math.max(0, card.offsetLeft - (strip ? strip.scrollLeft : 0)) : 0;
        popupCb = popupCb && popupCb.id === b.dataset.popup ? null : { id: b.dataset.popup, left };
        App.renderConteudo();
      };
    });
    const popFechar = el.querySelector('[data-popup-fechar]');
    if (popFechar) popFechar.onclick = () => { popupCb = null; App.renderConteudo(); };
    el.querySelectorAll('[data-morto]').forEach((b) => {
      b.onclick = () => {
        const cbId = b.dataset.morto;
        popupCb = null;
        App.commit('Marcar morto/vivo', (cc) => {
          const en = cc.encontros.find((x) => x.id === e.id);
          const cb = en && en.combatentes.find((x) => x.id === cbId);
          if (!cb) return;
          cb.morto = !cb.morto;
          logar(en, cb.nome + (cb.morto ? ' foi marcado como morto ☠ (o turno dele é pulado).' : ' voltou ao combate.'));
        });
      };
    });
    el.querySelectorAll('[data-consultar]').forEach((b) => {
      b.onclick = () => { consultaId = b.dataset.consultar; popupCb = null; App.renderConteudo(); };
    });
    const selConsulta = el.querySelector('#ses-consultar');
    if (selConsulta) selConsulta.onchange = () => { consultaId = selConsulta.value || null; App.renderConteudo(); };
    const consFechar = el.querySelector('#consulta-fechar');
    if (consFechar) consFechar.onclick = () => { consultaId = null; App.renderConteudo(); };

    // Turno de PJ — registro no log (o mestre não rola pelo jogador).
    const regBtn = el.querySelector('#reg-log');
    if (regBtn) regBtn.onclick = () => {
      const acao = (el.querySelector('#reg-acao').value || '').trim();
      const res = (el.querySelector('#reg-res').value || '').trim();
      if (!acao && !res) { App.toast('Descreva a ação e/ou o resultado.', ''); return; }
      App.commit('Registrar turno de ' + atual.nome, (cc) => {
        const en = cc.encontros.find((x) => x.id === e.id);
        if (en) logar(en, atual.nome + ': ' + [acao, res].filter(Boolean).join(' — '));
      });
    };

    // Ações roláveis: a LINHA abre o montador pré-preenchido com o ataque; o trecho de
    // dano (à direita, mono) abre com o dano. Fallback: App.rolarDado direto.
    const abrirExpr = (expr, rotulo) => {
      const qr = g.DND.quickroll;
      if (!(qr && qr.abrirComExpressao && qr.abrirComExpressao(expr))) App.rolarDado(expr, { rotulo });
    };
    el.querySelectorAll('.acao-rolavel').forEach((b) => {
      b.onclick = (ev) => {
        const atq = b.dataset.exprAtq || '';
        const dano = b.dataset.exprDano || '';
        const clicouDano = !!ev.target.closest('.ar-expr');
        const expr = (clicouDano && dano) ? dano : (atq || dano);
        if (!expr) return;
        const nomeAcao = (b.querySelector('b') || {}).textContent || 'ação';
        abrirExpr(expr, (atual ? atual.nome + ' — ' : '') + nomeAcao);
      };
    });
  }

  function encerrarEncontro(App, e) {
    const { esc } = g.DND.ui;
    App.confirmar('🏁 Encerrar encontro', 'Encerrar "' + e.nome + '"? Ele sai do modo ativo, mas continua salvo na lista.', () => {
      const c = App.state.campanha;
      const xpTotal = xpDoEncontro(c, e);
      const pcsCombate = e.combatentes.filter((cb) => cb.tipo === 'pc').length;
      const nPcs = pcsCombate || (c.personagens || []).length || 1;
      const porPc = Math.floor(xpTotal / nPcs);
      const monstros = e.combatentes.filter((cb) => cb.tipo === 'monstro');
      const derrotados = monstros.filter((cb) => cb.pv <= 0).length;
      const rounds = e.round || 1;
      App.commit('Encerrar encontro', (cc) => {
        const en = cc.encontros.find((x) => x.id === e.id);
        if (en) { en.ativo = false; logar(en, 'Encontro encerrado no round ' + rounds + '.'); }
      });
      const resumo = 'Encontro "' + e.nome + '" encerrado: ' + rounds + ' round' + (rounds > 1 ? 's' : '')
        + ', ' + derrotados + '/' + monstros.length + ' monstros derrotados. XP total: ' + xpTotal
        + ' (' + porPc + ' por PC, ' + nPcs + ' PCs).';
      App.modal(`
        <div class="modal-titulo"><h2>🏁 Encontro encerrado</h2></div>
        <p><b>${esc(e.nome)}</b> — ${rounds} round${rounds > 1 ? 's' : ''}, ${derrotados}/${monstros.length} monstros derrotados.</p>
        <p>Somar XP? <b>${xpTotal.toLocaleString('pt-BR')} XP</b> ÷ ${nPcs} PC${nPcs > 1 ? 's' : ''} = <b>${porPc.toLocaleString('pt-BR')} XP por PC</b>.</p>
        <div class="linha" style="justify-content:flex-end;gap:var(--sp-2);flex-wrap:wrap">
          <button class="btn" id="enc-so-diario">${icon('diary')} Só registrar no diário</button>
          <button class="btn btn-primary" id="enc-xp">${icon('sparkle')} Somar XP e registrar</button>
        </div>`, (mEl) => {
        const registrar = (somarXp) => {
          App.fecharModal();
          App.commit(somarXp ? 'Somar XP do encontro' : 'Registrar encontro no diário', (cc) => {
            if (somarXp) {
              for (const pc of cc.personagens || []) pc.xp = (pc.xp || 0) + porPc;
            }
            cc.diario.push({
              id: g.DND.state.uid('dia'),
              quando: new Date().toISOString(),
              sessao: (cc.meta && cc.meta.sessaoAtual) || 0,
              titulo: '⚔️ ' + e.nome,
              texto: resumo + (somarXp ? ' XP somado aos personagens.' : ''),
              mestreOnly: true,
            });
          });
          App.toast(somarXp
            ? icon('sparkle') + ' ' + porPc.toLocaleString('pt-BR') + ' XP por PC somado e resumo anotado no diário.'
            : icon('diary') + ' Resumo do combate anotado no diário.', 'ok');
        };
        mEl.querySelector('#enc-xp').onclick = () => registrar(true);
        mEl.querySelector('#enc-so-diario').onclick = () => registrar(false);
      });
    }, 'Encerrar');
  }

  // ------------------------------------------------------------ registro
  g.DND.telas.sessao = {
    titulo: 'Sessão',
    render(el, App) {
      const { estadoVazio } = g.DND.ui;
      if (App.state.papel === 'jogador') {
        el.innerHTML = estadoVazio(icon('lock'), 'Visão do mestre', 'O Modo Sessão é a mesa de operações do mestre — iniciativa, PV dos monstros e segredos do encontro. Alterne para o papel de Mestre para acessar.');
        return;
      }
      const c = App.state.campanha;
      const e = encontroAtivo(c);
      const params = App.state.params || {};
      if (params.acao === 'iniciativa') {
        delete App.state.params.acao; // evita rolar de novo a cada re-render
        if (e && e.combatentes.length) {
          rolarIniciativa(App); // o commit re-renderiza a tela
          return;
        }
      }
      if (!e) renderVazio(el, App, c);
      else renderCombate(el, App, c, e);
      const banner = bannerEventos(c);
      if (banner) el.insertAdjacentHTML('afterbegin', banner);
    },
  };

  // Banner de eventos do calendário próximos da data atual (roadmap #7).
  function bannerEventos(c) {
    const esc = g.DND.ui.esc;
    const cal = c && c.meta && c.meta.calendario;
    if (!cal || !Array.isArray(cal.eventos) || !cal.eventos.length) return '';
    const atual = ((parseInt(cal.mes, 10) || 1) - 1) * 30 + (parseInt(cal.dia, 10) || 1);
    const prox = cal.eventos.map((ev) => {
      let d = ((ev.mes - 1) * 30 + ev.dia) - atual;
      if (d < 0) d += 360;
      return { ev, d };
    }).filter((x) => x.d <= 7).sort((a, b) => a.d - b.d);
    if (!prox.length) return '';
    return `<div class="card nao-imprimir" style="border-left:4px solid var(--accent);margin-bottom:var(--sp-3)">
      <b>${icon('calendar')} Eventos próximos</b> ${prox.map((p) => `<span class="badge badge-acento">${esc(p.ev.titulo)} — ${p.d === 0 ? 'hoje' : 'em ' + p.d + ' dia(s)'}</span>`).join(' ')}
    </div>`;
  }
})(typeof window !== 'undefined' ? window : globalThis);
