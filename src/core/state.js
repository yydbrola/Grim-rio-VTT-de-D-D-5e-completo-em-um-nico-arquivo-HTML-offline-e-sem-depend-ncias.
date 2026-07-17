/* Modelo de dados versionado (§8). Campanha é o agregado raiz. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  const SCHEMA_VERSION = 6;

  let idCounter = 0;
  function uid(prefix) {
    idCounter++;
    return `${prefix}_${Date.now().toString(36)}_${idCounter.toString(36)}`;
  }

  // Snapshot de undo/redo roda a cada ação: structuredClone é mais rápido em campanhas grandes.
  // Fallback JSON para ambientes sem structuredClone ou objetos que ele rejeite.
  function deepClone(o) {
    if (o == null) return o;
    try { return typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)); }
    catch (e) { return JSON.parse(JSON.stringify(o)); }
  }
  function deepEqual(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  function novaCampanha(nome, premissa) {
    return {
      schemaVersion: SCHEMA_VERSION,
      id: uid('camp'),
      meta: {
        nome: nome || 'Nova Campanha',
        premissa: premissa || '',
        sessaoAtual: 0,
        calendario: { dia: 1, mes: 1, ano: 1490, nomeMes: null, notas: '', eventos: [] },
        criadaEm: new Date().toISOString(),
      },
      personagens: [],
      npcs: [],
      deidades: [],
      faccoes: [],
      assentamentos: [],
      reinos: [],
      locais: [],
      mapas: [],
      missoes: [],
      encontros: [],
      bestiarioHomebrew: [],
      tesouro: [],
      diario: [],
      savePoints: [],
      favoritosBestiario: [],
      roteiros: [novoRoteiro('Enredo principal')], // v5: editor visual de campanha por nós
      prepChecklist: { pcs: false, npcs: false, local: false, missao: false, encontro: false },
    };
  }

  // ==== Roteiro: grafo narrativo (nós + arestas) — v5 ====
  function novoRoteiro(nome) {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('rot'),
      nome: nome || 'Novo roteiro',
      nodos: [],   // [novoNodo(...)]
      arestas: [], // [novaAresta(...)]
      viewport: { zoom: 100, panX: 0, panY: 0 },
    };
  }

  // ref: só em nós de entidade → {refTipo, refId, nomeSnapshot, tipo} (snapshot denormalizado,
  // estilo marcador de mapa: renderiza do snapshot, tolera refId pendente sem quebrar).
  function novoNodo(tipo, x, y) {
    return {
      id: uid('no'), tipo: tipo || 'exposition',
      x: x || 0, y: y || 0,
      payload: {}, // preenchido com defaults do NODE_DEFS pelo editor
      ref: null,
    };
  }

  function novaAresta(deNo, deHandle, paraNo, paraHandle) {
    return {
      id: uid('ar'),
      de: deNo, deHandle: deHandle || 'out',
      para: paraNo, paraHandle: paraHandle || 'in',
    };
  }

  function novoPersonagem() {
    return {
      schemaVersion: SCHEMA_VERSION,
      id: uid('pc'),
      identidade: { nome: '', jogador: '', alinhamento: '', antecedente: null },
      racas: [],          // ids de raça (1 elemento; array para futuro)
      classes: [],        // [{classe:'guerreiro', nivel:5, subclasse:'campeao'}] — array = multiclasse
      atributos: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 }, // base, SEM bônus racial
      metodoAtributos: null, // 'array'|'pointbuy'|'4d6'|'manual'
      asiRacialEscolha: null, // meio-elfo etc.: {des:1, con:1}
      melhorias: [],          // level-up: [{nivel, tipo:'asi', valores:{for:2}} | {nivel, tipo:'talento', id}]
      armadura: { armaduraId: null, escudo: false },
      pericias: [],       // ids de perícia proficiente
      salvaguardasExtra: [],
      idiomas: [],
      talentos: [],
      proficienciasExtra: [],
      magias: { conhecidas: [], preparadas: [], slotsGastos: {} }, // slotsGastos: {1:0,...9:0}
      equipamento: [],    // [{nome, qtd, peso?, notas?}]
      moedas: { pc: 0, pp: 0, pe: 0, po: 0, pl: 0 },
      pv: { max: null, atual: null, temp: 0, dadosVidaGastos: 0, modoPv: 'media' }, // modoPv: 'media'|'rolado'|'manual'
      pvRolados: [],      // rolagens de PV por nível quando modoPv='rolado'
      aparencia: { rosto: 'masc' }, // v3: campos do avatar procedural removidos (medalhão de iniciais)
      historia: { tracos: [], ideais: [], vinculos: [], defeitos: [], backstory: '', ganchos: [] },
      condicoes: [],
      testesMorte: { sucessos: 0, falhas: 0 }, // salvaguardas contra a morte (v6)
      inspiracao: false,
      overrides: {},      // modo Livre/Homebrew: chave → valor manual (ex.: ca, iniciativa)
      homebrew: false,
      anotacoes: '',
      recursosGastos: {},  // {nomeRecurso: usos gastos}
      escolhasSubclasse: {}, // {categoria: [ids]} — manobras, disciplinas, runas... (v4)
      logRolagens: [],
    };
  }

  function novaDeidade() {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('dea'),
      nome: '', titulos: '', alinhamento: 'N', dominios: [],
      tipo: 'deus maior', // deus maior | deus menor | semideus | heroi divino
      simbolo: '', descricao: '', areas: '', dogmas: '',
      clero: '', aliados: [], rivais: [], mestreOnly: true,
    };
  }

  function novoAssentamento() {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('set'),
      nome: '', tipo: 'vila', // vila | cidade | metropole | fortaleza | acampamento | templo-cidade
      localId: null, descricao: '',
      governo: { tipo: 'monarquia', liderId: null, corpoGovernante: [] },
      demografia: { populacao: '', racas: {} },
      economia: { moeda: 'PO', recursos: [], guildas: [] },
      religiao: { deidadePrincipal: null, templos: [] },
      defesa: { guarda: '', milicia: '', muralhas: false },
      locaisImportantes: [], ganchos: [], notas: '', mestreOnly: true,
    };
  }

  function novoReino() {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('rei'),
      nome: '', governante: '', tipoGoverno: 'monarquia',
      capitalId: null,      // id de assentamento
      faccoes: [],          // ids de facção vinculadas
      populacao: '', exercito: '', riqueza: 'média',
      tensoes: '', notas: '', mestreOnly: true,
    };
  }

  function novoNpc() {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('npc'),
      nome: '', papel: '', faccaoId: null, deidadeId: null, localId: null,
      aparencia: null, // mesmo schema do PC.aparencia (portrait SVG reutilizado)
      statBlock: { ca: 10, pv: 4, deslocamento: '9 m', ataque: '+2, 1d4 de dano' },
      relacoes: [],  // [{npcId|pcId, tipo}]
      segredos: '', notasVoz: '', notas: '', mestreOnly: true,
    };
  }

  function novoLocal() {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('loc'),
      nome: '', descricao: '', mapaId: null, notas: '',
    };
  }

  function novoMapa(nome, bioma, largura, altura, seed, tipoMapa) {
    const w = largura || 30, h = altura || 30;
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('mapa'),
      nome: nome || 'Novo Mapa',
      tipoMapa: tipoMapa || 'tatico', // 'tatico' (grid de tiles) | 'politico' (overland)
      bioma: bioma || 'masmorra', // masmorra|castelo|floresta|deserto|caverna|montanha|neve
      grid: { largura: w, altura: h, tamanhoCelula: 5 },
      seed: seed != null ? seed : 1,
      camadas: {
        terreno: null,   // array w*h de códigos de tile (gerado/eitado); null = vazio
        objetos: [],     // [{x,y,tipo}]
        tokens: [],      // [{id, x, y, refTipo:'pc'|'npc'|'monstro', refId, rotulo, cor}]
        fog: null,       // RLE: [count,val,count,val,...] — 1=oculto, 0=revelado (§8)
        desenhos: [],    // [{pontos:[[x,y]...], cor}]
      },
      // Camadas do mapa político (overland). Coordenadas em % do viewBox (0–100).
      politico: {
        largura: 1000, altura: 700, fundo: 'pergaminho',
        marcadores: [], // [{id, x, y, refTipo:'assentamento'|'local'|'livre', refId, rotulo, icone}]
        territorios: [], // [{id, faccaoId, cor, pontos:[[x,y]...]}]
        rotas: [],      // [{id, de: marcadorId, para: marcadorId, tipo:'estrada'|'mar'|'trilha'}]
      },
      reveladoParaJogador: false,
    };
  }

  // ==== Fog RLE (§8): grids grandes não explodem o snapshot ====
  function fogEncode(arr) {
    const out = [];
    let i = 0;
    while (i < arr.length) {
      const v = arr[i];
      let n = 1;
      while (i + n < arr.length && arr[i + n] === v) n++;
      out.push(n, v);
      i += n;
    }
    return out;
  }
  function fogDecode(rle, len) {
    if (!rle) return new Array(len).fill(1);
    const out = [];
    for (let i = 0; i < rle.length; i += 2) {
      for (let j = 0; j < rle[i]; j++) out.push(rle[i + 1]);
    }
    while (out.length < len) out.push(1);
    return out;
  }

  function novaMissao() {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('mis'),
      titulo: '', descricao: '',
      estado: 'disponivel', // disponivel|ativa|concluida|falha|expirada
      objetivos: [],        // [{texto, feito}]
      pistas: [], ramificacoes: '', recompensa: '', localId: null, mestreOnly: false,
      npcIds: [],           // NPCs do elenco ligados à missão (v6) — integração grafo/registro
      dataInicio: null,     // {dia,mes,ano} — data do calendário da campanha ao ativar (v3)
      prazoDias: null,      // nº de dias até expirar; null = sem prazo (v3)
    };
  }

  function novoEncontro() {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('enc'),
      nome: 'Encontro', mapaId: null, round: 0, ativo: false, turnoIdx: 0,
      combatentes: [], // [{id, nome, tipo:'pc'|'npc'|'monstro', refId, iniciativa, pv, pvMax, pvTemp, ca, condicoes:[], concentracao:false, notas:''}]
      log: [],
    };
  }

  function novoSavePoint(rotulo, tipo, estado, parentId, sessao) {
    return {
      schemaVersion: SCHEMA_VERSION, id: uid('sp'),
      rotulo: rotulo || 'Save point',
      timestamp: new Date().toISOString(),
      sessao: sessao || 0,
      tipo: tipo || 'manual', // manual|auto
      nota: '',
      parentId: parentId || null,
      estado, // {tipo:'keyframe'|'delta', dados: lz-string}
    };
  }

  // ==== Migração de schema (§8) ====
  // Retorna {ok, dados?, erro?}. Versão antiga migra quando possível;
  // senão falha com mensagem clara (versão esperada × recebida).
  function migrar(dados) {
    if (!dados || typeof dados !== 'object') {
      return { ok: false, erro: 'Arquivo não contém um objeto JSON válido.' };
    }
    const v = dados.schemaVersion;
    if (v === SCHEMA_VERSION) return { ok: true, dados };
    if (v == null || typeof v !== 'number') {
      return { ok: false, erro: `Arquivo sem "schemaVersion". Esperado: ${SCHEMA_VERSION}.` };
    }
    if (v > SCHEMA_VERSION) {
      return {
        ok: false,
        erro: `Este arquivo usa schema v${v}, mais novo que o suportado (v${SCHEMA_VERSION}). Atualize a ferramenta.`,
      };
    }
    // Migração aditiva em cadeia: aplica todas as transformações da versão
    // original até a versão atual.
    let d = deepClone(dados);
    let migrado = false;
    if (v <= 0) {
      const base = novaCampanha(d.meta && d.meta.nome);
      d = Object.assign(base, d, { schemaVersion: 1 });
      d.meta = Object.assign(base.meta, d.meta || {});
      migrado = true;
    }
    if ((v <= 0 || v === 1) && d.schemaVersion < 2) {
      d.deidades = d.deidades || [];
      d.assentamentos = d.assentamentos || [];
      d.schemaVersion = 2;
      migrado = true;
    }
    if (d.schemaVersion === 2) {
      d.reinos = d.reinos || [];
      for (const m of d.missoes || []) {
        if (m.dataInicio === undefined) m.dataInicio = null;
        if (m.prazoDias === undefined) m.prazoDias = null;
      }
      for (const pc of d.personagens || []) {
        // v3: aparencia enxuta — descarta campos órfãos do antigo avatar procedural.
        pc.aparencia = { rosto: (pc.aparencia && pc.aparencia.rosto) === 'fem' ? 'fem' : 'masc' };
      }
      d.schemaVersion = 3;
      migrado = true;
    }
    if (d.schemaVersion === 3) {
      for (const pc of d.personagens || []) {
        if (pc.escolhasSubclasse === undefined) pc.escolhasSubclasse = {};
      }
      d.schemaVersion = 4;
      migrado = true;
    }
    if (d.schemaVersion === 4) {
      d.roteiros = d.roteiros || []; // v5: editor de nós (aditivo)
      d.schemaVersion = 5;
      migrado = true;
    }
    if (d.schemaVersion === 5) {
      // v6 (aditiva): salvaguardas contra a morte por PC + elenco de NPCs por missão.
      for (const pc of d.personagens || []) {
        if (pc.testesMorte === undefined) pc.testesMorte = { sucessos: 0, falhas: 0 };
      }
      for (const m of d.missoes || []) {
        if (m.npcIds === undefined) m.npcIds = [];
      }
      d.schemaVersion = 6;
      migrado = true;
    }
    if (d.schemaVersion !== SCHEMA_VERSION) {
      return { ok: false, erro: `Não há caminho de migração de v${v} para v${SCHEMA_VERSION}.` };
    }
    // Defesa em profundidade: garante TODA coleção/estrutura que novaCampanha cria, para
    // saves antigos que precederam um campo (ex.: diario/tesouro). Sem isso, um push/scan
    // posterior (encerrar encontro, gerador → diário) estoura em save legado. Só roda em
    // saves realmente migrados (a versão atual retorna cedo lá em cima).
    const _base = novaCampanha(d.meta && d.meta.nome);
    for (const k of ['personagens', 'npcs', 'deidades', 'faccoes', 'assentamentos', 'reinos', 'locais', 'mapas', 'missoes', 'encontros', 'bestiarioHomebrew', 'tesouro', 'diario', 'savePoints', 'favoritosBestiario', 'roteiros']) {
      if (!Array.isArray(d[k])) d[k] = _base[k];
    }
    if (!d.prepChecklist || typeof d.prepChecklist !== 'object') d.prepChecklist = _base.prepChecklist;
    d.meta = d.meta || _base.meta;
    if (!d.meta.calendario || typeof d.meta.calendario !== 'object') d.meta.calendario = _base.meta.calendario;
    return { ok: true, dados: d, migrado: true, de: v };
  }

  g.DND.state = {
    SCHEMA_VERSION, uid, deepClone, deepEqual,
    novaCampanha, novoPersonagem, novaDeidade, novoAssentamento,
    novoNpc, novoReino, novoLocal, novoMapa, novaMissao, novoEncontro,
    novoSavePoint, novoRoteiro, novoNodo, novaAresta,
    migrar, fogEncode, fogDecode,
  };
})(typeof window !== 'undefined' ? window : globalThis);
