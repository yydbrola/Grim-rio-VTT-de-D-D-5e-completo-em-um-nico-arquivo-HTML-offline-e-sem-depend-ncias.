/* Camada de IA narrativa OPCIONAL para o mestre. Adaptador OpenAI-compatible:
   fala /v1/chat/completions, então aceita Ollama/LM Studio (local), OpenAI, Groq,
   OpenRouter, e a camada de compat. da Anthropic. NADA de mecânica passa por aqui —
   só texto (aparência/voz/segredos de NPC, gancho/objetivos de missão, registro de sessão).
   Dois portões governam o uso (ver ui): sem config → não existe; switch desligado → dormente. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // Presets de um clique. baseURL sem barra final; o adaptador acrescenta /chat/completions.
  const PRESETS = {
    ollama:     { rotulo: 'Ollama (local)',   baseURL: 'http://localhost:11434/v1', modelo: 'llama3.1',                      chave: false },
    lmstudio:   { rotulo: 'LM Studio (local)', baseURL: 'http://localhost:1234/v1',  modelo: 'local-model',                   chave: false },
    openai:     { rotulo: 'OpenAI',           baseURL: 'https://api.openai.com/v1', modelo: 'gpt-4o-mini',                    chave: true  },
    groq:       { rotulo: 'Groq',             baseURL: 'https://api.groq.com/openai/v1', modelo: 'openai/gpt-oss-120b',        chave: true  },
    openrouter: { rotulo: 'OpenRouter',       baseURL: 'https://openrouter.ai/api/v1', modelo: 'anthropic/claude-haiku-4.5',  chave: true  },
    anthropic:  { rotulo: 'Anthropic',        baseURL: 'https://api.anthropic.com/v1', modelo: 'claude-haiku-4-5-20251001',   chave: true  },
  };

  // Config de IA vive dentro de config.ia. A chave NUNCA entra em export (CAMPOS_PROIBIDOS já cobre 'apiKey').
  function lerConfigIA() {
    const cfg = g.DND.storage.lerConfig();
    return cfg.ia || { baseURL: '', modelo: '', ativa: false };
  }
  function salvarConfigIA(ia) {
    const cfg = g.DND.storage.lerConfig();
    cfg.ia = { baseURL: ia.baseURL || '', modelo: ia.modelo || '', ativa: !!ia.ativa };
    // a chave fica em cfg.apiKey (campo já existente e protegido), não dentro de cfg.ia
    if (ia.chave !== undefined) cfg.apiKey = ia.chave;
    g.DND.storage.salvarConfig(cfg);
  }

  // Portão 1: existe configuração mínima (uma URL base)?
  function configurada() {
    const ia = lerConfigIA();
    return !!(ia.baseURL && ia.baseURL.trim());
  }
  // Portão 2: está ligada (só relevante se configurada)?
  function ativa() {
    const ia = lerConfigIA();
    return configurada() && !!ia.ativa;
  }

  // Chamada OpenAI-compatible. Retorna o texto ou lança erro legível.
  async function chamar(messages, opts) {
    opts = opts || {};
    const ia = lerConfigIA();
    const cfg = g.DND.storage.lerConfig();
    if (!ia.baseURL) throw new Error('IA não configurada.');
    const url = ia.baseURL.replace(/\/+$/, '') + '/chat/completions';
    const headers = { 'Content-Type': 'application/json' };
    const chave = cfg.apiKey || '';
    if (chave) headers['Authorization'] = 'Bearer ' + chave;
    // Anthropic exige header explícito para chamada direta do navegador.
    if (/api\.anthropic\.com/.test(ia.baseURL)) headers['anthropic-dangerous-direct-browser-access'] = 'true';

    const body = {
      model: ia.modelo || 'gpt-4o-mini',
      messages,
      temperature: opts.temperature != null ? opts.temperature : 0.9,
      max_tokens: opts.max_tokens || 600,
    };

    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), opts.timeoutMs || 45000);
    let resp;
    try {
      resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: ctrl.signal });
    } catch (e) {
      clearTimeout(timeout);
      if (e.name === 'AbortError') throw new Error('Tempo esgotado. O servidor de IA não respondeu.');
      // Erro de rede/CORS é o caso mais comum com file://
      throw new Error('Falha de conexão com a IA. Verifique a URL e, se for local, se o CORS está liberado (ex.: OLLAMA_ORIGINS).');
    }
    clearTimeout(timeout);
    if (!resp.ok) {
      let det = '';
      try { const j = await resp.json(); det = (j.error && (j.error.message || j.error)) || ''; } catch (e) {}
      throw new Error('IA retornou erro ' + resp.status + (det ? ': ' + det : '') + '.');
    }
    const data = await resp.json();
    const txt = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!txt) throw new Error('Resposta da IA veio vazia.');
    return txt.trim();
  }

  // Teste de conexão: um ping curto.
  async function testar() {
    const t = await chamar(
      [{ role: 'user', content: 'Responda apenas: ok' }],
      { max_tokens: 10, temperature: 0, timeoutMs: 15000 }
    );
    return t;
  }

  g.DND.aiProvider = { PRESETS, lerConfigIA, salvarConfigIA, configurada, ativa, chamar, testar };
})(typeof window !== 'undefined' ? window : globalThis);

/* ==== src/ai/prompts.js ==== */
/* Prompts por tarefa (pt-BR). Cada um pede JSON estruturado para cair nos campos
   certos do editor. Injeta contexto da campanha quando útil. SÓ texto narrativo. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  const AI = () => g.DND.aiProvider;

  // Extrai um JSON do texto do modelo, tolerante a cercas ```json e ruído.
  function parseJson(txt) {
    if (!txt) return null;
    let s = txt.trim();
    s = s.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    const ini = s.indexOf('{'), fim = s.lastIndexOf('}');
    if (ini >= 0 && fim > ini) s = s.slice(ini, fim + 1);
    try { return JSON.parse(s); } catch (e) { return null; }
  }

  const SISTEMA = 'Você é um assistente de mestre de RPG de fantasia (D&D 5e), escrevendo em português do Brasil. '
    + 'Você cria APENAS conteúdo narrativo (descrições, ganchos, história) — NUNCA números, estatísticas de combate, '
    + 'CA, PV, dados ou regras mecânicas. Seja evocativo, conciso e util na mesa. Responda SEMPRE no formato JSON pedido, sem texto fora do JSON.';

  function ctxCampanha() {
    try {
      const c = g.DND.state && g.App && g.App.state && g.App.state.campanha;
      return c && c.meta && c.meta.nome ? `Campanha: "${c.meta.nome}". ` : '';
    } catch (e) { return ''; }
  }
  // Texto do usuário interpolado em prompt: truncar — sem limite, notas gigantes estouram o budget de tokens.
  const clip = (s, n) => String(s || '').slice(0, n || 800);

  // NPC: recebe {nome, papel} → {aparencia, voz, segredos}
  async function gerarNpc(dados, campo) {
    const base = `NPC — nome: "${clip(dados.nome, 120) || '(sem nome)'}", papel: "${clip(dados.papel, 200) || 'indefinido'}". `;
    let pedido, chaves;
    if (campo === 'aparencia') { pedido = 'Descreva a APARÊNCIA física (2-3 frases).'; chaves = '{"aparencia": "..."}'; }
    else if (campo === 'voz') { pedido = 'Descreva a VOZ e maneirismos de fala (2-3 frases).'; chaves = '{"voz": "..."}'; }
    else if (campo === 'segredos') { pedido = 'Crie um SEGREDO e a motivação oculta (2-3 frases).'; chaves = '{"segredos": "..."}'; }
    else { pedido = 'Gere aparência, voz e um segredo.'; chaves = '{"aparencia":"...","voz":"...","segredos":"..."}'; }
    const msgs = [
      { role: 'system', content: SISTEMA },
      { role: 'user', content: base + pedido + ' Responda em JSON: ' + chaves },
    ];
    const txt = await AI().chamar(msgs, { max_tokens: 400 });
    return parseJson(txt) || (campo ? { [campo]: txt } : { aparencia: txt });
  }

  // Missão: recebe {tema/ideia} → {titulo, gancho, objetivos}
  async function gerarMissao(dados, campo) {
    const base = `Missão para uma sessão de D&D. Ideia/tema: "${clip(dados.ideia || dados.titulo, 400) || 'aventura'}". `;
    let pedido, chaves;
    if (campo === 'gancho') { pedido = 'Escreva o GANCHO e a descrição (3-4 frases): como os heróis se envolvem e o que está em jogo.'; chaves = '{"gancho": "..."}'; }
    else if (campo === 'objetivos') { pedido = 'Liste OBJETIVOS, uma PISTA e uma RAMIFICAÇÃO (decisão moral). Texto corrido curto.'; chaves = '{"objetivos": "..."}'; }
    else { pedido = 'Crie um título, o gancho e objetivos+pistas.'; chaves = '{"titulo":"...","gancho":"...","objetivos":"..."}'; }
    const msgs = [
      { role: 'system', content: SISTEMA },
      { role: 'user', content: base + pedido + ' Responda em JSON: ' + chaves },
    ];
    const txt = await AI().chamar(msgs, { max_tokens: 500 });
    return parseJson(txt) || (campo ? { [campo]: txt } : { gancho: txt });
  }

  // Sessão: recebe notas cruas → {registro}
  async function gerarRegistro(notas) {
    const msgs = [
      { role: 'system', content: SISTEMA },
      { role: 'user', content: 'Transforme estas notas cruas de uma sessão de RPG num REGISTRO narrativo coeso e evocativo '
        + '(1 parágrafo, passado, terceira pessoa), preservando os fatos. Notas: "' + clip(notas, 2000) + '". '
        + 'Responda em JSON: {"registro": "..."}' },
    ];
    const txt = await AI().chamar(msgs, { max_tokens: 500 });
    const j = parseJson(txt);
    return j && j.registro ? j.registro : txt;
  }

  // Recap: recebe entradas [{sessao,titulo,texto}] → "No episódio anterior…" (1 parágrafo).
  async function gerarRecap(entradas) {
    const corpo = clip((entradas || []).map((e) => 'Sessão ' + (e.sessao != null ? e.sessao : '?') + ': ' + clip(e.titulo, 150) + ' — ' + clip(e.texto, 1200)).join('\n'), 6000);
    const msgs = [
      { role: 'system', content: SISTEMA },
      { role: 'user', content: ctxCampanha() + 'Escreva um "No episódio anterior…" — recap curto e evocativo (1 parágrafo), dirigido aos jogadores, '
        + 'preservando os fatos das últimas sessões abaixo. Entradas:\n' + corpo + '\nResponda em JSON: {"recap": "..."}' },
    ];
    const txt = await AI().chamar(msgs, { max_tokens: 500 });
    const j = parseJson(txt);
    return j && j.recap ? j.recap : txt;
  }

  g.DND.aiPrompts = { gerarNpc, gerarMissao, gerarRegistro, gerarRecap, parseJson };
})(typeof window !== 'undefined' ? window : globalThis);