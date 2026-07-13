/* PRNG semeável (mulberry32). Math.random é PROIBIDO em qualquer caminho
   procedural (§3.6) — todo código semeado passa por aqui. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // Hash de string → uint32 (FNV-1a), para seeds textuais ("nome do monstro").
  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // RNG com utilitários. seed: número ou string.
  function createRng(seed) {
    const s = typeof seed === 'number' ? seed >>> 0 : hashStr(seed);
    const next = mulberry32(s);
    return {
      seed: s,
      next,                                     // [0,1)
      int(min, max) {                           // inteiro inclusivo
        return min + Math.floor(next() * (max - min + 1));
      },
      pick(arr) { return arr[Math.floor(next() * arr.length)]; },
      shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      },
      die(faces) { return this.int(1, faces); },
      chance(p) { return next() < p; },
    };
  }

  // RNG "de mesa" para rolagens ao vivo (não reproduzível de propósito):
  // seed vem do relógio + contador — ainda via mulberry32, nunca Math.random.
  let liveCounter = 0;
  function liveRng() {
    return createRng((Date.now() ^ (liveCounter++ * 2654435761)) >>> 0);
  }

  g.DND.prng = { hashStr, mulberry32, createRng, liveRng };
})(typeof window !== 'undefined' ? window : globalThis);
