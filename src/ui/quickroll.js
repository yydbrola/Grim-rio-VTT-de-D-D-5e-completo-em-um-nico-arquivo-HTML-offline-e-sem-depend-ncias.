/* Rolagem Rápida: FAB + hotkey R. Monta um pool de dados (chips), modificador,
   vantagem/desvantagem (1d20 puro) e presets de D&D. Usa o MOTOR REAL
   (App.rolarDado → DND.dice.roll com o PRNG determinístico) — a bandeja é só
   camada de apresentação. Registra no log do PC e faz autosave via App.rolarDado. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  const FACES = [4, 6, 8, 10, 12, 20, 100];
  const SHAPES = { 4: 'tri', 6: 'sq', 8: 'dia', 10: 'dia', 12: 'hex', 20: 'hex', 100: 'dia' };
  const PRESETS = [
    { rot: 'Ataque (1d20)', pool: { 20: 1 }, mod: 0 },
    { rot: 'Atributo (4d6)', pool: { 6: 4 }, mod: 0 },
    { rot: 'Iniciativa (1d20)', pool: { 20: 1 }, mod: 0 },
    { rot: 'Bola de fogo (8d6)', pool: { 6: 8 }, mod: 0 },
    { rot: 'Cura (2d8)', pool: { 8: 2 }, mod: 0 },
    { rot: 'Furtivo (3d6)', pool: { 6: 3 }, mod: 0 },
  ];

  let App = null;
  let pool = {};
  let mod = 0;
  let adv = null;      // 'adv'|'dis'|null
  let recentes = [];   // últimas 5 rolagens (dedupe por expressão) — chips que restauram o pool
  let resultados = null; // [{v,crit,pif}] após rolar; null antes
  let montado = false;

  const soD20 = (p) => { const k = Object.keys(p); return k.length === 1 && k[0] === '20' && p[20] === 1; };
  const totalDados = () => Object.values(pool).reduce((a, b) => a + b, 0);
  const poolFaces = () => { const a = []; FACES.forEach((f) => { for (let i = 0; i < (pool[f] || 0); i++) a.push(f); }); return a; };

  function exprStr(incluiVant) {
    const parts = FACES.filter((f) => pool[f]).map((f) => `${pool[f]}d${f}`);
    let s = parts.join(' + ');
    if (mod) s += (mod > 0 ? ` + ${mod}` : ` \u2212 ${Math.abs(mod)}`);
    if (incluiVant) {
      if (adv === 'adv') s += ' (vantagem)';
      if (adv === 'dis') s += ' (desvantagem)';
    }
    return s || '\u2014';
  }
  // Expressão limpa para o motor (sem o rótulo de vantagem).
  function exprMotor() {
    const parts = FACES.filter((f) => pool[f]).map((f) => `${pool[f]}d${f}`);
    let s = parts.join('+');
    if (mod) s += (mod > 0 ? `+${mod}` : `${mod}`);
    return s;
  }

  function montar() {
    if (montado) return;
    const fab = document.createElement('button');
    fab.className = 'qr-fab';
    fab.id = 'qr-fab';
    fab.setAttribute('aria-label', 'Rolagem rápida (tecla R)');
    fab.title = 'Rolar dados (R)';
    fab.innerHTML = '<span class="qr-fab-shape"><span>\u25C7</span></span>';
    fab.onclick = abrir;

    const ov = document.createElement('div');
    ov.className = 'qr-overlay';
    ov.id = 'qr-overlay';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Rolagem rápida');
    ov.innerHTML = `
      <div class="qr-tray">
        <div class="qr-head">
          <h2><span class="rune">\u25C7</span> Montar rolagem</h2>
          <button class="qr-x" id="qr-fechar" aria-label="Fechar (Esc)">\u00d7</button>
        </div>
        <div class="qr-body">
          <p class="qr-rot">Adicione dados ao pool</p>
          <div class="qr-chips" id="qr-chips"></div>
          <div class="qr-modrow">
            <span class="qr-rot">Modificador</span>
            <button class="qr-step" data-mod="-1" aria-label="Diminuir">\u2212</button>
            <span class="qr-modval" id="qr-modval">+0</span>
            <button class="qr-step" data-mod="1" aria-label="Aumentar">+</button>
          </div>
          <div class="qr-advrow" id="qr-advrow" style="display:none">
            <button class="qr-adv" data-adv="adv">Vantagem</button>
            <button class="qr-adv" data-adv="dis">Desvantagem</button>
          </div>
          <p class="qr-rot" id="qr-rec-rot" style="margin-top:var(--sp-4);display:none">Últimas rolagens</p>
          <div class="qr-presets" id="qr-recentes"></div>
          <p class="qr-rot" style="margin-top:var(--sp-4)">Atalhos de D&amp;D</p>
          <div class="qr-presets" id="qr-presets"></div>
          <div class="qr-mesa vazia" id="qr-mesa"></div>
          <div class="qr-acao">
            <span class="qr-expr" id="qr-expr"></span>
            <button class="btn btn-ghost" id="qr-limpar">Limpar</button>
            <button class="btn btn-primary" id="qr-rolar">\u25C7 Rolar</button>
          </div>
          <div class="qr-res" id="qr-res"></div>
        </div>
      </div>`;

    document.body.appendChild(fab);
    document.body.appendChild(ov);

    // Chips
    const chips = ov.querySelector('#qr-chips');
    FACES.forEach((f) => {
      const b = document.createElement('button');
      b.className = 'qr-chip'; b.dataset.faces = f; b.type = 'button';
      b.innerHTML = `d${f}<small>${f === 100 ? 'percentil' : (f === 20 ? 'd20' : '')}</small><span class="qr-bn" style="display:none">0</span>`;
      b.onclick = () => { if (resultados) resultados = null; pool[f] = (pool[f] || 0) + 1; sync(); };
      chips.appendChild(b);
    });
    // Presets
    const pres = ov.querySelector('#qr-presets');
    PRESETS.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'qr-preset'; b.type = 'button'; b.textContent = p.rot;
      b.onclick = () => { pool = Object.assign({}, p.pool); mod = p.mod || 0; adv = null; resultados = null; sync(); };
      pres.appendChild(b);
    });

    ov.querySelectorAll('.qr-step').forEach((s) => { s.onclick = () => { mod += parseInt(s.dataset.mod, 10); sync(); }; });
    ov.querySelectorAll('.qr-adv').forEach((a) => { a.onclick = () => { adv = adv === a.dataset.adv ? null : a.dataset.adv; resultados = null; sync(); }; });
    ov.querySelector('#qr-limpar').onclick = () => { pool = {}; mod = 0; adv = null; resultados = null; sync(); ov.querySelector('#qr-res').innerHTML = ''; };
    ov.querySelector('#qr-rolar').onclick = rolarTudo;
    ov.querySelector('#qr-fechar').onclick = fechar;
    ov.onclick = (e) => { if (e.target === ov) fechar(); };

    montado = true;
    sync();
  }

  function sync() {
    const ov = document.getElementById('qr-overlay');
    if (!ov) return;
    ov.querySelectorAll('.qr-chip').forEach((c) => {
      const f = +c.dataset.faces, n = pool[f] || 0, b = c.querySelector('.qr-bn');
      b.style.display = n ? 'grid' : 'none'; b.textContent = n;
    });
    ov.querySelector('#qr-modval').textContent = (mod >= 0 ? '+' : '\u2212') + Math.abs(mod);
    const advrow = ov.querySelector('#qr-advrow');
    if (soD20(pool)) { advrow.style.display = 'flex'; } else { advrow.style.display = 'none'; adv = null; }
    ov.querySelectorAll('.qr-adv').forEach((a) => a.classList.toggle('on', a.dataset.adv === adv));
    ov.querySelector('#qr-expr').innerHTML = totalDados() ? exprStr(true) : '<span class="dim">Pool vazio</span>';
    renderMesa();
    renderRecentes();
  }

  function renderRecentes() {
    const box = document.getElementById('qr-recentes');
    const rot = document.getElementById('qr-rec-rot');
    if (!box) return;
    box.innerHTML = '';
    if (!recentes.length) { if (rot) rot.style.display = 'none'; return; }
    if (rot) rot.style.display = '';
    recentes.forEach((snap) => {
      const b = document.createElement('button');
      b.className = 'qr-preset'; b.type = 'button'; b.textContent = snap.label;
      b.title = 'Repetir esta rolagem';
      b.onclick = () => { pool = Object.assign({}, snap.pool); mod = snap.mod; adv = snap.adv; resultados = null; sync(); };
      box.appendChild(b);
    });
  }

  function renderMesa() {
    const mesa = document.getElementById('qr-mesa');
    if (!mesa) return;
    mesa.innerHTML = '';
    const dice = poolFaces();
    if (!dice.length) { mesa.classList.add('vazia'); const res = document.getElementById('qr-res'); if (res) res.innerHTML = ''; return; }
    mesa.classList.remove('vazia');
    dice.forEach((f, idx) => {
      const r = resultados && resultados[idx];
      const d = document.createElement('div');
      d.className = 'qr-die' + (r && r.v != null ? ' parado' : '') + (r && r.crit ? ' critico' : '') + (r && r.pif ? ' pifio' : '');
      d.dataset.shape = SHAPES[f];
      d.innerHTML = `<div class="qr-face">${r && r.v != null ? r.v : 'd' + f}</div><div class="qr-tipo">d${f}</div>`;
      mesa.appendChild(d);
    });
  }

  // Rola TUDO de uma vez pelo motor real (uma chamada a App.rolarDado),
  // depois encena a revelação faseada usando os detalhes retornados.
  function rolarTudo() {
    if (!totalDados()) return;
    const rot = document.getElementById('qr-rolar');
    if (rot) rot.disabled = true;
    const opts = { rotulo: 'Rolagem rápida' };
    if (adv && soD20(pool)) opts.vantagem = adv;
    const r = App.rolarDado(exprMotor(), opts); // ← motor determinístico + log + autosave
    if (!r || r.erro) { if (rot) rot.disabled = false; return; }

    // Guarda como "última rolagem" (dedupe por expressão, máx. 5) — chip re-rola igual.
    const snap = { pool: Object.assign({}, pool), mod: mod, adv: adv, label: exprStr(true) };
    recentes = recentes.filter((x) => x.label !== snap.label);
    recentes.unshift(snap);
    if (recentes.length > 5) recentes.pop();
    renderRecentes();

    // Extrair os valores individuais dos dados a partir de r.detalhes (ordem = FACES).
    const valores = [];
    let d20crit = false, d20pif = false;
    for (const det of r.detalhes) {
      if (det.tipo === 'fixo') continue;
      if (det.tipo === 'd20') { valores.push({ f: 20, v: det.mantido }); d20crit = det.mantido === 20; d20pif = det.mantido === 1; continue; }
      const faces = parseInt(det.tipo.split('d')[1], 10);
      for (const v of det.rolagens) valores.push({ f: faces, v: v });
    }
    // Casar a ordem visual da mesa (poolFaces) com os valores por face.
    const faces = poolFaces();
    resultados = faces.map(() => ({ v: null }));
    const usadosPorFace = {};
    faces.forEach((f, i) => {
      // Casa cada face visual ao próximo valor não consumido daquela face.
      const idxCand = valores.findIndex((x, xi) => x.f === f && !usadosPorFace[xi]);
      if (idxCand >= 0) { usadosPorFace[idxCand] = true; resultados[i] = { v: valores[idxCand].v, crit: (f === 20 && valores[idxCand].v === 20), pif: (f === 20 && faces.length === 1 && valores[idxCand].v === 1) }; }
    });

    // Encenar: cada dado "rola" e assenta em sequência; depois revela o total.
    renderMesa();
    const mesa = document.getElementById('qr-mesa');
    const els = mesa ? mesa.querySelectorAll('.qr-die') : [];
    // reset visual para animar
    resultados.forEach((rr) => { rr._show = false; });
    faces.forEach((f, i) => {
      const el = els[i];
      if (!el) return;
      const face = el.querySelector('.qr-face');
      const valReal = resultados[i].v;
      face.textContent = 'd' + f;
      el.classList.remove('parado', 'critico', 'pifio');
      setTimeout(() => {
        el.classList.add('rolando');
        setTimeout(() => {
          el.classList.remove('rolando');
          face.textContent = valReal;
          el.classList.add('parado');
          if (resultados[i].crit) el.classList.add('critico');
          if (resultados[i].pif) el.classList.add('pifio');
          if (i === faces.length - 1) revelarTotal(r);
        }, 500);
      }, i * 110);
    });
  }

  // O MOMENTO: parciais (dados, modificador) voam e o total salta.
  function revelarTotal(r) {
    const res = document.getElementById('qr-res');
    const rot = document.getElementById('qr-rolar');
    if (rot) rot.disabled = false;
    if (!res) return;
    const somaDados = r.detalhes.filter((d) => d.tipo !== 'fixo').reduce((a, d) => a + (d.tipo === 'd20' ? d.mantido : d.subtotal), 0);
    const temCrit = resultados.some((x) => x.crit);
    const temPif = resultados.some((x) => x.pif);
    res.innerHTML = '<div class="qr-parc" id="qr-parc"></div><div class="qr-total" id="qr-tot"></div>';
    const parc = res.querySelector('#qr-parc'), tot = res.querySelector('#qr-tot');
    const linhas = [`dados ${somaDados}`];
    if (mod) linhas.push(mod > 0 ? `+${mod} mod` : `${mod} mod`);
    let delay = 0;
    linhas.forEach((txt) => {
      const c = document.createElement('span'); c.style.animationDelay = delay + 'ms'; c.textContent = txt; parc.appendChild(c); delay += 260;
    });
    setTimeout(() => {
      tot.classList.add('show');
      if (temCrit) tot.classList.add('crit');
      if (temPif) tot.classList.add('pif');
      tot.innerHTML = `${r.total}<small>${temCrit ? '\u2726 cr\u00edtico \u2726' : temPif ? 'falha cr\u00edtica' : 'total'}</small>`;
    }, delay + 120);
  }

  function abrir() { montar(); const ov = document.getElementById('qr-overlay'); if (ov) ov.classList.add('open'); }
  function fechar() { const ov = document.getElementById('qr-overlay'); if (ov) ov.classList.remove('open'); }
  function aberto() { const ov = document.getElementById('qr-overlay'); return ov && ov.classList.contains('open'); }

  // Abre o montador PRÉ-PREENCHIDO a partir de uma expressão ("2d10+4", "1d20+7").
  // Retorna false se a expressão não couber no pool (faces fora de FACES) — o caller
  // pode cair no App.rolarDado direto. Usado pelas ações roláveis da Sessão v2.
  function abrirComExpressao(expr) {
    const s = String(expr || '');
    const novo = {};
    let m2; const re = /(\d+)\s*d\s*(\d+)/gi;
    while ((m2 = re.exec(s))) {
      const n = parseInt(m2[1], 10), f = parseInt(m2[2], 10);
      if (FACES.indexOf(f) < 0 || n < 1) return false;
      novo[f] = (novo[f] || 0) + n;
    }
    if (!Object.keys(novo).length) return false;
    const modM = s.replace(/(\d+)\s*d\s*(\d+)/gi, '').match(/[+-]\s*(\d+)/);
    pool = novo;
    mod = modM ? parseInt(modM[0].replace(/\s+/g, ''), 10) : 0;
    adv = null; resultados = null;
    abrir();
    sync(); // reflete o pool na bandeja (chips/expr/vantagem) — senão abre mostrando "Pool vazio"
    return true;
  }

  // Hotkeys: R abre/fecha, Esc fecha, Enter rola.
  function bindHotkeys() {
    document.addEventListener('keydown', (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return; // não colidir com atalhos do sistema
      if ((e.key === 'r' || e.key === 'R')) {
        e.preventDefault(); aberto() ? fechar() : abrir();
      } else if (e.key === 'Escape' && aberto()) {
        fechar();
      } else if (e.key === 'Enter' && aberto()) {
        e.preventDefault(); rolarTudo();
      }
    });
  }

  // API pública para o shell inicializar.
  g.DND.quickroll = {
    init(appRef) { App = appRef; montar(); bindHotkeys(); },
    abrir, fechar, abrirComExpressao,
  };
})(typeof window !== 'undefined' ? window : globalThis);