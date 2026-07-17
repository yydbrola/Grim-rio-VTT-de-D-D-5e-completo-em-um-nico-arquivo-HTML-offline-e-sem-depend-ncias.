/* ✦ Gerar aventura por nível (N1–N5) → grafo no Roteiro (+ entidades no Mundo).
   N1–N2: 100% OFFLINE — sorteia encontros CURADOS (tabelas.encontrosPorBioma)
   escalados pelo nível médio e nº de PJs (limiares oficiais de XP + multiplicador).
   N3–N5: IA em 2 PASSES — (1) ESQUELETO do grafo; (2) PREENCHER cada nó lendo só
   a premissa + ≤10 nós ADJACENTES + resumos de arcos anteriores (checkpoint a
   cada 10 nós = memória hierárquica) — com FALLBACK determinístico offline por
   estágio e por nó. N3+ também populam NPCs/locais/missões via o núcleo puro do
   aventura.js (_gerarFallback/_sanitizar/_aplicar), tudo num único commit.
   Limites anti-erro/custo: máx 200 nós/campanha (aviso a 150), máx 4 saídas por
   nó, janela de 10 adjacentes, orçamento de nós por nível.
   Núcleo PURO (orçamento/esqueleto/encontro/limites) — testável no QG. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  const ORCAMENTO = { N1: [1, 3], N2: [3, 6], N3: [4, 8], N4: [10, 20], N5: [30, 50] };
  const LIMITES = { MAX_NOS_CAMPANHA: 200, AVISO_NOS: 150, MAX_SAIDAS: 4, JANELA_ADJ: 10, ARCO: 10 };
  // 1ª e 2ª saída de cada tipo de nó (p/ ligar arestas do esqueleto sem conhecer handles).
  const SAIDA1 = {
    start: 'out', exposition: 'next', 'read-aloud': 'next', flashback: 'next', 'dialogue-hub': 'r0',
    'skill-check': 'sucesso', combat: 'vitoria', roll: 'next', reward: 'next', 'random-table': 'f0',
    'set-flag': 'next', condition: 'verdadeiro', time: 'next', entity: 'out',
  };
  const SAIDA2 = { 'skill-check': 'falha', combat: 'derrota', condition: 'falso', 'dialogue-hub': 'r1', 'random-table': 'f1' };

  function contarNos(c) {
    return ((c && c.roteiros) || []).reduce(function (s, r) { return s + ((r.nodos || []).length); }, 0);
  }
  // Limite duro de 200 nós/campanha; aviso amarelo a partir de 150.
  function permitido(c, adicionar) {
    const atual = contarNos(c);
    if (atual + adicionar > LIMITES.MAX_NOS_CAMPANHA) return { ok: false, atual: atual };
    return { ok: true, atual: atual, aviso: (atual + adicionar) >= LIMITES.AVISO_NOS };
  }

  function nivelGrupo(c) {
    const pcs = (c && c.personagens) || [];
    let soma = 0, n = 0;
    for (const pc of pcs) {
      let nv = 1;
      try { nv = g.DND.calc.derivar(pc).nivelTotal || 1; } catch (e) { nv = 1; }
      soma += nv; n++;
    }
    return { nivel: n ? Math.max(1, Math.min(20, Math.round(soma / n))) : 1, nPcs: n || 4 };
  }

  // ---- Encontro CURADO (offline): sorteia do banco por bioma+faixa e escala a
  // quantidade até ~médio/difícil para o grupo (multiplicador oficial de encontro).
  function encontroCurado(rng, c, opts) {
    opts = opts || {};
    const T = (g.DND_DATA && g.DND_DATA.tabelas) || {};
    const tab = T.encontrosPorBioma || {};
    const biomas = Object.keys(tab);
    if (!biomas.length) return null;
    const bioma = (opts.bioma && tab[opts.bioma]) ? opts.bioma : rng.pick(biomas);
    const nivel = Math.max(1, Math.min(20, opts.nivel || 1));
    const faixa = nivel <= 4 ? '1-4' : (nivel <= 10 ? '5-10' : '11+');
    const ids = tab[bioma][faixa] || tab[bioma]['1-4'] || [];
    if (!ids.length) return null;
    const monstros = (g.DND_DATA && g.DND_DATA.monstros) || [];
    const id = rng.pick(ids);
    const m = monstros.find(function (x) { return x.id === id; });
    if (!m || !m.xp) return null;
    const nPcs = Math.max(1, opts.nPcs || 4);
    const L = g.DND.calc.LIMIAR_ENCONTRO[nivel - 1];
    const alvo = ((L[1] + L[2]) / 2) * nPcs; // entre médio e difícil p/ o grupo
    const ajustado = function (q) { return Math.round(m.xp * q * g.DND.calc.multiplicadorEncontro(q)); };
    let qtd = 1;
    while (qtd < 8 && ajustado(qtd + 1) <= alvo) qtd++;
    const xpAjust = ajustado(qtd);
    const dif = g.DND.sessao ? g.DND.sessao.classificarDificuldade(xpAjust, L.map(function (x) { return x * nPcs; })) : '';
    return { bioma: bioma, monstroId: id, nome: m.nome, cr: m.cr, qtd: qtd, xpTotal: m.xp * qtd, xpAjust: xpAjust, dif: dif };
  }

  // ---- Esqueleto DETERMINÍSTICO offline (também é o fallback dos níveis com IA) ----
  // Devolve {nos:[{key,tipo,titulo,payload,col,row}], arestas:[{de,handle,para}]}.
  function esqueletoFallback(rng, nivel, ctx) {
    ctx = ctx || {};
    const enc = ctx.encontro || null;
    const inimigos = enc ? (enc.qtd > 1 ? enc.qtd + '× ' + enc.nome : enc.nome) : 'inimigos à altura do grupo';
    const local = ctx.local || (enc ? 'o(a) ' + enc.bioma : 'a estrada');
    const npc = ctx.npc || 'um informante nervoso';
    const T = ctx.tema ? ' — ' + ctx.tema : '';
    const nos = [], arestas = [];
    const add = function (key, tipo, titulo, payload, col, row) {
      nos.push({ key: key, tipo: tipo, titulo: String(titulo).slice(0, 48), payload: payload || {}, col: col || 0, row: row || 0 });
      return key;
    };
    const liga = function (de, handle, para) { arestas.push({ de: de, handle: handle, para: para }); };

    if (nivel === 'N1') {
      // Encontro pronto: cena → combate (→ recompensa).
      add('c1', 'exposition', 'A emboscada', { titulo: 'A emboscada', texto: 'O grupo cruza ' + local + ' quando ' + inimigos + ' atacam' + T + '.' }, 0, 0);
      add('c2', 'combat', 'Combate', { titulo: 'Combate', inimigos: inimigos, cr: enc ? String(enc.cr) : '', terreno: enc ? enc.bioma : '' }, 1, 0);
      liga('c1', 'next', 'c2');
      if (rng.chance(0.75)) {
        add('c3', 'reward', 'Espólio', { xp: enc ? String(enc.xpTotal) + ' (total)' : '', ouro: '', itens: 'espólio simples dos atacantes' }, 2, 0);
        liga('c2', 'vitoria', 'c3');
      }
    } else if (nivel === 'N2') {
      // Encontro+ : cena → teste → combate → (mini-chefe) → recompensa; derrota → fim ruim.
      add('c1', 'exposition', 'A aproximação', { titulo: 'A aproximação', texto: 'Rastros levam a ' + local + T + '. Algo grande passou por aqui.' }, 0, 0);
      add('t1', 'skill-check', 'Chegar sem ser visto', { titulo: 'Chegar sem ser visto', atributo: 'Furtividade', cd: 13 }, 1, 0);
      add('b1', 'combat', 'Combate', { titulo: 'Combate', inimigos: inimigos, cr: enc ? String(enc.cr) : '', terreno: enc ? enc.bioma : '' }, 2, 0);
      add('b2', 'combat', 'O mini-chefe', { titulo: 'O mini-chefe', inimigos: enc ? enc.nome + ' alfa' : 'o líder do bando', cr: '', terreno: enc ? enc.bioma : '' }, 3, 0);
      add('r1', 'reward', 'Recompensa', { xp: enc ? String(Math.round(enc.xpTotal * 1.5)) + ' (total)' : '', ouro: '', itens: 'o tesouro do covil' }, 4, 0);
      add('e1', 'end', 'Recuo forçado', { categoria: 'Ruim', texto: 'O grupo recua ferido — o covil segue de pé.' }, 4, 1);
      liga('c1', 'next', 't1');
      liga('t1', 'sucesso', 'b1'); liga('t1', 'falha', 'b1');
      liga('b1', 'vitoria', 'b2'); liga('b1', 'derrota', 'e1');
      liga('b2', 'vitoria', 'r1'); liga('b2', 'derrota', 'e1');
    } else if (nivel === 'N3') {
      // NPC & evento: início → cena → diálogo → teste → combate → recompensa → finais.
      add('s', 'start', 'Início' + T, { titulo: 'Início', premissa: npc + ' procura o grupo com um pedido urgente envolvendo ' + local + '.' }, 0, 0);
      add('c1', 'exposition', 'O chamado', { titulo: 'O chamado', texto: 'Em ' + local + ', ' + npc + ' conta o que viu — e o que teme.' }, 1, 0);
      add('d1', 'dialogue-hub', 'Conversa', { npc: npc, fala: 'Preciso da ajuda de vocês. Mas há algo que não contei…', respostas: ['Ajudar de imediato', 'Pressionar por respostas'] }, 2, 0);
      add('t1', 'skill-check', 'Ler as entrelinhas', { titulo: 'Ler as entrelinhas', atributo: 'Intuição', cd: 14 }, 3, 0);
      add('b1', 'combat', 'O evento irrompe', { titulo: 'O evento irrompe', inimigos: inimigos, cr: enc ? String(enc.cr) : '', terreno: enc ? enc.bioma : '' }, 4, 0);
      add('r1', 'reward', 'Gratidão', { xp: enc ? String(enc.xpTotal) + ' (total)' : '', ouro: '50 po', itens: 'um favor de ' + npc }, 5, 0);
      add('e1', 'end', 'Laços firmados', { categoria: 'Bom', texto: npc + ' honra a palavra — e o grupo ganha um aliado.' }, 6, 0);
      add('e2', 'end', 'Preço alto', { categoria: 'Ruim', texto: 'O evento cobra seu preço; ' + npc + ' desaparece.' }, 6, 1);
      liga('s', 'out', 'c1'); liga('c1', 'next', 'd1');
      liga('d1', 'r0', 't1'); liga('d1', 'r1', 't1');
      liga('t1', 'sucesso', 'b1'); liga('t1', 'falha', 'b1');
      liga('b1', 'vitoria', 'r1'); liga('b1', 'derrota', 'e2');
      liga('r1', 'next', 'e1');
    } else {
      // N4 (início de aventura, SEM final) e N5 (aventura completa): arcos encadeados.
      const arcos = nivel === 'N5' ? rng.int(5, 6) : rng.int(2, 3); // N5: 5–6 arcos · N4: 2–3
      const TEMAS_ARCO = ['A trilha fria', 'O informante', 'A armadilha', 'O covil', 'A revelação', 'O resgate'];
      add('s', 'start', 'Início' + T, { titulo: 'Início', premissa: 'Tudo começa quando ' + npc + ' liga os rumores de ' + local + ' a algo muito maior.' }, 0, 0);
      let prevKey = 's', prevHandle = 'out';
      for (let a = 0; a < arcos; a++) {
        const base = TEMAS_ARCO[a % TEMAS_ARCO.length];
        const kC = add('a' + a + 'c', 'exposition', base, { titulo: base, texto: 'O arco "' + base + '" abre perto de ' + local + '.' }, 1, a);
        liga(prevKey, prevHandle, kC);
        let prox = kC, proxH = 'next', col = 2;
        if (nivel === 'N5') {
          const kL = add('a' + a + 'l', 'read-aloud', 'Ao chegar…', { titulo: 'Ao chegar…', texto: '"O vento muda; algo observa o grupo de perto."' }, col++, a);
          liga(prox, proxH, kL); prox = kL; proxH = 'next';
        }
        const kD = add('a' + a + 'd', 'dialogue-hub', 'Conversa: ' + npc, { npc: npc, fala: 'O caminho se divide aqui. Escolham com cuidado.', respostas: ['Cooperar', 'Pressionar'] }, col++, a);
        liga(prox, proxH, kD);
        const kT = add('a' + a + 't', 'skill-check', 'Teste do arco', { titulo: 'Teste do arco', atributo: a % 2 ? 'Investigação' : 'Percepção', cd: 13 + (a % 3) }, col++, a);
        liga(kD, 'r0', kT); liga(kD, 'r1', kT);
        const kB = add('a' + a + 'b', 'combat', 'Confronto', { titulo: 'Confronto', inimigos: inimigos, cr: enc ? String(enc.cr) : '', terreno: enc ? enc.bioma : '' }, col++, a);
        liga(kT, 'sucesso', kB); liga(kT, 'falha', kB);
        const kR = add('a' + a + 'r', 'reward', 'Espólio do arco', { xp: '', ouro: '', itens: 'pistas para o próximo passo' }, col++, a);
        liga(kB, 'vitoria', kR);
        prevKey = kR; prevHandle = 'next';
      }
      if (nivel === 'N5') {
        const colFim = 8;
        add('fcond', 'condition', 'O segredo veio à tona?', { variavel: 'segredo_revelado', comparador: '==', valor: 'true' }, colFim, Math.floor(arcos / 2));
        liga(prevKey, prevHandle, 'fcond');
        add('fim-bom', 'end', 'Clímax e descanso', { categoria: 'Bom', texto: 'A ameaça cai; ' + local + ' respira de novo.' }, colFim + 1, 0);
        add('fim-sec', 'end', 'O verso oculto', { categoria: 'Secreto', texto: 'O segredo muda tudo — um novo arco se insinua.' }, colFim + 1, 1);
        add('fim-ruim', 'end', 'Queda', { categoria: 'Ruim', texto: 'O grupo falha; o mundo sente o custo.' }, colFim + 1, 2);
        liga('fcond', 'falso', 'fim-bom'); liga('fcond', 'verdadeiro', 'fim-sec');
        nos.filter(function (n) { return n.tipo === 'combat'; }).forEach(function (n) { liga(n.key, 'derrota', 'fim-ruim'); });
      } else {
        add('gancho', 'exposition', 'Gancho aberto', { titulo: 'Gancho aberto', texto: 'A história NÃO fecha aqui — o final pertence às próximas sessões.' }, 8, 0);
        liga(prevKey, prevHandle, 'gancho');
      }
    }
    return { nos: nos, arestas: arestas };
  }

  // Converte o esqueleto num roteiro REAL (ids novos; layout col/row → x/y).
  function paraRoteiro(esq, nome) {
    const Sx = g.DND.state;
    const DEFS = (g.DND.roteiro && g.DND.roteiro.NODE_DEFS) || {};
    const rot = Sx.novoRoteiro(nome || 'Aventura gerada');
    const idPorKey = {};
    (esq.nos || []).forEach(function (n) {
      const tipo = DEFS[n.tipo] ? n.tipo : 'exposition';
      const nn = Sx.novoNodo(tipo, 40 + (n.col || 0) * 240, 40 + (n.row || 0) * 180);
      const base = DEFS[tipo] && DEFS[tipo].payloadDefault ? Sx.deepClone(DEFS[tipo].payloadDefault) : {};
      nn.payload = Object.assign(base, n.payload || {});
      if (n.titulo && nn.payload.titulo == null) nn.payload.titulo = String(n.titulo).slice(0, 48);
      idPorKey[n.key] = nn.id;
      rot.nodos.push(nn);
    });
    (esq.arestas || []).forEach(function (a) {
      if (!idPorKey[a.de] || !idPorKey[a.para]) return;
      rot.arestas.push(Sx.novaAresta(idPorKey[a.de], a.handle || 'out', idPorKey[a.para], 'in'));
    });
    return rot;
  }

  // =============================== IA (2 passes) ===============================
  const SIS_GEN = 'Você é um arquiteto de aventuras de RPG de fantasia (D&D 5e), escrevendo em português do Brasil. '
    + 'Responda APENAS com JSON válido, sem comentários nem texto fora do JSON. Só narrativa — nunca invente regras ou números além dos pedidos.';
  const SCHEMA_NO = {
    start: '{"titulo":"...","premissa":"2-3 frases"}',
    exposition: '{"titulo":"...","texto":"o que o mestre descreve (3-4 frases)"}',
    'read-aloud': '{"titulo":"...","texto":"texto para ler em voz alta aos jogadores"}',
    flashback: '{"titulo":"...","texto":"cena do passado"}',
    'dialogue-hub': '{"npc":"nome","fala":"fala do NPC","respostas":["opção 1","opção 2"]}',
    'skill-check': '{"titulo":"...","atributo":"perícia","cd":14}',
    combat: '{"titulo":"...","inimigos":"quem ataca","terreno":"onde"}',
    roll: '{"expr":"2d6","motivo":"para quê"}',
    reward: '{"xp":"...","ouro":"...","itens":"..."}',
    condition: '{"variavel":"flag_em_snake_case","comparador":"==","valor":"true"}',
    'set-flag': '{"variavel":"flag_em_snake_case","operacao":"definir","valor":"true"}',
    time: '{"quantidade":1,"unidade":"dias"}',
    end: '{"categoria":"Bom|Ruim|Neutro|Secreto","texto":"desfecho"}',
  };
  function sanearPayload(tipo, pj) {
    const DEFS = (g.DND.roteiro && g.DND.roteiro.NODE_DEFS) || {};
    const base = (DEFS[tipo] && DEFS[tipo].payloadDefault) || {};
    const out = {};
    const chaves = Object.keys(base).concat(['titulo']);
    chaves.forEach(function (k) {
      if (pj[k] == null) return;
      if (k === 'respostas') out[k] = Array.isArray(pj[k]) ? pj[k].slice(0, LIMITES.MAX_SAIDAS).map(function (s) { return String(s).slice(0, 60); }) : undefined;
      else if (k === 'cd' || k === 'quantidade') out[k] = Number(pj[k]) || base[k];
      else out[k] = String(pj[k]).slice(0, k === 'titulo' ? 48 : 400);
    });
    return out;
  }
  // Sanea o esqueleto vindo da IA: orçamento, tipos válidos, ≤4 saídas, layout BFS.
  function sanearEsqueletoIA(obj, nivel) {
    if (!obj || !Array.isArray(obj.nos) || !obj.nos.length) return null;
    const DEFS = (g.DND.roteiro && g.DND.roteiro.NODE_DEFS) || {};
    const max = ORCAMENTO[nivel][1];
    const vistos = {};
    const nos = obj.nos.slice(0, max).map(function (n, i) {
      let key = String(n.key || 'n' + i);
      while (vistos[key]) key += 'x';
      vistos[key] = true;
      const tipo = DEFS[n.tipo] && n.tipo !== 'entity' && n.tipo !== 'jump' ? n.tipo : 'exposition';
      return { key: key, tipo: tipo, titulo: String(n.titulo || DEFS[tipo].rotulo).slice(0, 48), payload: { titulo: String(n.titulo || '').slice(0, 48) }, resumo: String(n.resumo || '').slice(0, 140), col: 0, row: 0 };
    });
    const keys = {}; nos.forEach(function (n) { keys[n.key] = n; });
    const porNo = {};
    const arestas = [];
    (obj.arestas || []).forEach(function (par) {
      const de = String((par && par[0]) || ''), para = String((par && par[1]) || '');
      if (!keys[de] || !keys[para] || de === para) return;
      porNo[de] = (porNo[de] || 0) + 1;
      if (porNo[de] > LIMITES.MAX_SAIDAS) return; // poda: máx 4 saídas
      const handle = porNo[de] === 1 ? SAIDA1[keys[de].tipo] : (SAIDA2[keys[de].tipo] || SAIDA1[keys[de].tipo]);
      arestas.push({ de: de, handle: handle, para: para });
    });
    // Layout por BFS a partir do 1º nó (col = distância; row = posição na coluna).
    const filhos = {};
    arestas.forEach(function (a) { (filhos[a.de] = filhos[a.de] || []).push(a.para); });
    const nivelDe = {}; const fila = [nos[0].key]; nivelDe[nos[0].key] = 0;
    while (fila.length) {
      const k = fila.shift();
      (filhos[k] || []).forEach(function (f) { if (nivelDe[f] == null) { nivelDe[f] = nivelDe[k] + 1; fila.push(f); } });
    }
    const porCol = {};
    nos.forEach(function (n) {
      n.col = nivelDe[n.key] != null ? nivelDe[n.key] : 0;
      n.row = porCol[n.col] = (porCol[n.col] || 0);
      porCol[n.col]++;
    });
    return { nos: nos, arestas: arestas };
  }
  async function iaEsqueleto(opts) {
    const faixa = ORCAMENTO[opts.nivel];
    const tipos = Object.keys(SCHEMA_NO).join(', ');
    const user = 'Gere o ESQUELETO de uma aventura (' + opts.nivel + ')' + (opts.tema ? ' com tema/tom "' + opts.tema + '"' : '') + ' como GRAFO.\n'
      + 'Regras: entre ' + faixa[0] + ' e ' + faixa[1] + ' nós; tipos permitidos: ' + tipos + '; no máximo 4 saídas por nó; comece com um "start"'
      + (opts.nivel === 'N4' ? '; NÃO feche com "end" — a aventura fica aberta.' : '; feche com 1 a 3 "end".')
      + (opts.nomes ? '\nUse estas entidades da campanha: ' + opts.nomes + '.' : '')
      + '\nJSON: {"nos":[{"key":"n1","tipo":"start","titulo":"máx 48 chars","resumo":"1 linha"}],"arestas":[["n1","n2"],["n2","n3"]]}';
    const r = await g.DND.aiProvider.chamar([{ role: 'system', content: SIS_GEN }, { role: 'user', content: user }], { max_tokens: 1800, temperature: 0.85 });
    return sanearEsqueletoIA(g.DND.aiPrompts.parseJson(r), opts.nivel);
  }
  async function iaPreencher(esq, opts, onProg) {
    const porKey = {}; esq.nos.forEach(function (n) { porKey[n.key] = n; });
    const adj = {};
    esq.arestas.forEach(function (a) {
      (adj[a.de] = adj[a.de] || []).push(a.para);
      (adj[a.para] = adj[a.para] || []).push(a.de);
    });
    const resumosArcos = []; // checkpoints: memória hierárquica dos arcos anteriores
    let arcoAtual = [];
    for (let i = 0; i < esq.nos.length; i++) {
      const n = esq.nos[i];
      // Janela de backtracking: a IA relê no MÁXIMO 10 nós adjacentes (por conexão).
      const viz = (adj[n.key] || []).slice(0, LIMITES.JANELA_ADJ)
        .map(function (k) { const v = porKey[k]; return v ? v.tipo + ' "' + v.titulo + '"' + (v.resumo ? ': ' + v.resumo : '') : ''; })
        .filter(Boolean);
      const user = 'Premissa: ' + (opts.premissa || opts.tema || 'aventura de fantasia') + '.\n'
        + (resumosArcos.length ? 'Arcos anteriores (resumo): ' + resumosArcos.join(' | ') + '.\n' : '')
        + 'Nós adjacentes: ' + (viz.join(' ; ') || '—') + '.\n'
        + 'Preencha SÓ este nó (' + n.tipo + ') "' + n.titulo + '". Responda JSON no formato: ' + (SCHEMA_NO[n.tipo] || SCHEMA_NO.exposition);
      try {
        const r = await g.DND.aiProvider.chamar([{ role: 'system', content: SIS_GEN }, { role: 'user', content: user }], { max_tokens: 420, temperature: 0.85 });
        const pj = g.DND.aiPrompts.parseJson(r);
        if (pj && typeof pj === 'object') n.payload = Object.assign({}, n.payload, sanearPayload(n.tipo, pj));
      } catch (e) { /* falha por nó → mantém o stub do esqueleto (fallback) */ }
      arcoAtual.push(n.titulo);
      if (arcoAtual.length >= LIMITES.ARCO) { resumosArcos.push(arcoAtual.join(' → ')); arcoAtual = []; } // checkpoint a cada 10 nós
      if (onProg) onProg(i + 1, esq.nos.length);
    }
  }

  // =============================== Orquestração ===============================
  function nomeDoRoteiro(nivel, tema, enc) {
    const base = { N1: 'Encontro', N2: 'Encontro+', N3: 'NPC & evento', N4: 'Início de aventura', N5: 'Aventura' }[nivel] || 'Aventura';
    return '✦ ' + base + (tema ? ' — ' + String(tema).slice(0, 32) : (enc ? ' — ' + enc.nome : ''));
  }

  async function gerar(App, nivel, opts) {
    opts = opts || {};
    const icone = g.icon || function () { return ''; };
    const c = App.state.campanha;
    if (!ORCAMENTO[nivel]) nivel = 'N1';
    const perm = permitido(c, ORCAMENTO[nivel][1]);
    if (!perm.ok) {
      App.toast('Limite de ' + LIMITES.MAX_NOS_CAMPANHA + ' nós por campanha atingido (' + perm.atual + '). Quebre a história em arcos ou exclua roteiros antigos.', 'erro');
      return;
    }
    const rng = g.DND.prng.liveRng();
    const grupo = nivelGrupo(c);
    const enc = encontroCurado(rng, c, { nivel: grupo.nivel, nPcs: grupo.nPcs });

    // N3+ também populam o Mundo: entidades via núcleo puro do aventura.js.
    let draftEnt = null;
    if (nivel !== 'N1' && nivel !== 'N2' && g.DND.aventura) {
      try {
        draftEnt = g.DND.aventura._sanitizar(
          g.DND.aventura._gerarFallback(rng, {}),
          { locais: nivel === 'N5' ? 4 : 2, npcs: nivel === 'N5' ? 5 : 3, missoes: 2 });
      } catch (e) { draftEnt = null; }
    }
    const nomes = {
      npc: draftEnt && draftEnt.npcs && draftEnt.npcs[0] ? draftEnt.npcs[0].nome : null,
      local: draftEnt && draftEnt.locais && draftEnt.locais[0] ? draftEnt.locais[0].nome : null,
    };
    const ctx = { tema: opts.tema, encontro: enc, npc: nomes.npc, local: nomes.local };

    // N3–N5: IA em 2 passes quando ativa; QUALQUER falha cai no esqueleto offline.
    let esq = null;
    const usarIA = (nivel === 'N3' || nivel === 'N4' || nivel === 'N5') && g.DND.aiProvider && g.DND.aiProvider.ativa();
    if (usarIA) {
      App.toast(icone('sparkle') + ' Gerando por IA — passe 1/2 (esqueleto)…', '');
      try {
        esq = await iaEsqueleto({ nivel: nivel, tema: opts.tema, nomes: [nomes.npc, nomes.local].filter(Boolean).join(', ') });
        if (esq) {
          App.toast(icone('sparkle') + ' Passe 2/2 — preenchendo ' + esq.nos.length + ' nós (janela de ' + LIMITES.JANELA_ADJ + ')…', '');
          await iaPreencher(esq, { tema: opts.tema, premissa: draftEnt && draftEnt.premissa }, null);
        }
      } catch (e) { esq = null; }
      if (!esq) App.toast('IA indisponível — usando o gerador offline.', '');
    }
    if (!esq || !esq.nos || !esq.nos.length) esq = esqueletoFallback(rng, nivel, ctx);

    const rot = paraRoteiro(esq, nomeDoRoteiro(nivel, opts.tema, enc));
    App.commit('✦ Gerar aventura ' + nivel, function (cc) {
      if (draftEnt) g.DND.aventura._aplicar(cc, draftEnt);
      cc.roteiros = cc.roteiros || [];
      cc.roteiros.push(rot);
    });
    if (perm.aviso) App.toast('⚠ A campanha passou de ' + LIMITES.AVISO_NOS + ' nós — considere quebrar em arcos.', '');
    App.toast(icone('sparkle') + ' Aventura ' + nivel + ' gerada: <b>' + rot.nodos.length + ' nós</b>'
      + (enc && (nivel === 'N1' || nivel === 'N2') ? ' (' + (enc.qtd > 1 ? enc.qtd + '× ' : '') + rot.nodos.length + ' — ' + enc.dif + ')' : '')
      + (draftEnt ? ' + entidades no Mundo' : '') + '. Ctrl+Z desfaz tudo.', 'ok');
    App.navegar('roteiro', { abrir: rot.id });
  }

  g.DND.roteiroGen = {
    ORCAMENTO: ORCAMENTO, LIMITES: LIMITES,
    // Seams exercitados pelo QG (contarNos/nivelGrupo/sanearEsqueletoIA seguem
    // vivos internamente, só não expostos — ninguém os testava por fora).
    _permitido: permitido, _encontroCurado: encontroCurado,
    _esqueletoFallback: esqueletoFallback, _paraRoteiro: paraRoteiro,
    gerar: gerar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
