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

  // ===================== PASSOS DO GUIADO =====================

  function passoRaca(App) {
    const { esc, tip } = U();
    return `
      <p class="ajuda-inline" style="margin-bottom:12px">A raça define traços natos: bônus de atributo, deslocamento, visão no escuro e habilidades como resistências. ${tip('Não existe escolha errada — os bônus de atributo é que combinam melhor com certas classes (ex.: +2 DES favorece ladinos).')}</p>
      ${racas().map((r) => `
        <button class="opcao-cartao" aria-pressed="${draft.racas[0] === r.id}" data-raca="${r.id}">
          <b>${g.DND.icons.raca(r.id)} ${esc(U().nomeBi(r))}</b>
          <span style="float:right;color:var(--ink-faint);font-size:.8rem">${Object.entries(r.asi || {}).map(([k, v]) => k.toUpperCase() + ' +' + v).join(', ') || 'atributos à escolha'}</span>
          <br><span style="color:var(--ink-dim);font-size:.88rem">${esc(r.descricaoCurta || '')}</span>
        </button>`).join('')}
      <div id="raca-detalhe"></div>`;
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
    const r = draft.racas[0] ? C().getRaca(draft.racas[0]) : null;
    const det = el.querySelector('#raca-detalhe');
    if (r && det) {
      det.innerHTML = `<div class="card" style="margin-top:8px"><h3>${U().esc(r.nome)}</h3>
        <p>Deslocamento ${r.deslocamento} m · ${r.visaoEscuro ? 'visão no escuro ' + r.visaoEscuro + ' m' : 'sem visão no escuro'} · Idiomas: ${U().esc((r.idiomas || []).join(', '))}</p>
        ${(r.tracos || []).map((t) => `<p><b>${U().esc(t.nome)}.</b> ${U().esc(t.resumo)}</p>`).join('')}
        ${draft.asiRacialEscolha ? `<p class="ajuda-inline">Bônus à escolha aplicado em DES e CON (+1/+1) — ajuste depois no modo Livre, se quiser.</p>` : ''}</div>`;
    }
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
    return `
      <p class="ajuda-inline" style="margin-bottom:12px">A classe é a profissão do herói — define o que você faz em combate, seus pontos de vida e se conjura magias. ${tip('Para a primeira vez: Guerreiro é direto, Clérigo cura e luta, Mago tem o maior arsenal de magias (mas é frágil).')}</p>
      ${classesLista().map((c) => `
        <button class="opcao-cartao" aria-pressed="${sel && sel.classe === c.id}" data-classe="${c.id}">
          <b>${g.DND.icons.classe(c.id)} ${esc(U().nomeBi(c))}</b>
          <span style="float:right;color:var(--ink-faint);font-size:.8rem">d${c.dadoVida} PV · ${c.conjuracao ? 'conjurador' : 'marcial'}</span>
          <br><span style="color:var(--ink-dim);font-size:.88rem">${esc(c.descricaoCurta || '')}</span>
        </button>`).join('')}
      ${sel ? `
      <div class="card" style="margin-top:8px">
        <div class="linha">
          ${U().campo('Nível inicial', `<input type="number" id="cl-nivel" min="1" max="20" value="${sel.nivel || 1}" style="width:90px">`, 'Comece no 1 se for sua primeira vez.')}
        </div>
        <div id="cl-sub"></div>
      </div>` : ''}`;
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
          <div class="coluna" style="gap:6px">${subs.map((sc) => `
            <button class="btn ${draft.classes[0].subclasse === sc.id ? 'btn-primary' : ''}" data-sub="${sc.id}" style="text-align:left;display:block">
              <b>${esc(nomeBi(sc))}</b><br>
              <span class="ajuda-inline">${(sc.features || []).filter((f) => f.nivel <= (draft.classes[0].nivel || 1)).map((f) => esc(f.nome)).join(' · ') || ''}</span>
            </button>`).join('')}</div>
          ${!draft.classes[0].subclasse ? '<p class="estado-erro" style="margin-top:6px">Escolha uma subclasse para continuar.</p>' : ''}
          ${(() => {
            const scSel = subs.find((x) => x.id === draft.classes[0].subclasse);
            const oi = scSel && scSel.opcoesInternas;
            const nv = draft.classes[0].nivel || 1;
            const qtd = oi ? qtdOpcoesNoNivel(oi, nv) : 0;
            if (!oi || qtd < 1) return '';
            draft.escolhasSubclasse = draft.escolhasSubclasse || {};
            const escolhidas = draft.escolhasSubclasse[oi.categoria] || [];
            const { esc } = U();
            return `<div style="margin-top:12px"><p><b>${esc(scSel.nome)}</b> — escolha ${qtd} ${esc(oi.rotulo)}:
              <span class="badge">${escolhidas.length}/${qtd}</span></p>
              <div class="coluna" style="gap:6px">${(oi.opcoes || []).map((op) => `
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
        sub.innerHTML = `<p class="ajuda-inline">A subclasse (${subs.length ? U().esc(subs.map((x) => x.nome).join(' / ')) : '—'}) é escolhida no nível ${nivelSub}.</p>`;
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
    return `
      <p class="ajuda-inline" style="margin-bottom:12px">Os 6 atributos são a base de tudo. O que importa é o <b>modificador</b>: (valor − 10) ÷ 2. ${tip('Priorize o atributo-chave da classe: FOR/DES para marciais, INT para mago, SAB para clérigo/druida, CAR para bardo/bruxo/feiticeiro/paladino.')}</p>
      <div class="linha" style="margin-bottom:12px">
        ${metodos.map(([id, r, d2]) => `<button class="btn btn-sm ${met === id ? 'btn-primary' : ''}" data-met="${id}" title="${esc(d2)}">${r}</button>`).join('')}
      </div>
      ${met === 'pointbuy' ? `<p><span class="badge ${custoAtual != null && custoAtual <= 27 ? 'badge-ok' : 'badge-err'}">${custoAtual == null ? 'valores 8–15' : custoAtual + ' / 27 pontos'}</span></p>` : ''}
      ${met === '4d6' ? `<div class="linha" style="margin-bottom:8px"><button class="btn" id="rolar-4d6">${icon('d20')} Rolar 6 × 4d6</button>${rolagens4d6 ? `<span>Resultados: <b>${rolagens4d6.join(', ')}</b> — distribua abaixo</span>` : ''}</div>` : ''}
      <div class="grid-3">
        ${C().ATRIBUTOS.map((a) => {
          const base = draft.atributos[a];
          const bonusRacial = ((raca && raca.asi && raca.asi[a]) || 0) + ((draft.asiRacialEscolha && draft.asiRacialEscolha[a]) || 0);
          const final = base + bonusRacial;
          return `<div class="atributo-caixa">
            <div class="nome">${C().NOME_ATRIBUTO[a]}</div>
            ${met === 'array'
              ? `<select data-attr="${a}" aria-label="${C().NOME_ATRIBUTO[a]}">${[15, 14, 13, 12, 10, 8].map((v) => `<option value="${v}" ${base === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`
              : met === '4d6' && rolagens4d6
                ? `<select data-attr="${a}" aria-label="${C().NOME_ATRIBUTO[a]}">${rolagens4d6.map((v) => `<option value="${v}" ${base === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`
                : `<input type="number" data-attr="${a}" min="${met === 'pointbuy' ? 8 : 3}" max="${met === 'pointbuy' ? 15 : 18}" value="${base}" aria-label="${C().NOME_ATRIBUTO[a]}" style="text-align:center">`}
            <div class="valor">${bonusRacial ? `+${bonusRacial} racial → <b>${final}</b>` : `final ${final}`} (${C().fmtMod(C().mod(final))})</div>
          </div>`;
        }).join('')}
      </div>
      ${met === 'array' ? `<p class="ajuda-inline" id="array-aviso"></p>` : ''}`;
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
    return `
      <p class="ajuda-inline" style="margin-bottom:12px">O antecedente é a vida do herói antes da aventura — dá 2 perícias e tabelas de personalidade. ${tip('As perícias do antecedente somam-se às da classe. Perícia treinada = seu bônus de proficiência entra na rolagem.')}</p>
      <div class="grid-2">
        ${antecedentes().map((a) => `
          <button class="opcao-cartao" aria-pressed="${draft.identidade.antecedente === a.id}" data-ant="${a.id}">
            <b>${esc(U().nomeBi(a))}</b> ${a.origem === 'original' ? '<span class="badge">conteúdo original</span>' : '<span class="badge">SRD</span>'}
            <br><span style="color:var(--ink-dim);font-size:.85rem">${esc((a.descricao || '').slice(0, 110))}…</span>
            <br><span style="font-size:.8rem;color:var(--ink-faint)">Perícias: ${(a.pericias || []).join(', ')}</span>
          </button>`).join('')}
      </div>
      ${cl ? `
      <div class="card" style="margin-top:12px">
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
      </div>` : '<p class="estado-erro">Escolha uma classe antes (passo anterior).</p>'}
      <div class="card" style="margin-top:12px">
        ${U().campo('Nome do personagem', `<input type="text" id="ant-nome" value="${esc(draft.identidade.nome)}" placeholder="Tharin Punho-de-Ferro">`, null, 'Sem inspiração? O gerador de nomes usa a cultura da sua raça.')}
        <div class="linha">
          <button class="btn btn-sm" id="gerar-nome">${icon('d20')} Gerar nome pela raça</button>
          ${U().campo('Alinhamento', `<select id="ant-alin"><option value="">—</option>${(D().alinhamentos || []).map((al) => `<option value="${al.id}" ${draft.identidade.alinhamento === al.id ? 'selected' : ''}>${esc(al.nome)}</option>`).join('')}</select>`)}
        </div>
      </div>`;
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
    const nome = el.querySelector('#ant-nome');
    if (nome) nome.onchange = () => { draft.identidade.nome = nome.value; };
    const alin = el.querySelector('#ant-alin');
    if (alin) alin.onchange = () => { draft.identidade.alinhamento = alin.value; };
    const btnNome = el.querySelector('#gerar-nome');
    if (btnNome) btnNome.onclick = () => {
      const rng = g.DND.prng.liveRng();
      const tab = (D().tabelas || {}).nomes || {};
      const mapa = { anao: 'anao', elfo: 'elfo', 'meio-elfo': 'elfo', halfling: 'halfling', humano: 'humano', 'meio-orc': 'orc', draconato: 'draconato', tiefling: 'tiefling', gnomo: 'gnomo' };
      const cultura = tab[mapa[draft.racas[0]] || 'humano'] || tab.humano;
      if (!cultura) { App.toast('Tabelas de nomes indisponíveis.', 'erro'); return; }
      const genero = draft.aparencia.rosto === 'fem' ? 'fem' : 'masc';
      const nomeGerado = rng.pick(cultura[genero] || cultura.masc) + ' ' + rng.pick(cultura.familia || ['']);
      draft.identidade.nome = nomeGerado.trim();
      rerender(App);
    };
  }

  function passoEquipamento(App) {
    const { esc, tip } = U();
    const cl = classeDraft();
    if (!cl) return '<p class="estado-erro">Escolha uma classe antes.</p>';
    const eq = D().equipamento || {};
    const modoEq = draft._modoEquip || 'pacote';
    return `
      <p class="ajuda-inline" style="margin-bottom:12px">Todo aventureiro começa equipado. Use o pacote da classe (rápido e equilibrado) ou compre item a item com o ouro inicial. ${tip('O pacote é a escolha padrão; comprar dá liberdade, mas exige conhecer os preços.')}</p>
      <div class="linha" style="margin-bottom:12px">
        <button class="btn ${modoEq === 'pacote' ? 'btn-primary' : ''}" id="eq-pacote">${icon('chest')} Pacote da classe</button>
        <button class="btn ${modoEq === 'ouro' ? 'btn-primary' : ''}" id="eq-ouro">${icon('coin')} Comprar com ouro (${esc((cl.equipInicial && cl.equipInicial.ouroAlternativo) || '—')})</button>
      </div>
      ${modoEq === 'pacote' ? `
        <div class="card"><h3>Equipamento inicial — ${esc(cl.nome)}</h3>
          <ul>${((cl.equipInicial && cl.equipInicial.opcoes) || []).map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
          <p class="ajuda-inline">O kit completo entra no inventário; ajuste opções (a)/(b) depois, na aba Inventário.</p>
        </div>` : `
        <div class="card"><h3>Ouro inicial</h3>
          <div class="linha"><button class="btn" id="rolar-ouro">${icon('d20')} Rolar ${esc((cl.equipInicial && cl.equipInicial.ouroAlternativo) || '5d4 × 10 po')}</button>
          <b id="ouro-res">${draft.moedas.po ? draft.moedas.po + ' po' : ''}</b></div>
          <p class="ajuda-inline">Compre itens na aba Inventário depois — armaduras: ${(eq.armaduras || []).slice(0, 4).map((a) => esc(a.nome)).join(', ')}…</p>
        </div>`}
      <div class="card" style="margin-top:12px">
        <h3>Armadura equipada ${tip('A armadura define sua CA. Sem armadura: 10 + DES (bárbaro e monge têm cálculos próprios).')}</h3>
        <div class="linha">
          <select id="eq-arm" aria-label="Armadura">
            <option value="">Sem armadura</option>
            ${(eq.armaduras || []).filter((a) => a.tipo !== 'escudo').map((a) => `<option value="${a.id}" ${draft.armadura.armaduraId === a.id ? 'selected' : ''}>${esc(a.nome)} (CA ${a.caBase}${a.somaDes ? ' + DES' + (a.maxDes ? ' máx ' + a.maxDes : '') : ''})</option>`).join('')}
          </select>
          <label class="linha" style="gap:6px"><input type="checkbox" id="eq-escudo" ${draft.armadura.escudo ? 'checked' : ''}> Escudo (+2)</label>
        </div>
      </div>`;
  }
  function bindEquipamento(el, App) {
    const cl = classeDraft();
    const setModo = (m) => { draft._modoEquip = m; rerender(App); };
    const bp = el.querySelector('#eq-pacote');
    if (bp) bp.onclick = () => {
      setModoEquipPacote();
      setModo('pacote');
    };
    const bo = el.querySelector('#eq-ouro');
    if (bo) bo.onclick = () => setModo('ouro');
    function setModoEquipPacote() {
      // pacote:true — linhas de equipInicial são descrições de pacote ("(a) X ou (b) Y"), não itens contáveis.
      draft.equipamento = ((cl.equipInicial && cl.equipInicial.opcoes) || []).map((o) => ({ nome: o, qtd: 1, pacote: true }));
    }
    if (draft._modoEquip !== 'ouro' && !draft.equipamento.length && cl) setModoEquipPacote();
    const ro = el.querySelector('#rolar-ouro');
    if (ro) ro.onclick = () => {
      const expr = ((cl.equipInicial && cl.equipInicial.ouroAlternativo) || '5d4').match(/(\d+d\d+)/);
      const mult = /×\s*10|x\s*10/.test((cl.equipInicial && cl.equipInicial.ouroAlternativo) || '') ? 10 : 1;
      const r = g.DND.dice.roll(expr ? expr[1] : '5d4', {});
      draft.moedas.po = r.total * mult;
      draft.equipamento = [];
      App.toast(`${icon('d20')} Ouro inicial: ${draft.moedas.po} po`, 'dado');
      rerender(App);
    };
    const arm = el.querySelector('#eq-arm');
    if (arm) arm.onchange = () => { draft.armadura.armaduraId = arm.value || null; rerender(App); };
    const esc2 = el.querySelector('#eq-escudo');
    if (esc2) esc2.onchange = () => { draft.armadura.escudo = esc2.checked; rerender(App); };
  }

  function passoMagias(App) {
    const { esc, tip } = U();
    if (!ehConjurador()) {
      return U().estadoVazio('🗡️', 'Classe marcial', 'Sua classe não conjura magias neste nível — siga para a aparência.') ;
    }
    const cl = classeDraft();
    const nv = draft.classes[0].nivel || 1;
    const d = C().derivar(draft);
    const cj = d.conjuracao;
    const magias = (D().magias || []).filter((m) => (m.classes || []).includes(cl.id));
    const maxCirc = cj.slots ? cj.slots.reduce((mx, s, i) => (s > 0 ? i + 1 : mx), 0) : (cj.slotsPacto ? cj.slotsPacto.circulo : 1);
    const meta = D().magiasMeta || {};
    const cobertura = meta.completas && meta.completas[cl.id];
    const truquesSel = draft.magias.conhecidas.filter((id) => { const m = magias.find((x) => x.id === id); return m && m.circulo === 0; });
    const magiasSel = draft.magias.conhecidas.filter((id) => { const m = magias.find((x) => x.id === id); return m && m.circulo > 0; });
    const limiteConhecidas = cj.conhecidasMax != null ? cj.conhecidasMax : null;
    return `
      <p class="ajuda-inline" style="margin-bottom:8px">CD das suas magias: <b>${cj.cd}</b> · ataque mágico: <b>${C().fmtMod(cj.ataque)}</b> · ${cj.slots ? 'espaços: ' + cj.slots.filter((s) => s > 0).map((s, i) => s + '×' + (i + 1) + 'º').join(', ') : ''}${cj.slotsPacto ? `pacto: ${cj.slotsPacto.slots}×${cj.slotsPacto.circulo}º` : ''}
      ${tip(cj.preparada ? 'Sua classe PREPARA magias: escolha aqui as que conhece/tem acesso; a cada descanso longo você marca as preparadas do dia na ficha (' + cj.preparadasMax + ' por vez).' : 'Sua classe CONHECE um repertório fixo: ' + (limiteConhecidas || '—') + ' magias + ' + (cj.truques || 0) + ' truques neste nível.')}</p>
      ${!cobertura ? `<p class="estado-erro" style="margin-bottom:8px">Lista de magias de ${esc(cl.nome)} é <b>parcial</b> nesta versão — mago e clérigo estão completos até o 3º círculo.</p>` : ''}
      <p><b>Truques</b>: ${truquesSel.length}/${cj.truques || 0} · <b>Magias</b>: ${magiasSel.length}${limiteConhecidas ? '/' + limiteConhecidas : ''} ${cj.preparada ? `(prepare até ${cj.preparadasMax}/dia na ficha)` : ''}</p>
      ${[0, 1, 2, 3, 4, 5].filter((c2) => c2 <= maxCirc).map((circ) => {
        const doCirc = magias.filter((m) => m.circulo === circ);
        if (!doCirc.length) return '';
        return `<h3 style="margin-top:12px">${circ === 0 ? 'Truques' : circ + 'º círculo'}</h3>
          <div class="linha">${doCirc.map((m) => `<button class="btn btn-sm ${draft.magias.conhecidas.includes(m.id) ? 'btn-primary' : ''}" data-magia="${m.id}" title="${esc(m.resumo || '')}">${esc(m.nome)}</button>`).join('')}</div>`;
      }).join('')}`;
  }
  function bindMagias(el, App) {
    const cl = classeDraft();
    if (!cl || !ehConjurador()) return;
    const d = C().derivar(draft);
    const cj = d.conjuracao;
    const magias = (D().magias || []);
    el.querySelectorAll('[data-magia]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.magia;
        const m = magias.find((x) => x.id === id);
        if (draft.magias.conhecidas.includes(id)) {
          draft.magias.conhecidas = draft.magias.conhecidas.filter((x) => x !== id);
        } else {
          const doTipo = draft.magias.conhecidas.filter((x) => {
            const mm = magias.find((y) => y.id === x);
            return mm && (m.circulo === 0 ? mm.circulo === 0 : mm.circulo > 0);
          });
          const limite = m.circulo === 0 ? cj.truques : (cj.conhecidasMax != null ? cj.conhecidasMax : Infinity);
          if (limite != null && doTipo.length >= limite && !draft.homebrew) {
            App.toast(m.circulo === 0 ? `Limite de ${limite} truques neste nível.` : `Limite de ${limite} magias conhecidas neste nível.`, 'erro');
            return;
          }
          draft.magias.conhecidas.push(id);
        }
        rerender(App);
      };
    });
  }

  function passoHistoria(App) {
    const { esc, tip } = U();
    const ant = draft.identidade.antecedente ? C().getAntecedente(draft.identidade.antecedente) : null;
    const h = draft.historia;
    const grupo = (chave, rotulo, fonte) => `
      <div class="card" style="margin-bottom:8px"><h3 style="font-size:1rem">${rotulo} ${tip('Clique em 🎲 para sortear da tabela do seu antecedente, ou escreva o seu.')}</h3>
        <div class="linha">
          <input type="text" data-hist="${chave}" value="${esc((h[chave] || [])[0] || '')}" placeholder="—" style="flex:1">
          <button class="btn btn-sm" data-sorteia="${chave}" ${fonte && fonte.length ? '' : 'disabled'}>${icon('d20',{label:'Sortear'})}</button>
        </div></div>`;
    return `
      <p class="ajuda-inline" style="margin-bottom:12px">Personalidade transforma números em personagem. As tabelas vêm do antecedente <b>${ant ? esc(ant.nome) : '—'}</b>.</p>
      ${grupo('tracos', 'Traço de personalidade', ant && ant.tracos)}
      ${grupo('ideais', 'Ideal', ant && ant.ideais)}
      ${grupo('vinculos', 'Vínculo', ant && ant.vinculos)}
      ${grupo('defeitos', 'Defeito', ant && ant.defeitos)}
      <div class="card">
        <h3 style="font-size:1rem">História (backstory) ${tip('2–5 frases bastam: de onde veio, o que quer, o que perdeu. O botão gera um gancho para destravar.')}</h3>
        <textarea data-hist-back placeholder="Órfã criada por mercadores anões, Kira aprendeu que todo segredo tem um preço...">${esc(h.backstory || '')}</textarea>
        <div class="linha" style="margin-top:8px"><button class="btn btn-sm" id="hist-gancho">${icon('d20')} Gancho de história</button></div>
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
      ${erros.length ? `<div class="estado-erro" style="margin-bottom:12px"><b>Antes de concluir:</b><ul>${erros.map((e) => `<li>${esc(e)}</li>`).join('')}</ul></div>` : ''}
      ${vazios.length ? `<div class="card" style="margin-bottom:12px"><b>${icon('note')} Campos em branco (opcionais):</b> ${vazios.map(esc).join(', ')}. <span class="ajuda-inline">A ficha funciona assim, mas preencher deixa-a completa.</span></div>` : ''}
      <div class="grid-2">
        <div class="card" style="text-align:center">
          ${g.DND.avatar.iniciais(draft.identidade.nome, 160)}
          <h2 style="margin-top:8px">${esc(draft.identidade.nome || 'Sem nome')}</h2>
          <p style="color:var(--ink-dim)">${raca ? esc(raca.nome) : '?'} ${cl ? esc(cl.nome) : '?'}${d.subclassePrimaria ? ' (' + esc(d.subclassePrimaria.nome) + ')' : ''} nível ${d.nivelTotal}</p>
        </div>
        <div class="card">
          <div class="grid-3" style="gap:8px">
            ${C().ATRIBUTOS.map((a) => `<div class="atributo-caixa"><div class="nome">${a.toUpperCase()}</div><div class="modif">${C().fmtMod(d.mods[a])}</div><div class="valor">${d.atributos[a]}</div></div>`).join('')}
          </div>
          <p style="margin-top:12px">PV <b>${d.pvMax}</b> · CA <b>${d.ca}</b> · Iniciativa <b>${C().fmtMod(d.iniciativa)}</b> · Desloc. <b>${d.deslocamento} m</b> · Prof. <b>+${d.prof}</b> · Percepção passiva <b>${d.percepcaoPassiva}</b></p>
          ${d.conjuracao ? `<p>Magia: CD <b>${d.conjuracao.cd}</b>, ataque <b>${C().fmtMod(d.conjuracao.ataque)}</b></p>` : ''}
          <p>Perícias: ${d.proficientes.map((p) => { const pp = (D().pericias || []).find((x) => x.id === p); return pp ? esc(pp.nome) : p; }).join(', ') || '—'}</p>
        </div>
      </div>
      <div class="linha" style="justify-content:center;margin-top:16px">
        <button class="btn btn-primary" id="rev-concluir" ${erros.length ? 'disabled' : ''} style="font-size:1.05rem;min-height:52px">${icon('sword')} Concluir e abrir a ficha</button>
      </div>`;
  }
  function bindRevisao(el, App) {
    const btn = el.querySelector('#rev-concluir');
    if (btn) btn.onclick = () => concluir(App);
  }

  function concluir(App) {
    const erros = C().validarPc(draft);
    if (erros.length) { App.toast(erros[0], 'erro'); return; }
    const d = C().derivar(draft);
    draft.pv.max = d.pvMax;
    draft.pv.atual = d.pvMax;
    delete draft._modoEquip;
    const novoPc = draft;
    App.commit('Criar personagem ' + (novoPc.identidade.nome || ''), (c) => {
      c.personagens.push(novoPc);
    });
    App.state.pcAtualId = novoPc.id;
    draft = null;
    passo = 0;
    rolagens4d6 = null;
    App.navegar('ficha', { tour: true });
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
    // equipamento-pacote (não contável) + personalidade/história do antecedente
    d.equipamento = ((cl.equipInicial && cl.equipInicial.opcoes) || []).map((o) => ({ nome: o, qtd: 1, pacote: true }));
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
            <label class="linha" style="gap:8px"><input type="checkbox" id="lv-homebrew" ${draft.homebrew ? 'checked' : ''}> Modo Homebrew (desliga validações) ${U().tip('Com Homebrew ligado, limites como Point Buy 27 e magias conhecidas deixam de ser aplicados. Os cálculos continuam automáticos, com override manual disponível.')}</label>
          </div>
          <div class="card">
            <h3>Atributos (base, sem bônus racial)</h3>
            <div class="grid-3" style="gap:8px">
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
            ${g.DND.avatar.iniciais(draft.identidade.nome, 180)}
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
      inp.onchange = () => { draft.atributos[inp.dataset.lvAttr] = parseInt(inp.value, 10) || 10; rerender(App); };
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
      el.innerHTML = `
        <div class="linha" style="justify-content:space-between;margin-bottom:8px">
          <h1>${icon('wizard')} Criar personagem</h1>
          <div class="papel-toggle" role="group" aria-label="Modo de criação">
            <button aria-pressed="${modo === 'guiado'}" id="modo-guiado">Guiado</button>
            <button aria-pressed="${modo === 'livre'}" id="modo-livre">Livre</button>
          </div>
        </div>
        ${modo === 'guiado' ? `
          <div class="linha" style="margin-bottom:8px"><button class="btn btn-sm" id="wz-aleatorio">${icon('d20')} Personagem aleatório completo</button></div>
          <div class="wizard-passos" role="navigation" aria-label="Passos">
            ${PASSOS.map((p, i) => `<button class="passo ${i < passo ? 'feito' : ''}" ${i === passo ? 'aria-current="step"' : ''} data-passo="${i}">${i < passo ? '✓ ' : ''}${p.rotulo}</button>`).join('')}
          </div>
          <div id="wizard-corpo"></div>
          <div class="linha" style="justify-content:space-between;margin-top:16px" id="wizard-nav">
            <button class="btn" id="wz-voltar" ${passo === 0 ? 'disabled' : ''}>← Voltar</button>
            ${passo < PASSOS.length - 1 ? '<button class="btn btn-primary" id="wz-avancar">Avançar →</button>' : ''}
          </div>` : '<div id="livre-corpo"></div>'}`;

      el.querySelector('#modo-guiado').onclick = () => { modo = 'guiado'; rerender(App); };
      el.querySelector('#modo-livre').onclick = () => { modo = 'livre'; rerender(App); };

      if (modo === 'livre') {
        renderLivre(el.querySelector('#livre-corpo'), App);
        return;
      }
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

  g.DND.wizard = { _getDraft: () => draft, _reset: () => { draft = null; passo = 0; }, _gerarAleatorio: gerarAleatorio };
})(typeof window !== 'undefined' ? window : globalThis);
