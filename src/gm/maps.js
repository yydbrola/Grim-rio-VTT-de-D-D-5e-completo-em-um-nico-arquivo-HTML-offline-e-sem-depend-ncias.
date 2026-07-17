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

    if ((!mini || jogador) && !opts.semFog) { // semFog: visualizador do mestre (visão total, névoa desligada)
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

  // Estado do editor compartilhado (persiste entre re-renders; usado por alternarFog).
  const EDITOR = { ferramenta: 'pintar', anterior: 'pintar', tile: 'chao', objeto: 'arvore', fogModo: 'revelar', zoom: 100 };

  // Atalho F do shell: alterna a ferramenta Névoa ↔ ferramenta anterior. No-op fora do editor de mapa.
  function alternarFog(App) {
    if (typeof document === 'undefined') return;
    if (!App || !App.state) return;
    // A barra [data-fer] só existe no editor tático — sinal confiável de "editor aberto".
    // (A navegação redireciona 'mapas' → mundoHub{sub:mapas}, então state.tela nunca é 'mapas'.)
    if (!document.querySelector('[data-fer]')) return;
    if (EDITOR.ferramenta === 'nevoa') EDITOR.ferramenta = EDITOR.anterior || 'pintar';
    else { EDITOR.anterior = EDITOR.ferramenta; EDITOR.ferramenta = 'nevoa'; }
    App.toast('Ferramenta: ' + (EDITOR.ferramenta === 'nevoa' ? 'Névoa' : 'anterior restaurada'));
    if (EDITOR._refletir) EDITOR._refletir(); // cirúrgico: sem rebuild nem scroll-to-top
  }

  g.DND.mapas = { gerar, TILES, BIOMAS, OBJETOS, renderSvg, alternarFog };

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
      <div id="nm-tatico-campos">
        ${campo('Bioma', `<select id="nm-bioma">${biomas.map((b) => `<option value="${b}">${esc(BIOMAS[b].nome)}</option>`).join('')}</select>`, null, 'Cada bioma usa um algoritmo próprio: BSP, autômato celular, ruído…')}
        <div class="linha">
          ${campo('Largura', '<input type="number" id="nm-w" value="30" min="10" max="60" style="width:80px">')}
          ${campo('Altura', '<input type="number" id="nm-h" value="30" min="10" max="60" style="width:80px">')}
          ${campo('Seed', `<div class="linha" style="gap:var(--sp-1)"><input type="number" id="nm-seed" value="${seedIni}" style="width:110px"><button class="btn btn-sm" id="nm-sorteia" title="Sortear seed">${icon('d20',{label:'Sortear seed'})}</button></div>`, 'Mesma seed = mesmo mapa, sempre.')}
        </div>
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)">
        <button class="btn" onclick="App.fecharModal()">Cancelar</button>
        <button class="btn btn-primary" id="nm-ok">Criar mapa</button>
      </div>`, (m) => {
      m.querySelector('#nm-sorteia').onclick = () => {
        m.querySelector('#nm-seed').value = g.DND.prng.liveRng().int(1, 999999);
      };
      m.querySelector('#nm-ok').onclick = () => {
        const nome = m.querySelector('#nm-nome').value.trim() || 'Novo mapa';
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
      <div class="linha" style="justify-content:space-between;align-items:center;margin-top:var(--sp-3)">
        ${ed ? `<button class="btn btn-danger btn-sm" id="tk-del">${icon('trash')} Remover</button>` : '<span></span>'}
        <span class="linha" style="gap:var(--sp-2)">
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
    // Mapa político foi descontinuado: mapas salvos viram card inerte (só apagar), sem abrir editor.
    if (m.tipoMapa === 'politico') {
      return `
      <div class="card">
        <div style="max-width:170px;margin:0 auto;padding:24px 8px;text-align:center;border:1px dashed var(--border);color:var(--ink-faint);font-size:.82rem">${icon('world')}<br>Mapa político<br>(recurso descontinuado)</div>
        <h3 style="margin-top:var(--sp-2)">${esc(m.nome)}</h3>
        ${mestre ? `<div class="linha" style="gap:var(--sp-2);flex-wrap:wrap;margin-top:var(--sp-2)"><button class="btn btn-sm btn-danger" data-del="${esc(m.id)}" aria-label="Apagar ${esc(m.nome)}">${icon('trash')} Apagar</button></div>` : ''}
      </div>`;
    }
    const wm = m.grid.largura, hm = m.grid.altura;
    const cs = Math.max(2, Math.floor(160 / Math.max(wm, hm)));
    const prev = renderSvg(m, { celula: cs, mini: true, papel: mestre ? 'mestre' : 'jogador' });
    return `
      <div class="card opcao-cartao">
        <div style="max-width:170px;margin:0 auto;border:1px solid var(--border);overflow:hidden;line-height:0">${prev}</div>
        <h3 style="margin-top:var(--sp-2)">${esc(m.nome)}</h3>
        <div class="linha" style="gap:var(--sp-1);flex-wrap:wrap;margin:4px 0">
          <span class="badge">${esc((BIOMAS[m.bioma] || {}).nome || m.bioma)}</span><span class="badge">${wm}×${hm}</span>
          ${m.reveladoParaJogador ? '<span class="badge badge-acento">revelado</span>' : '<span class="badge">oculto</span>'}
        </div>
        <div class="linha" style="gap:var(--sp-1);flex-wrap:wrap">
          ${mestre ? `<button class="btn btn-sm btn-primary" data-ver="${esc(m.id)}" style="flex:1">${icon('eye')} Visualizar</button>
          <button class="btn btn-sm" data-abrir="${esc(m.id)}">${icon('pencil', { label: 'Abrir editor' })} Editor</button>
          <button class="btn btn-sm btn-ghost" data-del="${esc(m.id)}" aria-label="Apagar ${esc(m.nome)}">${icon('trash')}</button>`
          : `<button class="btn btn-sm btn-primary" data-abrir="${esc(m.id)}" style="flex:1">${icon('eye')} Ver mapa</button>`}
        </div>
        ${mestre ? `<label class="linha" style="gap:var(--sp-2);font-size:.82rem;margin-top:var(--sp-2)"><input type="checkbox" data-rev="${esc(m.id)}" ${m.reveladoParaJogador ? 'checked' : ''}> Revelado para o jogador</label>` : ''}
      </div>`;
  }

  let verMapaId = null; // view-state: mapa aberto no VISUALIZADOR read-only (oculto até 👁 Visualizar)

  function renderLista(el, App) {
    const { esc, estadoVazio } = g.DND.ui;
    const c = App.state.campanha;
    const mapas = c.mapas || [];
    // Visualizador read-only sob demanda: mapa INTEIRO, sem névoa (visão total do mestre), sem edição.
    const alvoVer = verMapaId ? mapas.find((x) => x.id === verMapaId && x.tipoMapa !== 'politico') : null;
    let visualizador = '';
    if (alvoVer) {
      const gw = alvoVer.grid.largura, gh = alvoVer.grid.altura;
      const csV = Math.max(6, Math.min(26, Math.floor(1100 / Math.max(gw, gh))));
      visualizador = `
        <div class="cab-secao" style="margin-top:var(--sp-5)">Visualizador — ${esc(alvoVer.nome)} <span class="badge">read-only · sem névoa</span></div>
        <div class="mapa-toolbar mapa-toolbar--strip" style="margin-bottom:var(--sp-2)">
          <div class="grupo"><span class="paleta-rotulo">visão total do mestre · sem edição — névoa e revelação vivem no editor e na Sessão</span></div>
          <div class="grupo" style="margin-left:auto">
            <button class="btn btn-sm" id="mp-ver-editor">${icon('pencil', { label: 'Abrir no editor' })} Abrir no editor</button>
            <button class="btn btn-sm btn-ghost" id="mp-ver-fechar">${icon('close')} Fechar</button>
          </div>
        </div>
        <div class="mapa-canvas-wrap" data-scroll-keep="mapa-visualizador" style="max-height:70vh;overflow:auto;display:flex">
          <div style="margin:auto;line-height:0">${renderSvg(alvoVer, { celula: csV, papel: 'mestre', semFog: true })}</div>
        </div>`;
    }
    el.innerHTML = `
      <div class="tela-hero"><h2>${icon('compass')} Mapas <span class="badge">${mapas.length}</span></h2>
        <span class="tela-hero-acoes"><button class="btn btn-primary" id="mp-novo">${icon('plus')} Novo mapa</button></span></div>
      ${mapas.length
        ? `<div class="grid-3">${mapas.map((m) => cardMapa(m, true)).join('')}</div>`
        : estadoVazio(icon('compass'), 'Nenhum mapa ainda', 'Gere um mapa procedural em segundos: escolha um bioma, um tamanho e uma seed.', `<button class="btn btn-primary" id="mp-novo-vazio">${icon('plus')} Criar o primeiro mapa</button>`)}
      ${visualizador}`;
    const novo = () => modalNovoMapa(App);
    el.querySelector('#mp-novo').onclick = novo;
    const nv = el.querySelector('#mp-novo-vazio');
    if (nv) nv.onclick = novo;
    el.querySelectorAll('[data-ver]').forEach((b) => {
      b.onclick = () => { verMapaId = b.dataset.ver; App.renderConteudo(); const cab = document.querySelector('[data-scroll-keep="mapa-visualizador"]'); if (cab) cab.scrollIntoView({ block: 'nearest' }); };
    });
    const verEd = el.querySelector('#mp-ver-editor');
    if (verEd) verEd.onclick = () => App.navegar('mapas', { abrir: verMapaId });
    const verX = el.querySelector('#mp-ver-fechar');
    if (verX) verX.onclick = () => { verMapaId = null; App.renderConteudo(); };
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
      <div class="linha mapa-topo" style="justify-content:space-between;flex-wrap:wrap;gap:var(--sp-2)">
        <div class="linha" style="gap:var(--sp-2);flex-wrap:wrap">
          <button class="btn btn-sm" id="mp-voltar">← Mapas</button>
          <input id="mp-nome" value="${esc(mapa.nome)}" maxlength="60" style="font-weight:bold;min-width:150px" aria-label="Nome do mapa">
          <span class="badge">${esc(bio.nome)} · ${w}×${h} · seed ${esc(String(mapa.seed))}</span>
        </div>
        <div class="linha" style="gap:var(--sp-3);flex-wrap:wrap">
          <label class="linha" style="gap:var(--sp-2);font-size:.85rem"><input type="checkbox" id="mp-revelado" ${mapa.reveladoParaJogador ? 'checked' : ''}> Revelado para o jogador</label>
          <span class="linha" style="gap:var(--sp-1);font-size:.85rem" role="group" aria-label="Zoom">Zoom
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
        <div class="linha" style="justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-3)">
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
    const visiveis = (c.mapas || []).filter((m) => m.reveladoParaJogador && m.tipoMapa !== 'politico');
    if (params.abrir) {
      const m = visiveis.find((x) => x.id === params.abrir);
      if (!m) {
        el.innerHTML = estadoVazio(icon('compass'), 'Mapa indisponível', 'O mestre ainda não revelou este mapa para os jogadores.',
          '<button class="btn" id="mp-voltar-j">← Voltar aos mapas</button>');
        el.querySelector('#mp-voltar-j').onclick = () => App.navegar('mapas');
        return;
      }
      el.innerHTML = `
        <div class="linha" style="justify-content:space-between;flex-wrap:wrap;gap:var(--sp-2);margin-bottom:var(--sp-3)">
          <div class="linha"><button class="btn btn-sm" id="mp-voltar-j">← Mapas</button><h2 style="margin:0">${esc(m.nome)}</h2></div>
          <label class="linha" style="gap:var(--sp-1);font-size:.85rem">Zoom
            <select id="mp-zoom-j">${[50, 75, 100, 150].map((z) => `<option value="${z}" ${EDITOR.zoom === z ? 'selected' : ''}>${z}%</option>`).join('')}</select>
          </label>
        </div>
        <div class="mapa-canvas-wrap"><div style="display:inline-block;line-height:0">${renderSvg(m, { celula: CS, papel: 'jogador' })}</div></div>
        <p class="ajuda-inline" style="margin-top:var(--sp-2)">Áreas escuras ainda não foram exploradas.</p>`;
      const svg = el.querySelector('svg');
      function zoomJ() {
        svg.setAttribute('width', Math.round(m.grid.largura * CS * EDITOR.zoom / 100));
        svg.setAttribute('height', Math.round(m.grid.altura * CS * EDITOR.zoom / 100));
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
    el.innerHTML = `<h2 style="margin-bottom:var(--sp-3)">${icon('compass')} Mapas da campanha</h2><div class="grid-3">${visiveis.map((m) => cardMapa(m, false)).join('')}</div>`;
    el.querySelectorAll('[data-abrir]').forEach((b) => {
      b.onclick = () => App.navegar('mapas', { abrir: b.dataset.abrir });
    });
  }

  // ---------- Registro da tela ----------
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
        if (m.tipoMapa === 'politico') { // recurso descontinuado — não há mais editor; volta à lista
          App.state.params = {}; renderLista(el, App);
          App.toast('Mapa político é um recurso descontinuado. Você pode apenas apagá-lo.', 'aviso');
          return;
        }
        renderEditor(el, App, m);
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
