/* Ferramentas do mestre (§18) — geradores (loot, nomes, NPC relâmpago,
   encontro aleatório, clima, taverna, rumores), calculadora de XP, rolador,
   conversor de moedas e calendário de campanha. Tudo via DND_DATA.tabelas + PRNG. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // ===================== Lógica pura (funciona em Node) =====================

  // 1 po = 10 pp = 100 pc; 1 pe = 5 pp; 1 pl = 10 po. Base: peça de cobre.
  var TAXA_COBRE = { pc: 1, pp: 10, pe: 50, po: 100, pl: 1000 };

  function converterMoedas(valor, de, para) {
    if (TAXA_COBRE[de] == null || TAXA_COBRE[para] == null) return null;
    return (valor * TAXA_COBRE[de]) / TAXA_COBRE[para];
  }

  // "3d6 × 10 pc + 2d6 × 10 pp + 1d6 po" → [{moeda, valor}] rolado termo a termo.
  function rolarFormulaMoedas(formula, rng) {
    var partes = [];
    var termos = String(formula).split('+');
    for (var i = 0; i < termos.length; i++) {
      var m = termos[i].trim().match(/^(\d+d\d+)(?:\s*[×x*]\s*(\d+))?\s*(pc|pp|pe|po|pl)$/i);
      if (!m) return null;
      var r = g.DND.dice.roll(m[1], { rng: rng });
      if (r.erro) return null;
      partes.push({ moeda: m[3].toLowerCase(), valor: r.total * (m[2] ? parseInt(m[2], 10) : 1) });
    }
    return partes;
  }

  // "2, 1/4, 1/4" → {crs:[...], invalidos:[...]} validado contra XP_POR_CR.
  function parseCRs(txt) {
    var brutos = String(txt).split(/[,;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var crs = [], invalidos = [];
    for (var i = 0; i < brutos.length; i++) {
      if (g.DND.calc.XP_POR_CR[brutos[i]] != null) crs.push(brutos[i]);
      else invalidos.push(brutos[i]);
    }
    return { crs: crs, invalidos: invalidos };
  }

  // Avança o calendário (meses de 30 dias, 12 meses por ano).
  function avancarDias(calendario, n) {
    calendario.dia = (calendario.dia || 1) + n;
    while (calendario.dia > 30) { calendario.dia -= 30; calendario.mes = (calendario.mes || 1) + 1; }
    while (calendario.mes > 12) { calendario.mes -= 12; calendario.ano = (calendario.ano || 1) + 1; }
    return calendario;
  }

  g.DND.ferramentas = {
    converterMoedas: converterMoedas,
    rolarFormulaMoedas: rolarFormulaMoedas,
    parseCRs: parseCRs,
    avancarDias: avancarDias,
    TAXA_COBRE: TAXA_COBRE,
  };

  if (typeof document === 'undefined') return; // telas só abaixo desta linha

  // ============================ Tela de mestre ==============================

  g.DND.telas = g.DND.telas || {};

  // Caches locais: sobrevivem aos re-renders disparados por commits.
  const resultados = {}; // cardId → {html, texto}
  const seeds = {};      // cardId → string da seed
  let ultimoNpc = null;  // último NPC relâmpago gerado (para "Salvar como NPC")
  let ultimoPanteon = null; // último panteão gerado (para "Salvar no panteão da campanha")
  let ultimoLoot = null; // último loot gerado (para "Enviar ao tesouro da campanha")

  const NOME_MOEDA = { pc: 'cobre (pc)', pp: 'prata (pp)', pe: 'electro (pe)', po: 'ouro (po)', pl: 'platina (pl)' };
  const COR_DIF = { trivial: '#6b7f6b', 'fácil': '#3e7d4e', 'médio': '#a08427', 'difícil': '#b06427', mortal: '#a83232' };

  function tabelas() { return (g.DND_DATA && g.DND_DATA.tabelas) || null; }

  function rngDoCard(id) {
    const seed = (seeds[id] || '').trim();
    return seed ? g.DND.prng.createRng(seed) : g.DND.prng.liveRng();
  }

  function opcoes(chaves, rotulos) {
    return chaves.map((k) => `<option value="${g.DND.ui.esc(k)}">${g.DND.ui.esc(rotulos ? rotulos[k] || k : k)}</option>`).join('');
  }

  function classificar(xpAjustado, limiares) {
    const nomes = ['fácil', 'médio', 'difícil', 'mortal'];
    let dif = 'trivial';
    for (let i = 0; i < 4; i++) if (xpAjustado >= limiares[i]) dif = nomes[i];
    return dif;
  }

  function salvarNoDiario(App, titulo, texto) {
    App.commit('Anotar no diário', (cc) => {
      cc.diario.push({
        id: g.DND.state.uid('dia'),
        quando: new Date().toISOString(),
        sessao: (cc.meta && cc.meta.sessaoAtual) || 0,
        titulo: '🎲 ' + titulo,
        texto,
        mestreOnly: true,
      });
    });
    App.toast(icon('diary') + ' Resultado anotado no diário (só mestre).', 'ok');
  }

  // ------------------------------------------------------------- geradores
  // Cada gerador: {titulo, icone, controles?():html, gerar(rng, card, App) → {html, texto} | null}
  function definirGeradores() {
    const { esc } = g.DND.ui;
    const T = tabelas();
    const ger = {};
    if (!T) return ger;

    ger.loot = {
      titulo: 'Loot', icone: icon('coin'),
      controles: () => g.DND.ui.campo('Faixa de CR', `<select data-ctl="faixa">${opcoes(Object.keys(T.loot))}</select>`),
      gerar(rng, card) {
        const faixa = card.querySelector('[data-ctl="faixa"]').value;
        const t = T.loot[faixa];
        const moedas = rolarFormulaMoedas(t.moedas, rng);
        if (!moedas) return null;
        const nItens = rng.die(3);
        const itens = rng.shuffle(t.itens.slice()).slice(0, nItens);
        const moedasTxt = moedas.map((p) => p.valor.toLocaleString('pt-BR') + ' ' + p.moeda).join(' + ');
        ultimoLoot = { faixa: faixa, moedasTxt: moedasTxt, itens: itens.slice() };
        return {
          html: `<p><b>Moedas (CR ${esc(faixa)}):</b> ${esc(moedasTxt)}</p><ul>${itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
            <button class="btn btn-sm" data-salvar-tesouro style="margin-top:var(--sp-2)">${icon('coin')} Enviar ao tesouro da campanha</button>`,
          texto: 'Loot (CR ' + faixa + ') — Moedas: ' + moedasTxt + '. Itens: ' + itens.join('; ') + '.',
        };
      },
    };

    ger.nomes = {
      titulo: 'Nomes', icone: icon('names'),
      controles: () => g.DND.ui.campo('Cultura', `<select data-ctl="cultura">${opcoes(Object.keys(T.nomes))}</select>`)
        + g.DND.ui.campo('Gênero', '<select data-ctl="genero"><option value="masc">masculino</option><option value="fem">feminino</option></select>'),
      gerar(rng, card) {
        const cultura = card.querySelector('[data-ctl="cultura"]').value;
        const genero = card.querySelector('[data-ctl="genero"]').value;
        const t = T.nomes[cultura];
        if (!t) return null;
        const nomes = [];
        for (let i = 0; i < 5; i++) nomes.push(rng.pick(t[genero]) + ' ' + rng.pick(t.familia));
        return {
          html: `<ul>${nomes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`,
          texto: 'Nomes (' + cultura + ', ' + genero + '): ' + nomes.join('; ') + '.',
        };
      },
    };

    ger.npc = {
      titulo: 'NPC relâmpago', icone: icon('mask'),
      gerar(rng) {
        const cultura = rng.pick(Object.keys(T.nomes));
        const genero = rng.pick(['masc', 'fem']);
        const t = T.nomes[cultura];
        const nome = rng.pick(t[genero]) + ' ' + rng.pick(t.familia);
        const traco = rng.pick(T.tracosNpc);
        const mania = rng.pick(T.manias);
        const objetivo = rng.pick(T.objetivos);
        const segredo = rng.pick(T.segredos);
        ultimoNpc = { nome, traco, mania, objetivo, segredo };
        return {
          html: `
            <div class="linha" style="gap:var(--sp-3);align-items:flex-start">
              <div>${g.DND.avatar.iniciais(nome, 96)}</div>
              <div style="flex:1">
                <p><b>${esc(nome)}</b> <span class="badge">${esc(cultura)}</span></p>
                <p style="font-size:.88rem"><b>Traço:</b> ${esc(traco)}<br><b>Mania:</b> ${esc(mania)}<br><b>Objetivo:</b> ${esc(objetivo)}<br><b>Segredo:</b> 🤫 ${esc(segredo)}</p>
                <button class="btn btn-sm" data-salvar-npc>${icon('save')} Salvar como NPC</button>
              </div>
            </div>`,
          texto: 'NPC: ' + nome + '. Traço: ' + traco + '. Mania: ' + mania + '. Objetivo: ' + objetivo + '. Segredo: ' + segredo + '.',
        };
      },
    };

    ger.encontro = {
      titulo: 'Encontro aleatório', icone: icon('monsters'),
      controles: () => g.DND.ui.campo('Bioma', `<select data-ctl="bioma">${opcoes(Object.keys(T.encontrosPorBioma))}</select>`)
        + g.DND.ui.campo('Nível do grupo', '<select data-ctl="faixa"><option value="1-4">1–4</option><option value="5-10">5–10</option><option value="11+">11+</option></select>'),
      gerar(rng, card) {
        const bioma = card.querySelector('[data-ctl="bioma"]').value;
        const faixa = card.querySelector('[data-ctl="faixa"]').value;
        const ids = (T.encontrosPorBioma[bioma] || {})[faixa];
        if (!ids || !ids.length) return null;
        const id = rng.pick(ids);
        const m = ((g.DND_DATA && g.DND_DATA.monstros) || []).find((x) => x.id === id);
        if (!m) return null;
        const qtd = rng.die(4);
        const xp = m.xp * qtd;
        const xpAjust = Math.round(xp * g.DND.calc.multiplicadorEncontro(qtd));
        return {
          html: `<p><b>${qtd}× ${esc(g.DND.ui.nomeBi(m))}</b> <span class="badge">CR ${esc(m.cr)}</span></p>
            <p style="font-size:.88rem">XP total: <b>${xp.toLocaleString('pt-BR')}</b> · ajustado: <b>${xpAjust.toLocaleString('pt-BR')}</b> (×${g.DND.calc.multiplicadorEncontro(qtd)})</p>`,
          texto: 'Encontro aleatório (' + bioma + ', nível ' + faixa + '): ' + qtd + '× ' + m.nome + ' (CR ' + m.cr + '), XP total ' + xp + ', ajustado ' + xpAjust + '.',
        };
      },
    };

    ger.clima = {
      titulo: 'Clima', icone: icon('weather'),
      controles: () => g.DND.ui.campo('Região', `<select data-ctl="tipo">${opcoes(Object.keys(T.clima))}</select>`),
      gerar(rng, card) {
        const tipo = card.querySelector('[data-ctl="tipo"]').value;
        const clima = rng.pick(T.clima[tipo]);
        return {
          html: `<p>${esc(clima)}</p>`,
          texto: 'Clima (' + tipo + '): ' + clima,
        };
      },
    };

    ger.taverna = {
      titulo: 'Taverna', icone: icon('beer'),
      gerar(rng) {
        const nome = rng.pick(T.tavernas.nomes);
        const pratos = rng.shuffle(T.tavernas.pratos.slice()).slice(0, 2);
        const bebida = rng.pick(T.tavernas.bebidas);
        const clientela = rng.pick(T.tavernas.clientela);
        return {
          html: `<p><b>${esc(nome)}</b></p>
            <p style="font-size:.88rem"><b>No cardápio:</b> ${esc(pratos[0])}; ${esc(pratos[1])}<br><b>Para beber:</b> ${esc(bebida)}<br><b>Clientela:</b> ${esc(clientela)}</p>`,
          texto: 'Taverna "' + nome + '". Pratos: ' + pratos.join('; ') + '. Bebida: ' + bebida + '. Clientela: ' + clientela + '.',
        };
      },
    };

    ger.rumores = {
      titulo: 'Rumores', icone: icon('rumor'),
      gerar(rng) {
        const tres = rng.shuffle(T.rumores.slice()).slice(0, 3);
        return {
          html: `<ul>${tres.map((r) => `<li style="font-size:.88rem">${esc(r)}</li>`).join('')}</ul>`,
          texto: 'Rumores: ' + tres.join(' | '),
        };
      },
    };

    ger.panteon = {
      titulo: 'Panteão', icone: icon('church'),
      controles: () => g.DND.ui.campo('Quantidade', '<select data-ctl="qtd"><option value="3">3 deuses</option><option value="5">5 deuses</option><option value="7">7 deuses</option></select>')
        + g.DND.ui.campo('Cultura', `<select data-ctl="cultura">${opcoes(Object.keys(T.nomes))}</select>`),
      gerar(rng, card) {
        const mundo = (g.DND_DATA && g.DND_DATA.mundo) || null;
        const alinhamentos = (g.DND_DATA && g.DND_DATA.alinhamentos) || null;
        if (!mundo || !mundo.dominios || !mundo.titulosDivinos || !mundo.simbolosSagrados || !alinhamentos) return null;
        const cultura = card.querySelector('[data-ctl="cultura"]').value;
        const qtd = Math.max(1, parseInt(card.querySelector('[data-ctl="qtd"]').value, 10) || 3);
        const t = T.nomes[cultura];
        if (!t) return null;
        const tipos = ['deus maior', 'deus menor', 'semideus'];
        const deuses = [];
        for (let i = 0; i < qtd; i++) {
          const genero = rng.pick(['masc', 'fem']);
          const pilha = (t[genero] && t[genero].length) ? t[genero] : (t.masc || t.fem);
          const primeiro = rng.pick(pilha);
          const titulo = rng.pick(mundo.titulosDivinos);
          const nDom = rng.int(1, 3);
          const dominios = rng.shuffle(mundo.dominios.slice()).slice(0, nDom).map((d) => d.nome);
          deuses.push({
            nome: primeiro + ', ' + titulo,
            titulos: titulo,
            dominios,
            alinhamento: rng.pick(alinhamentos).nome,
            simbolo: rng.pick(mundo.simbolosSagrados),
            tipo: rng.pick(tipos),
            aliados: [],
            rivais: [],
          });
        }
        // Relações internas: aliado ~40%, rival ~30% (nunca a si mesmo).
        if (deuses.length > 1) {
          for (let i = 0; i < deuses.length; i++) {
            const outros = deuses.filter((_, j) => j !== i);
            if (rng.chance(0.4)) {
              const aliado = rng.pick(outros);
              if (deuses[i].aliados.indexOf(aliado.nome) < 0) deuses[i].aliados.push(aliado.nome);
            }
            if (rng.chance(0.3)) {
              const rival = rng.pick(outros);
              if (deuses[i].rivais.indexOf(rival.nome) < 0) deuses[i].rivais.push(rival.nome);
            }
          }
        }
        ultimoPanteon = { cultura, deuses };
        const linhas = deuses.map((d) => `
          <tr>
            <td><b>${esc(d.nome)}</b></td>
            <td><span class="badge">${esc(d.tipo)}</span></td>
            <td>${esc(d.alinhamento)}</td>
            <td style="font-size:.82rem">${esc(d.dominios.join(', '))}</td>
            <td style="font-size:.82rem">${esc(d.simbolo)}</td>
            <td style="font-size:.82rem">${d.aliados.length ? '🤝 ' + esc(d.aliados.join(', ')) : ''}${d.aliados.length && d.rivais.length ? '<br>' : ''}${d.rivais.length ? icon('sword') + ' ' + esc(d.rivais.join(', ')) : ''}</td>
          </tr>`).join('');
        const html = `
          <div style="overflow-x:auto">
            <table class="tabela"><thead><tr>
              <th>Nome</th><th>Tipo</th><th>Alinhamento</th><th>Domínios</th><th>Símbolo</th><th>Relações</th>
            </tr></thead><tbody>${linhas}</tbody></table>
          </div>
          <button class="btn btn-sm" data-salvar-panteon style="margin-top:var(--sp-2)">${icon('save')} Salvar no panteão da campanha</button>`;
        const texto = 'Panteão (' + cultura + ', ' + deuses.length + ' divindades):\n'
          + deuses.map((d) => '- ' + d.nome + ' [' + d.tipo + ', ' + d.alinhamento + ']. Domínios: '
            + d.dominios.join(', ') + '. Símbolo: ' + d.simbolo + '.'
            + (d.aliados.length ? ' Aliados: ' + d.aliados.join(', ') + '.' : '')
            + (d.rivais.length ? ' Rivais: ' + d.rivais.join(', ') + '.' : '')).join('\n');
        return { html, texto };
      },
    };

    return ger;
  }

  // ---------------------------------------------------------------- render
  g.DND.telas.ferramentas = {
    titulo: 'Ferramentas',
    render(el, App) {
      const { esc, tip, campo, estadoVazio } = g.DND.ui;
      if (App.state.papel === 'jogador') {
        el.innerHTML = estadoVazio(icon('lock'), 'Visão do mestre', 'O cinto de ferramentas (geradores, loot, calendário) é exclusivo do mestre. Alterne para o papel de Mestre para acessar.');
        return;
      }
      const T = tabelas();
      if (!T) {
        el.innerHTML = g.DND.ui.estadoErro('As tabelas de geração (data/tables.js) não foram carregadas — os geradores ficam indisponíveis.');
        return;
      }
      const c = App.state.campanha;
      const ger = definirGeradores();

      const cardGerador = (id) => {
        const gd = ger[id];
        return `
        <div class="card" data-card="${id}">
          <div class="card-titulo"><span>${gd.icone} ${esc(gd.titulo)}</span></div>
          ${gd.controles ? gd.controles() : ''}
          <div class="linha" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap;margin:6px 0">
            <button class="btn btn-primary btn-sm" data-gerar="${id}">${icon('d20')} Gerar</button>
            <input type="text" data-seed="${id}" placeholder="seed (opcional)" value="${esc(seeds[id] || '')}" style="width:9em" title="Com uma seed, o resultado é sempre o mesmo (reproduzível)">
            <button class="btn btn-sm" data-diario="${id}">${icon('diary')} → Diário</button>
          </div>
          <div data-resultado="${id}">${resultados[id] ? resultados[id].html : `<p class="ajuda-inline">Clique em ${icon('d20')} Gerar.</p>`}</div>
        </div>`;
      };

      const cal = (c.meta && c.meta.calendario) || { dia: 1, mes: 1, ano: 1490, notas: '' };

      el.innerHTML = `<div id="ferr-raiz">
        <h1 style="margin-bottom:var(--sp-1)">🧰 Ferramentas do mestre</h1>
        <p class="ajuda-inline" style="margin-bottom:var(--sp-3)">Geradores com PRNG semeável ${tip('Deixe a seed vazia para resultados ao vivo. Preencha uma seed (número ou palavra) para reproduzir o mesmo resultado depois.')} — e o botão ${icon('diary')} anota o resultado no diário como nota só do mestre.</p>
        <div class="grid-3">
          ${cardGerador('loot')}
          ${cardGerador('nomes')}
          ${cardGerador('npc')}
          ${cardGerador('encontro')}
          ${cardGerador('clima')}
          ${cardGerador('taverna')}
          ${cardGerador('rumores')}
          ${cardGerador('panteon')}

          <div class="card" data-card="calcxp">
            <div class="card-titulo"><span>🧮 Calculadora de XP</span></div>
            ${campo('Nº de PCs', '<input type="number" data-ctl="npcs" value="4" min="1" max="10">')}
            ${campo('Nível do grupo', '<input type="number" data-ctl="nivel" value="3" min="1" max="20">')}
            ${campo('CRs dos monstros', '<input type="text" data-ctl="crs" placeholder="2, 1/4, 1/4">', 'Separe por vírgula. Frações como 1/8, 1/4, 1/2 valem.')}
            <div class="linha" style="align-items:center;gap:var(--sp-2);margin:6px 0">
              <button class="btn btn-primary btn-sm" data-calcxp>🧮 Calcular</button>
              <button class="btn btn-sm" data-diario="calcxp">${icon('diary')} → Diário</button>
            </div>
            <div data-resultado="calcxp">${resultados.calcxp ? resultados.calcxp.html : '<p class="ajuda-inline">Preencha e calcule.</p>'}</div>
          </div>

          <div class="card" data-card="rolador">
            <div class="card-titulo"><span>${icon('d20')} Rolador universal</span></div>
            ${campo('Expressão', '<input type="text" data-ctl="expr" placeholder="2d6+3, 4d6dl, 1d20...">')}
            <div class="linha" style="align-items:center;gap:var(--sp-2);flex-wrap:wrap;margin:6px 0">
              <button class="btn btn-primary btn-sm" data-rolar>${icon('d20')} Rolar</button>
              <input type="text" data-seed="rolador" placeholder="seed (opcional)" value="${esc(seeds.rolador || '')}" style="width:9em">
              <button class="btn btn-sm" data-diario="rolador">${icon('diary')} → Diário</button>
            </div>
            <div data-resultado="rolador">${resultados.rolador ? resultados.rolador.html : '<p class="ajuda-inline">Ex.: 2d6+3. Sem seed, usa o toast animado do shell.</p>'}</div>
          </div>

          <div class="card" data-card="moedas">
            <div class="card-titulo"><span>🪙 Conversor de moedas</span></div>
            ${campo('Valor', '<input type="number" data-ctl="valor" value="100" step="any">')}
            ${campo('De', `<select data-ctl="de">${opcoes(Object.keys(NOME_MOEDA), NOME_MOEDA)}</select>`)}
            ${campo('Para', `<select data-ctl="para">${opcoes(Object.keys(NOME_MOEDA), NOME_MOEDA)}</select>`)}
            <div class="linha" style="align-items:center;gap:var(--sp-2);margin:6px 0">
              <button class="btn btn-primary btn-sm" data-converter>↔ Converter</button>
            </div>
            <div data-resultado="moedas">${resultados.moedas ? resultados.moedas.html : '<p class="ajuda-inline">1 po = 10 pp = 100 pc · 1 pe = 5 pp · 1 pl = 10 po.</p>'}</div>
          </div>

          <div class="card" data-card="calendario">
            <div class="card-titulo"><span>📅 Calendário de campanha</span></div>
            <p style="font-size:1.15rem;margin:4px 0"><b>Dia ${cal.dia || 1} do mês ${cal.mes || 1}, ano ${cal.ano || 1}</b></p>
            <p class="ajuda-inline">Meses de 30 dias, 12 meses por ano.</p>
            <div class="linha" style="gap:var(--sp-2);margin:6px 0">
              <button class="btn btn-sm" data-cal="1">☀️ +1 dia</button>
              <button class="btn btn-sm" data-cal="7">${icon('calendar')} +1 semana</button>
            </div>
            ${campo('Notas do calendário', `<textarea data-cal-notas rows="2" placeholder="Festival da colheita no dia 15...">${esc(cal.notas || '')}</textarea>`)}
          </div>
        </div>
      </div>`;

      const raiz = el.querySelector('#ferr-raiz');

      // Seeds persistem entre re-renders.
      raiz.querySelectorAll('[data-seed]').forEach((inp) => {
        inp.oninput = () => { seeds[inp.dataset.seed] = inp.value; };
      });

      // Delegação de cliques (raiz é recriada a cada render — sem listeners duplicados).
      raiz.onclick = (ev) => {
        const btnGerar = ev.target.closest('[data-gerar]');
        if (btnGerar) {
          const id = btnGerar.dataset.gerar;
          const card = raiz.querySelector(`[data-card="${id}"]`);
          const res = ger[id].gerar(rngDoCard(id), card, App);
          if (!res) { App.toast('Não foi possível gerar — verifique as tabelas.', 'erro'); return; }
          resultados[id] = res;
          card.querySelector(`[data-resultado="${id}"]`).innerHTML = res.html;
          return;
        }
        const btnDiario = ev.target.closest('[data-diario]');
        if (btnDiario) {
          const id = btnDiario.dataset.diario;
          if (!resultados[id]) { App.toast('Gere um resultado primeiro.', ''); return; }
          const titulo = ger[id] ? ger[id].titulo : (id === 'calcxp' ? 'Calculadora de XP' : id === 'rolador' ? 'Rolagem' : id);
          salvarNoDiario(App, titulo, resultados[id].texto);
          return;
        }
        if (ev.target.closest('[data-salvar-npc]')) { salvarNpc(App); return; }
        if (ev.target.closest('[data-salvar-panteon]')) { salvarPanteon(App); return; }
        if (ev.target.closest('[data-salvar-tesouro]')) { salvarTesouro(App); return; }
        if (ev.target.closest('[data-calcxp]')) { calcularXp(raiz, App); return; }
        if (ev.target.closest('[data-rolar]')) { rolarUniversal(raiz, App); return; }
        if (ev.target.closest('[data-converter]')) { converter(raiz, App); return; }
        const btnCal = ev.target.closest('[data-cal]');
        if (btnCal) { avancarCalendario(App, parseInt(btnCal.dataset.cal, 10)); return; }
      };

      const notas = raiz.querySelector('[data-cal-notas]');
      notas.onchange = () => {
        App.commit('Notas do calendário', (cc) => {
          cc.meta.calendario = cc.meta.calendario || { dia: 1, mes: 1, ano: 1490 };
          cc.meta.calendario.notas = notas.value;
        });
      };
    },
  };

  // ----------------------------------------------------- handlers especiais
  function salvarNpc(App) {
    const { esc } = g.DND.ui;
    if (!ultimoNpc) { App.toast('Gere um NPC relâmpago primeiro.', ''); return; }
    const dados = ultimoNpc;
    App.commit('Salvar NPC ' + dados.nome, (cc) => {
      const npc = g.DND.state.novoNpc();
      npc.nome = dados.nome;
      npc.papel = 'NPC relâmpago';
      npc.segredos = dados.segredo;
      npc.notas = 'Traço: ' + dados.traco + '\nMania: ' + dados.mania + '\nObjetivo: ' + dados.objetivo;
      npc.mestreOnly = true;
      cc.npcs.push(npc);
    });
    App.toast(icon('save') + ' <b>' + esc(dados.nome) + '</b> salvo em NPCs.', 'ok');
  }

  function salvarTesouro(App) {
    if (!ultimoLoot) { App.toast('Gere um loot primeiro.', ''); return; }
    const dados = ultimoLoot;
    const uid = g.DND.state.uid;
    App.commit('Enviar loot ao tesouro', (cc) => {
      cc.tesouro = cc.tesouro || [];
      if (dados.moedasTxt) cc.tesouro.push({ id: uid('tes'), nome: 'Moedas do saque (CR ' + dados.faixa + ')', valor: dados.moedasTxt, quem: 'no baú do grupo', notas: '' });
      for (const it of dados.itens) cc.tesouro.push({ id: uid('tes'), nome: it, valor: '', quem: 'no baú do grupo', notas: 'Loot CR ' + dados.faixa });
    });
    App.toast(icon('coin') + ' Loot enviado ao tesouro (' + (dados.itens.length + (dados.moedasTxt ? 1 : 0)) + ' entradas).', 'ok');
  }

  function salvarPanteon(App) {
    const { esc } = g.DND.ui;
    if (!ultimoPanteon || !ultimoPanteon.deuses.length) { App.toast('Gere um panteão primeiro.', ''); return; }
    const dados = ultimoPanteon;
    App.commit('Gerar panteão', (cc) => {
      cc.deidades = cc.deidades || [];
      // 1ª passada: cria as deidades e registra nome→id.
      const novas = [];
      const idPorNome = {};
      dados.deuses.forEach((d) => {
        const dea = g.DND.state.novaDeidade();
        dea.nome = d.nome;
        dea.titulos = d.titulos;
        dea.alinhamento = d.alinhamento;
        dea.dominios = d.dominios.slice();
        dea.tipo = d.tipo;
        dea.simbolo = d.simbolo;
        dea.mestreOnly = true;
        idPorNome[d.nome] = dea.id;
        novas.push({ dea, src: d });
      });
      // 2ª passada: resolve aliados/rivais por nome → id.
      novas.forEach(({ dea, src }) => {
        dea.aliados = src.aliados.map((n) => idPorNome[n]).filter(Boolean);
        dea.rivais = src.rivais.map((n) => idPorNome[n]).filter(Boolean);
        cc.deidades.push(dea);
      });
    });
    App.toast(icon('save') + ' Panteão com <b>' + esc(String(dados.deuses.length)) + '</b> divindades salvo.', 'ok');
  }

  function calcularXp(raiz, App) {
    const { esc } = g.DND.ui;
    const card = raiz.querySelector('[data-card="calcxp"]');
    const nPcs = Math.max(1, parseInt(card.querySelector('[data-ctl="npcs"]').value, 10) || 1);
    const nivel = Math.min(20, Math.max(1, parseInt(card.querySelector('[data-ctl="nivel"]').value, 10) || 1));
    const parsed = parseCRs(card.querySelector('[data-ctl="crs"]').value);
    if (parsed.invalidos.length) {
      App.toast('CR inválido: ' + esc(parsed.invalidos.join(', ')) + '. Use valores como 2, 1/4, 1/2.', 'erro');
      return;
    }
    if (!parsed.crs.length) { App.toast('Informe ao menos um CR.', 'erro'); return; }
    const n = parsed.crs.length;
    const xpTotal = parsed.crs.reduce((s, cr) => s + g.DND.calc.XP_POR_CR[cr], 0);
    const mult = g.DND.calc.multiplicadorEncontro(n);
    const xpAjust = Math.round(xpTotal * mult);
    const limiares = g.DND.calc.LIMIAR_ENCONTRO[nivel - 1].map((x) => x * nPcs);
    const dif = classificar(xpAjust, limiares);
    const porPc = Math.floor(xpTotal / nPcs);
    resultados.calcxp = {
      html: `
        <p style="font-size:.9rem">
          <b>${n}</b> monstro${n > 1 ? 's' : ''} · XP total <b>${xpTotal.toLocaleString('pt-BR')}</b> · ajustado <b>${xpAjust.toLocaleString('pt-BR')}</b> (×${mult})<br>
          Dificuldade: <span class="badge" style="background:${COR_DIF[dif] || '#666'};color:#fff">${esc(dif)}</span><br>
          Limiares (${nPcs} PC${nPcs > 1 ? 's' : ''} nível ${nivel}): fácil ${limiares[0]} · médio ${limiares[1]} · difícil ${limiares[2]} · mortal ${limiares[3]}<br>
          XP por PC: <b>${porPc.toLocaleString('pt-BR')}</b>
        </p>`,
      texto: 'Cálculo de XP: ' + n + ' monstros (CRs ' + parsed.crs.join(', ') + '), XP total ' + xpTotal
        + ', ajustado ' + xpAjust + ' (×' + mult + '), dificuldade ' + dif + ' para ' + nPcs
        + ' PCs de nível ' + nivel + ', ' + porPc + ' XP por PC.',
    };
    card.querySelector('[data-resultado="calcxp"]').innerHTML = resultados.calcxp.html;
  }

  function rolarUniversal(raiz, App) {
    const { esc } = g.DND.ui;
    const card = raiz.querySelector('[data-card="rolador"]');
    const expr = card.querySelector('[data-ctl="expr"]').value.trim();
    if (!expr) { App.toast('Digite uma expressão, ex.: 2d6+3.', ''); return; }
    const seed = (seeds.rolador || '').trim();
    let r;
    if (seed) {
      r = g.DND.dice.roll(expr, { rng: g.DND.prng.createRng(seed) });
      if (r.erro) { App.toast(esc(r.erro), 'erro'); return; }
      App.toast(icon('d20') + ' ' + esc(g.DND.dice.formatResult(r)) + ' <span class="badge">seed: ' + esc(seed) + '</span>', 'dado');
    } else {
      r = App.rolarDado(expr, { rotulo: 'Rolador' });
      if (!r || r.erro) return;
    }
    resultados.rolador = {
      html: `<p><b>${r.total}</b> <span style="font-size:.85rem;color:var(--ink-faint,#888)">${esc(g.DND.dice.formatResult(r))}${seed ? ' · seed: ' + esc(seed) : ''}</span></p>`,
      texto: 'Rolagem: ' + g.DND.dice.formatResult(r) + (seed ? ' (seed: ' + seed + ')' : ''),
    };
    card.querySelector('[data-resultado="rolador"]').innerHTML = resultados.rolador.html;
  }

  function converter(raiz, App) {
    const { esc } = g.DND.ui;
    const card = raiz.querySelector('[data-card="moedas"]');
    const valor = parseFloat(card.querySelector('[data-ctl="valor"]').value);
    const de = card.querySelector('[data-ctl="de"]').value;
    const para = card.querySelector('[data-ctl="para"]').value;
    if (isNaN(valor)) { App.toast('Informe um valor numérico.', 'erro'); return; }
    const res = converterMoedas(valor, de, para);
    if (res == null) { App.toast('Moeda desconhecida.', 'erro'); return; }
    const arred = Math.round(res * 100) / 100;
    resultados.moedas = {
      html: `<p><b>${esc(valor.toLocaleString('pt-BR'))} ${esc(de)}</b> = <b>${esc(arred.toLocaleString('pt-BR'))} ${esc(para)}</b></p>`,
      texto: valor + ' ' + de + ' = ' + arred + ' ' + para,
    };
    card.querySelector('[data-resultado="moedas"]').innerHTML = resultados.moedas.html;
  }

  function avancarCalendario(App, dias) {
    App.commit('Avançar calendário (+' + dias + ' dia' + (dias > 1 ? 's' : '') + ')', (cc) => {
      cc.meta.calendario = cc.meta.calendario || { dia: 1, mes: 1, ano: 1490, notas: '' };
      avancarDias(cc.meta.calendario, dias);
    });
    const cal = App.state.campanha.meta.calendario;
    App.toast('📅 Agora é dia ' + cal.dia + ' do mês ' + cal.mes + ', ano ' + cal.ano + '.', 'ok');
  }
})(typeof window !== 'undefined' ? window : globalThis);
