/* Compêndio (§13): bestiário SRD + homebrew e magias.
   Busca fuzzy (Fuse quando disponível), facetas combináveis, ficha completa com
   rolagens 1-clique, lore, favoritos, comparador, editor homebrew e impressão. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // ================= lógica pura (funciona em Node, sem document) =================
  var FAIXAS_CR = ['0-1', '2-4', '5-10', '11+'];

  function crParaNumero(cr) {
    var s = String(cr == null ? '' : cr).trim();
    if (s.indexOf('/') >= 0) {
      var p = s.split('/');
      var a = parseFloat(p[0]);
      var b = parseFloat(p[1]);
      return b ? a / b : 0;
    }
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }

  function faixaCR(cr) {
    var n = crParaNumero(cr);
    if (n <= 1) return '0-1';
    if (n <= 4) return '2-4';
    if (n <= 10) return '5-10';
    return '11+';
  }

  // Extrai a primeira expressão de dano rolável ("2d6+3") de um texto.
  function extrairDano(texto) {
    var m = String(texto == null ? '' : texto).match(/\d+d\d+(\s*\+\s*\d+)?/);
    return m ? m[0].replace(/\s+/g, '') : null;
  }

  // "Nome|bônus|dano|tipo de dano|resumo" (uma por linha). Sem bônus numérico ⇒ especial.
  function parseLinhasAcoes(txt) {
    return String(txt == null ? '' : txt).split('\n')
      .map(function (l) { return l.trim(); })
      .filter(Boolean)
      .map(function (l) {
        var p = l.split('|').map(function (s) { return s.trim(); });
        var nome = p[0] || 'Ação';
        var bonus = parseInt(p[1], 10);
        if (!isNaN(bonus)) {
          return { nome: nome, tipo: 'ataque', bonus: bonus, alcance: '', acerto: '', dano: p[2] || '', tipoDano: p[3] || '', resumo: p[4] || '' };
        }
        return { nome: nome, tipo: 'especial', resumo: p.slice(1).filter(Boolean).join(' — ') };
      });
  }

  // "Nome|resumo" (uma por linha).
  function parseLinhasHabilidades(txt) {
    return String(txt == null ? '' : txt).split('\n')
      .map(function (l) { return l.trim(); })
      .filter(Boolean)
      .map(function (l) {
        var i = l.indexOf('|');
        if (i < 0) return { nome: l, resumo: '' };
        return { nome: l.slice(0, i).trim() || 'Habilidade', resumo: l.slice(i + 1).trim() };
      });
  }

  function parseCsv(txt) {
    return String(txt == null ? '' : txt).split(/[,;]/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);
  }

  // "des 4, sab +2" / "Percepção 5; Furtividade 4" → objeto { chave: número }.
  function parsePares(txt) {
    var o = {};
    String(txt == null ? '' : txt).split(/[,;\n]/).forEach(function (par) {
      var m = par.trim().match(/^(.+?)\s*[:=]?\s*([+-]?\d+)$/);
      if (m) o[m[1].trim()] = parseInt(m[2], 10);
    });
    return o;
  }

  g.DND.compendio = {
    FAIXAS_CR: FAIXAS_CR,
    crParaNumero: crParaNumero,
    faixaCR: faixaCR,
    extrairDano: extrairDano,
    parseLinhasAcoes: parseLinhasAcoes,
    parseLinhasHabilidades: parseLinhasHabilidades,
    parseCsv: parseCsv,
    parsePares: parsePares,
  };

  if (typeof document === 'undefined') return; // telas só abaixo desta linha
  g.DND.telas = g.DND.telas || {};

  var TAMANHOS_ORDEM = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
  var ROTULO_FAIXA = { '0-1': 'ND 0–1', '2-4': 'ND 2–4', '5-10': 'ND 5–10', '11+': 'ND 11+' };

  // Estado local da tela (persiste entre renders; NÃO é estado de campanha).
  var S = {
    m: { q: '', cr: [], tipo: [], tam: [], amb: [], fav: false, ord: 'cr', max: 60, comparar: false, sel: [] },
    g: { q: '', circ: [], escola: [], classe: [], max: 60 },
    e: { q: '', grande: [], sub: [], max: 60 },
    autoAberto: null,
  };

  // ---------------------------------------------------------------- dados
  function listaMonstros(App) {
    // Bestiário estendido descomprime após o paint; se o Compêndio abrir antes, força a carga.
    if (g.DND_DATA && g.DND_DATA.monstrosProntos && !g.DND_DATA.monstrosProntos() && g.DND_DATA.carregarMonstrosAgora) {
      g.DND_DATA.carregarMonstrosAgora();
    }
    var base = (g.DND_DATA && g.DND_DATA.monstros) || [];
    var c = App.state.campanha;
    var hb = (c && c.bestiarioHomebrew) || [];
    return base.concat(hb);
  }
  function ehHomebrew(App, id) {
    var c = App.state.campanha;
    return !!(c && (c.bestiarioHomebrew || []).some(function (x) { return x.id === id; }));
  }
  function obterMonstro(App, id) {
    return listaMonstros(App).find(function (x) { return x.id === id; }) || null;
  }
  function favoritos(App) {
    var c = App.state.campanha;
    return (c && c.favoritosBestiario) || [];
  }

  // Índice Fuse memoizado: construir o índice tokeniza a lista inteira (300+ monstros)
  // e era refeito A CADA tecla. Cache de 1 slot chaveado por assinatura estável (sig):
  // enquanto a lista lógica não muda, reusa o índice; só .search(q) roda por tecla.
  var _fuseCache = { sig: null, fuse: null };
  function fuseMemo(lista, chaves, sig) {
    if (typeof g.Fuse !== 'function') return null;
    if (sig != null && sig === _fuseCache.sig && _fuseCache.fuse) return _fuseCache.fuse;
    var fuse = new g.Fuse(lista, { keys: chaves, threshold: 0.35, ignoreLocation: true });
    if (sig != null) { _fuseCache.sig = sig; _fuseCache.fuse = fuse; }
    return fuse;
  }

  // Busca fuzzy: Fuse v6 UMD (global) quando disponível, senão includes.
  // `sig` (opcional) liga o cache do índice; sem ele, reconstrói (compat).
  function buscar(lista, q, chaves, sig) {
    q = String(q == null ? '' : q).trim();
    if (!q) return lista;
    var fuse = fuseMemo(lista, chaves, sig);
    if (fuse) return fuse.search(q).map(function (r) { return r.item; });
    var ql = q.toLowerCase();
    return lista.filter(function (item) {
      return chaves.some(function (k) {
        var v = item[k];
        if (Array.isArray(v)) return v.join(' ').toLowerCase().includes(ql);
        return String(v == null ? '' : v).toLowerCase().includes(ql);
      });
    });
  }

  function unicos(arr) {
    var vistos = {};
    var out = [];
    arr.forEach(function (v) {
      if (v == null || v === '') return;
      if (!vistos[v]) { vistos[v] = true; out.push(v); }
    });
    return out;
  }

  function filtrarMonstros(App) {
    var F = S.m;
    var listaM = listaMonstros(App);
    // sig = base (imutável, só o tamanho) + fingerprint do homebrew (pequeno; cobre
    // adicionar/remover E renomear in-place) → o índice se reconstrói só quando muda.
    var hb = (App.state.campanha && App.state.campanha.bestiarioHomebrew) || [];
    var sigM = 'm|' + listaM.length + '|' + hb.map(function (m) { return m.id + '~' + (m.nome || ''); }).join(',');
    var lista = buscar(listaM, F.q, ['nome', 'nomeOriginal', 'tags'], sigM);
    var favs = favoritos(App);
    if (F.fav) lista = lista.filter(function (m) { return favs.indexOf(m.id) >= 0; });
    if (F.cr.length) lista = lista.filter(function (m) { return F.cr.indexOf(faixaCR(m.cr)) >= 0; });
    if (F.tipo.length) lista = lista.filter(function (m) { return F.tipo.indexOf(m.tipo) >= 0; });
    if (F.tam.length) lista = lista.filter(function (m) { return F.tam.indexOf(m.tamanho) >= 0; });
    if (F.amb.length) {
      lista = lista.filter(function (m) {
        return (m.ambiente || []).some(function (a) { return F.amb.indexOf(a) >= 0; });
      });
    }
    lista = lista.slice();
    if (F.ord === 'nome') {
      lista.sort(function (a, b) { return String(a.nome).localeCompare(String(b.nome), 'pt'); });
    } else {
      lista.sort(function (a, b) {
        var d = crParaNumero(a.cr) - crParaNumero(b.cr);
        return d !== 0 ? d : String(a.nome).localeCompare(String(b.nome), 'pt');
      });
    }
    return lista;
  }

  // ---------------------------------------------------------------- ficha do monstro
  function fmtBonus(n) {
    return (g.DND.calc && g.DND.calc.fmtMod) ? g.DND.calc.fmtMod(n) : (n >= 0 ? '+' + n : String(n));
  }
  function modAtr(v) {
    return (g.DND.calc && typeof g.DND.calc.mod === 'function') ? g.DND.calc.mod(v) : Math.floor((v - 10) / 2);
  }

  // Badge honesto para monstros cuja prosa passou por pipeline de tradução automática
  // (os números conferem; a prosa pode ter imperfeições).
  function badgeAutoTraduzido(m) {
    if (!m || m.autoTraduzido !== true) return '';
    return '<span class="badge" title="Texto de habilidades/ações com tradução automática — números conferem, prosa pode ter imperfeições">⚠ auto-traduzido</span>';
  }

  function paresParaLinha(obj, maiusculas) {
    var esc = g.DND.ui.esc;
    return Object.keys(obj || {}).map(function (k) {
      var v = obj[k];
      var rot = maiusculas ? k.toUpperCase() : (k.charAt(0).toUpperCase() + k.slice(1));
      return esc(rot) + ' ' + (typeof v === 'number' ? esc(fmtBonus(v)) : esc(String(v)));
    }).join(', ');
  }

  function linhaStat(rotulo, valorHtml) {
    if (!valorHtml) return '';
    return '<div class="linha-stat"><b>' + g.DND.ui.esc(rotulo) + '</b> ' + valorHtml + '</div>';
  }

  function acaoHtml(a, comBotoes) {
    var esc = g.DND.ui.esc;
    var partes = [];
    partes.push('<div style="margin:8px 0"><b>' + esc(g.DND.ui.nomeBi(a)) + '</b>' +
      (a.recarga ? ' <span class="badge">recarga ' + esc(a.recarga) + '</span>' : ''));
    var det = [];
    if (a.tipo === 'ataque') {
      var linha = '<i>Ataque' + (a.alcance ? ' (' + esc(a.alcance) + ')' : '') + ':</i>';
      if (typeof a.bonus === 'number') linha += ' ' + esc(fmtBonus(a.bonus)) + ' para acertar';
      if (a.acerto) linha += (typeof a.bonus === 'number' ? ',' : '') + ' acerto: ' + esc(a.acerto);
      det.push(linha + '.');
    }
    if (a.salvaguarda) det.push('<i>Salvaguarda:</i> ' + esc(a.salvaguarda) + '.');
    if (a.resumo) det.push(esc(a.resumo));
    if (det.length) partes.push('<div class="linha-stat">' + det.join(' ') + '</div>');
    if (comBotoes) {
      var botoes = [];
      if (a.tipo === 'ataque' && typeof a.bonus === 'number') {
        var expr = '1d20' + (a.bonus >= 0 ? '+' + a.bonus : String(a.bonus));
        botoes.push('<button class="btn btn-sm" data-roll="' + esc(expr) + '" data-rotulo="' + esc('Ataque: ' + a.nome) + '">' + icon('d20') + ' Ataque ' + esc(fmtBonus(a.bonus)) + '</button>');
      }
      var dado = extrairDano(a.dano || a.acerto || '');
      if (dado) {
        botoes.push('<button class="btn btn-sm" data-roll="' + esc(dado) + '" data-rotulo="' + esc('Dano: ' + a.nome) + '">' + icon('d20') + ' Dano ' + esc(dado) + (a.tipoDano ? ' ' + esc(a.tipoDano) : '') + '</button>');
      }
      if (botoes.length) partes.push('<div class="linha nao-imprimir" style="gap:var(--sp-2);flex-wrap:wrap;margin-top:var(--sp-1)">' + botoes.join('') + '</div>');
    }
    partes.push('</div>');
    return partes.join('');
  }

  function statblockHtml(m, comBotoes) {
    var esc = g.DND.ui.esc;
    var atr = m.atributos || {};
    var caixas = ['for', 'des', 'con', 'int', 'sab', 'car'].map(function (k) {
      var v = typeof atr[k] === 'number' ? atr[k] : 10;
      return '<div class="atributo-caixa"><div class="nome">' + k.toUpperCase() + '</div><div class="modif">' + esc(fmtBonus(modAtr(v))) + '</div><div class="valor">' + esc(String(v)) + '</div></div>';
    }).join('');
    var pvHtml = esc(String(m.pv == null ? '?' : m.pv)) + (m.pvFormula ? ' (' + esc(m.pvFormula) + ')' : '');
    if (comBotoes && m.pvFormula && /\d+d\d+([+-]\d+)?/.test(m.pvFormula)) {
      pvHtml += ' <button class="btn btn-sm nao-imprimir" data-roll="' + esc(m.pvFormula) + '" data-rotulo="' + esc('PV: ' + m.nome) + '" title="Rolar PV">' + icon('d20', { label: 'Rolar PV' }) + '</button>';
    }
    var xpTxt = m.xp != null ? m.xp : (g.DND.calc && g.DND.calc.XP_POR_CR && g.DND.calc.XP_POR_CR[m.cr]) || 0;
    return '<div class="statblock">' +
      '<div class="linha" style="gap:var(--sp-4);align-items:center;flex-wrap:wrap">' +
      '<span class="mon-token" aria-hidden="true" style="width:72px;height:72px;font-size:1.6rem">' + esc(iniciaisMon(m.nome)) + '</span>' +
      '<div><h3>' + esc(g.DND.ui.nomeBi(m)) + '</h3>' +
      '<div class="subtipo">' + esc((m.tamanho || '?') + ' ' + (m.tipo || '?') + (m.alinhamento ? ', ' + m.alinhamento : '')) + '</div></div></div>' +
      '<hr>' +
      linhaStat('CA', esc(String(m.ca == null ? '?' : m.ca)) + (m.caTexto ? ' (' + esc(m.caTexto) + ')' : '')) +
      linhaStat('PV', pvHtml) +
      linhaStat('Deslocamento', esc(m.deslocamento || '—')) +
      '<hr>' +
      '<div class="linha print-atributos" style="gap:var(--sp-2);flex-wrap:wrap">' + caixas + '</div>' +
      '<hr>' +
      (Object.keys(m.salvaguardas || {}).length ? linhaStat('Salvaguardas', paresParaLinha(m.salvaguardas, true)) : '') +
      (Object.keys(m.pericias || {}).length ? linhaStat('Perícias', paresParaLinha(m.pericias, false)) : '') +
      ((m.vulnerabilidades || []).length ? linhaStat('Vulnerabilidades a dano', esc(m.vulnerabilidades.join(', '))) : '') +
      ((m.resistencias || []).length ? linhaStat('Resistências a dano', esc(m.resistencias.join(', '))) : '') +
      ((m.imunidadesDano || []).length ? linhaStat('Imunidades a dano', esc(m.imunidadesDano.join(', '))) : '') +
      ((m.imunidadesCondicao || []).length ? linhaStat('Imunidades a condição', esc(m.imunidadesCondicao.join(', '))) : '') +
      (m.sentidos ? linhaStat('Sentidos', esc(m.sentidos)) : '') +
      (m.idiomas ? linhaStat('Idiomas', esc(m.idiomas)) : '') +
      linhaStat('ND', esc(String(m.cr == null ? '—' : m.cr)) + ' (' + esc(String(xpTxt)) + ' XP)') +
      '</div>';
  }

  function loreHtml(m) {
    var esc = g.DND.ui.esc;
    var L = m.lore || {};
    var blocos = [];
    [['Descrição', L.descricao], ['Ecologia', L.ecologia], ['Comportamento', L.comportamento], ['Táticas', L.taticas]].forEach(function (par) {
      if (par[1]) blocos.push('<p style="margin:6px 0"><b>' + esc(par[0]) + '.</b> ' + esc(par[1]) + '</p>');
    });
    if ((L.ganchos || []).length) {
      blocos.push('<p style="margin:6px 0 2px"><b>Ganchos de aventura</b></p><ul style="margin:0 0 6px 20px">' +
        L.ganchos.map(function (gan) { return '<li>' + esc(gan) + '</li>'; }).join('') + '</ul>');
    }
    if (L.fraseMestre) {
      blocos.push('<blockquote style="font-style:italic;border-left:3px solid var(--accent);padding:6px 12px;margin:10px 0;color:var(--ink-dim)">' + esc(L.fraseMestre) + '</blockquote>');
    }
    if (!blocos.length) return '';
    return '<div class="card" style="margin-top:var(--sp-3)"><h3 class="card-titulo">' + icon('scroll') + ' Lore</h3>' + blocos.join('') + '</div>';
  }

  function habilidadesAcoesHtml(m, comBotoes) {
    var esc = g.DND.ui.esc;
    var html = '';
    if ((m.habilidades || []).length) {
      html += '<div class="card" style="margin-top:var(--sp-3)"><h3 class="card-titulo">Habilidades</h3>' +
        m.habilidades.map(function (h) {
          return '<div class="linha-stat" style="margin:6px 0"><b>' + esc(g.DND.ui.nomeBi(h)) + '.</b> ' + esc(h.resumo || '') + '</div>';
        }).join('') + '</div>';
    }
    if ((m.acoes || []).length) {
      html += '<div class="card" style="margin-top:var(--sp-3)"><h3 class="card-titulo">Ações</h3>' +
        m.acoes.map(function (a) { return acaoHtml(a, comBotoes); }).join('') + '</div>';
    }
    if ((m.acoesLendarias || []).length) {
      html += '<div class="card" style="margin-top:var(--sp-3)"><h3 class="card-titulo">Ações lendárias</h3>' +
        m.acoesLendarias.map(function (a) { return acaoHtml(a, comBotoes); }).join('') + '</div>';
    }
    return html;
  }

  function fichaMonstroHtml(App, m) {
    var esc = g.DND.ui.esc;
    var fav = favoritos(App).indexOf(m.id) >= 0;
    var hb = ehHomebrew(App, m.id);
    var mestre = App.state.papel === 'mestre';
    var barra = '<div class="linha nao-imprimir" style="gap:var(--sp-2);flex-wrap:wrap;margin-bottom:var(--sp-3)">' +
      '<button class="btn btn-sm" data-acao-fav>' + (fav ? icon('star') + ' Favorito' : '☆ Favoritar') + '</button>' +
      '<button class="btn btn-sm" data-acao-imprimir>' + icon('print') + ' Imprimir ficha</button>' +
      (hb && mestre ? '<button class="btn btn-sm" data-acao-editar>' + icon('pencil') + ' Editar</button><button class="btn btn-sm btn-danger" data-acao-apagar>' + icon('trash') + ' Apagar</button>' : '') +
      (hb ? '<span class="badge badge-cond">homebrew</span>' : '') +
      badgeAutoTraduzido(m) +
      '</div>';
    return '<div class="comp-ficha" data-mid="' + esc(m.id) + '">' + barra +
      statblockHtml(m, true) + habilidadesAcoesHtml(m, true) + loreHtml(m) + '</div>';
  }

  function imprimirFicha(App, m) {
    if (!m) return;
    var alvo = document.getElementById('comp-print');
    if (!alvo) { App.toast('Área de impressão indisponível nesta tela.', 'erro'); return; }
    alvo.innerHTML = '<h1>' + g.DND.ui.esc(g.DND.ui.nomeBi(m)) + '</h1>' +
      statblockHtml(m, false) + habilidadesAcoesHtml(m, false) + loreHtml(m) +
      '<div class="print-rodape">SRD 5.1 © Wizards of the Coast, CC-BY-4.0</div>';
    window.print();
  }

  function alternarFavorito(App, id) {
    if (!App.state.campanha) { App.toast('Crie uma campanha para usar favoritos.', 'erro'); return; }
    App.commit('Favorito no bestiário', function (c) {
      c.favoritosBestiario = c.favoritosBestiario || [];
      var i = c.favoritosBestiario.indexOf(id);
      if (i >= 0) c.favoritosBestiario.splice(i, 1);
      else c.favoritosBestiario.push(id);
    });
  }

  function abrirMonstro(App, id) {
    var m = obterMonstro(App, id);
    if (!m) { App.toast('Monstro não encontrado no bestiário.', 'erro'); return; }
    App.drawer(g.DND.ui.nomeBi(m), fichaMonstroHtml(App, m), function (d) {
      d.addEventListener('click', function (e) { tratarCliqueFicha(e, App); });
    });
  }

  // Cliques dentro de uma ficha (drawer OU painel): rolagens, favorito, imprimir, homebrew.
  function tratarCliqueFicha(e, App) {
    var r = e.target.closest('[data-roll]');
    if (r) { App.rolarDado(r.dataset.roll, { rotulo: r.dataset.rotulo || '' }); return true; }
    var raiz = e.target.closest('[data-mid]');
    if (!raiz) return false;
    var id = raiz.dataset.mid;
    var noDrawer = !!e.target.closest('#drawer');
    if (e.target.closest('[data-acao-fav]')) {
      alternarFavorito(App, id);
      if (noDrawer) abrirMonstro(App, id); // reabre com a estrela atualizada
      return true;
    }
    if (e.target.closest('[data-acao-imprimir]')) { imprimirFicha(App, obterMonstro(App, id)); return true; }
    if (e.target.closest('[data-acao-editar]')) {
      var m = obterMonstro(App, id);
      if (m && ehHomebrew(App, id)) {
        abrirEditorHomebrew(App, m, noDrawer ? function () { abrirMonstro(App, id); } : null);
      }
      return true;
    }
    if (e.target.closest('[data-acao-apagar]')) { apagarHomebrew(App, id); return true; }
    return false;
  }

  // ---------------------------------------------------------------- comparador
  function abrirComparador(App) {
    var esc = g.DND.ui.esc;
    var a = obterMonstro(App, S.m.sel[0]);
    var b = obterMonstro(App, S.m.sel[1]);
    if (!a || !b) return;
    function atrTxt(m, k) {
      var v = (m.atributos || {})[k];
      if (typeof v !== 'number') return '—';
      return v + ' (' + fmtBonus(modAtr(v)) + ')';
    }
    var linhas = [
      ['Tipo', function (m) { return (m.tamanho || '?') + ' ' + (m.tipo || '?'); }],
      ['ND', function (m) { return String(m.cr == null ? '—' : m.cr); }],
      ['XP', function (m) { return String(m.xp != null ? m.xp : '—'); }],
      ['CA', function (m) { return String(m.ca == null ? '—' : m.ca) + (m.caTexto ? ' (' + m.caTexto + ')' : ''); }],
      ['PV', function (m) { return String(m.pv == null ? '—' : m.pv) + (m.pvFormula ? ' (' + m.pvFormula + ')' : ''); }],
      ['Deslocamento', function (m) { return m.deslocamento || '—'; }],
      ['FOR', function (m) { return atrTxt(m, 'for'); }],
      ['DES', function (m) { return atrTxt(m, 'des'); }],
      ['CON', function (m) { return atrTxt(m, 'con'); }],
      ['INT', function (m) { return atrTxt(m, 'int'); }],
      ['SAB', function (m) { return atrTxt(m, 'sab'); }],
      ['CAR', function (m) { return atrTxt(m, 'car'); }],
      ['Sentidos', function (m) { return m.sentidos || '—'; }],
      ['Nº de ações', function (m) { return String((m.acoes || []).length); }],
    ];
    var corpo = linhas.map(function (l) {
      return '<tr><td><b>' + esc(l[0]) + '</b></td><td>' + esc(l[1](a)) + '</td><td>' + esc(l[1](b)) + '</td></tr>';
    }).join('');
    App.modal('<div class="modal-titulo"><h2>' + icon('scale') + ' Comparador de monstros</h2></div>' +
      '<div style="overflow-x:auto"><table class="tabela"><thead><tr><th></th>' +
      '<th>' + g.DND.avatar.tokenMonstro(a.nome, 48) + ' ' + esc(g.DND.ui.nomeBi(a)) + '</th>' +
      '<th>' + g.DND.avatar.tokenMonstro(b.nome, 48) + ' ' + esc(g.DND.ui.nomeBi(b)) + '</th>' +
      '</tr></thead><tbody>' + corpo + '</tbody></table></div>' +
      '<div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)"><button class="btn" id="cmp-fechar">Fechar</button></div>',
      function (mo) { mo.querySelector('#cmp-fechar').onclick = App.fecharModal; });
  }

  // ---------------------------------------------------------------- homebrew (mestre)
  function acoesParaTexto(acoes) {
    return (acoes || []).map(function (a) {
      if (a.tipo === 'ataque') {
        return [a.nome, (typeof a.bonus === 'number' ? a.bonus : ''), a.dano || '', a.tipoDano || '', a.resumo || ''].join('|').replace(/\|+$/, '');
      }
      return a.nome + '|' + (a.resumo || '');
    }).join('\n');
  }
  function habilidadesParaTexto(hs) {
    return (hs || []).map(function (h) { return h.nome + '|' + (h.resumo || ''); }).join('\n');
  }
  function paresParaTexto(o) {
    return Object.keys(o || {}).map(function (k) { return k + ' ' + o[k]; }).join(', ');
  }

  function abrirEditorHomebrew(App, existente, aoSalvar) {
    if (App.state.papel !== 'mestre') { App.toast('Somente o mestre cria monstros homebrew.', 'erro'); return; }
    if (!App.state.campanha) { App.toast('Crie uma campanha antes.', 'erro'); return; }
    var esc = g.DND.ui.esc;
    var campo = g.DND.ui.campo;
    var m = existente || {
      nome: '', nomeOriginal: '', tipo: 'humanoide', tamanho: 'Médio', alinhamento: 'neutro',
      ca: 12, caTexto: '', pv: 10, pvFormula: '', deslocamento: '9 m',
      atributos: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
      salvaguardas: {}, pericias: {}, vulnerabilidades: [], resistencias: [],
      imunidadesDano: [], imunidadesCondicao: [], sentidos: '', idiomas: '',
      cr: '1', xp: null, habilidades: [], acoes: [], acoesLendarias: [],
      lore: { descricao: '', ecologia: '', comportamento: '', taticas: '', ganchos: [], fraseMestre: '' },
      tags: [], ambiente: [],
    };
    var L = m.lore || {};
    var atr = m.atributos || {};
    function inp(id, val, tipo, extra) {
      return '<input id="' + id + '" type="' + (tipo || 'text') + '" value="' + esc(val == null ? '' : val) + '"' + (extra || '') + '>';
    }
    function ta(id, val, linhas) {
      return '<textarea id="' + id + '" rows="' + (linhas || 3) + '">' + esc(val == null ? '' : val) + '</textarea>';
    }
    var selTam = '<select id="hb-tamanho">' + TAMANHOS_ORDEM.map(function (t) {
      return '<option value="' + esc(t) + '"' + (m.tamanho === t ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('') + '</select>';
    var html = '<div class="modal-titulo"><h2>' + (existente ? 'Editar monstro homebrew' : icon('plus') + ' Criar monstro homebrew') + '</h2></div>' +
      '<div style="max-height:70vh;overflow-y:auto;padding-right:6px">' +
      '<div class="grid-2">' +
      campo('Nome (PT-BR) *', inp('hb-nome', m.nome)) +
      campo('Nome original (inglês)', inp('hb-nomeOriginal', m.nomeOriginal)) +
      campo('Tipo', inp('hb-tipo', m.tipo), 'ex.: humanoide, morto-vivo, dragão') +
      campo('Tamanho', selTam) +
      campo('Alinhamento', inp('hb-alinhamento', m.alinhamento)) +
      campo('Deslocamento', inp('hb-deslocamento', m.deslocamento), 'ex.: 9 m, voo 18 m') +
      campo('CA', inp('hb-ca', m.ca, 'number')) +
      campo('Texto da CA', inp('hb-caTexto', m.caTexto), 'ex.: armadura natural') +
      campo('PV', inp('hb-pv', m.pv, 'number')) +
      campo('Fórmula de PV', inp('hb-pvFormula', m.pvFormula), 'ex.: 4d8+8') +
      campo('ND (CR)', inp('hb-cr', m.cr), 'ex.: 1/4, 3, 12') +
      campo('XP', inp('hb-xp', m.xp == null ? '' : m.xp, 'number'), 'vazio = sugerido pelo ND') +
      '</div>' +
      '<h3 style="margin:10px 0 4px">Atributos</h3><div class="grid-3">' +
      ['for', 'des', 'con', 'int', 'sab', 'car'].map(function (k) {
        return campo(k.toUpperCase(), inp('hb-atr-' + k, typeof atr[k] === 'number' ? atr[k] : 10, 'number'));
      }).join('') +
      '</div>' +
      '<div class="grid-2">' +
      campo('Salvaguardas', inp('hb-salvaguardas', paresParaTexto(m.salvaguardas)), 'ex.: des 4, sab 2') +
      campo('Perícias', inp('hb-pericias', paresParaTexto(m.pericias)), 'ex.: Percepção 5, Furtividade 4') +
      campo('Vulnerabilidades a dano', inp('hb-vulnerabilidades', (m.vulnerabilidades || []).join(', ')), 'separadas por vírgula') +
      campo('Resistências a dano', inp('hb-resistencias', (m.resistencias || []).join(', ')), 'separadas por vírgula') +
      campo('Imunidades a dano', inp('hb-imunidadesDano', (m.imunidadesDano || []).join(', ')), 'separadas por vírgula') +
      campo('Imunidades a condição', inp('hb-imunidadesCondicao', (m.imunidadesCondicao || []).join(', ')), 'separadas por vírgula') +
      campo('Sentidos', inp('hb-sentidos', m.sentidos), 'ex.: visão no escuro 18 m, Percepção passiva 12') +
      campo('Idiomas', inp('hb-idiomas', m.idiomas)) +
      campo('Tags', inp('hb-tags', (m.tags || []).join(', ')), 'separadas por vírgula (entram na busca)') +
      campo('Ambientes', inp('hb-ambiente', (m.ambiente || []).join(', ')), 'ex.: floresta, caverna') +
      '</div>' +
      campo('Habilidades (uma por linha: Nome|resumo)', ta('hb-habilidades', habilidadesParaTexto(m.habilidades))) +
      campo('Ações (uma por linha: Nome|bônus|dano|tipo de dano|resumo)', ta('hb-acoes', acoesParaTexto(m.acoes)), 'sem bônus numérico vira ação especial: Nome|resumo') +
      campo('Ações lendárias (mesmo formato)', ta('hb-acoesLendarias', acoesParaTexto(m.acoesLendarias), 2)) +
      '<h3 style="margin:10px 0 4px">Lore</h3>' +
      campo('Descrição', ta('hb-lore-descricao', L.descricao, 2)) +
      campo('Ecologia', ta('hb-lore-ecologia', L.ecologia, 2)) +
      campo('Comportamento', ta('hb-lore-comportamento', L.comportamento, 2)) +
      campo('Táticas', ta('hb-lore-taticas', L.taticas, 2)) +
      campo('Ganchos de aventura (um por linha)', ta('hb-lore-ganchos', (L.ganchos || []).join('\n'), 2)) +
      campo('Frase do mestre', inp('hb-lore-fraseMestre', L.fraseMestre)) +
      '</div>' +
      '<div class="linha" style="justify-content:flex-end;gap:var(--sp-2);margin-top:var(--sp-4)">' +
      '<button class="btn" id="hb-cancelar">Cancelar</button>' +
      '<button class="btn btn-primary" id="hb-salvar">' + (existente ? 'Salvar alterações' : 'Criar monstro') + '</button></div>';

    App.modal(html, function (mo) {
      function val(id) { var e2 = mo.querySelector('#' + id); return e2 ? e2.value : ''; }
      function num(id, padrao) { var n = parseInt(val(id), 10); return isNaN(n) ? padrao : Math.max(0, n); } // CA/PV/atributos nunca negativos
      mo.querySelector('#hb-cancelar').onclick = App.fecharModal;
      mo.querySelector('#hb-salvar').onclick = function () {
        var nome = val('hb-nome').trim();
        if (!nome) { App.toast('Dê um nome ao monstro.', 'erro'); return; }
        var cr = val('hb-cr').trim() || '0';
        var xpDigitado = parseInt(val('hb-xp'), 10);
        var novo = {
          id: existente ? existente.id : g.DND.state.uid('hb'),
          nome: nome,
          nomeOriginal: val('hb-nomeOriginal').trim(),
          tipo: val('hb-tipo').trim() || 'humanoide',
          tamanho: val('hb-tamanho') || 'Médio',
          alinhamento: val('hb-alinhamento').trim() || 'neutro',
          ca: num('hb-ca', 10),
          caTexto: val('hb-caTexto').trim(),
          pv: num('hb-pv', 1),
          pvFormula: val('hb-pvFormula').trim(),
          deslocamento: val('hb-deslocamento').trim() || '9 m',
          atributos: {
            for: num('hb-atr-for', 10), des: num('hb-atr-des', 10), con: num('hb-atr-con', 10),
            int: num('hb-atr-int', 10), sab: num('hb-atr-sab', 10), car: num('hb-atr-car', 10),
          },
          salvaguardas: parsePares(val('hb-salvaguardas')),
          pericias: parsePares(val('hb-pericias')),
          vulnerabilidades: parseCsv(val('hb-vulnerabilidades')),
          resistencias: parseCsv(val('hb-resistencias')),
          imunidadesDano: parseCsv(val('hb-imunidadesDano')),
          imunidadesCondicao: parseCsv(val('hb-imunidadesCondicao')),
          sentidos: val('hb-sentidos').trim(),
          idiomas: val('hb-idiomas').trim(),
          cr: cr,
          xp: !isNaN(xpDigitado) ? xpDigitado : ((g.DND.calc && g.DND.calc.XP_POR_CR && g.DND.calc.XP_POR_CR[cr]) || 0),
          habilidades: parseLinhasHabilidades(val('hb-habilidades')),
          acoes: parseLinhasAcoes(val('hb-acoes')),
          acoesLendarias: parseLinhasAcoes(val('hb-acoesLendarias')),
          lore: {
            descricao: val('hb-lore-descricao').trim(),
            ecologia: val('hb-lore-ecologia').trim(),
            comportamento: val('hb-lore-comportamento').trim(),
            taticas: val('hb-lore-taticas').trim(),
            ganchos: val('hb-lore-ganchos').split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
            fraseMestre: val('hb-lore-fraseMestre').trim(),
          },
          tags: parseCsv(val('hb-tags')),
          ambiente: parseCsv(val('hb-ambiente')),
          arte: { tipoImagem: 'svg-token', seed: null },
        };
        App.fecharModal();
        App.commit(existente ? 'Editar monstro homebrew' : 'Criar monstro homebrew', function (c) {
          c.bestiarioHomebrew = c.bestiarioHomebrew || [];
          if (existente) {
            var i = c.bestiarioHomebrew.findIndex(function (x) { return x.id === novo.id; });
            if (i >= 0) c.bestiarioHomebrew[i] = novo; else c.bestiarioHomebrew.push(novo);
          } else {
            c.bestiarioHomebrew.push(novo);
          }
        });
        App.toast(existente ? 'Monstro homebrew atualizado.' : g.DND.ui.esc(nome) + ' entrou no bestiário (homebrew).', 'ok');
        if (aoSalvar) aoSalvar();
      };
    });
  }

  function apagarHomebrew(App, id) {
    var m = obterMonstro(App, id);
    if (!m || !ehHomebrew(App, id)) return;
    if (App.state.papel !== 'mestre') return;
    App.confirmar('Apagar monstro homebrew', 'Apagar "' + m.nome + '" do bestiário da campanha? (Ctrl+Z desfaz)', function () {
      App.fecharDrawer();
      App.commit('Apagar monstro homebrew', function (c) {
        c.bestiarioHomebrew = (c.bestiarioHomebrew || []).filter(function (x) { return x.id !== id; });
        var f = c.favoritosBestiario || [];
        var i = f.indexOf(id);
        if (i >= 0) f.splice(i, 1);
      });
      App.toast('Monstro apagado.', 'ok');
    }, 'Apagar');
  }

  // ---------------------------------------------------------------- lista de monstros
  // Iniciais para o medalhão .mon-token (1 palavra → 2 letras; 2+ → iniciais, pulando conectivos).
  var MON_STOP = { de: 1, da: 1, do: 1, e: 1, dos: 1, das: 1, o: 1, a: 1 };
  function iniciaisMon(nome) {
    var partes = String(nome == null ? '' : nome).split(/[\s\-_]+/).filter(function (p) { return p && !MON_STOP[p.toLowerCase()]; });
    var ini = partes.length >= 2 ? (partes[0].charAt(0) + partes[1].charAt(0)) : (partes[0] || '?').slice(0, 2);
    return ini.toUpperCase();
  }

  function cardMonstro(App, m) {
    var esc = g.DND.ui.esc;
    var F = S.m;
    var fav = favoritos(App).indexOf(m.id) >= 0;
    var selIdx = F.sel.indexOf(m.id);
    var destaque = F.comparar && selIdx >= 0 ? ';outline:2px solid var(--accent)' : '';
    return '<div class="card opcao-cartao" data-abrir="' + esc(m.id) + '" role="button" tabindex="0" ' +
      'aria-label="' + esc('Abrir ficha de ' + m.nome) + '" style="cursor:pointer' + destaque + '">' +
      '<div class="linha" style="gap:var(--sp-3);align-items:center">' +
      '<span class="mon-token" aria-hidden="true">' + esc(iniciaisMon(m.nome)) + '</span>' +
      '<div style="flex:1;min-width:0"><b>' + esc(g.DND.ui.nomeBi(m)) + '</b>' +
      '<div class="subtipo">' + esc((m.tamanho || '?') + ' ' + (m.tipo || '?')) + '</div></div>' +
      '<button class="btn btn-ghost btn-sm" data-fav="' + esc(m.id) + '" aria-label="' + (fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos') + '" title="Favorito">' + (fav ? icon('star') : '☆') + '</button>' +
      '</div>' +
      '<div class="linha" style="gap:var(--sp-2);margin-top:var(--sp-2);flex-wrap:wrap">' +
      '<span class="badge badge-acento">ND ' + esc(String(m.cr == null ? '—' : m.cr)) + '</span>' +
      '<span class="badge">' + esc(String(m.xp != null ? m.xp : 0)) + ' XP</span>' +
      (ehHomebrew(App, m.id) ? '<span class="badge badge-cond">homebrew</span>' : '') +
      badgeAutoTraduzido(m) +
      (F.comparar && selIdx >= 0 ? '<span class="badge badge-acento">' + (selIdx + 1) + 'º selecionado</span>' : '') +
      '</div></div>';
  }

  function grupoFacetas(rotulo, grupo, opcoes, ativos, rotulos) {
    var esc = g.DND.ui.esc;
    if (!opcoes.length) return '';
    return '<div class="fac-linha">' +
      '<span class="fac-rot">' + esc(rotulo) + '</span>' +
      opcoes.map(function (o) {
        var rot = rotulos ? (rotulos[o] || o) : o;
        return '<button class="btn btn-sm ' + (ativos.indexOf(o) >= 0 ? 'btn-primary' : '') + '" data-fg="' + esc(grupo) + '" data-fv="' + esc(o) + '">' + esc(rot) + '</button>';
      }).join('') + '</div>';
  }

  function renderMonstros(corpo, App) {
    var esc = g.DND.ui.esc;
    var F = S.m;
    var todos = listaMonstros(App);
    if (!todos.length) {
      corpo.innerHTML = g.DND.ui.estadoErro('Bestiário indisponível: dados de monstros não carregados.');
      return;
    }
    var tipos = unicos(todos.map(function (m) { return m.tipo; })).sort(function (a, b) { return a.localeCompare(b, 'pt'); });
    var tams = TAMANHOS_ORDEM.filter(function (t) { return todos.some(function (m) { return m.tamanho === t; }); })
      .concat(unicos(todos.map(function (m) { return m.tamanho; })).filter(function (t) { return TAMANHOS_ORDEM.indexOf(t) < 0; }));
    var ambs = unicos([].concat.apply([], todos.map(function (m) { return m.ambiente || []; }))).sort(function (a, b) { return a.localeCompare(b, 'pt'); });

    // Painel inline quando params.monstro está setado (deep-link do command palette).
    var painel = '';
    var alvoId = App.state.params.monstro;
    if (alvoId) {
      var alvo = obterMonstro(App, alvoId);
      painel = alvo
        ? '<div class="card" id="comp-painel" style="margin-bottom:var(--sp-4)">' +
          '<div class="linha nao-imprimir" style="justify-content:space-between;align-items:center">' +
          '<h2 class="card-titulo">Ficha em destaque</h2>' +
          '<button class="btn btn-ghost btn-sm" id="comp-painel-fechar" aria-label="Fechar painel">' + icon('close') + ' Fechar</button></div>' +
          fichaMonstroHtml(App, alvo) + '</div>'
        : g.DND.ui.estadoErro('Monstro "' + alvoId + '" não encontrado no bestiário.');
    }

    var filtrados = filtrarMonstros(App);
    var visiveis = filtrados.slice(0, F.max);
    var restantes = filtrados.length - visiveis.length;

    var listaHtml;
    if (!visiveis.length) {
      listaHtml = g.DND.ui.estadoVazio('🔎', 'Nenhum monstro encontrado',
        F.q ? 'Nada bate com "' + F.q + '". Ajuste a busca ou limpe as facetas.' : 'Nenhum monstro passa pelos filtros ativos.',
        '<button class="btn" data-limpar>Limpar busca e filtros</button>');
    } else {
      listaHtml = '<div class="grid-3">' + visiveis.map(function (m) { return cardMonstro(App, m); }).join('') + '</div>' +
        (restantes > 0
          ? '<div class="linha" style="justify-content:center;margin:14px 0"><button class="btn" data-mais>Mostrar mais 60 (' + restantes + ' restantes)</button></div>'
          : '');
    }

    corpo.innerHTML = painel +
      '<div class="linha nao-imprimir" style="gap:var(--sp-2);flex-wrap:wrap;align-items:center;margin-bottom:var(--sp-2)">' +
      '<input type="search" id="comp-busca" placeholder="Buscar monstro (nome, inglês ou tag)…" value="' + esc(F.q) + '" aria-label="Buscar monstro" style="flex:1;min-width:220px">' +
      '<button class="btn btn-sm" id="comp-ord" title="Alternar ordenação">↕ Ordenar: ' + (F.ord === 'cr' ? 'ND' : 'Nome') + '</button>' +
      '<button class="btn btn-sm ' + (F.fav ? 'btn-primary' : '') + '" id="comp-fav">' + icon('star') + ' Favoritos</button>' +
      '<button class="btn btn-sm ' + (F.comparar ? 'btn-primary' : '') + '" id="comp-comparar">' + icon('scale') + ' Comparar</button>' +
      (App.state.papel === 'mestre' ? '<button class="btn btn-sm btn-primary" id="comp-criar">' + icon('plus') + ' Criar monstro</button>' : '') +
      '</div>' +
      '<div class="comp-facetas nao-imprimir">' +
      grupoFacetas('ND', 'cr', FAIXAS_CR, F.cr, ROTULO_FAIXA) +
      grupoFacetas('Tipo', 'tipo', tipos, F.tipo, null) +
      grupoFacetas('Tamanho', 'tam', tams, F.tam, null) +
      grupoFacetas('Ambiente', 'amb', ambs, F.amb, null) +
      '</div>' +
      '<div class="subtipo" id="comp-contagem" style="margin:8px 0">' +
      (F.comparar
        ? 'Modo comparar: selecione 2 monstros (' + F.sel.length + '/2). '
        : '') +
      'Mostrando ' + visiveis.length + ' de ' + filtrados.length + ' monstros.</div>' +
      '<div id="comp-lista">' + listaHtml + '</div>';

    // Busca com debounce (150 ms) sem recriar o input (mantém o foco).
    var inputBusca = corpo.querySelector('#comp-busca');
    inputBusca.addEventListener('input', g.DND.ui.debounce(function () {
      F.q = inputBusca.value;
      F.max = 60;
      var filt = filtrarMonstros(App);
      var vis = filt.slice(0, F.max);
      var rest = filt.length - vis.length;
      var listaEl = corpo.querySelector('#comp-lista');
      var contEl = corpo.querySelector('#comp-contagem');
      if (listaEl) {
        listaEl.innerHTML = vis.length
          ? '<div class="grid-3">' + vis.map(function (m) { return cardMonstro(App, m); }).join('') + '</div>' +
            (rest > 0 ? '<div class="linha" style="justify-content:center;margin:14px 0"><button class="btn" data-mais>Mostrar mais 60 (' + rest + ' restantes)</button></div>' : '')
          : g.DND.ui.estadoVazio('🔎', 'Nenhum monstro encontrado', 'Nada bate com "' + F.q + '". Ajuste a busca ou limpe as facetas.', '<button class="btn" data-limpar>Limpar busca e filtros</button>');
      }
      if (contEl) contEl.textContent = 'Mostrando ' + vis.length + ' de ' + filt.length + ' monstros.';
    }, 150));

    corpo.onclick = function (e) {
      if (tratarCliqueFicha(e, App)) return; // ficha inline (painel)
      var fav = e.target.closest('[data-fav]');
      if (fav) { alternarFavorito(App, fav.dataset.fav); return; }
      var fg = e.target.closest('[data-fg]');
      if (fg) {
        var arr = F[fg.dataset.fg];
        var i = arr.indexOf(fg.dataset.fv);
        if (i >= 0) arr.splice(i, 1); else arr.push(fg.dataset.fv);
        F.max = 60;
        renderMonstros(corpo, App);
        return;
      }
      if (e.target.closest('#comp-ord')) { F.ord = F.ord === 'cr' ? 'nome' : 'cr'; renderMonstros(corpo, App); return; }
      if (e.target.closest('#comp-fav')) { F.fav = !F.fav; F.max = 60; renderMonstros(corpo, App); return; }
      if (e.target.closest('#comp-comparar')) { F.comparar = !F.comparar; F.sel = []; renderMonstros(corpo, App); return; }
      if (e.target.closest('#comp-criar')) { abrirEditorHomebrew(App, null, null); return; }
      if (e.target.closest('#comp-painel-fechar')) { App.navegar('compendio'); return; }
      if (e.target.closest('[data-mais]')) { F.max += 60; renderMonstros(corpo, App); return; }
      if (e.target.closest('[data-limpar]')) {
        F.q = ''; F.cr = []; F.tipo = []; F.tam = []; F.amb = []; F.fav = false; F.max = 60;
        renderMonstros(corpo, App);
        return;
      }
      var card = e.target.closest('[data-abrir]');
      if (card) { abrirCardMonstro(App, corpo, card.dataset.abrir); }
    };
    corpo.onkeydown = function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-abrir]')) {
        e.preventDefault();
        abrirCardMonstro(App, corpo, e.target.dataset.abrir);
      }
    };
  }

  function abrirCardMonstro(App, corpo, id) {
    var F = S.m;
    if (F.comparar) {
      var i = F.sel.indexOf(id);
      if (i >= 0) F.sel.splice(i, 1);
      else { F.sel.push(id); if (F.sel.length > 2) F.sel.shift(); }
      renderMonstros(corpo, App);
      if (F.sel.length === 2) abrirComparador(App);
      return;
    }
    abrirMonstro(App, id);
  }

  // ---------------------------------------------------------------- magias
  function filtrarMagias() {
    var F = S.g;
    var todas = (g.DND_DATA && g.DND_DATA.magias) || [];
    var lista = buscar(todas, F.q, ['nome', 'nomeOriginal'], 'g|' + todas.length); // magias: conteúdo imutável
    if (F.circ.length) lista = lista.filter(function (mg) { return F.circ.indexOf(String(mg.circulo)) >= 0; });
    if (F.escola.length) lista = lista.filter(function (mg) { return F.escola.indexOf(mg.escola) >= 0; });
    if (F.classe.length) {
      lista = lista.filter(function (mg) {
        return (mg.classes || []).some(function (cl) { return F.classe.indexOf(cl) >= 0; });
      });
    }
    lista = lista.slice().sort(function (a, b) {
      var d = (a.circulo || 0) - (b.circulo || 0);
      return d !== 0 ? d : String(a.nome).localeCompare(String(b.nome), 'pt');
    });
    return lista;
  }

  function cardMagia(mg) {
    var esc = g.DND.ui.esc;
    return '<div class="card opcao-cartao" data-abrir="' + esc(mg.id) + '" role="button" tabindex="0" ' +
      'aria-label="' + esc('Abrir magia ' + mg.nome) + '" style="cursor:pointer">' +
      '<b>' + esc(g.DND.ui.nomeBi(mg)) + '</b>' +
      '<div class="subtipo">' + esc((mg.circulo === 0 ? 'Truque' : 'Círculo ' + mg.circulo) + ' • ' + (mg.escola || '?')) + '</div>' +
      '<div class="linha" style="gap:var(--sp-2);margin-top:var(--sp-2);flex-wrap:wrap">' +
      (mg.concentracao ? '<span class="badge badge-cond">concentração</span>' : '') +
      (mg.ritual ? '<span class="badge">ritual</span>' : '') +
      (mg.classes || []).map(function (cl) { return '<span class="badge">' + g.DND.icons.classe(cl) + ' ' + esc(cl) + '</span>'; }).join('') +
      '</div></div>';
  }

  function fichaMagiaHtml(mg) {
    var esc = g.DND.ui.esc;
    var meta = (g.DND_DATA && g.DND_DATA.magiasMeta) || null;
    var dado = extrairDano(mg.dano || '');
    return '<div class="statblock">' +
      '<h3>' + esc(g.DND.ui.nomeBi(mg)) + '</h3>' +
      '<div class="subtipo">' + esc((mg.circulo === 0 ? 'Truque' : 'Magia de círculo ' + mg.circulo) + ' de ' + (mg.escola || '?') + (mg.ritual ? ' (ritual)' : '')) + '</div>' +
      '<hr>' +
      linhaStat('Tempo de conjuração', esc(mg.tempo || '—')) +
      linhaStat('Alcance', esc(mg.alcance || '—')) +
      linhaStat('Componentes', esc(mg.componentes || '—')) +
      linhaStat('Duração', esc(mg.duracao || '—') + (mg.concentracao ? ' <span class="badge badge-cond">concentração</span>' : '')) +
      linhaStat('Classes', esc((mg.classes || []).join(', ') || '—')) +
      '<hr>' +
      '<p style="margin:6px 0">' + esc(mg.resumo || '') + '</p>' +
      (mg.dano ? linhaStat('Dano', esc(mg.dano) +
        (dado ? ' <button class="btn btn-sm nao-imprimir" data-roll="' + esc(dado) + '" data-rotulo="' + esc('Dano: ' + mg.nome) + '">' + icon('d20') + ' Rolar ' + esc(dado) + '</button>' : '')) : '') +
      (mg.salvaguarda ? linhaStat('Salvaguarda', esc(mg.salvaguarda)) : '') +
      (mg.emNivelSuperior ? '<p style="margin:6px 0"><b>Em níveis superiores.</b> ' + esc(mg.emNivelSuperior) + '</p>' : '') +
      '</div>' +
      (meta && meta.aviso ? '<p class="subtipo" style="margin-top:var(--sp-3)">' + icon('info') + ' ' + esc(meta.aviso) + '</p>' : '');
  }

  function abrirMagia(App, id) {
    var mg = ((g.DND_DATA && g.DND_DATA.magias) || []).find(function (x) { return x.id === id; });
    if (!mg) { App.toast('Magia não encontrada.', 'erro'); return; }
    App.drawer(g.DND.ui.nomeBi(mg), fichaMagiaHtml(mg), function (d) {
      d.addEventListener('click', function (e) {
        var r = e.target.closest('[data-roll]');
        if (r) App.rolarDado(r.dataset.roll, { rotulo: r.dataset.rotulo || '' });
      });
    });
  }

  function renderMagias(corpo, App) {
    var esc = g.DND.ui.esc;
    var F = S.g;
    var todas = (g.DND_DATA && g.DND_DATA.magias) || [];
    if (!todas.length) {
      corpo.innerHTML = g.DND.ui.estadoErro('Grimório indisponível: dados de magias não carregados.');
      return;
    }
    var meta = (g.DND_DATA && g.DND_DATA.magiasMeta) || null;
    var circulos = unicos(todas.map(function (mg) { return String(mg.circulo); }))
      .sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); });
    var rotCirc = {};
    circulos.forEach(function (c) { rotCirc[c] = c === '0' ? 'Truque' : 'Círculo ' + c; });
    var escolas = unicos(todas.map(function (mg) { return mg.escola; })).sort(function (a, b) { return a.localeCompare(b, 'pt'); });
    var classes = unicos([].concat.apply([], todas.map(function (mg) { return mg.classes || []; }))).sort(function (a, b) { return a.localeCompare(b, 'pt'); });

    var filtradas = filtrarMagias();
    var visiveis = filtradas.slice(0, F.max);
    var restantes = filtradas.length - visiveis.length;
    var listaHtml;
    if (!visiveis.length) {
      listaHtml = g.DND.ui.estadoVazio('🔎', 'Nenhuma magia encontrada',
        F.q ? 'Nada bate com "' + F.q + '". Ajuste a busca ou limpe as facetas.' : 'Nenhuma magia passa pelos filtros ativos.',
        '<button class="btn" data-limpar>Limpar busca e filtros</button>');
    } else {
      listaHtml = '<div class="grid-3">' + visiveis.map(cardMagia).join('') + '</div>' +
        (restantes > 0 ? '<div class="linha" style="justify-content:center;margin:14px 0"><button class="btn" data-mais>Mostrar mais 60 (' + restantes + ' restantes)</button></div>' : '');
    }

    corpo.innerHTML =
      (meta && meta.aviso ? '<p class="subtipo nao-imprimir" style="margin-bottom:var(--sp-2)">' + icon('info') + ' ' + esc(meta.aviso) + '</p>' : '') +
      '<div class="linha nao-imprimir" style="gap:var(--sp-2);flex-wrap:wrap;align-items:center;margin-bottom:var(--sp-2)">' +
      '<input type="search" id="comp-busca-mg" placeholder="Buscar magia (nome ou inglês)…" value="' + esc(F.q) + '" aria-label="Buscar magia" style="flex:1;min-width:220px">' +
      '</div>' +
      '<div class="comp-facetas nao-imprimir">' +
      grupoFacetas('Círculo', 'circ', circulos, F.circ, rotCirc) +
      grupoFacetas('Escola', 'escola', escolas, F.escola, null) +
      grupoFacetas('Classe', 'classe', classes, F.classe, null) +
      '</div>' +
      '<div class="subtipo" id="comp-contagem-mg" style="margin:8px 0">Mostrando ' + visiveis.length + ' de ' + filtradas.length + ' magias.</div>' +
      '<div id="comp-lista-mg">' + listaHtml + '</div>';

    var inputBusca = corpo.querySelector('#comp-busca-mg');
    inputBusca.addEventListener('input', g.DND.ui.debounce(function () {
      F.q = inputBusca.value;
      F.max = 60;
      var filt = filtrarMagias();
      var vis = filt.slice(0, F.max);
      var rest = filt.length - vis.length;
      var listaEl = corpo.querySelector('#comp-lista-mg');
      var contEl = corpo.querySelector('#comp-contagem-mg');
      if (listaEl) {
        listaEl.innerHTML = vis.length
          ? '<div class="grid-3">' + vis.map(cardMagia).join('') + '</div>' +
            (rest > 0 ? '<div class="linha" style="justify-content:center;margin:14px 0"><button class="btn" data-mais>Mostrar mais 60 (' + rest + ' restantes)</button></div>' : '')
          : g.DND.ui.estadoVazio('🔎', 'Nenhuma magia encontrada', 'Nada bate com "' + F.q + '". Ajuste a busca ou limpe as facetas.', '<button class="btn" data-limpar>Limpar busca e filtros</button>');
      }
      if (contEl) contEl.textContent = 'Mostrando ' + vis.length + ' de ' + filt.length + ' magias.';
    }, 150));

    corpo.onclick = function (e) {
      var fg = e.target.closest('[data-fg]');
      if (fg) {
        var arr = F[fg.dataset.fg];
        var i = arr.indexOf(fg.dataset.fv);
        if (i >= 0) arr.splice(i, 1); else arr.push(fg.dataset.fv);
        F.max = 60;
        renderMagias(corpo, App);
        return;
      }
      if (e.target.closest('[data-mais]')) { F.max += 60; renderMagias(corpo, App); return; }
      if (e.target.closest('[data-limpar]')) {
        F.q = ''; F.circ = []; F.escola = []; F.classe = []; F.max = 60;
        renderMagias(corpo, App);
        return;
      }
      var card = e.target.closest('[data-abrir]');
      if (card) abrirMagia(App, card.dataset.abrir);
    };
    corpo.onkeydown = function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-abrir]')) {
        e.preventDefault();
        abrirMagia(App, e.target.dataset.abrir);
      }
    };
  }

  // ---------------------------------------------------------------- mundo (referência estática)
  function secaoTabela(titulo, colunas, linhas) {
    var esc = g.DND.ui.esc;
    if (!linhas.length) return '';
    var thead = '<thead><tr>' + colunas.map(function (c) { return '<th>' + esc(c.rotulo) + '</th>'; }).join('') + '</tr></thead>';
    var tbody = '<tbody>' + linhas.map(function (l) {
      return '<tr>' + colunas.map(function (c) {
        var v = c.get(l);
        return '<td>' + (v == null ? '' : esc(String(v))) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody>';
    return '<div class="card" style="margin-bottom:var(--sp-4)"><h3 class="card-titulo">' + esc(titulo) + '</h3>' +
      '<div style="overflow-x:auto"><table class="tabela">' + thead + tbody + '</table></div></div>';
  }

  function renderMundo(corpo, App) {
    var esc = g.DND.ui.esc;
    var W = (g.DND_DATA && g.DND_DATA.mundo) || null;
    if (!W) {
      corpo.innerHTML = g.DND.ui.estadoErro('Referência de mundo indisponível: dados de mundo não carregados (build antigo).');
      return;
    }
    var partes = [];

    partes.push(secaoTabela('⛪ Domínios divinos',
      [{ rotulo: 'Domínio', get: function (d) { return d.nome; } },
       { rotulo: 'Descrição', get: function (d) { return d.descricao; } },
       { rotulo: 'Concede', get: function (d) { return d.concede; } }],
      W.dominios || []));

    partes.push(secaoTabela('✨ Tipos de deidade',
      [{ rotulo: 'Tipo', get: function (d) { return d.nome; } },
       { rotulo: 'Descrição', get: function (d) { return d.descricao; } }],
      W.tiposDeidade || []));

    partes.push(secaoTabela('🛡 Tipos de facção',
      [{ rotulo: 'Tipo', get: function (d) { return d.nome; } },
       { rotulo: 'Descrição', get: function (d) { return d.descricao; } },
       { rotulo: 'Exemplo', get: function (d) { return d.exemplo; } }],
      W.tiposFaccao || []));

    var poder = W.poder || {};
    var recursos = poder.recursos || [];
    var alcance = poder.alcance || [];
    var rotAlc = poder.alcanceRotulo || {};
    partes.push('<div class="card" style="margin-bottom:var(--sp-4)"><h3 class="card-titulo">📈 Poder & influência</h3>' +
      '<p style="margin:6px 0"><b>Influência (0–100).</b> Escala de peso político/social de uma facção: 0–20 é marginal (mal notada), ' +
      '20–50 é reconhecida localmente, 50–80 é dominante numa região e 80–100 é uma potência que molda eventos em larga escala.</p>' +
      (recursos.length ? '<p style="margin:6px 0"><b>Recursos.</b></p><ul style="margin:0 0 6px 20px">' +
        recursos.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' : '') +
      (alcance.length ? '<p style="margin:6px 0"><b>Alcance.</b></p><ul style="margin:0 0 6px 20px">' +
        alcance.map(function (a) { return '<li>' + esc(rotAlc[a] || a) + '</li>'; }).join('') + '</ul>' : '') +
      '</div>');

    partes.push(secaoTabela('🏛 Tipos de governo',
      [{ rotulo: 'Governo', get: function (d) { return d.nome; } },
       { rotulo: 'Descrição', get: function (d) { return d.descricao; } }],
      W.tiposGoverno || []));

    partes.push(secaoTabela('🏘 Tipos de assentamento',
      [{ rotulo: 'Assentamento', get: function (d) { return d.nome; } },
       { rotulo: 'População', get: function (d) { return d.populacao; } },
       { rotulo: 'Descrição', get: function (d) { return d.descricao; } }],
      W.tiposAssentamento || []));

    partes.push(secaoTabela('👥 Demografia',
      [{ rotulo: 'Raça', get: function (d) { return d.raca; } },
       { rotulo: 'Típico', get: function (d) { return d.tipico; } },
       { rotulo: 'Notas', get: function (d) { return d.notas; } }],
      W.demografia || []));

    partes.push('<p class="subtipo" style="margin-top:var(--sp-2)">' + icon('info') + ' Os domínios divinos vêm do SRD 5.1 © Wizards of the Coast (CC-BY-4.0). O restante desta página é referência original em PT-BR.</p>');

    corpo.innerHTML = partes.join('');
  }

  // ---------------------------------------------------------------- equipamento (busca + facetas)
  // Achata os 4 grupos numa lista unificada com um campo `categoria` derivado.
  function listaEquipamento() {
    var E = (g.DND_DATA && g.DND_DATA.equipamento) || null;
    if (!E) return null;
    var out = [];
    var rotArmadura = { leve: 'leve', media: 'média', pesada: 'pesada', escudo: 'escudo' };
    (E.armaduras || []).forEach(function (a) {
      out.push({ ref: a, grande: 'Armaduras', sub: a.tipo, tipoItem: 'armadura',
        categoria: 'Armadura ' + (rotArmadura[a.tipo] || a.tipo || '') });
    });
    (E.armas || []).forEach(function (a) {
      out.push({ ref: a, grande: 'Armas', sub: a.categoria, tipoItem: 'arma',
        categoria: 'Arma ' + (a.categoria || '') + ' ' + (a.tipo || '') });
    });
    (E.pacotes || []).forEach(function (p) {
      out.push({ ref: p, grande: 'Pacotes', sub: null, tipoItem: 'pacote', categoria: 'Pacote' });
    });
    (E.itensGerais || []).forEach(function (i) {
      out.push({ ref: i, grande: 'Itens', sub: null, tipoItem: 'item', categoria: 'Item' });
    });
    return out;
  }

  function filtrarEquipamento(App) {
    var F = S.e;
    var todos = listaEquipamento() || [];
    // Busca por nome + nomeOriginal (via ref).
    var q = String(F.q == null ? '' : F.q).trim();
    var lista;
    if (!q) {
      lista = todos;
    } else if (typeof g.Fuse === 'function') {
      var fuse = fuseMemo(todos, ['ref.nome', 'ref.nomeOriginal'], 'e|' + todos.length); // equipamento: conteúdo imutável
      lista = fuse.search(q).map(function (r) { return r.item; });
    } else {
      var ql = q.toLowerCase();
      lista = todos.filter(function (it) {
        return String(it.ref.nome || '').toLowerCase().includes(ql) ||
          String(it.ref.nomeOriginal || '').toLowerCase().includes(ql);
      });
    }
    if (F.grande.length) lista = lista.filter(function (it) { return F.grande.indexOf(it.grande) >= 0; });
    if (F.sub.length) lista = lista.filter(function (it) { return it.sub != null && F.sub.indexOf(it.sub) >= 0; });
    return lista;
  }

  function cardEquipamento(it) {
    var esc = g.DND.ui.esc;
    var o = it.ref;
    var det = [];
    if (it.tipoItem === 'armadura') {
      var caTxt = 'CA base ' + (o.caBase == null ? '?' : o.caBase);
      if (o.tipo === 'escudo') caTxt = 'CA ' + (o.notas || '+2 na CA');
      else if (o.somaDes) caTxt += ' + Des' + (o.maxDes != null ? ' (máx ' + o.maxDes + ')' : '');
      det.push(linhaStat('Proteção', esc(caTxt) + (o.furtividadeDesv ? ' · <span class="badge badge-cond">desvantagem em Furtividade</span>' : '')));
      if (o.forcaMin) det.push(linhaStat('Força mínima', esc(String(o.forcaMin))));
    } else if (it.tipoItem === 'arma') {
      det.push(linhaStat('Dano', esc((o.dano || '—') + (o.tipoDano ? ' ' + o.tipoDano : ''))));
      if ((o.propriedades || []).length) det.push(linhaStat('Propriedades', esc(o.propriedades.join(', '))));
    } else if (it.tipoItem === 'pacote') {
      if ((o.conteudo || []).length) det.push(linhaStat('Conteúdo', esc(o.conteudo.join(', '))));
    } else {
      if (o.notas) det.push(linhaStat('Notas', esc(o.notas)));
    }
    var precoPeso = [];
    if (o.preco) precoPeso.push(linhaStat('Preço', esc(o.preco)));
    if (o.peso != null) precoPeso.push(linhaStat('Peso', esc(o.peso + ' kg')));
    return '<div class="card">' +
      '<div class="linha" style="gap:var(--sp-2);align-items:baseline;flex-wrap:wrap">' +
      '<b>' + esc(g.DND.ui.nomeBi(o)) + '</b>' +
      '<span class="badge badge-acento">' + esc(it.categoria) + '</span></div>' +
      det.join('') + precoPeso.join('') +
      '</div>';
  }

  function renderEquipamento(corpo, App) {
    var esc = g.DND.ui.esc;
    var F = S.e;
    var todos = listaEquipamento();
    if (!todos) {
      corpo.innerHTML = g.DND.ui.estadoErro('Equipamento indisponível: dados de equipamento não carregados.');
      return;
    }
    var grandes = ['Armaduras', 'Armas', 'Pacotes', 'Itens'];
    // Segundo grupo de subcategorias: depende de qual grande categoria está ativa.
    var subOpcoes = [];
    var subRot = null;
    if (F.grande.indexOf('Armaduras') >= 0 && F.grande.indexOf('Armas') < 0) {
      subOpcoes = ['leve', 'media', 'pesada'];
      subRot = { leve: 'Leve', media: 'Média', pesada: 'Pesada' };
    } else if (F.grande.indexOf('Armas') >= 0 && F.grande.indexOf('Armaduras') < 0) {
      subOpcoes = ['simples', 'marcial'];
      subRot = { simples: 'Simples', marcial: 'Marcial' };
    }

    var filtrados = filtrarEquipamento(App);
    var visiveis = filtrados.slice(0, F.max);
    var restantes = filtrados.length - visiveis.length;
    var listaHtml;
    if (!visiveis.length) {
      listaHtml = g.DND.ui.estadoVazio('🔎', 'Nenhum equipamento encontrado',
        F.q ? 'Nada bate com "' + F.q + '". Ajuste a busca ou limpe as facetas.' : 'Nenhum item passa pelos filtros ativos.',
        '<button class="btn" data-limpar>Limpar busca e filtros</button>');
    } else {
      listaHtml = '<div class="grid-3">' + visiveis.map(cardEquipamento).join('') + '</div>' +
        (restantes > 0 ? '<div class="linha" style="justify-content:center;margin:14px 0"><button class="btn" data-mais>Mostrar mais 60 (' + restantes + ' restantes)</button></div>' : '');
    }

    corpo.innerHTML =
      '<div class="linha nao-imprimir" style="gap:var(--sp-2);flex-wrap:wrap;align-items:center;margin-bottom:var(--sp-2)">' +
      '<input type="search" id="comp-busca-eq" placeholder="Buscar equipamento (nome ou inglês)…" value="' + esc(F.q) + '" aria-label="Buscar equipamento" style="flex:1;min-width:220px">' +
      '</div>' +
      '<div class="comp-facetas nao-imprimir">' +
      grupoFacetas('Categoria', 'grande', grandes, F.grande, null) +
      (subOpcoes.length ? grupoFacetas('Subtipo', 'sub', subOpcoes, F.sub, subRot) : '') +
      '</div>' +
      '<div class="subtipo" id="comp-contagem-eq" style="margin:8px 0">Mostrando ' + visiveis.length + ' de ' + filtrados.length + ' itens.</div>' +
      '<div id="comp-lista-eq">' + listaHtml + '</div>';

    var inputBusca = corpo.querySelector('#comp-busca-eq');
    inputBusca.addEventListener('input', g.DND.ui.debounce(function () {
      F.q = inputBusca.value;
      F.max = 60;
      var filt = filtrarEquipamento(App);
      var vis = filt.slice(0, F.max);
      var rest = filt.length - vis.length;
      var listaEl = corpo.querySelector('#comp-lista-eq');
      var contEl = corpo.querySelector('#comp-contagem-eq');
      if (listaEl) {
        listaEl.innerHTML = vis.length
          ? '<div class="grid-3">' + vis.map(cardEquipamento).join('') + '</div>' +
            (rest > 0 ? '<div class="linha" style="justify-content:center;margin:14px 0"><button class="btn" data-mais>Mostrar mais 60 (' + rest + ' restantes)</button></div>' : '')
          : g.DND.ui.estadoVazio('🔎', 'Nenhum equipamento encontrado', 'Nada bate com "' + F.q + '". Ajuste a busca ou limpe as facetas.', '<button class="btn" data-limpar>Limpar busca e filtros</button>');
      }
      if (contEl) contEl.textContent = 'Mostrando ' + vis.length + ' de ' + filt.length + ' itens.';
    }, 150));

    corpo.onclick = function (e) {
      var fg = e.target.closest('[data-fg]');
      if (fg) {
        var arr = F[fg.dataset.fg];
        var i = arr.indexOf(fg.dataset.fv);
        if (i >= 0) arr.splice(i, 1); else arr.push(fg.dataset.fv);
        // Ao mudar a grande categoria, subtipos que deixam de fazer sentido são descartados.
        if (fg.dataset.fg === 'grande') F.sub = [];
        F.max = 60;
        renderEquipamento(corpo, App);
        return;
      }
      if (e.target.closest('[data-mais]')) { F.max += 60; renderEquipamento(corpo, App); return; }
      if (e.target.closest('[data-limpar]')) {
        F.q = ''; F.grande = []; F.sub = []; F.max = 60;
        renderEquipamento(corpo, App);
        return;
      }
    };
  }

  // API compartilhada: o wizard reusa a ficha de magia no passo de Magias.
  // AUMENTA o objeto já criado lá em cima (não reatribui): o bloco de helpers puros
  // roda antes do `return` sem-DOM, e este trecho só em DOM — reatribuir apagaria os
  // helpers no navegador e deixaria a API com formato diferente por ambiente.
  g.DND.compendio.fichaMagiaHtml = fichaMagiaHtml;

  // ---------------------------------------------------------------- tela
  g.DND.telas.compendio = {
    titulo: 'Compêndio',
    render: function (el, App) {
      var subs = ['monstros', 'magias', 'mundo', 'equipamento'];
      var sub = subs.indexOf(App.state.params.sub) >= 0 ? App.state.params.sub : 'monstros';
      el.innerHTML =
        '<div class="tela-hero nao-imprimir"><h1>' + icon('book') + ' Compêndio</h1>' +
        '<span class="tela-hero-acoes">' +
        '<button class="btn btn-sm ' + (sub === 'monstros' ? 'btn-primary' : '') + '" id="comp-tab-monstros">' + icon('dragon') + ' Monstros</button>' +
        '<button class="btn btn-sm ' + (sub === 'magias' ? 'btn-primary' : '') + '" id="comp-tab-magias">' + icon('sparkle') + ' Magias</button>' +
        '<button class="btn btn-sm ' + (sub === 'mundo' ? 'btn-primary' : '') + '" id="comp-tab-mundo">' + icon('world') + ' Mundo</button>' +
        '<button class="btn btn-sm ' + (sub === 'equipamento' ? 'btn-primary' : '') + '" id="comp-tab-equipamento">' + icon('sword') + ' Equipamento</button>' +
        '</span></div>' +
        '<div id="comp-corpo"></div>' +
        '<div class="so-imprimir"><div class="print-ficha" id="comp-print"></div></div>';
      el.querySelector('#comp-tab-monstros').onclick = function () { App.navegar('compendio'); };
      el.querySelector('#comp-tab-magias').onclick = function () { App.navegar('compendio', { sub: 'magias' }); };
      el.querySelector('#comp-tab-mundo').onclick = function () { App.navegar('compendio', { sub: 'mundo' }); };
      el.querySelector('#comp-tab-equipamento').onclick = function () { App.navegar('compendio', { sub: 'equipamento' }); };
      var corpo = el.querySelector('#comp-corpo');
      if (sub === 'magias') renderMagias(corpo, App);
      else if (sub === 'mundo') renderMundo(corpo, App);
      else if (sub === 'equipamento') renderEquipamento(corpo, App);
      else renderMonstros(corpo, App);

      // Deep-link do command palette: abre o drawer uma única vez por parâmetro.
      var pM = App.state.params.monstro;
      var pG = App.state.params.magia;
      if (pM) {
        if (S.autoAberto !== 'monstro:' + pM) {
          S.autoAberto = 'monstro:' + pM;
          abrirMonstro(App, pM);
        }
      } else if (pG) {
        if (S.autoAberto !== 'magia:' + pG) {
          S.autoAberto = 'magia:' + pG;
          abrirMagia(App, pG);
        }
      } else {
        S.autoAberto = null;
      }
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
