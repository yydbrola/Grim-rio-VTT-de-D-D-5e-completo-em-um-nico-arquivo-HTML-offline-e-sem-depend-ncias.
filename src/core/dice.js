/* Parser e rolador de expressões de dado: "2d6+3", "1d20", "4d6dl" (descarta
   menor), "d20adv"/"d20dis" via opção. Determinístico quando recebe um rng. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // Gramática: termos separados por + ou -. Termo = NdF[dl|dh] | N.
  const TERM_RE = /^(\d*)d(\d+)(dl|dh)?$/i;

  function parse(expr) {
    const clean = String(expr).replace(/\s+/g, '').toLowerCase();
    if (!clean) return null;
    const tokens = clean.match(/[+-]?[^+-]+/g);
    if (!tokens) return null;
    const terms = [];
    for (const tok of tokens) {
      const sign = tok[0] === '-' ? -1 : 1;
      const body = tok.replace(/^[+-]/, '');
      const m = body.match(TERM_RE);
      if (m) {
        const count = m[1] ? parseInt(m[1], 10) : 1;
        const faces = parseInt(m[2], 10);
        if (count < 1 || count > 100 || faces < 2 || faces > 1000) return null;
        terms.push({ sign, count, faces, drop: m[3] || null });
      } else if (/^\d+$/.test(body)) {
        terms.push({ sign, flat: parseInt(body, 10) });
      } else {
        return null;
      }
    }
    return terms;
  }

  // opts: { rng, vantagem: 'adv'|'dis'|null }
  function roll(expr, opts) {
    const terms = parse(expr);
    if (!terms) return { erro: `Expressão inválida: "${expr}". Ex.: 2d6+3` };
    const rng = (opts && opts.rng) || g.DND.prng.liveRng();
    const vant = (opts && opts.vantagem) || null;
    const detalhes = [];
    let total = 0;
    for (const t of terms) {
      if (t.flat != null) {
        total += t.sign * t.flat;
        detalhes.push({ tipo: 'fixo', valor: t.sign * t.flat });
        continue;
      }
      let rolls = [];
      for (let i = 0; i < t.count; i++) {
        let v = rng.die(t.faces);
        // Vantagem/desvantagem só se aplica a d20 único.
        if (vant && t.faces === 20 && t.count === 1) {
          const v2 = rng.die(t.faces);
          const kept = vant === 'adv' ? Math.max(v, v2) : Math.min(v, v2);
          detalhes.push({ tipo: 'd20', rolagens: [v, v2], mantido: kept, vantagem: vant });
          rolls.push(kept);
          v = kept;
          continue;
        }
        rolls.push(v);
      }
      let used = rolls.slice();
      let dropped = null;
      if (t.drop === 'dl' && rolls.length > 1) {
        const min = Math.min(...rolls);
        used.splice(used.indexOf(min), 1);
        dropped = min;
      } else if (t.drop === 'dh' && rolls.length > 1) {
        const max = Math.max(...rolls);
        used.splice(used.indexOf(max), 1);
        dropped = max;
      }
      const sub = used.reduce((a, b) => a + b, 0);
      total += t.sign * sub;
      if (!(vant && t.faces === 20 && t.count === 1)) {
        detalhes.push({ tipo: `${t.count}d${t.faces}`, rolagens: rolls, descartado: dropped, subtotal: t.sign * sub });
      }
    }
    return { expr, total, detalhes, vantagem: vant };
  }

  // 4d6 descarta menor — atalho usado na criação de personagem.
  function roll4d6dl(rng) { return roll('4d6dl', { rng }); }

  function formatResult(r) {
    if (r.erro) return r.erro;
    const parts = r.detalhes.map((d) => {
      if (d.tipo === 'fixo') return String(d.valor >= 0 ? '+' + d.valor : d.valor);
      if (d.tipo === 'd20') return `d20[${d.rolagens.join(',')}→${d.mantido}]`;
      const ds = d.descartado != null ? ` desc.${d.descartado}` : '';
      return `${d.tipo}[${d.rolagens.join(',')}${ds}]`;
    });
    const v = r.vantagem === 'adv' ? ' (vantagem)' : r.vantagem === 'dis' ? ' (desvantagem)' : '';
    return `${r.expr}${v} = ${parts.join(' ')} = ${r.total}`;
  }

  g.DND.dice = { parse, roll, roll4d6dl, formatResult };
})(typeof window !== 'undefined' ? window : globalThis);
