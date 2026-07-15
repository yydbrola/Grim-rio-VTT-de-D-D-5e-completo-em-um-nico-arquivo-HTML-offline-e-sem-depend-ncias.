/* Mapas procedurais (§15): geração determinística por seed (7 biomas),
   render SVG puro (Node-safe), editor com tiles/objetos/tokens/fog/régua,
   export de visão do mestre e do jogador. Contrato do Diagnóstico:
   DND.mapas.gerar(bioma, w, h, seed) → { terreno: Array(w*h), objetos: [] }. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // ===================== PARTE 1 — lógica pura (roda em Node) =====================

  // Escape XML local (a parte pura não pode depender da ordem de carga da UI).
  function escXml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function corSegura(cor, fallback) {
    return /^#[0-9a-fA-F]{3,8}$/.test(String(cor || '')) ? cor : (fallback || '#b0413e');
  }

  // Tiles disponíveis (códigos curtos) com cor base e nome PT-BR.
  const TILES = {
    chao:   { cor: '#9a8f7d', nome: 'Chão' },
    parede: { cor: '#3d3a36', nome: 'Parede' },
    agua:   { cor: '#3b6ea5', nome: 'Água' },
    grama:  { cor: '#5d8a4a', nome: 'Grama' },
    arvore: { cor: '#2e5d34', nome: 'Árvore' },
    areia:  { cor: '#d8c078', nome: 'Areia' },
    rocha:  { cor: '#7a7267', nome: 'Rocha' },
    neve:   { cor: '#e8edf2', nome: 'Neve' },
    gelo:   { cor: '#a8cfe0', nome: 'Gelo' },
    lava:   { cor: '#c94a1d', nome: 'Lava' },
    porta:  { cor: '#8a5a2b', nome: 'Porta' },
    vazio:  { cor: '#1a1a1d', nome: 'Vazio' },
  };

  // Paleta coerente por bioma: `tiles` = paleta do editor; `cores` sobrepõe TILES.
  const BIOMAS = {
    masmorra: { nome: 'Masmorra', tiles: ['chao', 'parede', 'porta', 'agua', 'lava', 'rocha', 'vazio'],
      cores: { chao: '#6e675e', parede: '#2c2a28', porta: '#8a5a2b', rocha: '#57504a' } },
    caverna: { nome: 'Caverna', tiles: ['chao', 'parede', 'agua', 'rocha', 'lava', 'vazio'],
      cores: { chao: '#7d6b55', parede: '#3a2f24', agua: '#2f5d7a', rocha: '#5d4f3d' } },
    castelo: { nome: 'Castelo', tiles: ['chao', 'parede', 'porta', 'grama', 'agua', 'vazio'],
      cores: { chao: '#b0a894', parede: '#6e685f', porta: '#7a4a20' } },
    floresta: { nome: 'Floresta', tiles: ['grama', 'arvore', 'agua', 'chao', 'rocha', 'vazio'],
      cores: { grama: '#5d8a4a', arvore: '#2e5d34', chao: '#8a7a5a', agua: '#3b7ea5' } },
    deserto: { nome: 'Deserto', tiles: ['areia', 'rocha', 'agua', 'grama', 'chao', 'vazio'],
      cores: { areia: '#dcc47e', rocha: '#b09a62', agua: '#3b8ab5', grama: '#8aa04e' } },
    montanha: { nome: 'Montanha', tiles: ['rocha', 'chao', 'neve', 'agua', 'arvore', 'vazio'],
      cores: { rocha: '#8a8378', chao: '#a89a85', neve: '#eef2f6' } },
    neve: { nome: 'Neve', tiles: ['neve', 'gelo', 'arvore', 'rocha', 'chao', 'vazio'],
      cores: { neve: '#e9eef4', gelo: '#b5d6e8', arvore: '#3a5d48', rocha: '#9aa2ab' } },
  };

  // Objetos decorativos (camada objetos) → emoji no SVG.
  const OBJETOS = {
    arvore: { emoji: '🌳', nome: 'Árvore' },
    rocha: { emoji: '🪨', nome: 'Rocha' },
    porta: { emoji: '🚪', nome: 'Porta' },
    fogueira: { emoji: '🔥', nome: 'Fogueira' },
    agua: { emoji: '💧', nome: 'Fonte' },
    bau: { emoji: '📦', nome: 'Baú' },
  };

  // ---------- Geradores por bioma (todos consomem SOMENTE o rng recebido) ----------

  // Masmorra: BSP — divide o retângulo, sala em cada leaf, corredores em L, portas.
  function gerarMasmorra(rng, w, h) {
    const t = new Array(w * h).fill('parede');
    const salas = [];

    function corredor(a, b) {
      function linhaH(x1, x2, y) {
        const de = Math.min(x1, x2), ate = Math.max(x1, x2);
        for (let x = de; x <= ate; x++) if (t[y * w + x] === 'parede') t[y * w + x] = 'chao';
      }
      function linhaV(y1, y2, x) {
        const de = Math.min(y1, y2), ate = Math.max(y1, y2);
        for (let y = de; y <= ate; y++) if (t[y * w + x] === 'parede') t[y * w + x] = 'chao';
      }
      if (rng.chance(0.5)) { linhaH(a.cx, b.cx, a.cy); linhaV(a.cy, b.cy, b.cx); }
      else { linhaV(a.cy, b.cy, a.cx); linhaH(a.cx, b.cx, b.cy); }
    }

    function dividir(x, y, ww, hh, prof) {
      const podeV = ww >= 10, podeH = hh >= 10;
      if (prof >= 4 || (!podeV && !podeH)) {
        const sw = rng.int(3, Math.max(3, Math.min(9, ww - 2)));
        const sh = rng.int(3, Math.max(3, Math.min(9, hh - 2)));
        const sx = x + rng.int(1, Math.max(1, ww - sw - 1));
        const sy = y + rng.int(1, Math.max(1, hh - sh - 1));
        for (let j = sy; j < sy + sh && j < h - 1; j++)
          for (let i = sx; i < sx + sw && i < w - 1; i++) t[j * w + i] = 'chao';
        salas.push({ x: sx, y: sy, w: Math.min(sw, w - 1 - sx), h: Math.min(sh, h - 1 - sy) });
        return { cx: Math.min(sx + (sw >> 1), w - 2), cy: Math.min(sy + (sh >> 1), h - 2) };
      }
      let vertical;
      if (podeV && podeH) vertical = ww > hh ? true : (ww < hh ? false : rng.chance(0.5));
      else vertical = podeV;
      let a, b;
      if (vertical) {
        const corte = rng.int(5, ww - 5);
        a = dividir(x, y, corte, hh, prof + 1);
        b = dividir(x + corte, y, ww - corte, hh, prof + 1);
      } else {
        const corte = rng.int(5, hh - 5);
        a = dividir(x, y, ww, corte, prof + 1);
        b = dividir(x, y + corte, ww, hh - corte, prof + 1);
      }
      corredor(a, b);
      return rng.chance(0.5) ? a : b;
    }
    dividir(0, 0, w, h, 0);

    // Portas: célula de corredor (largura 1) na entrada de uma sala.
    const emSala = new Uint8Array(w * h);
    salas.forEach((s) => {
      for (let j = s.y; j < s.y + s.h; j++) for (let i = s.x; i < s.x + s.w; i++) emSala[j * w + i] = 1;
    });
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (t[i] !== 'chao' || emSala[i]) continue;
      const abreV = t[i - w] !== 'parede' && t[i + w] !== 'parede';
      const abreH = t[i - 1] !== 'parede' && t[i + 1] !== 'parede';
      if (t[i - 1] === 'parede' && t[i + 1] === 'parede' && abreV && emSala[i - w] !== emSala[i + w]) t[i] = 'porta';
      else if (t[i - w] === 'parede' && t[i + w] === 'parede' && abreH && emSala[i - 1] !== emSala[i + 1]) t[i] = 'porta';
    }

    const objetos = [];
    salas.forEach((s) => {
      if (s.w >= 2 && s.h >= 2 && rng.chance(0.22))
        objetos.push({ x: s.x + rng.int(0, s.w - 1), y: s.y + rng.int(0, s.h - 1), tipo: 'bau' });
    });
    return { terreno: t, objetos };
  }

  // Caverna: autômato celular (45% parede, 5 iterações, ≥5 vizinhos → parede).
  function gerarCaverna(rng, w, h) {
    let a = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const borda = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      a[y * w + x] = borda ? 1 : (rng.chance(0.45) ? 1 : 0);
    }
    for (let it = 0; it < 5; it++) {
      const b = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { b[y * w + x] = 1; continue; }
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          if (a[(y + dy) * w + (x + dx)]) n++;
        }
        b[y * w + x] = n >= 5 ? 1 : 0;
      }
      a = b;
    }
    const t = new Array(w * h);
    for (let i = 0; i < w * h; i++) t[i] = a[i] ? 'parede' : 'chao';
    // Bolsões de água nos pontos mais internos (chão com 8 vizinhos chão).
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (a[i]) continue;
      let aberto = true;
      for (let dy = -1; dy <= 1 && aberto; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (a[(y + dy) * w + (x + dx)]) { aberto = false; break; }
      }
      if (aberto && rng.chance(0.08)) t[i] = 'agua';
    }
    const objetos = [];
    const tentativas = rng.int(2, 4);
    for (let k = 0; k < tentativas; k++) {
      const x = rng.int(1, w - 2), y = rng.int(1, h - 2);
      if (t[y * w + x] === 'chao') objetos.push({ x, y, tipo: k === 0 ? 'fogueira' : 'rocha' });
    }
    return { terreno: t, objetos };
  }

  // Castelo: muralha dupla, pátio, torres 3×3 nos cantos, 3–5 salas encostadas.
  function gerarCastelo(rng, w, h) {
    const t = new Array(w * h).fill('chao');
    for (let x = 0; x < w; x++) { t[x] = 'parede'; t[w + x] = 'parede'; t[(h - 1) * w + x] = 'parede'; t[(h - 2) * w + x] = 'parede'; }
    for (let y = 0; y < h; y++) { t[y * w] = 'parede'; t[y * w + 1] = 'parede'; t[y * w + w - 1] = 'parede'; t[y * w + w - 2] = 'parede'; }
    [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]].forEach((c) => {
      for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) t[(c[1] + dy) * w + (c[0] + dx)] = 'parede';
    });
    const portaoX = w >> 1;
    t[(h - 1) * w + portaoX] = 'porta';
    t[(h - 2) * w + portaoX] = 'porta';

    const salas = [];
    const alvo = rng.int(3, 5);
    let tent = 0;
    while (salas.length < alvo && tent < 40) {
      tent++;
      const lado = rng.pick(['norte', 'sul', 'leste', 'oeste']);
      const sw = rng.int(4, Math.max(4, Math.min(9, w - 10)));
      const sh = rng.int(3, Math.max(3, Math.min(6, h - 10)));
      let sx, sy;
      if (lado === 'norte') { sy = 2; sx = rng.int(3, Math.max(3, w - 3 - sw)); }
      else if (lado === 'sul') { sy = h - 2 - sh; sx = rng.int(3, Math.max(3, w - 3 - sw)); }
      else if (lado === 'leste') { sx = w - 2 - sw; sy = rng.int(3, Math.max(3, h - 3 - sh)); }
      else { sx = 2; sy = rng.int(3, Math.max(3, h - 3 - sh)); }
      if (lado === 'sul' && portaoX >= sx - 1 && portaoX <= sx + sw) continue;
      const colide = salas.some((s) => sx <= s.x + s.w && s.x <= sx + sw && sy <= s.y + s.h && s.y <= sy + sh);
      if (colide || sx + sw > w - 2 || sy + sh > h - 2) continue;
      for (let j = sy; j < sy + sh; j++) for (let i = sx; i < sx + sw; i++) {
        const per = j === sy || j === sy + sh - 1 || i === sx || i === sx + sw - 1;
        t[j * w + i] = per ? 'parede' : 'chao';
      }
      // Porta voltada ao pátio.
      if (lado === 'norte') t[(sy + sh - 1) * w + sx + (sw >> 1)] = 'porta';
      else if (lado === 'sul') t[sy * w + sx + (sw >> 1)] = 'porta';
      else if (lado === 'leste') t[(sy + (sh >> 1)) * w + sx] = 'porta';
      else t[(sy + (sh >> 1)) * w + sx + sw - 1] = 'porta';
      salas.push({ x: sx, y: sy, w: sw, h: sh });
    }
    const objetos = [];
    if (salas.length && rng.chance(0.6)) {
      const s = rng.pick(salas);
      if (s.w > 2 && s.h > 2) objetos.push({ x: s.x + 1 + rng.int(0, s.w - 3), y: s.y + 1 + rng.int(0, s.h - 3), tipo: 'bau' });
    }
    objetos.push({ x: Math.max(3, Math.min(w - 4, portaoX + rng.int(-2, 2))), y: Math.max(3, h - 5), tipo: 'fogueira' });
    return { terreno: t, objetos };
  }

  // Ruído de valor próprio (sem libs): grade de valores do rng + interpolação suave.
  function amostradorRuido(rng, w, h, escala) {
    const gw = Math.ceil(w / escala) + 2, gh = Math.ceil(h / escala) + 2;
    const lat = new Array(gw * gh);
    for (let i = 0; i < lat.length; i++) lat[i] = rng.next();
    function suave(a) { return a * a * (3 - 2 * a); }
    return function (x, y) {
      const fx = x / escala, fy = y / escala;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = suave(fx - x0), ty = suave(fy - y0);
      const v00 = lat[y0 * gw + x0], v10 = lat[y0 * gw + x0 + 1];
      const v01 = lat[(y0 + 1) * gw + x0], v11 = lat[(y0 + 1) * gw + x0 + 1];
      return (v00 * (1 - tx) + v10 * tx) * (1 - ty) + (v01 * (1 - tx) + v11 * tx) * ty;
    };
  }
  // fBm com 2 oitavas, normalizado para [0,1] (limiares estáveis em qualquer tamanho).
  function campoRuido(rng, w, h) {
    const o1 = amostradorRuido(rng, w, h, 6);
    const o2 = amostradorRuido(rng, w, h, 3);
    const v = new Array(w * h);
    let mn = Infinity, mx = -Infinity;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const r = o1(x, y) * 0.65 + o2(x, y) * 0.35;
      v[y * w + x] = r;
      if (r < mn) mn = r;
      if (r > mx) mx = r;
    }
    const amp = mx - mn || 1;
    for (let i = 0; i < v.length; i++) v[i] = (v[i] - mn) / amp;
    return v;
  }

  function gerarFloresta(rng, w, h) {
    const v = campoRuido(rng, w, h);
    const t = new Array(w * h);
    for (let i = 0; i < v.length; i++) t[i] = v[i] > 0.66 ? 'arvore' : (v[i] < 0.26 ? 'agua' : 'grama');
    const objetos = [];
    const alvo = rng.int(3, 6);
    for (let k = 0; k < alvo; k++) {
      const x = rng.int(1, w - 2), y = rng.int(1, h - 2);
      if (t[y * w + x] === 'grama') objetos.push({ x, y, tipo: rng.pick(['rocha', 'rocha', 'fogueira']) });
    }
    return { terreno: t, objetos };
  }

  function gerarDeserto(rng, w, h) {
    const v = campoRuido(rng, w, h);
    const t = new Array(w * h);
    for (let i = 0; i < v.length; i++) t[i] = v[i] > 0.8 ? 'rocha' : (v[i] < 0.08 ? 'agua' : 'areia');
    // Oásis: areia adjacente à água vira grama.
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (t[i] !== 'areia') continue;
      const vizAgua = (x > 0 && t[i - 1] === 'agua') || (x < w - 1 && t[i + 1] === 'agua') ||
        (y > 0 && t[i - w] === 'agua') || (y < h - 1 && t[i + w] === 'agua');
      if (vizAgua) t[i] = 'grama';
    }
    return { terreno: t, objetos: [] };
  }

  function gerarMontanha(rng, w, h) {
    const v = campoRuido(rng, w, h);
    const t = new Array(w * h);
    for (let i = 0; i < v.length; i++) t[i] = v[i] > 0.82 ? 'neve' : (v[i] > 0.52 ? 'rocha' : 'chao');
    return { terreno: t, objetos: [] };
  }

  function gerarNeve(rng, w, h) {
    const v = campoRuido(rng, w, h);
    const t = new Array(w * h);
    for (let i = 0; i < v.length; i++) {
      if (v[i] < 0.2) t[i] = 'gelo';
      else if (v[i] > 0.88) t[i] = 'rocha';
      else t[i] = rng.chance(0.05) ? 'arvore' : 'neve';
    }
    return { terreno: t, objetos: [] };
  }

  const GERADORES = {
    masmorra: gerarMasmorra, caverna: gerarCaverna, castelo: gerarCastelo,
    floresta: gerarFloresta, deserto: gerarDeserto, montanha: gerarMontanha, neve: gerarNeve,
  };

  // CONTRATO (Diagnóstico §21): determinístico — mesma seed ⇒ idêntico byte a byte.
  function gerar(bioma, largura, altura, seed) {
    const w = Math.max(4, Math.floor(largura) || 30);
    const h = Math.max(4, Math.floor(altura) || 30);
    const rng = g.DND.prng.createRng(seed);
    const fn = GERADORES[bioma] || GERADORES.masmorra;
    const r = fn(rng, w, h);
    return { terreno: r.terreno, objetos: r.objetos || [] };
  }

  // ---------- renderSvg (puro — sem DOM) ----------
  // opts: { celula(px)=18, papel:'mestre'|'jogador', mini:bool, atribuicao:bool }
  function renderSvg(mapa, opts) {
    opts = opts || {};
    const grid = mapa.grid || { largura: 30, altura: 30 };
    const w = grid.largura, h = grid.altura;
    const cs = opts.celula || 18;
    const jogador = opts.papel === 'jogador';
    const mini = !!opts.mini;
    const cam = mapa.camadas || {};
    const cores = (BIOMAS[mapa.bioma] && BIOMAS[mapa.bioma].cores) || {};
    const fog = (g.DND.state && g.DND.state.fogDecode)
      ? g.DND.state.fogDecode(cam.fog, w * h)
      : new Array(w * h).fill(0);
    const W = w * cs, rodape = opts.atribuicao ? 16 : 0, H = h * cs + rodape;
    const p = [];
    p.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa ${escXml(mapa.nome || '')}">`);
    p.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="#12100d"/>`);

    p.push('<g class="camada-terreno">');
    const terreno = cam.terreno;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const cod = terreno ? terreno[i] : 'vazio';
      const cor = cores[cod] || (TILES[cod] ? TILES[cod].cor : TILES.vazio.cor);
      p.push(`<rect x="${x * cs}" y="${y * cs}" width="${cs}" height="${cs}" fill="${cor}" data-i="${i}"/>`);
    }
    p.push('</g>');

    if (!mini) {
      let d = '';
      for (let x = 0; x <= w; x++) d += `M${x * cs} 0V${h * cs}`;
      for (let y = 0; y <= h; y++) d += `M0 ${y * cs}H${W}`;
      p.push(`<path d="${d}" stroke="rgba(0,0,0,0.18)" stroke-width="1" fill="none"/>`);
    }

    if (!mini) {
      // Fora do grid (save importado/corrompido): pular — sob névoa, fog[i] seria undefined
      // e o objeto/token OCULTO vazaria para a visão do jogador.
      const dentro = (o) => o.x >= 0 && o.x < w && o.y >= 0 && o.y < h;
      p.push('<g class="camada-objetos" font-family="sans-serif" text-anchor="middle">');
      (cam.objetos || []).forEach((o) => {
        if (!dentro(o)) return;
        const i = o.y * w + o.x;
        if (jogador && fog[i] === 1) return;
        const em = OBJETOS[o.tipo] ? OBJETOS[o.tipo].emoji : '❔';
        p.push(`<text x="${o.x * cs + cs / 2}" y="${o.y * cs + cs * 0.8}" font-size="${Math.round(cs * 0.78)}" data-obj="${o.x}-${o.y}">${em}</text>`);
      });
      p.push('</g>');

      p.push('<g class="camada-tokens">');
      (cam.tokens || []).forEach((tk) => {
        if (!dentro(tk)) return;
        const i = tk.y * w + tk.x;
        if (jogador && fog[i] === 1) return; // token oculto não vaza para o jogador
        p.push(tokenSvg(tk, cs));
      });
      p.push('</g>');
    }

    if (!mini || jogador) {
      p.push(`<g class="camada-fog" fill="#000" fill-opacity="${jogador ? '1' : '0.85'}">`);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (fog[i] === 1) p.push(`<rect x="${x * cs}" y="${y * cs}" width="${cs}" height="${cs}" data-i="${i}"/>`);
      }
      p.push('</g>');
    }

    if (opts.atribuicao) {
      p.push(`<text x="4" y="${h * cs + 12}" font-size="9" fill="#8a8378" font-family="sans-serif">Grimório — mapa procedural (${escXml(mapa.bioma || '')}, seed ${escXml(String(mapa.seed))}) · CC-BY-4.0</text>`);
    }
    p.push('</svg>');
    return p.join('');
  }
  function tokenSvg(tk, cs) {
    const cx = tk.x * cs + cs / 2, cy = tk.y * cs + cs / 2;
    const rot = escXml(String(tk.rotulo || '?').slice(0, 2));
    return `<g class="token" data-tok="${escXml(tk.id)}" transform="translate(${cx} ${cy})">` +
      `<circle r="${(cs * 0.42).toFixed(1)}" fill="${corSegura(tk.cor)}" stroke="#fff" stroke-width="1.5"/>` +
      `<text y="${(cs * 0.16).toFixed(1)}" text-anchor="middle" font-size="${Math.round(cs * 0.42)}" font-weight="bold" fill="#fff" font-family="sans-serif">${rot}</text></g>`;
  }

  // ---------- Mapa político / overland (puro — sem DOM) ----------
  const ICONE_MARCADOR = { assentamento: '🏰', local: '📍', livre: '⚑' };
  const ESTILO_ROTA = {
    estrada: { cor: '#7a5230', larg: 3, dash: '' },
    mar: { cor: '#3d6b8c', larg: 2.5, dash: '10 6' },
    trilha: { cor: '#6b5a3a', larg: 2, dash: '3 5' },
  };
  // Cor determinística por facção (paleta fixa, indexada por hash do id) — territórios da
  // mesma facção compartilham cor sem exigir um campo de cor na facção.
  const PALETA_FAC = ['#9e2a2b', '#2f6b8c', '#3d7d3f', '#8a5a2b', '#6a3d8c', '#b3862b', '#4a4a8c', '#8c3d6a'];
  function corFaccao(fid) {
    let h = 0; const s = String(fid || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return PALETA_FAC[h % PALETA_FAC.length];
  }
  function renderMapaPolitico(mapa, opts) {
    opts = opts || {};
    const P = mapa.politico || { largura: 1000, altura: 700, marcadores: [], territorios: [], rotas: [] };
    const W = P.largura || 1000, H = P.altura || 700;
    const larguraPx = opts.largura || W;
    const alturaPx = Math.round(larguraPx * H / W);
    const marc = P.marcadores || [], terr = P.territorios || [], rotas = P.rotas || [];
    const byId = {};
    for (const m of marc) byId[m.id] = m;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${larguraPx}" height="${alturaPx}" viewBox="0 0 ${W} ${H}" font-family="Georgia, serif">`;
    // fundo pergaminho
    const fundoId = 'pgfundo-' + escXml(String(mapa.id || 'm'));
    s += `<defs><radialGradient id="${fundoId}" cx="50%" cy="45%" r="75%"><stop offset="0%" stop-color="#efe4c8"/><stop offset="100%" stop-color="#d8c49a"/></radialGradient></defs>`;
    s += `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#${fundoId})"/>`;
    // borda decorativa
    s += `<rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#8a6d3b" stroke-width="3" opacity="0.6"/>`;
    // territórios (polígonos translúcidos)
    for (const t of terr) {
      if (!t.pontos || t.pontos.length < 3) continue;
      const pts = t.pontos.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      const cor = corSegura(t.cor || '#8c2f2f');
      s += `<polygon data-terr="${escXml(t.id)}" points="${pts}" fill="${cor}" fill-opacity="0.22" stroke="${cor}" stroke-width="2" stroke-opacity="0.7"/>`;
    }
    // rotas
    for (const r of rotas) {
      const a = byId[r.de], b = byId[r.para];
      if (!a || !b) continue;
      const est = ESTILO_ROTA[r.tipo] || ESTILO_ROTA.estrada;
      s += `<line data-rota="${escXml(r.id)}" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${est.cor}" stroke-width="${est.larg}"${est.dash ? ` stroke-dasharray="${est.dash}"` : ''} stroke-linecap="round"/>`;
    }
    // marcadores
    for (const m of marc) {
      const ic = m.icone || ICONE_MARCADOR[m.refTipo] || '📍';
      s += `<g data-marc="${escXml(m.id)}" transform="translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})">`;
      s += `<circle r="14" fill="#f6efdf" stroke="#5a4326" stroke-width="2"/>`;
      s += `<text y="6" text-anchor="middle" font-size="18">${escXml(ic)}</text>`;
      if (m.rotulo) s += `<text y="32" text-anchor="middle" font-size="16" fill="#2b2416" stroke="#efe4c8" stroke-width="0.6" paint-order="stroke">${escXml(m.rotulo)}</text>`;
      s += `</g>`;
    }
    if (opts.atribuicao) s += `<text x="${W - 10}" y="${H - 10}" text-anchor="end" font-size="12" fill="#6d6552">SRD 5.1 (CC-BY-4.0) · Grimório</text>`;
    s += `</svg>`;
    return s;
  }

  // Estado do editor compartilhado (persiste entre re-renders; usado por alternarFog).
  const EDITOR = { ferramenta: 'pintar', anterior: 'pintar', tile: 'chao', objeto: 'arvore', fogModo: 'revelar', zoom: 100 };

  // Atalho F do shell: alterna a ferramenta Névoa ↔ ferramenta anterior. No-op fora do editor de mapa.
  function alternarFog(App) {
    if (typeof document === 'undefined') return;
    if (!App || !App.state || App.state.tela !== 'mapas') return;
    if (!document.querySelector('[data-fer]')) return; // só com o editor tático aberto
    if (EDITOR.ferramenta === 'nevoa') EDITOR.ferramenta = EDITOR.anterior || 'pintar';
    else { EDITOR.anterior = EDITOR.ferramenta; EDITOR.ferramenta = 'nevoa'; }
    App.toast('Ferramenta: ' + (EDITOR.ferramenta === 'nevoa' ? 'Névoa' : 'anterior restaurada'));
    if (EDITOR._refletir) EDITOR._refletir(); // cirúrgico: sem rebuild nem scroll-to-top
  }

  g.DND.mapas = { gerar, TILES, BIOMAS, OBJETOS, renderSvg, renderMapaPolitico, alternarFog };

  // ===================== PARTE 2 — tela do editor (só com DOM) =====================
  if (typeof document === 'undefined') return;
  g.DND.telas = g.DND.telas || {};

  const CS = 18; // px por célula no editor
  const FERRAMENTAS = [
    ['pintar', icon('brush') + ' Pintar tile'], ['objeto', icon('tree') + ' Objeto'], ['token', '🧿 Token'],
    ['nevoa', icon('fog') + ' Névoa'],
    ['regua', icon('ruler') + ' Régua'], ['apagar', icon('broom') + ' Apagar'],
  ];
  // Dica contextual por ferramenta (atualizada ao vivo em refletirFerramenta).
  const DICA_FER = {
    pintar: 'Arraste para pintar tiles no terreno. Tecla F alterna a névoa.',
    objeto: 'Clique numa célula para colocar o objeto selecionado.',
    token: 'Clique numa célula vazia para criar · arraste para mover · dê 2 cliques para editar.',
    nevoa: 'Arraste para pintar a névoa no modo escolhido (Revelar/Ocultar). Use "Revelar/Ocultar tudo" para o mapa inteiro. Tecla F ativa a névoa.',
    regua: 'Arraste para medir a distância — 1 célula = 1,5 m (a diagonal também conta 1,5 m). A medição fica na tela até trocar de ferramenta.',
    apagar: 'Clique ou arraste para apagar objetos e tokens.',
  };

  function corTile(bioma, cod) {
    const b = BIOMAS[bioma];
    return (b && b.cores[cod]) || (TILES[cod] ? TILES[cod].cor : TILES.vazio.cor);
  }
  function slug(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'mapa';
  }
  function baixarSvg(nomeArq, svgStr) {
    g.DND.ui.baixarArquivo(nomeArq, svgStr, 'image/svg+xml;charset=utf-8');
  }
  function fogTodo(w, h, val) {
    return g.DND.state.fogEncode(new Array(w * h).fill(val));
  }
  function svgNS(tag) { return document.createElementNS('http://www.w3.org/2000/svg', tag); }

  // ---------- Modal: novo mapa ----------
  function modalNovoMapa(App) {
    const { esc, campo } = g.DND.ui;
    const biomas = Object.keys(BIOMAS);
    const seedIni = g.DND.prng.liveRng().int(1, 999999);
    App.modal(`
      <div class="modal-titulo"><h2>${icon('plus')} Novo mapa</h2></div>
      ${campo('Nome', '<input id="nm-nome" value="Novo mapa" maxlength="60">')}
      ${campo('Tipo de mapa', `<select id="nm-tipo"><option value="tatico">Tático (grid de tiles — masmorra, combate)</option><option value="politico">Político (mundo aberto — assentamentos, territórios, rotas)</option></select>`, null, 'Tático usa grid procedural por bioma; político é um mapa-múndi para marcar reinos e viagens.')}
      <div id="nm-tatico-campos">
        ${campo('Bioma', `<select id="nm-bioma">${biomas.map((b) => `<option value="${b}">${esc(BIOMAS[b].nome)}</option>`).join('')}</select>`, null, 'Cada bioma usa um algoritmo próprio: BSP, autômato celular, ruído…')}
        <div class="linha">
          ${campo('Largura', '<input type="number" id="nm-w" value="30" min="10" max="60" style="width:80px">')}
          ${campo('Altura', '<input type="number" id="nm-h" value="30" min="10" max="60" style="width:80px">')}
          ${campo('Seed', `<div class="linha" style="gap:4px"><input type="number" id="nm-seed" value="${seedIni}" style="width:110px"><button class="btn btn-sm" id="nm-sorteia" title="Sortear seed">${icon('d20',{label:'Sortear seed'})}</button></div>`, 'Mesma seed = mesmo mapa, sempre.')}
        </div>
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:12px">
        <button class="btn" onclick="App.fecharModal()">Cancelar</button>
        <button class="btn btn-primary" id="nm-ok">Criar mapa</button>
      </div>`, (m) => {
      const selTipo = m.querySelector('#nm-tipo');
      const campoTatico = m.querySelector('#nm-tatico-campos');
      selTipo.onchange = () => { campoTatico.style.display = selTipo.value === 'politico' ? 'none' : ''; };
      m.querySelector('#nm-sorteia').onclick = () => {
        m.querySelector('#nm-seed').value = g.DND.prng.liveRng().int(1, 999999);
      };
      m.querySelector('#nm-ok').onclick = () => {
        const nome = m.querySelector('#nm-nome').value.trim() || 'Novo mapa';
        if (selTipo.value === 'politico') {
          const mapa = g.DND.state.novoMapa(nome, null, null, null, null, 'politico');
          App.commit('Criar mapa político', (c) => { c.mapas.push(mapa); });
          App.fecharModal();
          App.toast('Mapa político criado. Use a barra de ferramentas para marcar assentamentos, territórios e rotas.', 'ok');
          App.navegar('mapas', { abrir: mapa.id });
          return;
        }
        const bioma = m.querySelector('#nm-bioma').value;
        const w = Math.max(10, Math.min(60, parseInt(m.querySelector('#nm-w').value, 10) || 30));
        const h = Math.max(10, Math.min(60, parseInt(m.querySelector('#nm-h').value, 10) || 30));
        const seed = parseInt(m.querySelector('#nm-seed').value, 10) || 1;
        const res = gerar(bioma, w, h, seed);
        const mapa = g.DND.state.novoMapa(nome, bioma, w, h, seed);
        mapa.camadas.terreno = res.terreno;
        mapa.camadas.objetos = res.objetos;
        mapa.camadas.fog = fogTodo(w, h, 1); // começa todo oculto
        App.commit('Criar mapa', (c) => { c.mapas.push(mapa); });
        App.fecharModal();
        App.toast('Mapa gerado! Fog começa todo oculto — use ' + icon('eye') + ' para revelar.', 'ok');
        App.navegar('mapas', { abrir: mapa.id });
      };
    });
  }

  // ---------- Modal: novo token ----------
  function modalToken(App, mapaId, cel, existente) {
    const { esc, campo, nomeBi } = g.DND.ui;
    const c = App.state.campanha;
    const D = g.DND_DATA || {};
    const ed = !!existente;
    function opcoesRef(tipo) {
      if (tipo === 'pc') return (c.personagens || []).map((p) => [p.id, p.nome || '(sem nome)']);
      if (tipo === 'npc') return (c.npcs || []).map((n) => [n.id, n.nome || '(sem nome)']);
      if (tipo === 'monstro') return (D.monstros || []).map((mo) => [mo.id, nomeBi(mo)]);
      return null; // livre
    }
    App.modal(`
      <div class="modal-titulo"><h2>${ed ? 'Editar token' : 'Novo token'}</h2></div>
      ${campo('Tipo', `<select id="tk-tipo">
        <option value="pc">Personagem (PC)</option><option value="npc">NPC</option>
        <option value="monstro">Monstro</option><option value="livre">Livre</option></select>`)}
      <div id="tk-ref-wrap"></div>
      <div class="linha">
        ${campo('Rótulo (1–2 letras)', '<input id="tk-rotulo" maxlength="2" style="width:70px">')}
        ${campo('Cor', `<input type="color" id="tk-cor" value="${ed ? esc(existente.cor || '#b0413e') : '#b0413e'}">`)}
      </div>
      <div class="linha" style="justify-content:space-between;align-items:center;margin-top:12px">
        ${ed ? `<button class="btn btn-danger btn-sm" id="tk-del">${icon('trash')} Remover</button>` : '<span></span>'}
        <span class="linha" style="gap:8px">
          <button class="btn" onclick="App.fecharModal()">Cancelar</button>
          <button class="btn btn-primary" id="tk-ok">${ed ? 'Salvar' : 'Adicionar'}</button>
        </span>
      </div>`, (m) => {
      const selTipo = m.querySelector('#tk-tipo');
      const wrap = m.querySelector('#tk-ref-wrap');
      if (ed) selTipo.value = existente.refTipo || 'livre';
      function rotuloDe(nome) {
        return String(nome || '').trim().slice(0, 2).toUpperCase() || '?';
      }
      function preencheRotulo() {
        const ops = opcoesRef(selTipo.value);
        const sr = wrap.querySelector('#tk-ref');
        let nome = '';
        if (ops && sr) { const o = ops.find((x) => x[0] === sr.value); nome = o ? o[1] : ''; }
        if (!ops) { const li = wrap.querySelector('#tk-livre'); nome = li ? li.value : ''; }
        m.querySelector('#tk-rotulo').value = rotuloDe(nome);
      }
      function atualiza(inicial) {
        const ops = opcoesRef(selTipo.value);
        if (ops === null) {
          wrap.innerHTML = campo('Nome', '<input id="tk-livre" placeholder="Ex.: Carroça">');
          wrap.querySelector('#tk-livre').oninput = preencheRotulo;
        } else if (!ops.length) {
          wrap.innerHTML = '<p class="ajuda-inline">Nenhum registro deste tipo ainda — use o tipo Livre.</p>';
        } else {
          wrap.innerHTML = campo('Referência', `<select id="tk-ref">${ops.map(([id, n]) => `<option value="${esc(id)}">${esc(n)}</option>`).join('')}</select>`);
          const sr = wrap.querySelector('#tk-ref');
          if (ed && inicial && existente.refId) sr.value = existente.refId;
          sr.onchange = preencheRotulo;
        }
        // ao editar, o 1º render preserva o rótulo salvo; troca de tipo re-deriva do nome
        if (ed && inicial) m.querySelector('#tk-rotulo').value = existente.rotulo || '';
        else preencheRotulo();
      }
      selTipo.onchange = () => atualiza(false);
      atualiza(true);
      m.querySelector('#tk-ok').onclick = () => {
        const tipo = selTipo.value;
        const sr = wrap.querySelector('#tk-ref');
        const li = wrap.querySelector('#tk-livre');
        if (tipo !== 'livre' && !sr) { App.toast('Escolha uma referência ou use o tipo Livre.', 'erro'); return; }
        const dados = {
          refTipo: tipo === 'livre' ? 'livre' : tipo,
          refId: sr ? sr.value : null,
          rotulo: (m.querySelector('#tk-rotulo').value.trim() || (li && li.value.trim().slice(0, 2).toUpperCase()) || '?').slice(0, 2),
          cor: m.querySelector('#tk-cor').value,
        };
        App.commit(ed ? 'Editar token' : 'Adicionar token', (cc) => {
          const mp = cc.mapas.find((x) => x.id === mapaId);
          if (!mp) return;
          if (ed) { const tk = mp.camadas.tokens.find((x) => x.id === existente.id); if (tk) Object.assign(tk, dados); }
          else mp.camadas.tokens.push(Object.assign({ id: g.DND.state.uid('tok'), x: cel.x, y: cel.y }, dados));
        });
        App.fecharModal();
      };
      if (ed) m.querySelector('#tk-del').onclick = () => {
        App.confirmar('Remover token', `Remover o token "${existente.rotulo || '?'}"? Pode ser desfeito com Ctrl+Z.`, () => {
          App.commit('Remover token', (cc) => {
            const mp = cc.mapas.find((x) => x.id === mapaId);
            if (mp) mp.camadas.tokens = mp.camadas.tokens.filter((x) => x.id !== existente.id);
          });
          App.fecharModal();
        }, 'Remover');
      };
    });
  }

  // ---------- Lista (mestre) ----------
  function cardMapa(m, mestre) {
    const { esc } = g.DND.ui;
    const politico = m.tipoMapa === 'politico';
    const wm = m.grid.largura, hm = m.grid.altura;
    const cs = Math.max(2, Math.floor(160 / Math.max(wm, hm)));
    const prev = politico
      ? renderMapaPolitico(m, { largura: 170 })
      : renderSvg(m, { celula: cs, mini: true, papel: mestre ? 'mestre' : 'jogador' });
    return `
      <div class="card">
        <div style="max-width:170px;margin:0 auto;border:1px solid var(--border);border-radius:4px;overflow:hidden;line-height:0">${prev}</div>
        <h3 style="margin-top:8px">${esc(m.nome)}</h3>
        <div class="linha" style="gap:4px;flex-wrap:wrap;margin:4px 0">
          ${politico
            ? `<span class="badge">${icon('world')} Político</span><span class="badge">${(m.politico && m.politico.marcadores || []).length} marcos</span>`
            : `<span class="badge">${esc((BIOMAS[m.bioma] || {}).nome || m.bioma)}</span><span class="badge">${wm}×${hm}</span>`}
          ${m.reveladoParaJogador ? '<span class="badge badge-acento">revelado</span>' : ''}
        </div>
        <div class="linha" style="gap:6px;flex-wrap:wrap">
          <button class="btn btn-sm btn-primary" data-abrir="${esc(m.id)}">${mestre ? 'Abrir editor' : 'Ver mapa'}</button>
          ${mestre ? `<button class="btn btn-sm btn-danger" data-del="${esc(m.id)}" aria-label="Apagar ${esc(m.nome)}">${icon('trash')}</button>` : ''}
        </div>
        ${mestre ? `<label class="linha" style="gap:6px;font-size:.82rem;margin-top:6px"><input type="checkbox" data-rev="${esc(m.id)}" ${m.reveladoParaJogador ? 'checked' : ''}> Revelado para o jogador</label>` : ''}
      </div>`;
  }

  function renderLista(el, App) {
    const { esc, estadoVazio } = g.DND.ui;
    const c = App.state.campanha;
    const mapas = c.mapas || [];
    el.innerHTML = `
      <div class="card-titulo" style="margin-bottom:12px"><h2>${icon('compass')} Mapas</h2>
        <button class="btn btn-primary" id="mp-novo">${icon('plus')} Novo mapa</button></div>
      ${mapas.length
        ? `<div class="grid-3">${mapas.map((m) => cardMapa(m, true)).join('')}</div>`
        : estadoVazio(icon('compass'), 'Nenhum mapa ainda', 'Gere um mapa procedural em segundos: escolha um bioma, um tamanho e uma seed.', `<button class="btn btn-primary" id="mp-novo-vazio">${icon('plus')} Criar o primeiro mapa</button>`)}`;
    const novo = () => modalNovoMapa(App);
    el.querySelector('#mp-novo').onclick = novo;
    const nv = el.querySelector('#mp-novo-vazio');
    if (nv) nv.onclick = novo;
    el.querySelectorAll('[data-abrir]').forEach((b) => {
      b.onclick = () => App.navegar('mapas', { abrir: b.dataset.abrir });
    });
    el.querySelectorAll('[data-rev]').forEach((cb) => {
      cb.onchange = () => App.commit(cb.checked ? 'Revelar mapa ao jogador' : 'Ocultar mapa do jogador', (cc) => {
        const m = cc.mapas.find((x) => x.id === cb.dataset.rev);
        if (m) m.reveladoParaJogador = cb.checked;
      });
    });
    el.querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = () => {
        const m = mapas.find((x) => x.id === b.dataset.del);
        App.confirmar('Apagar mapa', `"${m ? m.nome : ''}" e todos os seus tokens/fog serão removidos. Isso pode ser desfeito com Ctrl+Z.`, () => {
          App.commit('Apagar mapa', (cc) => {
            const i = cc.mapas.findIndex((x) => x.id === b.dataset.del);
            if (i >= 0) cc.mapas.splice(i, 1);
          });
        }, 'Apagar');
      };
    });
  }

  // ---------- Editor (mestre) ----------
  function renderEditor(el, App, mapa) {
    const { esc } = g.DND.ui;
    const bio = BIOMAS[mapa.bioma] || BIOMAS.masmorra;
    if (bio.tiles.indexOf(EDITOR.tile) < 0) EDITOR.tile = bio.tiles[0];
    const w = mapa.grid.largura, h = mapa.grid.altura;
    const mapaId = mapa.id;

    el.innerHTML = `
      <div class="mapa-editor">
      <div class="linha mapa-topo" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
        <div class="linha" style="gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm" id="mp-voltar">← Mapas</button>
          <input id="mp-nome" value="${esc(mapa.nome)}" maxlength="60" style="font-weight:bold;min-width:150px" aria-label="Nome do mapa">
          <span class="badge">${esc(bio.nome)} · ${w}×${h} · seed ${esc(String(mapa.seed))}</span>
        </div>
        <div class="linha" style="gap:10px;flex-wrap:wrap">
          <label class="linha" style="gap:6px;font-size:.85rem"><input type="checkbox" id="mp-revelado" ${mapa.reveladoParaJogador ? 'checked' : ''}> Revelado para o jogador</label>
          <span class="linha" style="gap:4px;font-size:.85rem" role="group" aria-label="Zoom">Zoom
            <button class="btn btn-sm btn-ghost" id="mp-zoom-menos" title="Diminuir zoom (Ctrl+scroll)" aria-label="Diminuir zoom">−</button>
            <b id="mp-zoom-val" style="min-width:44px;text-align:center">${EDITOR.zoom}%</b>
            <button class="btn btn-sm btn-ghost" id="mp-zoom-mais" title="Aumentar zoom (Ctrl+scroll)" aria-label="Aumentar zoom">+</button>
            <button class="btn btn-sm" id="mp-zoom-fit" title="Zoom para o mapa inteiro caber na tela">Ajustar à tela</button>
          </span>
        </div>
      </div>
      <div class="mapa-toolbar mapa-toolbar--strip">
        <div class="grupo grupo--fer">
          ${FERRAMENTAS.map(([id, rot]) => `<button class="btn btn-sm ${EDITOR.ferramenta === id ? 'btn-primary' : ''}" data-fer="${id}" aria-pressed="${EDITOR.ferramenta === id}">${rot}</button>`).join('')}
        </div>
        <div class="grupo" id="mp-paleta"></div>
        <div class="grupo grupo--acoes">
          <button class="btn btn-sm btn-ghost" id="mp-undo" title="Desfazer (Ctrl+Z)" aria-label="Desfazer">${icon('undo')}</button>
          <button class="btn btn-sm btn-ghost" id="mp-redo" title="Refazer (Ctrl+Y)" aria-label="Refazer">${icon('redo')}</button>
          <button class="btn btn-sm" id="mp-regen-nova" title="Gerar terreno novo (seed aleatória)" aria-label="Nova seed">${icon('d20')}</button>
          <button class="btn btn-sm" id="mp-regen-mesma" title="Recriar com a mesma seed" aria-label="Mesma seed">↻</button>
          <button class="btn btn-sm" id="mp-exp" title="Exportar mapa como SVG" aria-label="Exportar SVG">${icon('save')}</button>
          <button class="btn btn-sm btn-danger" id="mp-del" title="Apagar este mapa" aria-label="Apagar mapa">${icon('trash')}</button>
        </div>
        <p class="ajuda-inline mp-dica" id="mp-dica">${DICA_FER[EDITOR.ferramenta] || ''}</p>
      </div>
      <div class="mapa-canvas-wrap" data-scroll-keep="mapa-canvas">
        <div id="mp-holder" style="touch-action:none;line-height:0">${renderSvg(mapa, { celula: CS })}</div>
      </div>
      </div>`;

    const holder = el.querySelector('#mp-holder');
    const svg = holder.querySelector('svg');
    function aplicaZoom() {
      svg.setAttribute('width', Math.round(w * CS * EDITOR.zoom / 100));
      svg.setAttribute('height', Math.round(h * CS * EDITOR.zoom / 100));
    }
    // Zoom-out nunca passa do "caber a tela" (mapa inteiro visível); zoom-in até 300%.
    function zoomFit() {
      const wrap = el.querySelector('.mapa-canvas-wrap');
      if (!wrap || !wrap.clientWidth) return 25;
      const zx = (wrap.clientWidth - 16) / (w * CS) * 100;
      const zy = (wrap.clientHeight - 16) / (h * CS) * 100;
      return Math.max(10, Math.floor(Math.min(zx, zy)));
    }
    EDITOR.zoom = Math.max(Math.min(300, zoomFit()), Math.min(300, EDITOR.zoom));
    aplicaZoom();
    { const zv0 = el.querySelector('#mp-zoom-val'); if (zv0) zv0.textContent = EDITOR.zoom + '%'; }

    // ----- topo -----
    el.querySelector('#mp-voltar').onclick = () => App.navegar('mapas');
    el.querySelector('#mp-nome').onchange = (e) => {
      const nome = e.target.value.trim() || 'Mapa';
      App.commit('Renomear mapa', (cc) => {
        const m = cc.mapas.find((x) => x.id === mapaId);
        if (m) m.nome = nome;
      });
    };
    el.querySelector('#mp-revelado').onchange = (e) => {
      App.commit(e.target.checked ? 'Revelar mapa ao jogador' : 'Ocultar mapa do jogador', (cc) => {
        const m = cc.mapas.find((x) => x.id === mapaId);
        if (m) m.reveladoParaJogador = e.target.checked;
      });
    };
    // F6: zoom contínuo 25–300%. Determinismo do render intacto —
    // zoom altera apenas width/height do SVG, nunca o conteúdo.
    const zoomVal = el.querySelector('#mp-zoom-val');
    function setZoom(z, centroX, centroY) {
      const wrap = el.querySelector('.mapa-canvas-wrap');
      const antes = EDITOR.zoom;
      EDITOR.zoom = Math.max(Math.min(300, zoomFit()), Math.min(300, Math.round(z)));
      if (EDITOR.zoom === antes) return;
      // preservar o ponto sob o cursor (quando fornecido)
      let rx = 0.5, ry = 0.5;
      if (wrap && centroX != null) {
        const r = wrap.getBoundingClientRect();
        rx = (centroX - r.left + wrap.scrollLeft) / (w * CS * antes / 100);
        ry = (centroY - r.top + wrap.scrollTop) / (h * CS * antes / 100);
      }
      aplicaZoom();
      if (zoomVal) zoomVal.textContent = EDITOR.zoom + '%';
      if (wrap && centroX != null) {
        wrap.scrollLeft = rx * (w * CS * EDITOR.zoom / 100) - (centroX - wrap.getBoundingClientRect().left);
        wrap.scrollTop = ry * (h * CS * EDITOR.zoom / 100) - (centroY - wrap.getBoundingClientRect().top);
      }
    }
    el.querySelector('#mp-zoom-menos').onclick = () => setZoom(EDITOR.zoom - 15);
    el.querySelector('#mp-zoom-mais').onclick = () => setZoom(EDITOR.zoom + 15);
    el.querySelector('#mp-zoom-fit').onclick = () => setZoom(zoomFit()); // enquadra o mapa completo
    {
      const wrap = el.querySelector('.mapa-canvas-wrap');
      if (wrap) {
        wrap.addEventListener('wheel', (ev) => {
          if (!ev.ctrlKey) return;
          ev.preventDefault();
          setZoom(EDITOR.zoom * (ev.deltaY < 0 ? 1.12 : 0.9), ev.clientX, ev.clientY);
        }, { passive: false });
        // pinch (touch): distância entre 2 dedos
        let pinchDist = null;
        wrap.addEventListener('touchmove', (ev) => {
          if (ev.touches.length !== 2) { pinchDist = null; return; }
          ev.preventDefault();
          const dx = ev.touches[0].clientX - ev.touches[1].clientX;
          const dy = ev.touches[0].clientY - ev.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (pinchDist != null) setZoom(EDITOR.zoom * (dist / pinchDist),
            (ev.touches[0].clientX + ev.touches[1].clientX) / 2,
            (ev.touches[0].clientY + ev.touches[1].clientY) / 2);
          pinchDist = dist;
        }, { passive: false });
        wrap.addEventListener('touchend', () => { pinchDist = null; });
      }
    }

    // ----- toolbar (seleção é VIEW-STATE → atualização cirúrgica, sem rebuild do SVG) -----
    // Paleta CONTEXTUAL: mostra Tiles no modo "pintar", Objetos no modo "objeto", some no resto.
    function renderPaleta() {
      const box = el.querySelector('#mp-paleta');
      if (!box) return;
      const f = EDITOR.ferramenta;
      if (f === 'pintar') {
        box.style.display = '';
        box.innerHTML = `<span class="paleta-rotulo">Tile: <b>${esc(TILES[EDITOR.tile].nome)}</b></span>
          <div class="paleta-tiles">${bio.tiles.map((cod) => `<button data-tile="${cod}" aria-pressed="${EDITOR.tile === cod}" title="${esc(TILES[cod].nome)}" aria-label="${esc(TILES[cod].nome)}" style="background:${corTile(mapa.bioma, cod)}"></button>`).join('')}</div>`;
        box.querySelectorAll('[data-tile]').forEach((b) => { b.onclick = () => { EDITOR.tile = b.dataset.tile; renderPaleta(); }; });
      } else if (f === 'objeto') {
        box.style.display = '';
        box.innerHTML = `<span class="paleta-rotulo">Objeto</span>
          <div class="paleta-tiles">${Object.keys(OBJETOS).map((k) => `<button data-objeto="${k}" aria-pressed="${EDITOR.objeto === k}" title="${esc(OBJETOS[k].nome)}" aria-label="${esc(OBJETOS[k].nome)}">${OBJETOS[k].emoji}</button>`).join('')}</div>`;
        box.querySelectorAll('[data-objeto]').forEach((b) => { b.onclick = () => { EDITOR.objeto = b.dataset.objeto; renderPaleta(); }; });
      } else if (f === 'nevoa') {
        box.style.display = '';
        box.innerHTML = `<span class="paleta-rotulo">Modo:</span>
          <button class="btn btn-sm ${EDITOR.fogModo === 'revelar' ? 'btn-primary' : ''}" data-fogmodo="revelar" aria-pressed="${EDITOR.fogModo === 'revelar'}">${icon('eye')} Revelar</button>
          <button class="btn btn-sm ${EDITOR.fogModo === 'ocultar' ? 'btn-primary' : ''}" data-fogmodo="ocultar" aria-pressed="${EDITOR.fogModo === 'ocultar'}">${icon('fog')} Ocultar</button>
          <span class="paleta-sep" aria-hidden="true"></span>
          <button class="btn btn-sm" id="mp-rev-tudo" title="Revelar toda a névoa ao jogador">Revelar tudo</button>
          <button class="btn btn-sm" id="mp-ocu-tudo" title="Cobrir o mapa inteiro com névoa">Ocultar tudo</button>`;
        box.querySelectorAll('[data-fogmodo]').forEach((b) => { b.onclick = () => { EDITOR.fogModo = b.dataset.fogmodo; renderPaleta(); }; });
        box.querySelector('#mp-rev-tudo').onclick = () => {
          App.commit('Revelar todo o fog', (cc) => { const m = cc.mapas.find((x) => x.id === mapaId); if (m) m.camadas.fog = fogTodo(w, h, 0); });
          App.toast(icon('eye') + ' Mapa todo revelado ao jogador.', 'ok');
        };
        box.querySelector('#mp-ocu-tudo').onclick = () => {
          App.commit('Ocultar todo o fog', (cc) => { const m = cc.mapas.find((x) => x.id === mapaId); if (m) m.camadas.fog = fogTodo(w, h, 1); });
          App.toast(icon('fog') + ' Mapa todo coberto pela névoa.', 'ok');
        };
      } else {
        box.style.display = 'none';
        box.innerHTML = '';
      }
    }
    function refletirFerramenta() {
      el.querySelectorAll('[data-fer]').forEach((b) => {
        const on = b.dataset.fer === EDITOR.ferramenta;
        b.classList.toggle('btn-primary', on); b.setAttribute('aria-pressed', on);
      });
      const dica = el.querySelector('#mp-dica');
      if (dica) dica.textContent = DICA_FER[EDITOR.ferramenta] || '';
      if (EDITOR.ferramenta !== 'regua') removeRegua(); // limpa a régua ao trocar de ferramenta
      renderPaleta();
    }
    EDITOR._refletir = () => refletirFerramenta(); // usado pelo atalho F (alternarFog)
    el.querySelectorAll('[data-fer]').forEach((b) => {
      b.onclick = () => {
        const nova = b.dataset.fer;
        if (nova === EDITOR.ferramenta) return;
        if (nova === 'nevoa') EDITOR.anterior = EDITOR.ferramenta;
        EDITOR.ferramenta = nova;
        refletirFerramenta();
      };
    });
    renderPaleta(); // paleta inicial conforme a ferramenta atual

    function regenerar(novaSeed) {
      App.confirmar('Regenerar mapa', 'O terreno e os objetos atuais serão substituídos (tokens são mantidos) e o fog volta a ficar todo oculto. Pode ser desfeito com Ctrl+Z.', () => {
        const seed = novaSeed ? g.DND.prng.liveRng().int(1, 999999999) : mapa.seed;
        const res = gerar(mapa.bioma, w, h, seed);
        App.commit('Regenerar mapa', (cc) => {
          const m = cc.mapas.find((x) => x.id === mapaId);
          if (!m) return;
          m.seed = seed;
          m.camadas.terreno = res.terreno;
          m.camadas.objetos = res.objetos;
          m.camadas.fog = fogTodo(w, h, 1);
        });
      }, 'Regenerar');
    }
    el.querySelector('#mp-undo').onclick = () => App.undo();
    el.querySelector('#mp-redo').onclick = () => App.redo();
    el.querySelector('#mp-regen-nova').onclick = () => regenerar(true);
    el.querySelector('#mp-regen-mesma').onclick = () => regenerar(false);
    // F7: um export só — pergunta se aplica o fog. Padrão: sem fog (mestre).
    const exportarMapa = () => {
      App.modal(`
        <div class="modal-titulo"><h2>${icon('save')} Exportar mapa</h2></div>
        <p>Aplicar o fog de guerra (visão do jogador)? Sem fog, o mapa sai completo — visão do mestre.</p>
        <div class="linha" style="justify-content:flex-end;gap:8px;margin-top:12px">
          <button class="btn" id="exp-sem-fog">Sem fog (mestre)</button>
          <button class="btn btn-primary" id="exp-com-fog">${icon('fog')} Com fog (jogador)</button>
        </div>`, (m) => {
        m.querySelector('#exp-sem-fog').onclick = () => {
          baixarSvg(slug(mapa.nome) + '.svg', renderSvg(mapa, { celula: 24, atribuicao: true }));
          App.fecharModal(); App.toast('SVG exportado — visão completa do mestre.', 'ok');
        };
        m.querySelector('#exp-com-fog').onclick = () => {
          baixarSvg(slug(mapa.nome) + '-jogador.svg', renderSvg(mapa, { celula: 24, papel: 'jogador', atribuicao: true }));
          App.fecharModal(); App.toast('SVG exportado — fog opaco, sem tokens ocultos.', 'ok');
        };
      });
    };
    el.querySelector('#mp-exp').onclick = exportarMapa;
    el.querySelector('#mp-del').onclick = () => {
      App.confirmar('Apagar mapa', `"${mapa.nome}" será removido. Pode ser desfeito com Ctrl+Z.`, () => {
        App.commit('Apagar mapa', (cc) => {
          const i = cc.mapas.findIndex((x) => x.id === mapaId);
          if (i >= 0) cc.mapas.splice(i, 1);
        });
        App.navegar('mapas');
      }, 'Apagar');
    };

    // ----- interação no canvas (§7: cópia local durante o arraste, 1 commit no fim) -----
    let arrasto = null;

    function celDoEvt(e) {
      const r = svg.getBoundingClientRect();
      const x = Math.floor((e.clientX - r.left) / r.width * w);
      const y = Math.floor((e.clientY - r.top) / r.height * h);
      if (x < 0 || y < 0 || x >= w || y >= h) return null;
      return { x, y, i: y * w + x };
    }
    function rectTerreno(i) { return svg.querySelector(`.camada-terreno rect[data-i="${i}"]`); }

    function pintaCel(cel) {
      if (arrasto.terreno[cel.i] === EDITOR.tile) return;
      arrasto.terreno[cel.i] = EDITOR.tile;
      arrasto.mudou = true;
      const r = rectTerreno(cel.i);
      if (r) r.setAttribute('fill', corTile(mapa.bioma, EDITOR.tile));
    }
    function fogCel(cel) {
      if (arrasto.fog[cel.i] === arrasto.val) return;
      arrasto.fog[cel.i] = arrasto.val;
      arrasto.mudou = true;
      const grupo = svg.querySelector('.camada-fog');
      if (!grupo) return;
      const existente = grupo.querySelector(`rect[data-i="${cel.i}"]`);
      if (arrasto.val === 0) { if (existente) existente.remove(); }
      else if (!existente) {
        const r = svgNS('rect');
        r.setAttribute('x', cel.x * CS); r.setAttribute('y', cel.y * CS);
        r.setAttribute('width', CS); r.setAttribute('height', CS);
        r.setAttribute('data-i', cel.i);
        grupo.appendChild(r);
      }
    }
    function objCel(cel) {
      const ja = arrasto.objetos.find((o) => o.x === cel.x && o.y === cel.y);
      if (ja && ja.tipo === EDITOR.objeto) return;
      arrasto.objetos = arrasto.objetos.filter((o) => !(o.x === cel.x && o.y === cel.y));
      arrasto.objetos.push({ x: cel.x, y: cel.y, tipo: EDITOR.objeto });
      arrasto.mudou = true;
      const grupo = svg.querySelector('.camada-objetos');
      if (!grupo) return;
      const antigo = grupo.querySelector(`text[data-obj="${cel.x}-${cel.y}"]`);
      if (antigo) antigo.remove();
      const tx = svgNS('text');
      tx.setAttribute('x', cel.x * CS + CS / 2);
      tx.setAttribute('y', cel.y * CS + CS * 0.8);
      tx.setAttribute('font-size', Math.round(CS * 0.78));
      tx.setAttribute('text-anchor', 'middle');
      tx.setAttribute('data-obj', cel.x + '-' + cel.y);
      tx.textContent = OBJETOS[EDITOR.objeto].emoji;
      grupo.appendChild(tx);
    }
    function apagaCel(cel) {
      const tk = arrasto.tokens.find((x) => x.x === cel.x && x.y === cel.y);
      if (tk) {
        arrasto.tokens = arrasto.tokens.filter((x) => x.id !== tk.id);
        arrasto.mudou = true;
        const gEl = svg.querySelector(`g[data-tok="${tk.id}"]`);
        if (gEl) gEl.remove();
      }
      const antes = arrasto.objetos.length;
      arrasto.objetos = arrasto.objetos.filter((o) => !(o.x === cel.x && o.y === cel.y));
      if (arrasto.objetos.length !== antes) {
        arrasto.mudou = true;
        const tEl = svg.querySelector(`text[data-obj="${cel.x}-${cel.y}"]`);
        if (tEl) tEl.remove();
      }
    }
    function desenhaRegua(o, d) {
      removeRegua();
      const gr = svgNS('g');
      gr.setAttribute('id', 'mp-regua');
      const x1 = o.x * CS + CS / 2, y1 = o.y * CS + CS / 2;
      const x2 = d.x * CS + CS / 2, y2 = d.y * CS + CS / 2;
      const ln = svgNS('line');
      ln.setAttribute('x1', x1); ln.setAttribute('y1', y1);
      ln.setAttribute('x2', x2); ln.setAttribute('y2', y2);
      ln.setAttribute('stroke', '#ffd54a'); ln.setAttribute('stroke-width', '2');
      ln.setAttribute('stroke-dasharray', '5 3');
      gr.appendChild(ln);
      const cir = svgNS('circle');
      cir.setAttribute('cx', x1); cir.setAttribute('cy', y1); cir.setAttribute('r', '3');
      cir.setAttribute('fill', '#ffd54a');
      gr.appendChild(cir);
      // Regra simples 5e: diagonal também vale 1,5 m ⇒ distância de Chebyshev.
      const celulas = Math.max(Math.abs(d.x - o.x), Math.abs(d.y - o.y));
      const metros = (celulas * 1.5).toFixed(1).replace('.', ',');
      const tx = svgNS('text');
      tx.setAttribute('x', x2 + 8); tx.setAttribute('y', y2 - 8);
      tx.setAttribute('font-size', '12'); tx.setAttribute('font-weight', 'bold');
      tx.setAttribute('fill', '#ffd54a'); tx.setAttribute('stroke', '#000');
      tx.setAttribute('stroke-width', '3'); tx.setAttribute('paint-order', 'stroke');
      tx.setAttribute('font-family', 'sans-serif');
      tx.textContent = `${celulas} cel · ${metros} m`;
      gr.appendChild(tx);
      svg.appendChild(gr);
    }
    function removeRegua() {
      const r = svg.querySelector('#mp-regua');
      if (r) r.remove();
    }

    holder.addEventListener('pointerdown', (e) => {
      const cel = celDoEvt(e);
      if (!cel) return;
      e.preventDefault();
      try { holder.setPointerCapture(e.pointerId); } catch (err) { /* pointer já capturado */ }
      const f = EDITOR.ferramenta;
      const cam = mapa.camadas;
      if (f === 'pintar') {
        arrasto = { tipo: 'pintar', terreno: (cam.terreno || new Array(w * h).fill('vazio')).slice(), mudou: false };
        pintaCel(cel);
      } else if (f === 'nevoa') {
        arrasto = { tipo: 'fog', fog: g.DND.state.fogDecode(cam.fog, w * h), val: EDITOR.fogModo === 'revelar' ? 0 : 1, mudou: false };
        fogCel(cel);
      } else if (f === 'objeto') {
        arrasto = { tipo: 'objeto', objetos: g.DND.state.deepClone(cam.objetos || []), mudou: false };
        objCel(cel);
      } else if (f === 'apagar') {
        arrasto = {
          tipo: 'apagar', mudou: false,
          objetos: g.DND.state.deepClone(cam.objetos || []),
          tokens: g.DND.state.deepClone(cam.tokens || []),
        };
        apagaCel(cel);
      } else if (f === 'token') {
        const tk = (cam.tokens || []).find((x) => x.x === cel.x && x.y === cel.y);
        if (tk) arrasto = { tipo: 'mover-token', id: tk.id, x: tk.x, y: tk.y, origem: { x: tk.x, y: tk.y } };
        else arrasto = { tipo: 'novo-token', cel };
      } else if (f === 'regua') {
        arrasto = { tipo: 'regua', origem: cel };
        desenhaRegua(cel, cel);
      }
    });

    holder.addEventListener('pointermove', (e) => {
      if (!arrasto) return;
      const cel = celDoEvt(e);
      if (!cel) return;
      if (arrasto.tipo === 'pintar') pintaCel(cel);
      else if (arrasto.tipo === 'fog') fogCel(cel);
      else if (arrasto.tipo === 'objeto') objCel(cel);
      else if (arrasto.tipo === 'apagar') apagaCel(cel);
      else if (arrasto.tipo === 'regua') desenhaRegua(arrasto.origem, cel);
      else if (arrasto.tipo === 'mover-token') {
        arrasto.x = cel.x; arrasto.y = cel.y;
        const gEl = svg.querySelector(`g[data-tok="${arrasto.id}"]`);
        if (gEl) gEl.setAttribute('transform', `translate(${cel.x * CS + CS / 2} ${cel.y * CS + CS / 2})`);
      }
    });

    function fimDoArrasto() {
      if (!arrasto) return;
      const a = arrasto;
      arrasto = null;
      if (a.tipo === 'pintar' && a.mudou) {
        App.commit('Pintar terreno', (cc) => {
          const m = cc.mapas.find((x) => x.id === mapaId);
          if (m) m.camadas.terreno = a.terreno;
        });
      } else if (a.tipo === 'fog' && a.mudou) {
        App.commit(a.val === 0 ? 'Revelar fog' : 'Ocultar fog', (cc) => {
          const m = cc.mapas.find((x) => x.id === mapaId);
          if (m) m.camadas.fog = g.DND.state.fogEncode(a.fog);
        });
      } else if (a.tipo === 'objeto' && a.mudou) {
        App.commit('Colocar objetos', (cc) => {
          const m = cc.mapas.find((x) => x.id === mapaId);
          if (m) m.camadas.objetos = a.objetos;
        });
      } else if (a.tipo === 'apagar' && a.mudou) {
        App.commit('Apagar elementos do mapa', (cc) => {
          const m = cc.mapas.find((x) => x.id === mapaId);
          if (m) { m.camadas.objetos = a.objetos; m.camadas.tokens = a.tokens; }
        });
      } else if (a.tipo === 'mover-token') {
        if (a.x !== a.origem.x || a.y !== a.origem.y) {
          App.commit('Mover token', (cc) => {
            const m = cc.mapas.find((x) => x.id === mapaId);
            const tk = m && m.camadas.tokens.find((x) => x.id === a.id);
            if (tk) { tk.x = a.x; tk.y = a.y; }
          });
        }
      } else if (a.tipo === 'novo-token') {
        modalToken(App, mapaId, a.cel);
      }
      // Régua: PERSISTE após soltar (some só ao trocar de ferramenta ou medir de novo).
    }
    holder.addEventListener('pointerup', fimDoArrasto);
    holder.addEventListener('pointercancel', fimDoArrasto);
    // Editar um token existente: duplo-clique (com a ferramenta Token) abre o modal de edição.
    holder.addEventListener('dblclick', (e) => {
      if (EDITOR.ferramenta !== 'token') return;
      const cel = celDoEvt(e); if (!cel) return;
      const tk = (mapa.camadas.tokens || []).find((x) => x.x === cel.x && x.y === cel.y);
      if (tk) { e.preventDefault(); modalToken(App, mapaId, { x: tk.x, y: tk.y }, tk); }
    });
  }

  // ---------- Visão do jogador ----------
  function renderJogador(el, App, params) {
    const { esc, estadoVazio } = g.DND.ui;
    const c = App.state.campanha;
    const visiveis = (c.mapas || []).filter((m) => m.reveladoParaJogador);
    if (params.abrir) {
      const m = visiveis.find((x) => x.id === params.abrir);
      if (!m) {
        el.innerHTML = estadoVazio(icon('compass'), 'Mapa indisponível', 'O mestre ainda não revelou este mapa para os jogadores.',
          '<button class="btn" id="mp-voltar-j">← Voltar aos mapas</button>');
        el.querySelector('#mp-voltar-j').onclick = () => App.navegar('mapas');
        return;
      }
      const politico = m.tipoMapa === 'politico';
      el.innerHTML = `
        <div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          <div class="linha"><button class="btn btn-sm" id="mp-voltar-j">← Mapas</button><h2 style="margin:0">${esc(m.nome)}</h2></div>
          <label class="linha" style="gap:4px;font-size:.85rem">Zoom
            <select id="mp-zoom-j">${[50, 75, 100, 150].map((z) => `<option value="${z}" ${EDITOR.zoom === z ? 'selected' : ''}>${z}%</option>`).join('')}</select>
          </label>
        </div>
        <div class="mapa-canvas-wrap"><div style="display:inline-block;line-height:0">${politico ? renderMapaPolitico(m, { largura: (m.politico && m.politico.largura) || 1000 }) : renderSvg(m, { celula: CS, papel: 'jogador' })}</div></div>
        <p class="ajuda-inline" style="margin-top:6px">${politico ? 'Mapa do mundo conhecido.' : 'Áreas escuras ainda não foram exploradas.'}</p>`;
      const svg = el.querySelector('svg');
      const wj = politico ? ((m.politico && m.politico.largura) || 1000) : m.grid.largura;
      const hj = politico ? ((m.politico && m.politico.altura) || 700) : m.grid.altura;
      const baseCs = politico ? 1 : CS;
      function zoomJ() {
        svg.setAttribute('width', Math.round(wj * baseCs * EDITOR.zoom / 100));
        svg.setAttribute('height', Math.round(hj * baseCs * EDITOR.zoom / 100));
      }
      zoomJ();
      el.querySelector('#mp-zoom-j').onchange = (e) => { EDITOR.zoom = parseInt(e.target.value, 10) || 100; zoomJ(); };
      el.querySelector('#mp-voltar-j').onclick = () => App.navegar('mapas');
      return;
    }
    if (!visiveis.length) {
      el.innerHTML = estadoVazio(icon('compass'), 'Nenhum mapa revelado', 'Quando o mestre revelar um mapa para o grupo, ele aparecerá aqui.');
      return;
    }
    el.innerHTML = `<h2 style="margin-bottom:12px">${icon('compass')} Mapas da campanha</h2><div class="grid-3">${visiveis.map((m) => cardMapa(m, false)).join('')}</div>`;
    el.querySelectorAll('[data-abrir]').forEach((b) => {
      b.onclick = () => App.navegar('mapas', { abrir: b.dataset.abrir });
    });
  }

  // ---------- Registro da tela ----------
  // ---------- Editor de mapa político (overland) ----------
  const EDITORP = { ferramenta: 'marcador', tipoRota: 'estrada', corTerr: '#8c2f2f', vertices: [], rotaDe: null, zoom: 75 };
  const FERR_POLITICO = [['marcador', icon('pin') + ' Marcador'], ['territorio', '▰ Território'], ['rota', '〰 Rota'], ['mover', '✋ Mover'], ['apagar', icon('trash') + ' Apagar']];

  function modalMarcador(App, mapaId, x, y) {
    const { esc, campo } = g.DND.ui;
    const c = App.state.campanha;
    const refsAssent = (c.assentamentos || []).map((a) => [a.id, a.nome || '(sem nome)']);
    const refsLocais = (c.locais || []).map((l) => [l.id, l.nome || '(sem nome)']);
    App.modal(`
      <div class="modal-titulo"><h2>${icon('pin')} Novo marcador</h2></div>
      ${campo('Tipo', `<select id="mc-tipo"><option value="assentamento">Assentamento</option><option value="local">Local</option><option value="livre">Livre</option></select>`)}
      <div id="mc-ref-wrap"></div>
      ${campo('Rótulo', '<input id="mc-rotulo" maxlength="30" placeholder="Nome no mapa">')}
      ${campo('Ícone (emoji, opcional)', '<input id="mc-icone" maxlength="2" placeholder="🏰">')}
      <div class="linha" style="justify-content:flex-end;margin-top:12px">
        <button class="btn" onclick="App.fecharModal()">Cancelar</button>
        <button class="btn btn-primary" id="mc-ok">Adicionar</button>
      </div>`, (m) => {
      const selTipo = m.querySelector('#mc-tipo');
      const wrap = m.querySelector('#mc-ref-wrap');
      const rot = m.querySelector('#mc-rotulo');
      function atualiza() {
        const t = selTipo.value;
        const ops = t === 'assentamento' ? refsAssent : t === 'local' ? refsLocais : null;
        if (ops === null) { wrap.innerHTML = ''; return; }
        if (!ops.length) { wrap.innerHTML = `<p class="ajuda-inline">Nenhum ${t} cadastrado — crie na Visão Geral, ou use "Livre".</p>`; return; }
        wrap.innerHTML = campo('Referência', `<select id="mc-ref">${ops.map(([id, n]) => `<option value="${esc(id)}">${esc(n)}</option>`).join('')}</select>`);
        const sr = wrap.querySelector('#mc-ref');
        const setRot = () => { const o = ops.find((x) => x[0] === sr.value); if (o && !rot.value.trim()) rot.value = o[1]; };
        sr.onchange = () => { rot.value = ''; setRot(); };
        setRot();
      }
      selTipo.onchange = atualiza; atualiza();
      m.querySelector('#mc-ok').onclick = () => {
        const tipo = selTipo.value;
        const sr = wrap.querySelector('#mc-ref');
        const marc = {
          id: g.DND.state.uid('marc'), x, y,
          refTipo: tipo, refId: sr ? sr.value : null,
          rotulo: rot.value.trim() || (sr ? (sr.options[sr.selectedIndex] || {}).text : '') || 'Marco',
          icone: m.querySelector('#mc-icone').value.trim() || null,
        };
        App.commit('Adicionar marcador', (cc) => {
          const mp = cc.mapas.find((x) => x.id === mapaId);
          if (mp) { mp.politico = mp.politico || {}; mp.politico.marcadores = mp.politico.marcadores || []; mp.politico.marcadores.push(marc); }
        });
        App.fecharModal();
      };
    });
  }

  function renderEditorPolitico(el, App, mapa) {
    const { esc } = g.DND.ui;
    const mapaId = mapa.id;
    const P = mapa.politico = mapa.politico || { largura: 1000, altura: 700, marcadores: [], territorios: [], rotas: [] };
    P.marcadores = P.marcadores || []; P.territorios = P.territorios || []; P.rotas = P.rotas || [];
    const W = P.largura || 1000, H = P.altura || 700;
    const faccoes = App.state.campanha.faccoes || [];

    el.innerHTML = `
      <div class="mapa-editor">
      <div class="linha mapa-topo" style="justify-content:space-between;flex-wrap:wrap;gap:8px">
        <div class="linha" style="gap:8px;flex-wrap:wrap">
          <button class="btn btn-sm" id="mp-voltar">← Mapas</button>
          <input id="mp-nome" value="${esc(mapa.nome)}" maxlength="60" style="font-weight:bold;min-width:150px" aria-label="Nome do mapa">
          <span class="badge">${icon('world')} Político</span>
        </div>
        <div class="linha" style="gap:10px;flex-wrap:wrap">
          <label class="linha" style="gap:6px;font-size:.85rem"><input type="checkbox" id="mp-revelado" ${mapa.reveladoParaJogador ? 'checked' : ''}> Revelado para o jogador</label>
          <label class="linha" style="gap:4px;font-size:.85rem">Zoom
            <select id="mp-zoom">${[50, 75, 100, 150].map((z) => `<option value="${z}" ${EDITORP.zoom === z ? 'selected' : ''}>${z}%</option>`).join('')}</select></label>
        </div>
      </div>
      <div class="mapa-wrap">
        <div class="mapa-toolbar">
          <div class="grupo"><h4>Ferramenta</h4><div class="coluna" style="gap:4px">
            ${FERR_POLITICO.map(([id, rot]) => `<button class="btn btn-sm ${EDITORP.ferramenta === id ? 'btn-primary' : ''}" data-ferp="${id}" aria-pressed="${EDITORP.ferramenta === id}">${rot}</button>`).join('')}
          </div></div>
          <div class="grupo" id="mp-ctx"></div>
          <div class="grupo"><h4>Legenda</h4><div id="mp-legenda"></div></div>
          <div class="grupo"><h4>Ações</h4><div class="coluna" style="gap:4px">
            <button class="btn btn-sm" id="mp-exp">${icon('save')} Exportar SVG</button>
            <button class="btn btn-sm btn-danger" id="mp-del">${icon('trash')} Apagar mapa</button>
          </div></div>
        </div>
        <div class="mapa-canvas-wrap" data-scroll-keep="mapa-canvas">
          <div id="mp-holder" style="touch-action:none;line-height:0;position:relative">${renderMapaPolitico(mapa, { largura: W })}</div>
        </div>
      </div>
      <p class="ajuda-inline" style="margin:0" id="mp-dica"></p>
      </div>`;

    const holder = el.querySelector('#mp-holder');
    const svg = holder.querySelector('svg');
    function aplicaZoom() {
      svg.setAttribute('width', Math.round(W * EDITORP.zoom / 100));
      svg.setAttribute('height', Math.round(H * EDITORP.zoom / 100));
    }
    aplicaZoom();

    // painel contextual + dica conforme ferramenta
    const ctx = el.querySelector('#mp-ctx');
    const dica = el.querySelector('#mp-dica');
    if (EDITORP.ferramenta === 'territorio') {
      ctx.innerHTML = `<h4>Território</h4>
        <label class="linha" style="gap:6px;font-size:.82rem">Facção
          <select id="mp-terr-fac">${faccoes.length ? faccoes.map((f) => `<option value="${esc(f.id)}">${esc(f.nome)}</option>`).join('') : '<option value="">(sem facção)</option>'}</select></label>
        <label class="linha" style="gap:6px;font-size:.82rem;margin-top:4px">Cor <input type="color" id="mp-terr-cor" value="${EDITORP.corTerr}"></label>
        <div class="linha" style="gap:4px;margin-top:6px">
          <button class="btn btn-sm btn-primary" id="mp-terr-fechar" ${EDITORP.vertices.length < 3 ? 'disabled' : ''}>✓ Fechar (${EDITORP.vertices.length})</button>
          <button class="btn btn-sm" id="mp-terr-limpar">✗ Limpar</button></div>`;
      dica.textContent = 'Clique no mapa para adicionar vértices; com 3+ vértices, clique em "Fechar" para criar o território.';
    } else if (EDITORP.ferramenta === 'rota') {
      ctx.innerHTML = `<h4>Rota</h4>
        <label class="linha" style="gap:6px;font-size:.82rem">Tipo
          <select id="mp-rota-tipo"><option value="estrada"${EDITORP.tipoRota === 'estrada' ? ' selected' : ''}>Estrada</option><option value="mar"${EDITORP.tipoRota === 'mar' ? ' selected' : ''}>Marítima</option><option value="trilha"${EDITORP.tipoRota === 'trilha' ? ' selected' : ''}>Trilha</option></select></label>
        ${EDITORP.rotaDe ? '<p class="ajuda-inline">Origem escolhida — clique no marcador de destino.</p>' : ''}`;
      dica.textContent = 'Clique num marcador de origem e depois no de destino para ligar os dois.';
    } else if (EDITORP.ferramenta === 'marcador') {
      ctx.innerHTML = `<h4>Marcador</h4><p class="ajuda-inline">Clique no mapa para posicionar um assentamento, local ou marco livre.</p>`;
      dica.textContent = 'Clique num ponto vazio do mapa para adicionar um marcador.';
    } else if (EDITORP.ferramenta === 'mover') {
      ctx.innerHTML = `<h4>Mover</h4><p class="ajuda-inline">Arraste os marcadores para reposicioná-los.</p>`;
      dica.textContent = 'Arraste um marcador para movê-lo.';
    } else {
      ctx.innerHTML = `<h4>Apagar</h4><p class="ajuda-inline">Clique num marcador, rota ou território para removê-lo.</p>`;
      dica.textContent = 'Clique num elemento para apagá-lo.';
    }

    // Legenda: tipos de rota + facções com território (cor)
    const legEl = el.querySelector('#mp-legenda');
    if (legEl) {
      const usadas = {};
      (P.territorios || []).forEach((t) => { if (t.faccaoId) usadas[t.faccaoId] = t.cor; });
      const nomeFac = (id) => { const f = faccoes.find((x) => x.id === id); return f ? f.nome : '(facção)'; };
      const swatch = (cor) => `<span style="display:inline-block;width:12px;height:12px;background:${escXml(cor)};border:1px solid var(--border);vertical-align:-1px"></span>`;
      const linhaRota = (cor, dash) => `<span style="display:inline-block;width:22px;border-top:3px ${dash ? 'dashed' : 'solid'} ${escXml(cor)};vertical-align:middle"></span>`;
      const facsHtml = Object.keys(usadas).length
        ? '<div style="margin-top:6px"><b>Facções</b>' + Object.keys(usadas).map((id) => `<div class="linha" style="gap:6px;margin-top:2px">${swatch(usadas[id])} ${esc(nomeFac(id))}</div>`).join('') + '</div>'
        : '<p class="ajuda-inline" style="margin:4px 0 0">Territórios com facção aparecem aqui.</p>';
      legEl.innerHTML = `<div style="font-size:.78rem">
        <b>Rotas</b>
        <div class="linha" style="gap:6px;margin-top:2px">${linhaRota(ESTILO_ROTA.estrada.cor, false)} estrada</div>
        <div class="linha" style="gap:6px">${linhaRota(ESTILO_ROTA.mar.cor, true)} marítima</div>
        <div class="linha" style="gap:6px">${linhaRota(ESTILO_ROTA.trilha.cor, true)} trilha</div>
        ${facsHtml}</div>`;
    }

    // overlay de vértices em construção (território)
    if (EDITORP.ferramenta === 'territorio' && EDITORP.vertices.length) {
      const ns = 'http://www.w3.org/2000/svg';
      const gEl = document.createElementNS(ns, 'g');
      const pts = EDITORP.vertices.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      const poly = document.createElementNS(ns, 'polyline');
      poly.setAttribute('points', pts); poly.setAttribute('fill', 'none');
      poly.setAttribute('stroke', EDITORP.corTerr); poly.setAttribute('stroke-width', '2'); poly.setAttribute('stroke-dasharray', '6 4');
      gEl.appendChild(poly);
      for (const v of EDITORP.vertices) {
        const cir = document.createElementNS(ns, 'circle');
        cir.setAttribute('cx', v[0]); cir.setAttribute('cy', v[1]); cir.setAttribute('r', '5');
        cir.setAttribute('fill', EDITORP.corTerr); gEl.appendChild(cir);
      }
      svg.appendChild(gEl);
    }

    // topo
    el.querySelector('#mp-voltar').onclick = () => { EDITORP.vertices = []; EDITORP.rotaDe = null; App.navegar('mapas'); };
    el.querySelector('#mp-nome').onchange = (e) => {
      const nome = e.target.value.trim() || 'Mapa';
      App.commit('Renomear mapa', (cc) => { const m = cc.mapas.find((x) => x.id === mapaId); if (m) m.nome = nome; });
    };
    el.querySelector('#mp-revelado').onchange = (e) => {
      App.commit(e.target.checked ? 'Revelar mapa ao jogador' : 'Ocultar mapa do jogador', (cc) => {
        const m = cc.mapas.find((x) => x.id === mapaId); if (m) m.reveladoParaJogador = e.target.checked;
      });
    };
    el.querySelector('#mp-zoom').onchange = (e) => { EDITORP.zoom = parseInt(e.target.value, 10) || 100; aplicaZoom(); };

    // ferramentas
    el.querySelectorAll('[data-ferp]').forEach((b) => {
      b.onclick = () => {
        if (b.dataset.ferp === EDITORP.ferramenta) return;
        EDITORP.ferramenta = b.dataset.ferp; EDITORP.vertices = []; EDITORP.rotaDe = null;
        renderEditorPolitico(el, App, mapa);
      };
    });

    // contexto
    const facSel = el.querySelector('#mp-terr-fac');
    const corSel = el.querySelector('#mp-terr-cor');
    if (facSel) facSel.onchange = () => {
      // Escolher a facção colore o território automaticamente (cor determinística por facção).
      if (!facSel.value) return;
      EDITORP.corTerr = corFaccao(facSel.value);
      if (corSel) corSel.value = EDITORP.corTerr;
    };
    if (corSel) corSel.oninput = () => { EDITORP.corTerr = corSel.value; };
    const rotaTipo = el.querySelector('#mp-rota-tipo'); if (rotaTipo) rotaTipo.onchange = () => { EDITORP.tipoRota = rotaTipo.value; };
    const limpar = el.querySelector('#mp-terr-limpar'); if (limpar) limpar.onclick = () => { EDITORP.vertices = []; renderEditorPolitico(el, App, mapa); };
    const fechar = el.querySelector('#mp-terr-fechar');
    if (fechar) fechar.onclick = () => {
      if (EDITORP.vertices.length < 3) return;
      const faccaoId = (el.querySelector('#mp-terr-fac') || {}).value || null;
      const cor = EDITORP.corTerr;
      const pontos = EDITORP.vertices.slice();
      EDITORP.vertices = [];
      App.commit('Criar território', (cc) => {
        const m = cc.mapas.find((x) => x.id === mapaId);
        if (m) { m.politico.territorios = m.politico.territorios || []; m.politico.territorios.push({ id: g.DND.state.uid('terr'), faccaoId, cor, pontos }); }
      });
      App.toast('Território criado.', 'ok');
    };

    // ações
    el.querySelector('#mp-exp').onclick = () => baixarSvg(slug(mapa.nome) + '.svg', renderMapaPolitico(mapa, { largura: W, atribuicao: true }));
    el.querySelector('#mp-del').onclick = () => App.confirmar('Apagar mapa', `Apagar "${mapa.nome}"?`, () => {
      App.commit('Apagar mapa', (cc) => { cc.mapas = cc.mapas.filter((x) => x.id !== mapaId); });
      App.navegar('mapas');
    }, 'Sim, apagar');

    // conversão de coordenadas cliente → viewBox
    function coord(ev) {
      const r = svg.getBoundingClientRect();
      return { x: Math.max(0, Math.min(W, (ev.clientX - r.left) / r.width * W)), y: Math.max(0, Math.min(H, (ev.clientY - r.top) / r.height * H)) };
    }
    function marcNoEvento(ev) { const g2 = ev.target.closest && ev.target.closest('[data-marc]'); return g2 ? g2.getAttribute('data-marc') : null; }

    // ----- interação por ferramenta -----
    let arrasto = null; // {id, moveu}
    holder.addEventListener('pointerdown', (ev) => {
      if (EDITORP.ferramenta !== 'mover') return;
      const id = marcNoEvento(ev);
      if (!id) return;
      arrasto = { id, moveu: false };
      holder.setPointerCapture(ev.pointerId);
    });
    holder.addEventListener('pointermove', (ev) => {
      if (!arrasto) return;
      arrasto.moveu = true;
      const p = coord(ev);
      const gEl = svg.querySelector(`[data-marc="${arrasto.id}"]`);
      if (gEl) gEl.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    });
    holder.addEventListener('pointerup', (ev) => {
      if (!arrasto) return;
      const done = arrasto; arrasto = null;
      if (!done.moveu) return;
      const p = coord(ev);
      App.commit('Mover marcador', (cc) => {
        const m = cc.mapas.find((x) => x.id === mapaId);
        const mk = m && m.politico.marcadores.find((x) => x.id === done.id);
        if (mk) { mk.x = p.x; mk.y = p.y; }
      });
    });

    holder.addEventListener('click', (ev) => {
      const fer = EDITORP.ferramenta;
      if (fer === 'mover') return;
      const marcId = marcNoEvento(ev);
      if (fer === 'marcador') {
        if (marcId) return; // não cria em cima de outro
        const p = coord(ev);
        modalMarcador(App, mapaId, p.x, p.y);
      } else if (fer === 'territorio') {
        const p = coord(ev);
        EDITORP.vertices.push([p.x, p.y]);
        renderEditorPolitico(el, App, mapa);
      } else if (fer === 'rota') {
        if (!marcId) return;
        if (!EDITORP.rotaDe) { EDITORP.rotaDe = marcId; renderEditorPolitico(el, App, mapa); return; }
        if (EDITORP.rotaDe === marcId) { EDITORP.rotaDe = null; renderEditorPolitico(el, App, mapa); return; }
        const de = EDITORP.rotaDe, para = marcId, tipo = EDITORP.tipoRota;
        EDITORP.rotaDe = null;
        App.commit('Criar rota', (cc) => {
          const m = cc.mapas.find((x) => x.id === mapaId);
          if (m) { m.politico.rotas = m.politico.rotas || []; m.politico.rotas.push({ id: g.DND.state.uid('rota'), de, para, tipo }); }
        });
      } else if (fer === 'apagar') {
        const terr = ev.target.closest && ev.target.closest('[data-terr]');
        const rota = ev.target.closest && ev.target.closest('[data-rota]');
        if (marcId) {
          App.commit('Apagar marcador', (cc) => {
            const m = cc.mapas.find((x) => x.id === mapaId);
            if (m) { m.politico.marcadores = m.politico.marcadores.filter((x) => x.id !== marcId);
              m.politico.rotas = m.politico.rotas.filter((r) => r.de !== marcId && r.para !== marcId); }
          });
        } else if (rota) {
          const rid = rota.getAttribute('data-rota');
          App.commit('Apagar rota', (cc) => { const m = cc.mapas.find((x) => x.id === mapaId); if (m) m.politico.rotas = m.politico.rotas.filter((x) => x.id !== rid); });
        } else if (terr) {
          const tid = terr.getAttribute('data-terr');
          App.commit('Apagar território', (cc) => { const m = cc.mapas.find((x) => x.id === mapaId); if (m) m.politico.territorios = m.politico.territorios.filter((x) => x.id !== tid); });
        }
      }
    });
  }

  g.DND.telas.mapas = {
    titulo: 'Mapas',
    render(el, App) {
      const { estadoErro } = g.DND.ui;
      const params = App.state.params || {};
      const c = App.state.campanha;
      if (!c) { el.innerHTML = estadoErro('Nenhuma campanha carregada.'); return; }
      if (App.state.papel === 'jogador') { renderJogador(el, App, params); return; }
      if (params.abrir) {
        const m = (c.mapas || []).find((x) => x.id === params.abrir);
        if (!m) {
          el.innerHTML = estadoErro('Mapa não encontrado — pode ter sido apagado.',
            '<button class="btn btn-sm" id="mp-voltar-err">← Voltar à lista</button>');
          el.querySelector('#mp-voltar-err').onclick = () => App.navegar('mapas');
          return;
        }
        if (m.tipoMapa === 'politico') renderEditorPolitico(el, App, m);
        else renderEditor(el, App, m);
        return;
      }
      renderLista(el, App);
      if (params.criar) {
        App.state.params = {};
        modalNovoMapa(App);
      }
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
