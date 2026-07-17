/* Ferramentas de campanha do mestre (§14): visão geral (dashboard + facções/
   locais/tesouro), hub do Mundo (com grafo de relações), crônica de missões e
   diário da campanha. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // ================= Lógica pura (funciona em Node, sem document) =================

  // Nome aleatório das tabelas (nunca Math.random — rng vem de DND.prng).
  function gerarNome(rng, tabelas, cultura) {
    const t = tabelas && tabelas.nomes && tabelas.nomes[cultura];
    if (!t) return '';
    const lista = rng.chance(0.5) ? t.fem : t.masc;
    return rng.pick(lista) + ' ' + rng.pick(t.familia);
  }

  // ================= Telas (só navegador) =================
  if (typeof document === 'undefined') return;
  g.DND.telas = g.DND.telas || {};

  const U = () => g.DND.ui;
  const S = g.DND.state;
  const D = () => g.DND_DATA || {};

  const ESTADOS_MISSAO = [
    { id: 'disponivel', rotulo: 'Disponível', icone: icon('scroll') },
    { id: 'ativa', rotulo: 'Ativa', icone: icon('bolt') },
    { id: 'concluida', rotulo: 'Concluída', icone: icon('check') },
    { id: 'falha', rotulo: 'Falha', icone: icon('skull') },
    { id: 'expirada', rotulo: 'Expirada', icone: icon('hourglass') },
  ];

  // ---- F3: calendário ↔ missões ----
  // Calendário da campanha usa meses de 30 dias, 12 meses (mesmo contrato dos eventos).
  function diaAbsoluto(cal) {
    return ((parseInt(cal.ano, 10) || 0) * 360) + (((parseInt(cal.mes, 10) || 1) - 1) * 30) + (parseInt(cal.dia, 10) || 1);
  }
  function avancarDias(App, n) {
    if (!n || n < 1) return;
    const expiradas = []; // capturado pelo closure — sem gravar campo efêmero no save
    App.commit(`Avançar ${n} dia${n > 1 ? 's' : ''}`, (c) => {
      const cal = c.meta.calendario = c.meta.calendario || { dia: 1, mes: 1, ano: 1490, notas: '', eventos: [] };
      let abs = diaAbsoluto(cal) + n;
      cal.ano = Math.floor((abs - 1) / 360);
      const resto = ((abs - 1) % 360) + 1;
      cal.mes = Math.floor((resto - 1) / 30) + 1;
      cal.dia = ((resto - 1) % 30) + 1;
      const hoje = diaAbsoluto(cal);
      for (const m of c.missoes || []) {
        if (m.estado !== 'ativa' || m.prazoDias == null || !m.dataInicio) continue;
        const decorridos = hoje - diaAbsoluto(m.dataInicio);
        if (decorridos > m.prazoDias) { m.estado = 'expirada'; expiradas.push(m.titulo || '(sem título)'); }
      }
    }); // App.commit já re-renderiza o conteúdo — sem App.render() extra
    if (expiradas.length) App.toast(`⏳ Missõe${expiradas.length > 1 ? 's expiradas' : ' expirada'}: ${expiradas.join(', ')}. O que acontece agora é decisão sua.`, 'erro');
    else App.toast(`${icon('calendar')} ${n} dia${n > 1 ? 's' : ''} se passa${n > 1 ? 'ram' : ''} no mundo.`, 'ok');
  }
  // Ação canônica de avançar o tempo (calendário + expiração de missões). A tela
  // Ferramentas delega aqui para não divergir da Visão Geral (antes só mexia na data).
  g.DND.gmCalendario = { avancarDias, diaAbsoluto };
  const ATITUDES = [
    { id: 'aliada', rotulo: 'Aliada' },
    { id: 'neutra', rotulo: 'Neutra' },
    { id: 'hostil', rotulo: 'Hostil' },
  ];
  const DOMINIOS = ['Vida', 'Luz', 'Guerra', 'Natureza', 'Tempestade', 'Enganação', 'Conhecimento', 'Forja'];
  const TIPOS_GOVERNO = [
    { id: 'monarquia', rotulo: 'Monarquia' },
    { id: 'oligarquia', rotulo: 'Oligarquia' },
    { id: 'teocracia', rotulo: 'Teocracia' },
    { id: 'democracia', rotulo: 'Democracia' },
    { id: 'ditadura', rotulo: 'Ditadura' },
    { id: 'anarquia', rotulo: 'Anarquia' },
    { id: 'conselho', rotulo: 'Conselho' },
    { id: 'feudalismo', rotulo: 'Feudalismo' },
    { id: 'magocracia', rotulo: 'Magocracia' },
    { id: 'tribal', rotulo: 'Tribal' },
  ];
  const TIPOS_ASSENTAMENTO = [
    { id: 'acampamento', rotulo: 'Acampamento' },
    { id: 'aldeia', rotulo: 'Aldeia' },
    { id: 'vila', rotulo: 'Vila' },
    { id: 'cidade', rotulo: 'Cidade' },
    { id: 'metropole', rotulo: 'Metrópole' },
    { id: 'fortaleza', rotulo: 'Fortaleza' },
    { id: 'templo-cidade', rotulo: 'Templo-Cidade' },
  ];
  const TIPOS_FACAO = [
    { id: 'guilda', rotulo: 'Guilda' },
    { id: 'culto', rotulo: 'Culto' },
    { id: 'casa nobre', rotulo: 'Casa Nobre' },
    { id: 'templo', rotulo: 'Templo' },
    { id: 'ordem', rotulo: 'Ordem' },
    { id: 'exercito', rotulo: 'Exército' },
    { id: 'governo', rotulo: 'Governo' },
    { id: 'seita', rotulo: 'Seita' },
  ];
  const TIPO_DEIDADE = [
    { id: 'deus maior', rotulo: 'Deus Maior' },
    { id: 'deus menor', rotulo: 'Deus Menor' },
    { id: 'semideus', rotulo: 'Semideus' },
    { id: 'heroi divino', rotulo: 'Herói Divino' },
  ];
  const ALCANCE_PODER = [
    { id: 'local', rotulo: 'Local' },
    { id: 'regional', rotulo: 'Regional' },
    { id: 'continental', rotulo: 'Continental' },
    { id: 'planetario', rotulo: 'Planetário' },
  ];

  // Dashboard 5-col: uma seção "detalhada" expandida por vez (full-width abaixo da grade).
  // null = nenhuma; senão 'faccoes'|'locais'|'panteao'|'assentamentos'|'tesouro'|'eventos'.
  let secaoExpandida = null;

  function ehJogador(App) { return App.state.papel === 'jogador'; }
  function bloqueioMestre(el) {
    el.innerHTML = U().estadoVazio(icon('lock'), 'Visão do mestre',
      'Alterne para o papel de Mestre para acessar esta área.');
  }

  function nomePorId(lista, id, campoNome) {
    const x = (lista || []).find((i) => i && i.id === id);
    return x ? (x[campoNome || 'nome'] || '') : '';
  }

  function opcoesSelect(lista, atualId, rotuloVazio, campoNome) {
    const { esc } = U();
    return `<option value="">${esc(rotuloVazio || '— nenhum —')}</option>` +
      (lista || []).map((x) =>
        `<option value="${esc(x.id)}"${x.id === atualId ? ' selected' : ''}>${esc(x[campoNome || 'nome'] || '(sem nome)')}</option>`
      ).join('');
  }

  function bindNav(el, App) {
    el.querySelectorAll('[data-nav]').forEach((b) => {
      b.onclick = () => {
        const params = {};
        if (b.dataset.criar) params.criar = 1;
        App.navegar(b.dataset.nav, params);
      };
    });
  }

  // Deep-link universal (integração): as telas mundo/visao-geral consomem {abrir,tipo}
  // vindo de App.abrirEntidade e abrem a ficha/editor certo. Facção/reino têm ficha de leitura.
  function abrirEntidadeGerenciada(App, tipo, id) {
    const abridores = {
      faccao: fichaFaccao, reino: fichaReino, deidade: editorDeidade,
      assentamento: editorAssentamento, local: editorLocal, evento: editorEvento,
    };
    const fn = abridores[tipo];
    if (fn) setTimeout(() => fn(App, id), 0);
  }
  function consumirAbrir(App) {
    const p = App.state.params;
    if (p && p.abrir && p.tipo) {
      const id = p.abrir, tipo = p.tipo;
      delete p.abrir; delete p.tipo;
      abrirEntidadeGerenciada(App, tipo, id);
    }
  }

  function portraitNpc(npc, px) {
    return g.DND.avatar.iniciais(npc.nome || 'NPC', px);
  }

  function fmtData(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('pt-BR') + ' ' +
        String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    } catch (e) { return iso; }
  }

  // =====================================================================
  // 1) VISÃO GERAL — dashboard do mestre
  // =====================================================================

  g.DND.telas['visao-geral'] = {
    titulo: 'Visão Geral',
    render(el, App) {
      if (ehJogador(App)) { bloqueioMestre(el); return; }
      const c = App.state.campanha;
      const { esc, estadoVazio, tip } = U();
      consumirAbrir(App);
      const cal = c.meta.calendario || { dia: 1, mes: 1, ano: 1490 };

      // Prep-band/checklist removido no redesign do mestre (dashboard = panorama; criação vive em cada tab).
      // ---- Cards compactos de resumo (grade 5-col) ----
      const previewLinhas = (arr, nomeFn, vazioTxt, seloFn) => arr.length
        ? arr.slice(0, 3).map((x) => `<div class="vg-linha"><span class="marcador">◆</span> ${esc(nomeFn(x))}${seloFn ? `<span class="selo">${esc(seloFn(x))}</span>` : ''}</div>`).join('') + (arr.length > 3 ? `<div class="vg-linha vg-mais">+${arr.length - 3} mais…</div>` : '')
        : `<div class="vg-linha vg-vazio">${esc(vazioTxt)}</div>`;
      const pcsHtml = `
        <div class="card vg-mini">
          <div class="card-titulo"><h3>${icon('wizard')} Personagens <span class="badge">${c.personagens.length}</span></h3></div>
          <div class="vg-mini-corpo">${c.personagens.length ? c.personagens.slice(0, 3).map((pc) => {
            let pvTxt = '—';
            try { const d = g.DND.calc.derivar(pc); const atual = pc.pv.atual == null ? d.pvMax : pc.pv.atual; pvTxt = atual + '/' + d.pvMax; } catch (e) {}
            return `<button class="btn btn-ghost vg-linha" data-pc="${esc(pc.id)}" style="width:100%;text-align:left"><span class="marcador">◆</span> <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(pc.identidade.nome || 'Sem nome')}</span><span class="selo">${esc(pvTxt)}</span></button>`;
          }).join('') + (c.personagens.length > 3 ? `<div class="vg-linha vg-mais">+${c.personagens.length - 3} mais…</div>` : '') : '<div class="vg-linha vg-vazio">Nenhum herói ainda.</div>'}</div>
        </div>`;

      const ativas = (c.missoes || []).filter((m) => m.estado === 'ativa');
      const missoesHtml = `
        <div class="card vg-mini">
          <div class="card-titulo"><h3>${icon('pin')} Missões ativas <span class="badge">${ativas.length}</span></h3></div>
          <div class="vg-mini-corpo">${previewLinhas(ativas, (m) => m.titulo || '(sem título)', 'Nenhuma missão ativa.')}</div>
          <div class="vg-mini-acoes"><button class="btn btn-sm btn-ghost" data-nav="missoes">Ver todas</button></div>
        </div>`;

      const diarioRec = (c.diario || []).slice().sort((a, b) => String(b.quando || '').localeCompare(String(a.quando || ''))).slice(0, 3);
      const diarioHtml = `
        <div class="card vg-mini">
          <div class="card-titulo"><h3>${icon('diary')} Diário <span class="badge">${(c.diario || []).length}</span></h3></div>
          <div class="vg-mini-corpo">${diarioRec.length ? diarioRec.map((e) =>
            `<div class="vg-linha"><span class="marcador">◆</span> <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(e.titulo || '(sem título)')}</b> <span class="selo">S${e.sessao != null ? e.sessao : '—'}</span></div>`
          ).join('') : '<div class="vg-linha vg-vazio">Diário vazio.</div>'}</div>
          <div class="vg-mini-acoes"><button class="btn btn-sm" data-nav="diario">${icon('diary')} Abrir diário</button></div>
        </div>`;

      const prepHtml = `
        <div class="card vg-mini">
          <div class="card-titulo"><h3>${icon('note')} Próxima sessão ${tip('Notas rápidas de preparação. Só o mestre vê.')}</h3></div>
          <textarea id="vg-prep" rows="4" placeholder="Cena de abertura, 3 encontros possíveis, o segredo que pode vazar..." style="flex:1;min-height:88px">${esc(c.meta.prepNotas || '')}</textarea>
        </div>`;

      const eventos = (cal.eventos || []).slice().sort((a, b) => (a.mes - b.mes) || (a.dia - b.dia));
      const diasAte = (ev) => {
        const atual = ((parseInt(cal.mes, 10) || 1) - 1) * 30 + (parseInt(cal.dia, 10) || 1);
        let alvo = ((ev.mes - 1) * 30 + ev.dia) - atual;
        if (alvo < 0) alvo += 360; // recorrência anual (calendário simples 12×30)
        return alvo;
      };

      // ---- Seções detalhadas (mostradas full-width quando expandidas) ----
      const cabSecao = (icone, titulo, count, tipo, novoRot) => `
        <div class="tela-hero" style="margin-bottom:var(--sp-3)">
          <h2>${icone} ${titulo} <span class="badge">${count}</span></h2>
          <span class="tela-hero-acoes">
            <button class="btn btn-sm" data-vg-novo="${tipo}">${icon('plus')} ${novoRot}</button>
            <button class="btn btn-sm btn-ghost" data-vg-recolher="1">← Recolher</button>
          </span>
        </div>`;
      const secoesFull = {
        faccoes: `${cabSecao('🏳️', 'Facções', (c.faccoes || []).length, 'faccoes', 'Nova facção')}
          <div class="card">${(c.faccoes || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Objetivo</th><th>Atitude</th><th>Membros</th><th></th></tr></thead><tbody>
            ${c.faccoes.map((f) => {
              const membros = (c.npcs || []).filter((n) => n.faccaoId === f.id).map((n) => n.nome || '(sem nome)');
              return `<tr><td><b>${esc(f.nome)}</b></td><td>${esc(f.objetivo || '')}</td>
              <td><span class="badge${f.atitude === 'hostil' ? ' badge-cond' : f.atitude === 'aliada' ? ' badge-acento' : ''}">${esc(nomePorId(ATITUDES, f.atitude, 'rotulo') || f.atitude || 'neutra')}</span></td>
              <td style="font-size:.82rem">${membros.length ? esc(membros.join(', ')) : '<span style="color:var(--ink-faint)">—</span>'}</td>
              <td style="text-align:right"><button class="btn btn-sm" data-ed-faccao="${esc(f.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`;
            }).join('')}</tbody></table>` : estadoVazio('🏳️', 'Nenhuma facção', 'Guildas, cultos e casas nobres dão vida política ao mundo.')}</div>`,
        locais: `${cabSecao(icon('pin'), 'Locais', (c.locais || []).length, 'locais', 'Novo local')}
          <div class="card">${(c.locais || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Descrição</th><th>Mapa</th><th>NPCs</th><th></th></tr></thead><tbody>
            ${c.locais.map((l) => {
              const npcsAqui = (c.npcs || []).filter((n) => n.localId === l.id).map((n) => n.nome || '(sem nome)');
              return `<tr><td><b>${esc(l.nome)}</b></td><td>${esc(l.descricao || '')}</td>
                <td>${l.mapaId ? icon('compass') + ' ' + esc(nomePorId(c.mapas, l.mapaId) || '?') : '<span style="color:var(--ink-faint)">—</span>'}</td>
                <td style="font-size:.82rem">${esc(npcsAqui.join(', ') || '—')}</td>
                <td style="text-align:right"><button class="btn btn-sm" data-ed-local="${esc(l.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`;
            }).join('')}</tbody></table>` : estadoVazio(icon('pin'), 'Nenhum local', 'Anote vilas, masmorras e tavernas — e vincule mapas a elas.')}</div>`,
        panteao: `${cabSecao(icon('deity'), 'Panteão', (c.deidades || []).length, 'panteao', 'Nova divindade')}
          <div class="card">${(c.deidades || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Títulos</th><th>Alinhamento</th><th>Domínios</th><th></th></tr></thead><tbody>
            ${c.deidades.map((d2) => `<tr><td><b>${esc(d2.nome)}</b></td><td>${esc(d2.titulos || '')}</td>
              <td><span class="badge">${esc(d2.alinhamento || 'N')}</span></td>
              <td style="font-size:.82rem">${esc((d2.dominios || []).join(', '))}</td>
              <td style="text-align:right"><button class="btn btn-sm" data-ed-deidade="${esc(d2.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}</tbody></table>` : estadoVazio(icon('deity'), 'Nenhuma divindade', 'Deuses, semideuses e heróis divinos que moldam o mundo.')}</div>`,
        assentamentos: `${cabSecao(icon('village'), 'Assentamentos', (c.assentamentos || []).length, 'assentamentos', 'Novo assentamento')}
          <div class="card">${(c.assentamentos || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Tipo</th><th>Governo</th><th>Pop.</th><th></th></tr></thead><tbody>
            ${c.assentamentos.map((a) => `<tr><td><b>${esc(a.nome)}</b></td><td>${esc(a.tipo || '')}</td>
              <td>${esc(a.governo ? (nomePorId(TIPOS_GOVERNO, a.governo.tipo, 'rotulo') || a.governo.tipo) : '')}</td>
              <td style="font-size:.82rem">${esc(a.demografia ? a.demografia.populacao : '')}</td>
              <td style="text-align:right"><button class="btn btn-sm" data-ed-assentamento="${esc(a.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}</tbody></table>` : estadoVazio(icon('village'), 'Nenhum assentamento', 'Vilas, cidades e fortalezas que pontuam o mapa do mundo.')}</div>`,
        tesouro: `${cabSecao(icon('coin'), 'Tesouro', (c.tesouro || []).length, 'tesouro', 'Novo item')}
          <div class="card">${(c.tesouro || []).length ? `<table class="tabela"><thead><tr><th>Item</th><th>Valor</th><th>Com quem</th><th>Notas</th><th></th></tr></thead><tbody>
            ${c.tesouro.map((t) => `<tr><td><b>${esc(t.nome)}</b></td><td>${esc(t.valor || '')}</td><td>${esc(t.quem || '')}</td><td style="font-size:.82rem">${esc(t.notas || '')}</td>
              <td style="text-align:right"><button class="btn btn-sm" data-ed-tesouro="${esc(t.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}</tbody></table>` : estadoVazio(icon('coin'), 'Cofre vazio', 'Registre itens e moedas entregues ao grupo — quem carrega o quê.')}</div>`,
        eventos: `${cabSecao(icon('calendar'), 'Calendário — eventos', eventos.length, 'eventos', 'Novo evento')}
          <div class="card">${eventos.length ? `<table class="tabela"><thead><tr><th>Data</th><th>Evento</th><th>Divindade</th><th>Recorrente</th><th></th></tr></thead><tbody>
            ${eventos.map((ev) => `<tr><td>Dia ${ev.dia}/${ev.mes}</td><td><b>${esc(ev.titulo)}</b>${ev.notas ? `<br><span style="font-size:.82rem;color:var(--ink-dim)">${esc(ev.notas)}</span>` : ''}</td>
              <td>${ev.deidadeId ? icon('deity') + ' ' + esc(nomePorId(c.deidades, ev.deidadeId) || '?') : '<span style="color:var(--ink-faint)">—</span>'}</td>
              <td>${ev.recorrente ? '↻ anual' : '—'}</td>
              <td style="text-align:right"><button class="btn btn-sm" data-ed-evento="${esc(ev.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}</tbody></table>` : estadoVazio(icon('calendar'), 'Nenhum evento', 'Feriados, festivais religiosos e datas importantes aparecem aqui e alertam na sessão.')}</div>`,
      };

      // ---- Cards compactos do dashboard (grade 5 colunas) ----
      // Sem "+ Novo" no mini-card (dashboard = panorama): criar vive na seção expandida ("Ver tudo").
      const miniDetalhe = (chave, icone, titulo, arr, nomeFn, vazioTxt) => `
        <div class="card vg-mini">
          <div class="card-titulo"><h3>${icone} ${titulo} <span class="badge">${arr.length}</span></h3></div>
          <div class="vg-mini-corpo">${previewLinhas(arr, nomeFn, vazioTxt)}</div>
          <div class="vg-mini-acoes">
            <button class="btn btn-sm btn-ghost" data-vg-expandir="${chave}">Ver tudo</button>
          </div>
        </div>`;

      // Medalhões read-only (Salão da Guilda): agregados leves, sem commit.
      const pcsTodos = c.personagens || [];
      const nivelMedio = pcsTodos.length
        ? Math.round(pcsTodos.reduce((s, p) => s + (p.classes || []).reduce((a, e2) => a + (e2.nivel || 1), 0), 0) / pcsTodos.length) : 0;
      const ouroGrupo = Math.floor(pcsTodos.reduce((s, p) => {
        const mo = p.moedas || {};
        return s + (mo.po || 0) + (mo.pl || 0) * 10 + (mo.pp || 0) / 10 + (mo.pe || 0) / 2 + (mo.pc || 0) / 100;
      }, 0));
      // KPIs clicáveis: cada medalhão navega para a tab correspondente (via bindNav [data-nav]).
      const medalhao = (ico, v, r, nav) => `<div class="medalhao"${nav ? ` role="button" tabindex="0" data-nav="${nav}" style="cursor:pointer" title="Ir para ${esc(r)}"` : ''}><span class="ico-kpi">${ico}</span><div class="num">${v}</div><div class="rot">${r}</div></div>`;

      el.innerHTML = `
        <div class="card proclamacao">
          <div class="procl-selos">
            <span class="badge badge-selo">Campanha ativa</span>
            <span class="badge badge-acento">Sessão ${parseInt(c.meta.sessaoAtual, 10) || 0}</span>
          </div>
          <input type="text" id="vg-nome" class="procl-nome" value="${esc(c.meta.nome || '')}" placeholder="A Maldição de Vharzum" aria-label="Nome da campanha" title="Nome da campanha — clique para editar">
          <hr class="procl-regua">
          <input type="text" id="vg-premissa" class="procl-premissa" value="${esc(c.meta.premissa || '')}" placeholder="1–2 frases que resumem a campanha" aria-label="Premissa" style="width:100%;border:none;background:transparent;padding:0;font-family:inherit">
          <div class="vg-meta-strip">
            <span class="meta-cal">${icon('calendar')}</span>
            <div class="cal-ctrl">
              <button class="btn btn-sm btn-ghost" id="vg-recuar-1" aria-label="Recuar um dia" title="Recuar um dia">◀</button>
              <label class="cal-campo">Dia <input type="number" id="vg-dia" min="1" value="${parseInt(cal.dia, 10) || 1}" style="width:56px"></label>
              <label class="cal-campo">Mês <select id="vg-mes" style="width:auto">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((mn) => `<option value="${mn}" ${(parseInt(cal.mes, 10) || 1) === mn ? 'selected' : ''}>${mn}</option>`).join('')}</select></label>
              <label class="cal-campo">Ano <input type="number" id="vg-ano" value="${parseInt(cal.ano, 10) || 1490}" style="width:74px"><span class="cal-era">CV</span></label>
              <button class="btn btn-sm btn-ghost" id="vg-avancar-1" aria-label="Avançar um dia" title="Avança o calendário e verifica prazos de missões ativas">▶</button>
            </div>
            <label class="cal-campo" title="Número da sessão em andamento">Sessão <input type="number" id="vg-sessao" min="0" value="${parseInt(c.meta.sessaoAtual, 10) || 0}" style="width:52px"></label>
            <span class="espaco"></span>
            <button class="btn btn-sm btn-primary" id="vg-gerar-aventura" title="Gera uma aventura (escolha o nível N1–N5) e insere na campanha">${icon('sparkle')} Gerar aventura</button>
          </div>
        </div>
        <div class="medalhoes medalhoes-5" id="vg-medalhoes">
          ${medalhao(icon('wizard'), pcsTodos.length, 'Personagens', 'sessao')}
          ${medalhao(icon('scroll'), parseInt(c.meta.sessaoAtual, 10) || 0, 'Sessão', 'sessao')}
          ${medalhao(icon('sword'), nivelMedio || '—', 'Nível médio', 'sessao')}
          ${medalhao(icon('moon'), parseInt(cal.dia, 10) || 1, 'Dia in-game', 'cronica')}
          ${medalhao(icon('coin'), ouroGrupo.toLocaleString('pt-BR'), 'Ouro do grupo', 'mundoHub')}
        </div>
        <div class="linha" style="gap:var(--sp-2);margin-top:var(--sp-3);flex-wrap:wrap" id="vg-rapidas">
          <span class="rotulo-bloco" style="margin:0">⚡ Rápidas</span>
          <button class="btn btn-sm" data-nav="ferramentas">${icon('mask')} NPC relâmpago</button>
          <button class="btn btn-sm" data-nav="ferramentas">${icon('coin')} Loot</button>
          <button class="btn btn-sm" data-nav="ferramentas">${icon('rumor')} Rumor</button>
          <span class="espaco"></span>
          <button class="btn btn-sm btn-ghost" data-nav="ferramentas">${icon('tools')} Todas as ferramentas →</button>
        </div>
        <div class="cab-secao">O Grupo</div>
        <div class="grid-3 vg-dashboard">
          ${pcsHtml}
          ${missoesHtml}
          ${prepHtml}
        </div>
        <div class="cab-secao" style="margin-top:var(--sp-4)">Registro</div>
        <div class="grid-3 vg-dashboard">
          ${diarioHtml}
          ${miniDetalhe('tesouro', icon('coin'), 'Tesouro', c.tesouro || [], (t) => t.nome, 'Cofre vazio.', 'data-vg-novo="tesouro"')}
          ${miniDetalhe('eventos', icon('calendar'), 'Eventos', eventos, (ev) => ev.titulo, 'Nenhum evento.', 'data-vg-novo="eventos"')}
        </div>
        <div class="cab-secao" style="margin-top:var(--sp-4)">O Mundo</div>
        <div class="grid-4 vg-dashboard">
          ${miniDetalhe('faccoes', icon('banner'), 'Facções', c.faccoes || [], (f) => f.nome, 'Nenhuma facção.', 'data-vg-novo="faccoes"')}
          ${miniDetalhe('locais', icon('pin'), 'Locais', c.locais || [], (l) => l.nome, 'Nenhum local.', 'data-vg-novo="locais"')}
          ${miniDetalhe('panteao', icon('deity'), 'Panteão', c.deidades || [], (d2) => d2.nome, 'Nenhuma divindade.', 'data-vg-novo="panteao"')}
          ${miniDetalhe('assentamentos', icon('village'), 'Assentamentos', c.assentamentos || [], (a) => a.nome, 'Nenhum assentamento.', 'data-vg-novo="assentamentos"')}
        </div>
        ${secaoExpandida && secoesFull[secaoExpandida] ? `<div class="vg-secao-full" id="vg-secao-full">${secoesFull[secaoExpandida]}</div>` : ''}`;

      bindVisaoGeral(el, App);
    },
  };

  function bindVisaoGeral(el, App) {
    const { esc } = U();
    bindNav(el, App);

    const commitCampo = (id, rotulo, aplicar) => {
      const inp = el.querySelector(id);
      if (inp) inp.onchange = () => App.commit(rotulo, (c) => aplicar(c, inp.value));
    };
    commitCampo('#vg-nome', 'Renomear campanha', (c, v) => { c.meta.nome = v.trim() || 'Campanha sem nome'; });
    commitCampo('#vg-premissa', 'Editar premissa', (c, v) => { c.meta.premissa = v.trim(); });
    commitCampo('#vg-sessao', 'Ajustar sessão atual', (c, v) => { c.meta.sessaoAtual = Math.max(0, parseInt(v, 10) || 0); });
    commitCampo('#vg-prep', 'Editar notas de prep', (c, v) => { c.meta.prepNotas = v; });
    const commitCal = (id, chave) => commitCampo(id, 'Ajustar calendário', (c, v) => {
      c.meta.calendario = c.meta.calendario || { dia: 1, mes: 1, ano: 1490, notas: '' };
      c.meta.calendario[chave] = parseInt(v, 10) || c.meta.calendario[chave];
    });
    commitCal('#vg-dia', 'dia'); commitCal('#vg-mes', 'mes'); commitCal('#vg-ano', 'ano');

    // PCs clicáveis → ficha.
    el.querySelectorAll('[data-pc]').forEach((b) => {
      b.onclick = () => { App.state.pcAtualId = b.dataset.pc; App.navegar('ficha', { sub: 'combate' }); };
    });

    // Dashboard: "Ver tudo" expande a seção full-width; "Recolher" fecha.
    el.querySelectorAll('[data-vg-expandir]').forEach((b) => {
      b.onclick = () => { secaoExpandida = b.dataset.vgExpandir; App.renderConteudo(); const fs = document.getElementById('vg-secao-full'); if (fs) fs.scrollIntoView({ block: 'start' }); };
    });
    el.querySelectorAll('[data-vg-recolher]').forEach((b) => { b.onclick = () => { secaoExpandida = null; App.renderConteudo(); }; });

    // "+ Novo" (tanto do card compacto quanto do cabeçalho da seção expandida) → abre o editor.
    const EDITOR_SECAO = { faccoes: editorFaccao, locais: editorLocal, panteao: editorDeidade, assentamentos: editorAssentamento, tesouro: editorTesouro, eventos: editorEvento };
    el.querySelectorAll('[data-vg-novo]').forEach((b) => { b.onclick = () => { const fn = EDITOR_SECAO[b.dataset.vgNovo]; if (fn) fn(App, null); }; });

    // CRUD facções / locais / tesouro / panteão / assentamentos / eventos (dentro da seção expandida).
    const bindBtn = (sel, fn) => { const b = el.querySelector(sel); if (b) b.onclick = fn; };
    bindBtn('#vg-avancar-1', () => avancarDias(App, 1));
    bindBtn('#vg-recuar-1', () => recuarDias(App, 1));
    el.querySelectorAll('[data-ed-faccao]').forEach((b) => { b.onclick = () => editorFaccao(App, b.dataset.edFaccao); });
    el.querySelectorAll('[data-ed-local]').forEach((b) => { b.onclick = () => editorLocal(App, b.dataset.edLocal); });
    el.querySelectorAll('[data-ed-tesouro]').forEach((b) => { b.onclick = () => editorTesouro(App, b.dataset.edTesouro); });
    el.querySelectorAll('[data-ed-deidade]').forEach((b) => { b.onclick = () => editorDeidade(App, b.dataset.edDeidade); });
    el.querySelectorAll('[data-ed-assentamento]').forEach((b) => { b.onclick = () => editorAssentamento(App, b.dataset.edAssentamento); });
    el.querySelectorAll('[data-ed-evento]').forEach((b) => { b.onclick = () => editorEvento(App, b.dataset.edEvento); });
    bindBtn('#vg-gerar-aventura', () => abrirNivelAventura(App)); // Exportar mundo migrou p/ o hero do Mundo
  }

  // Recuar o calendário em n dias (o avançar/avancarDias só vai p/ frente).
  function recuarDias(App, n) {
    if (!n || n < 1) return;
    App.commit(`Recuar ${n} dia${n > 1 ? 's' : ''}`, (c) => {
      const cal = c.meta.calendario = c.meta.calendario || { dia: 1, mes: 1, ano: 1490, notas: '', eventos: [] };
      let abs = Math.max(1, diaAbsoluto(cal) - n);
      cal.ano = Math.floor((abs - 1) / 360);
      const resto = ((abs - 1) % 360) + 1;
      cal.mes = Math.floor((resto - 1) / 30) + 1;
      cal.dia = ((resto - 1) % 30) + 1;
    });
    App.toast(`${icon('calendar')} O calendário recuou ${n} dia${n > 1 ? 's' : ''}.`, '');
  }

  // ✦ Gerar aventura — seletor de nível N1–N5. N1–N2 sorteiam encontros CURADOS
  // (offline); N3–N5 geram por IA em 2 passes (fallback offline) e populam o Mundo.
  // A geração vive em g.DND.roteiroGen (gerador.js); o resultado cai no Roteiro.
  const NIVEIS_AVENTURA = [
    ['N1', 'Encontro', '1 combate pronto, curado offline (1–3 nós).'],
    ['N2', 'Encontro+', 'Combate com mini-chefe e recuo (3–6 nós).'],
    ['N3', 'NPC & evento', 'Gancho com NPC e um evento; popula o Mundo (4–8 nós).'],
    ['N4', 'Início de aventura', 'Ramificações e elenco — SEM final (10–20 nós).'],
    ['N5', 'Aventura completa', 'Arcos encadeados com clímax e finais (30–50 nós).'],
  ];
  function abrirNivelAventura(App) {
    const { esc } = U();
    App.modal(`
      <div class="modal-titulo"><h2>${icon('sparkle')} Gerar aventura</h2></div>
      <p class="ajuda-inline" style="margin:0 0 var(--sp-3)">Escolha a escala. Tudo vira um grafo no <b>Roteiro</b>; N3+ também criam NPCs, locais e missões no Mundo. N3–N5 usam IA quando ativa (2 passes) — senão, o gerador offline.</p>
      <label class="campo"><span class="rotulo">Tema / tom (opcional — guia a geração)</span>
        <input type="text" id="av-tema" placeholder="ex.: horror gótico numa vila costeira"></label>
      <div class="coluna" style="gap:var(--sp-2)">
        ${NIVEIS_AVENTURA.map(([n, tit, desc]) => `<button class="btn wz-item" data-nivel-av="${n}" style="text-align:left;width:100%"><b>${n} · ${esc(tit)}</b><span class="wz-item-sub">${esc(desc)}</span></button>`).join('')}
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)"><button class="btn" onclick="App.fecharModal()">Cancelar</button></div>`, (m) => {
      m.querySelectorAll('[data-nivel-av]').forEach((b) => {
        b.onclick = () => {
          const tema = (m.querySelector('#av-tema').value || '').trim();
          App.fecharModal();
          if (g.DND.roteiroGen) {
            Promise.resolve(g.DND.roteiroGen.gerar(App, b.dataset.nivelAv, { tema })).catch((e) => App.toast('Falha ao gerar: ' + e.message, 'erro'));
          } else if (g.DND.aventura) g.DND.aventura.abrir(App);
        };
      });
    });
  }

  // ---- Editor de evento do calendário (roadmap #7) ----
  function editorEvento(App, id) {
    secaoExpandida = 'eventos';
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    const cal = c.meta.calendario = c.meta.calendario || { dia: 1, mes: 1, ano: 1490, notas: '', eventos: [] };
    cal.eventos = cal.eventos || [];
    const orig = id ? cal.eventos.find((e) => e.id === id) : null;
    const d = orig ? S.deepClone(orig) : { id: null, dia: parseInt(cal.dia, 10) || 1, mes: parseInt(cal.mes, 10) || 1, titulo: '', deidadeId: null, recorrente: true, notas: '' };
    App.drawer(orig ? 'Editar evento' : 'Novo evento', `
      ${campo('Título', `<input type="text" id="ev-titulo" value="${esc(d.titulo)}" placeholder="Festival da Colheita">`)}
      <div class="grid-2">
        ${campo('Dia', `<input type="number" id="ev-dia" min="1" max="30" value="${d.dia}">`)}
        ${campo('Mês', `<input type="number" id="ev-mes" min="1" max="12" value="${d.mes}">`)}
      </div>
      ${campo('Divindade associada', `<select id="ev-deidade">${opcoesSelect(c.deidades, d.deidadeId, '— nenhuma —')}</select>`, null)}
      <label class="linha" style="gap:var(--sp-2)"><input type="checkbox" id="ev-recorrente" ${d.recorrente ? 'checked' : ''}> Recorrente (todo ano) ${tip('Eventos recorrentes aparecem nos alertas "próximos" a cada ano do calendário.')}</label>
      ${campo('Notas', `<textarea id="ev-notas" rows="3">${esc(d.notas)}</textarea>`)}
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="ev-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="ev-salvar">Salvar</button></span>
      </div>`, (dr) => {
      dr.querySelector('#ev-salvar').onclick = () => {
        const titulo = dr.querySelector('#ev-titulo').value.trim();
        if (!titulo) { App.toast('Dê um título ao evento.', 'erro'); return; }
        d.titulo = titulo;
        d.dia = Math.max(1, Math.min(30, parseInt(dr.querySelector('#ev-dia').value, 10) || 1));
        d.mes = Math.max(1, Math.min(12, parseInt(dr.querySelector('#ev-mes').value, 10) || 1));
        d.deidadeId = dr.querySelector('#ev-deidade').value || null;
        d.recorrente = dr.querySelector('#ev-recorrente').checked;
        d.notas = dr.querySelector('#ev-notas').value;
        App.commit(orig ? 'Editar evento' : 'Criar evento', (c2) => {
          const cc = c2.meta.calendario = c2.meta.calendario || { dia: 1, mes: 1, ano: 1490, notas: '', eventos: [] };
          cc.eventos = cc.eventos || [];
          if (orig) { const i = cc.eventos.findIndex((e) => e.id === d.id); if (i >= 0) cc.eventos[i] = d; }
          else { d.id = S.uid('ev'); cc.eventos.push(d); }
        });
        App.fecharDrawer();
        App.toast('Evento salvo.', 'ok');
      };
      const ap = dr.querySelector('#ev-apagar');
      if (ap) ap.onclick = () => App.confirmar('Apagar evento', `Apagar "${d.titulo}"?`, () => {
        App.commit('Apagar evento', (c2) => {
          const cc = c2.meta.calendario; if (cc && cc.eventos) cc.eventos = cc.eventos.filter((e) => e.id !== d.id);
        });
        App.fecharDrawer();
      }, 'Sim, apagar');
    });
  }

  // ---- Exportar Mundo (roadmap #5): documento imprimível/baixável ----
  function compilarMundo(c, incluirSegredos) {
    const { esc } = U();
    const vis = (arr) => (arr || []).filter((x) => incluirSegredos || !x.mestreOnly);
    const nome = (lista, id) => esc(nomePorId(lista, id) || '—');
    const secao = (titulo, itens, fn) => itens.length
      ? `<h2>${esc(titulo)}</h2>${itens.map(fn).join('')}` : '';
    let html = `<h1>${esc(c.meta.nome || 'Mundo')}</h1>`;
    if (c.meta.premissa) html += `<p><i>${esc(c.meta.premissa)}</i></p>`;
    html += secao('Divindades', vis(c.deidades), (d) => `<div style="break-inside:avoid;margin-bottom:var(--sp-2)"><b>${esc(d.nome)}</b>${d.titulos ? ' — ' + esc(d.titulos) : ''}<br>
      <span style="font-size:.9em">${esc(d.tipo || '')} · ${esc(d.alinhamento || '')} · Domínios: ${esc((d.dominios || []).join(', ') || '—')}</span>
      ${d.simbolo ? `<br><span style="font-size:.9em">Símbolo: ${esc(d.simbolo)}</span>` : ''}
      ${d.descricao ? `<br>${esc(d.descricao)}` : ''}</div>`);
    html += secao('Facções', vis(c.faccoes), (f) => `<div style="break-inside:avoid;margin-bottom:var(--sp-2)"><b>${esc(f.nome)}</b> <span style="font-size:.9em">(${esc(f.tipo || 'facção')})</span><br>
      <span style="font-size:.9em">${esc(f.objetivo || '')}</span></div>`);
    html += secao('Assentamentos', vis(c.assentamentos), (a) => `<div style="break-inside:avoid;margin-bottom:var(--sp-2)"><b>${esc(a.nome)}</b> <span style="font-size:.9em">(${esc(a.tipo || '')}${a.demografia && a.demografia.populacao ? ', pop. ' + esc(a.demografia.populacao) : ''})</span>
      ${a.descricao ? `<br>${esc(a.descricao)}` : ''}
      ${a.governo ? `<br><span style="font-size:.9em">Governo: ${esc(a.governo.tipo || '')}</span>` : ''}</div>`);
    html += secao('Locais', vis(c.locais), (l) => `<div style="break-inside:avoid;margin-bottom:var(--sp-2)"><b>${esc(l.nome)}</b>${l.descricao ? ' — ' + esc(l.descricao) : ''}</div>`);
    html += secao('Personagens notáveis (NPCs)', vis(c.npcs), (n) => `<div style="break-inside:avoid;margin-bottom:var(--sp-2)"><b>${esc(n.nome)}</b>${n.papel ? ' — ' + esc(n.papel) : ''}
      ${n.faccaoId ? ` · ${nome(c.faccoes, n.faccaoId)}` : ''}${n.localId ? ` · ${nome(c.locais, n.localId)}` : ''}</div>`);
    html += `<p style="margin-top:var(--sp-4);font-size:.75em;color:#666">Gerado pelo Grimório · Regras SRD 5.1 (CC-BY-4.0).</p>`;
    return html;
  }
  function compilarMundoMd(c, incluirSegredos) {
    const vis = (arr) => (arr || []).filter((x) => incluirSegredos || !x.mestreOnly);
    const nm = (lista, id) => nomePorId(lista, id) || '—';
    let md = `# ${c.meta.nome || 'Mundo'}\n\n`;
    if (c.meta.premissa) md += `_${c.meta.premissa}_\n\n`;
    const sec = (t, itens, fn) => { if (itens.length) { md += `## ${t}\n\n`; itens.forEach((x) => { md += fn(x) + '\n'; }); md += '\n'; } };
    sec('Divindades', vis(c.deidades), (d) => `- **${d.nome}**${d.titulos ? ' — ' + d.titulos : ''} (${d.tipo || ''}, ${d.alinhamento || ''}) — Domínios: ${(d.dominios || []).join(', ') || '—'}${d.descricao ? '\n  ' + d.descricao : ''}`);
    sec('Facções', vis(c.faccoes), (f) => `- **${f.nome}** (${f.tipo || 'facção'}) — ${f.objetivo || ''}`);
    sec('Assentamentos', vis(c.assentamentos), (a) => `- **${a.nome}** (${a.tipo || ''}${a.demografia && a.demografia.populacao ? ', pop. ' + a.demografia.populacao : ''})${a.descricao ? ' — ' + a.descricao : ''}`);
    sec('Locais', vis(c.locais), (l) => `- **${l.nome}**${l.descricao ? ' — ' + l.descricao : ''}`);
    sec('NPCs', vis(c.npcs), (n) => `- **${n.nome}**${n.papel ? ' — ' + n.papel : ''}${n.faccaoId ? ' · ' + nm(c.faccoes, n.faccaoId) : ''}`);
    md += `\n---\nGerado pelo Grimório · SRD 5.1 (CC-BY-4.0).\n`;
    return md;
  }
  function exportarMundo(App) {
    const { esc } = U();
    const c = App.state.campanha;
    App.modal(`
      <div class="modal-titulo"><h2>${icon('world')} Exportar mundo</h2></div>
      <p>Compila divindades, facções, assentamentos, locais e NPCs num documento. A versão do jogador omite tudo marcado como "somente mestre".</p>
      <div class="coluna" style="gap:var(--sp-2)">
        <button class="btn btn-primary" data-exp="print-jogador">${icon('print')} Imprimir / PDF — versão do jogador</button>
        <button class="btn" data-exp="print-mestre">${icon('print')} Imprimir / PDF — versão completa (mestre)</button>
        <button class="btn" data-exp="md-jogador">⬇ Baixar Markdown — versão do jogador</button>
        <button class="btn" data-exp="md-mestre">⬇ Baixar Markdown — versão completa</button>
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)"><button class="btn btn-ghost" onclick="App.fecharModal()">Fechar</button></div>`, (m) => {
      const doPrint = (segredos) => {
        const antigo = document.getElementById('mundo-print');
        if (antigo) antigo.remove();
        const div = document.createElement('div');
        div.id = 'mundo-print';
        div.className = 'so-imprimir print-ficha';
        div.innerHTML = compilarMundo(c, segredos);
        document.body.appendChild(div);
        App.fecharModal();
        setTimeout(() => { window.print(); setTimeout(() => div.remove(), 500); }, 60);
      };
      const doMd = (segredos) => {
        const md = compilarMundoMd(c, segredos);
        const nome = (c.meta.nome || 'mundo').replace(/[^\w\-]+/g, '_') + (segredos ? '_completo' : '_jogadores') + '.md';
        U().baixarArquivo(nome, md, 'text/markdown');
        App.fecharModal();
        App.toast('Mundo exportado em Markdown.', 'ok');
      };
      m.querySelector('[data-exp="print-jogador"]').onclick = () => doPrint(false);
      m.querySelector('[data-exp="print-mestre"]').onclick = () => doPrint(true);
      m.querySelector('[data-exp="md-jogador"]').onclick = () => doMd(false);
      m.querySelector('[data-exp="md-mestre"]').onclick = () => doMd(true);
    });
  }

  // ---- Editores em drawer: facção / local / tesouro ----

  function editorFaccao(App, id) {
    secaoExpandida = 'faccoes';
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    const orig = id ? (c.faccoes || []).find((f) => f.id === id) : null;
    const d = orig ? S.deepClone(orig) : { id: null, nome: '', objetivo: '', atitude: 'neutra', tipo: 'guilda', poder: { influencia: 50, recursos: 'modesto', alcance: 'local' }, hierarquia: [], reputacao: {}, deidadeId: null, localBaseId: null, notas: '' };
    d.poder = d.poder || { influencia: 50, recursos: 'modesto', alcance: 'local' };
    d.hierarquia = d.hierarquia || [];
    d.reputacao = d.reputacao || {};
    App.drawer(orig ? 'Editar facção' : 'Nova facção', `
      ${campo('Nome', `<input type="text" id="fc-nome" value="${esc(d.nome)}" placeholder="Guilda das Sombras">`)}
      <div class="grid-2">
        ${campo('Tipo', `<select id="fc-tipo">${TIPOS_FACAO.map((t) => `<option value="${t.id}"${(d.tipo||'guilda') === t.id ? ' selected' : ''}>${t.rotulo}</option>`).join('')}</select>`)}
        ${campo('Atitude com o grupo', `<select id="fc-atitude">${ATITUDES.map((a) => `<option value="${a.id}"${d.atitude === a.id ? ' selected' : ''}>${a.rotulo}</option>`).join('')}</select>`)}
      </div>
      ${campo('Objetivo', `<input type="text" id="fc-objetivo" value="${esc(d.objetivo)}" placeholder="Controlar o contrabando do porto">`)}
      <div class="card"><h3>Poder e Influência ${tip('Métrica de poder da facção (só o mestre vê).')}</h3>
        <div class="grid-3">
          ${campo('Influência', `<input type="range" id="fc-influencia" min="0" max="100" value="${parseInt(d.poder.influencia, 10) || 50}" style="width:100%"><span id="fc-influencia-val" style="text-align:center">${parseInt(d.poder.influencia, 10) || 50}</span>`)}
          ${campo('Recursos', `<select id="fc-recursos"><option value="pobre"${d.poder.recursos === 'pobre' ? ' selected' : ''}>Pobre</option><option value="modesto"${d.poder.recursos === 'modesto' ? ' selected' : ''}>Modesto</option><option value="rico"${d.poder.recursos === 'rico' ? ' selected' : ''}>Rico</option><option value="imenso"${d.poder.recursos === 'imenso' ? ' selected' : ''}>Imenso</option></select>`)}
          ${campo('Alcance', `<select id="fc-alcance">${ALCANCE_PODER.map((a) => `<option value="${a.id}"${d.poder.alcance === a.id ? ' selected' : ''}>${a.rotulo}</option>`).join('')}</select>`)}
        </div>
      </div>
      <div class="grid-2">
        ${campo('Divindade patrona', `<select id="fc-deidade">${opcoesSelect(c.deidades, d.deidadeId, '— nenhuma —')}</select>`)}
        ${campo('Base/QG', `<select id="fc-base">${opcoesSelect(c.locais, d.localBaseId, '— nenhum —')}</select>`)}
      </div>
      <div class="card"><h3>Hierarquia (títulos) ${tip('Os postos dentro da facção, do mais baixo ao mais alto.')}</h3>
        <div id="fc-hierarquia"></div>
        <button class="btn btn-sm" id="fc-add-post">${icon('plus')} Adicionar título</button>
      </div>
      ${orig ? `<div class="card"><h3>Membros ${tip('NPCs vinculados a esta facção. Vincule pela ficha de cada NPC (campo Facção).')}</h3>
        ${(() => { const mem = (c.npcs || []).filter((n) => n.faccaoId === orig.id); return mem.length
          ? '<div class="linha" style="flex-wrap:wrap;gap:var(--sp-2)">' + mem.map((n) => `<span class="badge">${esc(n.nome || '(sem nome)')}${n.papel ? ' · ' + esc(n.papel) : ''}</span>`).join('') + '</div>'
          : '<p class="ajuda-inline">Nenhum NPC vinculado ainda.</p>'; })()}
      </div>` : ''}
      <div class="card"><h3>Reputação dos personagens ${tip('Quão bem cada PC é visto pela facção, de -100 (inimigo jurado) a +100 (aliado de confiança).')}</h3>
        ${(c.personagens || []).length
          ? `<div id="fc-reputacao"></div>`
          : '<p class="ajuda-inline">Adicione personagens ao grupo para registrar reputação.</p>'}
      </div>
      ${campo('Notas', `<textarea id="fc-notas" rows="4">${esc(d.notas)}</textarea>`)}
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="fc-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="fc-salvar">Salvar</button></span>
      </div>`, (dr) => {
      // Range influência
      var infRange = dr.querySelector('#fc-influencia');
      var infVal = dr.querySelector('#fc-influencia-val');
      if (infRange && infVal) {
        infRange.oninput = function () { infVal.textContent = infRange.value; };
      }

      // Hierarquia
      var pintarHierarquia = function () {
        var box = dr.querySelector('#fc-hierarquia');
        if (!box) return;
        box.innerHTML = d.hierarquia.map(function (h, i) {
          return '<div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2);align-items:center">' +
            '<span class="badge">' + (i + 1) + '</span>' +
            '<input type="text" data-hierarquia-nome="' + i + '" value="' + esc(h.nome || '') + '" placeholder="Título do posto" style="flex:1">' +
            '<button class="btn btn-sm btn-ghost" data-hierarquia-rm="' + i + '" aria-label="Remover posto">' + icon('close') + '</button></div>';
        }).join('') || '<p class="ajuda-inline">Nenhum posto definido.</p>';
        box.querySelectorAll('[data-hierarquia-nome]').forEach(function (inp) {
          inp.oninput = function () { d.hierarquia[+inp.dataset.hierarquiaNome].nome = inp.value; };
        });
        box.querySelectorAll('[data-hierarquia-rm]').forEach(function (b) {
          b.onclick = function () { d.hierarquia.splice(+b.dataset.hierarquiaRm, 1); pintarHierarquia(); };
        });
      };
      pintarHierarquia();
      var addPost = dr.querySelector('#fc-add-post');
      if (addPost) addPost.onclick = function () { d.hierarquia.push({ nome: '' }); pintarHierarquia(); };

      // Reputação por personagem
      var repBox = dr.querySelector('#fc-reputacao');
      if (repBox) {
        var pcs = c.personagens || [];
        var rotuloRep = function (v) {
          v = +v || 0;
          if (v <= -60) return 'Inimigo jurado'; if (v <= -20) return 'Hostil';
          if (v < 20) return 'Neutro'; if (v < 60) return 'Amigável'; return 'Aliado';
        };
        repBox.innerHTML = pcs.map(function (pc) {
          var v = parseInt(d.reputacao[pc.id], 10) || 0;
          return '<div style="margin-bottom:var(--sp-3)"><div class="linha" style="justify-content:space-between">' +
            '<span>' + esc((pc.identidade && pc.identidade.nome) || '(sem nome)') + '</span>' +
            '<span class="badge" data-rep-lbl="' + esc(pc.id) + '">' + v + ' · ' + rotuloRep(v) + '</span></div>' +
            '<input type="range" min="-100" max="100" step="5" value="' + v + '" data-rep="' + esc(pc.id) + '" style="width:100%"></div>';
        }).join('');
        repBox.querySelectorAll('[data-rep]').forEach(function (r) {
          r.oninput = function () {
            d.reputacao[r.dataset.rep] = parseInt(r.value, 10) || 0;
            var lbl = repBox.querySelector('[data-rep-lbl="' + r.dataset.rep + '"]');
            if (lbl) lbl.textContent = r.value + ' · ' + rotuloRep(r.value);
          };
        });
      }

      dr.querySelector('#fc-salvar').onclick = () => {
        const nome = dr.querySelector('#fc-nome').value.trim();
        if (!nome) { App.toast('Dê um nome à facção.', 'erro'); return; }
        d.nome = nome;
        d.tipo = dr.querySelector('#fc-tipo').value;
        d.objetivo = dr.querySelector('#fc-objetivo').value.trim();
        d.atitude = dr.querySelector('#fc-atitude').value;
        d.poder.influencia = parseInt(dr.querySelector('#fc-influencia').value, 10) || 50;
        d.poder.recursos = dr.querySelector('#fc-recursos').value;
        d.poder.alcance = dr.querySelector('#fc-alcance').value;
        d.deidadeId = dr.querySelector('#fc-deidade').value || null;
        d.localBaseId = dr.querySelector('#fc-base').value || null;
        d.hierarquia = d.hierarquia.filter(function (h) { return h.nome.trim(); });
        d.notas = dr.querySelector('#fc-notas').value;
        App.commit(orig ? 'Editar facção' : 'Criar facção', (c2) => {
          c2.faccoes = c2.faccoes || [];
          if (orig) { const i = c2.faccoes.findIndex((f) => f.id === d.id); if (i >= 0) c2.faccoes[i] = d; }
          else { d.id = S.uid('fac'); c2.faccoes.push(d); }
        });
        App.fecharDrawer();
        App.toast('Facção salva.', 'ok');
      };
      const ap = dr.querySelector('#fc-apagar');
      if (ap) ap.onclick = () => App.confirmar('Apagar facção', `Apagar "${d.nome}"? NPCs vinculados perdem a facção.`, () => {
        App.commit('Apagar facção', (c2) => {
          c2.faccoes = (c2.faccoes || []).filter((f) => f.id !== d.id);
          (c2.npcs || []).forEach((n) => { if (n.faccaoId === d.id) n.faccaoId = null; });
        });
        App.fecharDrawer();
        App.toast('Facção apagada.', 'ok');
      }, 'Sim, apagar');
    });
  }

  function editorLocal(App, id) {
    secaoExpandida = 'locais';
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    const orig = id ? (c.locais || []).find((l) => l.id === id) : null;
    const d = orig ? S.deepClone(orig) : S.novoLocal();
    // Vínculos reversos (integração): tudo que aponta para este local, como chips clicáveis.
    const ER = g.DND.entidades;
    const npcsAqui = orig ? (c.npcs || []).filter((n) => n.localId === orig.id) : [];
    const assentAqui = orig ? (c.assentamentos || []).filter((a) => a.localId === orig.id) : [];
    const missoesAqui = orig ? (c.missoes || []).filter((m) => m.localId === orig.id) : [];
    const chips = (tipo, arr) => (arr.length ? `<div class="ref-lista">${arr.map((x) => ER.refChip(tipo, x.id, c)).join('')}</div>` : '<span style="color:var(--ink-faint)">—</span>');
    App.drawer(orig ? 'Editar local' : 'Novo local', `
      ${campo('Nome', `<input type="text" id="lc-nome" value="${esc(d.nome)}" placeholder="Vila de Pedravau">`)}
      ${campo('Descrição', `<textarea id="lc-descricao" rows="3" placeholder="O que os heróis veem, ouvem e cheiram ao chegar">${esc(d.descricao)}</textarea>`)}
      ${campo('Mapa vinculado', `<select id="lc-mapa">${opcoesSelect(c.mapas, d.mapaId, '— sem mapa —')}</select>`, (c.mapas || []).length ? '' : 'Nenhum mapa criado ainda — crie um na aba Mapas.')}
      ${campo('Notas', `<textarea id="lc-notas" rows="3">${esc(d.notas)}</textarea>`)}
      ${orig ? `<div class="campo"><span class="rotulo">Neste local ${tip('Vínculos automáticos — clique para abrir a entidade.')}</span>
        <div style="display:grid;gap:var(--sp-2);font-size:.9rem;margin-top:var(--sp-1)">
          <div><b>Mapa:</b> ${d.mapaId ? ER.refChip('mapa', d.mapaId, c) : '<span style="color:var(--ink-faint)">— sem mapa —</span>'}</div>
          <div><b>NPCs:</b> ${chips('npc', npcsAqui)}</div>
          <div><b>Assentamentos:</b> ${chips('assentamento', assentAqui)}</div>
          <div><b>Missões:</b> ${chips('missao', missoesAqui)}</div>
        </div></div>` : ''}
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="lc-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="lc-salvar">Salvar</button></span>
      </div>`, (dr) => {
      dr.querySelector('#lc-salvar').onclick = () => {
        const nome = dr.querySelector('#lc-nome').value.trim();
        if (!nome) { App.toast('Dê um nome ao local.', 'erro'); return; }
        d.nome = nome;
        d.descricao = dr.querySelector('#lc-descricao').value;
        d.mapaId = dr.querySelector('#lc-mapa').value || null;
        d.notas = dr.querySelector('#lc-notas').value;
        App.commit(orig ? 'Editar local' : 'Criar local', (c2) => {
          c2.locais = c2.locais || [];
          if (orig) { const i = c2.locais.findIndex((l) => l.id === d.id); if (i >= 0) c2.locais[i] = d; }
          else { d.id = S.uid('loc'); c2.locais.push(d); }
        });
        App.fecharDrawer();
        App.toast('Local salvo.', 'ok');
      };
      const ap = dr.querySelector('#lc-apagar');
      if (ap) ap.onclick = () => App.confirmar('Apagar local', `Apagar "${d.nome}"? NPCs e missões vinculados perdem a referência.`, () => {
        App.commit('Apagar local', (c2) => {
          c2.locais = (c2.locais || []).filter((l) => l.id !== d.id);
          (c2.npcs || []).forEach((n) => { if (n.localId === d.id) n.localId = null; });
          (c2.missoes || []).forEach((m) => { if (m.localId === d.id) m.localId = null; });
        });
        App.fecharDrawer();
        App.toast('Local apagado.', 'ok');
      }, 'Sim, apagar');
    });
  }

  function editorTesouro(App, id) {
    secaoExpandida = 'tesouro';
    const { esc, campo } = U();
    const c = App.state.campanha;
    const orig = id ? (c.tesouro || []).find((t) => t.id === id) : null;
    const d = orig ? S.deepClone(orig) : { id: null, nome: '', valor: '', quem: '', notas: '' };
    App.drawer(orig ? 'Editar tesouro' : 'Novo tesouro', `
      ${campo('Item', `<input type="text" id="ts-nome" value="${esc(d.nome)}" placeholder="Espada longa +1">`)}
      ${campo('Valor', `<input type="text" id="ts-valor" value="${esc(d.valor)}" placeholder="500 PO">`)}
      ${campo('Com quem está', `<input type="text" id="ts-quem" value="${esc(d.quem)}" placeholder="Nome do PC ou 'no baú do grupo'" list="ts-pcs">
        <datalist id="ts-pcs">${(c.personagens || []).map((p) => `<option value="${esc(p.identidade.nome || '')}"></option>`).join('')}</datalist>`)}
      ${campo('Notas', `<textarea id="ts-notas" rows="3">${esc(d.notas)}</textarea>`)}
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="ts-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="ts-salvar">Salvar</button></span>
      </div>`, (dr) => {
      dr.querySelector('#ts-salvar').onclick = () => {
        const nome = dr.querySelector('#ts-nome').value.trim();
        if (!nome) { App.toast('Descreva o item.', 'erro'); return; }
        d.nome = nome;
        d.valor = dr.querySelector('#ts-valor').value.trim();
        d.quem = dr.querySelector('#ts-quem').value.trim();
        d.notas = dr.querySelector('#ts-notas').value;
        App.commit(orig ? 'Editar tesouro' : 'Registrar tesouro', (c2) => {
          c2.tesouro = c2.tesouro || [];
          if (orig) { const i = c2.tesouro.findIndex((t) => t.id === d.id); if (i >= 0) c2.tesouro[i] = d; }
          else { d.id = S.uid('tes'); c2.tesouro.push(d); }
        });
        App.fecharDrawer();
        App.toast('Tesouro salvo.', 'ok');
      };
      const ap = dr.querySelector('#ts-apagar');
      if (ap) ap.onclick = () => App.confirmar('Apagar tesouro', `Remover "${d.nome}" do registro?`, () => {
        App.commit('Apagar tesouro', (c2) => { c2.tesouro = (c2.tesouro || []).filter((t) => t.id !== d.id); });
        App.fecharDrawer();
        App.toast('Item removido.', 'ok');
      }, 'Sim, remover');
    });
  }

  // ---- Editor de divindade ----

  function editorDeidade(App, id) {
    secaoExpandida = 'panteao';
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    const orig = id ? (c.deidades || []).find((d2) => d2.id === id) : null;
    const d = orig ? S.deepClone(orig) : S.novaDeidade();
    d.dominios = d.dominios || [];
    d.aliados = d.aliados || [];
    d.rivais = d.rivais || [];

    App.drawer(orig ? 'Editar divindade' : 'Nova divindade', `
      ${campo('Nome', `<input type="text" id="de-nome" value="${esc(d.nome)}" placeholder="Kiri-Jolith">`)}
      ${campo('Títulos', `<input type="text" id="de-titulos" value="${esc(d.titulos)}" placeholder="Deus da Guerra, Senhor das Batalhas">`)}
      <div class="grid-2">
        ${campo('Alinhamento', `<select id="de-alinhamento">${(D().alinhamentos || []).map(function (a) { return '<option value="' + esc(a.id || a.nome) + '"' + (d.alinhamento === (a.id || a.nome) ? ' selected' : '') + '>' + esc(a.nome || a.id || '') + '</option>'; }).join('')}</select>`)}
        ${campo('Tipo', `<select id="de-tipo">${TIPO_DEIDADE.map(function (t) { return '<option value="' + t.id + '"' + (d.tipo === t.id ? ' selected' : '') + '>' + t.rotulo + '</option>'; }).join('')}</select>`)}
      </div>
      <label class="campo"><span class="rotulo">Domínios ${tip('Domínios divinos de Clérigo que esta divindade concede.')}</span>
        <div id="de-dominios" style="display:flex;flex-wrap:wrap;gap:var(--sp-2);margin-top:var(--sp-1)"></div></label>
      ${campo('Símbolo Sagrado', `<input type="text" id="de-simbolo" value="${esc(d.simbolo)}" placeholder="Caveira de lobo com chamas">`)}
      ${campo('Descrição', `<textarea id="de-descricao" rows="3" placeholder="Quem é, o que representa, como é retratado...">${esc(d.descricao)}</textarea>`)}
      ${campo('Áreas de Influência', `<input type="text" id="de-areas" value="${esc(d.areas)}" placeholder="Guerra, justiça, honra">`)}
      ${campo('Dogmas', `<textarea id="de-dogmas" rows="3" placeholder="O que seus seguidores acreditam e pregam">${esc(d.dogmas)}</textarea>`)}
      ${campo('Clero e Rituais', `<textarea id="de-clero" rows="3" placeholder="Como é adorado, rituais, templos">${esc(d.clero)}</textarea>`)}
      <div class="grid-2">
        ${campo('Aliados (ids)', `<input type="text" id="de-aliados" value="${esc((d.aliados || []).join(', '))}" placeholder="dea_xxx, dea_yyy">`)}
        ${campo('Rivais (ids)', `<input type="text" id="de-rivais" value="${esc((d.rivais || []).join(', '))}" placeholder="dea_zzz">`)}
      </div>
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="de-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="de-salvar">Salvar</button></span>
      </div>`, (dr) => {
      const pintarDominios = function () {
        var box = dr.querySelector('#de-dominios');
        box.innerHTML = DOMINIOS.map(function (dom) {
          var ativo = (d.dominios || []).indexOf(dom) >= 0;
          return '<label class="linha" style="gap:var(--sp-1);align-items:center;cursor:pointer;padding:4px 8px;border-radius:4px;background:' + (ativo ? 'var(--accent-bg,rgba(100,150,255,.12))' : 'var(--borda,rgba(128,128,128,.1))') + '">' +
            '<input type="checkbox" data-dom="' + esc(dom) + '" ' + (ativo ? 'checked' : '') + '>' + esc(dom) + '</label>';
        }).join('');
        box.querySelectorAll('[data-dom]').forEach(function (cb) {
          cb.onchange = function () {
            if (cb.checked) { if (d.dominios.indexOf(cb.dataset.dom) < 0) d.dominios.push(cb.dataset.dom); }
            else { d.dominios = d.dominios.filter(function (x) { return x !== cb.dataset.dom; }); }
            pintarDominios();
          };
        });
      };
      pintarDominios();

      dr.querySelector('#de-salvar').onclick = function () {
        var nome = dr.querySelector('#de-nome').value.trim();
        if (!nome) { App.toast('Dê um nome à divindade.', 'erro'); return; }
        d.nome = nome;
        d.titulos = dr.querySelector('#de-titulos').value.trim();
        d.alinhamento = dr.querySelector('#de-alinhamento').value;
        d.tipo = dr.querySelector('#de-tipo').value;
        d.simbolo = dr.querySelector('#de-simbolo').value.trim();
        d.descricao = dr.querySelector('#de-descricao').value;
        d.areas = dr.querySelector('#de-areas').value.trim();
        d.dogmas = dr.querySelector('#de-dogmas').value;
        d.clero = dr.querySelector('#de-clero').value;
        d.aliados = dr.querySelector('#de-aliados').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        d.rivais = dr.querySelector('#de-rivais').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        App.commit(orig ? 'Editar divindade' : 'Criar divindade', function (c2) {
          c2.deidades = c2.deidades || [];
          if (orig) { var i = c2.deidades.findIndex(function (x) { return x.id === d.id; }); if (i >= 0) c2.deidades[i] = d; }
          else { d.id = S.uid('dea'); c2.deidades.push(d); }
        });
        App.fecharDrawer();
        App.toast('Divindade salva.', 'ok');
      };
      var ap = dr.querySelector('#de-apagar');
      if (ap) ap.onclick = function () {
        App.confirmar('Apagar divindade', 'Apagar "' + d.nome + '"? NPCs vinculados perdem a referência.', function () {
          App.commit('Apagar divindade', function (c2) {
            c2.deidades = (c2.deidades || []).filter(function (x) { return x.id !== d.id; });
            (c2.npcs || []).forEach(function (n) { if (n.deidadeId === d.id) n.deidadeId = null; });
          });
          App.fecharDrawer();
          App.toast('Divindade apagada.', 'ok');
        }, 'Sim, apagar');
      };
    });
  }

  // ---- Editor de assentamento ----

  function editorAssentamento(App, id) {
    secaoExpandida = 'assentamentos';
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    const orig = id ? (c.assentamentos || []).find((a) => a.id === id) : null;
    const d = orig ? S.deepClone(orig) : S.novoAssentamento();
    d.governo = d.governo || { tipo: 'monarquia', liderId: null, corpoGovernante: [] };
    d.demografia = d.demografia || { populacao: '', racas: {} };
    d.economia = d.economia || { moeda: 'PO', recursos: [], guildas: [] };
    d.religiao = d.religiao || { deidadePrincipal: null, templos: [] };
    d.defesa = d.defesa || { guarda: '', milicia: '', muralhas: false };
    d.locaisImportantes = d.locaisImportantes || [];
    d.ganchos = d.ganchos || [];

    var lideres = (c.personagens || []).concat(c.npcs || []);

    App.drawer(orig ? 'Editar assentamento' : 'Novo assentamento', `
      ${campo('Nome', `<input type="text" id="as-nome" value="${esc(d.nome)}" placeholder="Vila de Pedravau">`)}
      <div class="grid-2">
        ${campo('Tipo', `<select id="as-tipo">${TIPOS_ASSENTAMENTO.map(function (t) { return '<option value="' + t.id + '"' + (d.tipo === t.id ? ' selected' : '') + '>' + t.rotulo + '</option>'; }).join('')}</select>`)}
        ${campo('Governo', `<select id="as-governo">${TIPOS_GOVERNO.map(function (t) { return '<option value="' + t.id + '"' + (d.governo.tipo === t.id ? ' selected' : '') + '>' + t.rotulo + '</option>'; }).join('')}</select>`)}
      </div>
      ${campo('Descrição', `<textarea id="as-descricao" rows="3" placeholder="Aspectos gerais do assentamento">${esc(d.descricao)}</textarea>`)}
      <div class="grid-2">
        ${campo('Líder', `<select id="as-lider">${opcoesSelect(lideres, d.governo.liderId, '— nenhum —', 'nome')}</select>`)}
        ${campo('População', `<input type="text" id="as-populacao" value="${esc(d.demografia.populacao)}" placeholder="1500">`)}
      </div>
      <div class="grid-2">
        ${campo('Moeda', `<input type="text" id="as-moeda" value="${esc(d.economia.moeda)}" placeholder="PO">`)}
        ${campo('Muralhas', `<select id="as-muralhas"><option value="">—</option><option value="sim"${d.defesa.muralhas ? ' selected' : ''}>Sim</option><option value="nao"${!d.defesa.muralhas ? ' selected' : ''}>Não</option></select>`)}
      </div>
      ${campo('Guarda', `<input type="text" id="as-guarda" value="${esc(d.defesa.guarda)}" placeholder="50 guardas">`)}
      ${campo('Milícia', `<input type="text" id="as-milicia" value="${esc(d.defesa.milicia)}" placeholder="200 em caso de guerra">`)}
      ${campo('Deidade Principal', `<select id="as-deidade">${opcoesSelect(c.deidades, d.religiao.deidadePrincipal, '— nenhuma —')}</select>`)}
      ${campo('Local (gazetteer)', `<select id="as-local">${opcoesSelect(c.locais, d.localId, '— nenhum —')}</select>`, 'Vincula o assentamento a um local — ele aparece no hub do local.')}
      ${campo('Locais Importantes', `<input type="text" id="as-locais" value="${esc((d.locaisImportantes || []).join(', '))}" placeholder="Taverna, templo, quartel">`)}
      ${campo('Ganchos de Aventura', `<textarea id="as-ganchos" rows="3" placeholder="Conflitos vivos: rixas, problemas, rumores">${esc((d.ganchos || []).join('\n'))}</textarea>`)}
      ${campo('Notas', `<textarea id="as-notas" rows="3">${esc(d.notas)}</textarea>`)}
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="as-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="as-salvar">Salvar</button></span>
      </div>`, (dr) => {
      dr.querySelector('#as-salvar').onclick = function () {
        var nome = dr.querySelector('#as-nome').value.trim();
        if (!nome) { App.toast('Dê um nome ao assentamento.', 'erro'); return; }
        d.nome = nome;
        d.tipo = dr.querySelector('#as-tipo').value;
        d.descricao = dr.querySelector('#as-descricao').value;
        d.governo.tipo = dr.querySelector('#as-governo').value;
        d.governo.liderId = dr.querySelector('#as-lider').value || null;
        d.demografia.populacao = dr.querySelector('#as-populacao').value.trim();
        d.economia.moeda = dr.querySelector('#as-moeda').value.trim();
        d.defesa.muralhas = dr.querySelector('#as-muralhas').value === 'sim';
        d.defesa.guarda = dr.querySelector('#as-guarda').value.trim();
        d.defesa.milicia = dr.querySelector('#as-milicia').value.trim();
        d.religiao.deidadePrincipal = dr.querySelector('#as-deidade').value || null;
        d.localId = dr.querySelector('#as-local').value || null;
        d.locaisImportantes = dr.querySelector('#as-locais').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        d.ganchos = dr.querySelector('#as-ganchos').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        d.notas = dr.querySelector('#as-notas').value;
        App.commit(orig ? 'Editar assentamento' : 'Criar assentamento', function (c2) {
          c2.assentamentos = c2.assentamentos || [];
          if (orig) { var i = c2.assentamentos.findIndex(function (x) { return x.id === d.id; }); if (i >= 0) c2.assentamentos[i] = d; }
          else { d.id = S.uid('set'); c2.assentamentos.push(d); }
        });
        App.fecharDrawer();
        App.toast('Assentamento salvo.', 'ok');
      };
      var ap = dr.querySelector('#as-apagar');
      if (ap) ap.onclick = function () {
        App.confirmar('Apagar assentamento', 'Apagar "' + d.nome + '"?', function () {
          App.commit('Apagar assentamento', function (c2) { c2.assentamentos = (c2.assentamentos || []).filter(function (x) { return x.id !== d.id; }); });
          App.fecharDrawer();
          App.toast('Assentamento apagado.', 'ok');
        }, 'Sim, apagar');
      };
    });
  }

  // =====================================================================
  // 2) NPCs — galeria com portraits, drawer de edição e grafo de relações
  // =====================================================================

  // NPCs foi FUNDIDO no hub Mundo (sub-aba). A tela segue registrada para render
  // direto (testes/estado antigo) — delega ao hub com sub='npcs'.
  g.DND.telas.npcs = {
    titulo: 'NPCs',
    render(el, App) {
      App.state.params = Object.assign({}, App.state.params, { sub: 'npcs' });
      g.DND.telas.mundo.render(el, App);
    },
  };

  function editorNpc(App, id) {
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    const orig = id ? (c.npcs || []).find((n) => n.id === id) : null;
    const d = orig ? S.deepClone(orig) : S.novoNpc();
    d.relacoes = d.relacoes || [];
    d.statBlock = d.statBlock || { ca: 10, pv: 4, deslocamento: '9 m', ataque: '' };
    const culturas = Object.keys((D().tabelas || {}).nomes || {});
    const outros = (c.npcs || []).filter((n) => n.id !== d.id);

    App.drawer(orig ? 'Editar NPC' : 'Novo NPC', `
      <div class="linha" style="align-items:center;gap:var(--sp-3)">
        <div id="np-portrait" aria-hidden="true">${portraitNpc(d, 96)}</div>
      </div>
      ${campo('Nome', `<div class="linha" style="gap:var(--sp-2)">
        <input type="text" id="np-nome" value="${esc(d.nome)}" placeholder="Nome do NPC" style="flex:1">
        <select id="np-cultura" aria-label="Cultura do nome" style="max-width:130px">${culturas.map((cu) => `<option value="${esc(cu)}"${cu === 'humano' ? ' selected' : ''}>${esc(cu)}</option>`).join('')}</select>
        <button class="btn btn-sm" id="np-gerar-nome" title="Gerar nome aleatório">${icon('d20', { label: 'Gerar nome aleatório' })}</button></div>`)}
      ${campo('Papel', `<input type="text" id="np-papel" value="${esc(d.papel)}" placeholder="Taverneiro, capitã da guarda, vilão...">`)}
      ${(g.DND.aiProvider && g.DND.aiProvider.configurada()) ? `<button type="button" class="btn btn-sm" id="np-gerar-completo" onclick="App.iaNpcCompleto()">${icon('sparkle')} Gerar completo (voz, segredos, aparência)</button>` : ''}
      <div class="grid-2">
        ${campo('Facção', `<select id="np-faccao">${opcoesSelect(c.faccoes, d.faccaoId, '— nenhuma —')}</select>`)}
        ${campo('Divindade', `<select id="np-deidade">${opcoesSelect(c.deidades, d.deidadeId, '— nenhuma —')}</select>`)}
      </div>
      <div class="grid-2">
        ${campo('Local', `<select id="np-local">${opcoesSelect(c.locais, d.localId, '— nenhum —')}</select>`)}
        <span></span>
      </div>
      <div class="card"><h3>Stat block enxuto ${tip('Só o essencial para improvisar: CA, PV, deslocamento e um ataque em texto.')}</h3>
        <div class="grid-2">
          ${campo('CA', `<input type="number" id="np-ca" min="1" value="${parseInt(d.statBlock.ca, 10) || 10}">`)}
          ${campo('PV', `<input type="number" id="np-pv" min="1" value="${parseInt(d.statBlock.pv, 10) || 4}">`)}
          ${campo('Deslocamento', `<input type="text" id="np-desloc" value="${esc(d.statBlock.deslocamento || '9 m')}">`)}
          ${campo('Ataque', `<input type="text" id="np-ataque" value="${esc(d.statBlock.ataque || '')}" placeholder="+4, 1d8+2 cortante">`)}
        </div>
      </div>
      <div class="card"><h3>Relações ${tip('Quem este NPC ama, odeia, serve ou chantageia. Aparece no grafo.')}</h3>
        <div id="np-rels"></div>
        <button class="btn btn-sm" id="np-add-rel" ${outros.length ? '' : 'disabled'}>${icon('plus')} Adicionar relação</button>
        ${outros.length ? '' : '<p class="ajuda-inline">Crie outros NPCs para poder relacioná-los.</p>'}
      </div>
      <label class="campo campo-ia"><span class="rotulo">Segredos <span class="badge">${icon('lock')} mestreOnly</span>${g.DND.aiUI ? g.DND.aiUI.botao({ rotulo: 'Gerar', onclick: "App.iaNpcCampo('segredos')" }) : ''}</span>
        <textarea id="np-segredos" rows="3" placeholder="O que ninguém pode saber... ainda">${esc(d.segredos || '')}</textarea></label>
      <label class="campo campo-ia"><span class="rotulo">Notas de voz${g.DND.aiUI ? g.DND.aiUI.botao({ rotulo: 'Gerar', onclick: "App.iaNpcCampo('voz')" }) : ''}</span>
        <textarea id="np-voz-ta" rows="2" placeholder="Rouco, fala devagar, arrasta o R...">${esc(d.notasVoz || '')}</textarea></label>
      <label class="campo campo-ia"><span class="rotulo">Notas / aparência${g.DND.aiUI ? g.DND.aiUI.botao({ rotulo: 'Gerar', onclick: "App.iaNpcCampo('aparencia')" }) : ''}</span>
        <textarea id="np-notas" rows="3" placeholder="Aparência, presença, detalhes...">${esc(d.notas || '')}</textarea></label>
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="np-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="np-salvar">Salvar</button></span>
      </div>`, (dr) => bindEditorNpc(dr, App, d, orig, outros));
  }

  function bindEditorNpc(dr, App, d, orig, outros) {
    const { esc } = U();

    const pintarPortrait = () => {
      dr.querySelector('#np-portrait').innerHTML = portraitNpc(d, 96);
    };
    const pintarRels = () => {
      const box = dr.querySelector('#np-rels');
      box.innerHTML = d.relacoes.map((r, i) => `
        <div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2)">
          <select data-rel-npc="${i}" style="flex:1">${opcoesSelect(outros, r.npcId, '— escolha o NPC —')}</select>
          <input type="text" data-rel-tipo="${i}" value="${esc(r.tipo || '')}" placeholder="irmão, rival, credor..." aria-label="Tipo de relação" style="flex:1">
          <button class="btn btn-sm btn-ghost" data-rel-rm="${i}" aria-label="Remover relação">${icon('close')}</button>
        </div>`).join('') || '<p class="ajuda-inline">Nenhuma relação ainda.</p>';
      box.querySelectorAll('[data-rel-npc]').forEach((s) => { s.onchange = () => { d.relacoes[+s.dataset.relNpc].npcId = s.value || null; }; });
      box.querySelectorAll('[data-rel-tipo]').forEach((inp) => { inp.oninput = () => { d.relacoes[+inp.dataset.relTipo].tipo = inp.value; }; });
      box.querySelectorAll('[data-rel-rm]').forEach((b) => { b.onclick = () => { d.relacoes.splice(+b.dataset.relRm, 1); pintarRels(); }; });
    };
    pintarRels();

    dr.querySelector('#np-nome').oninput = (e) => { d.nome = e.target.value; pintarPortrait(); };
    dr.querySelector('#np-gerar-nome').onclick = () => {
      const cultura = dr.querySelector('#np-cultura').value;
      const nome = gerarNome(g.DND.prng.liveRng(), (D().tabelas || {}), cultura);
      if (!nome) { App.toast('Tabela de nomes indisponível.', 'erro'); return; }
      d.nome = nome;
      dr.querySelector('#np-nome').value = nome;
      pintarPortrait();
    };
    dr.querySelector('#np-add-rel').onclick = () => {
      if (!outros.length) return;
      d.relacoes.push({ npcId: null, tipo: '' });
      pintarRels();
    };

    dr.querySelector('#np-salvar').onclick = () => {
      const nome = dr.querySelector('#np-nome').value.trim();
      if (!nome) { App.toast('Dê um nome ao NPC.', 'erro'); return; }
      d.nome = nome;
      d.papel = dr.querySelector('#np-papel').value.trim();
      d.faccaoId = dr.querySelector('#np-faccao').value || null;
      d.deidadeId = dr.querySelector('#np-deidade').value || null;
      d.localId = dr.querySelector('#np-local').value || null;
      d.statBlock.ca = parseInt(dr.querySelector('#np-ca').value, 10) || 10;
      d.statBlock.pv = parseInt(dr.querySelector('#np-pv').value, 10) || 1;
      d.statBlock.deslocamento = dr.querySelector('#np-desloc').value.trim();
      d.statBlock.ataque = dr.querySelector('#np-ataque').value.trim();
      d.segredos = dr.querySelector('#np-segredos').value;
      d.notasVoz = dr.querySelector('#np-voz-ta').value.trim();
      d.notas = dr.querySelector('#np-notas').value;
      d.relacoes = d.relacoes.filter((r) => r.npcId);
      App.commit(orig ? 'Editar NPC' : 'Criar NPC', (c2) => {
        c2.npcs = c2.npcs || [];
        if (orig) { const i = c2.npcs.findIndex((n) => n.id === d.id); if (i >= 0) c2.npcs[i] = d; }
        else c2.npcs.push(d);
      });
      App.fecharDrawer();
      App.toast(`NPC "${esc(d.nome)}" salvo.`, 'ok');
    };
    const ap = dr.querySelector('#np-apagar');
    if (ap) ap.onclick = () => App.confirmar('Apagar NPC', `Apagar "${d.nome}"? Relações de outros NPCs com ele também serão removidas.`, () => {
      App.commit('Apagar NPC', (c2) => {
        c2.npcs = (c2.npcs || []).filter((n) => n.id !== d.id);
        c2.npcs.forEach((n) => { n.relacoes = (n.relacoes || []).filter((r) => r.npcId !== d.id); });
      });
      App.fecharDrawer();
      App.toast('NPC apagado.', 'ok');
    }, 'Sim, apagar');
  }

  // ---- Grafo de relações (P2, determinístico: posições por índice) ----
  function abrirGrafo(App) {
    const { esc } = U();
    const c = App.state.campanha;
    const npcs = c.npcs || [];
    if (!npcs.length) { App.toast('Crie NPCs primeiro.', 'erro'); return; }
    const W = 640, H = 520, cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) / 2 - 70;
    const pos = {};
    npcs.forEach((n, i) => {
      const ang = (i / npcs.length) * Math.PI * 2 - Math.PI / 2;
      pos[n.id] = { x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) };
    });
    let arestas = '';
    npcs.forEach((n) => {
      (n.relacoes || []).forEach((r) => {
        const a = pos[n.id], b = pos[r.npcId];
        if (!a || !b) return;
        // Rótulo a 1/3 do caminho (relações mútuas não se sobrepõem).
        const lx = a.x + (b.x - a.x) / 3, ly = a.y + (b.y - a.y) / 3;
        arestas += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.5"/>`;
        if (r.tipo) arestas += `<text x="${lx.toFixed(1)}" y="${(ly - 4).toFixed(1)}" font-size="10" text-anchor="middle" fill="currentColor" opacity="0.8">${esc(r.tipo)}</text>`;
      });
    });
    // Arestas de missão (tracejadas, cor de acento): encadeiam os NPCs co-envolvidos, rótulo = título.
    (c.missoes || []).forEach((m) => {
      const ids = (m.npcIds || []).filter((id) => pos[id]);
      for (let k = 0; k + 1 < ids.length; k++) {
        const a = pos[ids[k]], b = pos[ids[k + 1]];
        arestas += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="var(--accent)" stroke-width="2" stroke-dasharray="5 4" stroke-opacity="0.85"/>`;
        if (k === 0 && m.titulo) { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; arestas += `<text x="${mx.toFixed(1)}" y="${(my - 4).toFixed(1)}" font-size="10" text-anchor="middle" fill="var(--accent)" font-weight="bold">${esc(m.titulo.slice(0, 22))}</text>`; }
      }
    });
    let nos = '';
    npcs.forEach((n) => {
      const p = pos[n.id];
      nos += `<g data-npc="${esc(n.id)}" role="button" tabindex="0" style="cursor:pointer" aria-label="Abrir ${esc(n.nome || 'NPC')}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="22" fill="#6b5b95" stroke="currentColor" stroke-width="1.5"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" font-size="13" font-weight="bold" text-anchor="middle" fill="#fff">${esc(g.DND.avatar.letrasDe(n.nome))}</text>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 38).toFixed(1)}" font-size="11" text-anchor="middle" fill="currentColor">${esc((n.nome || '(sem nome)').slice(0, 18))}</text></g>`;
    });
    const temRel = npcs.some((n) => (n.relacoes || []).length);
    App.modal(`
      <div class="modal-titulo"><h2>${icon('web')} Grafo de relações</h2>
        <button class="btn btn-ghost btn-icon" aria-label="Fechar" onclick="App.fecharModal()">${icon('close')}</button></div>
      ${temRel ? '' : '<p class="ajuda-inline">Nenhuma relação cadastrada ainda — edite um NPC e adicione relações para ver as linhas.</p>'}
      <div style="overflow:auto;max-width:100%">
        <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafo de relações entre NPCs" style="max-width:100%;height:auto">
          ${arestas}${nos}
        </svg>
      </div>
      <p class="ajuda-inline">Linhas tracejadas douradas = NPCs no elenco da mesma missão. Clique num nó para abrir o NPC.</p>`, (m) => {
      const abrir = (id) => { App.fecharModal(); App.abrirEntidade('npc', id); };
      m.querySelectorAll('[data-npc]').forEach((g2) => {
        g2.onclick = () => abrir(g2.dataset.npc);
        g2.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrir(g2.dataset.npc); } };
      });
    });
  }

  // =====================================================================
  // 3) MISSÕES — quest tracker em colunas por estado
  // =====================================================================

  g.DND.telas.missoes = {
    titulo: 'Missões',
    render(el, App) {
      if (ehJogador(App)) { bloqueioMestre(el); return; }
      const c = App.state.campanha;
      const { esc, estadoVazio } = U();

      if (App.state.params.criar) { delete App.state.params.criar; setTimeout(() => editorMissao(App, null), 0); }
      else if (App.state.params.abrir) { const id = App.state.params.abrir; delete App.state.params.abrir; setTimeout(() => editorMissao(App, id), 0); }

      const missoes = c.missoes || [];
      const E = g.DND.entidades;
      const chip = (tipo, id) => (E ? E.refChip(tipo, id, c) : '');
      // Prazo como badge: lacre (badge-cond) quando vencendo/vencido; ouro quando confortável.
      const cal = c.meta.calendario || { dia: 1, mes: 1, ano: 1490 };
      const hoje = diaAbsoluto(cal);
      const badgePrazo = (m) => {
        if (m.prazoDias == null) return '';
        if (m.estado === 'ativa' && m.dataInicio) {
          const rest = m.prazoDias - (hoje - diaAbsoluto(m.dataInicio));
          if (rest < 0) return '<span class="badge badge-cond">prazo vencido</span>';
          return `<span class="badge ${rest <= 7 ? 'badge-cond' : 'badge-acento'}">${rest} dia${rest === 1 ? '' : 's'}</span>`;
        }
        return `<span class="badge">${m.prazoDias} dias</span>`;
      };
      const FECHADAS = { concluida: 1, falha: 1, expirada: 1 };
      el.innerHTML = `
        <div class="hero">
          <div class="hero-tit"><div class="hero-eyebrow">Crônica</div><h1>Missões</h1></div>
          <div class="hero-acoes">
            <div class="sub-abas" style="margin:0">
              <button class="btn btn-sm btn-primary">${icon('pin')} Missões</button>
              <button class="btn btn-sm" onclick="App.navegar('cronica',{sub:'diario'})">${icon('diary')} Diário</button>
            </div>
            <button class="btn btn-primary" id="ms-nova">${icon('plus')} Nova missão</button>
          </div>
        </div>
        ${missoes.length ? `<div class="grid-5">
          ${ESTADOS_MISSAO.map((est, idx) => {
            const nesta = missoes.filter((m) => m.estado === est.id);
            return `<div class="coluna" style="gap:var(--sp-2)">
              <div class="cab-secao" style="margin:0">${est.rotulo} · ${nesta.length}</div>
              ${nesta.map((m) => {
                const objs = m.objetivos || [];
                const feitos = objs.filter((o) => o.feito).length;
                const chips = (m.localId ? [chip('local', m.localId)] : []).concat((m.npcIds || []).map((nid) => chip('npc', nid))).join('');
                return `<div class="card card--compacto" style="margin-bottom:0">
                  <b ${FECHADAS[m.estado] ? 'style="text-decoration:line-through;color:var(--ink-dim)"' : ''}>${esc(m.titulo || '(sem título)')}</b> ${m.mestreOnly ? `<span title="Só o mestre vê">${icon('lock')}</span>` : ''}
                  ${m.descricao ? `<p style="font-size:.82rem;color:var(--ink-dim);margin:4px 0 0">${esc(m.descricao.slice(0, 90))}${m.descricao.length > 90 ? '…' : ''}</p>` : ''}
                  <div class="linha" style="gap:var(--sp-1);flex-wrap:wrap;margin-top:6px">
                    ${badgePrazo(m)}
                    ${objs.length ? `<span class="badge">${icon('target')} ${feitos}/${objs.length}</span>` : ''}
                    ${chips}
                  </div>
                  <div class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);justify-content:space-between">
                    <span class="linha" style="gap:var(--sp-1)">
                      ${idx > 0 ? `<button class="btn btn-sm btn-ghost" data-mover="${esc(m.id)}" data-para="${ESTADOS_MISSAO[idx - 1].id}" title="Mover para ${ESTADOS_MISSAO[idx - 1].rotulo}">◀</button>` : ''}
                      ${idx < ESTADOS_MISSAO.length - 1 ? `<button class="btn btn-sm btn-ghost" data-mover="${esc(m.id)}" data-para="${ESTADOS_MISSAO[idx + 1].id}" title="Mover para ${ESTADOS_MISSAO[idx + 1].rotulo}">▶</button>` : ''}
                    </span>
                    <button class="btn btn-sm" data-editar="${esc(m.id)}">${icon('pencil', { label: 'Editar' })}</button>
                  </div>
                </div>`;
              }).join('') || '<p class="ajuda-inline">Nenhuma missão aqui.</p>'}
            </div>`;
          }).join('')}
        </div>` : estadoVazio(icon('pin'), 'Quadro de missões vazio', 'Crie a primeira missão: um gancho, objetivos claros e uma recompensa tentadora.',
          `<button class="btn btn-primary" id="ms-cta">${icon('plus')} Criar a primeira missão</button>`)}`;

      const nova = el.querySelector('#ms-nova');
      if (nova) nova.onclick = () => editorMissao(App, null);
      const cta = el.querySelector('#ms-cta');
      if (cta) cta.onclick = () => editorMissao(App, null);
      el.querySelectorAll('[data-editar]').forEach((b) => { b.onclick = () => editorMissao(App, b.dataset.editar); });
      el.querySelectorAll('[data-mover]').forEach((b) => {
        b.onclick = () => {
          const para = b.dataset.para;
          App.commit('Mover missão', (c2) => {
            const m = (c2.missoes || []).find((x) => x.id === b.dataset.mover);
            if (m) {
              if (para === 'ativa' && m.estado !== 'ativa' && !m.dataInicio) {
                const cal = c2.meta.calendario || { dia: 1, mes: 1, ano: 1490 };
                m.dataInicio = { dia: parseInt(cal.dia, 10) || 1, mes: parseInt(cal.mes, 10) || 1, ano: parseInt(cal.ano, 10) || 1490 };
              }
              m.estado = para;
            }
          });
        };
      });
    },
  };

  function editorMissao(App, id) {
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    const orig = id ? (c.missoes || []).find((m) => m.id === id) : null;
    const d = orig ? S.deepClone(orig) : S.novaMissao();
    d.objetivos = d.objetivos || [];
    d.pistas = d.pistas || [];
    d.npcIds = d.npcIds || [];

    App.drawer(orig ? 'Editar missão' : 'Nova missão', `
      ${campo('Título', `<input type="text" id="ms-titulo" value="${esc(d.titulo)}" placeholder="O Sino Afundado">`)}
      ${(g.DND.aiProvider && g.DND.aiProvider.configurada()) ? `<label class="campo campo-ia-ideia"><span class="rotulo">Ideia para a IA (opcional)</span><input type="text" id="ms-ideia-ia" placeholder="ex.: um sino sagrado afundou no pântano e mortos-vivos rondam"></label>` : ''}
      <label class="campo campo-ia"><span class="rotulo">Descrição${g.DND.aiUI ? g.DND.aiUI.botao({ rotulo: 'Gerar gancho', onclick: "App.iaMissaoCampo('gancho')" }) : ''}</span>
        <textarea id="ms-descricao" rows="3" placeholder="O gancho: quem pede, o que quer e por quê">${esc(d.descricao)}</textarea></label>
      ${campo('Estado', `<select id="ms-estado">${ESTADOS_MISSAO.map((e2) => `<option value="${e2.id}"${d.estado === e2.id ? ' selected' : ''}>${e2.rotulo}</option>`).join('')}</select>`)}
      ${campo('Prazo (dias)', `<input type="number" id="ms-prazo" min="1" value="${d.prazoDias || ''}" placeholder="sem prazo">`, tip('Contado a partir do dia em que a missão fica ATIVA. Ao avançar o calendário além do prazo, a missão marca-se como expirada — a consequência é decisão do mestre.'))}
      ${d.dataInicio ? `<p class="ajuda-inline">Ativa desde: dia ${d.dataInicio.dia} do mês ${d.dataInicio.mes}, ${d.dataInicio.ano}.</p>` : ''}
      <div class="card"><h3>Objetivos</h3>
        <div id="ms-objetivos"></div>
        <button class="btn btn-sm" id="ms-add-obj">${icon('plus')} Adicionar objetivo</button>
      </div>
      <div class="card"><h3>Pistas ${tip('Migalhas que levam os jogadores à missão ou ao próximo passo.')}</h3>
        <div id="ms-pistas"></div>
        <button class="btn btn-sm" id="ms-add-pista">${icon('plus')} Adicionar pista</button>
      </div>
      <label class="campo campo-ia"><span class="rotulo">Ramificações${g.DND.aiUI ? g.DND.aiUI.botao({ rotulo: 'Gerar', onclick: "App.iaMissaoCampo('ramificacoes')" }) : ''}</span>
        <textarea id="ms-ramificacoes" rows="3" placeholder="Se falharem, então...">${esc(d.ramificacoes || '')}</textarea></label>
      ${campo('Recompensa', `<input type="text" id="ms-recompensa" value="${esc(d.recompensa || '')}" placeholder="200 PO + favor do barão">`)}
      ${campo('Local', `<select id="ms-local">${opcoesSelect(c.locais, d.localId, '— nenhum —')}</select>`)}
      <div class="card"><h3>NPCs envolvidos ${tip('Elenco da missão — aparecem ligados no Grafo de NPCs por aresta tracejada rotulada com o título.')}</h3>
        <div class="linha" style="flex-wrap:wrap;gap:var(--sp-1)" id="ms-npcs"></div>
      </div>
      <label class="campo linha" style="gap:var(--sp-2);align-items:center">
        <input type="checkbox" id="ms-mestre" ${d.mestreOnly ? 'checked' : ''}>
        <span>${icon('lock')} Só o mestre vê (mestreOnly)</span></label>
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="ms-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="ms-salvar">Salvar</button></span>
      </div>`, (dr) => {
      const pintarObjs = () => {
        const box = dr.querySelector('#ms-objetivos');
        box.innerHTML = d.objetivos.map((o, i) => `
          <div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2);align-items:center">
            <input type="checkbox" data-obj-feito="${i}" ${o.feito ? 'checked' : ''} aria-label="Objetivo concluído">
            <input type="text" data-obj-texto="${i}" value="${esc(o.texto || '')}" placeholder="Descreva o objetivo" aria-label="Descrição do objetivo" style="flex:1">
            <button class="btn btn-sm btn-ghost" data-obj-rm="${i}" aria-label="Remover objetivo">${icon('close')}</button>
          </div>`).join('') || '<p class="ajuda-inline">Nenhum objetivo ainda.</p>';
        box.querySelectorAll('[data-obj-feito]').forEach((cb) => { cb.onchange = () => { d.objetivos[+cb.dataset.objFeito].feito = cb.checked; }; });
        box.querySelectorAll('[data-obj-texto]').forEach((inp) => { inp.oninput = () => { d.objetivos[+inp.dataset.objTexto].texto = inp.value; }; });
        box.querySelectorAll('[data-obj-rm]').forEach((b) => { b.onclick = () => { d.objetivos.splice(+b.dataset.objRm, 1); pintarObjs(); }; });
      };
      const pintarPistas = () => {
        const box = dr.querySelector('#ms-pistas');
        box.innerHTML = d.pistas.map((p, i) => `
          <div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2)">
            <input type="text" data-pista="${i}" value="${esc(p || '')}" placeholder="Uma pista encontrável" aria-label="Descrição da pista" style="flex:1">
            <button class="btn btn-sm btn-ghost" data-pista-rm="${i}" aria-label="Remover pista">${icon('close')}</button>
          </div>`).join('') || '<p class="ajuda-inline">Nenhuma pista ainda.</p>';
        box.querySelectorAll('[data-pista]').forEach((inp) => { inp.oninput = () => { d.pistas[+inp.dataset.pista] = inp.value; }; });
        box.querySelectorAll('[data-pista-rm]').forEach((b) => { b.onclick = () => { d.pistas.splice(+b.dataset.pistaRm, 1); pintarPistas(); }; });
      };
      const pintarNpcs = () => {
        const box = dr.querySelector('#ms-npcs');
        if (!box) return;
        const npcs = c.npcs || [];
        if (!npcs.length) { box.innerHTML = '<p class="ajuda-inline">Nenhum NPC na campanha ainda.</p>'; return; }
        box.innerHTML = npcs.map((n) => {
          const on = d.npcIds.indexOf(n.id) >= 0;
          return `<button type="button" class="badge" data-ms-npc="${esc(n.id)}" aria-pressed="${on}" style="cursor:pointer;${on ? '' : 'opacity:.4'}">${icon('mask')} ${esc(n.nome || '(sem nome)')}</button>`;
        }).join('');
        box.querySelectorAll('[data-ms-npc]').forEach((b) => {
          b.onclick = () => {
            const nid = b.dataset.msNpc, i = d.npcIds.indexOf(nid);
            if (i >= 0) { d.npcIds.splice(i, 1); b.style.opacity = '.4'; b.setAttribute('aria-pressed', 'false'); }
            else { d.npcIds.push(nid); b.style.opacity = ''; b.setAttribute('aria-pressed', 'true'); }
          };
        });
      };
      pintarObjs();
      pintarPistas();
      pintarNpcs();
      dr.querySelector('#ms-add-obj').onclick = () => { d.objetivos.push({ texto: '', feito: false }); pintarObjs(); };
      dr.querySelector('#ms-add-pista').onclick = () => { d.pistas.push(''); pintarPistas(); };

      dr.querySelector('#ms-salvar').onclick = () => {
        const titulo = dr.querySelector('#ms-titulo').value.trim();
        if (!titulo) { App.toast('Dê um título à missão.', 'erro'); return; }
        d.titulo = titulo;
        d.descricao = dr.querySelector('#ms-descricao').value;
        const estadoNovo = dr.querySelector('#ms-estado').value;
        const pz = parseInt(dr.querySelector('#ms-prazo').value, 10);
        d.prazoDias = pz > 0 ? pz : null;
        if (estadoNovo === 'ativa' && d.estado !== 'ativa') {
          const cal = c.meta.calendario || { dia: 1, mes: 1, ano: 1490 };
          d.dataInicio = { dia: parseInt(cal.dia, 10) || 1, mes: parseInt(cal.mes, 10) || 1, ano: parseInt(cal.ano, 10) || 1490 };
        }
        if (estadoNovo !== 'ativa' && estadoNovo !== 'expirada') d.dataInicio = d.dataInicio && estadoNovo !== 'disponivel' ? d.dataInicio : (estadoNovo === 'disponivel' ? null : d.dataInicio);
        d.estado = estadoNovo;
        d.ramificacoes = dr.querySelector('#ms-ramificacoes').value;
        d.recompensa = dr.querySelector('#ms-recompensa').value.trim();
        d.localId = dr.querySelector('#ms-local').value || null;
        d.mestreOnly = dr.querySelector('#ms-mestre').checked;
        d.objetivos = d.objetivos.filter((o) => (o.texto || '').trim());
        d.pistas = d.pistas.filter((p) => (p || '').trim());
        App.commit(orig ? 'Editar missão' : 'Criar missão', (c2) => {
          c2.missoes = c2.missoes || [];
          if (orig) { const i = c2.missoes.findIndex((m) => m.id === d.id); if (i >= 0) c2.missoes[i] = d; }
          else c2.missoes.push(d);
        });
        App.fecharDrawer();
        App.toast('Missão salva.', 'ok');
      };
      const ap = dr.querySelector('#ms-apagar');
      if (ap) ap.onclick = () => App.confirmar('Apagar missão', `Apagar "${d.titulo}"? Esta ação pode ser desfeita com Ctrl+Z.`, () => {
        App.commit('Apagar missão', (c2) => { c2.missoes = (c2.missoes || []).filter((m) => m.id !== d.id); });
        App.fecharDrawer();
        App.toast('Missão apagada.', 'ok');
      }, 'Sim, apagar');
    });
  }

  // =====================================================================
  // 4) DIÁRIO — cronológico reverso; jogador vê, mas sem entradas mestreOnly
  // =====================================================================

  g.DND.telas.diario = {
    titulo: 'Diário',
    render(el, App) {
      const c = App.state.campanha;
      const { esc, estadoVazio } = U();
      const mestre = !ehJogador(App);
      const entradas = (c.diario || [])
        .filter((e) => mestre || !e.mestreOnly)
        .slice()
        .sort((a, b) => String(b.quando || '').localeCompare(String(a.quando || '')));

      el.innerHTML = `
        <div class="hero">
          <div class="hero-tit"><div class="hero-eyebrow">Crônica</div><h1>Diário da campanha</h1></div>
          <div class="hero-acoes">
            ${mestre ? `<div class="sub-abas" style="margin:0">
              <button class="btn btn-sm" onclick="App.navegar('cronica',{sub:'missoes'})">${icon('pin')} Missões</button>
              <button class="btn btn-sm btn-primary">${icon('diary')} Diário</button>
            </div>` : ''}
            ${mestre ? `<button class="btn" id="di-recap">${icon('note')} Recap da sessão</button>` : ''}
            ${(mestre && g.DND.aiProvider && g.DND.aiProvider.configurada()) ? `<button class="btn" id="di-ia-recap" onclick="App.iaRecap(3)">${icon('sparkle')} Recapitular últimas 3</button>` : ''}
            <button class="btn btn-primary" id="di-nova">${icon('plus')} Nova entrada</button>
          </div>
        </div>
        ${entradas.length ? `<div class="grid-2">${entradas.map((e) => `
          <div class="card card--compacto">
            <div class="card-titulo">
              <h3>${esc(e.titulo || '(sem título)')} ${e.mestreOnly ? `<span class="badge">${icon('lock')} mestre</span>` : ''}</h3>
              <span class="linha" style="gap:var(--sp-1)">
                <span class="badge badge-acento">S${e.sessao != null ? e.sessao : '—'}</span>
                <span class="conta">${esc(fmtData(e.quando))}</span>
              </span>
            </div>
            <p style="margin:0;font-size:.9rem;color:var(--ink-dim)">${esc(e.texto || '').replace(/\n/g, '<br>')}</p>
            ${mestre ? `<div class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);justify-content:flex-end">
              <button class="btn btn-sm" data-di-ed="${esc(e.id)}">${icon('pencil', { label: 'Editar' })}</button>
              <button class="btn btn-sm btn-ghost" data-di-rm="${esc(e.id)}" aria-label="Apagar entrada">${icon('trash')}</button>
            </div>` : ''}
          </div>`).join('')}</div>`
        : estadoVazio(icon('diary'), 'Diário em branco', mestre
            ? 'Registre cada sessão: um recap curto hoje economiza uma dor de cabeça na sessão 12.'
            : 'Ainda não há entradas visíveis para os jogadores.',
          `<button class="btn btn-primary" id="di-cta">${icon('plus')} Escrever a primeira entrada</button>`)}`;

      const nova = el.querySelector('#di-nova');
      if (nova) nova.onclick = () => editorDiario(App, null, null);
      const cta = el.querySelector('#di-cta');
      if (cta) cta.onclick = () => editorDiario(App, null, null);
      const recap = el.querySelector('#di-recap');
      if (recap) recap.onclick = () => editorDiario(App, null, {
        titulo: 'Recap — Sessão ' + (parseInt(c.meta.sessaoAtual, 10) || 0),
        texto: 'Onde paramos: \nMomentos marcantes: \nGanchos abertos: ',
      });
      el.querySelectorAll('[data-di-ed]').forEach((b) => { b.onclick = () => editorDiario(App, b.dataset.diEd, null); });
      el.querySelectorAll('[data-di-rm]').forEach((b) => {
        b.onclick = () => {
          const ent = (c.diario || []).find((x) => x.id === b.dataset.diRm);
          App.confirmar('Apagar entrada', `Apagar "${ent ? ent.titulo : 'esta entrada'}" do diário?`, () => {
            App.commit('Apagar entrada do diário', (c2) => {
              c2.diario = (c2.diario || []).filter((x) => x.id !== b.dataset.diRm);
            });
            App.toast('Entrada apagada.', 'ok');
          }, 'Sim, apagar');
        };
      });
    },
  };

  function editorDiario(App, id, prefill) {
    const { esc, campo } = U();
    const c = App.state.campanha;
    const mestre = !ehJogador(App);
    const orig = id ? (c.diario || []).find((e) => e.id === id) : null;
    const d = orig ? S.deepClone(orig) : Object.assign({
      id: null, quando: null,
      sessao: parseInt(c.meta.sessaoAtual, 10) || 0,
      titulo: '', texto: '',
      mestreOnly: mestre, // default true para o mestre; jogador sempre público
    }, prefill || {});

    App.drawer(orig ? 'Editar entrada' : 'Nova entrada no diário', `
      ${campo('Título', `<input type="text" id="di-titulo" value="${esc(d.titulo)}" placeholder="A queda da Torre Cinzenta">`)}
      ${campo('Sessão', `<input type="number" id="di-sessao" min="0" value="${parseInt(d.sessao, 10) || 0}">`)}
      ${(mestre && g.DND.aiProvider && g.DND.aiProvider.configurada()) ? `<div class="campo campo-ia bloco-notas-ia">
        <span class="rotulo">Notas cruas → narrativa (IA)${g.DND.aiUI ? g.DND.aiUI.botao({ rotulo: 'Transformar', onclick: 'App.iaRegistro()' }) : ''}</span>
        <textarea id="reg-notas-cruas" rows="3" placeholder="ex.: mataram 2 goblins na ponte, Iridan quase morreu, acharam o mapa, a taverneira mentiu"></textarea>
        <p class="ajuda-inline">A IA transforma suas anotações rápidas num registro coeso, escrito no campo Texto abaixo (você edita depois).</p>
      </div>` : ''}
      <div class="campo-ia">${campo('Texto', `<textarea id="di-texto" rows="8" placeholder="O que aconteceu, decisões do grupo, NPCs marcantes...">${esc(d.texto)}</textarea>`)}</div>
      ${mestre ? `<label class="campo linha" style="gap:var(--sp-2);align-items:center">
        <input type="checkbox" id="di-mestre" ${d.mestreOnly ? 'checked' : ''}>
        <span>${icon('lock')} Só o mestre vê (mestreOnly)</span></label>` : ''}
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)">
        <button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="di-salvar">Salvar</button>
      </div>`, (dr) => {
      dr.querySelector('#di-salvar').onclick = () => {
        const titulo = dr.querySelector('#di-titulo').value.trim();
        if (!titulo) { App.toast('Dê um título à entrada.', 'erro'); return; }
        d.titulo = titulo;
        d.sessao = Math.max(0, parseInt(dr.querySelector('#di-sessao').value, 10) || 0);
        d.texto = dr.querySelector('#di-texto').value;
        const cb = dr.querySelector('#di-mestre');
        d.mestreOnly = mestre ? (cb ? cb.checked : d.mestreOnly) : false;
        App.commit(orig ? 'Editar entrada do diário' : 'Nova entrada no diário', (c2) => {
          c2.diario = c2.diario || [];
          if (orig) { const i = c2.diario.findIndex((e) => e.id === d.id); if (i >= 0) c2.diario[i] = d; }
          else {
            d.id = S.uid('dia');
            d.quando = new Date().toISOString();
            c2.diario.push(d);
          }
        });
        App.fecharDrawer();
        App.toast('Entrada salva no diário.', 'ok');
      };
    });
  }

  // =====================================================================
  // F4/F5 — CRIAÇÃO DE MUNDO: hub que agrega reinos (novo), facções,
  // divindades, assentamentos e NPCs, com randomização 🎲 e fichas de
  // leitura navegáveis. Mapas continuam como tela própria (artefato).
  // =====================================================================
  function rngMundo() { return g.DND.prng.liveRng(); }
  function tabReinos() { return ((g.DND_DATA || {}).tabelas || {}).reinos || null; }

  function nomeReinoAleatorio(rng) {
    const t = tabReinos(); if (!t) return 'Reino Sem Nome';
    const usaPrefixo = rng.int(0, 2) === 0;
    return `${t.nucleos[rng.int(0, t.nucleos.length - 1)]} de ${usaPrefixo ? t.prefixos[rng.int(0, t.prefixos.length - 1)] + ' ' : ''}${t.lugares[rng.int(0, t.lugares.length - 1)]}`;
  }

  function editorReino(App, id) {
    const { esc, campo, tip } = U();
    const c = App.state.campanha;
    c.reinos = c.reinos || [];
    const orig = id ? c.reinos.find((r) => r.id === id) : null;
    const d = orig ? S.deepClone(orig) : S.novoReino();
    const t = tabReinos();
    App.drawer(orig ? 'Editar reino' : 'Novo reino', `
      ${campo('Nome', `<div class="linha"><input type="text" id="re-nome" value="${esc(d.nome)}" placeholder="Vale de Eldras" style="flex:1">
        <button class="btn btn-sm" id="re-rand-nome" title="Randomizar nome" aria-label="Randomizar nome do reino">🎲</button></div>`)}
      <div class="grid-2">
        ${campo('Governante', `<input type="text" id="re-governante" value="${esc(d.governante)}">`)}
        ${campo('Forma de governo', `<div class="linha"><input type="text" id="re-governo" value="${esc(d.tipoGoverno)}" style="flex:1">
          <button class="btn btn-sm" id="re-rand-governo" title="Randomizar governo" aria-label="Randomizar governo">🎲</button></div>`)}
      </div>
      ${campo('Capital', `<select id="re-capital">${opcoesSelect(c.assentamentos, d.capitalId, '— nenhuma —')}</select>`, tip('Assentamento-sede do poder. Cadastre assentamentos no bloco abaixo do hub.'))}
      ${campo('Facções vinculadas', `<div class="linha" style="flex-wrap:wrap;gap:var(--sp-1)">${(c.faccoes || []).map((f) => `
        <label class="linha" style="gap:var(--sp-1)"><input type="checkbox" data-re-faccao="${f.id}" ${d.faccoes.includes(f.id) ? 'checked' : ''}> ${esc(f.nome || '(sem nome)')}</label>`).join('') || '<span class="ajuda-inline">Nenhuma facção cadastrada ainda.</span>'}</div>`)}
      <div class="grid-2">
        ${campo('População', `<input type="text" id="re-pop" value="${esc(d.populacao)}" placeholder="~120 mil almas">`)}
        ${campo('Riqueza', `<select id="re-riqueza">${['miserável', 'pobre', 'média', 'próspera', 'opulenta'].map((r) => `<option${d.riqueza === r ? ' selected' : ''}>${r}</option>`).join('')}</select>`)}
      </div>
      ${campo('Exército / força militar', `<input type="text" id="re-exercito" value="${esc(d.exercito)}">`)}
      ${campo('Tensões', `<div class="linha" style="align-items:flex-start"><textarea id="re-tensoes" rows="3" style="flex:1" placeholder="O que ferve sob a superfície?">${esc(d.tensoes)}</textarea>
        <button class="btn btn-sm" id="re-rand-tensao" title="Sortear uma tensão" aria-label="Sortear uma tensão">🎲</button></div>`)}
      ${campo('Notas do mestre', `<textarea id="re-notas" rows="3">${esc(d.notas)}</textarea>`)}
      <div class="linha" style="justify-content:space-between;margin-top:var(--sp-3)">
        <span>${orig ? `<button class="btn btn-danger btn-sm" id="re-apagar">${icon('trash')} Apagar</button>` : ''}</span>
        <span class="linha"><button class="btn" onclick="App.fecharDrawer()">Cancelar</button>
        <button class="btn btn-primary" id="re-salvar">Salvar reino</button></span>
      </div>`, (dr) => {
      const rng = rngMundo();
      const rb = (sel, fn) => { const b = dr.querySelector(sel); if (b) b.onclick = fn; };
      rb('#re-rand-nome', () => { dr.querySelector('#re-nome').value = nomeReinoAleatorio(rng); });
      rb('#re-rand-governo', () => { if (t) dr.querySelector('#re-governo').value = t.governos[rng.int(0, t.governos.length - 1)]; });
      rb('#re-rand-tensao', () => {
        if (!t) return;
        const ta = dr.querySelector('#re-tensoes');
        const linha = t.tensoes[rng.int(0, t.tensoes.length - 1)];
        ta.value = (ta.value ? ta.value.trim() + '\n' : '') + linha;
      });
      rb('#re-salvar', () => {
        const nome = dr.querySelector('#re-nome').value.trim();
        if (!nome) { App.toast('Dê um nome ao reino.', 'erro'); return; }
        d.nome = nome;
        d.governante = dr.querySelector('#re-governante').value.trim();
        d.tipoGoverno = dr.querySelector('#re-governo').value.trim();
        d.capitalId = dr.querySelector('#re-capital').value || null;
        d.faccoes = Array.from(dr.querySelectorAll('[data-re-faccao]:checked')).map((x) => x.dataset.reFaccao);
        d.populacao = dr.querySelector('#re-pop').value.trim();
        d.riqueza = dr.querySelector('#re-riqueza').value;
        d.exercito = dr.querySelector('#re-exercito').value.trim();
        d.tensoes = dr.querySelector('#re-tensoes').value;
        d.notas = dr.querySelector('#re-notas').value;
        App.commit(orig ? 'Editar reino' : 'Criar reino', (c2) => {
          c2.reinos = c2.reinos || [];
          if (orig) { const i = c2.reinos.findIndex((r) => r.id === d.id); if (i >= 0) c2.reinos[i] = d; }
          else c2.reinos.push(d);
        });
        App.fecharDrawer();
        App.toast('Reino salvo.', 'ok');
      });
      rb('#re-apagar', () => App.confirmar('Apagar reino', `Apagar "${d.nome}"?`, () => {
        App.commit('Apagar reino', (c2) => { c2.reinos = (c2.reinos || []).filter((r) => r.id !== d.id); });
        App.fecharDrawer();
      }, 'Sim, apagar'));
    });
  }

  // ---- F5: fichas de leitura (somente-leitura, com relações navegáveis) ----
  function fichaLinha(rotulo, valor) {
    const { esc } = U();
    return valor ? `<p style="margin:4px 0"><b>${esc(rotulo)}:</b> ${esc(valor)}</p>` : '';
  }
  function fichaReino(App, id) {
    const { esc } = U();
    const c = App.state.campanha;
    const r = (c.reinos || []).find((x) => x.id === id);
    if (!r) return;
    const capital = (c.assentamentos || []).find((a) => a.id === r.capitalId);
    const faccoes = (c.faccoes || []).filter((f) => r.faccoes.includes(f.id));
    App.drawer(r.nome || 'Reino', `
      <div class="card">
        ${fichaLinha('Governante', r.governante)}${fichaLinha('Governo', r.tipoGoverno)}
        ${capital ? `<p style="margin:4px 0"><b>Capital:</b> <button class="btn btn-ghost btn-sm" data-fx-assent="${capital.id}">${esc(capital.nome || '(sem nome)')}</button></p>` : ''}
        ${fichaLinha('População', r.populacao)}${fichaLinha('Riqueza', r.riqueza)}${fichaLinha('Exército', r.exercito)}
        ${faccoes.length ? `<p style="margin:4px 0"><b>Facções:</b> ${faccoes.map((f) => `<button class="btn btn-ghost btn-sm" data-fx-faccao="${f.id}">${esc(f.nome || '(sem nome)')}</button>`).join(' ')}</p>` : ''}
        ${r.tensoes ? `<h3 style="margin-top:var(--sp-3)">Tensões</h3><p style="white-space:pre-wrap">${esc(r.tensoes)}</p>` : ''}
        ${r.notas ? `<h3 style="margin-top:var(--sp-3)">Notas do mestre</h3><p style="white-space:pre-wrap">${esc(r.notas)}</p>` : ''}
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)">
        <button class="btn" onclick="App.fecharDrawer()">Fechar</button>
        <button class="btn btn-primary" id="fx-editar">${icon('pencil')} Editar</button>
      </div>`, (dr) => {
      dr.querySelector('#fx-editar').onclick = () => { App.fecharDrawer(); setTimeout(() => editorReino(App, id), 60); };
      bindFichaRelacoes(dr, App);
    });
  }
  function fichaFaccao(App, id) {
    const { esc } = U();
    const c = App.state.campanha;
    const f = (c.faccoes || []).find((x) => x.id === id);
    if (!f) return;
    const membros = (c.npcs || []).filter((n) => n.faccaoId === f.id);
    const reinos = (c.reinos || []).filter((r) => (r.faccoes || []).includes(f.id));
    App.drawer(f.nome || 'Facção', `
      <div class="card">
        ${fichaLinha('Atitude', f.atitude)}${fichaLinha('Tipo', f.tipo)}${fichaLinha('Objetivo', f.objetivo)}
        ${f.poder ? `<p style="margin:4px 0"><b>Poder:</b> influência ${f.poder.influencia}/100 · recursos ${esc(f.poder.recursos || '')} · alcance ${esc(f.poder.alcance || '')}</p>` : ''}
        ${membros.length ? `<p style="margin:4px 0"><b>Membros:</b> ${membros.map((n) => `<button class="btn btn-ghost btn-sm" data-fx-npc="${n.id}">${esc(n.nome || '(sem nome)')}</button>`).join(' ')}</p>` : ''}
        ${reinos.length ? `<p style="margin:4px 0"><b>Presente em:</b> ${reinos.map((r) => `<button class="btn btn-ghost btn-sm" data-fx-reino="${r.id}">${esc(r.nome || '(sem nome)')}</button>`).join(' ')}</p>` : ''}
        ${f.notas ? `<p style="white-space:pre-wrap;margin-top:var(--sp-2)">${esc(f.notas)}</p>` : ''}
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)">
        <button class="btn" onclick="App.fecharDrawer()">Fechar</button>
        <button class="btn btn-primary" id="fx-editar">${icon('pencil')} Editar</button>
      </div>`, (dr) => {
      dr.querySelector('#fx-editar').onclick = () => { App.fecharDrawer(); setTimeout(() => editorFaccao(App, id), 60); };
      bindFichaRelacoes(dr, App);
    });
  }
  function fichaNpcLeitura(App, id) {
    const { esc } = U();
    const c = App.state.campanha;
    const n = (c.npcs || []).find((x) => x.id === id);
    if (!n) return;
    const fac = (c.faccoes || []).find((f) => f.id === n.faccaoId);
    App.drawer(n.nome || 'NPC', `
      <div class="card">
        ${fichaLinha('Papel', n.papel)}${fichaLinha('Voz / maneirismo', n.notasVoz)}${fichaLinha('Segredos', n.segredos)}
        ${n.statBlock ? `<p style="margin:4px 0"><b>Stat block:</b> CA ${n.statBlock.ca} · PV ${n.statBlock.pv} · ${esc(n.statBlock.deslocamento || '')} · ${esc(n.statBlock.ataque || '')}</p>` : ''}
        ${fac ? `<p style="margin:4px 0"><b>Facção:</b> <button class="btn btn-ghost btn-sm" data-fx-faccao="${fac.id}">${esc(fac.nome || '(sem nome)')}</button></p>` : ''}
        ${n.notas ? `<p style="white-space:pre-wrap;margin-top:var(--sp-2)">${esc(n.notas)}</p>` : ''}
      </div>
      <div class="linha" style="justify-content:flex-end;margin-top:var(--sp-3)">
        <button class="btn" onclick="App.fecharDrawer()">Fechar</button>
        <button class="btn btn-primary" id="fx-editar">${icon('pencil')} Editar</button>
      </div>`, (dr) => {
      dr.querySelector('#fx-editar').onclick = () => { App.fecharDrawer(); setTimeout(() => editorNpc(App, id), 60); };
      bindFichaRelacoes(dr, App);
    });
  }
  function bindFichaRelacoes(dr, App) {
    dr.querySelectorAll('[data-fx-reino]').forEach((b) => { b.onclick = () => { App.fecharDrawer(); setTimeout(() => fichaReino(App, b.dataset.fxReino), 60); }; });
    dr.querySelectorAll('[data-fx-faccao]').forEach((b) => { b.onclick = () => { App.fecharDrawer(); setTimeout(() => fichaFaccao(App, b.dataset.fxFaccao), 60); }; });
    dr.querySelectorAll('[data-fx-npc]').forEach((b) => { b.onclick = () => { App.fecharDrawer(); setTimeout(() => fichaNpcLeitura(App, b.dataset.fxNpc), 60); }; });
    dr.querySelectorAll('[data-fx-assent]').forEach((b) => { b.onclick = () => { App.fecharDrawer(); setTimeout(() => editorAssentamento(App, b.dataset.fxAssent), 60); }; });
  }

  // ---- Tela do hub ----
  // ---- Hub Mundo (redesign do mestre): sub-abas por coleção, mesmo shell do Compêndio.
  // Locais · Facções · Panteão · Assentamentos (com Reinos) · NPCs (+ atalho Mapas).
  const SUBS_MUNDO = [
    ['locais', 'Locais'], ['faccoes', 'Facções'], ['panteao', 'Panteão'],
    ['assentamentos', 'Assentamentos'], ['npcs', 'NPCs'],
  ];
  const filtroNpc = { q: '', papel: '' }; // view-state da busca (fora do save)

  g.DND.telas.mundo = {
    titulo: 'Mundo',
    render(el, App) {
      if (ehJogador(App)) { bloqueioMestre(el); return; }
      const c = App.state.campanha;
      const { esc, estadoVazio } = U();
      const E = g.DND.entidades;

      // Sub ativa: aceita o legado sub='mundo' (redirect antigo) e deep-link {tipo} → coleção certa.
      let sub = App.state.params.sub;
      if (!SUBS_MUNDO.some((s) => s[0] === sub)) {
        const porTipo = { faccao: 'faccoes', reino: 'assentamentos', deidade: 'panteao', assentamento: 'assentamentos', local: 'locais' };
        sub = porTipo[App.state.params.tipo] || 'locais';
      }

      // Deep-links: {abrir,tipo} (registro de entidades) e {abrir}/{criar} de NPC.
      consumirAbrir(App);
      if (sub === 'npcs') {
        if (App.state.params.criar) { delete App.state.params.criar; setTimeout(() => editorNpc(App, null), 0); }
        else if (App.state.params.abrir) { const id = App.state.params.abrir; delete App.state.params.abrir; setTimeout(() => editorNpc(App, id), 0); }
      }

      // Índices O(1) construídos UMA vez por render: id→entidade (para os chips) e
      // parentId→filhos (para as interconexões). Antes cada card re-escaneava as
      // coleções e cada chip fazia outro find linear → O(n²)/O(n³) no hub.
      const idx = E ? E.indicePorId(c) : null;
      const agrupar = (arr, chaveFn) => { const m = new Map(); (arr || []).forEach((x) => { const k = chaveFn(x); if (k == null) return; if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; };
      const npcPorLocal = agrupar(c.npcs, (n) => n.localId);
      const npcPorFaccao = agrupar(c.npcs, (n) => n.faccaoId);
      const npcPorDeidade = agrupar(c.npcs, (n) => n.deidadeId);
      const missaoPorLocal = agrupar(c.missoes, (m) => m.localId);
      const assentPorLocal = agrupar(c.assentamentos, (a) => a.localId);
      const faccaoPorDeidade = agrupar(c.faccoes, (f) => f.deidadeId);

      const chip = (tipo, id) => (E ? E.refChip(tipo, id, c, null, idx) : '');
      const chipsLinha = (chips) => (chips ? `<div class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);flex-wrap:wrap">${chips}</div>` : '');
      const truncar = (t, n) => { t = String(t || ''); return t.length > n ? esc(t.slice(0, n)) + '…' : esc(t); };

      // ---- Cards por coleção (interconexão via refChip do registro central) ----
      const cardLocal = (l) => {
        const chips = (npcPorLocal.get(l.id) || []).map((n) => chip('npc', n.id))
          .concat((missaoPorLocal.get(l.id) || []).map((m) => chip('missao', m.id)))
          .concat((assentPorLocal.get(l.id) || []).map((a) => chip('assentamento', a.id))).join('');
        return `<div class="card opcao-cartao" data-mn-local="${esc(l.id)}" role="button" tabindex="0" style="cursor:pointer">
          <div class="card-titulo"><h3>${esc(l.nome || '(sem nome)')}</h3>${l.mapaId ? `<span class="badge">${icon('compass')} ${esc(nomePorId(c.mapas, l.mapaId) || 'mapa')}</span>` : ''}</div>
          ${l.descricao ? `<p style="margin:0;font-size:.88rem;color:var(--ink-dim)">${truncar(l.descricao, 140)}</p>` : ''}
          ${chipsLinha(chips)}
        </div>`;
      };
      const badgeAtitude = (atitude) => {
        const cls = /hostil/i.test(atitude) ? 'badge-cond' : /aliad/i.test(atitude) ? 'badge-ok' : '';
        return `<span class="badge ${cls}">${esc(atitude || 'neutra')}</span>`;
      };
      const cardFaccao = (f) => {
        const chips = (npcPorFaccao.get(f.id) || []).map((n) => chip('npc', n.id))
          .concat(f.deidadeId ? [chip('deidade', f.deidadeId)] : [])
          .concat(f.localBaseId ? [chip('local', f.localBaseId)] : []).join('');
        return `<div class="card opcao-cartao" data-mn-faccao="${esc(f.id)}" role="button" tabindex="0" style="cursor:pointer">
          <div class="card-titulo"><h3>${esc(f.nome || '(sem nome)')}</h3>${badgeAtitude(f.atitude)}</div>
          ${f.objetivo ? `<p style="margin:0;font-size:.88rem;color:var(--ink-dim)">${truncar(f.objetivo, 140)}</p>` : ''}
          ${chipsLinha(chips)}
        </div>`;
      };
      const cardDeidade = (d2) => {
        const chips = (npcPorDeidade.get(d2.id) || []).map((n) => chip('npc', n.id))
          .concat((faccaoPorDeidade.get(d2.id) || []).map((f) => chip('faccao', f.id))).join('');
        return `<div class="card opcao-cartao" data-mn-deidade="${esc(d2.id)}" role="button" tabindex="0" style="cursor:pointer">
          <div class="card-titulo"><h3>${esc(d2.nome || '(sem nome)')}</h3><span class="badge">${esc(d2.alinhamento || 'N')}</span></div>
          ${d2.titulos ? `<p class="subtipo" style="margin:0 0 4px">${truncar(d2.titulos, 90)}</p>` : ''}
          ${(d2.dominios || []).length ? `<div class="linha" style="gap:var(--sp-1);flex-wrap:wrap">${d2.dominios.map((dm) => `<span class="badge">${esc(dm)}</span>`).join('')}</div>` : ''}
          ${chipsLinha(chips)}
        </div>`;
      };
      const cardAssentamento = (a) => {
        const gov = a.governo ? (nomePorId(TIPOS_GOVERNO, a.governo.tipo, 'rotulo') || a.governo.tipo || '') : '';
        const pop = a.demografia ? (a.demografia.populacao || '') : '';
        const chips = (a.localId ? [chip('local', a.localId)] : []).join('');
        return `<div class="card opcao-cartao" data-mn-assent="${esc(a.id)}" role="button" tabindex="0" style="cursor:pointer">
          <div class="card-titulo"><h3>${esc(a.nome || '(sem nome)')}</h3>${a.tipo ? `<span class="badge">${esc(a.tipo)}</span>` : ''}</div>
          ${(gov || pop) ? `<p style="margin:0;font-size:.88rem;color:var(--ink-dim)">${esc([gov, pop && 'pop. ' + pop].filter(Boolean).join(' · '))}</p>` : ''}
          ${chipsLinha(chips)}
        </div>`;
      };
      const cardReino = (r) => `
        <div class="card opcao-cartao" data-mn-reino="${esc(r.id)}" role="button" tabindex="0" style="cursor:pointer">
          <div class="card-titulo"><h3>${esc(r.nome || '(sem nome)')}</h3>${r.tipoGoverno ? `<span class="badge">${esc(r.tipoGoverno)}</span>` : ''}</div>
          ${r.descricao ? `<p style="margin:0;font-size:.88rem;color:var(--ink-dim)">${truncar(r.descricao, 120)}</p>` : ''}
        </div>`;
      const cardNpc = (n) => {
        const fac = n.faccaoId && idx ? idx.faccao.get(n.faccaoId) : (n.faccaoId ? (c.faccoes || []).find((f) => f.id === n.faccaoId) : null);
        const chips = (n.localId ? [chip('local', n.localId)] : []).concat(fac ? [chip('faccao', fac.id)] : []).join('');
        return `<div class="card opcao-cartao" data-mn-npc="${esc(n.id)}" role="button" tabindex="0" style="cursor:pointer">
          <div class="linha" style="gap:var(--sp-3);align-items:center">
            <span class="mon-token" aria-hidden="true" style="border-radius:50%;color:var(--accent-2)">${esc(g.DND.avatar.letrasDe(n.nome || '?'))}</span>
            <div style="flex:1;min-width:0"><b>${esc(n.nome || '(sem nome)')}</b> ${n.mestreOnly ? `<span title="Só o mestre vê">${icon('lock')}</span>` : ''}<div class="subtipo">${esc(n.papel || 'sem papel definido')}</div></div>
            ${fac ? badgeAtitude(fac.atitude) : ''}
          </div>
          <div class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);flex-wrap:wrap">
            ${chips}
            <button class="btn btn-sm btn-ghost" data-mn-npc-ed="${esc(n.id)}" aria-label="Editar ${esc(n.nome || 'NPC')}" style="margin-left:auto">${icon('pencil', { label: 'Editar' })}</button>
          </div>
        </div>`;
      };

      // ---- Coleção ativa + hero contextual ----
      const npcsFiltrados = () => {
        const q = filtroNpc.q.trim().toLowerCase();
        return (c.npcs || []).filter((n) =>
          (!q || ((n.nome || '') + ' ' + (n.papel || '')).toLowerCase().includes(q)) &&
          (!filtroNpc.papel || (n.papel || '') === filtroNpc.papel));
      };
      const conta = {
        locais: (c.locais || []).length, faccoes: (c.faccoes || []).length, panteao: (c.deidades || []).length,
        assentamentos: (c.assentamentos || []).length + (c.reinos || []).length, npcs: (c.npcs || []).length,
      };
      const ROT_CONTA = { locais: 'locais', faccoes: 'facções', panteao: 'divindades', assentamentos: 'assentamentos', npcs: 'NPCs' };
      const ACAO_NOVO = {
        locais: ['mundo-novo-local', 'Novo local'], faccoes: ['mundo-nova-faccao', 'Nova facção'],
        panteao: ['mundo-nova-deidade', 'Nova divindade'], assentamentos: ['mundo-novo-assentamento', 'Novo assentamento'],
        npcs: ['npc-novo', 'Novo NPC'],
      };
      const [novoId, novoRot] = ACAO_NOVO[sub];

      const gridDe = {
        locais: () => (c.locais || []).length ? `<div class="grid-3">${c.locais.map(cardLocal).join('')}</div>`
          : estadoVazio(icon('pin'), 'Nenhum local', 'Anote vilas, masmorras e tavernas — e vincule mapas e NPCs a elas.', `<button class="btn btn-primary" data-cta="local">${icon('plus')} Criar o primeiro local</button>`),
        faccoes: () => (c.faccoes || []).length ? `<div class="grid-3">${c.faccoes.map(cardFaccao).join('')}</div>`
          : estadoVazio(icon('banner'), 'Nenhuma facção', 'Guildas, cultos e casas nobres dão vida política ao mundo.', `<button class="btn btn-primary" data-cta="faccao">${icon('plus')} Criar a primeira facção</button>`),
        panteao: () => (c.deidades || []).length ? `<div class="grid-3">${c.deidades.map(cardDeidade).join('')}</div>`
          : estadoVazio(icon('deity'), 'Nenhuma divindade', 'Deuses e heróis divinos que moldam o mundo — gere um panteão nas Ferramentas.', `<button class="btn btn-primary" data-cta="deidade">${icon('plus')} Criar a primeira divindade</button>`),
        assentamentos: () => `
          ${(c.assentamentos || []).length ? `<div class="grid-3">${c.assentamentos.map(cardAssentamento).join('')}</div>`
            : estadoVazio(icon('village'), 'Nenhum assentamento', 'Vilas, cidades e fortalezas que pontuam o mapa do mundo.', `<button class="btn btn-primary" data-cta="assentamento">${icon('plus')} Criar o primeiro assentamento</button>`)}
          <div class="cab-secao" style="margin-top:var(--sp-4)">Reinos</div>
          ${(c.reinos || []).length ? `<div class="grid-3">${c.reinos.map(cardReino).join('')}</div>` : '<p class="ajuda-inline">Nenhum reino ainda.</p>'}
          <div class="linha" style="margin-top:var(--sp-2)"><button class="btn btn-sm" id="mundo-novo-reino">${icon('plus')} Novo reino</button></div>`,
        npcs: () => {
          const lista = npcsFiltrados();
          const papeis = [...new Set((c.npcs || []).map((n) => n.papel).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt'));
          const busca = `<div class="linha nao-imprimir" style="gap:var(--sp-2);margin-bottom:var(--sp-3)">
            <input type="search" id="mundo-busca-npc" placeholder="Buscar NPC…" value="${esc(filtroNpc.q)}" aria-label="Buscar NPC" style="flex:1;min-width:200px">
            <select id="mundo-papel-npc" aria-label="Filtrar por papel" style="width:auto"><option value="">Todos os papéis</option>${papeis.map((p) => `<option value="${esc(p)}" ${filtroNpc.papel === p ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
          </div>`;
          if (!(c.npcs || []).length) return estadoVazio(icon('mask'), 'Nenhum NPC ainda', 'Crie o elenco do seu mundo: aliados, vilões e figurantes memoráveis.', `<button class="btn btn-primary" id="npc-cta">${icon('plus')} Criar o primeiro NPC</button>`);
          return busca + (lista.length ? `<div class="grid-3" id="mundo-grid-npc">${lista.map(cardNpc).join('')}</div>`
            : `<div id="mundo-grid-npc">${estadoVazio('🔎', 'Nenhum NPC encontrado', 'Ajuste a busca ou o filtro de papel.')}</div>`);
        },
      };

      el.innerHTML = `
        <div class="tela-hero">
          <h2>${icon('world')} Mundo <span class="badge">${conta[sub]} ${ROT_CONTA[sub]}</span></h2>
          <span class="tela-hero-acoes">
            ${sub === 'npcs' ? `<button class="btn btn-sm" id="npc-grafo" ${(c.npcs || []).length ? '' : 'disabled'}>${icon('web')} Grafo</button>` : ''}
            <button class="btn btn-sm btn-ghost" id="mundo-exportar" title="Compila deidades, facções, assentamentos, locais e NPCs num documento imprimível">${icon('world')} Exportar mundo</button>
            <button class="btn btn-sm btn-primary" id="${novoId}">${icon('plus')} ${novoRot}</button>
          </span>
        </div>
        <div class="sub-abas">
          ${SUBS_MUNDO.map(([id, rot]) => `<button class="btn btn-sm ${sub === id ? 'btn-primary' : ''}" onclick="App.navegar('mundoHub',{sub:'${id}'})">${esc(rot)}</button>`).join('')}
          <button class="btn btn-sm" onclick="App.navegar('mundoHub',{sub:'mapas'})">${icon('compass')} Mapas</button>
        </div>
        <div id="mundo-corpo">${gridDe[sub]()}</div>`;

      // ---- Binds ----
      const bb = (sel, fn) => { const b = el.querySelector(sel); if (b) b.onclick = fn; };
      bb('#mundo-exportar', () => exportarMundo(App));
      bb('#mundo-novo-local', () => editorLocal(App, null));
      bb('#mundo-nova-faccao', () => editorFaccao(App, null));
      bb('#mundo-nova-deidade', () => editorDeidade(App, null));
      bb('#mundo-novo-assentamento', () => editorAssentamento(App, null));
      bb('#mundo-novo-reino', () => editorReino(App, null));
      bb('#npc-novo', () => editorNpc(App, null));
      bb('#npc-cta', () => editorNpc(App, null));
      bb('#npc-grafo', () => abrirGrafo(App));
      el.querySelectorAll('[data-cta]').forEach((b) => {
        const abre = { local: editorLocal, faccao: editorFaccao, deidade: editorDeidade, assentamento: editorAssentamento };
        b.onclick = () => abre[b.dataset.cta] && abre[b.dataset.cta](App, null);
      });
      const bindCards = (raiz) => {
        // Chips [data-ref-abrir] têm handler global delegado — o clique no card os ignora.
        const semChip = (fn) => (ev) => { if (ev.target.closest('[data-ref-abrir]') || ev.target.closest('[data-mn-npc-ed]')) return; fn(ev); };
        raiz.querySelectorAll('[data-mn-local]').forEach((b) => { b.onclick = semChip(() => editorLocal(App, b.dataset.mnLocal)); });
        raiz.querySelectorAll('[data-mn-faccao]').forEach((b) => { b.onclick = semChip(() => fichaFaccao(App, b.dataset.mnFaccao)); });
        raiz.querySelectorAll('[data-mn-deidade]').forEach((b) => { b.onclick = semChip(() => editorDeidade(App, b.dataset.mnDeidade)); });
        raiz.querySelectorAll('[data-mn-assent]').forEach((b) => { b.onclick = semChip(() => editorAssentamento(App, b.dataset.mnAssent)); });
        raiz.querySelectorAll('[data-mn-reino]').forEach((b) => { b.onclick = semChip(() => fichaReino(App, b.dataset.mnReino)); });
        raiz.querySelectorAll('[data-mn-npc]').forEach((b) => { b.onclick = semChip(() => editorNpc(App, b.dataset.mnNpc)); });
        raiz.querySelectorAll('[data-mn-npc-ed]').forEach((b) => { b.onclick = () => editorNpc(App, b.dataset.mnNpcEd); });
      };
      bindCards(el);

      // Busca de NPCs: re-pinta só a grade (mantém o foco no input).
      const buscaInp = el.querySelector('#mundo-busca-npc');
      const papelSel = el.querySelector('#mundo-papel-npc');
      const repintarNpcs = () => {
        const grid = el.querySelector('#mundo-grid-npc');
        if (!grid) return;
        const lista = npcsFiltrados();
        grid.innerHTML = lista.length ? lista.map(cardNpc).join('') : estadoVazio('🔎', 'Nenhum NPC encontrado', 'Ajuste a busca ou o filtro de papel.');
        grid.className = lista.length ? 'grid-3' : '';
        bindCards(grid);
      };
      if (buscaInp) buscaInp.addEventListener('input', U().debounce(() => { filtroNpc.q = buscaInp.value; repintarNpcs(); }, 150));
      if (papelSel) papelSel.onchange = () => { filtroNpc.papel = papelSel.value; repintarNpcs(); };
    },
  };

})(typeof window !== 'undefined' ? window : globalThis);
