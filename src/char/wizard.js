/* Criação de personagem (§9): modo Guiado (wizard passo a passo com
   explicações) + modo Livre (tudo numa tela), estado compartilhado (draft).
   Só entra na campanha ao concluir (commit único → undo limpo). */
(function (g) {
  'use strict';
  if (typeof document === 'undefined') return;
  g.DND = g.DND || {};
  const U = () => g.DND.ui;
  const C = () => g.DND.calc;
  const S = () => g.DND.state;
  const D = () => g.DND_DATA || {};

  let draft = null;       // PC em edição (não commitado)
  let modo = 'guiado';    // 'guiado' | 'livre'
  let passo = 0;
  let rolagens4d6 = null; // [{total, detalhe}] para o método 4d6
  let magiaFoco = null;   // magia em exibição no painel de detalhe do passo Magias
  let magiaBusca = '';    // filtro de texto do passo Magias
  let magiaCirc = null;   // filtro de círculo (null = todos)
  let lojaCat = 'armas';  // categoria ativa da loja de equipamento
  let lojaBusca = '';     // filtro de texto da loja

  const PASSOS = [
    { id: 'raca', rotulo: 'Raça' },
    { id: 'classe', rotulo: 'Classe' },
    { id: 'atributos', rotulo: 'Atributos' },
    { id: 'antecedente', rotulo: 'Antecedente' },
    { id: 'equipamento', rotulo: 'Equipamento' },
    { id: 'magias', rotulo: 'Magias' },
    { id: 'historia', rotulo: 'História' },
    { id: 'revisao', rotulo: 'Revisão' },
  ];

  function racas() { const r = D().racas; return Array.isArray(r) ? r : Object.values(r || {}); }
  function classesLista() { return Object.values(D().classes || {}); }
  function antecedentes() { const a = D().antecedentes; return Array.isArray(a) ? a : Object.values(a || {}); }
  function classeDraft() { return draft.classes[0] ? C().getClasse(draft.classes[0].classe) : null; }
  function ehConjurador() {
    const cl = classeDraft();
    if (!cl || !cl.conjuracao) return false;
    return (draft.classes[0].nivel || 1) >= (cl.conjuracao.inicioNivel || 1);
  }

  function garantirDraft() {
    if (!draft) {
      draft = S().novoPersonagem();
      draft.classes = [];
      draft.racas = [];
    }
    return draft;
  }

  function rerender(App) { App.renderConteudo(); } // só o conteúdo — o wizard vive na mesma tela/papel (sem reload)

  // Master-detail: lista de seleção à esquerda (chips no mobile) + painel dinâmico.
  // O bind de cada passo continua ligando por [data-<attr>] — só o layout mudou.
  function masterDetail(o) {
    const ativo = o.itens.find((i) => i.id === o.ativoId) || null;
    return `<div class="wz-master">
      <div class="wz-lista" aria-label="${o.rotulo || 'Opções'}">
        ${o.itens.map((i) => `<button class="wz-item" aria-pressed="${i.id === o.ativoId}" data-${o.attr}="${i.id}">${o.renderItem(i)}</button>`).join('')}
      </div>
      <div class="wz-detalhe">${ativo ? o.renderDetalhe(ativo) : (o.vazio || '')}</div>
    </div>`;
  }

  // Retrato de uma RAÇA: 1º um retrato dedicado raca-<id> (lote de raças);
  // 2º o combo com a classe já escolhida; 3º qualquer pc-<classe>-<raca> daquela raça.
  function retratoDaRaca(racaId) {
    const dd = g.DND_DATA || {};
    if (!dd.spritesIds) return null;
    const ids = dd.spritesIds();
    if (ids.indexOf('raca-' + racaId) >= 0) return 'raca-' + racaId;
    const clId = draft.classes[0] && draft.classes[0].classe;
    if (clId && ids.indexOf('pc-' + clId + '-' + racaId) >= 0) return 'pc-' + clId + '-' + racaId;
    return ids.find((k) => k.indexOf('pc-') === 0 && k.split('-').slice(2).join('-') === racaId) || null;
  }

  // Gera nome coerente com a raça do draft (usado pelo topo persistente).
  function gerarNomePelaRaca(App) {
    const rng = g.DND.prng.liveRng();
    const tab = (D().tabelas || {}).nomes || {};
    const mapa = { anao: 'anao', elfo: 'elfo', 'meio-elfo': 'elfo', halfling: 'halfling', humano: 'humano', 'meio-orc': 'orc', draconato: 'draconato', tiefling: 'tiefling', gnomo: 'gnomo' };
    const cultura = tab[mapa[draft.racas[0]] || 'humano'] || tab.humano;
    if (!cultura) { App.toast('Tabelas de nomes indisponíveis.', 'erro'); return false; }
    const genero = draft.aparencia.rosto === 'fem' ? 'fem' : 'masc';
    draft.identidade.nome = (rng.pick(cultura[genero] || cultura.masc) + ' ' + rng.pick(cultura.familia || [''])).trim();
    return true;
  }

  // ===================== PASSOS DO GUIADO =====================

  function passoRaca(App) {
    const { esc, tip } = U();
    const asiTxt = (r) => Object.entries(r.asi || {}).map(([k, v]) => k.toUpperCase() + ' +' + v).join(', ') || 'à escolha';
    return `
      <p class="ajuda-inline" style="margin-bottom:var(--sp-3)">A raça define traços natos: bônus de atributo, deslocamento, visão no escuro e habilidades como resistências. ${tip('Não existe escolha errada — os bônus de atributo é que combinam melhor com certas classes (ex.: +2 DES favorece ladinos).')}</p>
      ${masterDetail({
        itens: racas(), ativoId: draft.racas[0] || null, attr: 'raca', rotulo: 'Raças',
        renderItem: (r) => `${g.DND.icons.raca(r.id)} ${esc(r.nome)}<span class="wz-item-sub">${esc(asiTxt(r))}</span>`,
        vazio: U().estadoVazio('🧝', 'Escolha uma raça', 'Selecione na lista ao lado para ver os traços, bônus e a aparência.'),
        renderDetalhe: (r) => `<div class="card">
          <div class="wz-detalhe-cab">
            <span aria-hidden="true" style="flex-shrink:0">${g.DND.avatar.iniciais(r.nome, 192, { spriteId: retratoDaRaca(r.id) })}</span>
            <div style="flex:1;min-width:200px">
              <h2 style="margin:0 0 4px">${esc(U().nomeBi(r))}</h2>
              <p style="color:var(--ink-dim);margin:0 0 8px">${esc(r.descricaoCurta || '')}</p>
              <p style="margin:0">
                <span class="badge badge-acento">${esc(asiTxt(r))}</span>
                <span class="badge">desloc. ${r.deslocamento} m</span>
                ${r.visaoEscuro ? `<span class="badge">visão no escuro ${r.visaoEscuro} m</span>` : '<span class="badge">sem visão no escuro</span>'}
                <span class="badge">${esc((r.idiomas || []).join(', ') || '—')}</span>
              </p>
            </div>
          </div>
          <div class="rotulo-bloco">Traços raciais</div>
          ${(r.tracos || []).map((t) => `<div class="wz-traco"><b>${esc(t.nome)}.</b><p>${esc(t.resumo)}</p></div>`).join('') || '<p class="ajuda-inline">—</p>'}
          ${draft.racas[0] === r.id && draft.asiRacialEscolha ? `<p class="ajuda-inline">Bônus à escolha aplicado em DES e CON (+1/+1) — ajuste depois no modo Livre, se quiser.</p>` : ''}
        </div>`,
      })}`;
  }
  function bindRaca(el, App) {
    el.querySelectorAll('[data-raca]').forEach((b) => {
      b.onclick = () => {
        draft.racas = [b.dataset.raca];
        const r = C().getRaca(b.dataset.raca);
        // Meio-elfo: escolha de +1/+1 — inicial simples (DES/CON); editável no Livre.
        draft.asiRacialEscolha = r && r.asiEscolha ? { des: 1, con: 1 } : null;
        rerender(App);
      };
    });
  }

  function qtdOpcoesNoNivel(oi, nivel) {
    if (!oi) return 0;
    if (!Array.isArray(oi.escolheQtd)) return oi.escolheQtd || 0;
    let q = 0;
    for (let i = 0; i < nivel && i < oi.escolheQtd.length; i++) if (oi.escolheQtd[i] != null) q = oi.escolheQtd[i];
    return q;
  }

  function passoClasse(App) {
    const { esc, tip } = U();
    const sel = draft.classes[0];
    const nomesPer = (ids) => (ids || []).map((p) => { const pp = (D().pericias || []).find((x) => x.id === p); return pp ? pp.nome : p; });
    return `
      <p class="ajuda-inline" style="margin-bottom:var(--sp-3)">A classe é a profissão do herói — define o que você faz em combate, seus pontos de vida e se conjura magias. ${tip('Para a primeira vez: Guerreiro é direto, Clérigo cura e luta, Mago tem o maior arsenal de magias (mas é frágil).')}</p>
      ${masterDetail({
        itens: classesLista(), ativoId: sel ? sel.classe : null, attr: 'classe', rotulo: 'Classes',
        renderItem: (c) => `${g.DND.icons.classe(c.id)} ${esc(c.nome)}<span class="wz-item-sub">d${c.dadoVida} PV · ${c.conjuracao ? 'conjurador' : 'marcial'}</span>`,
        vazio: U().estadoVazio('⚔️', 'Escolha uma classe', 'Selecione na lista ao lado para ver o papel, as habilidades e as subclasses.'),
        renderDetalhe: (c) => {
          const feats = (c.features || []).filter((f) => f.nivel <= 3);
          const eSel = sel && sel.classe === c.id;
          return `<div class="card">
            <div class="wz-detalhe-cab">
              <span aria-hidden="true" style="flex-shrink:0">${g.DND.avatar.iniciais(c.nome, 192, { spriteId: g.DND_DATA.spriteRetratoPC(c.id, draft.racas[0] || null) })}</span>
              <div style="flex:1;min-width:200px">
                <h2 style="margin:0 0 4px">${esc(U().nomeBi(c))}</h2>
                <p style="color:var(--ink-dim);margin:0 0 8px">${esc(c.descricaoCurta || '')}</p>
                <p style="margin:0">
                  <span class="badge badge-acento">d${c.dadoVida} de vida</span>
                  <span class="badge">${c.conjuracao ? 'conjurador (' + (c.conjuracao.atributo || '').toUpperCase() + ')' : 'marcial'}</span>
                  <span class="badge">salvaguardas ${(c.salvaguardas || []).map((s) => s.toUpperCase()).join(' + ')}</span>
                </p>
              </div>
            </div>
            <div class="wz-traco"><b>Perícias.</b><p>Escolhe ${c.pericias ? c.pericias.escolhe : 0} entre: ${esc(nomesPer(c.pericias && c.pericias.de).join(', '))}.</p></div>
            <div class="wz-traco"><b>Proficiências.</b><p>${esc([(c.armaduras || []).join(', '), (c.armas || []).join(', ')].filter(Boolean).join(' · ') || '—')}</p></div>
            ${feats.length ? `<div class="rotulo-bloco" style="margin-top:var(--sp-3)">O que você ganha cedo (nv 1–3)</div>
              ${feats.map((f) => `<div class="wz-traco"><b>${esc(f.nome)}</b> <span class="f-nv">(nv ${f.nivel})</span><p>${esc(f.resumo)}</p></div>`).join('')}` : ''}
            ${eSel ? `
            <hr>
            <div class="linha">
              ${U().campo('Nível inicial', `<input type="number" id="cl-nivel" min="1" max="20" value="${sel.nivel || 1}" style="width:90px">`, 'Comece no 1 se for sua primeira vez.')}
            </div>
            <div id="cl-sub"></div>` : `<p class="ajuda-inline" style="margin-top:var(--sp-2)">Clique no item da lista para escolher esta classe.</p>`}
          </div>`;
        },
      })}`;
  }
  function bindClasse(el, App) {
    el.querySelectorAll('[data-classe]').forEach((b) => {
      b.onclick = () => {
        const atual = draft.classes[0];
        draft.classes = [{ classe: b.dataset.classe, nivel: atual ? atual.nivel : 1, subclasse: null }];
        draft.pericias = [];
        rerender(App);
      };
    });
    const nv = el.querySelector('#cl-nivel');
    if (nv) nv.onchange = () => {
      draft.classes[0].nivel = Math.max(1, Math.min(20, parseInt(nv.value, 10) || 1));
      rerender(App);
    };
    const cl = classeDraft();
    const sub = el.querySelector('#cl-sub');
    if (cl && sub) {
      const subs = C().subclassesDe(cl);
      const nivelSub = subs.length ? (subs[0].nivelEscolha || 3) : 3;
      if ((draft.classes[0].nivel || 1) >= nivelSub && subs.length) {
        // Seleção explícita (nível inicial já dá acesso à subclasse).
        const { esc, nomeBi } = U();
        sub.innerHTML = `<p><b>Subclasse</b> <span class="badge">nível ${nivelSub}+</span> — escolha uma:</p>
          <div class="coluna" style="gap:var(--sp-2)">${subs.map((sc) => `
            <button class="btn ${draft.classes[0].subclasse === sc.id ? 'btn-primary' : ''}" data-sub="${sc.id}" style="text-align:left;display:block">
              <b>${esc(nomeBi(sc))}</b><br>
              <span class="ajuda-inline">${(sc.features || []).filter((f) => f.nivel <= (draft.classes[0].nivel || 1)).map((f) => esc(f.nome)).join(' · ') || ''}</span>
            </button>`).join('')}</div>
          ${!draft.classes[0].subclasse ? '<p class="estado-erro" style="margin-top:var(--sp-2)">Escolha uma subclasse para continuar.</p>' : ''}
          ${(() => {
            const scSel = subs.find((x) => x.id === draft.classes[0].subclasse);
            const oi = scSel && scSel.opcoesInternas;
            const nv = draft.classes[0].nivel || 1;
            const qtd = oi ? qtdOpcoesNoNivel(oi, nv) : 0;
            if (!oi || qtd < 1) return '';
            draft.escolhasSubclasse = draft.escolhasSubclasse || {};
            const escolhidas = draft.escolhasSubclasse[oi.categoria] || [];
            const { esc } = U();
            return `<div style="margin-top:var(--sp-3)"><p><b>${esc(scSel.nome)}</b> — escolha ${qtd} ${esc(oi.rotulo)}:
              <span class="badge">${escolhidas.length}/${qtd}</span></p>
              <div class="coluna" style="gap:var(--sp-2)">${(oi.opcoes || []).map((op) => `
                <button class="btn ${escolhidas.includes(op.id) ? 'btn-primary' : ''}" data-opcao-interna="${op.id}" style="text-align:left;display:block">
                  <b>${esc(op.nome)}</b>${op.dado ? ' <span class="badge">' + op.dado + '</span>' : ''}<br>
                  <span class="ajuda-inline">${esc(op.resumo || '')}</span>
                </button>`).join('')}</div></div>`;
          })()}`;
        sub.querySelectorAll('[data-opcao-interna]').forEach((b) => {
          b.onclick = () => {
            const scSel = subs.find((x) => x.id === draft.classes[0].subclasse);
            const oi = scSel && scSel.opcoesInternas;
            if (!oi) return;
            const qtd = qtdOpcoesNoNivel(oi, draft.classes[0].nivel || 1);
            draft.escolhasSubclasse = draft.escolhasSubclasse || {};
            const arr = draft.escolhasSubclasse[oi.categoria] = draft.escolhasSubclasse[oi.categoria] || [];
            const id = b.dataset.opcaoInterna;
            const i = arr.indexOf(id);
            if (i >= 0) arr.splice(i, 1);
            else {
              if (arr.length >= qtd) { App.toast(`Limite de ${qtd} ${oi.rotulo}. Desmarque uma para trocar.`, 'erro'); return; }
              arr.push(id);
            }
            rerender(App);
          };
        });
        sub.querySelectorAll('[data-sub]').forEach((b) => {
          b.onclick = () => {
            const sc = subs.find((x) => x.id === b.dataset.sub);
            if (!sc) return;
            // Abre o detalhe com Voltar/Confirmar antes de gravar (UX de seleção).
            if (g.DND.sheetUI && g.DND.sheetUI.dialogoDetalheSubclasse) {
              g.DND.sheetUI.dialogoDetalheSubclasse(cl, sc, {
                nivelAtual: draft.classes[0].nivel || 1,
                jaSelecionada: draft.classes[0].subclasse === sc.id,
                onConfirmar: (id) => { if (draft.classes[0].subclasse !== id) draft.escolhasSubclasse = {}; draft.classes[0].subclasse = id; rerender(App); },
              });
            } else {
              draft.classes[0].subclasse = b.dataset.sub; rerender(App);
            }
          };
        });
      } else {
        sub.innerHTML = subs.length
          ? `<p style="margin:8px 0 4px"><b>Subclasses</b> <span class="badge">escolha no nível ${nivelSub}</span></p>
             <p class="ajuda-inline">No nível ${nivelSub} você escolhe entre: ${subs.map((x) => `<span class="badge">${U().esc(x.nome)}</span>`).join(' ')}</p>`
          : `<p class="ajuda-inline">Esta classe não possui subclasses cadastradas.</p>`;
      }
    }
  }

  function passoAtributos(App) {
    const { esc, tip } = U();
    const met = draft.metodoAtributos || 'array';
    const metodos = [
      ['array', 'Padrão (Standard Array)', 'Distribua 15, 14, 13, 12, 10 e 8 — equilibrado e rápido.'],
      ['pointbuy', 'Compra de Pontos (27)', 'Monte valores de 8 a 15 gastando 27 pontos — controle total.'],
      ['4d6', 'Rolar 4d6 (descarta o menor)', 'Sorte pura: 6 rolagens, distribua como quiser.'],
      ['manual', 'Manual', 'Digite qualquer valor — para mesas com regras próprias.'],
    ];
    const raca = draft.racas[0] ? C().getRaca(draft.racas[0]) : null;
    const custoAtual = C().custoPointBuy(draft.atributos);
    // Card-guia do método ativo: explica COMO preencher, no lugar do tooltip escondido.
    const guia = {
      array: `<p style="margin:0 0 4px"><b>Como preencher:</b> distribua <b>15, 14, 13, 12, 10 e 8</b> entre os atributos — cada valor é usado exatamente uma vez. Coloque o 15 no atributo-chave da classe.</p><p class="ajuda-inline" id="array-aviso" style="margin:0"></p>`,
      pointbuy: `<p style="margin:0 0 4px"><b>Como preencher:</b> todos começam em 8; você tem <b>27 pontos</b> para subir valores até 15 (subir para 14 ou 15 custa 2 pontos por passo).</p>
        <p style="margin:0 0 2px"><span class="badge ${custoAtual != null && custoAtual <= 27 ? 'badge-ok' : 'badge-err'}">${custoAtual == null ? 'valores fora de 8–15' : custoAtual + ' / 27 pontos gastos'}</span></p>
        <div class="wz-orcamento" aria-hidden="true"><span style="width:${custoAtual == null ? 0 : Math.min(100, Math.round(custoAtual / 27 * 100))}%"></span></div>`,
      '4d6': `<p style="margin:0 0 6px"><b>Como preencher:</b> role 6 vezes 4d6 (descartando o menor dado) e distribua os resultados como quiser.</p>
        <div class="linha"><button class="btn" id="rolar-4d6">${icon('d20')} Rolar 6 × 4d6</button>${rolagens4d6 ? `<span>Resultados: <b>${rolagens4d6.join(', ')}</b> — distribua abaixo</span>` : ''}</div>`,
      manual: `<p class="ajuda-inline" style="margin:0"><b>Como preencher:</b> digite qualquer valor de 3 a 18 — para mesas com regras próprias ou personagens importados.</p>`,
    }[met];
    return `
      <p class="ajuda-inline" style="margin-bottom:var(--sp-3)">Os 6 atributos são a base de tudo. O que importa é o <b>modificador</b>: (valor − 10) ÷ 2. ${tip('Priorize o atributo-chave da classe: FOR/DES para marciais, INT para mago, SAB para clérigo/druida, CAR para bardo/bruxo/feiticeiro/paladino.')}</p>
      <div class="wz-metodos">
        ${metodos.map(([id, r, d2]) => `<button class="wz-metodo" aria-pressed="${met === id}" data-met="${id}"><b>${r}</b><span class="wz-item-sub">${esc(d2)}</span></button>`).join('')}
      </div>
      <div class="card" style="margin-bottom:var(--sp-3)">${guia}</div>
      <div class="grid-3">
        ${C().ATRIBUTOS.map((a) => {
          const base = draft.atributos[a];
          const bonusRacial = ((raca && raca.asi && raca.asi[a]) || 0) + ((draft.asiRacialEscolha && draft.asiRacialEscolha[a]) || 0);
          const final = base + bonusRacial;
          return `<div class="atributo-caixa">
            <div class="nome">${C().NOME_ATRIBUTO[a]}</div>
            <div class="modif">${C().fmtMod(C().mod(final))}</div>
            ${met === 'array'
              ? `<select data-attr="${a}" aria-label="${C().NOME_ATRIBUTO[a]}">${[15, 14, 13, 12, 10, 8].map((v) => `<option value="${v}" ${base === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`
              : met === '4d6' && rolagens4d6
                ? `<select data-attr="${a}" aria-label="${C().NOME_ATRIBUTO[a]}">${rolagens4d6.map((v) => `<option value="${v}" ${base === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`
                : `<input type="number" data-attr="${a}" min="${met === 'pointbuy' ? 8 : 3}" max="${met === 'pointbuy' ? 15 : 18}" value="${base}" aria-label="${C().NOME_ATRIBUTO[a]}" style="text-align:center">`}
            <div class="valor">final <b>${final}</b>${bonusRacial ? ` <span class="badge">+${bonusRacial} raça</span>` : ''}</div>
          </div>`;
        }).join('')}
      </div>`;
  }
  function bindAtributos(el, App) {
    el.querySelectorAll('[data-met]').forEach((b) => {
      b.onclick = () => {
        draft.metodoAtributos = b.dataset.met;
        if (b.dataset.met === 'array') {
          const arr = C().STANDARD_ARRAY;
          C().ATRIBUTOS.forEach((a, i) => { draft.atributos[a] = arr[i]; });
        } else if (b.dataset.met === 'pointbuy') {
          C().ATRIBUTOS.forEach((a) => { draft.atributos[a] = 8; });
        }
        rerender(App);
      };
    });
    if (!draft.metodoAtributos) draft.metodoAtributos = 'array';
    const r4 = el.querySelector('#rolar-4d6');
    if (r4) r4.onclick = () => {
      const rng = g.DND.prng.liveRng();
      rolagens4d6 = [];
      for (let i = 0; i < 6; i++) rolagens4d6.push(g.DND.dice.roll('4d6dl', { rng }).total);
      rolagens4d6.sort((a, b) => b - a);
      C().ATRIBUTOS.forEach((a, i) => { draft.atributos[a] = rolagens4d6[i]; });
      App.toast(icon('d20') + ' Rolado: ' + rolagens4d6.join(', '), 'dado');
      rerender(App);
    };
    el.querySelectorAll('[data-attr]').forEach((inp) => {
      inp.onchange = () => {
        const met = draft.metodoAtributos;
        let v = parseInt(inp.value, 10) || 8;
        v = Math.max(1, Math.min(30, v)); // faixa válida de atributo no 5e (o input aceita digitar qualquer coisa)
        if (met === 'pointbuy') {
          // Prevenção de erro (§7): não deixa estourar 27 nem sair de 8–15.
          v = Math.max(8, Math.min(15, v));
          const teste = Object.assign({}, draft.atributos, { [inp.dataset.attr]: v });
          const custo = C().custoPointBuy(teste);
          if (custo != null && custo > C().POINT_BUY_ORCAMENTO) {
            App.toast(`Isso custaria ${custo} pontos — o máximo é 27.`, 'erro');
            rerender(App);
            return;
          }
        }
        draft.atributos[inp.dataset.attr] = v;
        rerender(App);
      };
    });
    // Aviso de duplicata no standard array.
    const aviso = el.querySelector('#array-aviso');
    if (aviso && draft.metodoAtributos === 'array') {
      const vals = C().ATRIBUTOS.map((a) => draft.atributos[a]);
      const usados = {};
      vals.forEach((v) => { usados[v] = (usados[v] || 0) + 1; });
      const esperado = { 15: 1, 14: 1, 13: 1, 12: 1, 10: 1, 8: 1 };
      const dup = Object.entries(usados).filter(([v, n]) => n > (esperado[v] || 0));
      aviso.textContent = dup.length ? `Atenção: o valor ${dup[0][0]} está repetido — no Standard Array cada valor é usado uma vez.` : 'Cada valor (15, 14, 13, 12, 10, 8) deve ser usado exatamente uma vez.';
    }
  }

  function passoAntecedente(App) {
    const { esc, tip } = U();
    const cl = classeDraft();
    const ant = draft.identidade.antecedente ? C().getAntecedente(draft.identidade.antecedente) : null;
    const fixasAnt = ant ? ant.pericias || [] : [];
    const escolhe = cl ? cl.pericias.escolhe : 0;
    const opcoes = cl ? cl.pericias.de : [];
    const escolhidas = draft.pericias.filter((p) => opcoes.includes(p) && !fixasAnt.includes(p));
    const nomesPer = (ids) => (ids || []).map((p) => { const pp = (D().pericias || []).find((x) => x.id === p); return pp ? pp.nome : p; });
    return `
      <p class="ajuda-inline" style="margin-bottom:var(--sp-3)">O antecedente é a vida do herói antes da aventura — dá 2 perícias e tabelas de personalidade. ${tip('As perícias do antecedente somam-se às da classe. Perícia treinada = seu bônus de proficiência entra na rolagem.')}</p>
      ${masterDetail({
        itens: antecedentes(), ativoId: draft.identidade.antecedente || null, attr: 'ant', rotulo: 'Antecedentes',
        renderItem: (a) => `${esc(a.nome)}<span class="wz-item-sub">${esc(nomesPer(a.pericias).join(', '))}</span>`,
        vazio: U().estadoVazio('📜', 'Escolha um antecedente', 'Selecione na lista ao lado para ler a história completa, perícias e a característica especial.'),
        renderDetalhe: (a) => `<div class="card">
          <div class="card-titulo"><h3>${esc(U().nomeBi(a))}</h3><span class="conta">${a.origem === 'original' ? 'conteúdo original' : 'SRD'}</span></div>
          <p style="color:var(--ink-dim);margin:0 0 var(--sp-2)">${esc(a.descricao || '')}</p>
          <div class="wz-traco"><b>Perícias.</b><p>${esc(nomesPer(a.pericias).join(', ') || '—')}</p></div>
          ${a.ferramentas && a.ferramentas.length ? `<div class="wz-traco"><b>Ferramentas.</b><p>${esc(a.ferramentas.join(', '))}</p></div>` : ''}
          ${a.idiomasEscolha ? `<div class="wz-traco"><b>Idiomas.</b><p>${a.idiomasEscolha} à escolha</p></div>` : ''}
          ${a.caracteristica ? `<div class="wz-traco"><b>${esc(a.caracteristica.nome)}.</b><p>${esc(a.caracteristica.resumo)}</p></div>` : ''}
          ${a.equipamento && a.equipamento.length ? `<div class="wz-traco"><b>Equipamento.</b><p>${esc(a.equipamento.join(', '))}</p></div>` : ''}
        </div>`,
      })}
      ${cl ? `
      <div class="card" style="margin-top:var(--sp-3)">
        <h3>Perícias da classe ${tip('Sua classe deixa escolher ' + escolhe + ' perícias desta lista. As do antecedente já estão garantidas.')}</h3>
        <p class="ajuda-inline">Escolha ${escolhe} — selecionadas: ${escolhidas.length}/${escolhe}</p>
        <div class="linha">
          ${opcoes.map((p) => {
            const peri = (D().pericias || []).find((x) => x.id === p);
            const daAnt = fixasAnt.includes(p);
            const marcada = draft.pericias.includes(p);
            return `<button class="btn btn-sm ${marcada ? 'btn-primary' : ''}" data-per="${p}" ${daAnt ? 'disabled title="já garantida pelo antecedente"' : ''}>${peri ? esc(peri.nome) : p}${daAnt ? ' ✓' : ''}</button>`;
          }).join('')}
        </div>
      </div>` : '<p class="estado-erro">Escolha uma classe antes (passo anterior).</p>'}`;
  }
  function bindAntecedente(el, App) {
    el.querySelectorAll('[data-ant]').forEach((b) => {
      b.onclick = () => {
        const antAnterior = draft.identidade.antecedente ? C().getAntecedente(draft.identidade.antecedente) : null;
        if (antAnterior) draft.pericias = draft.pericias.filter((p) => !(antAnterior.pericias || []).includes(p));
        draft.identidade.antecedente = b.dataset.ant;
        const novo = C().getAntecedente(b.dataset.ant);
        for (const p of (novo && novo.pericias) || []) if (!draft.pericias.includes(p)) draft.pericias.push(p);
        rerender(App);
      };
    });
    const cl = classeDraft();
    el.querySelectorAll('[data-per]').forEach((b) => {
      b.onclick = () => {
        const p = b.dataset.per;
        const ant = draft.identidade.antecedente ? C().getAntecedente(draft.identidade.antecedente) : null;
        const fixas = ant ? ant.pericias || [] : [];
        if (draft.pericias.includes(p)) {
          draft.pericias = draft.pericias.filter((x) => x !== p);
        } else {
          const escolhidas = draft.pericias.filter((x) => cl.pericias.de.includes(x) && !fixas.includes(x));
          if (escolhidas.length >= cl.pericias.escolhe) {
            App.toast(`Sua classe permite só ${cl.pericias.escolhe} perícias — desmarque uma antes.`, 'erro');
            return;
          }
          draft.pericias.push(p);
        }
        rerender(App);
      };
    });
  }

  // ---- Equipamento: helpers de preço (1 po = 10 pp = 100 pc) ----
  function precoEmPC(preco) {
    const m = /^([\d.,]+)\s*(po|pp|pc)/i.exec(String(preco || '').trim());
    if (!m) return 0;
    const v = parseFloat(m[1].replace(',', '.'));
    return Math.round(v * (m[2].toLowerCase() === 'po' ? 100 : m[2].toLowerCase() === 'pp' ? 10 : 1));
  }
  function saldoPC() { const mo = draft.moedas || {}; return (mo.po || 0) * 100 + (mo.pp || 0) * 10 + (mo.pc || 0); }
  function gravarSaldoPC(pc) {
    draft.moedas.po = Math.floor(pc / 100);
    draft.moedas.pp = Math.floor((pc % 100) / 10);
    draft.moedas.pc = pc % 10;
  }
  function fmtPreco(pcTotal) {
    const po = Math.floor(pcTotal / 100), pp = Math.floor((pcTotal % 100) / 10), pc = pcTotal % 10;
    return [po ? po + ' po' : '', pp ? pp + ' pp' : '', pc ? pc + ' pc' : ''].filter(Boolean).join(' ') || '0 po';
  }
  // Catálogo da loja por categoria → itens uniformes {id, nome, stat, preco, tipoLoja}
  function itensLoja() {
    const eq = D().equipamento || {};
    const { esc } = U();
    if (lojaCat === 'armas') return (eq.armas || []).map((a) => ({ id: a.id, nome: a.nome, preco: a.preco, stat: `${a.dano || '—'} ${a.tipoDano || ''} · ${a.categoria}${(a.propriedades || []).length ? ' · ' + a.propriedades.join(', ') : ''}`, tipoLoja: 'arma' }));
    if (lojaCat === 'armaduras') return (eq.armaduras || []).map((a) => ({ id: a.id, nome: a.nome, preco: a.preco, stat: `CA ${a.caBase}${a.somaDes ? ' + DES' + (a.maxDes ? ' (máx ' + a.maxDes + ')' : '') : ''} · ${a.tipo}${a.furtividadeDesv ? ' · furtividade c/ desv.' : ''}`, tipoLoja: 'armadura' }));
    if (lojaCat === 'pacotes') return (eq.pacotes || []).map((p) => ({ id: p.id || p.nome, nome: p.nome, preco: p.preco, stat: (p.conteudo || []).slice(0, 4).join(', ') + ((p.conteudo || []).length > 4 ? '…' : ''), tipoLoja: 'pacote' }));
    return (eq.itensGerais || []).map((i) => ({ id: i.id, nome: i.nome, preco: i.preco, stat: (i.notas || '').slice(0, 70), tipoLoja: 'item' }));
  }
  function itemLojaHtml(it) {
    const { esc } = U();
    return `<div class="wz-loja-item"><div style="flex:1;min-width:0"><b>${esc(it.nome)}</b><span class="wz-item-sub">${esc(it.stat || '')}</span></div><span class="badge">${esc(it.preco || '—')}</span><button class="btn btn-sm" data-comprar="${esc(String(it.id))}" title="Comprar">${icon('plus', { label: 'Comprar ' + it.nome })}</button></div>`;
  }
  function lojaFiltrada() {
    const q = lojaBusca.trim().toLowerCase();
    return itensLoja().filter((i) => !q || i.nome.toLowerCase().includes(q));
  }

  // ---- Enxoval guiado: kit da classe + antecedente viram itens REAIS na mochila ----
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function catalogoRef(con) {
    const eq = D().equipamento || {};
    if (con.cat === 'arma') return (eq.armas || []).find((a) => a.id === con.id) || null;
    if (con.cat === 'armadura') return (eq.armaduras || []).find((a) => a.id === con.id) || null;
    if (con.cat === 'pacote') return (eq.pacotes || []).find((p) => p.id === con.id) || null;
    if (con.cat === 'item') return (eq.itensGerais || []).find((i) => i.id === con.id) || null;
    return null;
  }
  function armasDe(fil) {
    return ((D().equipamento || {}).armas || []).filter((a) => (!fil.categoria || a.categoria === fil.categoria) && (!fil.tipo || a.tipo === fil.tipo));
  }
  // Agrupa por (nome, origem) — compras nunca se misturam com concessões do kit/antecedente.
  function pushItem(d, it) {
    d.equipamento = d.equipamento || [];
    const ja = d.equipamento.find((x) => x.nome === it.nome && (x.origem || null) === (it.origem || null));
    if (ja) ja.qtd = (ja.qtd || 1) + (it.qtd || 1);
    else d.equipamento.push(it);
  }
  // '10 tochas' → Tochas ×10 (itens contáveis de verdade)
  function pushLinhaTexto(d, texto, origem) {
    const t = String(texto || '').trim();
    const m = /^(\d+)\s+(.+)$/.exec(t);
    pushItem(d, { nome: cap(m ? m[2] : t), qtd: m ? parseInt(m[1], 10) : 1, origem });
  }
  function expandePacote(d, p, origem) {
    (p.conteudo || []).forEach((n) => pushLinhaTexto(d, n, origem));
  }
  // Materializa concessões do kit no alvo (draft ou pc gerado).
  // armaSel(n, con): id da arma escolhida para o n-ésimo "escolherArma" da lista (null = ainda sem escolha).
  // fx acumula {armaduraId, escudo} para o chamador aplicar sem brigar com escolha manual do jogador.
  function materializa(d, concessoes, origem, armaSel, fx) {
    const eq = D().equipamento || {};
    let n = 0;
    (concessoes || []).forEach((con) => {
      if (con.escolherArma) {
        const qtd = con.escolherArma.qtd || 1;
        for (let k = 0; k < qtd; k++) {
          const id = armaSel ? armaSel(n, con) : null; n++;
          const a = id ? (eq.armas || []).find((x) => x.id === id) : null;
          if (a) pushItem(d, { nome: a.nome, qtd: 1, refId: a.id, origem });
        }
        return;
      }
      if (con.cat === 'pacote') {
        const p = (eq.pacotes || []).find((x) => x.id === con.id);
        if (p) expandePacote(d, p, origem);
        return;
      }
      if (con.cat) {
        const ref = catalogoRef(con);
        if (!ref) return;
        pushItem(d, { nome: ref.nome, qtd: con.qtd || 1, refId: ref.id, origem });
        if (con.cat === 'armadura' && fx) { if (ref.id === 'escudo') fx.escudo = true; else fx.armaduraId = ref.id; }
        return;
      }
      if (con.nome) pushItem(d, { nome: con.nome, qtd: con.qtd || 1, origem });
    });
  }
  // Itens (e ouro) do antecedente → retorna o ouro em PC concedido.
  function aplicaEquipAntecedente(d, ant) {
    let ouroPC = 0;
    const eqs = (ant && ant.equipamento) || [];
    eqs.forEach((s, idx) => {
      const t = String(s).trim();
      const mo = idx === eqs.length - 1 ? /^(\d+)\s*po$/i.exec(t) : null;
      if (mo) { ouroPC = parseInt(mo[1], 10) * 100; return; }
      pushLinhaTexto(d, t, 'antecedente');
    });
    return ouroPC;
  }
  function origemKit(i) { return !!(i.origem && String(i.origem).indexOf('kit') === 0); }
  // Reconstrói as fatias geridas (kit + antecedente) de draft.equipamento. Idempotente:
  // compras ('loja'/sem origem) e itens custom ficam intocados; revisitar o passo não duplica nada.
  function sincronizarEnxoval() {
    if (!draft) return;
    const cl = classeDraft();
    const ki = (cl && cl.equipInicial) || null;
    draft._equipKit = draft._equipKit || { escolhas: {}, armas: {} };
    const st = draft._equipKit;
    st.removidos = st.removidos || {}; // itens de kit/antecedente que o jogador removeu (chave origem|nome)
    // 1) fatia do kit — cada linha assume a opção (a) por padrão (kit entra preenchido de cara)
    draft.equipamento = (draft.equipamento || []).filter((i) => !origemKit(i));
    const fx = { armaduraId: null, escudo: false };
    if (ki && ki.escolhas && !draft._equipSoOuro) {
      materializa(draft, ki.fixo || [], 'kit:fixo', (n) => st.armas['fixo:' + n] || null, fx);
      ki.escolhas.forEach((linha, li) => {
        const key = st.escolhas[li] || 'a'; // default: primeira opção
        const op = linha.opcoes['abc'.indexOf(key)];
        if (op) materializa(draft, op.itens || [], 'kit:' + li + key, (n) => st.armas[li + ':' + key + ':' + n] || null, fx);
      });
    }
    // aplica armadura/escudo do kit SÓ quando a concessão mudou — escolha manual do jogador vence
    if (fx.armaduraId !== (st.armaduraDoKit || null)) {
      if (!draft.armadura.armaduraId || draft.armadura.armaduraId === st.armaduraDoKit) draft.armadura.armaduraId = fx.armaduraId;
      st.armaduraDoKit = fx.armaduraId;
    }
    if (fx.escudo !== !!st.escudoDoKit) {
      if (fx.escudo) draft.armadura.escudo = true;
      else if (st.escudoDoKit) draft.armadura.escudo = false;
      st.escudoDoKit = fx.escudo;
    }
    // 2) fatia do antecedente (itens + ouro), re-sincroniza se o antecedente mudou
    const antId = draft.identidade.antecedente || null;
    if (!draft._equipAnt || draft._equipAnt.id !== antId) {
      draft.equipamento = draft.equipamento.filter((i) => i.origem !== 'antecedente');
      Object.keys(st.removidos).forEach((k) => { if (k.indexOf('antecedente|') === 0) delete st.removidos[k]; }); // troca de antecedente zera os removidos dele
      if (draft._equipAnt && draft._equipAnt.ouroPC) gravarSaldoPC(Math.max(0, saldoPC() - draft._equipAnt.ouroPC));
      let ouroPC = 0;
      if (antId) {
        ouroPC = aplicaEquipAntecedente(draft, C().getAntecedente(antId));
        if (ouroPC) gravarSaldoPC(saldoPC() + ouroPC);
      }
      draft._equipAnt = { id: antId, ouroPC };
    }
    // 3) remove os itens que o jogador tirou explicitamente (persistente entre renders)
    draft.equipamento = draft.equipamento.filter((i) => !(i.origem && st.removidos[i.origem + '|' + i.nome]));
  }

  function nomeConcessao(con) {
    if (con.escolherArma) return 'arma ' + (con.escolherArma.categoria || '') + ((con.escolherArma.qtd || 1) > 1 ? ' ×' + con.escolherArma.qtd : '') + ' (escolha abaixo)';
    const ref = con.cat ? catalogoRef(con) : null;
    if (con.cat === 'pacote' && ref) return ref.nome;
    if (ref) return ref.nome + ((con.qtd || 1) > 1 ? ' ×' + con.qtd : '');
    return (con.nome || con.id || '') + ((con.qtd || 1) > 1 ? ' ×' + con.qtd : '');
  }
  // Selects de "escolherArma" de uma lista de concessões (prefixo = chave em _equipKit.armas)
  function selectsArmaHtml(concessoes, prefixo, st) {
    const { esc } = U();
    let n = 0, html = '';
    (concessoes || []).forEach((con) => {
      if (!con.escolherArma) return;
      const lista = armasDe(con.escolherArma);
      const qtd = con.escolherArma.qtd || 1;
      for (let k = 0; k < qtd; k++) {
        const chave = prefixo + n;
        const val = st.armas[chave] || '';
        html += `<select data-kit-arma="${chave}" aria-label="Escolher arma" style="margin-top:var(--sp-2);margin-right:var(--sp-2);max-width:100%">
          <option value="">— escolha a arma —</option>
          ${lista.map((a) => `<option value="${a.id}" ${val === a.id ? 'selected' : ''}>${esc(a.nome)} (${a.dano} ${a.tipoDano})</option>`).join('')}
        </select>`;
        n++;
      }
    });
    return html;
  }
  function passoEquipamento(App) {
    const { esc, tip } = U();
    const cl = classeDraft();
    if (!cl) return '<p class="estado-erro">Escolha uma classe antes.</p>';
    sincronizarEnxoval(); // materializa kit + antecedente (idempotente)
    const eq = D().equipamento || {};
    const ki = cl.equipInicial || {};
    const st = draft._equipKit || { escolhas: {}, armas: {} };
    const soOuro = !!draft._equipSoOuro;
    const dCalc = C().derivar(draft);
    const mochila = (draft.equipamento || []);
    const armSel = (eq.armaduras || []).find((a) => a.id === draft.armadura.armaduraId) || null;
    const forFinal = dCalc.atributos ? dCalc.atributos.for : 10;
    const cats = [['armas', 'Armas'], ['armaduras', 'Armaduras'], ['aventura', 'Aventura'], ['pacotes', 'Pacotes']];
    const geridoRem = (i) => origemKit(i) || i.origem === 'antecedente'; // itens do kit/antecedente: removíveis (não quantificáveis)
    const badgeOrigem = (i) => origemKit(i) ? ' <span class="badge">kit</span>' : i.origem === 'antecedente' ? ' <span class="badge">antecedente</span>' : i.pacote ? ' <span class="badge">pacote</span>' : i.custom ? ' <span class="badge">seu</span>' : '';
    const temRemovidos = st.removidos && Object.keys(st.removidos).length > 0;
    // Cada linha de escolha do kit vira UM select compacto (kit já entra preenchido na opção a).
    const kitLinhas = (ki.escolhas || []).map((linha, li) => {
      const sel = st.escolhas[li] || 'a';
      const opAtiva = linha.opcoes['abc'.indexOf(sel)];
      return `<div class="wz-kit-linha linha" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap">
        <b style="min-width:96px">${esc(linha.rotulo)}</b>
        <select data-kit-sel="${li}" aria-label="${esc(linha.rotulo)}" style="flex:1;min-width:180px">
          ${linha.opcoes.map((op, oi) => { const key = 'abc'[oi]; return `<option value="${key}" ${sel === key ? 'selected' : ''}>(${key}) ${esc(op.rotulo)}${op.aviso ? ' — ' + esc(op.aviso) : ''}</option>`; }).join('')}
        </select>
        ${opAtiva ? selectsArmaHtml(opAtiva.itens, li + ':' + sel + ':', st) : ''}
      </div>`;
    }).join('');
    const fixos = ki.fixo || [];
    return `
      <p class="ajuda-inline" style="margin-bottom:var(--sp-3)">Seu enxoval inicial já vem montado: o kit de ${esc(cl.nome)} (opção padrão em cada escolha) e os itens do antecedente entram na mochila. Ajuste as escolhas, remova o que não quiser, e complemente na loja. ${tip('Regra do 5e: equipamento inicial = kit da classe + itens do antecedente. Alternativa: abrir mão do kit e começar só com ouro para comprar tudo na loja.')}</p>
      <label class="linha" style="gap:var(--sp-2);align-items:center;margin-bottom:var(--sp-2)">
        <input type="checkbox" id="eq-so-ouro" ${soOuro ? 'checked' : ''}>
        <b>Prefiro começar só com ouro</b> <span class="badge">${esc(ki.ouroAlternativo || '—')}</span>
        <span class="ajuda-inline">— descarta o kit e libera a rolagem de ouro (itens do antecedente ficam).</span>
      </label>
      ${!soOuro && (ki.escolhas || []).length ? `
      <div class="card" id="eq-kit">
        <div class="card-titulo"><h3>${icon('chest')} Kit de ${esc(cl.nome)}</h3></div>
        ${fixos.length ? `<p style="margin:0 0 var(--sp-2)">Vem sempre: ${fixos.map((c) => `<span class="badge">${esc(nomeConcessao(c))}</span>`).join(' ')}</p>${selectsArmaHtml(fixos, 'fixo:', st)}` : ''}
        ${kitLinhas}
      </div>` : ''}
      <div class="grid-2" style="margin-top:var(--sp-2)">
        <div class="card">
          <div class="card-titulo"><h3>${icon('shield')} Armadura equipada</h3><span class="badge badge-acento">CA ${dCalc.ca}</span></div>
          <div class="linha">
            <select id="eq-arm" aria-label="Armadura" style="flex:1;min-width:0">
              <option value="">Sem armadura</option>
              ${(eq.armaduras || []).filter((a) => a.tipo !== 'escudo').map((a) => `<option value="${a.id}" ${draft.armadura.armaduraId === a.id ? 'selected' : ''}>${esc(a.nome)} (CA ${a.caBase}${a.somaDes ? ' + DES' + (a.maxDes ? ' máx ' + a.maxDes : '') : ''})</option>`).join('')}
            </select>
            <label class="linha" style="gap:var(--sp-1);white-space:nowrap"><input type="checkbox" id="eq-escudo" ${draft.armadura.escudo ? 'checked' : ''}> Escudo</label>
          </div>
          ${armSel ? `<p class="ajuda-inline" style="margin-top:var(--sp-1)">${esc(armSel.tipo)} · CA base ${armSel.caBase}${armSel.somaDes ? ' + DES' : ''}${armSel.forcaMin && forFinal < armSel.forcaMin ? ` · <span style="color:var(--err)">exige FOR ${armSel.forcaMin}</span>` : ''}${armSel.furtividadeDesv ? ' · desv. Furtividade' : ''} ${tip('Leve: soma toda a DES. Média: até +2. Pesada: CA fixa e alta.')}</p>` : `<p class="ajuda-inline" style="margin-top:var(--sp-1)">Sem armadura: CA 10 + DES (bárbaro/monge têm cálculo próprio).</p>`}
        </div>
        <div class="card">
          <div class="card-titulo"><h3>${icon('coin')} Ouro</h3><span class="badge badge-acento">saldo: ${fmtPreco(saldoPC())}</span></div>
          <div class="linha" style="align-items:center">
            <input type="number" id="eq-ouro-in" min="0" value="${draft.moedas.po || 0}" style="width:110px" aria-label="Ouro em peças de ouro"> po
            ${soOuro ? `<button class="btn btn-sm" id="rolar-ouro">${icon('d20')} Rolar ${esc(ki.ouroAlternativo || '5d4 × 10 po')}</button>` : ''}
          </div>
          ${draft._equipAnt && draft._equipAnt.ouroPC ? `<p class="ajuda-inline" style="margin-top:var(--sp-1)">${fmtPreco(draft._equipAnt.ouroPC)} vieram do antecedente.</p>` : ''}
        </div>
      </div>
      <div class="card" style="margin-top:var(--sp-2)">
        <div class="card-titulo"><h3>${icon('backpack')} Mochila <span class="badge">${mochila.reduce((s, i) => s + (i.qtd || 1), 0)} itens</span></h3>
          ${temRemovidos ? `<button class="btn btn-sm btn-ghost" id="eq-restaurar-kit">${icon('restore')} Restaurar kit</button>` : ''}</div>
        ${mochila.length ? mochila.map((i, idx) => `
          <div class="wz-loja-item">
            <div style="flex:1;min-width:0"><b>${esc(i.nome)}</b>${badgeOrigem(i)}</div>
            ${geridoRem(i)
              ? `<span>×${i.qtd || 1}</span><button class="btn btn-sm btn-ghost" data-eq-rem-kit="${esc(i.origem + '|' + i.nome)}" aria-label="Remover ${esc(i.nome)}">${icon('trash', { label: 'Remover' })}</button>`
              : i.pacote ? `<span>×${i.qtd || 1}</span>`
              : `<button class="btn btn-sm" data-eq-menos="${idx}" aria-label="Diminuir">−</button><span>×${i.qtd || 1}</span><button class="btn btn-sm" data-eq-mais="${idx}" aria-label="Aumentar">+</button><button class="btn btn-sm btn-ghost" data-eq-remover="${idx}" aria-label="Remover">${icon('trash', { label: 'Remover' })}</button>`}
          </div>`).join('') : '<p class="ajuda-inline">Vazia — ajuste o kit acima, adicione itens da loja ou anote um item seu.</p>'}
        <div class="linha" style="margin-top:var(--sp-2)">
          <input type="text" id="eq-cust-nome" placeholder="Item próprio (ex.: mapa da vila)" style="flex:1;min-width:140px" aria-label="Item personalizado">
          <button class="btn btn-sm" id="eq-cust-add">${icon('plus')} Adicionar</button>
        </div>
      </div>
      <details class="card" id="eq-extras" style="margin-top:var(--sp-2)"${soOuro ? ' open' : ''}>
        <summary style="cursor:pointer;font-weight:600">${icon('plus')} Adicionar item (loja)</summary>
        <input type="search" id="eq-busca" value="${esc(lojaBusca)}" placeholder="Buscar na loja…" aria-label="Buscar item" style="width:100%;margin:var(--sp-2) 0">
        <div class="linha" style="gap:var(--sp-1);margin-bottom:var(--sp-2);flex-wrap:wrap">
          ${cats.map(([id, r]) => `<button class="btn btn-sm ${lojaCat === id ? 'btn-primary' : ''}" data-lojacat="${id}">${r}</button>`).join('')}
        </div>
        <div class="wz-lista wz-loja" id="eq-loja" style="max-height:320px;overflow-y:auto">
          ${lojaFiltrada().map(itemLojaHtml).join('') || '<p class="ajuda-inline">Nada bate com a busca.</p>'}
        </div>
      </details>`;
  }
  function bindEquipamento(el, App) {
    const cl = classeDraft();
    if (!cl) return;
    // Kit da classe: trocar a opção (select) / arma re-materializa via sincronizarEnxoval no rerender
    el.querySelectorAll('[data-kit-sel]').forEach((s) => {
      s.onchange = () => {
        draft._equipKit = draft._equipKit || { escolhas: {}, armas: {} };
        draft._equipKit.escolhas[s.dataset.kitSel] = s.value;
        rerender(App);
      };
    });
    el.querySelectorAll('[data-kit-arma]').forEach((s) => {
      s.onchange = () => {
        draft._equipKit = draft._equipKit || { escolhas: {}, armas: {} };
        draft._equipKit.armas[s.dataset.kitArma] = s.value || null;
        rerender(App);
      };
    });
    // Remover item do kit/antecedente (marca como removido — não volta no próximo sync)
    el.querySelectorAll('[data-eq-rem-kit]').forEach((b) => {
      b.onclick = () => {
        draft._equipKit = draft._equipKit || { escolhas: {}, armas: {}, removidos: {} };
        draft._equipKit.removidos = draft._equipKit.removidos || {};
        draft._equipKit.removidos[b.dataset.eqRemKit] = true;
        rerender(App);
      };
    });
    const restaurar = el.querySelector('#eq-restaurar-kit');
    if (restaurar) restaurar.onclick = () => { if (draft._equipKit) draft._equipKit.removidos = {}; rerender(App); };
    const so = el.querySelector('#eq-so-ouro');
    if (so) so.onchange = () => { draft._equipSoOuro = so.checked; rerender(App); };
    // Ouro EDITÁVEL (grava direto; o saldo exibido atualiza no próximo rerender/compra)
    const ouroIn = el.querySelector('#eq-ouro-in');
    if (ouroIn) ouroIn.onchange = () => { draft.moedas.po = Math.max(0, parseInt(ouroIn.value, 10) || 0); draft.moedas.pp = 0; draft.moedas.pc = 0; rerender(App); };
    const ro = el.querySelector('#rolar-ouro');
    if (ro) ro.onclick = () => {
      const expr = ((cl.equipInicial && cl.equipInicial.ouroAlternativo) || '5d4').match(/(\d+d\d+)/);
      const mult = /×\s*10|x\s*10/.test((cl.equipInicial && cl.equipInicial.ouroAlternativo) || '') ? 10 : 1;
      const r = g.DND.dice.roll(expr ? expr[1] : '5d4', {});
      draft.moedas.po = r.total * mult; draft.moedas.pp = 0; draft.moedas.pc = 0;
      App.toast(`${icon('d20')} Ouro inicial: ${draft.moedas.po} po`, 'dado');
      rerender(App);
    };
    // Loja: chips + busca (repaint só da lista) + compra com débito
    el.querySelectorAll('[data-lojacat]').forEach((b) => { b.onclick = () => { lojaCat = b.dataset.lojacat; rerender(App); }; });
    const busca = el.querySelector('#eq-busca');
    const lojaEl = () => el.querySelector('#eq-loja');
    const pintarLoja = () => { const L = lojaEl(); if (L) { L.innerHTML = lojaFiltrada().map(itemLojaHtml).join('') || '<p class="ajuda-inline">Nada bate com a busca.</p>'; ligarCompra(); } };
    function ligarCompra() {
      el.querySelectorAll('[data-comprar]').forEach((b) => {
        b.onclick = () => {
          const it = itensLoja().find((x) => String(x.id) === b.dataset.comprar);
          if (!it) return;
          const custo = precoEmPC(it.preco);
          if (custo > saldoPC()) { App.toast(`Ouro insuficiente: ${it.nome} custa ${it.preco}.`, 'erro'); return; }
          gravarSaldoPC(saldoPC() - custo);
          draft.equipamento = draft.equipamento || [];
          if (it.tipoLoja === 'pacote') {
            // pacote comprado abre direto na mochila como itens reais
            const p = ((D().equipamento || {}).pacotes || []).find((x) => x.id === it.id);
            if (p) expandePacote(draft, p, 'loja');
            App.toast(icon('chest') + ' ' + it.nome + ' aberto na mochila.', 'ok');
          } else {
            const ja = draft.equipamento.find((x) => x.nome === it.nome && !x.pacote && !x.origem);
            if (ja) ja.qtd = (ja.qtd || 1) + 1;
            else draft.equipamento.push({ nome: it.nome, qtd: 1, preco: it.preco || null });
            if (it.tipoLoja === 'armadura' && it.id !== 'escudo') draft.armadura.armaduraId = it.id; // comprou → equipa
            if (it.tipoLoja === 'armadura' && it.id === 'escudo') draft.armadura.escudo = true;
          }
          rerender(App);
        };
      });
    }
    if (busca) busca.oninput = U().debounce(() => { lojaBusca = busca.value; pintarLoja(); }, 120);
    ligarCompra();
    // Mochila: qtd ± (reembolsa/re-debita quando o item tem preço), remover, item personalizado
    const ajusta = (idx, delta) => {
      const i = (draft.equipamento || [])[idx];
      if (!i) return;
      const unit = precoEmPC(i.preco);
      if (delta > 0 && unit > saldoPC()) { App.toast('Ouro insuficiente para mais um.', 'erro'); return; }
      i.qtd = (i.qtd || 1) + delta;
      if (unit) gravarSaldoPC(saldoPC() - delta * unit);
      if (i.qtd <= 0) draft.equipamento.splice(idx, 1);
      rerender(App);
    };
    el.querySelectorAll('[data-eq-mais]').forEach((b) => { b.onclick = () => ajusta(parseInt(b.dataset.eqMais, 10), 1); });
    el.querySelectorAll('[data-eq-menos]').forEach((b) => { b.onclick = () => ajusta(parseInt(b.dataset.eqMenos, 10), -1); });
    el.querySelectorAll('[data-eq-remover]').forEach((b) => {
      b.onclick = () => {
        const idx = parseInt(b.dataset.eqRemover, 10);
        const i = (draft.equipamento || [])[idx];
        if (i && i.preco) gravarSaldoPC(saldoPC() + precoEmPC(i.preco) * (i.qtd || 1)); // reembolso total
        draft.equipamento.splice(idx, 1);
        rerender(App);
      };
    });
    const custAdd = el.querySelector('#eq-cust-add');
    if (custAdd) custAdd.onclick = () => {
      const inp = el.querySelector('#eq-cust-nome');
      const nome = (inp && inp.value || '').trim();
      if (!nome) { App.toast('Dê um nome ao item.', 'erro'); return; }
      draft.equipamento = draft.equipamento || [];
      draft.equipamento.push({ nome: nome, qtd: 1, custom: true });
      rerender(App);
    };
    // Armadura equipada
    const arm = el.querySelector('#eq-arm');
    if (arm) arm.onchange = () => { draft.armadura.armaduraId = arm.value || null; rerender(App); };
    const esc2 = el.querySelector('#eq-escudo');
    if (esc2) esc2.onchange = () => { draft.armadura.escudo = esc2.checked; rerender(App); };
  }

  function magiasDaClasse() {
    const cl = classeDraft();
    return cl ? (D().magias || []).filter((m) => (m.classes || []).includes(cl.id)) : [];
  }
  function magiasFiltradas(maxCirc) {
    const q = magiaBusca.trim().toLowerCase();
    return magiasDaClasse().filter((m) => m.circulo <= maxCirc
      && (magiaCirc == null || m.circulo === magiaCirc)
      && (!q || m.nome.toLowerCase().includes(q) || (m.nomeOriginal || '').toLowerCase().includes(q)));
  }
  // Preparado puro (clérigo/druida/paladino): círc.>0 grava em magias.preparadas (limite real/dia).
  function modoPrepDe(cj) { return !!cj.preparada && cj.conhecidasMax == null; }
  function marcadaWz(m, cj) {
    if (m.circulo === 0 || !modoPrepDe(cj)) return draft.magias.conhecidas.includes(m.id);
    return (draft.magias.preparadas || []).includes(m.id);
  }
  function itemMagiaHtml(m, cj) {
    const { esc } = U();
    const sel = cj ? marcadaWz(m, cj) : draft.magias.conhecidas.includes(m.id);
    return `<button class="wz-item" aria-pressed="${magiaFoco === m.id}" data-mgfoco="${m.id}">${sel ? '✓ ' : ''}${esc(m.nome)}<span class="wz-item-sub">${m.circulo === 0 ? 'truque' : m.circulo + 'º círculo'} · ${esc(m.escola || '')}</span></button>`;
  }
  function detalheMagiaHtml(App, cj) {
    const { esc } = U();
    const m = magiasDaClasse().find((x) => x.id === magiaFoco);
    if (!m) return U().estadoVazio('✨', 'Escolha uma magia', 'Selecione na lista ao lado para ler a descrição completa e adicioná-la ao repertório.');
    const sel = cj ? marcadaWz(m, cj) : draft.magias.conhecidas.includes(m.id);
    const prep = cj && modoPrepDe(cj) && m.circulo > 0;
    const ficha = g.DND.compendio && g.DND.compendio.fichaMagiaHtml ? g.DND.compendio.fichaMagiaHtml(m) : `<div class="card"><h3>${esc(m.nome)}</h3><p>${esc(m.resumo || '')}</p></div>`;
    return `${ficha}
      <div class="linha" style="margin-top:var(--sp-3)">
        <button class="btn ${sel ? '' : 'btn-primary'}" data-mgtoggle="${m.id}">${sel ? icon('close') + (prep ? ' Despreparar' : ' Remover do repertório') : icon('plus', { label: 'Adicionar' }) + (prep ? ' Preparar hoje' : ' Adicionar ao repertório')}</button>
      </div>`;
  }
  function passoMagias(App) {
    const { esc, tip } = U();
    if (!ehConjurador()) {
      return U().estadoVazio('🗡️', 'Classe marcial', 'Sua classe não conjura magias neste nível — avance para a História.');
    }
    const cl = classeDraft();
    const d = C().derivar(draft);
    const cj = d.conjuracao;
    const todas = magiasDaClasse();
    const maxCirc = cj.slots ? cj.slots.reduce((mx, s, i) => (s > 0 ? i + 1 : mx), 0) : (cj.slotsPacto ? cj.slotsPacto.circulo : 1);
    const meta = D().magiasMeta || {};
    const cobertura = meta.completas && meta.completas[cl.id];
    const modoPrep = modoPrepDe(cj);
    const truquesSel = draft.magias.conhecidas.filter((id) => { const m = todas.find((x) => x.id === id); return m && m.circulo === 0; });
    const magiasSel = modoPrep
      ? (draft.magias.preparadas || []).filter((id) => todas.some((x) => x.id === id))
      : draft.magias.conhecidas.filter((id) => { const m = todas.find((x) => x.id === id); return m && m.circulo > 0; });
    const limiteConhecidas = cj.conhecidasMax != null ? cj.conhecidasMax : null;
    const ehGrimorio = cj.preparada && limiteConhecidas != null;
    if (!magiaFoco || !todas.some((m) => m.id === magiaFoco)) magiaFoco = todas[0] ? todas[0].id : null;
    const circos = [null].concat([0, 1, 2, 3, 4, 5].filter((c2) => c2 <= maxCirc && todas.some((m) => m.circulo === c2)));
    const lista = magiasFiltradas(maxCirc);
    return `
      ${!cobertura ? `<p class="estado-erro" style="margin-bottom:var(--sp-2)">Lista de magias de ${esc(cl.nome)} é <b>parcial</b> nesta versão — mago e clérigo estão completos até o 3º círculo.</p>` : ''}
      <div class="linha" style="gap:var(--sp-2);flex-wrap:wrap;margin-bottom:var(--sp-2);align-items:center">
        <input type="search" id="wz-mg-busca" value="${esc(magiaBusca)}" placeholder="Buscar magia…" aria-label="Buscar magia" style="flex:1;min-width:200px">
        <span class="badge ${truquesSel.length >= (cj.truques || 0) ? 'badge-ok' : ''}">truques ${truquesSel.length}/${cj.truques || 0}</span>
        ${modoPrep
          ? `<span class="badge ${magiasSel.length >= (cj.preparadasMax || 0) ? 'badge-ok' : ''}">preparadas ${magiasSel.length}/${cj.preparadasMax}</span>`
          : `<span class="badge ${limiteConhecidas != null && magiasSel.length >= limiteConhecidas ? 'badge-ok' : ''}">${ehGrimorio ? 'grimório' : 'magias'} ${magiasSel.length}${limiteConhecidas ? '/' + limiteConhecidas : ''}</span>`}
        ${ehGrimorio ? `<span class="badge">prepare ${cj.preparadasMax}/dia</span>` : ''}
        ${tip(modoPrep
          ? 'Sua classe PREPARA magias da lista inteira: escolha as ' + cj.preparadasMax + ' preparadas do dia (troque a cada descanso longo). CD e bônus de ataque ficam na ficha.'
          : ehGrimorio
            ? 'O grimório do mago começa com ' + limiteConhecidas + ' magias (+2 por nível). Dentre elas, você prepara ' + cj.preparadasMax + ' por dia na ficha.'
            : 'Sua classe CONHECE um repertório fixo: ' + (limiteConhecidas || '—') + ' magias + ' + (cj.truques || 0) + ' truques neste nível. CD e bônus de ataque ficam na ficha.')}
      </div>
      <div class="wz-master">
        <div class="wz-mg-esq" style="min-width:0">
          <div class="linha" style="gap:var(--sp-1);margin-bottom:var(--sp-2);flex-wrap:wrap">
            ${circos.map((c2) => `<button class="btn btn-sm ${magiaCirc === c2 ? 'btn-primary' : ''}" data-mgcirc="${c2 == null ? '' : c2}">${c2 == null ? 'Todos' : (c2 === 0 ? 'Truques' : c2 + 'º')}</button>`).join('')}
          </div>
          <div class="wz-mg-listawrap"><div class="wz-lista" id="wz-mg-lista">
            ${lista.map((m) => itemMagiaHtml(m, cj)).join('') || '<p class="ajuda-inline">Nada bate com a busca.</p>'}
          </div></div>
        </div>
        <div class="wz-detalhe" id="wz-mg-detalhe">${detalheMagiaHtml(App, cj)}</div>
      </div>`;
  }
  function bindMagias(el, App) {
    const cl = classeDraft();
    if (!cl || !ehConjurador()) return;
    const d = C().derivar(draft);
    const cj = d.conjuracao;
    const todas = magiasDaClasse();
    const maxCirc = cj.slots ? cj.slots.reduce((mx, s, i) => (s > 0 ? i + 1 : mx), 0) : (cj.slotsPacto ? cj.slotsPacto.circulo : 1);
    const modoPrep = modoPrepDe(cj);
    const listaEl = () => el.querySelector('#wz-mg-lista');
    const detEl = () => el.querySelector('#wz-mg-detalhe');
    // Repinta SÓ lista+detalhe (a busca não perde o foco — lição do compêndio).
    const pintar = () => {
      const L = listaEl(); if (L) { L.innerHTML = magiasFiltradas(maxCirc).map((m) => itemMagiaHtml(m, cj)).join('') || '<p class="ajuda-inline">Nada bate com a busca.</p>'; ligarItens(); }
      const Dt = detEl(); if (Dt) { Dt.innerHTML = detalheMagiaHtml(App, cj); ligarToggle(); }
    };
    function ligarItens() {
      el.querySelectorAll('[data-mgfoco]').forEach((b) => { b.onclick = () => { magiaFoco = b.dataset.mgfoco; pintar(); }; });
    }
    function ligarToggle() {
      el.querySelectorAll('[data-mgtoggle]').forEach((b) => {
        b.onclick = () => {
          const id = b.dataset.mgtoggle;
          const m = todas.find((x) => x.id === id);
          if (!m) return;
          const usaPrep = modoPrep && m.circulo > 0; // preparado puro: círc.>0 vai para preparadas
          if (usaPrep) draft.magias.preparadas = draft.magias.preparadas || [];
          const alvo = usaPrep ? draft.magias.preparadas : draft.magias.conhecidas;
          if (alvo.includes(id)) {
            const novo = alvo.filter((x) => x !== id);
            if (usaPrep) draft.magias.preparadas = novo; else draft.magias.conhecidas = novo;
          } else {
            const doTipo = alvo.filter((x) => {
              const mm = todas.find((y) => y.id === x);
              return mm && (m.circulo === 0 ? mm.circulo === 0 : mm.circulo > 0);
            });
            const limite = m.circulo === 0 ? cj.truques
              : usaPrep ? (cj.preparadasMax || 0)
                : (cj.conhecidasMax != null ? cj.conhecidasMax : Infinity);
            if (limite != null && doTipo.length >= limite && !draft.homebrew) {
              App.toast(m.circulo === 0 ? `Limite de ${limite} truques neste nível.`
                : usaPrep ? `Limite de ${limite} magias preparadas por dia.`
                  : `Limite de ${limite} magias no repertório neste nível.`, 'erro');
              return;
            }
            alvo.push(id);
          }
          rerender(App); // contadores do topo da lista também mudam
        };
      });
    }
    const busca = el.querySelector('#wz-mg-busca');
    if (busca) busca.oninput = U().debounce(() => { magiaBusca = busca.value; pintar(); }, 120);
    el.querySelectorAll('[data-mgcirc]').forEach((b) => {
      b.onclick = () => { magiaCirc = b.dataset.mgcirc === '' ? null : parseInt(b.dataset.mgcirc, 10); rerender(App); };
    });
    ligarItens();
    ligarToggle();
    // Rolagem de dano de dentro da ficha de magia (mesmo idiom do compêndio).
    el.addEventListener('click', (e) => {
      const r = e.target.closest && e.target.closest('[data-roll]');
      if (r && el.contains(r)) App.rolarDado(r.dataset.roll, { rotulo: r.dataset.rotulo || 'Dano' });
    });
  }

  function passoHistoria(App) {
    const { esc, tip } = U();
    const ant = draft.identidade.antecedente ? C().getAntecedente(draft.identidade.antecedente) : null;
    const h = draft.historia;
    const grupo = (chave, rotulo, fonte) => `
      <div class="card" style="margin-bottom:var(--sp-2)"><h3 style="font-size:1rem">${rotulo} ${tip('Clique em 🎲 para sortear da tabela do seu antecedente, ou escreva o seu.')}</h3>
        <div class="linha">
          <input type="text" data-hist="${chave}" value="${esc((h[chave] || [])[0] || '')}" placeholder="—" style="flex:1">
          <button class="btn btn-sm" data-sorteia="${chave}" ${fonte && fonte.length ? '' : 'disabled'}>${icon('d20',{label:'Sortear'})}</button>
        </div></div>`;
    return `
      <p class="ajuda-inline" style="margin-bottom:var(--sp-3)">Personalidade transforma números em personagem. As tabelas vêm do antecedente <b>${ant ? esc(ant.nome) : '—'}</b>.</p>
      <div class="grid-2" style="gap:var(--sp-2)">
        ${grupo('tracos', 'Traço de personalidade', ant && ant.tracos)}
        ${grupo('ideais', 'Ideal', ant && ant.ideais)}
        ${grupo('vinculos', 'Vínculo', ant && ant.vinculos)}
        ${grupo('defeitos', 'Defeito', ant && ant.defeitos)}
      </div>
      <div class="card">
        <h3 style="font-size:1rem">História (backstory) ${tip('2–5 frases bastam: de onde veio, o que quer, o que perdeu. O botão gera um gancho para destravar.')}</h3>
        <textarea data-hist-back placeholder="Órfã criada por mercadores anões, Kira aprendeu que todo segredo tem um preço...">${esc(h.backstory || '')}</textarea>
        <div class="linha" style="margin-top:var(--sp-2)"><button class="btn btn-sm" id="hist-gancho">${icon('d20')} Gancho de história</button></div>
      </div>`;
  }
  function bindHistoria(el, App) {
    const ant = draft.identidade.antecedente ? C().getAntecedente(draft.identidade.antecedente) : null;
    el.querySelectorAll('[data-hist]').forEach((inp) => {
      inp.onchange = () => { draft.historia[inp.dataset.hist] = [inp.value]; };
    });
    el.querySelectorAll('[data-sorteia]').forEach((b) => {
      b.onclick = () => {
        const chave = b.dataset.sorteia;
        const fonte = ant && ant[chave];
        if (!fonte || !fonte.length) return;
        draft.historia[chave] = [g.DND.prng.liveRng().pick(fonte)];
        rerender(App);
      };
    });
    const back = el.querySelector('[data-hist-back]');
    if (back) back.onchange = () => { draft.historia.backstory = back.value; };
    const gancho = el.querySelector('#hist-gancho');
    if (gancho) gancho.onclick = () => {
      const t = (D().tabelas || {}).ganchosBackstory;
      if (!t || !t.length) { App.toast('Tabela de ganchos indisponível.', 'erro'); return; }
      const gch = g.DND.prng.liveRng().pick(t);
      draft.historia.ganchos = [gch];
      draft.historia.backstory = (draft.historia.backstory ? draft.historia.backstory + '\n\n' : '') + gch;
      rerender(App);
    };
  }

  function passoRevisao(App) {
    const { esc } = U();
    const erros = C().validarPc(draft);
    const d = C().derivar(draft);
    const cl = classeDraft();
    const raca = draft.racas[0] ? C().getRaca(draft.racas[0]) : null;
    const vazios = [];
    if (!draft.identidade.antecedente) vazios.push('Antecedente');
    if (!draft.identidade.alinhamento) vazios.push('Tendência');
    const hh = draft.historia || {};
    if (!(hh.tracos && hh.tracos.length) && !(hh.ideais && hh.ideais.length)) vazios.push('Personalidade');
    if (!(draft.idiomas && draft.idiomas.length)) vazios.push('Idiomas');
    if (!hh.backstory) vazios.push('História');
    return `
      ${erros.length ? `<div class="estado-erro" style="margin-bottom:var(--sp-3)"><b>Antes de concluir:</b><ul>${erros.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
      ${vazios.length ? `<div class="card" style="margin-bottom:var(--sp-3)"><b>${icon('note')} Campos em branco (opcionais):</b> ${vazios.map(esc).join(', ')}. <span class="ajuda-inline">A ficha funciona assim, mas preencher deixa-a completa.</span></div>` : ''}
      <div class="grid-2">
        <div class="card" style="text-align:center">
          ${g.DND.avatar.iniciais(draft.identidade.nome, 192, { spriteId: draft.spriteId || g.DND_DATA.spriteRetratoPC(cl && cl.id, raca && raca.id) })}
          <h2 style="margin-top:var(--sp-2)">${esc(draft.identidade.nome || 'Sem nome')}</h2>
          <p style="color:var(--ink-dim)">${raca ? esc(raca.nome) : '?'} ${cl ? esc(cl.nome) : '?'}${d.subclassePrimaria ? ' (' + esc(d.subclassePrimaria.nome) + ')' : ''} nível ${d.nivelTotal}</p>
          ${(() => {
            // Galeria: o jogador escolhe QUAL imagem representa o personagem (os da classe primeiro).
            const ids = (g.DND_DATA.spritesIds ? g.DND_DATA.spritesIds() : []).filter((k) => k.indexOf('pc-') === 0);
            if (!ids.length) return '';
            const clId = cl ? cl.id : null;
            ids.sort((a, b) => Number(b.indexOf('pc-' + clId + '-') === 0) - Number(a.indexOf('pc-' + clId + '-') === 0));
            const atual = draft.spriteId || g.DND_DATA.spriteRetratoPC(cl && cl.id, raca && raca.id);
            return `<h3 style="font-size:.95rem;margin-top:var(--sp-3)">Retrato ${U().tip('Clique para escolher a imagem que representa seu personagem — qualquer uma serve.')}</h3>
              <div class="wz-galeria">${ids.map((id) => `<button class="wz-retrato" aria-pressed="${atual === id}" data-retrato="${id}" aria-label="Retrato ${esc(id.replace('pc-', '').replace(/-/g, ' '))}">${g.DND.avatar.iniciais(draft.identidade.nome, 48, { spriteId: id })}</button>`).join('')}</div>`;
          })()}
        </div>
        <div class="card">
          <div class="grid-3" style="gap:var(--sp-2)">
            ${C().ATRIBUTOS.map((a) => `<div class="atributo-caixa"><div class="nome">${a.toUpperCase()}</div><div class="modif">${C().fmtMod(d.mods[a])}</div><div class="valor">${d.atributos[a]}</div></div>`).join('')}
          </div>
          <p style="margin-top:var(--sp-3)">PV <b>${d.pvMax}</b> · CA <b>${d.ca}</b> · Iniciativa <b>${C().fmtMod(d.iniciativa)}</b> · Desloc. <b>${d.deslocamento} m</b> · Prof. <b>+${d.prof}</b> · Percepção passiva <b>${d.percepcaoPassiva}</b></p>
          ${d.conjuracao ? `<p>Magia: CD <b>${d.conjuracao.cd}</b>, ataque <b>${C().fmtMod(d.conjuracao.ataque)}</b></p>` : ''}
          <p>Perícias: ${d.proficientes.map((p) => { const pp = (D().pericias || []).find((x) => x.id === p); return pp ? esc(pp.nome) : p; }).join(', ') || '—'}</p>
        </div>
      </div>
      <div class="linha" style="justify-content:center;margin-top:var(--sp-4)">
        <button class="btn btn-primary" id="rev-concluir" ${erros.length ? 'disabled' : ''} style="font-size:1.05rem;min-height:52px">${icon('sword')} Concluir e abrir a ficha</button>
      </div>`;
  }
  function bindRevisao(el, App) {
    const btn = el.querySelector('#rev-concluir');
    if (btn) btn.onclick = () => concluir(App);
    el.querySelectorAll('[data-retrato]').forEach((b) => {
      b.onclick = () => { draft.spriteId = b.dataset.retrato; rerender(App); };
    });
  }

  function concluir(App) {
    const erros = C().validarPc(draft);
    if (erros.length) { App.toast(erros[0], 'erro'); return; }
    sincronizarEnxoval(); // garante kit + antecedente mesmo sem visitar o passo Equipamento
    const d = C().derivar(draft);
    draft.pv.max = d.pvMax;
    draft.pv.atual = d.pvMax;
    delete draft._modoEquip; // legado proposital: drafts antigos no localStorage ainda podem ter a chave
    delete draft._equipKit;
    delete draft._equipSoOuro;
    delete draft._equipAnt;
    const novoPc = draft;
    App.commit('Criar personagem ' + (novoPc.identidade.nome || ''), (c) => {
      c.personagens.push(novoPc);
    });
    App.state.pcAtualId = novoPc.id;
    draft = null;
    passo = 0;
    rolagens4d6 = null;
    magiaFoco = null; magiaBusca = ''; magiaCirc = null;
    lojaCat = 'armas'; lojaBusca = ''; // próximo personagem abre a loja sem o filtro do anterior
    App.navegar('ficha');
    App.toast(icon('party') + ' ' + (novoPc.identidade.nome || 'Personagem') + ' está pronto para a aventura!', 'ok');
  }

  // Gera um personagem completo e coerente (nível 1) — vai direto para a Revisão ajustar.
  function gerarAleatorio(App) {
    const rng = g.DND.prng.liveRng();
    const d = S().novoPersonagem();
    d.racas = []; d.classes = [];
    const raca = rng.pick(racas());
    const cl = rng.pick(classesLista());
    d.racas = [raca.id];
    d.classes = [{ classe: cl.id, nivel: 1, subclasse: null }];
    // subclasse obrigatória já no nível 1 (bruxo/feiticeiro/clérigo)
    const subs = (cl.subclasses || []).filter((s) => (s.nivelEscolha || 99) <= 1);
    if (subs.length) d.classes[0].subclasse = rng.pick(subs).id;
    // atributos: standard array priorizando as salvaguardas da classe
    const arr = (C().STANDARD_ARRAY || [15, 14, 13, 12, 10, 8]).slice();
    const saves = (cl.salvaguardas || []).slice();
    const ordem = saves.concat(C().ATRIBUTOS.filter((a) => saves.indexOf(a) < 0));
    d.metodoAtributos = 'array';
    ordem.forEach((a, i) => { if (arr[i] != null) d.atributos[a] = arr[i]; });
    // perícias da classe
    if (cl.pericias && cl.pericias.escolhe) {
      d.pericias = rng.shuffle((cl.pericias.de || []).slice()).slice(0, cl.pericias.escolhe);
    }
    // antecedente + tendência
    const ant = rng.pick(antecedentes());
    if (ant) d.identidade.antecedente = ant.id;
    const alins = D().alinhamentos || [];
    if (alins.length) { const al = rng.pick(alins); d.identidade.alinhamento = (al && al.id) ? al.id : al; }
    // nome coerente com a raça
    const tab = (D().tabelas || {}).nomes || {};
    const mapaN = { anao: 'anao', elfo: 'elfo', 'meio-elfo': 'elfo', halfling: 'halfling', humano: 'humano', 'meio-orc': 'orc', draconato: 'draconato', tiefling: 'tiefling', gnomo: 'gnomo' };
    const cultura = tab[mapaN[raca.id] || 'humano'] || tab.humano;
    if (cultura) { const gen = rng.pick(['masc', 'fem']); d.identidade.nome = (rng.pick(cultura[gen] || cultura.masc) + ' ' + rng.pick(cultura.familia || [''])).trim(); }
    // enxoval real: sorteia as opções do kit e materializa itens contáveis + antecedente
    d.equipamento = [];
    const ki = cl.equipInicial || {};
    const fxA = { armaduraId: null, escudo: false };
    const stA = { escolhas: {}, armas: {} };
    const sorteia = (prefixo) => (n, con) => {
      const lista = armasDe(con.escolherArma || {});
      const a = lista.length ? rng.pick(lista) : null;
      if (a) stA.armas[prefixo + n] = a.id;
      return a ? a.id : null;
    };
    materializa(d, ki.fixo || [], 'kit:fixo', sorteia('fixo:'), fxA);
    (ki.escolhas || []).forEach((linha, li) => {
      const oi = Math.max(0, linha.opcoes.indexOf(rng.pick(linha.opcoes)));
      const key = 'abc'[oi];
      stA.escolhas[li] = key;
      materializa(d, linha.opcoes[oi].itens || [], 'kit:' + li + key, sorteia(li + ':' + key + ':'), fxA);
    });
    stA.armaduraDoKit = fxA.armaduraId; stA.escudoDoKit = fxA.escudo;
    if (fxA.armaduraId) d.armadura.armaduraId = fxA.armaduraId;
    if (fxA.escudo) d.armadura.escudo = true;
    d._equipKit = stA;
    if (ant) {
      const ouroAnt = aplicaEquipAntecedente(d, ant);
      if (ouroAnt) d.moedas.po = (d.moedas.po || 0) + Math.floor(ouroAnt / 100);
      d._equipAnt = { id: ant.id, ouroPC: ouroAnt };
    }
    if (ant) {
      if (ant.tracos && ant.tracos.length) d.historia.tracos = [rng.pick(ant.tracos)];
      if (ant.ideais && ant.ideais.length) d.historia.ideais = [rng.pick(ant.ideais)];
      if (ant.vinculos && ant.vinculos.length) d.historia.vinculos = [rng.pick(ant.vinculos)];
      if (ant.defeitos && ant.defeitos.length) d.historia.defeitos = [rng.pick(ant.defeitos)];
    }
    const gan = (D().tabelas || {}).ganchosBackstory;
    if (gan && gan.length) d.historia.backstory = rng.pick(gan);
    return d;
  }

  // ===================== MODO LIVRE =====================
  function renderLivre(el, App) {
    const { esc, campo } = U();
    const d = C().derivar(draft);
    const clLv = draft.classes[0] ? C().getClasse(draft.classes[0].classe) : null;
    const subsLv = clLv ? C().subclassesDe(clLv) : [];
    el.innerHTML = `
      <div class="grid-2">
        <div class="coluna">
          <div class="card">
            ${campo('Nome', `<input type="text" id="lv-nome" value="${esc(draft.identidade.nome)}">`)}
            <div class="linha">
              ${campo('Raça', `<select id="lv-raca"><option value="">—</option>${racas().map((r) => `<option value="${r.id}" ${draft.racas[0] === r.id ? 'selected' : ''}>${esc(r.nome)}</option>`).join('')}</select>`)}
              ${campo('Classe', `<select id="lv-classe"><option value="">—</option>${classesLista().map((c2) => `<option value="${c2.id}" ${draft.classes[0] && draft.classes[0].classe === c2.id ? 'selected' : ''}>${esc(c2.nome)}</option>`).join('')}</select>`)}
              ${campo('Nível', `<input type="number" id="lv-nivel" min="1" max="20" value="${draft.classes[0] ? draft.classes[0].nivel : 1}" style="width:80px">`)}
            </div>
            ${subsLv.length ? `<div class="linha">${campo('Subclasse', `<select id="lv-subclasse"><option value="">— escolher —</option>${subsLv.map((sc) => `<option value="${sc.id}" ${draft.classes[0] && draft.classes[0].subclasse === sc.id ? 'selected' : ''}>${esc(sc.nome)}</option>`).join('')}</select>`, 'Disponível a partir do nível ' + (subsLv[0].nivelEscolha || 3) + '.')}</div>` : ''}
            <div class="linha">
              ${campo('Antecedente', `<select id="lv-ant"><option value="">—</option>${antecedentes().map((a) => `<option value="${a.id}" ${draft.identidade.antecedente === a.id ? 'selected' : ''}>${esc(a.nome)}</option>`).join('')}</select>`)}
              ${campo('Alinhamento', `<select id="lv-alin"><option value="">—</option>${(D().alinhamentos || []).map((al) => `<option value="${al.id}" ${draft.identidade.alinhamento === al.id ? 'selected' : ''}>${esc(al.nome)}</option>`).join('')}</select>`)}
            </div>
            <label class="linha" style="gap:var(--sp-2)"><input type="checkbox" id="lv-homebrew" ${draft.homebrew ? 'checked' : ''}> Modo Homebrew (desliga validações) ${U().tip('Com Homebrew ligado, limites como Point Buy 27 e magias conhecidas deixam de ser aplicados. Os cálculos continuam automáticos, com override manual disponível.')}</label>
          </div>
          <div class="card">
            <h3>Atributos (base, sem bônus racial)</h3>
            <div class="grid-3" style="gap:var(--sp-2)">
              ${C().ATRIBUTOS.map((a) => `<div class="atributo-caixa"><div class="nome">${C().NOME_ATRIBUTO[a]}</div>
                <input type="number" data-lv-attr="${a}" min="1" max="30" value="${draft.atributos[a]}" style="text-align:center" aria-label="${C().NOME_ATRIBUTO[a]}">
                <div class="valor">final ${d.atributos[a]} (${C().fmtMod(d.mods[a])})</div></div>`).join('')}
            </div>
          </div>
          <div class="card">
            <h3>Perícias proficientes</h3>
            <div class="linha">${(D().pericias || []).map((p) => `<button class="btn btn-sm ${draft.pericias.includes(p.id) ? 'btn-primary' : ''}" data-lv-per="${p.id}">${esc(p.nome)}</button>`).join('')}</div>
          </div>
          <div class="card">
            <h3>Overrides manuais ${U().tip('Deixe em branco para o cálculo automático. Preencha para forçar um valor (homebrew, itens mágicos...).')}</h3>
            <div class="linha">
              ${campo('CA', `<input type="number" id="lv-ov-ca" value="${draft.overrides.ca != null ? draft.overrides.ca : ''}" placeholder="auto ${d.ca}" style="width:110px">`)}
              ${campo('PV máx', `<input type="number" id="lv-ov-pv" value="${draft.overrides.pvMax != null ? draft.overrides.pvMax : ''}" placeholder="auto ${d.pvMax}" style="width:110px">`)}
              ${campo('Iniciativa', `<input type="number" id="lv-ov-ini" value="${draft.overrides.iniciativa != null ? draft.overrides.iniciativa : ''}" placeholder="auto ${C().fmtMod(d.iniciativa)}" style="width:110px">`)}
            </div>
          </div>
        </div>
        <div class="coluna">
          <div class="card" style="text-align:center">
            ${g.DND.avatar.iniciais(draft.identidade.nome, 192, { spriteId: draft.spriteId || g.DND_DATA.spriteRetratoPC(d.classePrimaria && d.classePrimaria.id, d.raca && d.raca.id) })}
          </div>
          <div class="card">
            <h3>Resumo calculado</h3>
            <p>PV <b>${d.pvMax}</b> · CA <b>${d.ca}</b> <span style="color:var(--ink-faint)">(${esc(d.caFonte)})</span> · Prof. <b>+${d.prof}</b><br>
            Iniciativa <b>${C().fmtMod(d.iniciativa)}</b> · Percepção passiva <b>${d.percepcaoPassiva}</b></p>
            ${d.conjuracao ? `<p>Magia: CD <b>${d.conjuracao.cd}</b> · ataque <b>${C().fmtMod(d.conjuracao.ataque)}</b>${d.conjuracao.slots ? `<br>Espaços: ${d.conjuracao.slots.map((s, i) => s > 0 ? s + '×' + (i + 1) + 'º' : '').filter(Boolean).join(', ')}` : ''}</p>` : ''}
            ${(draft.classes || []).length > 1 ? `<p class="estado-erro">Multiclasse com 2+ classes conjuradoras não é suportada nesta versão — os espaços mostrados são da primeira classe.</p>` : ''}
          </div>
          <button class="btn btn-primary" id="lv-concluir" style="min-height:52px">${icon('sword')} Concluir e abrir a ficha</button>
        </div>
      </div>`;

    const on = (id, ev, fn) => { const e = el.querySelector(id); if (e) e[ev] = fn; };
    on('#lv-nome', 'onchange', (e) => { draft.identidade.nome = e.target.value; });
    on('#lv-raca', 'onchange', (e) => { draft.racas = e.target.value ? [e.target.value] : []; rerender(App); });
    on('#lv-classe', 'onchange', (e) => {
      draft.classes = e.target.value ? [{ classe: e.target.value, nivel: draft.classes[0] ? draft.classes[0].nivel : 1, subclasse: null }] : [];
      rerender(App);
    });
    on('#lv-nivel', 'onchange', (e) => { if (draft.classes[0]) { draft.classes[0].nivel = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1)); rerender(App); } });
    on('#lv-subclasse', 'onchange', (e) => {
      if (!draft.classes[0]) return;
      if (draft.classes[0].subclasse !== e.target.value) draft.escolhasSubclasse = {}; // troca de subclasse zera escolhas internas
      draft.classes[0].subclasse = e.target.value || null;
      rerender(App);
    });
    on('#lv-ant', 'onchange', (e) => { draft.identidade.antecedente = e.target.value || null; });
    on('#lv-alin', 'onchange', (e) => { draft.identidade.alinhamento = e.target.value; });
    on('#lv-homebrew', 'onchange', (e) => { draft.homebrew = e.target.checked; });
    el.querySelectorAll('[data-lv-attr]').forEach((inp) => {
      inp.onchange = () => { draft.atributos[inp.dataset.lvAttr] = Math.max(1, Math.min(30, parseInt(inp.value, 10) || 10)); rerender(App); };
    });
    el.querySelectorAll('[data-lv-per]').forEach((b) => {
      b.onclick = () => {
        const p = b.dataset.lvPer;
        draft.pericias = draft.pericias.includes(p) ? draft.pericias.filter((x) => x !== p) : draft.pericias.concat([p]);
        rerender(App);
      };
    });
    const ov = (id, chave) => on(id, 'onchange', (e) => {
      const v = e.target.value.trim();
      if (v === '') delete draft.overrides[chave];
      else draft.overrides[chave] = parseInt(v, 10);
      rerender(App);
    });
    ov('#lv-ov-ca', 'ca'); ov('#lv-ov-pv', 'pvMax'); ov('#lv-ov-ini', 'iniciativa');
    on('#lv-concluir', 'onclick', () => {
      draft.metodoAtributos = draft.metodoAtributos || 'manual';
      concluir(App);
    });
  }

  // ===================== TELA =====================
  g.DND.telas = g.DND.telas || {};
  g.DND.telas.criar = {
    titulo: 'Criar personagem',
    render(el, App) {
      garantirDraft();
      const passoAtual = PASSOS[passo];
      const { esc } = U();
      const clTopo = classeDraft();
      // Rótulo do próximo passo (pula Magias p/ não-conjuradores) para o botão Próximo.
      let proxIdx = passo + 1;
      if (PASSOS[proxIdx] && PASSOS[proxIdx].id === 'magias' && !ehConjurador()) proxIdx++;
      const proxRotulo = PASSOS[proxIdx] ? PASSOS[proxIdx].rotulo : '';
      el.innerHTML = `
        <div class="hero">
          <div class="hero-tit"><div class="hero-eyebrow">Novo herói</div><h1>Criar Personagem</h1><p class="hero-sub">Passo a passo, com explicações — mesmo que você nunca tenha jogado.</p></div>
          <div class="hero-acoes">
            <div class="papel-toggle" role="group" aria-label="Modo de criação">
              <button aria-pressed="${modo === 'guiado'}" id="modo-guiado">Guiado</button>
              <button aria-pressed="${modo === 'livre'}" id="modo-livre">Livre</button>
            </div>
          </div>
        </div>
        ${modo === 'guiado' ? `
          <div class="wz-topo">
            <span class="wz-portrait" aria-hidden="true" style="overflow:hidden;padding:0">${g.DND.avatar.iniciais(draft.identidade.nome, 44, { spriteId: draft.spriteId || g.DND_DATA.spriteRetratoPC(clTopo && clTopo.id, draft.racas[0] || null) })}</span>
            <input type="text" id="wz-nome" value="${esc(draft.identidade.nome)}" placeholder="Nome do personagem" aria-label="Nome do personagem">
            <button class="btn btn-sm" id="wz-gerar-nome" title="Gerar nome pela raça">${icon('d20', { label: 'Gerar nome pela raça' })}</button>
            <select id="wz-alin" aria-label="Alinhamento"><option value="">Alinhamento…</option>${(D().alinhamentos || []).map((al) => `<option value="${al.id}" ${draft.identidade.alinhamento === al.id ? 'selected' : ''}>${esc(al.nome)}</option>`).join('')}</select>
            <button class="btn btn-sm" id="wz-aleatorio" title="Gerar um personagem completo e coerente">${icon('sparkle')} Aleatório completo</button>
          </div>
          <div class="wizard-passos" role="navigation" aria-label="Passos">
            ${PASSOS.map((p, i) => `<button class="passo ${i < passo ? 'feito' : ''}" ${i === passo ? 'aria-current="step"' : ''} data-passo="${i}">${i < passo ? '✓ ' : (i + 1) + ' · '}${p.rotulo}</button>`).join('')}
          </div>
          <div id="wizard-corpo"></div>
          <div class="wz-nav" id="wizard-nav">
            <span class="espaco"></span>
            <button class="btn" id="wz-voltar" ${passo === 0 ? 'disabled' : ''}>← Voltar</button>
            ${passo < PASSOS.length - 1 ? `<button class="btn btn-primary" id="wz-avancar">Próximo: ${esc(proxRotulo)} →</button>` : ''}
          </div>` : '<div id="livre-corpo"></div>'}`;

      el.querySelector('#modo-guiado').onclick = () => { modo = 'guiado'; rerender(App); };
      el.querySelector('#modo-livre').onclick = () => { modo = 'livre'; rerender(App); };

      if (modo === 'livre') {
        renderLivre(el.querySelector('#livre-corpo'), App);
        return;
      }
      // Topo persistente: nome grava direto no draft (oninput, sem rerender — não perde o foco).
      const nomeInp = el.querySelector('#wz-nome');
      if (nomeInp) nomeInp.oninput = () => { draft.identidade.nome = nomeInp.value; };
      const alinSel = el.querySelector('#wz-alin');
      if (alinSel) alinSel.onchange = () => { draft.identidade.alinhamento = alinSel.value; };
      const btnNome = el.querySelector('#wz-gerar-nome');
      if (btnNome) btnNome.onclick = () => { if (gerarNomePelaRaca(App) && nomeInp) nomeInp.value = draft.identidade.nome; };
      el.querySelectorAll('[data-passo]').forEach((b) => {
        b.onclick = () => { passo = parseInt(b.dataset.passo, 10); rerender(App); };
      });
      const bal = el.querySelector('#wz-aleatorio');
      if (bal) bal.onclick = () => App.confirmar('Personagem aleatório', 'Gerar um personagem completo e coerente? Você poderá ajustar tudo na Revisão.', () => {
        draft = gerarAleatorio(App); passo = PASSOS.length - 1; rolagens4d6 = null; rerender(App);
        App.toast(icon('d20') + ' Personagem gerado — revise e ajuste.', 'ok');
      }, 'Gerar');
      const corpo = el.querySelector('#wizard-corpo');
      const mapa = {
        raca: [passoRaca, bindRaca], classe: [passoClasse, bindClasse],
        atributos: [passoAtributos, bindAtributos], antecedente: [passoAntecedente, bindAntecedente],
        equipamento: [passoEquipamento, bindEquipamento], magias: [passoMagias, bindMagias],
        historia: [passoHistoria, bindHistoria],
        revisao: [passoRevisao, bindRevisao],
      };
      const [renderFn, bindFn] = mapa[passoAtual.id];
      corpo.innerHTML = renderFn(App);
      bindFn(corpo, App);
      const av = el.querySelector('#wz-avancar');
      if (av) av.onclick = () => {
        // Pula magias para não-conjuradores.
        passo++;
        if (PASSOS[passo] && PASSOS[passo].id === 'magias' && !ehConjurador()) passo++;
        rerender(App);
      };
      const vt = el.querySelector('#wz-voltar');
      if (vt) vt.onclick = () => {
        passo--;
        if (PASSOS[passo] && PASSOS[passo].id === 'magias' && !ehConjurador()) passo--;
        rerender(App);
      };
    },
  };

  // _reset limpa TODO o estado de módulo (o shell chama ao trocar/criar campanha — draft não vaza entre saves).
  g.DND.wizard = {
    _getDraft: () => draft,
    _reset: () => { draft = null; passo = 0; rolagens4d6 = null; magiaFoco = null; magiaBusca = ''; magiaCirc = null; lojaCat = 'armas'; lojaBusca = ''; },
    _gerarAleatorio: gerarAleatorio,
  };
})(typeof window !== 'undefined' ? window : globalThis);
