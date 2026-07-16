/* Ficha de personagem (§9): subtabs Combate/Magias/Inventário/História/
   Aparência, rolagens com vantagem, descanso, level-up, impressão dedicada. */
(function (g) {
  'use strict';
  if (typeof document === 'undefined') return;
  g.DND = g.DND || {};
  const U = () => g.DND.ui;
  const C = () => g.DND.calc;
  const D = () => g.DND_DATA || {};

  const CONDICOES = ['agarrado', 'amedrontado', 'atordoado', 'caído', 'cego', 'enfeitiçado', 'envenenado', 'exausto', 'incapacitado', 'invisível', 'paralisado', 'petrificado', 'surdo'];

  function pcOuVazio(App) {
    const pc = App.pcAtual();
    return pc;
  }

  // Botão de rolagem com menu vantagem/desvantagem via clique+shift/alt.
  function btnRolar(rotulo, expr, extra) {
    const { esc } = U();
    return `<button class="btn btn-sm" data-rolar="${esc(expr)}" data-rotulo="${esc(rotulo)}" title="Clique: normal · Shift: vantagem · Alt: desvantagem" ${extra || ''}>${esc(rotulo)}</button>`;
  }
  function bindRolagens(el, App) {
    el.querySelectorAll('[data-rolar]').forEach((b) => {
      b.onclick = (e) => {
        const vant = e.shiftKey ? 'adv' : e.altKey ? 'dis' : null;
        App.rolarDado(b.dataset.rolar, { vantagem: vant, rotulo: b.dataset.rotulo });
      };
    });
  }

  // ===== Subtab: Combate =====
  // ===== Testes contra a Morte (5e): 3 sucessos estabiliza, 3 falhas morre =====
  function bolinhasMorte(tipo, n) {
    let s = '';
    for (let i = 0; i < 3; i++) s += `<button type="button" class="tm-bolinha" data-tm="${tipo}" data-i="${i}" aria-label="${tipo === 'suc' ? 'Sucesso' : 'Falha'} ${i + 1}" style="width:22px;height:22px;border:2px solid var(--border);border-radius:50%;background:${i < n ? (tipo === 'suc' ? 'var(--ok)' : 'var(--err)') : 'transparent'};cursor:pointer;margin:0 2px;vertical-align:middle"></button>`;
    return s;
  }
  function blocoTestesMorte(pc) {
    const tm = pc.testesMorte || { sucessos: 0, falhas: 0 };
    return `<div style="margin-top:var(--sp-3);border-top:1px solid var(--border);padding-top:8px">
      <div class="card-titulo" style="margin:0"><h3 style="color:var(--err)">☠ Testes contra a Morte</h3>
        <span><button class="btn btn-sm" id="tm-rolar">${icon('d20')} Rolar 1d20</button>
        <button class="btn btn-sm btn-ghost" id="tm-reset" title="Zerar" aria-label="Zerar testes contra a morte">${icon('restore')}</button></span></div>
      <div class="linha" style="gap:var(--sp-4);flex-wrap:wrap;margin-top:var(--sp-1)">
        <span><b style="color:var(--ok)">Sucessos</b> ${bolinhasMorte('suc', tm.sucessos)}</span>
        <span><b style="color:var(--err)">Falhas</b> ${bolinhasMorte('fal', tm.falhas)}</span>
      </div>
      <p class="ajuda-inline">3 sucessos: estável. 3 falhas: morre. 20 natural: 1 PV e de pé. 1 natural: 2 falhas.</p>
    </div>`;
  }
  function setMorte(App, pcId, fn, msg, tipoToast) {
    App.commit('Testes contra a morte', (c) => {
      const p = c.personagens.find((x) => x.id === pcId);
      if (!p) return;
      p.testesMorte = p.testesMorte || { sucessos: 0, falhas: 0 };
      fn(p);
    });
    if (msg) App.toast(msg, tipoToast || '');
  }
  function bindTestesMorte(el, pc, App) {
    el.querySelectorAll('[data-tm]').forEach((b) => {
      b.onclick = () => {
        const tipo = b.dataset.tm, i = parseInt(b.dataset.i, 10);
        setMorte(App, pc.id, (p) => {
          const chave = tipo === 'suc' ? 'sucessos' : 'falhas';
          const atual = p.testesMorte[chave] || 0;
          p.testesMorte[chave] = (atual === i + 1) ? i : i + 1;
        });
      };
    });
    const rr = el.querySelector('#tm-rolar');
    if (rr) rr.onclick = () => {
      const r = App.rolarDado('1d20', { rotulo: 'Teste contra a morte' });
      if (!r || r.erro) return;
      const nat = r.total;
      if (nat === 20) {
        setMorte(App, pc.id, (p) => { p.testesMorte = { sucessos: 0, falhas: 0 }; p.pv.atual = Math.max(1, p.pv.atual || 0); }, '❡ 20 natural! Recupera 1 PV e volta a ficar de pé.', 'ok');
        return;
      } else if (nat === 1) {
        setMorte(App, pc.id, (p) => { p.testesMorte.falhas = Math.min(3, (p.testesMorte.falhas || 0) + 2); });
      } else if (nat >= 10) {
        setMorte(App, pc.id, (p) => { p.testesMorte.sucessos = Math.min(3, (p.testesMorte.sucessos || 0) + 1); });
      } else {
        setMorte(App, pc.id, (p) => { p.testesMorte.falhas = Math.min(3, (p.testesMorte.falhas || 0) + 1); });
      }
      const p2 = App.state.campanha.personagens.find((x) => x.id === pc.id);
      const tm = p2 ? p2.testesMorte : null;
      if (tm && tm.sucessos >= 3) setMorte(App, pc.id, (p) => { p.testesMorte = { sucessos: 0, falhas: 0 }; }, '✓ Estabilizado (3 sucessos).', 'ok');
      else if (tm && tm.falhas >= 3) App.toast('☠ 3 falhas — o personagem morreu.', 'erro');
    };
    const rz = el.querySelector('#tm-reset');
    if (rz) rz.onclick = () => setMorte(App, pc.id, (p) => { p.testesMorte = { sucessos: 0, falhas: 0 }; });
  }

  // Botão de salvaguarda: ● + btn-primary quando proficiente; rolável via bindRolagens.
  function btnSave(a, d) {
    const { esc } = U();
    const prof = d.savesProf.includes(a);
    const val = d.saves[a];
    const rot = (prof ? '● ' : '') + 'Save ' + C().fmtMod(val);
    return `<button class="btn btn-sm${prof ? ' btn-primary' : ''}" data-rolar="1d20${val >= 0 ? '+' : ''}${val}" data-rotulo="Salvaguarda de ${esc(C().NOME_ATRIBUTO[a])}" title="Clique: normal · Shift: vantagem · Alt: desvantagem">${esc(rot)}</button>`;
  }
  // Dados de magia derivados (compartilhados pelos cartões dobrados em Combate).
  function dadosMagias(pc, d) {
    const cj = d.conjuracao;
    const magias = (D().magias || []);
    const conhecidas = pc.magias.conhecidas.map((id) => magias.find((m) => m.id === id)).filter(Boolean).sort((a, b) => a.circulo - b.circulo || a.nome.localeCompare(b.nome));
    const bonus = (d.magiasBonus || []).map((id) => magias.find((m) => m.id === id)).filter(Boolean).sort((a, b) => a.circulo - b.circulo || a.nome.localeCompare(b.nome));
    const gastos = pc.magias.slotsGastos || {};
    const modoPrep = !!cj.preparada && cj.conhecidasMax == null;
    const clIdFicha = pc.classes[0] && pc.classes[0].classe;
    const maxCircFicha = cj.slots ? cj.slots.reduce((mx, sl, i) => (sl > 0 ? i + 1 : mx), 0) : (cj.slotsPacto ? cj.slotsPacto.circulo : 1);
    const daClasse = modoPrep ? magias.filter((m) => (m.classes || []).includes(clIdFicha) && m.circulo > 0 && m.circulo <= maxCircFicha) : [];
    const listaDoCirc = (circ) => {
      if (circ === 0 || !modoPrep) return conhecidas.filter((m) => m.circulo === circ);
      const prep = pc.magias.preparadas || [];
      return daClasse.filter((m) => m.circulo === circ)
        .sort((a, b) => Number(prep.includes(b.id)) - Number(prep.includes(a.id)) || a.nome.localeCompare(b.nome, 'pt'));
    };
    return { cj, bonus, gastos, modoPrep, listaDoCirc };
  }
  // Uma linha de magia (com ou sem checkbox de preparada), rolável/abre no drawer.
  function magiaLinha(m, cj, pc, comPrep) {
    const { esc } = U();
    const cb = comPrep && cj.preparada && m.circulo > 0
      ? `<input type="checkbox" data-prep="${m.id}" ${pc.magias.preparadas.includes(m.id) ? 'checked' : ''} aria-label="preparada">` : '';
    const selos = `${m.concentracao ? '<span class="badge">C</span>' : ''}${m.ritual ? '<span class="badge">R</span>' : ''}`;
    return `<div class="magia-linha">${cb}<button class="btn btn-ghost btn-sm m-nome" data-ver-magia="${m.id}" style="text-align:left">${esc(m.nome)}</button>${selos}<span class="m-meta">${esc(m.alcance || m.tempo || '')}</span></div>`;
  }
  // Cartões de magia (col1: conjuração+truques; col3: espaços+magias) dobrados na aba Combate.
  function cartoesMagia(pc, d) {
    const { esc, tip } = U();
    const { cj, bonus, gastos, modoPrep, listaDoCirc } = dadosMagias(pc, d);
    const truques = listaDoCirc(0);
    const conjuracaoCard = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Conjuração ${tip('CD e bônus de ataque das suas magias, derivados da sua habilidade de conjuração.')}</h3><span class="conta">${esc((cj.atributo || '').toUpperCase())}</span></div>
        <div class="combate-strip" style="grid-template-columns:1fr 1fr;gap:var(--sp-2)">
          <div class="cbx"><span class="cbx-rot">CD</span><span class="cbx-val">${cj.cd}</span></div>
          <div class="cbx"><span class="cbx-rot">Ataque</span><span class="cbx-val">${C().fmtMod(cj.ataque)}</span></div>
        </div>
        <div class="linha" style="justify-content:space-between;align-items:center;margin-top:var(--sp-2);gap:var(--sp-2)">
          ${cj.preparada ? `<span class="badge">Preparadas ${pc.magias.preparadas.length}/${cj.preparadasMax}</span>` : '<span></span>'}
          <span class="linha" style="gap:var(--sp-1)">
            <button class="btn btn-sm" data-rolar="1d20+${cj.ataque}" data-rotulo="Ataque mágico" title="Clique: normal · Shift: vantagem · Alt: desvantagem">${icon('d20')} Atacar</button>
            <button class="btn btn-sm btn-primary" id="btn-gerenciar-magias">${icon('sparkle')} Gerenciar</button>
          </span>
        </div>
      </div>`;
    const truquesCard = truques.length ? `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Truques</h3><span class="conta">à vontade</span></div>
        ${truques.map((m) => magiaLinha(m, cj, pc, false)).join('')}
      </div>` : '';
    // ---- Coluna 3: espaços de magia + lista por círculo ----
    const espacosCard = (cj.slots || cj.slotsPacto) ? `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Espaços de magia</h3><span class="conta">desc. longo</span></div>
        <div class="slots-linha">
          ${cj.slots ? cj.slots.map((s, i) => {
            if (s <= 0) return '';
            const usados = gastos[i + 1] || 0;
            return `<span class="badge">${i + 1}º ${'●'.repeat(Math.max(0, s - usados))}${'○'.repeat(usados)}
              <button class="btn btn-sm btn-ghost" data-slot-usa="${i + 1}" ${usados >= s ? 'disabled' : ''} title="gastar espaço">−</button>
              <button class="btn btn-sm btn-ghost" data-slot-volta="${i + 1}" ${usados <= 0 ? 'disabled' : ''} title="recuperar espaço">+</button></span>`;
          }).join('') : ''}
          ${cj.slotsPacto ? `<span class="badge">Pacto ${cj.slotsPacto.slots}× de ${cj.slotsPacto.circulo}º
            <button class="btn btn-sm btn-ghost" data-slot-usa="pacto" ${(gastos.pacto || 0) >= cj.slotsPacto.slots ? 'disabled' : ''}>−</button>
            <span>${(cj.slotsPacto.slots - (gastos.pacto || 0))} livres</span></span>` : ''}
        </div>
      </div>` : '';
    const circulos = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((circ) => {
      const doCirc = listaDoCirc(circ);
      if (!doCirc.length) return '';
      return `<div class="rotulo-bloco" style="margin-top:var(--sp-2)">${circ}º círculo</div>${doCirc.map((m) => magiaLinha(m, cj, pc, true)).join('')}`;
    }).join('');
    const magiasCard = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Magias</h3>${cj.preparada ? `<span class="conta">${pc.magias.preparadas.length}/${cj.preparadasMax}</span>` : ''}</div>
        ${bonus.length ? `<div class="rotulo-bloco">${d.subclassePrimaria ? esc(d.subclassePrimaria.nome) : 'Subclasse'} — sempre preparadas ${tip('Concedidas pela subclasse; não contam no limite e não podem ser removidas.')}</div>
          <div style="margin-bottom:var(--sp-2)">${bonus.map((mg) => `<span class="badge" title="${esc(mg.resumo || '')}">${esc(mg.nome)} (${mg.circulo === 0 ? 'truque' : mg.circulo + 'º'})</span>`).join(' ')}</div>` : ''}
        ${modoPrep ? `<p class="ajuda-inline">Marque as <b>preparadas do dia</b> (${pc.magias.preparadas.length}/${cj.preparadasMax}); aparecem no topo de cada círculo.</p>` : ''}
        ${circulos || '<p class="ajuda-inline">Nenhuma magia de círculo — use Gerenciar para escolher.</p>'}
      </div>`;
    return { col1: conjuracaoCard + truquesCard, col3: espacosCard + magiasCard };
  }

  function subCombate(pc, d, App) {
    const { esc, tip } = U();
    const pvAtual = pc.pv.atual == null ? d.pvMax : pc.pv.atual;
    const pct = Math.max(0, Math.min(100, (pvAtual / d.pvMax) * 100));
    const fmtMod = C().fmtMod;
    const cl0 = pc.classes[0] || {};

    // ---- Tira de combate: números mais usados num relance ----
    const strip = `
      <div class="combate-strip">
        <div class="cbx cbx--pv card-pv">
          <div class="pv-top"><span class="cbx-rot">Pontos de Vida ${tip('A 0 PV você cai inconsciente. PV temporário absorve dano primeiro e não acumula.')}</span>
            <span class="pv-num">${pvAtual}${pc.pv.temp ? ' <span class="temp">+' + pc.pv.temp + '</span>' : ''}<span class="max"> / ${d.pvMax}</span></span></div>
          <div class="pv-barra" role="progressbar" aria-valuenow="${pvAtual}" aria-valuemax="${d.pvMax}"><div style="width:${pct}%"></div></div>
          <div class="pv-quick">
            <input type="number" id="pv-delta" value="1" min="1" aria-label="Quantidade">
            <button class="btn btn-sm btn-danger" id="pv-dano">− Dano</button>
            <button class="btn btn-sm" id="pv-cura">+ Cura</button>
            <button class="btn btn-sm" id="pv-temp">+ Temp</button>
          </div>
        </div>
        <div class="cbx"><span class="cbx-rot">Classe de Armadura ${tip('Classe de Armadura: ' + esc(d.caFonte))}</span><span class="cbx-val">${d.ca}</span></div>
        <div class="cbx"><span class="cbx-rot">Iniciativa</span><span class="cbx-val">${fmtMod(d.iniciativa)}</span></div>
        <div class="cbx"><span class="cbx-rot">Deslocamento</span><span class="cbx-val">${d.deslocamento}<span class="cbx-un"> m</span></span></div>
        <div class="cbx"><span class="cbx-rot">Proficiência</span><span class="cbx-val">+${d.prof}</span></div>
        <div class="cbx"><span class="cbx-rot">Percepção passiva</span><span class="cbx-val">${d.percepcaoPassiva}</span></div>
      </div>`;

    // ---- Barra de estado: inspiração + condições sempre visíveis ----
    const estado = `
      <div class="estado-band">
        <span class="eb-rot">Estado</span>
        <label class="linha" style="gap:var(--sp-1);font-size:.85rem"><input type="checkbox" id="pc-insp" ${pc.inspiracao ? 'checked' : ''}> Inspiração ${tip('Gaste para ter vantagem em uma rolagem — recompensa do mestre por bom roleplay.')}</label>
        <span style="width:1px;align-self:stretch;background:var(--border)"></span>
        <span class="eb-rot">Condições</span>
        <div class="cond-chips">
          ${CONDICOES.map((cd) => `<button class="badge ${pc.condicoes.includes(cd) ? 'badge-cond' : ''}" data-cond="${cd}">${cd}</button>`).join('')}
        </div>
      </div>`;

    const morte = pvAtual <= 0 ? `<div class="card">${blocoTestesMorte(pc)}</div>` : '';

    // ---- Nível / features ----
    const subclasseNome = (d.classePrimaria && cl0.subclasse) ? (function () { const sc = C().getSubclasse(d.classePrimaria, cl0.subclasse); return sc ? sc.nome : ''; })() : '';
    const nivelCard = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Nível ${d.nivelTotal}${subclasseNome ? ' — ' + esc(subclasseNome) : ''}</h3>
          <button class="btn btn-sm" id="btn-levelup" ${d.nivelTotal >= 20 ? 'disabled' : ''}>${icon('arrowup')} Subir</button></div>
        <p class="ajuda-inline">${esc(d.classePrimaria ? d.classePrimaria.nome : '')} · Proficiência +${d.prof}${(d.resistencias || []).length ? ` · Resist.: ${d.resistencias.map((r) => esc(r)).join(', ')}` : ''}${(d.sentidos || []).length ? ` · Sentidos: ${d.sentidos.map((x) => esc(x)).join(', ')}` : ''}${d.profExtras && (d.profExtras.armaduras.length || d.profExtras.armas.length || d.profExtras.ferramentas.length) ? ` · Prof. subclasse: ${[...d.profExtras.armaduras, ...d.profExtras.armas, ...d.profExtras.ferramentas].map((x) => esc(x)).join(', ')}` : ''}</p>
        ${(d.classePrimaria && d.classePrimaria.features || []).filter((f) => f.nivel <= (cl0.nivel || 1)).slice(-4).map((f) => `<div class="feature-linha"><b>${esc(f.nome)}</b> <span class="f-nv">(nv ${f.nivel})</span><p>${esc(f.resumo || '')}</p></div>`).join('')}
      </div>`;

    // ---- Escolhas internas de subclasse (Mestre de Batalha etc.) ----
    const escolhasCard = (() => {
      const sc2 = d.subclassePrimaria;
      const oi = sc2 && sc2.opcoesInternas;
      if (!oi) return '';
      const nv2 = cl0.nivel || 1;
      const qtd = (function (o, n) { if (!Array.isArray(o.escolheQtd)) return o.escolheQtd || 0; let q = 0; for (let i = 0; i < n && i < o.escolheQtd.length; i++) if (o.escolheQtd[i] != null) q = o.escolheQtd[i]; return q; })(oi, nv2);
      if (qtd < 1) return '';
      const escolhidas = ((pc.escolhasSubclasse || {})[oi.categoria] || []);
      const ops = escolhidas.map((id2) => (oi.opcoes || []).find((o) => o.id === id2)).filter(Boolean);
      return `<div class="card card--compacto">
        <div class="card-titulo"><h3>${esc(sc2.nome)} — ${esc(oi.rotulo)} <span class="badge">${escolhidas.length}/${qtd}</span></h3>
          <button class="btn btn-sm" id="btn-escolhas-sub">${escolhidas.length < qtd ? 'Escolher' : 'Trocar'}</button></div>
        ${ops.length ? ops.map((op) => `<div class="feature-linha"><b>${esc(op.nome)}</b>${op.dado ? ' <span class="badge">' + op.dado + '</span>' : ''}<p>${esc(op.resumo || '')}</p></div>`).join('') : '<p class="estado-erro">Pendente: escolha para completar a ficha.</p>'}
      </div>`;
    })();

    // ---- Atributos (linhas compactas) ----
    const atributosCard = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Atributos ${tip('Clique para rolar. Shift = vantagem, Alt = desvantagem. ● = proficiente.')}</h3></div>
        ${C().ATRIBUTOS.map((a) => `
          <div class="attr-linha">
            <span class="a-mod">${fmtMod(d.mods[a])}</span>
            <span class="a-id"><span class="a-nome">${C().NOME_ATRIBUTO[a]}</span><br><span class="a-val">${d.atributos[a]} · valor</span></span>
            <span class="a-rolagens">${btnRolar('Teste', '1d20' + (d.mods[a] >= 0 ? '+' : '') + d.mods[a], `data-rotulo="Teste de ${esc(C().NOME_ATRIBUTO[a])}"`)}${btnSave(a, d)}</span>
          </div>`).join('')}
      </div>`;

    // ---- Perícias (lista compacta em 2 colunas) ----
    const periciasCard = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Perícias ${tip('1d20 + modificador do atributo + proficiência (●) se treinado.')}</h3><span class="conta">passiva ${d.percepcaoPassiva}</span></div>
        <div class="pericia-lista">
          ${(D().pericias || []).map((p) => `<div class="pericia-linha"><span class="prof ${d.proficientes.includes(p.id) ? 'on' : ''}">${d.proficientes.includes(p.id) ? '●' : '○'}</span><span class="p-nome">${esc(p.nome)} <span class="p-atr">${esc(p.atributo.toUpperCase())}</span></span>${btnRolar(C().fmtMod(d.pericias[p.id]), '1d20' + (d.pericias[p.id] >= 0 ? '+' : '') + d.pericias[p.id], `data-rotulo="${esc(p.nome)}"`)}</div>`).join('')}
        </div>
      </div>`;

    // ---- Ações rápidas (descanso) ----
    const acoesCard = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Ações rápidas</h3></div>
        <div class="acao-rapida">
          <button class="btn btn-sm" id="desc-curto">${icon('moon')} Descanso curto</button>
          <button class="btn btn-sm" id="desc-longo">${icon('bed')} Descanso longo</button>
          <span class="badge" style="white-space:nowrap">Dados de Vida ${d.nivelTotal - (pc.pv.dadosVidaGastos || 0)}/${d.nivelTotal} ${d.dadosVida.map((x) => x.dado).join('+')}</span>
        </div>
      </div>`;

    // ---- Recursos ----
    const recursosCard = d.recursos.length ? `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Recursos</h3></div>
        ${d.recursos.map((r) => `<div class="recurso-linha"><span>${esc(r.nome)} <span class="badge">${r.recupera === 'curto' ? 'desc. curto' : 'desc. longo'}</span></span><span class="linha" style="gap:var(--sp-1)"><button class="btn btn-sm" data-rec-usa="${esc(r.nome)}" ${r.gastos >= r.max ? 'disabled' : ''}>usar</button><b class="r-pips">${r.max === Infinity ? '∞' : (r.max - r.gastos) + '/' + r.max}</b></span></div>`).join('')}
      </div>` : '';

    // ---- Log de rolagens ----
    const logCard = `
      <div class="card card--compacto">
        <div class="card-titulo"><h3>Log de rolagens</h3></div>
        ${(pc.logRolagens || []).slice(0, 8).map((l) => `<div class="log-linha"><span class="l-rot">${esc(l.rotulo)}:</span> <span class="l-res">${esc(l.resultado)}</span></div>`).join('') || '<p class="ajuda-inline">Nenhuma rolagem ainda — clique numa perícia ou salvaguarda.</p>'}
      </div>`;

    // ---- Magias dobradas em Combate (só conjuradores) ----
    const mag = d.conjuracao ? cartoesMagia(pc, d) : { col1: '', col3: '' };

    const col1 = nivelCard + escolhasCard + mag.col1;
    const col2 = atributosCard + periciasCard + (d.conjuracao ? logCard : '');
    const col3 = acoesCard + recursosCard + (d.conjuracao ? mag.col3 : logCard);

    return `${strip}${estado}${morte}
      <div class="ficha-grade">
        <div class="coluna">${col1}</div>
        <div class="coluna">${col2}</div>
        <div class="coluna">${col3}</div>
      </div>`;
  }
  function bindCombate(el, pc, d, App) {
    const be = el.querySelector('#btn-escolhas-sub');
    if (be) be.onclick = () => dialogoEscolherOpcoes(pc, App, null);

    bindRolagens(el, App);
    const delta = () => Math.max(1, parseInt(el.querySelector('#pv-delta').value, 10) || 1);
    el.querySelector('#pv-dano').onclick = () => App.commit('Dano', (c) => {
      const p = c.personagens.find((x) => x.id === pc.id);
      let dmg = delta();
      if (p.pv.temp > 0) { const abs = Math.min(p.pv.temp, dmg); p.pv.temp -= abs; dmg -= abs; }
      p.pv.atual = Math.max(0, (p.pv.atual == null ? d.pvMax : p.pv.atual) - dmg);
    });
    el.querySelector('#pv-cura').onclick = () => App.commit('Cura', (c) => {
      const p = c.personagens.find((x) => x.id === pc.id);
      const antes = (p.pv.atual == null ? d.pvMax : p.pv.atual);
      p.pv.atual = Math.min(d.pvMax, antes + delta());
      if (antes <= 0 && p.pv.atual > 0) p.testesMorte = { sucessos: 0, falhas: 0 }; // regra 5e: recuperar PV zera
    });
    el.querySelector('#pv-temp').onclick = () => App.commit('PV temporário', (c) => {
      const p = c.personagens.find((x) => x.id === pc.id);
      p.pv.temp = Math.max(p.pv.temp || 0, delta()); // não acumula: fica o maior
    });
    el.querySelector('#desc-curto').onclick = () => {
      const disp = d.nivelTotal - (pc.pv.dadosVidaGastos || 0);
      if (disp <= 0) { App.toast('Sem Dados de Vida disponíveis — faça um descanso longo.', 'erro'); return; }
      App.modal(`
        <div class="modal-titulo"><h2>${icon('moon')} Descanso curto</h2></div>
        <p>Gaste Dados de Vida para recuperar PV (cada um cura 1${d.dadosVida[0] ? d.dadosVida[0].dado : 'd8'} ${C().fmtMod(d.mods.con)}).</p>
        <label class="campo"><span class="rotulo">Dados a gastar (disponíveis: ${disp})</span>
          <input type="number" id="dc-qtd" min="0" max="${disp}" value="1"></label>
        <div class="linha" style="justify-content:flex-end">
          <button class="btn" onclick="App.fecharModal()">Cancelar</button>
          <button class="btn btn-primary" id="dc-ok">Descansar</button>
        </div>`, (m) => {
        m.querySelector('#dc-ok').onclick = () => {
          const qtd = Math.max(0, Math.min(disp, parseInt(m.querySelector('#dc-qtd').value, 10) || 0));
          App.fecharModal();
          App.commit('Descanso curto', (c) => {
            const p = c.personagens.find((x) => x.id === pc.id);
            const estava0 = (p.pv.atual != null && p.pv.atual <= 0);
            const r = C().descansoCurto(p, qtd);
            if (estava0 && p.pv.atual > 0) p.testesMorte = { sucessos: 0, falhas: 0 };
            setTimeout(() => App.toast(`${icon('moon')} Recuperou ${r.curado} PV (rolagens: ${r.rolagens.map((x) => x.dado + '→' + x.total).join(', ') || '—'}). Recursos de descanso curto restaurados.`, 'ok'), 50);
          });
        };
      });
    };
    el.querySelector('#desc-longo').onclick = () => App.confirmar('Descanso longo', 'Descansar 8 horas? PV cheios, espaços de magia e recursos restaurados, metade dos Dados de Vida de volta.', () => {
      App.commit('Descanso longo', (c) => {
        C().descansoLongo(c.personagens.find((x) => x.id === pc.id));
      });
      App.toast(icon('bed') + ' Descanso longo completo — tudo restaurado.', 'ok');
    }, 'Descansar');
    el.querySelectorAll('[data-cond]').forEach((b) => {
      b.onclick = () => App.commit('Condição ' + b.dataset.cond, (c) => {
        const p = c.personagens.find((x) => x.id === pc.id);
        p.condicoes = p.condicoes.includes(b.dataset.cond) ? p.condicoes.filter((x) => x !== b.dataset.cond) : p.condicoes.concat([b.dataset.cond]);
      });
    });
    const insp = el.querySelector('#pc-insp');
    if (insp) insp.onchange = () => App.commit('Inspiração', (c) => {
      c.personagens.find((x) => x.id === pc.id).inspiracao = insp.checked;
    });
    el.querySelectorAll('[data-rec-usa]').forEach((b) => {
      b.onclick = () => App.commit('Usar ' + b.dataset.recUsa, (c) => {
        const p = c.personagens.find((x) => x.id === pc.id);
        p.recursosGastos = p.recursosGastos || {};
        p.recursosGastos[b.dataset.recUsa] = (p.recursosGastos[b.dataset.recUsa] || 0) + 1;
      });
    });
    const lu = el.querySelector('#btn-levelup');
    if (lu) lu.onclick = () => dialogoLevelUp(pc, d, App);
    bindTestesMorte(el, pc, App); // tracker de morte (só existe no DOM quando PV ≤ 0)
    if (d.conjuracao) bindMagias(el, pc, d, App); // controles de magia dobrados em Combate
  }

  // Level-up assistido (§9): PV, ASI nos níveis certos, features novas.
  function dialogoLevelUp(pc, d, App) {
    const { esc } = U();
    const cl = d.classePrimaria;
    if (!cl) return;
    const nvNovo = (pc.classes[0].nivel || 1) + 1;
    const ehAsi = (cl.asiNiveis || []).includes(nvNovo);
    const subs = C().subclassesDe(cl);
    const nivelSub = subs.length ? (subs[0].nivelEscolha || 3) : null;
    // Pede escolha ao ATINGIR o nível — ou depois, se ainda estiver sem subclasse.
    const pedirSub = subs.length > 0 && !pc.classes[0].subclasse && nvNovo >= nivelSub;
    const featsNovas = (cl.features || []).filter((f) => f.nivel === nvNovo);
    const scAtual = pc.classes[0].subclasse ? C().getSubclasse(cl, pc.classes[0].subclasse) : null;
    const featsSub = scAtual ? (scAtual.features || []).filter((f) => f.nivel === nvNovo) : [];
    const mediapv = Math.floor(cl.dadoVida / 2) + 1;
    // Estado FORA do modal: o detalhe de subclasse abre outro App.modal (que destrói
    // este) — ao confirmar/voltar, reabrimos o modal do level-up com tudo preservado.
    const st = { pvGanho: null, subEscolhida: null, asi: {} };
    const abrirModal = () => App.modal(`
      <div class="modal-titulo"><h2>${icon('arrowup')} Nível ${nvNovo} de ${esc(cl.nome)}</h2></div>
      <div class="card">
        <h3 style="margin-top:0">${icon('heart')} Pontos de vida <span class="badge" id="lu-st-pv">pendente</span></h3>
        <div class="linha">
          <button class="btn" id="lu-media">Média: +${mediapv} ${C().fmtMod(d.mods.con)} CON</button>
          <button class="btn" id="lu-rolar">${icon('d20')} Rolar 1d${cl.dadoVida} ${C().fmtMod(d.mods.con)} CON</button>
        </div>
        <p class="ajuda-inline" id="lu-pv-res">${st.pvGanho ? (st.pvGanho.modo === 'media' ? `PV pela média: +${st.pvGanho.valor} ${C().fmtMod(d.mods.con)} de CON.` : `🎲 Rolou ${st.pvGanho.valor} no d${cl.dadoVida} ${C().fmtMod(d.mods.con)} de CON.`) : 'Escolha como ganhar PV neste nível.'}</p>
      </div>
      ${ehAsi ? `
      <div class="card">
        <h3 style="margin-top:0">${icon('arrowup')} Melhoria de Atributo (ASI) <span class="badge" id="lu-st-asi">pendente</span></h3>
        <p class="ajuda-inline">+2 num atributo, ou +1 em dois (máx. 20). Talentos são a alternativa avançada — nesta versão, aplique como homebrew via overrides.</p>
        <div class="linha">
          ${C().ATRIBUTOS.map((a) => `<label class="linha" style="gap:var(--sp-1)">${a.toUpperCase()} <select data-lu-asi="${a}">${[0, 1, 2].map((v) => `<option ${((st.asi[a] || 0) === v) ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`).join('')}
        </div>
        <p class="ajuda-inline" id="lu-asi-res">Distribua exatamente 2 pontos.</p>
      </div>` : ''}
      ${featsNovas.concat(featsSub).length ? `
      <div class="card">
        <h3 style="margin-top:0">${icon('sparkle')} Novidades do nível</h3>
        ${featsNovas.concat(featsSub).map((f) => `<p style="margin:6px 0"><span class="badge">nv ${nvNovo}</span> <b>${esc(f.nome)}.</b> ${esc(f.resumo || '')}</p>`).join('')}
      </div>` : ''}
      ${pedirSub ? `
      <div class="card">
        <h3 style="margin-top:0">${icon('target')} Subclasse <span class="badge">nível ${nivelSub}+</span> <span class="badge" id="lu-st-sub">pendente</span></h3>
        <div class="coluna" style="gap:var(--sp-2)">${subs.map((sc) => `
          <button class="btn ${st.subEscolhida === sc.id ? 'btn-primary' : ''}" data-lu-sub="${sc.id}" style="text-align:left;display:block">
            <b>${esc(sc.nome)}</b>${sc.nomeOriginal ? ` <span class="ajuda-inline">(${esc(sc.nomeOriginal)})</span>` : ''}<br>
            <span class="ajuda-inline">${(sc.features || []).filter((f) => f.nivel <= nvNovo).map((f) => esc(f.nome)).join(' · ') || ''}</span>
          </button>`).join('')}</div>
        <p class="ajuda-inline" id="lu-sub-res">${st.subEscolhida ? '✓ ' + esc((subs.find((x) => x.id === st.subEscolhida) || {}).nome || '') + ' escolhida.' : 'Escolha uma subclasse para confirmar o nível.'}</p>
      </div>` : ''}
      <div class="linha" style="justify-content:space-between;align-items:center;margin-top:var(--sp-3);gap:var(--sp-3);flex-wrap:wrap">
        <span class="ajuda-inline" id="lu-resumo"></span>
        <span class="linha" style="gap:var(--sp-2)">
          <button class="btn" onclick="App.fecharModal()">Cancelar</button>
          <button class="btn btn-primary" id="lu-ok" disabled>Confirmar nível ${nvNovo}</button>
        </span>
      </div>`, (m) => {
      const ok = m.querySelector('#lu-ok');
      const res = m.querySelector('#lu-pv-res');
      const setSt = (id, feito) => { const el2 = m.querySelector(id); if (el2) { el2.textContent = feito ? '✓ feito' : 'pendente'; el2.classList.toggle('badge-ok', !!feito); } };
      const lerAsi = () => { const v2 = {}; m.querySelectorAll('[data-lu-asi]').forEach((sel) => { const v = parseInt(sel.value, 10); if (v) v2[sel.dataset.luAsi] = v; }); return v2; };
      const valida = () => {
        let asiOk = true;
        let asiVals = {};
        if (ehAsi) {
          asiVals = lerAsi();
          st.asi = asiVals;
          const soma = Object.values(asiVals).reduce((s, v) => s + v, 0);
          asiOk = soma === 2;
          m.querySelector('#lu-asi-res').textContent = soma === 2 ? '✓ 2 pontos distribuídos.' : `Distribua exatamente 2 pontos (atual: ${soma}).`;
          setSt('#lu-st-asi', asiOk);
        }
        const subOk = !pedirSub || st.subEscolhida != null;
        setSt('#lu-st-pv', st.pvGanho != null);
        if (pedirSub) setSt('#lu-st-sub', subOk);
        // Resumo do que será aplicado
        const partes = [];
        if (st.pvGanho != null) partes.push(`PV +${st.pvGanho.valor} ${C().fmtMod(d.mods.con)} CON`);
        if (ehAsi && asiOk) partes.push('ASI ' + Object.entries(asiVals).map(([a, v]) => `+${v} ${a.toUpperCase()}`).join(' '));
        if (pedirSub && st.subEscolhida) { const sc = subs.find((x) => x.id === st.subEscolhida); if (sc) partes.push(sc.nome); }
        const rs = m.querySelector('#lu-resumo');
        if (rs) rs.textContent = partes.length ? `Nível ${nvNovo} → ${partes.join(' · ')}` : '';
        ok.disabled = !(st.pvGanho != null && asiOk && subOk);
      };
      m.querySelectorAll('[data-lu-sub]').forEach((b) => {
        b.onclick = () => {
          const sc = subs.find((x) => x.id === b.dataset.luSub);
          if (!sc) return;
          // Abre o detalhe com Voltar/Confirmar (UX de seleção).
          g.DND.sheetUI.dialogoDetalheSubclasse(cl, sc, {
            nivelAtual: nvNovo,
            jaSelecionada: st.subEscolhida === sc.id,
            onConfirmar: (id) => { st.subEscolhida = id; abrirModal(); },
            onVoltar: () => abrirModal(),
          });
        };
      });
      m.querySelector('#lu-media').onclick = () => { st.pvGanho = { modo: 'media', valor: mediapv }; res.textContent = `PV pela média: +${mediapv} ${C().fmtMod(d.mods.con)} de CON.`; valida(); };
      m.querySelector('#lu-rolar').onclick = () => {
        const r = g.DND.dice.roll('1d' + cl.dadoVida, {});
        st.pvGanho = { modo: 'rolado', valor: r.total };
        res.textContent = `🎲 Rolou ${r.total} no d${cl.dadoVida} ${C().fmtMod(d.mods.con)} de CON.`;
        valida();
      };
      m.querySelectorAll('[data-lu-asi]').forEach((sel) => { sel.onchange = valida; });
      valida(); // re-hidrata badges/resumo ao reabrir (após o detalhe de subclasse)
      ok.onclick = () => {
        const asiVals = ehAsi ? lerAsi() : {};
        const pvGanho = st.pvGanho;
        const subEscolhida = st.subEscolhida;
        App.fecharModal();
        App.commit('Nível ' + nvNovo, (c) => {
          const p = c.personagens.find((x) => x.id === pc.id);
          p.classes[0].nivel = nvNovo;
          if (pvGanho.modo === 'rolado') {
            p.pv.modoPv = 'rolado';
            p.pvRolados = p.pvRolados || [];
            while (p.pvRolados.length < nvNovo - 1) p.pvRolados.push(Math.floor((C().getClasse(p.classes[0].classe).dadoVida) / 2) + 1);
            p.pvRolados[nvNovo - 2] = pvGanho.valor;
          }
          if (ehAsi && Object.keys(asiVals).length) {
            p.melhorias = p.melhorias || [];
            p.melhorias.push({ nivel: nvNovo, tipo: 'asi', valores: asiVals });
          }
          if (pedirSub && subEscolhida) p.classes[0].subclasse = subEscolhida;
          const dd = C().derivar(p);
          p.pv.max = dd.pvMax;
          p.pv.atual = Math.min(dd.pvMax, (p.pv.atual || 0) + (pvGanho.valor + dd.mods.con));
        });
        App.toast(`${icon('party')} Agora você é nível ${nvNovo}!`, 'ok');
        // Pós-level-up ENCADEADO: App.modal fecha o anterior, então magias e escolhas internas
        // nunca podem abrir por timers paralelos — o 2º destruiria o 1º com a seleção em andamento.
        const abrirEscolhasInternas = () => {
          const c3 = App.state.campanha;
          const p3 = c3 && c3.personagens.find((x) => x.id === pc.id);
          if (!p3) return;
          const cl3 = C().getClasse(p3.classes[0] && p3.classes[0].classe);
          const sc3 = p3.classes[0] && p3.classes[0].subclasse ? C().getSubclasse(cl3, p3.classes[0].subclasse) : null;
          const oi3 = sc3 && sc3.opcoesInternas;
          if (!oi3) return;
          const qtd3 = qtdOpcoesNoNivel(oi3, nvNovo);
          const tem3 = ((p3.escolhasSubclasse || {})[oi3.categoria] || []).length;
          if (qtd3 > tem3) dialogoEscolherOpcoes(p3, App, `Nível ${nvNovo}: você pode escolher ${qtd3 - tem3} ${oi3.rotulo} a mais.`);
        };
        setTimeout(() => {
          const c2 = App.state.campanha;
          const p2 = c2 && c2.personagens.find((x) => x.id === pc.id);
          if (!p2) return;
          const d2 = C().derivar(p2);
          if (!d2.conjuracao) { abrirEscolhasInternas(); return; } // sem magias → direto às escolhas internas
          const antes = d.conjuracao || { truques: 0, conhecidasMax: 0, preparadasMax: 0 };
          const dep = d2.conjuracao;
          const dT = (dep.truques || 0) - (antes.truques || 0);
          const dM = (dep.conhecidasMax != null && antes.conhecidasMax != null) ? dep.conhecidasMax - antes.conhecidasMax : 0;
          const dP = (dep.preparadasMax || 0) - (antes.preparadasMax || 0);
          const ehGrimorio = dep.preparada && dep.conhecidasMax != null;
          const partes = [];
          if (dT > 0) partes.push(`+${dT} truque${dT > 1 ? 's' : ''}`);
          if (dM > 0) partes.push(`+${dM} magia${dM > 1 ? 's' : ''} no ${ehGrimorio ? 'grimório' : 'repertório'}`);
          if (dP > 0 && dep.conhecidasMax == null) partes.push(`+${dP} preparação${dP > 1 ? 'ões' : ''}/dia`);
          const aviso = partes.length ? `Nível ${nvNovo}: você ganhou ${partes.join(' e ')}. Escolha abaixo.`
            : `Nível ${nvNovo}: confira novos círculos e ajuste seu repertório.`;
          dialogoGerenciarMagias(p2, App, aviso, abrirEscolhasInternas); // escolhas internas SÓ após salvar/fechar
        }, 400);
      };
    });
    abrirModal();
  }

  // ===== Gerenciar magias (F1): mesmo contrato do passo Magias do wizard,
  // operando no PC vivo via commit. Chamado pela ficha e pelo level-up. =====
  // ===== Escolhas internas da subclasse (totens, auras, manobras...) =====
  function qtdOpcoesNoNivel(oi, nivel) {
    if (!oi) return 0;
    if (!Array.isArray(oi.escolheQtd)) return oi.escolheQtd || 0;
    let q = 0;
    for (let i = 0; i < nivel && i < oi.escolheQtd.length; i++) if (oi.escolheQtd[i] != null) q = oi.escolheQtd[i];
    return q;
  }
  function dialogoEscolherOpcoes(pc, App, aviso) {
    const { esc } = U();
    const cl = C().getClasse(pc.classes[0] && pc.classes[0].classe);
    const sc = pc.classes[0] && pc.classes[0].subclasse ? C().getSubclasse(cl, pc.classes[0].subclasse) : null;
    const oi = sc && sc.opcoesInternas;
    if (!oi) { App.toast('Sua subclasse não tem escolhas internas.', 'erro'); return; }
    const nv = pc.classes[0].nivel || 1;
    const qtd = qtdOpcoesNoNivel(oi, nv);
    const sel = ((pc.escolhasSubclasse || {})[oi.categoria] || []).slice(); // cópia local; commit no fim
    const corpo = () => `
      ${aviso ? `<p class="ajuda-inline">${aviso}</p>` : ''}
      <p><b>${esc(sc.nome)}</b> — escolha ${qtd} ${esc(oi.rotulo)}: <span class="badge">${sel.length}/${qtd}</span></p>
      <div class="coluna" style="gap:var(--sp-2)">${(oi.opcoes || []).map((op) => `
        <button class="btn ${sel.includes(op.id) ? 'btn-primary' : ''}" data-eo="${op.id}" style="text-align:left;display:block">
          <b>${esc(op.nome)}</b>${op.dado ? ' <span class="badge">' + op.dado + '</span>' : ''}<br>
          <span class="ajuda-inline">${esc(op.resumo || '')}</span>
        </button>`).join('')}</div>
      <div class="linha" style="justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-3)">
        <button class="btn" onclick="App.fecharModal()">Cancelar</button>
        <button class="btn btn-primary" id="eo-ok">Salvar</button>
      </div>`;
    App.modal(`<div class="modal-titulo"><h2>${icon('sparkle')} ${esc(oi.rotulo)}</h2></div><div id="eo-corpo">${corpo()}</div>`, (m) => {
      const bind = () => {
        m.querySelectorAll('[data-eo]').forEach((b) => {
          b.onclick = () => {
            const id = b.dataset.eo;
            const i = sel.indexOf(id);
            if (i >= 0) sel.splice(i, 1);
            else {
              if (sel.length >= qtd) { App.toast(`Limite de ${qtd} ${oi.rotulo}. Desmarque uma para trocar.`, 'erro'); return; }
              sel.push(id);
            }
            m.querySelector('#eo-corpo').innerHTML = corpo(); bind();
          };
        });
        const ok = m.querySelector('#eo-ok');
        if (ok) ok.onclick = () => {
          App.fecharModal();
          App.commit(oi.rotulo + ' atualizadas', (c) => {
            const p = c.personagens.find((x) => x.id === pc.id);
            p.escolhasSubclasse = p.escolhasSubclasse || {};
            p.escolhasSubclasse[oi.categoria] = sel.slice();
          });
        };
      };
      bind();
    });
  }

  // ===== Detalhe de subclasse (UX de seleção) =====
  // Mostra descrição completa (features por nível + o que concede) com Voltar/Confirmar.
  // opts: { nivelAtual, jaSelecionada, onVoltar, onConfirmar }
  function dialogoDetalheSubclasse(cl, sc, opts) {
    const { esc } = U();
    opts = opts || {};
    const nvAtual = opts.nivelAtual || 1;
    const badge = (txt) => `<span class="badge">${esc(txt)}</span>`;
    const tagsPapel = (sc.tags && sc.tags.papel || []).map((p) => badge(p)).join(' ');
    const complex = sc.tags && sc.tags.complexidade
      ? badge('★'.repeat(sc.tags.complexidade)) : '';
    // Features agrupadas por nível.
    const feats = (sc.features || []).slice().sort((a, b) => a.nivel - b.nivel);
    const featHtml = feats.map((f) => {
      const futura = f.nivel > nvAtual;
      return `<div style="padding:6px 0;border-bottom:1px solid var(--border)${futura ? ';opacity:.6' : ''}">
        <b>${esc(f.nome)}</b> <span class="badge">nível ${f.nivel}${futura ? ' — futuro' : ''}</span>
        ${f.resumo ? `<br><span class="ajuda-inline">${esc(f.resumo)}</span>` : ''}</div>`;
    }).join('');
    // O que concede mecanicamente (quando os campos existirem).
    const concede = [];
    if (sc.proficiencias) {
      const ps = [];
      if ((sc.proficiencias.pericias || []).length) ps.push((sc.proficiencias.pericias.length) + ' perícia(s)');
      if ((sc.proficiencias.salvaguardas || []).length) ps.push('salvaguardas');
      if ((sc.proficiencias.armaduras || []).length) ps.push('armaduras');
      if ((sc.proficiencias.armas || []).length) ps.push('armas');
      if (ps.length) concede.push('Proficiências: ' + ps.join(', '));
    }
    if ((sc.magiasBonus || []).length) concede.push('Magias sempre preparadas');
    if (sc.conjuracaoSubclasse) concede.push('Conjuração parcial (1/3)');
    if ((sc.recursos || []).length) concede.push('Recurso próprio: ' + sc.recursos.map((r) => esc(r.nome)).join(', '));
    if (sc.opcoesInternas) {
      const oi = sc.opcoesInternas;
      const qtd = Array.isArray(oi.escolheQtd) ? oi.escolheQtd[nvAtual - 1] : oi.escolheQtd;
      concede.push(`Escolhe ${qtd || '?'} ${oi.rotulo || 'opções'}`);
    }
    const concedeHtml = concede.length
      ? `<h3 style="margin-top:var(--sp-3)">O que esta subclasse concede</h3><ul style="margin:4px 0 0 18px">${concede.map((c) => `<li>${c}</li>`).join('')}</ul>`
      : '';

    App.modal(`
      <div class="modal-titulo"><h2>${icon('wizard')} ${esc(sc.nome)}</h2></div>
      <p class="ajuda-inline">${sc.nomeOriginal ? esc(sc.nomeOriginal) + ' · ' : ''}${esc(cl.nome)} ${sc.fonte ? '· ' + badge(sc.fonte) : ''} ${tagsPapel} ${complex}</p>
      ${sc.descricao ? `<p class="lore">${esc(sc.descricao)}</p>` : ''}
      <h3 style="margin-top:var(--sp-3)">Características</h3>
      ${featHtml || '<p class="ajuda-inline">Sem características detalhadas nesta versão.</p>'}
      ${concedeHtml}
      <div class="linha" style="justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-4)">
        <button class="btn" id="det-voltar">← Voltar</button>
        <button class="btn btn-primary" id="det-confirmar">${opts.jaSelecionada ? 'Confirmar' : 'Escolher esta subclasse'}</button>
      </div>`, (m) => {
      m.querySelector('#det-voltar').onclick = () => { App.fecharModal(); if (opts.onVoltar) setTimeout(opts.onVoltar, 40); };
      m.querySelector('#det-confirmar').onclick = () => { App.fecharModal(); if (opts.onConfirmar) opts.onConfirmar(sc.id); };
    });
  }

  // Gerenciador de repertório em MASTER-DETAIL: busca + círculos + ficha completa
  // da magia (fichaMagiaHtml) + contadores com limite visível. Para classes que
  // PREPARAM (conhecidasMax null), o acesso é livre por regra — a UI explica.
  // aoFechar (opcional): próximo passo de um encadeamento pós-level-up — App.modal FECHA o modal
  // anterior, então diálogos em sequência devem ser encadeados por callback, nunca por timers paralelos.
  function dialogoGerenciarMagias(pc, App, aviso, aoFechar) {
    const { esc, tip, debounce } = U();
    const d = C().derivar(pc);
    const cj = d.conjuracao;
    if (!cj) { App.toast('Sua classe não conjura magias neste nível.', 'erro'); return; }
    const clId = pc.classes[0] && pc.classes[0].classe;
    const magias = (D().magias || []).filter((m) => (m.classes || []).includes(clId));
    const maxCirc = cj.slots ? cj.slots.reduce((mx, sl, i) => (sl > 0 ? i + 1 : mx), 0) : (cj.slotsPacto ? cj.slotsPacto.circulo : 1);
    const ehTruque = (id) => { const m = magias.find((x) => x.id === id); return m && m.circulo === 0; };
    // 3 modelos de limite (§regras): conhecedor (tabela), grimório do mago (tabela+prepara),
    // preparado puro (clérigo/druida/paladino) — este escolhe as PREPARADAS do dia aqui.
    const modoPrep = !!cj.preparada && cj.conhecidasMax == null;
    const sel = modoPrep ? pc.magias.conhecidas.filter(ehTruque) : pc.magias.conhecidas.slice(); // truques (e conhecidas, fora do modoPrep)
    const selPrep = modoPrep ? (pc.magias.preparadas || []).slice() : null; // preparadas do dia (modoPrep)
    const marcadaDe = (m) => (m.circulo === 0 || !modoPrep) ? sel.includes(m.id) : selPrep.includes(m.id);
    let foco = magias[0] ? magias[0].id : null;
    let busca = '';
    let circ = null;
    const contagem = () => {
      const t = sel.filter(ehTruque).length;
      const mg = modoPrep ? selPrep.length : sel.filter((id) => !ehTruque(id) && magias.some((x) => x.id === id)).length;
      return { t, mg };
    };
    const circos = [null].concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((c2) => c2 <= maxCirc && magias.some((m) => m.circulo === c2)));
    const filtradas = () => {
      const q = busca.trim().toLowerCase();
      return magias.filter((m) => m.circulo <= maxCirc
        && (circ == null || m.circulo === circ)
        && (!q || m.nome.toLowerCase().includes(q) || (m.nomeOriginal || '').toLowerCase().includes(q)));
    };
    const itemHtml = (m) => `<button class="wz-item" aria-pressed="${foco === m.id}" data-gm-foco="${m.id}">${marcadaDe(m) ? '✓ ' : ''}${esc(m.nome)}<span class="wz-item-sub">${m.circulo === 0 ? 'truque' : m.circulo + 'º círculo'} · ${esc(m.escola || '')}</span></button>`;
    const badgesHtml = () => {
      const c = contagem();
      const tMax = cj.truques || 0;
      const conhece = cj.conhecidasMax != null;
      const rotuloM = conhece && cj.preparada ? 'grimório' : 'magias'; // mago: o limite é o grimório
      return `
        <span class="badge ${c.t >= tMax ? 'badge-ok' : ''}">truques ${c.t}/${tMax}</span>
        ${modoPrep
          ? `<span class="badge ${c.mg >= cj.preparadasMax ? 'badge-ok' : ''}">preparadas ${c.mg}/${cj.preparadasMax}</span>`
          : `<span class="badge ${conhece && c.mg >= cj.conhecidasMax ? 'badge-ok' : ''}">${rotuloM} ${c.mg}${conhece ? '/' + cj.conhecidasMax : ''}</span>`}
        ${cj.preparada && conhece ? `<span class="badge">prepare ${cj.preparadasMax}/dia</span>` : ''}
        ${tip(modoPrep
          ? 'Sua classe PREPARA magias da lista inteira: escolha aqui as ' + cj.preparadasMax + ' preparadas do dia (Sabedoria/Carisma + nível). Troque a qualquer descanso longo.'
          : cj.preparada
            ? 'O grimório do mago é limitado: 6 magias no nível 1 e +2 por nível. Dentre elas, você prepara ' + cj.preparadasMax + ' por dia na ficha.'
            : 'Sua classe CONHECE um repertório fixo: ' + (cj.conhecidasMax != null ? cj.conhecidasMax : '—') + ' magias + ' + tMax + ' truques neste nível. O limite é aplicado ao selecionar.')}`;
    };
    const detalheHtml = () => {
      const m = magias.find((x) => x.id === foco);
      if (!m) return U().estadoVazio('✨', 'Escolha uma magia', 'Selecione na lista ao lado para ler a descrição completa.');
      const ficha = g.DND.compendio && g.DND.compendio.fichaMagiaHtml ? g.DND.compendio.fichaMagiaHtml(m) : `<div class="card"><h3>${esc(m.nome)}</h3><p>${esc(m.resumo || '')}</p></div>`;
      const marcada = marcadaDe(m);
      const rotulos = modoPrep && m.circulo > 0
        ? [icon('close') + ' Despreparar', icon('plus', { label: 'Preparar' }) + ' Preparar hoje']
        : [icon('close') + ' Remover do repertório', icon('plus', { label: 'Adicionar' }) + ' Adicionar ao repertório'];
      return `${ficha}
        <div class="linha" style="margin-top:var(--sp-3)">
          <button class="btn ${marcada ? '' : 'btn-primary'}" data-gm-toggle="${esc(m.id)}">${marcada ? rotulos[0] : rotulos[1]}</button>
        </div>`;
    };
    App.modal(`
      <div class="modal-titulo"><h2>${icon('sparkle')} Gerenciar magias</h2></div>
      ${aviso ? `<p class="ajuda-inline">${aviso}</p>` : ''}
      ${modoPrep ? `<p class="ajuda-inline">Sua classe tem acesso a <b>toda</b> a lista — escolha aqui as <b>${cj.preparadasMax}</b> magias <b>preparadas do dia</b> (troque a cada descanso longo).</p>` : ''}
      ${!modoPrep && cj.preparada ? `<p class="ajuda-inline">Seu <b>grimório</b> comporta ${cj.conhecidasMax} magias neste nível (6 no 1º + 2 por nível); dentre elas, prepare até <b>${cj.preparadasMax}</b>/dia na ficha.</p>` : ''}
      <div class="linha" style="gap:var(--sp-2);flex-wrap:wrap;margin-bottom:var(--sp-2);align-items:center">
        <input type="search" id="gm-busca" placeholder="Buscar magia…" aria-label="Buscar magia" style="flex:1;min-width:180px">
        <span id="gm-badges" class="linha" style="gap:var(--sp-2);flex-wrap:wrap;align-items:center">${badgesHtml()}</span>
      </div>
      <div class="wz-master">
        <div class="wz-mg-esq" style="min-width:0">
          <div class="linha" style="gap:var(--sp-1);margin-bottom:var(--sp-2);flex-wrap:wrap">
            ${circos.map((c2) => `<button class="btn btn-sm ${circ === c2 ? 'btn-primary' : ''}" data-gm-circ="${c2 == null ? '' : c2}">${c2 == null ? 'Todos' : (c2 === 0 ? 'Truques' : c2 + 'º')}</button>`).join('')}
          </div>
          <div class="wz-mg-listawrap"><div class="wz-lista" id="gm-lista">
            ${filtradas().map(itemHtml).join('') || '<p class="ajuda-inline">Nada bate com a busca.</p>'}
          </div></div>
        </div>
        <div class="wz-detalhe" id="gm-det">${detalheHtml()}</div>
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)">
        <button class="btn" id="gm-cancelar">Cancelar</button>
        <button class="btn btn-primary" id="gm-ok">Salvar magias</button>
      </div>`, (m) => {
      m.style.maxWidth = '960px'; // onMount recebe o próprio .modal; o master-detail não cabe nos 640px padrão
      const pintar = () => {
        const L = m.querySelector('#gm-lista');
        if (L) L.innerHTML = filtradas().map(itemHtml).join('') || '<p class="ajuda-inline">Nada bate com a busca.</p>';
        const Dt = m.querySelector('#gm-det');
        if (Dt) Dt.innerHTML = detalheHtml();
        const Bg = m.querySelector('#gm-badges');
        if (Bg) Bg.innerHTML = badgesHtml();
        ligar();
      };
      function ligar() {
        m.querySelectorAll('[data-gm-foco]').forEach((b) => { b.onclick = () => { foco = b.dataset.gmFoco; pintar(); }; });
        m.querySelectorAll('[data-gm-toggle]').forEach((b) => {
          b.onclick = () => {
            const id = b.dataset.gmToggle;
            const mg = magias.find((x) => x.id === id);
            if (!mg) return;
            const alvo = (mg.circulo > 0 && modoPrep) ? selPrep : sel; // preparados gravam círc.>0 nas PREPARADAS
            const i = alvo.indexOf(id);
            if (i >= 0) alvo.splice(i, 1);
            else {
              const c = contagem();
              const limite = mg.circulo === 0 ? (cj.truques || 0)
                : modoPrep ? (cj.preparadasMax || 0)
                  : (cj.conhecidasMax != null ? cj.conhecidasMax : Infinity);
              const atual = mg.circulo === 0 ? c.t : c.mg;
              if (atual >= limite && !pc.homebrew) {
                App.toast(mg.circulo === 0 ? `Limite de ${limite} truques neste nível.`
                  : modoPrep ? `Limite de ${limite} magias preparadas por dia (Sab/Car + nível).`
                    : `Limite de ${limite} magias no repertório neste nível.`, 'erro');
                return;
              }
              alvo.push(id);
            }
            pintar();
          };
        });
      }
      const busca2 = m.querySelector('#gm-busca');
      if (busca2) busca2.oninput = debounce(() => { busca = busca2.value; pintar(); }, 120);
      m.querySelectorAll('[data-gm-circ]').forEach((b) => {
        b.onclick = () => {
          circ = b.dataset.gmCirc === '' ? null : parseInt(b.dataset.gmCirc, 10);
          m.querySelectorAll('[data-gm-circ]').forEach((x) => x.classList.toggle('btn-primary', (x.dataset.gmCirc === '' ? null : parseInt(x.dataset.gmCirc, 10)) === circ));
          pintar();
        };
      });
      m.addEventListener('click', (e) => {
        const r = e.target.closest && e.target.closest('[data-roll]');
        if (r && m.contains(r)) App.rolarDado(r.dataset.roll, { rotulo: r.dataset.rotulo || 'Dano' });
      });
      ligar();
      const canc = m.querySelector('#gm-cancelar');
      if (canc) canc.onclick = () => { App.fecharModal(); if (aoFechar) setTimeout(aoFechar, 40); };
      const ok = m.querySelector('#gm-ok');
      if (ok) ok.onclick = () => {
        App.fecharModal();
        App.commit('Magias atualizadas', (c) => {
          const p = c.personagens.find((x) => x.id === pc.id);
          if (modoPrep) {
            p.magias.conhecidas = sel.slice();        // só truques
            p.magias.preparadas = selPrep.slice();     // preparadas do dia (limite real já aplicado)
          } else {
            p.magias.conhecidas = sel.slice();
            p.magias.preparadas = (p.magias.preparadas || []).filter((id) => sel.includes(id));
          }
        });
        if (aoFechar) setTimeout(aoFechar, 40);
      };
    });
  }

  // ===== Subtab: Magias =====
  // As magias foram DOBRADAS na aba Combate (§3.3): subCombate monta os cartões via
  // cartoesMagia()/dadosMagias() e bindCombate chama bindMagias() abaixo p/ os controles.
  function bindMagias(el, pc, d, App) {
    const bg = el.querySelector('#btn-gerenciar-magias');
    if (bg) bg.onclick = () => dialogoGerenciarMagias(pc, App, null);
    bindRolagens(el, App);
    const magias = D().magias || [];
    el.querySelectorAll('[data-slot-usa]').forEach((b) => {
      b.onclick = () => App.commit('Gastar espaço de magia', (c) => {
        const p = c.personagens.find((x) => x.id === pc.id);
        p.magias.slotsGastos = p.magias.slotsGastos || {};
        p.magias.slotsGastos[b.dataset.slotUsa] = (p.magias.slotsGastos[b.dataset.slotUsa] || 0) + 1;
      });
    });
    el.querySelectorAll('[data-slot-volta]').forEach((b) => {
      b.onclick = () => App.commit('Recuperar espaço de magia', (c) => {
        const p = c.personagens.find((x) => x.id === pc.id);
        p.magias.slotsGastos[b.dataset.slotVolta] = Math.max(0, (p.magias.slotsGastos[b.dataset.slotVolta] || 0) - 1);
      });
    });
    el.querySelectorAll('[data-prep]').forEach((cb) => {
      cb.onchange = () => {
        const max = d.conjuracao.preparadasMax;
        if (cb.checked && pc.magias.preparadas.length >= max && !pc.homebrew) {
          App.toast(`Você prepara no máximo ${max} magias por dia.`, 'erro');
          cb.checked = false;
          return;
        }
        App.commit('Preparar magia', (c) => {
          const p = c.personagens.find((x) => x.id === pc.id);
          p.magias.preparadas = cb.checked ? p.magias.preparadas.concat([cb.dataset.prep]) : p.magias.preparadas.filter((x) => x !== cb.dataset.prep);
        });
      };
    });
    el.querySelectorAll('[data-ver-magia]').forEach((b) => {
      b.onclick = () => {
        const m = magias.find((x) => x.id === b.dataset.verMagia);
        if (!m) return;
        const { esc } = U();
        App.drawer(U().nomeBi(m), `
          <p class="subtipo" style="font-style:italic;color:var(--ink-dim)">${m.circulo === 0 ? 'Truque' : m.circulo + 'º círculo'} de ${esc(m.escola || '')}${m.ritual ? ' (ritual)' : ''}</p>
          <p><b>Tempo:</b> ${esc(m.tempo || '')} · <b>Alcance:</b> ${esc(m.alcance || '')}<br>
          <b>Componentes:</b> ${esc(m.componentes || '')}<br>
          <b>Duração:</b> ${esc(m.duracao || '')}${m.concentracao ? ' (concentração)' : ''}</p>
          <p>${esc(m.resumo || '')}</p>
          ${m.dano ? `<p><b>Dano:</b> ${esc(m.dano)}${m.salvaguarda ? ' · <b>Salvaguarda:</b> ' + esc(m.salvaguarda) : ''}</p>` : ''}
          ${m.emNivelSuperior ? `<p><b>Em nível superior:</b> ${esc(m.emNivelSuperior)}</p>` : ''}
          ${m.dano && /\d+d\d+/.test(m.dano) ? `<button class="btn" data-rolar="${m.dano.match(/\d+d\d+(?:\+\d+)?/)[0]}" data-rotulo="${esc(m.nome)}">${icon('d20')} Rolar dano</button>` : ''}`,
          (dr) => bindRolagens(dr, App));
      };
    });
  }

  // ===== Subtab: Inventário =====
  // Linha de "pacote" legada (save antigo com descrição "(a) X ou (b) Y") não é item contável.
  // O enxoval guiado só gera itens reais — a flag explícita basta; nada de heurística de string.
  function ehLinhaPacote(it) {
    return !!(it && it.pacote);
  }

  function subInventario(pc, d, App) {
    const { esc, tip } = U();
    const eq = D().equipamento || {};
    const m = pc.moedas || {};
    const totalPo = Math.round(((m.pc || 0) * 0.01 + (m.pp || 0) * 0.1 + (m.pe || 0) * 0.5 + (m.po || 0) + (m.pl || 0) * 10) * 10) / 10;
    return `
      <div class="grid-2">
        <div class="coluna">
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Equipamento</h3>
              <button class="btn btn-sm" id="inv-add">${icon('plus')} Adicionar</button></div>
            ${pc.equipamento.length ? `<table class="tabela"><tbody>
              ${pc.equipamento.map((it, i) => `<tr><td>${esc(it.nome)}</td><td style="width:70px">${ehLinhaPacote(it) ? '<span class="ajuda-inline" title="pacote inicial (não contável)">pacote</span>' : `<input type="number" data-inv-qtd="${i}" value="${it.qtd || 1}" min="0" style="min-height:34px;padding:4px 8px;text-align:center">`}</td><td style="width:44px"><button class="btn btn-sm btn-ghost" data-inv-del="${i}" aria-label="remover">${icon('trash')}</button></td></tr>`).join('')}
            </tbody></table>` : U().estadoVazio(icon('backpack'), 'Mochila vazia', 'Adicione itens ou reabra a criação para pegar o pacote da classe.')}
          </div>
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Armadura equipada ${tip('Muda sua CA automaticamente. Armadura pesada ignora DES; média soma até +2.')}</h3></div>
            <div class="linha">
              <select id="inv-arm" aria-label="Armadura" style="flex:1">
                <option value="">Sem armadura</option>
                ${(eq.armaduras || []).filter((a) => a.tipo !== 'escudo').map((a) => `<option value="${a.id}" ${pc.armadura.armaduraId === a.id ? 'selected' : ''}>${esc(a.nome)} (CA ${a.caBase}${a.somaDes ? '+DES' + (a.maxDes ? ' máx' + a.maxDes : '') : ''})</option>`).join('')}
              </select>
              <label class="linha" style="gap:var(--sp-2)"><input type="checkbox" id="inv-escudo" ${pc.armadura.escudo ? 'checked' : ''}> Escudo</label>
            </div>
            <p class="ajuda-inline">CA atual: <b>${d.ca}</b> (${esc(d.caFonte)})</p>
          </div>
        </div>
        <div class="coluna">
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Moedas ${tip('10 PC = 1 PP · 10 PP = 1 PO · 10 PO = 1 PL. Eletro (PE) vale 5 PP.')}</h3><span class="conta">≈ ${totalPo} po</span></div>
            <div class="linha" style="gap:var(--sp-2);flex-wrap:wrap">
              ${['pc', 'pp', 'pe', 'po', 'pl'].map((mo) => `<label class="linha" style="gap:var(--sp-1);margin:0"><span class="rotulo" style="margin:0${mo === 'po' ? ';color:var(--accent)' : ''}">${mo.toUpperCase()}</span><input type="number" data-moeda="${mo}" value="${m[mo] || 0}" min="0" style="width:64px;min-height:34px;text-align:center"></label>`).join('')}
            </div>
          </div>
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Armas de referência ${tip('Tabela SRD — o dano soma FOR (corpo a corpo) ou DES (distância/acuidade).')}</h3></div>
            <table class="tabela"><thead><tr><th>Arma</th><th>Dano</th><th></th></tr></thead><tbody>
              ${(eq.armas || []).slice(0, 12).map((a) => {
                const usaDes = (a.propriedades || []).some((p) => /acuidade/i.test(p)) || a.tipo === 'distancia' || a.tipo === 'à distância';
                const modAtq = usaDes ? Math.max(d.mods.des, d.mods.for) : d.mods.for;
                const dmgBase = (a.dano.match(/\d+d\d+/) || ['1d6'])[0];
                return `<tr><td>${esc(a.nome)}</td><td>${esc(a.dano)} ${esc(a.tipoDano || '')}</td>
                  <td class="linha" style="gap:4px">${btnRolar('atq ' + C().fmtMod(modAtq + d.prof), '1d20+' + (modAtq + d.prof), `data-rotulo="Ataque: ${esc(a.nome)}"`)}
                  ${btnRolar('dano', dmgBase + (modAtq >= 0 ? '+' + modAtq : String(modAtq)), `data-rotulo="Dano: ${esc(a.nome)}"`)}</td></tr>`;
              }).join('')}
            </tbody></table>
          </div>
        </div>
      </div>`;
  }
  function bindInventario(el, pc, d, App) {
    bindRolagens(el, App);
    el.querySelector('#inv-add').onclick = () => {
      App.modal(`
        <div class="modal-titulo"><h2>Adicionar item</h2></div>
        <label class="campo"><span class="rotulo">Nome</span><input type="text" id="ni-nome" list="ni-lista" placeholder="Corda de cânhamo (15 m)">
        <datalist id="ni-lista">${((D().equipamento || {}).itensGerais || []).map((i) => `<option value="${U().esc(i.nome)}">`).join('')}</datalist></label>
        <label class="campo"><span class="rotulo">Quantidade</span><input type="number" id="ni-qtd" value="1" min="1"></label>
        <div class="linha" style="justify-content:flex-end">
          <button class="btn" onclick="App.fecharModal()">Cancelar</button>
          <button class="btn btn-primary" id="ni-ok">Adicionar</button>
        </div>`, (m) => {
        m.querySelector('#ni-ok').onclick = () => {
          const nome = m.querySelector('#ni-nome').value.trim();
          if (!nome) { App.toast('Dê um nome ao item.', 'erro'); return; }
          const qtd = Math.max(1, parseInt(m.querySelector('#ni-qtd').value, 10) || 1);
          App.fecharModal();
          App.commit('Adicionar item', (c) => {
            c.personagens.find((x) => x.id === pc.id).equipamento.push({ nome, qtd });
          });
        };
      });
    };
    el.querySelectorAll('[data-inv-del]').forEach((b) => {
      b.onclick = () => App.commit('Remover item', (c) => {
        c.personagens.find((x) => x.id === pc.id).equipamento.splice(parseInt(b.dataset.invDel, 10), 1);
      });
    });
    el.querySelectorAll('[data-inv-qtd]').forEach((inp) => {
      inp.onchange = () => App.commit('Quantidade', (c) => {
        c.personagens.find((x) => x.id === pc.id).equipamento[parseInt(inp.dataset.invQtd, 10)].qtd = Math.max(0, parseInt(inp.value, 10) || 0);
      });
    });
    el.querySelectorAll('[data-moeda]').forEach((inp) => {
      inp.onchange = () => App.commit('Moedas', (c) => {
        c.personagens.find((x) => x.id === pc.id).moedas[inp.dataset.moeda] = Math.max(0, parseInt(inp.value, 10) || 0);
      });
    });
    el.querySelector('#inv-arm').onchange = (e) => App.commit('Armadura', (c) => {
      c.personagens.find((x) => x.id === pc.id).armadura.armaduraId = e.target.value || null;
    });
    el.querySelector('#inv-escudo').onchange = (e) => App.commit('Escudo', (c) => {
      c.personagens.find((x) => x.id === pc.id).armadura.escudo = e.target.checked;
    });
  }

  // ===== Subtab: História =====
  function subHistoria(pc, d, App) {
    const { esc } = U();
    const ant = pc.identidade.antecedente ? C().getAntecedente(pc.identidade.antecedente) : null;
    const h = pc.historia;
    return `
      <div class="grid-2">
        <div class="coluna">
          <div class="card card--compacto">
            <div class="card-titulo"><h3>${ant ? esc(U().nomeBi(ant)) : 'Sem antecedente'}</h3></div>
            ${ant ? `<p style="margin:0 0 var(--sp-2);font-size:.9rem;color:var(--ink-dim)">${esc(ant.descricao || '')}</p><p style="margin:0;font-size:.9rem"><b>${esc(ant.caracteristica ? ant.caracteristica.nome : '')}:</b> ${esc(ant.caracteristica ? ant.caracteristica.resumo : '')}</p>` : ''}
          </div>
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Personalidade</h3></div>
            ${[['tracos', 'Traço'], ['ideais', 'Ideal'], ['vinculos', 'Vínculo'], ['defeitos', 'Defeito']].map(([k, r]) => `<p style="margin:2px 0;font-size:.9rem"><b>${r}:</b> ${esc((h[k] || [])[0] || '—')}</p>`).join('')}
          </div>
          ${reputacaoCard(pc, App, esc)}
        </div>
        <div class="coluna">
          <div class="card card--compacto">
            <div class="card-titulo"><h3>História</h3></div>
            <textarea data-hist-back rows="8">${esc(h.backstory || '')}</textarea>
          </div>
          <div class="card card--compacto">
            <div class="card-titulo"><h3>Anotações</h3></div>
            <textarea data-hist-notas rows="6" placeholder="NPCs que conheci, dívidas, pistas...">${esc(pc.anotacoes || '')}</textarea>
          </div>
        </div>
      </div>`;
  }
  // Card read-only de reputação com facções (§ roadmap #3). O valor é definido
  // pelo mestre no editor de facção; aqui o jogador apenas consulta.
  function reputacaoCard(pc, App, esc) {
    const c = App.state.campanha;
    const faccoes = (c && c.faccoes || []).filter((f) => f.reputacao && f.reputacao[pc.id] != null && f.reputacao[pc.id] !== 0);
    if (!faccoes.length) return '';
    const rotulo = (v) => {
      v = +v || 0;
      if (v <= -60) return ['Inimigo jurado', 'badge-cond'];
      if (v <= -20) return ['Hostil', 'badge-cond'];
      if (v < 20) return ['Neutro', ''];
      if (v < 60) return ['Amigável', 'badge-acento'];
      return ['Aliado', 'badge-acento'];
    };
    return `<div class="card card--compacto"><div class="card-titulo"><h3>Reputação com facções</h3></div>
      ${faccoes.map((f) => {
        const v = parseInt(f.reputacao[pc.id], 10) || 0;
        const [txt, cls] = rotulo(v);
        return `<div class="linha" style="justify-content:space-between;padding:3px 0">
          <span>${esc(f.nome)}</span>
          <span class="badge ${cls}">${v > 0 ? '+' + v : v} · ${txt}</span></div>`;
      }).join('')}
      <p class="ajuda-inline">Definido pelo mestre. Vai de −100 (inimigo jurado) a +100 (aliado de confiança).</p></div>`;
  }

  function bindHistoria(el, pc, d, App) {
    const back = el.querySelector('[data-hist-back]');
    back.onchange = () => App.commit('Editar história', (c) => {
      c.personagens.find((x) => x.id === pc.id).historia.backstory = back.value;
    });
    const notas = el.querySelector('[data-hist-notas]');
    notas.onchange = () => App.commit('Editar anotações', (c) => {
      c.personagens.find((x) => x.id === pc.id).anotacoes = notas.value;
    });
  }

  // ===== Subtab: Aparência =====
  // (Subtab "Aparência" removida — avatares agora são só iniciais.)

  // ===== Impressão dedicada (§12/§20 — fallback de PDF) =====
  function fichaImpressao(pc, d) {
    const { esc } = U();
    const raca = d.raca;
    const cl = d.classePrimaria;
    const magias = (D().magias || []);
    const todasPericias = (D().pericias || []);
    const NA = C().NOME_ATRIBUTO;
    const fm = C().fmtMod;
    const ATR = C().ATRIBUTOS;
    // IDs → nomes (o wizard grava ids; a folha mostra nomes, como a aba História).
    const antObj = pc.identidade.antecedente ? C().getAntecedente(pc.identidade.antecedente) : null;
    const antNome = antObj ? U().nomeBi(antObj) : (pc.identidade.antecedente || '—');
    const alinObj = (D().alinhamentos || []).find((al) => al.id === pc.identidade.alinhamento);
    const alinNome = alinObj ? alinObj.nome : (pc.identidade.alinhamento || '—');

    // Classe e nível por extenso (multiclasse)
    const classeNivel = (pc.classes || []).map((e) => {
      const c = C().getClasse(e.classe);
      return (c ? c.nome : e.classe) + ' ' + (e.nivel || 1);
    }).join(' / ') || '—';

    // Perícias: TODAS listadas, marcando proficiência (como na ficha oficial)
    const linhasPericia = todasPericias.map((p) => {
      const prof = d.proficientes.includes(p.id);
      const val = d.pericias[p.id];
      return `<div class="pf-lin${prof ? ' pf-lin-prof' : ''}"><span class="pf-bola${prof ? ' on' : ''}"></span>`
        + `<span class="pf-val">${val != null ? fm(val) : '—'}</span>`
        + `<span class="pf-nome">${prof ? '<b>' + esc(p.nome) + '</b>' : esc(p.nome)} <em>(${p.atributo.toUpperCase()})</em></span></div>`;
    }).join('');

    // Salvaguardas: todas as seis, marcando proficiência
    const linhasSave = ATR.map((a) => {
      const prof = d.savesProf.includes(a);
      return `<div class="pf-lin"><span class="pf-bola${prof ? ' on' : ''}"></span>`
        + `<span class="pf-val">${fm(d.saves[a])}</span>`
        + `<span class="pf-nome">${esc(NA[a])}</span></div>`;
    }).join('');

    // Blocos de atributo (valor grande + modificador)
    const blocosAtr = ATR.map((a) => `
      <div class="atr-bloco">
        <div class="atr-nome">${esc(NA[a])}</div>
        <div class="atr-mod">${fm(d.mods[a])}</div>
        <div class="atr-val">${d.atributos[a]}</div>
      </div>`).join('');

    // Magias agrupadas por círculo (0 = truques, 1..9)
    const idsVistos = new Set();
    const todasMagias = [];
    [...(pc.magias.conhecidas || []), ...(d.magiasBonus || [])].forEach((id) => {
      if (idsVistos.has(id)) return;
      idsVistos.add(id);
      const m = magias.find((x) => x.id === id);
      if (m) todasMagias.push(m);
    });
    let blocoMagias = '';
    if (d.conjuracao && todasMagias.length) {
      const porCirculo = {};
      todasMagias.forEach((m) => { const nv = (m.circulo != null ? m.circulo : 0); (porCirculo[nv] = porCirculo[nv] || []).push(m); });
      const slots = d.conjuracao.slots || [];
      const circulos = Object.keys(porCirculo).map(Number).sort((a, b) => a - b);
      blocoMagias = `
        <div class="pf-secao pf-magias">
          <div class="pf-secao-tit">Magias</div>
          <div class="mg-cab">
            <span><b>Habilidade-chave:</b> ${esc((NA[d.conjuracao.atributo] || d.conjuracao.atributo))}</span>
            <span><b>CD do TR:</b> ${d.conjuracao.cd}</span>
            <span><b>Bônus de ataque:</b> ${fm(d.conjuracao.ataque)}</span>
          </div>
          ${circulos.map((nv) => {
            const nome = nv === 0 ? 'Truques' : `${nv}º Círculo`;
            const tot = nv > 0 && slots[nv - 1] ? ` <span class="mg-slots">(${slots[nv - 1]} espaços)</span>` : '';
            return `<div class="mg-circulo"><div class="mg-circulo-tit">${nome}${tot}</div>`
              + porCirculo[nv].map((m) => `<div class="mg-item">${esc(m.nome)}</div>`).join('')
              + `</div>`;
          }).join('')}
        </div>`;
    }

    // História / personalidade
    const h = pc.historia || {};
    const linhaTexto = (rot, arr) => {
      const v = Array.isArray(arr) ? (arr[0] || '') : (arr || '');
      return v ? `<div class="pf-txt"><b>${rot}:</b> ${esc(v)}</div>` : '';
    };

    // Idiomas e proficiências
    const idiomas = (pc.idiomas || []).join(', ');
    const profExtras = [];
    if (d.profExtras) {
      if (d.profExtras.armaduras && d.profExtras.armaduras.length) profExtras.push('Armaduras: ' + d.profExtras.armaduras.join(', '));
      if (d.profExtras.armas && d.profExtras.armas.length) profExtras.push('Armas: ' + d.profExtras.armas.join(', '));
      if (d.profExtras.ferramentas && d.profExtras.ferramentas.length) profExtras.push('Ferramentas: ' + d.profExtras.ferramentas.join(', '));
    }

    // Moedas
    const moedas = ['pl', 'po', 'pe', 'pp', 'pc'].map((m) => `${pc.moedas[m] || 0} ${m.toUpperCase()}`).join(' · ');

    return `
      <div class="print-ficha so-imprimir">

        <!-- Cabeçalho -->
        <div class="pf-cabecalho">
          <div class="pf-nome-grande">
            <div class="pf-rot">Nome do Personagem</div>
            <div class="pf-nome-txt">${esc(pc.identidade.nome || 'Personagem')}</div>
          </div>
          <div class="pf-ident">
            <div><span class="pf-rot">Classe e Nível</span><span class="pf-lin-val">${esc(classeNivel)}</span></div>
            <div><span class="pf-rot">Raça</span><span class="pf-lin-val">${raca ? esc(raca.nome) : '—'}</span></div>
            <div><span class="pf-rot">Antecedente</span><span class="pf-lin-val">${esc(antNome)}</span></div>
            <div><span class="pf-rot">Tendência</span><span class="pf-lin-val">${esc(alinNome)}</span></div>
            <div><span class="pf-rot">Jogador</span><span class="pf-lin-val">${esc(pc.identidade.jogador || '—')}</span></div>
            <div><span class="pf-rot">Subclasse</span><span class="pf-lin-val">${d.subclassePrimaria ? esc(d.subclassePrimaria.nome) : '—'}</span></div>
          </div>
        </div>

        <!-- Corpo em 3 colunas -->
        <div class="pf-grade">

          <!-- COLUNA 1: atributos, salvaguardas, perícias -->
          <div class="pf-col pf-col1">
            <div class="pf-atributos">${blocosAtr}</div>
            <div class="pf-secao">
              <div class="pf-secao-tit">Testes de Resistência</div>
              ${linhasSave}
            </div>
            <div class="pf-secao">
              <div class="pf-secao-tit">Perícias</div>
              ${linhasPericia}
            </div>
            <div class="pf-passiva"><b>${d.percepcaoPassiva}</b> Sabedoria Passiva (Percepção)</div>
          </div>

          <!-- COLUNA 2: combate, equipamento -->
          <div class="pf-col pf-col2">
            <div class="pf-combate">
              <div class="pf-cx"><div class="pf-cx-val">${d.ca}</div><div class="pf-cx-rot">Classe de Armadura</div></div>
              <div class="pf-cx"><div class="pf-cx-val">${fm(d.iniciativa)}</div><div class="pf-cx-rot">Iniciativa</div></div>
              <div class="pf-cx"><div class="pf-cx-val">${d.deslocamento}m</div><div class="pf-cx-rot">Deslocamento</div></div>
              <div class="pf-cx"><div class="pf-cx-val">+${d.prof}</div><div class="pf-cx-rot">Proficiência</div></div>
            </div>
            <div class="pf-pv">
              <div class="pf-pv-linha"><b>Pontos de Vida</b><span>${pc.pv.atual != null ? pc.pv.atual : d.pvMax} / ${d.pvMax}</span></div>
              <div class="pf-pv-linha pf-pv-sub"><span>Dados de Vida</span><span>${(d.dadosVida || []).map((dv) => dv.total + dv.dado).join(', ') || '—'}</span></div>
              <div class="pf-pv-linha pf-pv-sub"><span>Testes contra a Morte</span><span>${(() => { const tm = pc.testesMorte || { sucessos: 0, falhas: 0 }; const dot = (n) => '●●●◯◯◯'.slice(3 - Math.max(0, Math.min(3, n)), 6 - Math.max(0, Math.min(3, n))); return dot(tm.sucessos) + ' / ' + dot(tm.falhas); })()}</span></div>
            </div>
            ${d.resistencias && d.resistencias.length ? `<div class="pf-secao"><div class="pf-secao-tit">Resistências</div><div class="pf-txt">${d.resistencias.map(esc).join(', ')}</div></div>` : ''}
            ${d.sentidos && d.sentidos.length ? `<div class="pf-secao"><div class="pf-secao-tit">Sentidos</div><div class="pf-txt">${d.sentidos.map(esc).join(', ')}</div></div>` : ''}
            <div class="pf-secao">
              <div class="pf-secao-tit">Equipamento</div>
              <div class="pf-txt">${(pc.equipamento || []).map((i) => esc(i.nome) + (!ehLinhaPacote(i) && i.qtd > 1 ? ' ×' + i.qtd : '')).join(' · ') || '—'}</div>
              <div class="pf-txt pf-moedas">${moedas}</div>
            </div>
          </div>

          <!-- COLUNA 3: personalidade, história -->
          <div class="pf-col pf-col3">
            <div class="pf-secao">
              <div class="pf-secao-tit">Personalidade</div>
              ${linhaTexto('Traços', h.tracos)}
              ${linhaTexto('Ideais', h.ideais)}
              ${linhaTexto('Vínculos', h.vinculos)}
              ${linhaTexto('Defeitos', h.defeitos)}
              ${!(h.tracos || [])[0] && !(h.ideais || [])[0] && !(h.vinculos || [])[0] && !(h.defeitos || [])[0] ? '<div class="pf-txt pf-vazio">—</div>' : ''}
            </div>
            <div class="pf-secao">
              <div class="pf-secao-tit">Idiomas e Proficiências</div>
              <div class="pf-txt">${idiomas ? esc(idiomas) : ''}${idiomas && profExtras.length ? ' · ' : ''}${profExtras.map(esc).join(' · ') || (idiomas ? '' : '—')}</div>
            </div>
            ${h.backstory ? `<div class="pf-secao"><div class="pf-secao-tit">História</div><div class="pf-txt pf-historia">${esc(h.backstory)}</div></div>` : ''}
          </div>
        </div>

        ${blocoMagias}

        <p class="print-rodape">Gerado pelo Grimório · SRD 5.1 · CC-BY-4.0</p>
      </div>`;
  }


  // ===== Tela =====
  g.DND.telas = g.DND.telas || {};
  g.DND.telas.ficha = {
    titulo: 'Ficha',
    render(el, App) {
      const { esc } = U();
      const c = App.state.campanha;
      const pc = pcOuVazio(App);
      if (!pc) {
        el.innerHTML = U().estadoVazio(icon('wizard'), 'Nenhum personagem ainda', 'Crie seu primeiro herói — o modo Guiado te leva pela mão.',
          `<button class="btn btn-primary" onclick="App.navegar('criar')">${icon('plus')} Criar personagem</button>`);
        return;
      }
      const d = C().derivar(pc);
      const sub = App.state.params.sub || 'combate';
      // Sub-abas (Combate/Magias/Inventário/História) vivem na rail lateral e na tabbar mobile —
      // a tira duplicada sob o nome foi removida (toda navegação é pela barra lateral).
      el.innerHTML = `
        <div class="card ficha-cab linha nao-imprimir" style="justify-content:space-between;margin-bottom:var(--sp-3);flex-wrap:wrap;gap:var(--sp-3)">
          <div class="linha" style="gap:var(--sp-3)">
            <span class="avatar-aro">${g.DND.avatar.iniciais(pc.identidade.nome, 56, { spriteId: pc.spriteId || g.DND_DATA.spriteRetratoPC(d.classePrimaria && d.classePrimaria.id, d.raca && d.raca.id) })}</span>
            <div>
              <p class="hc-nome">${esc(pc.identidade.nome || 'Sem nome')}</p>
              <div class="hc-sub">${d.raca ? `<span>${g.DND.icons.raca(d.raca.id)} ${esc(d.raca.nome)}</span>` : ''}${d.classePrimaria ? `<span>${g.DND.icons.classe(d.classePrimaria.id)} ${esc(d.classePrimaria.nome)}</span>` : ''}<span>nível ${d.nivelTotal}</span><span class="badge badge-acento" title="Bônus de proficiência">prof. +${d.prof}</span></div>
            </div>
          </div>
          <div class="linha" style="gap:var(--sp-2)">
            ${c.personagens.length > 1 ? `<select id="troca-pc" aria-label="Trocar personagem" style="width:auto">${c.personagens.map((p) => `<option value="${p.id}" ${p.id === pc.id ? 'selected' : ''}>${esc(p.identidade.nome || '(sem nome)')}</option>`).join('')}</select>` : ''}
            <button class="btn btn-sm" onclick="window.print()">${icon('print')} Ficha em PDF</button>
            <button class="btn btn-sm" onclick="App.abrirSaveHub()">${icon('save')} Salvar / Carregar</button>
            <button class="btn btn-sm btn-danger" id="pc-apagar">${icon('trash',{label:'Apagar'})}</button>
          </div>
        </div>
        <div id="ficha-corpo" class="nao-imprimir"></div>
        ${fichaImpressao(pc, d)}`;
      const corpo = el.querySelector('#ficha-corpo');
      const mapa = {
        combate: [subCombate, bindCombate],
        inventario: [subInventario, bindInventario], historia: [subHistoria, bindHistoria],
      };
      // 'magias' foi dobrada em Combate (conjuradores) — redireciona saves/atalhos antigos.
      const [renderFn, bindFn] = mapa[sub] || mapa.combate;
      corpo.innerHTML = renderFn(pc, d, App);
      bindFn(corpo, pc, d, App);
      const troca = el.querySelector('#troca-pc');
      if (troca) troca.onchange = () => { App.state.pcAtualId = troca.value; App.renderConteudo(); };
      el.querySelector('#pc-apagar').onclick = () => App.confirmar('Apagar personagem',
        `Apagar "${pc.identidade.nome || 'sem nome'}" para sempre? Exporte antes se quiser backup.`, () => {
          App.commit('Apagar personagem', (cc) => {
            cc.personagens = cc.personagens.filter((p) => p.id !== pc.id);
          });
          App.state.pcAtualId = null;
        }, 'Apagar');
    },
  };
  g.DND.sheetUI = { dialogoDetalheSubclasse };
})(typeof window !== 'undefined' ? window : globalThis);
