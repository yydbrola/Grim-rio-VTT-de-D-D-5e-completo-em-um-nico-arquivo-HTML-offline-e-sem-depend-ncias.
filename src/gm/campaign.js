/* Ferramentas de campanha do mestre (§14): visão geral (dashboard + checklist
   de prep + facções/locais/tesouro), galeria de NPCs (com grafo de relações),
   quest tracker de missões e diário da campanha. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // ================= Lógica pura (funciona em Node, sem document) =================

  // Checklist de prep (§5): condições REAIS da campanha, calculadas ao vivo.
  function checklistStatus(c) {
    return {
      pcs: (c.personagens || []).length > 0,
      npcs: (c.npcs || []).length >= 2,
      local: (c.locais || []).some((l) => l && l.mapaId),
      missao: (c.missoes || []).length > 0,
      encontro: (c.encontros || []).length > 0,
    };
  }

  // Nome aleatório das tabelas (nunca Math.random — rng vem de DND.prng).
  function gerarNome(rng, tabelas, cultura) {
    const t = tabelas && tabelas.nomes && tabelas.nomes[cultura];
    if (!t) return '';
    const lista = rng.chance(0.5) ? t.fem : t.masc;
    return rng.pick(lista) + ' ' + rng.pick(t.familia);
  }

  function iniciais(nome) {
    const partes = String(nome || '?').trim().split(/\s+/).slice(0, 2);
    return partes.map((p) => (p[0] || '').toUpperCase()).join('') || '?';
  }

  g.DND.gmCampanha = { checklistStatus, gerarNome, iniciais };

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

  // Lembrar seções <details> abertas entre re-renders (commit re-renderiza tudo).
  const secoesAbertas = { panteao: false, faccoes: false, assentamentos: false, locais: false, tesouro: false, eventos: false };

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

      // ---- Checklist de prep ----
      const st = checklistStatus(c);
      const chaves = Object.keys(c.prepChecklist || { pcs: 1, npcs: 1, local: 1, missao: 1, encontro: 1 });
      const passos = {
        pcs: { rotulo: 'Criar os personagens dos jogadores', dica: 'Pelo menos 1 PC na campanha.', nav: 'criar', btn: `${icon('plus')} Criar PC` },
        npcs: { rotulo: 'Dar vida a pelo menos 2 NPCs', dica: 'Um aliado e um antagonista já bastam.', nav: 'npcs', criar: 1, btn: `${icon('plus')} Criar NPC` },
        local: { rotulo: 'Anotar um local com mapa', dica: 'Cadastre um local no gazetteer e vincule um mapa.', nav: (c.mapas || []).length ? null : 'mapas', btn: (c.mapas || []).length ? `${icon('plus')} Criar local` : `${icon('compass')} Criar mapa` },
        missao: { rotulo: 'Esboçar a primeira missão', dica: 'Um gancho, dois objetivos e uma recompensa.', nav: 'missoes', criar: 1, btn: `${icon('plus')} Criar missão` },
        encontro: { rotulo: 'Preparar um encontro', dica: 'Monte o combate no Modo Sessão.', nav: 'sessao', btn: `${icon('sword')} Preparar` },
      };
      const feitos = chaves.filter((k) => st[k]).length;
      const checklistHtml = `
        <div class="card" id="vg-checklist">
          <div class="card-titulo"><h3>📋 Checklist de prep ${tip('Os 5 passos para a sua primeira sessão. Cada ✓ acende sozinho quando o conteúdo existe de verdade na campanha.')}</h3>
            <span class="badge badge-acento">${feitos}/${chaves.length}</span></div>
          ${chaves.map((k) => {
            const p = passos[k];
            if (!p) return '';
            return `<div class="linha" style="justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--borda,rgba(128,128,128,.15))">
              <span>${st[k] ? icon('check') : '⬜'} <b>${esc(p.rotulo)}</b><br><span style="font-size:.8rem;color:var(--ink-faint)">${esc(p.dica)}</span></span>
              ${st[k] ? '<span class="badge">feito</span>' : `<button class="btn btn-sm" data-passo="${esc(k)}">${p.btn}</button>`}
            </div>`;
          }).join('')}
          ${feitos === chaves.length ? `
            <div class="linha" style="justify-content:space-between;align-items:center;margin-top:var(--sp-3);padding:10px;border-radius:8px;background:rgba(80,160,90,.14)">
              <b>${icon('party')} Pronto para a primeira sessão!</b>
              <button class="btn btn-primary" data-nav="sessao">→ Modo Sessão</button>
            </div>` : ''}
        </div>`;

      // ---- Cards de resumo ----
      const pcsHtml = `
        <div class="card">
          <div class="card-titulo"><h3>${icon('wizard')} Personagens</h3><button class="btn btn-sm" data-nav="criar">${icon('plus')} Novo</button></div>
          ${c.personagens.length ? c.personagens.map((pc) => {
            let classeTxt = '', pvTxt = '—';
            try {
              const d = g.DND.calc.derivar(pc);
              classeTxt = pc.classes.map((cl) => {
                const def = (D().classes || {})[cl.classe];
                const sc = cl.subclasse && g.DND.calc.getSubclasse ? g.DND.calc.getSubclasse(def, cl.subclasse) : null;
                return (def ? def.nome : cl.classe) + (sc ? ' (' + sc.nome + ')' : '') + ' ' + cl.nivel;
              }).join(' / ');
              const atual = pc.pv.atual == null ? d.pvMax : pc.pv.atual;
              pvTxt = atual + '/' + d.pvMax + ' PV';
            } catch (e) { classeTxt = 'ficha incompleta'; }
            return `<button class="btn btn-ghost" data-pc="${esc(pc.id)}" style="width:100%;justify-content:space-between;display:flex;text-align:left">
              <span><b>${esc(pc.identidade.nome || 'Sem nome')}</b> <span style="color:var(--ink-faint);font-size:.85rem">${esc(classeTxt)}</span></span>
              <span class="badge">${esc(pvTxt)}</span></button>`;
          }).join('') : estadoVazio(icon('wizard'), 'Nenhum personagem', 'Crie o primeiro herói da mesa.',
            `<button class="btn btn-primary btn-sm" data-nav="criar">${icon('plus')} Criar personagem</button>`)}
        </div>`;

      const ativas = (c.missoes || []).filter((m) => m.estado === 'ativa');
      const missoesHtml = `
        <div class="card">
          <div class="card-titulo"><h3>${icon('pin')} Missões ativas</h3><button class="btn btn-sm" data-nav="missoes">Ver todas</button></div>
          ${ativas.length ? ativas.slice(0, 5).map((m) =>
            `<p style="margin:4px 0"><b>${esc(m.titulo || '(sem título)')}</b> <span class="badge badge-acento">ativa</span></p>`
          ).join('') : estadoVazio(icon('pin'), 'Nenhuma missão ativa', 'Ative uma missão do quadro para os heróis perseguirem.',
            `<button class="btn btn-primary btn-sm" data-nav="missoes" data-criar="1">${icon('plus')} Criar missão</button>`)}
        </div>`;

      const prepHtml = `
        <div class="card">
          <h3>🗒️ Próxima sessão ${tip('Notas rápidas de preparação: cenas prováveis, NPCs em jogo, recompensas. Só o mestre vê.')}</h3>
          <textarea id="vg-prep" rows="5" placeholder="Cena de abertura, 3 encontros possíveis, o segredo que pode vazar...">${esc(c.meta.prepNotas || '')}</textarea>
        </div>`;

      const diarioRec = (c.diario || []).slice().sort((a, b) => String(b.quando || '').localeCompare(String(a.quando || ''))).slice(0, 3);
      const diarioHtml = `
        <div class="card">
          <div class="card-titulo"><h3>${icon('diary')} Diário recente</h3><button class="btn btn-sm" data-nav="diario">Abrir diário</button></div>
          ${diarioRec.length ? diarioRec.map((e) =>
            `<p style="margin:4px 0"><span class="badge">Sessão ${e.sessao != null ? e.sessao : '—'}</span> <b>${esc(e.titulo || '(sem título)')}</b><br>
             <span style="font-size:.8rem;color:var(--ink-faint)">${esc(fmtData(e.quando))}</span></p>`
          ).join('') : estadoVazio(icon('diary'), 'Diário vazio', 'Registre o que aconteceu para nunca perder o fio da história.',
            `<button class="btn btn-primary btn-sm" data-nav="diario">${icon('plus')} Primeira entrada</button>`)}
        </div>`;

      // ---- Facções ----
      const faccoesHtml = `
        <details id="sec-faccoes"${secoesAbertas.faccoes ? ' open' : ''}>
          <summary style="cursor:pointer;padding:8px 0"><b>🏳️ Facções</b> <span class="badge">${(c.faccoes || []).length}</span></summary>
          <div class="card">
            ${(c.faccoes || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Objetivo</th><th>Atitude</th><th>Membros</th><th></th></tr></thead><tbody>
              ${c.faccoes.map((f) => {
                const membros = (c.npcs || []).filter((n) => n.faccaoId === f.id).map((n) => n.nome || '(sem nome)');
                return `<tr>
                <td><b>${esc(f.nome)}</b></td><td>${esc(f.objetivo || '')}</td>
                <td><span class="badge${f.atitude === 'hostil' ? ' badge-cond' : f.atitude === 'aliada' ? ' badge-acento' : ''}">${esc(nomePorId(ATITUDES, f.atitude, 'rotulo') || f.atitude || 'neutra')}</span></td>
                <td style="font-size:.82rem">${membros.length ? esc(membros.join(', ')) : '<span style="color:var(--ink-faint)">—</span>'}</td>
                <td style="text-align:right"><button class="btn btn-sm" data-ed-faccao="${esc(f.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`;
              }).join('')}
            </tbody></table>` : estadoVazio('🏳️', 'Nenhuma facção', 'Guildas, cultos e casas nobres dão vida política ao mundo.')}
            <button class="btn btn-sm" id="vg-nova-faccao" style="margin-top:var(--sp-2)">${icon('plus')} Nova facção</button>
          </div>
        </details>`;

      // ---- Locais (gazetteer) ----
      const locaisHtml = `
        <details id="sec-locais"${secoesAbertas.locais ? ' open' : ''}>
          <summary style="cursor:pointer;padding:8px 0"><b>${icon('pin')} Locais</b> <span class="badge">${(c.locais || []).length}</span></summary>
          <div class="card">
            ${(c.locais || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Descrição</th><th>Mapa</th><th>NPCs</th><th></th></tr></thead><tbody>
              ${c.locais.map((l) => {
                const npcsAqui = (c.npcs || []).filter((n) => n.localId === l.id).map((n) => n.nome || '(sem nome)');
                return `<tr>
                  <td><b>${esc(l.nome)}</b></td><td>${esc(l.descricao || '')}</td>
                  <td>${l.mapaId ? icon('compass') + ' ' + esc(nomePorId(c.mapas, l.mapaId) || '?') : '<span style="color:var(--ink-faint)">—</span>'}</td>
                  <td style="font-size:.82rem">${esc(npcsAqui.join(', ') || '—')}</td>
                  <td style="text-align:right"><button class="btn btn-sm" data-ed-local="${esc(l.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`;
              }).join('')}
            </tbody></table>` : estadoVazio(icon('pin'), 'Nenhum local', 'Anote vilas, masmorras e tavernas — e vincule mapas a elas.')}
            <button class="btn btn-sm" id="vg-novo-local" style="margin-top:var(--sp-2)">${icon('plus')} Novo local</button>
          </div>
        </details>`;

      // ---- Panteão ----
      const panteaoHtml = `
        <details id="sec-panteao"${secoesAbertas.panteao ? ' open' : ''}>
          <summary style="cursor:pointer;padding:8px 0"><b>${icon('deity')} Panteão</b> <span class="badge">${(c.deidades || []).length}</span></summary>
          <div class="card">
            ${(c.deidades || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Títulos</th><th>Alinhamento</th><th>Domínios</th><th></th></tr></thead><tbody>
              ${c.deidades.map((d2) => `<tr>
                <td><b>${esc(d2.nome)}</b></td><td>${esc(d2.titulos || '')}</td>
                <td><span class="badge">${esc(d2.alinhamento || 'N')}</span></td>
                <td style="font-size:.82rem">${esc((d2.dominios || []).join(', '))}</td>
                <td style="text-align:right"><button class="btn btn-sm" data-ed-deidade="${esc(d2.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}
            </tbody></table>` : estadoVazio(icon('deity'), 'Nenhuma divindade', 'Deuses, semideuses e heróis divinos que moldam o mundo.')}
            <button class="btn btn-sm" id="vg-nova-deidade" style="margin-top:var(--sp-2)">${icon('plus')} Nova divindade</button>
          </div>
        </details>`;

      // ---- Assentamentos ----
      const assentamentosHtml = `
        <details id="sec-assentamentos"${secoesAbertas.assentamentos ? ' open' : ''}>
          <summary style="cursor:pointer;padding:8px 0"><b>${icon('village')} Assentamentos</b> <span class="badge">${(c.assentamentos || []).length}</span></summary>
          <div class="card">
            ${(c.assentamentos || []).length ? `<table class="tabela"><thead><tr><th>Nome</th><th>Tipo</th><th>Governo</th><th>Pop.</th><th></th></tr></thead><tbody>
              ${c.assentamentos.map((a) => `<tr>
                <td><b>${esc(a.nome)}</b></td>
                <td>${esc(a.tipo || '')}</td>
                <td>${esc(a.governo ? (nomePorId(TIPOS_GOVERNO, a.governo.tipo, 'rotulo') || a.governo.tipo) : '')}</td>
                <td style="font-size:.82rem">${esc(a.demografia ? a.demografia.populacao : '')}</td>
                <td style="text-align:right"><button class="btn btn-sm" data-ed-assentamento="${esc(a.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}
            </tbody></table>` : estadoVazio(icon('village'), 'Nenhum assentamento', 'Vilas, cidades e fortalezas que pontuam o mapa do mundo.')}
            <button class="btn btn-sm" id="vg-novo-assentamento" style="margin-top:var(--sp-2)">${icon('plus')} Novo assentamento</button>
          </div>
        </details>`;

      // ---- Tesouro ----
      const tesouroHtml = `
        <details id="sec-tesouro"${secoesAbertas.tesouro ? ' open' : ''}>
          <summary style="cursor:pointer;padding:8px 0"><b>${icon('coin')} Tesouro</b> <span class="badge">${(c.tesouro || []).length}</span></summary>
          <div class="card">
            ${(c.tesouro || []).length ? `<table class="tabela"><thead><tr><th>Item</th><th>Valor</th><th>Com quem</th><th>Notas</th><th></th></tr></thead><tbody>
              ${c.tesouro.map((t) => `<tr>
                <td><b>${esc(t.nome)}</b></td><td>${esc(t.valor || '')}</td><td>${esc(t.quem || '')}</td><td style="font-size:.82rem">${esc(t.notas || '')}</td>
                <td style="text-align:right"><button class="btn btn-sm" data-ed-tesouro="${esc(t.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}
            </tbody></table>` : estadoVazio(icon('coin'), 'Cofre vazio', 'Registre itens e moedas entregues ao grupo — quem carrega o quê.')}
            <button class="btn btn-sm" id="vg-novo-tesouro" style="margin-top:var(--sp-2)">${icon('plus')} Novo item</button>
          </div>
        </details>`;

      // ---- Calendário: eventos e festivais ----
      const eventos = (cal.eventos || []).slice().sort((a, b) => (a.mes - b.mes) || (a.dia - b.dia));
      const diasAte = (ev) => {
        const atual = ((parseInt(cal.mes, 10) || 1) - 1) * 30 + (parseInt(cal.dia, 10) || 1);
        let alvo = ((ev.mes - 1) * 30 + ev.dia) - atual;
        if (alvo < 0) alvo += 360; // recorrência anual (calendário simples 12×30)
        return alvo;
      };
      const proximos = eventos.map((e) => ({ e, d: diasAte(e) })).sort((a, b) => a.d - b.d).slice(0, 3);
      const eventosHtml = `
        <details id="sec-eventos"${secoesAbertas.eventos ? ' open' : ''}>
          <summary style="cursor:pointer;padding:8px 0"><b>${icon('calendar')} Calendário — eventos e festivais</b> <span class="badge">${eventos.length}</span></summary>
          <div class="card">
            ${proximos.length ? `<p class="ajuda-inline">Próximos: ${proximos.map((p) => `<span class="badge badge-acento">${esc(p.e.titulo)} — ${p.d === 0 ? 'hoje' : 'em ' + p.d + ' dia(s)'}</span>`).join(' ')}</p>` : ''}
            ${eventos.length ? `<table class="tabela"><thead><tr><th>Data</th><th>Evento</th><th>Divindade</th><th>Recorrente</th><th></th></tr></thead><tbody>
              ${eventos.map((ev) => `<tr>
                <td>Dia ${ev.dia}/${ev.mes}</td><td><b>${esc(ev.titulo)}</b>${ev.notas ? `<br><span style="font-size:.82rem;color:var(--ink-dim)">${esc(ev.notas)}</span>` : ''}</td>
                <td>${ev.deidadeId ? icon('deity') + ' ' + esc(nomePorId(c.deidades, ev.deidadeId) || '?') : '<span style="color:var(--ink-faint)">—</span>'}</td>
                <td>${ev.recorrente ? '↻ anual' : '—'}</td>
                <td style="text-align:right"><button class="btn btn-sm" data-ed-evento="${esc(ev.id)}">${icon('pencil', { label: 'Editar' })}</button></td></tr>`).join('')}
            </tbody></table>` : estadoVazio(icon('calendar'), 'Nenhum evento', 'Feriados, festivais religiosos e datas importantes aparecem aqui e alertam na sessão.')}
            <button class="btn btn-sm" id="vg-novo-evento" style="margin-top:var(--sp-2)">${icon('plus')} Novo evento</button>
          </div>
        </details>`;

      // Medalhões read-only (Salão da Guilda): agregados leves, sem commit.
      const pcsTodos = c.personagens || [];
      const nivelMedio = pcsTodos.length
        ? Math.round(pcsTodos.reduce((s, p) => s + (p.classes || []).reduce((a, e2) => a + (e2.nivel || 1), 0), 0) / pcsTodos.length) : 0;
      const ouroGrupo = Math.floor(pcsTodos.reduce((s, p) => {
        const mo = p.moedas || {};
        return s + (mo.po || 0) + (mo.pl || 0) * 10 + (mo.pp || 0) / 10 + (mo.pe || 0) / 2 + (mo.pc || 0) / 100;
      }, 0));
      const medalhao = (v, r) => `<div class="medalhao"><div class="num">${v}</div><div class="rot">${r}</div></div>`;

      el.innerHTML = `
        <div class="card proclamacao">
          <div class="linha" style="gap:var(--sp-2);margin-bottom:var(--sp-2)">
            <span class="badge badge-selo">Campanha ativa</span>
            <span class="badge badge-acento">Sessão ${parseInt(c.meta.sessaoAtual, 10) || 0}</span>
          </div>
          <input type="text" id="vg-nome" class="procl-nome" value="${esc(c.meta.nome || '')}" placeholder="A Maldição de Vharzum" aria-label="Nome da campanha" title="Nome da campanha — clique para editar">
          <hr class="procl-regua">
          <label class="campo" style="margin-bottom:var(--sp-2)"><span class="rotulo">Premissa</span>
            <input type="text" id="vg-premissa" value="${esc(c.meta.premissa || '')}" placeholder="1–2 frases que resumem a campanha" style="font-style:italic"></label>
          <div class="linha" style="align-items:flex-end;flex-wrap:wrap">
            <label class="campo" style="max-width:120px"><span class="rotulo">Sessão atual ${tip('Número da sessão em andamento — usado nos recaps e save points.')}</span>
              <input type="number" id="vg-sessao" min="0" value="${parseInt(c.meta.sessaoAtual, 10) || 0}"></label>
            <label class="campo" style="max-width:90px"><span class="rotulo">Dia</span><input type="number" id="vg-dia" min="1" value="${parseInt(cal.dia, 10) || 1}"></label>
            <label class="campo" style="max-width:90px"><span class="rotulo">Mês</span><input type="number" id="vg-mes" min="1" max="12" value="${parseInt(cal.mes, 10) || 1}"></label>
            <label class="campo" style="max-width:110px"><span class="rotulo">Ano</span><input type="number" id="vg-ano" value="${parseInt(cal.ano, 10) || 1490}"></label>
            <span class="badge" title="Calendário da campanha">${icon('calendar')} Dia ${parseInt(cal.dia, 10) || 1} do mês ${parseInt(cal.mes, 10) || 1}, ${parseInt(cal.ano, 10) || 1490}</span>
            <span class="linha" style="gap:var(--sp-1)">
              <button class="btn btn-sm" id="vg-avancar-1" title="Avança o calendário e verifica prazos de missões ativas">+1 dia</button>
              <button class="btn btn-sm btn-ghost" id="vg-avancar-n" title="Avançar vários dias">+N…</button>
            </span>
            <span class="espaco" style="flex:1"></span>
            <button class="btn btn-sm btn-primary" id="vg-gerar-aventura" title="Gera uma aventura inicial (premissa, locais, NPCs, missões) e insere na campanha">${icon('sparkle')} Gerar aventura</button>
            <button class="btn btn-sm" id="vg-exportar-mundo" title="Compila deidades, facções, assentamentos, locais e NPCs num documento imprimível">${icon('world')} Exportar mundo</button>
          </div>
        </div>
        <div class="medalhoes" id="vg-medalhoes">
          ${medalhao(parseInt(c.meta.sessaoAtual, 10) || 0, 'Sessão')}
          ${medalhao(nivelMedio || '—', 'Nível médio')}
          ${medalhao(parseInt(cal.dia, 10) || 1, 'Dia in-game')}
          ${medalhao(ouroGrupo.toLocaleString('pt-BR'), 'Ouro do grupo')}
        </div>
        ${checklistHtml}
        <div class="grid-2">
          ${pcsHtml}
          ${missoesHtml}
          ${prepHtml}
          ${diarioHtml}
        </div>
        ${faccoesHtml}
        ${locaisHtml}
        ${panteaoHtml}
        ${assentamentosHtml}
        ${tesouroHtml}
        ${eventosHtml}`;

      bindVisaoGeral(el, App, passos);
    },
  };

  function bindVisaoGeral(el, App, passos) {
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

    // Checklist: navegar para a tela certa (ou abrir editor de local).
    el.querySelectorAll('[data-passo]').forEach((b) => {
      b.onclick = () => {
        const p = passos[b.dataset.passo];
        if (!p) return;
        if (b.dataset.passo === 'local' && !p.nav) { editorLocal(App, null); return; }
        const params = {};
        if (p.criar) params.criar = 1;
        App.navegar(p.nav, params);
      };
    });

    // PCs clicáveis → ficha.
    el.querySelectorAll('[data-pc]').forEach((b) => {
      b.onclick = () => { App.state.pcAtualId = b.dataset.pc; App.navegar('ficha', { sub: 'combate' }); };
    });

    // Seções colapsáveis: lembrar estado.
    [['#sec-panteao', 'panteao'], ['#sec-faccoes', 'faccoes'], ['#sec-assentamentos', 'assentamentos'], ['#sec-locais', 'locais'], ['#sec-tesouro', 'tesouro'], ['#sec-eventos', 'eventos']].forEach(([sel, chave]) => {
      const d = el.querySelector(sel);
      if (d) d.addEventListener('toggle', () => { secoesAbertas[chave] = d.open; });
    });

    // CRUD facções / locais / tesouro / panteão / assentamentos.
    const bindBtn = (sel, fn) => { const b = el.querySelector(sel); if (b) b.onclick = fn; };
    bindBtn('#vg-avancar-1', () => avancarDias(App, 1));
    bindBtn('#vg-avancar-n', () => {
      const n = parseInt(prompt('Avançar quantos dias?', '7'), 10);
      if (n > 0) avancarDias(App, n);
    });
    bindBtn('#vg-nova-faccao', () => editorFaccao(App, null));
    bindBtn('#vg-novo-local', () => editorLocal(App, null));
    bindBtn('#vg-novo-tesouro', () => editorTesouro(App, null));
    bindBtn('#vg-nova-deidade', () => editorDeidade(App, null));
    bindBtn('#vg-novo-assentamento', () => editorAssentamento(App, null));
    el.querySelectorAll('[data-ed-faccao]').forEach((b) => { b.onclick = () => editorFaccao(App, b.dataset.edFaccao); });
    el.querySelectorAll('[data-ed-local]').forEach((b) => { b.onclick = () => editorLocal(App, b.dataset.edLocal); });
    el.querySelectorAll('[data-ed-tesouro]').forEach((b) => { b.onclick = () => editorTesouro(App, b.dataset.edTesouro); });
    el.querySelectorAll('[data-ed-deidade]').forEach((b) => { b.onclick = () => editorDeidade(App, b.dataset.edDeidade); });
    el.querySelectorAll('[data-ed-assentamento]').forEach((b) => { b.onclick = () => editorAssentamento(App, b.dataset.edAssentamento); });
    bindBtn('#vg-novo-evento', () => editorEvento(App, null));
    el.querySelectorAll('[data-ed-evento]').forEach((b) => { b.onclick = () => editorEvento(App, b.dataset.edEvento); });
    bindBtn('#vg-exportar-mundo', () => exportarMundo(App));
    bindBtn('#vg-gerar-aventura', () => { if (g.DND.aventura) g.DND.aventura.abrir(App); });
  }

  // ---- Editor de evento do calendário (roadmap #7) ----
  function editorEvento(App, id) {
    secoesAbertas.eventos = true;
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
    secoesAbertas.faccoes = true;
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
    secoesAbertas.locais = true;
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
    secoesAbertas.tesouro = true;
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
    secoesAbertas.panteao = true;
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
    secoesAbertas.assentamentos = true;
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

  g.DND.telas.npcs = {
    titulo: 'NPCs',
    render(el, App) {
      if (ehJogador(App)) { bloqueioMestre(el); return; }
      const c = App.state.campanha;
      const { esc, estadoVazio } = U();

      // Deep-links: ?criar=1 abre criação; ?abrir=id abre o NPC. Limpar o
      // param para o drawer não reabrir a cada commit/re-render.
      if (App.state.params.criar) { delete App.state.params.criar; setTimeout(() => editorNpc(App, null), 0); }
      else if (App.state.params.abrir) { const id = App.state.params.abrir; delete App.state.params.abrir; setTimeout(() => editorNpc(App, id), 0); }

      el.innerHTML = `
        <div class="tela-hero">
          <h2>${icon('mask')} NPCs <span class="badge">${(c.npcs || []).length}</span></h2>
          <span class="tela-hero-acoes">
            <button class="btn" id="npc-grafo" ${(c.npcs || []).length ? '' : 'disabled'}>${icon('web')} Grafo</button>
            <button class="btn btn-primary" id="npc-novo">${icon('plus')} Novo NPC</button>
          </span>
        </div>
        ${(c.npcs || []).length ? `<div class="grid-3">
          ${c.npcs.map((n) => `
            <button class="card" data-abrir="${esc(n.id)}" style="cursor:pointer;text-align:center">
              <div aria-hidden="true">${portraitNpc(n, 72)}</div>
              <h3 style="margin:6px 0 2px">${esc(n.nome || '(sem nome)')} ${n.mestreOnly ? `<span title="Só o mestre vê">${icon('lock')}</span>` : ''}</h3>
              <p style="margin:0;color:var(--ink-dim);font-size:.88rem">${esc(n.papel || 'sem papel definido')}</p>
              <p style="margin:4px 0 0;font-size:.8rem;color:var(--ink-faint)">
                ${n.faccaoId ? '🏳️ ' + esc(nomePorId(c.faccoes, n.faccaoId) || '?') : ''}
                ${n.deidadeId ? ' ' + icon('deity') + ' ' + esc(nomePorId(c.deidades, n.deidadeId) || '?') : ''}
                ${n.localId ? ' ' + icon('pin') + ' ' + esc(nomePorId(c.locais, n.localId) || '?') : ''}
                ${!n.faccaoId && !n.deidadeId && !n.localId ? '&nbsp;' : ''}</p>
            </button>`).join('')}
        </div>` : estadoVazio(icon('mask'), 'Nenhum NPC ainda', 'Crie o elenco do seu mundo: aliados, vilões e figurantes memoráveis.',
          `<button class="btn btn-primary" id="npc-cta">${icon('plus')} Criar o primeiro NPC</button>`)}`;

      const novo = el.querySelector('#npc-novo');
      if (novo) novo.onclick = () => editorNpc(App, null);
      const cta = el.querySelector('#npc-cta');
      if (cta) cta.onclick = () => editorNpc(App, null);
      const grafo = el.querySelector('#npc-grafo');
      if (grafo) grafo.onclick = () => abrirGrafo(App);
      el.querySelectorAll('[data-abrir]').forEach((b) => { b.onclick = () => editorNpc(App, b.dataset.abrir); });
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
        <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" font-size="13" font-weight="bold" text-anchor="middle" fill="#fff">${esc(iniciais(n.nome))}</text>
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
      el.innerHTML = `
        <div class="tela-hero">
          <h2>${icon('pin')} Missões <span class="badge">${missoes.length}</span></h2>
          <span class="tela-hero-acoes"><button class="btn btn-primary" id="ms-nova">${icon('plus')} Nova missão</button></span>
        </div>
        ${missoes.length ? `<div class="grid-4">
          ${ESTADOS_MISSAO.map((est, idx) => {
            const nesta = missoes.filter((m) => m.estado === est.id);
            return `<div class="coluna">
              <h3 style="margin:0 0 8px">${est.icone} ${est.rotulo} <span class="badge">${nesta.length}</span></h3>
              ${nesta.map((m) => {
                const objs = m.objetivos || [];
                const feitos = objs.filter((o) => o.feito).length;
                return `<div class="card" style="margin-bottom:var(--sp-2)">
                  <b>${esc(m.titulo || '(sem título)')}</b> ${m.mestreOnly ? `<span title="Só o mestre vê">${icon('lock')}</span>` : ''}
                  ${m.descricao ? `<p style="font-size:.82rem;color:var(--ink-dim);margin:4px 0">${esc(m.descricao.slice(0, 90))}${m.descricao.length > 90 ? '…' : ''}</p>` : ''}
                  <div class="linha" style="gap:var(--sp-2);flex-wrap:wrap;margin-top:var(--sp-2)">
                    ${objs.length ? `<span class="badge">${icon('target')} ${feitos}/${objs.length}</span>` : ''}
                    ${m.localId ? `<span class="badge">${icon('pin')} ${esc(nomePorId(c.locais, m.localId) || '?')}</span>` : ''}
                  </div>
                  <div class="linha" style="gap:var(--sp-1);margin-top:var(--sp-2);justify-content:space-between">
                    <span class="linha" style="gap:var(--sp-1)">
                      ${idx > 0 ? `<button class="btn btn-sm btn-ghost" data-mover="${esc(m.id)}" data-para="${ESTADOS_MISSAO[idx - 1].id}" title="Mover para ${ESTADOS_MISSAO[idx - 1].rotulo}">◀</button>` : ''}
                      ${idx < ESTADOS_MISSAO.length - 1 ? `<button class="btn btn-sm btn-ghost" data-mover="${esc(m.id)}" data-para="${ESTADOS_MISSAO[idx + 1].id}" title="Mover para ${ESTADOS_MISSAO[idx + 1].rotulo}">▶</button>` : ''}
                    </span>
                    <button class="btn btn-sm" data-editar="${esc(m.id)}">${icon('pencil')} Editar</button>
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
        <div class="tela-hero">
          <h2>${icon('diary')} Diário da campanha <span class="badge">${entradas.length}</span></h2>
          <span class="tela-hero-acoes">
            ${mestre ? `<button class="btn" id="di-recap">${icon('note')} Recap da sessão</button>` : ''}
            ${(mestre && g.DND.aiProvider && g.DND.aiProvider.configurada()) ? `<button class="btn" id="di-ia-recap" onclick="App.iaRecap(3)">${icon('sparkle')} Recapitular últimas 3</button>` : ''}
            <button class="btn btn-primary" id="di-nova">${icon('plus')} Nova entrada</button>
          </span>
        </div>
        ${entradas.length ? entradas.map((e) => `
          <div class="card" style="margin-bottom:var(--sp-3)">
            <div class="card-titulo">
              <h3>${esc(e.titulo || '(sem título)')} ${e.mestreOnly ? `<span class="badge">${icon('lock')} mestre</span>` : ''}</h3>
              <span class="linha" style="gap:var(--sp-2)">
                <span class="badge">Sessão ${e.sessao != null ? e.sessao : '—'}</span>
                ${mestre ? `<button class="btn btn-sm" data-di-ed="${esc(e.id)}">${icon('pencil', { label: 'Editar' })}</button>
                  <button class="btn btn-sm btn-ghost" data-di-rm="${esc(e.id)}" aria-label="Apagar entrada">${icon('trash')}</button>` : ''}
              </span>
            </div>
            <p style="font-size:.78rem;color:var(--ink-faint);margin:0 0 6px">${esc(fmtData(e.quando))}</p>
            <p style="margin:0">${esc(e.texto || '').replace(/\n/g, '<br>')}</p>
          </div>`).join('')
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
  g.DND.telas.mundo = {
    titulo: 'Criação de Mundo',
    render(el, App) {
      if (ehJogador(App)) { bloqueioMestre(el); return; }
      const c = App.state.campanha;
      const { esc, estadoVazio } = U();
      consumirAbrir(App);
      const bloco = (titulo, itens, novoId, fichaAttr, extra) => `
        <div class="card">
          <div class="card-titulo"><h3>${titulo}</h3><button class="btn btn-sm" id="${novoId}">${icon('plus')} Novo</button></div>
          ${itens.length ? itens.map((x) => `
            <div class="linha" style="justify-content:space-between;border-bottom:1px solid var(--border);padding:5px 0">
              <button class="btn btn-ghost btn-sm" ${fichaAttr}="${x.id}" style="font-weight:700;text-align:left">${esc(x.nome || '(sem nome)')}</button>
              <span style="color:var(--ink-faint);font-size:.82rem">${esc(x._sub || '')}</span>
            </div>`).join('') : '<p class="ajuda-inline">Nada aqui ainda.</p>'}
          ${extra || ''}
        </div>`;
      const reinos = (c.reinos || []).map((r) => Object.assign({ _sub: r.tipoGoverno || '' }, r));
      const faccoes = (c.faccoes || []).map((f) => Object.assign({ _sub: f.atitude || '' }, f));
      const deidades = (c.deidades || []).map((d2) => Object.assign({ _sub: d2.tipo || '' }, d2));
      const assentamentos = (c.assentamentos || []).map((a) => Object.assign({ _sub: a.tipo || '' }, a));
      const npcs = (c.npcs || []).map((n) => Object.assign({ _sub: n.papel || '' }, n));
      el.innerHTML = `
        <div class="conteudo">
          <div class="tela-hero">
            <h1>${icon('world')} Criação de Mundo</h1>
            <span class="tela-hero-acoes">
              <button class="btn btn-sm" id="mundo-mapas">${icon('compass')} Ir para Mapas</button>
              <button class="btn btn-sm btn-ghost" id="mundo-exportar">${icon('world')} Exportar mundo</button>
            </span>
          </div>
          <p class="ajuda-inline" style="margin-bottom:var(--sp-4)">O gabinete do mestre: reinos, facções, divindades, locais e rostos — cada campo com ${icon('d20')} nos editores. Os <b>mapas</b> continuam na tela própria.</p>
          <div class="grid-2">
            ${bloco(icon('castle') + ' Reinos', reinos, 'mundo-novo-reino', 'data-mn-reino')}
            ${bloco(icon('flag') + ' Facções', faccoes, 'mundo-nova-faccao', 'data-mn-faccao')}
            ${bloco('☀️ Divindades', deidades, 'mundo-nova-deidade', 'data-mn-deidade')}
            ${bloco('🏘️ Assentamentos', assentamentos, 'mundo-novo-assentamento', 'data-mn-assent')}
          </div>
          ${bloco(icon('mask') + ' NPCs', npcs, 'mundo-novo-npc', 'data-mn-npc', `<p class="ajuda-inline" style="margin-top:var(--sp-2)">A lista completa com busca vive na aba NPCs.</p>`)}
        </div>`;
      const bb = (sel, fn) => { const b = el.querySelector(sel); if (b) b.onclick = fn; };
      bb('#mundo-mapas', () => App.navegar('mapas'));
      bb('#mundo-exportar', () => { App.navegar('visao-geral'); setTimeout(() => { const b = document.querySelector('#vg-exportar-mundo'); if (b) b.click(); }, 120); });
      bb('#mundo-novo-reino', () => editorReino(App, null));
      bb('#mundo-nova-faccao', () => editorFaccao(App, null));
      bb('#mundo-nova-deidade', () => editorDeidade(App, null));
      bb('#mundo-novo-assentamento', () => editorAssentamento(App, null));
      bb('#mundo-novo-npc', () => editorNpc(App, null));
      el.querySelectorAll('[data-mn-reino]').forEach((b) => { b.onclick = () => fichaReino(App, b.dataset.mnReino); });
      el.querySelectorAll('[data-mn-faccao]').forEach((b) => { b.onclick = () => fichaFaccao(App, b.dataset.mnFaccao); });
      el.querySelectorAll('[data-mn-npc]').forEach((b) => { b.onclick = () => fichaNpcLeitura(App, b.dataset.mnNpc); });
      el.querySelectorAll('[data-mn-deidade]').forEach((b) => { b.onclick = () => editorDeidade(App, b.dataset.mnDeidade); });
      el.querySelectorAll('[data-mn-assent]').forEach((b) => { b.onclick = () => editorAssentamento(App, b.dataset.mnAssent); });
    },
  };

})(typeof window !== 'undefined' ? window : globalThis);
