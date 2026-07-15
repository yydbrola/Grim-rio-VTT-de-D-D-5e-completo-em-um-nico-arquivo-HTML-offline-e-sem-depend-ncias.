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
      en.turnoIdx = ((en.turnoIdx || 0) + 1) % en.combatentes.length;
      if (en.turnoIdx === 0) {
        en.round = (en.round || 1) + 1;
        novoRound = true;
        logar(en, 'Round ' + en.round + ' começou.');
      }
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

  // -------------------------------------------------- vista: lista + builder
  function renderLista(el, App, c) {
    const { esc, tip, campo, estadoVazio } = g.DND.ui;
    const encontros = c.encontros || [];
    const listaHtml = !encontros.length
      ? estadoVazio(icon('sword'), 'Nenhum encontro salvo', 'Monte o primeiro no Encounter Builder ao lado.')
      : encontros.map((e) => `
        <div class="linha" style="justify-content:space-between;align-items:center;gap:var(--sp-2);padding:6px 0;border-bottom:1px solid var(--borda,#0002)">
          <span style="flex:1"><b>${esc(e.nome)}</b> <span class="badge">${e.combatentes.length} combatentes</span> <span class="badge">round ${e.round || 0}</span></span>
          <button class="btn btn-sm btn-primary" data-retomar="${esc(e.id)}">▶ Retomar</button>
          <button class="btn btn-sm btn-ghost btn-danger" data-apagar="${esc(e.id)}">${icon('trash',{label:'Apagar'})}</button>
        </div>`).join('');

    const mapasOpts = ['<option value="">— sem mapa —</option>']
      .concat((c.mapas || []).map((m) => `<option value="${esc(m.id)}" ${mapaNovo === m.id ? 'selected' : ''}>${esc(m.nome)}</option>`)).join('');

    el.innerHTML = `
      <h1 style="margin-bottom:var(--sp-3)">${icon('sword')} Sessão</h1>
      <div class="grid-2">
        <div class="card">
          <div class="card-titulo"><span>${icon('scholar')} Encontros salvos</span></div>
          ${listaHtml}
        </div>
        <div class="card">
          <div class="card-titulo"><span>${icon('plus')} Novo encontro — Encounter Builder ${tip('XP ajustado = XP total × multiplicador pelo número de monstros. A dificuldade compara esse valor com a soma dos limiares de cada PC da campanha.')}</span></div>
          ${campo('Nome do encontro', `<input type="text" id="eb-nome" value="${esc(nomeNovo)}" placeholder="Emboscada na ponte">`)}
          ${campo('Mapa (opcional)', `<select id="eb-mapa">${mapasOpts}</select>`)}
          ${campo('Buscar monstro', `<input type="search" id="eb-busca" value="${esc(buscaMonstro)}" placeholder="goblin, dragão...">`)}
          <div id="eb-lista" style="max-height:260px;overflow:auto;margin-bottom:var(--sp-2)"></div>
          <div id="eb-resumo"></div>
          <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-2)">
            <button class="btn btn-primary" id="eb-iniciar">▶ Iniciar encontro</button>
          </div>
        </div>
      </div>`;

    el.querySelectorAll('[data-retomar]').forEach((b) => {
      b.onclick = () => {
        App.commit('Retomar encontro', (cc) => {
          for (const en of cc.encontros) en.ativo = en.id === b.dataset.retomar;
          const en = cc.encontros.find((x) => x.id === b.dataset.retomar);
          if (en) {
            if (!en.round) en.round = 1;
            logar(en, 'Encontro retomado.');
          }
        });
        App.toast(icon('sword') + ' Encontro retomado.', 'ok');
      };
    });
    el.querySelectorAll('[data-apagar]').forEach((b) => {
      b.onclick = () => {
        const e = encontros.find((x) => x.id === b.dataset.apagar);
        App.confirmar('Apagar encontro', 'Apagar "' + (e ? e.nome : '?') + '" para sempre?', () => {
          App.commit('Apagar encontro', (cc) => {
            cc.encontros = cc.encontros.filter((x) => x.id !== b.dataset.apagar);
          });
        }, 'Apagar');
      };
    });

    el.querySelector('#eb-nome').oninput = (ev) => { nomeNovo = ev.target.value; };
    el.querySelector('#eb-mapa').onchange = (ev) => { mapaNovo = ev.target.value; };
    el.querySelector('#eb-busca').oninput = (ev) => { buscaMonstro = ev.target.value; pintarBuilder(el, App, c); };

    const lista = el.querySelector('#eb-lista');
    lista.onclick = (ev) => {
      const mais = ev.target.closest('[data-mais]');
      const menos = ev.target.closest('[data-menos]');
      const id = mais ? mais.dataset.mais : (menos ? menos.dataset.menos : null);
      if (!id) return;
      selQtd[id] = Math.max(0, (selQtd[id] || 0) + (mais ? 1 : -1));
      if (!selQtd[id]) delete selQtd[id];
      pintarBuilder(el, App, c);
    };
    pintarBuilder(el, App, c);

    el.querySelector('#eb-iniciar').onclick = () => iniciarEncontro(App, c);
  }

  function pintarBuilder(el, App, c) {
    const { esc } = g.DND.ui;
    const lista = el.querySelector('#eb-lista');
    const resumo = el.querySelector('#eb-resumo');
    if (!lista || !resumo) return;
    const q = buscaMonstro.trim().toLowerCase();
    const monstros = bestiario(c).filter((m) => !q
      || (m.nome || '').toLowerCase().includes(q)
      || (m.nomeOriginal || '').toLowerCase().includes(q));
    lista.innerHTML = !monstros.length
      ? '<p class="ajuda-inline">Nenhum monstro encontrado para essa busca.</p>'
      : monstros.map((m) => {
        const qtd = selQtd[m.id] || 0;
        return `
        <div class="linha" style="justify-content:space-between;align-items:center;gap:var(--sp-2);padding:3px 0">
          <span style="flex:1">${esc(m.nome)} <span class="badge">CR ${esc(m.cr)}</span> <span class="badge">${m.xp} XP</span></span>
          <button class="btn btn-sm" data-menos="${esc(m.id)}" aria-label="menos ${esc(m.nome)}">−</button>
          <b style="min-width:1.4em;text-align:center;${qtd ? '' : 'opacity:.35'}">${qtd}</b>
          <button class="btn btn-sm" data-mais="${esc(m.id)}" aria-label="mais ${esc(m.nome)}">+</button>
        </div>`;
      }).join('');

    let n = 0, xpTotal = 0;
    for (const id of Object.keys(selQtd)) {
      const m = acharMonstro(c, id);
      if (!m) continue;
      n += selQtd[id];
      xpTotal += m.xp * selQtd[id];
    }
    const mult = g.DND.calc.multiplicadorEncontro(n);
    const xpAjust = Math.round(xpTotal * mult);
    const grupo = limiaresGrupo(c);
    const dif = classificarDificuldade(xpAjust, grupo.pcs ? grupo.limiares : null);
    const cor = COR_DIFICULDADE[dif] || '#666';
    resumo.innerHTML = !n ? '<p class="ajuda-inline">Escolha ao menos um monstro.</p>' : `
      <div class="linha" style="flex-wrap:wrap;gap:var(--sp-2);align-items:center">
        <span class="badge">${n} monstro${n > 1 ? 's' : ''}</span>
        <span class="badge">XP total: ${xpTotal.toLocaleString('pt-BR')}</span>
        <span class="badge">XP ajustado: ${xpAjust.toLocaleString('pt-BR')} (×${mult})</span>
        ${grupo.pcs
          ? `<span class="badge" style="background:${cor};color:#fff">${esc(dif)}</span>`
          : '<span class="badge" style="background:#a83232;color:#fff">⚠ sem PCs na campanha</span>'}
      </div>
      ${grupo.pcs ? `<p class="ajuda-inline">Limiares do grupo (${grupo.pcs} PC${grupo.pcs > 1 ? 's' : ''}): fácil ${grupo.limiares[0]} · médio ${grupo.limiares[1]} · difícil ${grupo.limiares[2]} · mortal ${grupo.limiares[3]}</p>`
        : '<p class="ajuda-inline">Crie personagens para calcular a dificuldade do encontro.</p>'}`;
  }

  function iniciarEncontro(App, c) {
    const escolhidos = Object.keys(selQtd).filter((id) => selQtd[id] > 0);
    if (!escolhidos.length) { App.toast('Escolha ao menos um monstro para o encontro.', 'erro'); return; }
    if (!(c.personagens || []).length) App.toast('⚠ Não há PCs na campanha — o encontro começa só com monstros.', '');
    const nome = nomeNovo.trim() || 'Encontro';
    const mapaId = mapaNovo || null;
    const qtds = Object.assign({}, selQtd);
    App.commit('Iniciar encontro', (cc) => {
      for (const outro of cc.encontros) outro.ativo = false;
      const en = g.DND.state.novoEncontro();
      en.nome = nome;
      en.mapaId = mapaId;
      en.round = 1;
      en.turnoIdx = 0;
      en.ativo = true;
      for (const pc of cc.personagens || []) {
        let d = null;
        try { d = g.DND.calc.derivar(pc); } catch (err) { d = null; }
        const pvMax = d ? d.pvMax : 10;
        en.combatentes.push({
          id: g.DND.state.uid('cmb'),
          nome: (pc.identidade && pc.identidade.nome) || 'Aventureiro',
          tipo: 'pc', refId: pc.id, iniciativa: null,
          pv: pc.pv && pc.pv.atual != null ? Math.min(pvMax, pc.pv.atual) : pvMax,
          pvMax, pvTemp: (pc.pv && pc.pv.temp) || 0,
          ca: d ? d.ca : 10, condicoes: [], concentracao: false, notas: '',
          conBonus: (d && d.mods) ? d.mods.con : 0, // bônus do teste de concentração (CON)
        });
      }
      for (const id of Object.keys(qtds)) {
        const m = acharMonstro(cc, id);
        if (!m) continue;
        for (let i = 1; i <= qtds[id]; i++) {
          en.combatentes.push({
            id: g.DND.state.uid('cmb'),
            nome: qtds[id] > 1 ? m.nome + ' ' + i : m.nome,
            tipo: 'monstro', refId: id, iniciativa: null,
            pv: m.pv, pvMax: m.pv, pvTemp: 0, ca: m.ca,
            condicoes: [], concentracao: false, notas: '',
            conBonus: (m.atributos && g.DND.calc.mod) ? g.DND.calc.mod(m.atributos.con) : 0,
          });
        }
      }
      logar(en, 'Encontro "' + en.nome + '" iniciado com ' + en.combatentes.length + ' combatentes.');
      cc.encontros.push(en);
    });
    selQtd = {}; nomeNovo = ''; mapaNovo = ''; buscaMonstro = '';
    App.toast(icon('sword') + ' Encontro iniciado! Role a iniciativa (atalho I).', 'ok');
  }

  // ------------------------------------------------------- vista: combate
  function renderCombate(el, App, c, e) {
    const { esc, estadoVazio } = g.DND.ui;

    // ---- Mapa
    const mapasOpts = ['<option value="">— sem mapa —</option>']
      .concat((c.mapas || []).map((m) => `<option value="${esc(m.id)}" ${e.mapaId === m.id ? 'selected' : ''}>${esc(m.nome)}</option>`)).join('');
    let mapaCorpo;
    if (e.mapaId) {
      const mapa = (c.mapas || []).find((m) => m.id === e.mapaId);
      if (!mapa) {
        mapaCorpo = estadoVazio(icon('compass'), 'Mapa não encontrado', 'O mapa deste encontro foi apagado. Escolha outro acima.');
      } else if (g.DND.mapas && typeof g.DND.mapas.renderSvg === 'function') {
        try {
          mapaCorpo = '<div class="mapa-wrap">' + g.DND.mapas.renderSvg(mapa) + '</div>';
        } catch (err) {
          mapaCorpo = estadoVazio(icon('compass'), 'Falha ao desenhar o mapa', 'O módulo de mapas não conseguiu renderizar "' + mapa.nome + '".');
        }
      } else {
        mapaCorpo = estadoVazio(icon('compass'), 'Módulo de mapas indisponível', 'O mapa "' + mapa.nome + '" está vinculado, mas o renderizador ainda não foi carregado.');
      }
    } else {
      mapaCorpo = estadoVazio(icon('compass'), 'Sem mapa', 'Este encontro não tem mapa vinculado. Escolha um acima, se quiser.');
    }
    const mapaHtml = `
      <div class="card">
        <div class="card-titulo"><span>${icon('compass')} Mapa</span><span><select id="ses-mapa" aria-label="Trocar mapa">${mapasOpts}</select></span></div>
        ${mapaCorpo}
      </div>`;

    // ---- Iniciativa
    const itensHtml = !e.combatentes.length
      ? '<p class="ajuda-inline">Sem combatentes neste encontro.</p>'
      : e.combatentes.map((cb, idx) => {
        const fora = cb.pv <= 0;
        const condsHtml = CONDICOES.map((cond) => {
          const ativa = (cb.condicoes || []).includes(cond);
          const dur = (cb.condDur && cb.condDur[cond]) || 0;
          return `<button type="button" class="badge badge-cond" data-cond="${esc(cond)}" data-alvo="${esc(cb.id)}" style="cursor:pointer;${ativa ? '' : 'opacity:.35'}" aria-pressed="${ativa}" title="Clique: liga/desliga · Shift+clique: define duração em rodadas">${esc(cond)}${dur ? ' (' + dur + ')' : ''}</button>`;
        }).join('') + `<button type="button" class="badge ${cb.concentracao ? 'badge-acento' : ''}" data-conc="${esc(cb.id)}" style="cursor:pointer;${cb.concentracao ? '' : 'opacity:.35'}" title="Concentração" aria-pressed="${!!cb.concentracao}">✦ concentração</button>`;
        return `
        <div class="iniciativa-item ${idx === (e.turnoIdx || 0) ? 'ativo' : ''}" ${fora ? 'style="opacity:.55;filter:grayscale(.7)"' : ''}>
          <div class="linha" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap">
            <input type="checkbox" data-sel="${esc(cb.id)}" title="Marcar para dano em área" aria-label="Marcar ${esc(cb.nome)} para dano em área">
            <input type="number" data-ini="${esc(cb.id)}" value="${cb.iniciativa == null ? '' : cb.iniciativa}" style="width:3.4em" aria-label="Iniciativa de ${esc(cb.nome)}" title="Iniciativa (editável)">
            <b style="flex:1">${esc(cb.nome)}</b>
            <span class="badge" title="Classe de Armadura">${icon('shield')} ${cb.ca}</span>
            ${fora ? '<span class="badge">💤 0 PV</span>' : ''}
            <button class="btn btn-sm btn-ghost btn-danger" data-remover="${esc(cb.id)}" title="Remover do combate (morto)" aria-label="Remover ${esc(cb.nome)} do combate">💀</button>
          </div>
          <div class="linha" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap">
            <span>PV</span>
            <input type="number" data-pv="${esc(cb.id)}" value="${cb.pv}" min="0" style="width:4.5em" aria-label="PV de ${esc(cb.nome)}">
            <span>/ ${cb.pvMax}</span>
            <span>temp</span>
            <input type="number" data-pvtemp="${esc(cb.id)}" value="${cb.pvTemp || 0}" min="0" style="width:3.4em" aria-label="PV temporário de ${esc(cb.nome)}">
            <input type="number" data-qtd="${esc(cb.id)}" value="1" min="1" style="width:3.4em" aria-label="Quantidade de dano ou cura">
            <button class="btn btn-sm" data-dano="${esc(cb.id)}">− dano</button>
            <button class="btn btn-sm" data-cura="${esc(cb.id)}">+ cura</button>
          </div>
          <div class="linha" style="flex-wrap:wrap;gap:var(--sp-1)">${condsHtml}</div>
          ${concPendentes[cb.id] != null ? `<div class="linha" style="gap:var(--sp-2);align-items:center;background:rgba(158,42,43,.1);padding:4px 6px"><span style="font-size:.85rem">✦ Concentração ameaçada</span><button class="btn btn-sm btn-danger" data-conc-teste="${esc(cb.id)}">${icon('d20')} CON CD ${concPendentes[cb.id]}</button></div>` : ''}
          <details ${cb.notas ? 'open' : ''}>
            <summary style="cursor:pointer;font-size:.85rem">${icon('note')} Notas</summary>
            <textarea data-notas="${esc(cb.id)}" rows="2" style="width:100%" placeholder="Ex.: abençoado até o fim do próximo turno">${esc(cb.notas || '')}</textarea>
          </details>
        </div>`;
      }).join('');

    const iniciativaHtml = `
      <div class="card">
        <div class="card-titulo"><span>${icon('bolt')} Iniciativa</span><button class="btn btn-sm" id="ses-iniciativa">${icon('d20')} Rolar iniciativa</button></div>
        <div class="linha" style="gap:var(--sp-2);align-items:center;flex-wrap:wrap;border:1px dashed var(--border);padding:6px;margin-bottom:var(--sp-2)">
          <span style="font-size:.85rem">Dano em área nos marcados</span>
          <input type="number" id="ses-area-val" value="1" min="1" style="width:4em" aria-label="Valor do dano em área">
          <button class="btn btn-sm btn-danger" id="ses-area-full">− cheio</button>
          <button class="btn btn-sm" id="ses-area-half">− metade (salvou)</button>
        </div>
        ${itensHtml}
        <p class="ajuda-inline">Espaço = próximo turno · I = rolar iniciativa. Combatentes com 0 PV ficam cinza, mas <b>não</b> são pulados (inconsciente ainda tem turno).</p>
      </div>`;

    // ---- Painel do turno (monstro rolável)
    const atual = e.combatentes[e.turnoIdx || 0];
    let painelHtml = '';
    if (atual && atual.tipo === 'monstro') {
      const m = acharMonstro(c, atual.refId);
      if (m) {
        const acoesHtml = (m.acoes || []).map((a, i) => {
          const danoExpr = String(a.dano || a.acerto || '').match(/\d+d\d+(\+\d+)?/);
          const btnDano = danoExpr ? `<button class="btn btn-sm" data-danoacao="${i}">💥 ${esc(danoExpr[0])}${a.tipoDano ? ' ' + esc(a.tipoDano) : ''}</button>` : '';
          if (a.tipo === 'ataque') {
            return `<div class="linha-stat" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap">
              <b>${esc(a.nome)}</b>
              <button class="btn btn-sm btn-primary" data-atq="${i}">${icon('d20')} ${esc(g.DND.calc.fmtMod(a.bonus || 0))} ataque</button>
              ${btnDano}
              <span class="subtipo">${esc(a.alcance || '')}</span>
            </div>`;
          }
          return `<div class="linha-stat" style="flex-wrap:wrap;gap:var(--sp-2)">
            <b>${esc(a.nome)}</b>
            ${a.recarga ? `<span class="badge">recarga ${esc(a.recarga)}</span>` : ''}
            ${a.salvaguarda ? `<span class="badge badge-acento">salva: ${esc(a.salvaguarda)}</span>` : ''}
            ${btnDano}
            <span style="font-size:.85rem;flex-basis:100%">${esc(a.resumo || '')}</span>
          </div>`;
        }).join('');
        const lendariasHtml = (m.acoesLendarias || []).length ? `
          <p style="margin-top:var(--sp-2)"><b>Ações lendárias</b></p>
          ${m.acoesLendarias.map((a, i) => {
            const dExpr = String(a.dano || a.acerto || '').match(/\d+d\d+(\+\d+)?/);
            const btnD = dExpr ? `<button class="btn btn-sm" data-danolendaria="${i}">💥 ${esc(dExpr[0])}${a.tipoDano ? ' ' + esc(a.tipoDano) : ''}</button>` : '';
            return `<div class="linha-stat" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap"><b>${esc(a.nome)}</b>${a.custo ? ` <span class="badge">custo ${esc(a.custo)}</span>` : ''}${btnD} <span style="font-size:.85rem;flex-basis:100%">${esc(a.resumo || '')}</span></div>`;
          }).join('')}` : '';
        painelHtml = `
          <div class="card statblock">
            <div class="card-titulo"><span>${icon('monsters')} Turno de ${esc(atual.nome)}</span><span class="badge">CR ${esc(m.cr)}</span></div>
            ${acoesHtml || '<p class="ajuda-inline">Este monstro não tem ações listadas.</p>'}
            ${lendariasHtml}
          </div>`;
      } else {
        painelHtml = `<div class="card"><div class="card-titulo"><span>${icon('monsters')} Turno de ${esc(atual.nome)}</span></div><p class="ajuda-inline">Stat block não encontrado no bestiário.</p></div>`;
      }
    } else if (atual) {
      painelHtml = `<div class="card"><div class="card-titulo"><span>${icon('target')} Turno de ${esc(atual.nome)}</span></div><p class="ajuda-inline">Turno de ${atual.tipo === 'pc' ? 'jogador — passe a palavra' : 'NPC'}. Espaço avança o turno.</p></div>`;
    }

    // ---- Log de combate (últimas 10 entradas, mais recente primeiro)
    const ultimas = (e.log || []).slice(-10).reverse();
    const logHtml = `
      <div class="card">
        <div class="card-titulo"><span>${icon('scroll')} Log de combate</span></div>
        ${!ultimas.length ? '<p class="ajuda-inline">Nada registrado ainda.</p>'
          : '<ul style="margin:0;padding-left:18px">' + ultimas.map((l) => {
            let hora = '';
            try { hora = new Date(l.quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch (err) { hora = ''; }
            return `<li style="font-size:.85rem"><span style="color:var(--ink-faint,#888)">${esc(hora)}</span> ${esc(l.texto)}</li>`;
          }).join('') + '</ul>'}
      </div>`;

    el.innerHTML = `
      <div class="linha" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:var(--sp-2);margin-bottom:var(--sp-3)">
        <h1 style="margin:0">${icon('sword')} ${esc(e.nome)}</h1>
        <div class="linha" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap">
          <span class="badge badge-acento">Round ${e.round || 1}</span>
          <button class="btn btn-primary" id="ses-proximo">Próximo turno ➡</button>
          <button class="btn" id="ses-pausar">⏸ Pausar</button>
          <button class="btn btn-danger" id="ses-encerrar">🏁 Encerrar</button>
        </div>
      </div>
      <div class="sessao-grid">
        <div class="sessao-mapa">${mapaHtml}</div>
        <div>${iniciativaHtml}</div>
        <div class="coluna" style="gap:var(--sp-3)">${painelHtml}${logHtml}</div>
      </div>`;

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

    // Ações do monstro ativo
    if (atual && atual.tipo === 'monstro') {
      const m = acharMonstro(c, atual.refId);
      el.querySelectorAll('[data-atq]').forEach((b) => {
        b.onclick = () => {
          const a = m.acoes[parseInt(b.dataset.atq, 10)];
          const bonus = a.bonus || 0;
          App.rolarDado('1d20' + (bonus >= 0 ? '+' + bonus : String(bonus)), { rotulo: atual.nome + ' — ' + a.nome });
        };
      });
      el.querySelectorAll('[data-danoacao]').forEach((b) => {
        b.onclick = () => {
          const a = m.acoes[parseInt(b.dataset.danoacao, 10)];
          const mm = String(a.dano || a.acerto || '').match(/\d+d\d+(\+\d+)?/);
          if (mm) App.rolarDado(mm[0], { rotulo: 'Dano — ' + atual.nome + ' (' + a.nome + ')' });
          else App.toast('Sem expressão de dano nesta ação.', '');
        };
      });
      el.querySelectorAll('[data-danolendaria]').forEach((b) => {
        b.onclick = () => {
          const a = (m.acoesLendarias || [])[parseInt(b.dataset.danolendaria, 10)];
          const mm = String(a.dano || a.acerto || '').match(/\d+d\d+(\+\d+)?/);
          if (mm) App.rolarDado(mm[0], { rotulo: 'Dano lendário — ' + atual.nome + ' (' + a.nome + ')' });
          else App.toast('Sem expressão de dano nesta ação.', '');
        };
      });
    }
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
      if (!e) renderLista(el, App, c);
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
