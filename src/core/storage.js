/* Persistência (§20): export/import JSON é canônico; autosave em localStorage
   é enhancement (não quebra se faltar storage). Chave de LLM NUNCA sai em export. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  const AUTOSAVE_KEY = 'dnd_grimorio_autosave';
  const CONFIG_KEY = 'dnd_grimorio_config'; // config local (tema, chave LLM) — fora dos exports

  function storageDisponivel() {
    try {
      const t = '__t' + Date.now();
      g.localStorage.setItem(t, '1');
      g.localStorage.removeItem(t);
      return true;
    } catch (e) { return false; }
  }

  // Campos que jamais entram em export (defesa em profundidade além de
  // a chave viver só em config local).
  const CAMPOS_PROIBIDOS = ['apiKey', 'llmKey', 'chaveApi'];
  const _proibido = new Set(CAMPOS_PROIBIDOS);
  // Replacer único (INTENCIONAL usar JSON): descarta campos proibidos a qualquer
  // profundidade; funções/undefined o próprio JSON já omite. Uma passada de
  // serialização em vez de clone-JSON + walk recursivo (autosave roda a cada commit).
  const _replacer = (k, v) => (_proibido.has(k) ? undefined : v);
  // String JSON já sanitizada — o autosave usa isto direto (sem re-stringify).
  function serializarSanitizado(obj) { return JSON.stringify(obj, _replacer); }
  // Objeto sanitizado (envelope de export + testes): uma stringify + uma parse, sem walk.
  function sanitizar(obj) { return obj == null ? obj : JSON.parse(serializarSanitizado(obj)); }

  // Caminho canônico de export é exportarSave (envelope grimorio-save); o exportarJson legado foi removido.
  // importarJson FICA: é a costura de teste das migrações (unit.mjs + QG) — parse cru + migrar, sem envelope.
  // Retorna {ok, dados?, erro?, migrado?}
  function importarJson(texto) {
    let dados;
    try { dados = JSON.parse(texto); }
    catch (e) { return { ok: false, erro: 'JSON inválido: ' + e.message }; }
    return g.DND.state.migrar(dados);
  }

  function autosave(campanha) {
    if (!storageDisponivel()) return { ok: false };
    try {
      const comp = g.LZString.compressToUTF16(serializarSanitizado(campanha));
      g.localStorage.setItem(AUTOSAVE_KEY, comp);
      return { ok: true, quando: new Date() };
    } catch (e) { return { ok: false, erro: e.message }; }
  }

  function carregarAutosave() {
    if (!storageDisponivel()) return null;
    try {
      const comp = g.localStorage.getItem(AUTOSAVE_KEY);
      if (!comp) return null;
      const res = g.DND.state.migrar(JSON.parse(g.LZString.decompressFromUTF16(comp)));
      return res.ok ? res.dados : null;
    } catch (e) { return null; }
  }

  // ===== Save global único (envelope grimorio-save) =====
  const SAVE_FORMATO = 'grimorio-save';
  function montarSave(campanha) {
    return {
      formato: SAVE_FORMATO, escopo: 'global',
      schemaVersion: g.DND.state.SCHEMA_VERSION,
      geradoEm: new Date().toISOString(),
      dados: sanitizar(campanha),
    };
  }
  function nomeArquivoSave(campanha) {
    const nome = ((campanha && campanha.meta && campanha.meta.nome) || 'campanha').replace(/[^\w\-]+/g, '_');
    const d = new Date();
    const data = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return nome + '.' + data + '.json';
  }
  function exportarSave(campanha) {
    const json = JSON.stringify(montarSave(campanha), null, 2);
    if (typeof document !== 'undefined' && g.DND.ui && g.DND.ui.baixarArquivo) g.DND.ui.baixarArquivo(nomeArquivoSave(campanha), json, 'application/json');
    return json;
  }
  // Detecta o formato do arquivo (envelope novo OU legados). Retorna {tipo|erro, ...}.
  function detectarSave(texto) {
    let bruto;
    try { bruto = JSON.parse(texto); } catch (e) { return { erro: 'Arquivo não é JSON válido.' }; }
    if (!bruto || typeof bruto !== 'object') return { erro: 'Arquivo vazio ou inválido.' };
    if (bruto.formato === SAVE_FORMATO && bruto.dados) {
      if (bruto.escopo === 'jogador') return { tipo: 'jogador', legado: false, personagens: bruto.dados.personagens || [] };
      if (bruto.escopo === 'mestre') return { tipo: 'mestre', legado: false, dados: bruto.dados };
      return { tipo: 'global', dados: bruto.dados };
    }
    if (bruto.meta && Array.isArray(bruto.personagens)) return { tipo: 'global', legado: true, dados: bruto }; // campanha crua
    if (bruto.identidade && bruto.atributos) return { tipo: 'jogador', legado: true, personagens: [bruto] }; // personagem solto
    return { erro: 'Formato de arquivo não reconhecido.' };
  }
  // Aplica a detecção sobre a campanha atual. Global/mestre migram; jogador faz upsert por id (nunca deleta).
  function aplicarSave(campanhaAtual, det) {
    if (!det || det.erro) return { erro: (det && det.erro) || 'Detecção falhou.' };
    if (det.tipo === 'global' || det.tipo === 'mestre') {
      const mig = g.DND.state.migrar(det.dados);
      if (!mig.ok) return { erro: mig.erro };
      if (det.tipo === 'mestre' && campanhaAtual) mig.dados.personagens = g.DND.state.deepClone(campanhaAtual.personagens || []);
      return { ok: true, campanha: mig.dados, migrado: mig.migrado, de: mig.de };
    }
    // jogador: upsert por id sobre a campanha atual
    const base = campanhaAtual ? g.DND.state.deepClone(campanhaAtual) : g.DND.state.novaCampanha('Campanha');
    base.personagens = base.personagens || [];
    let novos = 0, atualizados = 0; const dupNomes = [];
    const nome = (p) => ((p.identidade && p.identidade.nome) || '').trim().toLowerCase();
    for (const pc of (det.personagens || [])) {
      const i = base.personagens.findIndex((p) => p.id === pc.id);
      if (i >= 0) { base.personagens[i] = pc; atualizados++; continue; }
      if (base.personagens.some((p) => nome(p) && nome(p) === nome(pc))) dupNomes.push((pc.identidade && pc.identidade.nome) || '?');
      base.personagens.push(pc); novos++;
    }
    return { ok: true, campanha: base, resumo: { novos, atualizados, dupNomes } };
  }

  function lerConfig() {
    if (!storageDisponivel()) return {};
    try { return JSON.parse(g.localStorage.getItem(CONFIG_KEY) || '{}'); }
    catch (e) { return {}; }
  }
  function salvarConfig(cfg) {
    if (!storageDisponivel()) return false;
    try { g.localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); return true; }
    catch (e) { return false; }
  }

  g.DND.storage = {
    storageDisponivel, sanitizar, serializarSanitizado, importarJson,
    montarSave, exportarSave, detectarSave, aplicarSave, nomeArquivoSave, SAVE_FORMATO,
    autosave, carregarAutosave, lerConfig, salvarConfig,
    AUTOSAVE_KEY, CONFIG_KEY,
  };
})(typeof window !== 'undefined' ? window : globalThis);
