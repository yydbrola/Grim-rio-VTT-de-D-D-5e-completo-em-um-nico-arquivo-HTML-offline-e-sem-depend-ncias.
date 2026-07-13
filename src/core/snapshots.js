/* Save points de história (§17): keyframes + deltas comprimidos (lz-string),
   timeline com branching (parentId), restore que zera a pilha de undo. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  const S = () => g.DND.state;

  // Estado serializado da campanha SEM os próprios savePoints (evita bola de neve).
  function serializarCampanha(campanha) {
    const clone = S().deepClone(campanha);
    clone.savePoints = [];
    return JSON.stringify(clone);
  }

  function comprimir(str) { return g.LZString.compressToUTF16(str); }
  function descomprimir(str) { return g.LZString.decompressFromUTF16(str); }

  // Keyframe: estado completo comprimido.
  function criar(campanha, rotulo, tipo, parentId) {
    const sp = S().novoSavePoint(rotulo, tipo || 'manual', null, parentId, campanha.meta.sessaoAtual);
    sp.estado = { tipo: 'keyframe', dados: comprimir(serializarCampanha(campanha)) };
    return sp;
  }

  // Delta: diff raso por chave de topo contra o parent (keyframe ou delta).
  // Guarda só as chaves que mudaram — suficiente e simples de auditar.
  function criarDelta(campanha, rotulo, parentSp) {
    const atual = JSON.parse(serializarCampanha(campanha));
    const base = JSON.parse(descomprimir(parentSp.estado.tipo === 'keyframe'
      ? parentSp.estado.dados
      : parentSp.estado.baseMaterializada)); // deltas encadeados guardam a base materializada
    const delta = {};
    for (const k of Object.keys(atual)) {
      if (JSON.stringify(atual[k]) !== JSON.stringify(base[k])) delta[k] = atual[k];
    }
    const sp = S().novoSavePoint(rotulo, 'auto', null, parentSp.id, campanha.meta.sessaoAtual);
    sp.estado = {
      tipo: 'delta',
      dados: comprimir(JSON.stringify(delta)),
      baseMaterializada: comprimir(JSON.stringify(atual)), // acelera encadeamento e restore
    };
    return sp;
  }

  // Reconstrói a campanha de um save point (resolvendo cadeia de deltas).
  function materializar(sp, todos) {
    if (!sp || !sp.estado) return null;
    if (sp.estado.tipo === 'keyframe') return JSON.parse(descomprimir(sp.estado.dados));
    // delta: base = parent materializado + chaves do delta
    const parent = (todos || []).find((x) => x.id === sp.parentId);
    let base;
    if (parent) base = materializar(parent, todos);
    else if (sp.estado.baseMaterializada) return JSON.parse(descomprimir(sp.estado.baseMaterializada));
    if (!base) return null;
    const delta = JSON.parse(descomprimir(sp.estado.dados));
    return Object.assign(base, delta);
  }

  // Restore (§17): retorna a campanha restaurada e ZERA a pilha de undo.
  // O chamador (UI) é responsável por confirmar e criar autosnapshot antes.
  function restaurar(sp, hist, todos) {
    const estado = materializar(sp, todos);
    if (!estado) return null;
    if (hist) hist.clear();
    return estado;
  }

  // Fluxo completo usado pela UI: autosnapshot do atual → restaura → zera undo.
  function restaurarComSeguranca(App, spId) {
    const c = App.state.campanha;
    const sp = c.savePoints.find((x) => x.id === spId);
    if (!sp) return false;
    const backup = criar(c, 'Antes de restaurar "' + sp.rotulo + '"', 'auto', sp.id);
    const estado = materializar(sp, c.savePoints);
    if (!estado) return false;
    estado.savePoints = c.savePoints.concat([backup]);
    App.state.campanha = estado;
    App.hist.clear(); // o ponto restaurado é o novo marco zero
    App.state.exportadoLimpo = false;
    return true;
  }

  g.DND.snapshots = { criar, criarDelta, materializar, restaurar, restaurarComSeguranca, serializarCampanha };
})(typeof window !== 'undefined' ? window : globalThis);
