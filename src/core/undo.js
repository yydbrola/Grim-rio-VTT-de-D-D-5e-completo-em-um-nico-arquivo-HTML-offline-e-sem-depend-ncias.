/* Undo/redo global por snapshot de estado (§7, §17).
   Cada mutação passa por App.commit(rotulo, fn) — o shell registra aqui. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  const LIMITE = 60;

  function createHistory() {
    let past = [];   // [{rotulo, estado(json string)}]
    let future = [];
    return {
      push(rotulo, estadoAnterior) {
        past.push({ rotulo, estado: JSON.stringify(estadoAnterior) });
        if (past.length > LIMITE) past.shift();
        future = [];
      },
      undo(estadoAtual) {
        if (!past.length) return null;
        const entry = past.pop();
        future.push({ rotulo: entry.rotulo, estado: JSON.stringify(estadoAtual) });
        return { rotulo: entry.rotulo, estado: JSON.parse(entry.estado) };
      },
      redo(estadoAtual) {
        if (!future.length) return null;
        const entry = future.pop();
        past.push({ rotulo: entry.rotulo, estado: JSON.stringify(estadoAtual) });
        return { rotulo: entry.rotulo, estado: JSON.parse(entry.estado) };
      },
      canUndo() { return past.length > 0; },
      canRedo() { return future.length > 0; },
      // Restaurar save point zera a pilha — o ponto vira o novo marco zero (§17).
      clear() { past = []; future = []; },
      size() { return { past: past.length, future: future.length }; },
      historico() { return past.map((p) => p.rotulo); },
    };
  }

  g.DND.undo = { createHistory };
})(typeof window !== 'undefined' ? window : globalThis);
