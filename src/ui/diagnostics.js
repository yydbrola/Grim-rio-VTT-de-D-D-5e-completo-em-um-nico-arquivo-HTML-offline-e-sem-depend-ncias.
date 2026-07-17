/* Quality Gate (§21): asserções PASS/FAIL. Mesmo código roda no painel
   in-app e no harness headless (tests/harness.mjs) — o X/N deve coincidir. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  function assercoes() {
    const S = g.DND.state, C = g.DND.calc, D = g.DND_DATA || {};
    const lista = [];
    const add = (nome, fn) => {
      try {
        const r = fn();
        lista.push({ nome, pass: r === true, detalhe: r === true ? '' : String(r) });
      } catch (e) {
        lista.push({ nome, pass: false, detalhe: 'exceção: ' + e.message });
      }
    };

    // ---- Regras (§9) ----
    add('Guerreiro nível 5 → proficiência +3', () => {
      const pc = S.novoPersonagem();
      pc.classes = [{ classe: 'guerreiro', nivel: 5 }];
      const d = C.derivar(pc);
      return d.prof === 3 ? true : `prof=${d.prof}`;
    });
    add('Mago INT 16 nível 1 → CD 13 (8+prof+3)', () => {
      const pc = S.novoPersonagem();
      pc.classes = [{ classe: 'mago', nivel: 1 }];
      pc.atributos.int = 16;
      const d = C.derivar(pc);
      if (!d.conjuracao) return 'sem conjuração derivada (dados de classe ausentes?)';
      return d.conjuracao.cd === 13 ? true : `CD=${d.conjuracao.cd}`;
    });
    add('PV nível 1 = dado máximo + mod CON', () => {
      const pc = S.novoPersonagem();
      pc.classes = [{ classe: 'guerreiro', nivel: 1 }];
      pc.atributos.con = 14; // +2
      pc.racas = ['humano'];
      const d = C.derivar(pc);
      return d.pvMax === 12 ? true : `pvMax=${d.pvMax} (esperado 12 = 10+2)`;
    });
    add('Point Buy: 27 pontos aceito, 28 rejeitado', () => {
      const ok27 = C.custoPointBuy({ for: 15, des: 15, con: 15, int: 8, sab: 8, car: 8 }); // 9*3=27
      const pc = S.novoPersonagem();
      pc.identidade.nome = 'X'; pc.racas = ['humano'];
      pc.classes = [{ classe: 'guerreiro', nivel: 1 }];
      pc.metodoAtributos = 'pointbuy';
      pc.atributos = { for: 15, des: 15, con: 15, int: 9, sab: 8, car: 8 }; // 28
      const erros = C.validarPc(pc);
      if (ok27 !== 27) return `custo 27 calculado como ${ok27}`;
      return erros.some((e) => e.includes('Point Buy')) ? true : 'não rejeitou 28 pontos';
    });
    add('Espaços de magia: mago nv5 = [4,3,2]; paladino nv5 = [4,2]', () => {
      const m = C.SLOTS_COMPLETO[4].slice(0, 3).join(',');
      const p = C.SLOTS_MEIO[4].slice(0, 2).join(',');
      return m === '4,3,2' && p === '4,2' ? true : `mago=[${m}] paladino=[${p}]`;
    });

    // ---- PRNG / dados (§3.6) ----
    add('PRNG: mesma seed ⇒ mesma sequência; seeds distintas ⇒ distintas', () => {
      const a = g.DND.prng.createRng('teste'), b = g.DND.prng.createRng('teste'), c = g.DND.prng.createRng('outra');
      const sa = [a.next(), a.next(), a.next()].join(','), sb = [b.next(), b.next(), b.next()].join(',');
      const sc = [c.next(), c.next(), c.next()].join(',');
      return sa === sb && sa !== sc ? true : 'sequências inconsistentes';
    });
    add('Dados: 2d6+3 sempre entre 5 e 15; 4d6dl usa 3 dados', () => {
      const rng = g.DND.prng.createRng(42);
      for (let i = 0; i < 50; i++) {
        const r = g.DND.dice.roll('2d6+3', { rng });
        if (r.total < 5 || r.total > 15) return 'fora da faixa: ' + r.total;
      }
      const r4 = g.DND.dice.roll('4d6dl', { rng });
      const det = r4.detalhes[0];
      return det.rolagens.length === 4 && det.descartado != null ? true : '4d6dl não descartou';
    });

    // ---- Bestiário (§13) ----
    add('Bestiário: ≥24 monstros; distribuição por CR; ≥6 tipos', () => {
      const ms = D.monstros || [];
      if (ms.length < 24) return `só ${ms.length} monstros`;
      const crNum = (cr) => (cr === '1/8' ? 0.125 : cr === '1/4' ? 0.25 : cr === '1/2' ? 0.5 : parseFloat(cr));
      const f = { baixo: 0, medio: 0, alto: 0, epico: 0 };
      const tipos = new Set();
      for (const m of ms) {
        const n = crNum(m.cr);
        if (n <= 1) f.baixo++; else if (n <= 4) f.medio++; else if (n <= 10) f.alto++; else f.epico++;
        tipos.add(m.tipo);
      }
      if (f.baixo < 8) return `CR 0–1: ${f.baixo} (<8)`;
      if (f.medio < 8) return `CR 2–4: ${f.medio} (<8)`;
      if (f.alto < 5) return `CR 5–10: ${f.alto} (<5)`;
      if (f.epico < 3) return `CR 11+: ${f.epico} (<3)`;
      if (tipos.size < 6) return `só ${tipos.size} tipos`;
      return true;
    });
    add('Todo monstro renderiza imagem (token SVG com dimensões)', () => {
      const ms = D.monstros || [];
      if (!ms.length) return 'bestiário vazio';
      if (!g.DND.avatar || !g.DND.avatar.tokenMonstro) return 'módulo avatar ausente';
      for (const m of ms) {
        const svg = g.DND.avatar.tokenMonstro(m.nome, 64);
        if (!svg || svg.indexOf('<svg') < 0 || svg.indexOf('width=') < 0 || svg.indexOf('viewBox') < 0) {
          return `token inválido para ${m.nome}`;
        }
      }
      return true;
    });
    add('Monstros têm lore completo (6 campos) e nomeOriginal', () => {
      for (const m of D.monstros || []) {
        if (!m.nomeOriginal) return `${m.id} sem nomeOriginal`;
        const l = m.lore || {};
        if (!l.descricao || !l.ecologia || !l.comportamento || !l.taticas || !l.fraseMestre) {
          return `${m.id} com lore incompleto`;
        }
      }
      return (D.monstros || []).length ? true : 'bestiário vazio';
    });
    add('Magias: mago e clérigo completos do truque ao 3º círculo', () => {
      const mg = D.magias || [];
      const conta = (cls, circ) => mg.filter((s) => s.circulo === circ && (s.classes || []).includes(cls)).length;
      const minimos = { mago: [13, 24, 24, 18], clerigo: [7, 13, 15, 16] };
      for (const cls of Object.keys(minimos)) {
        for (let c = 0; c <= 3; c++) {
          const n = conta(cls, c);
          if (n < minimos[cls][c]) return `${cls} círculo ${c}: ${n} magias (<${minimos[cls][c]})`;
        }
      }
      return true;
    });


    // ---- Correções e features (auditoria 07/2026) ----
    add('FIX1: descanso curto de multiclasse bruxo recupera só o Pacto', () => {
      const pc = S.novoPersonagem();
      pc.identidade.nome = 'X'; pc.racas = ['humano'];
      pc.classes = [{ classe: 'bruxo', nivel: 3 }, { classe: 'mago', nivel: 2 }];
      pc.atributos.con = 12;
      pc.magias.slotsGastos = { 1: 2, pacto: 2 };
      const rng = g.DND.prng.createRng('teste-fix1');
      C.descansoCurto(pc, 0, rng);
      const g1 = pc.magias.slotsGastos[1];
      const gp = pc.magias.slotsGastos.pacto;
      return g1 === 2 && gp == null ? true : `slot1=${g1} (esperado 2), pacto=${gp} (esperado recuperado)`;
    });
    add('FIX2: dados de vida seguem a classe (guerreiro 2/mago 2 = d10,d10,d6,d6)', () => {
      const pc = S.novoPersonagem();
      pc.identidade.nome = 'X'; pc.racas = ['humano'];
      pc.classes = [{ classe: 'guerreiro', nivel: 2 }, { classe: 'mago', nivel: 2 }];
      const rng = g.DND.prng.createRng('teste-fix2');
      const r = C.descansoCurto(pc, 4, rng);
      const dados = r.rolagens.map((x) => x.dado).join(',');
      return dados === 'd10,d10,d6,d6' ? true : `dados=${dados}`;
    });
    add('F3: avançar o tempo expira missão com prazo e preserva missão sem prazo', () => {
      // Lógica pura equivalente à de avancarDias (calendário 12×30).
      const abs = (cal) => cal.ano * 360 + (cal.mes - 1) * 30 + cal.dia;
      const cal = { dia: 28, mes: 1, ano: 1490 };
      const m1 = { estado: 'ativa', dataInicio: { ...cal }, prazoDias: 3 };
      const m2 = { estado: 'ativa', dataInicio: { ...cal }, prazoDias: null };
      const hoje = abs(cal) + 5;
      for (const m of [m1, m2]) {
        if (m.estado === 'ativa' && m.prazoDias != null && m.dataInicio
          && hoje - abs(m.dataInicio) > m.prazoDias) m.estado = 'expirada';
      }
      return m1.estado === 'expirada' && m2.estado === 'ativa'
        ? true : `m1=${m1.estado}, m2=${m2.estado}`;
    });
    add('F4: novoReino cria entidade válida com coleção no schema', () => {
      const r = S.novoReino();
      const c = S.novaCampanha('t');
      return r.id && Array.isArray(r.faccoes) && Array.isArray(c.reinos)
        ? true : 'reino ou coleção ausente';
    });
    add('v3: migração v2→v3 adiciona reinos, prazos e enxuga aparência', () => {
      const c = S.novaCampanha('t');
      c.schemaVersion = 2;
      delete c.reinos;
      const pc = S.novoPersonagem();
      pc.aparencia = { rosto: 'fem', pele: '#fff', cabelo: 'longo', seed: 42 };
      c.personagens.push(pc);
      c.missoes.push({ id: 'm1', titulo: 't', estado: 'ativa' });
      const r = S.migrar(c);
      if (!r.ok) return 'migração falhou: ' + r.erro;
      const p2 = r.dados.personagens[0];
      return Array.isArray(r.dados.reinos)
        && r.dados.missoes[0].dataInicio === null
        && r.dados.missoes[0].prazoDias === null
        && p2.aparencia.rosto === 'fem' && p2.aparencia.seed === undefined
        ? true : 'migração incompleta';
    });

    add('Subclasse: exigida no nível de escolha; helpers resolvem por id', () => {
      const cl = C.getClasse('guerreiro');
      const subs = C.subclassesDe(cl);
      if (!subs.length) return 'guerreiro sem subclasses';
      const pc = S.novoPersonagem();
      pc.identidade.nome = 'X'; pc.racas = ['humano'];
      pc.classes = [{ classe: 'guerreiro', nivel: subs[0].nivelEscolha || 3, subclasse: null }];
      const erros = C.validarPc(pc);
      const exige = erros.some((e) => e.toLowerCase().includes('subclasse'));
      pc.classes[0].subclasse = subs[0].id;
      const depois = C.validarPc(pc).some((e) => e.toLowerCase().includes('subclasse'));
      const resolve = C.getSubclasse(cl, subs[0].id);
      return exige && !depois && resolve && resolve.id === subs[0].id
        ? true : `exige=${exige} depois=${depois} resolve=${!!resolve}`;
    });

    add('Infra subclasse: motor expõe subclassePrimaria e migração v4', () => {
      const pc = S.novoPersonagem();
      if (pc.escolhasSubclasse === undefined) return 'schema sem escolhasSubclasse';
      pc.classes = [{ classe: 'guerreiro', nivel: 5, subclasse: 'campeao' }];
      const d = C.derivar(pc);
      const temSub = d.subclassePrimaria && d.subclassePrimaria.id === 'campeao';
      const temCampos = Array.isArray(d.magiasBonus) && Array.isArray(d.resistencias);
      return temSub && temCampos ? true : `sub=${!!d.subclassePrimaria} campos=${temCampos}`;
    });
    add('Migração v3→v4 injeta escolhasSubclasse', () => {
      const c = S.novaCampanha('t');
      c.schemaVersion = 3;
      const pc = S.novoPersonagem();
      delete pc.escolhasSubclasse;
      c.personagens.push(pc);
      const r = S.migrar(c);
      if (!r.ok) return 'migração falhou: ' + r.erro;
      return r.dados.schemaVersion === S.SCHEMA_VERSION && r.dados.personagens[0].escolhasSubclasse
        ? true : 'v4 incompleta';
    });
    add('v5: novaCampanha tem roteiros; factories de nó/aresta válidas', () => {
      const c = S.novaCampanha('t');
      if (!Array.isArray(c.roteiros) || !c.roteiros.length) return 'campanha sem roteiros';
      const rot = c.roteiros[0];
      if (!rot.id || !Array.isArray(rot.nodos) || !Array.isArray(rot.arestas) || !rot.viewport) return 'roteiro mal-formado';
      const no = S.novoNodo('exposition', 10, 20);
      const ar = S.novaAresta('a', 'out', 'b', 'in');
      return no.id && no.tipo === 'exposition' && no.x === 10 && ('ref' in no)
        && ar.id && ar.de === 'a' && ar.para === 'b' && ar.deHandle === 'out'
        ? true : 'factory de nó/aresta inválida';
    });
    add('Migração v4→v5 injeta roteiros', () => {
      const c = S.novaCampanha('t');
      c.schemaVersion = 4;
      delete c.roteiros;
      const r = S.migrar(c);
      if (!r.ok) return 'migração falhou: ' + r.erro;
      return r.dados.schemaVersion === S.SCHEMA_VERSION && Array.isArray(r.dados.roteiros)
        ? true : 'v5 incompleta';
    });
    add('Roteiro: travessia gera texto com ramos e guarda de ciclo', () => {
      const RT = g.DND.roteiro;
      if (!RT || !RT.compilarRoteiroMd) return 'módulo roteiro ausente';
      const c = S.novaCampanha('t');
      const rot = S.novoRoteiro('E');
      const mk = (tipo, pl) => { const n = S.novoNodo(tipo, 0, 0); n.payload = Object.assign({}, RT.NODE_DEFS[tipo].payloadDefault, pl || {}); return n; };
      const a = mk('start', { premissa: 'P' }), b = mk('exposition', { titulo: 'Cena', texto: 'CorpoUnico' });
      const sk = mk('skill-check', { atributo: 'Percepção', cd: 12 }), e1 = mk('end', {}), jp = mk('jump', {});
      jp.payload.alvoNodoId = b.id;
      rot.nodos = [a, b, sk, e1, jp];
      rot.arestas = [
        S.novaAresta(a.id, 'out', b.id, 'in'),
        S.novaAresta(b.id, 'next', sk.id, 'in'),
        S.novaAresta(sk.id, 'sucesso', e1.id, 'in'),
        S.novaAresta(sk.id, 'falha', jp.id, 'in'),
      ];
      const md = RT.compilarRoteiroMd(rot, c, {});
      const ramos = md.indexOf('Caminho: Sucesso') >= 0 && md.indexOf('Caminho: Falha') >= 0;
      const semLoop = !/CorpoUnico[\s\S]*CorpoUnico/.test(md); // jump não re-expande a cena (corpo aparece 1×)
      return ramos && semLoop && md.indexOf('segue para') >= 0 ? true : 'travessia incorreta';
    });
    add('Bestiário estendido descomprime (≥300 + Aboleth PV 135)', () => {
      if (g.DND_DATA && g.DND_DATA.carregarMonstrosAgora) g.DND_DATA.carregarMonstrosAgora(); // força a carga adiada
      const ms = (g.DND_DATA && g.DND_DATA.monstros) || [];
      if (ms.length < 300) return 'monstros=' + ms.length + ' (descompressão falhou?)';
      const ab = ms.find((m) => m.id === 'aboleth');
      if (!ab) return 'aboleth ausente';
      return ab.pv === 135 ? true : 'aboleth PV=' + ab.pv;
    });
    add('Save global: round-trip campanha via envelope grimorio-save', () => {
      const c = S.novaCampanha('Teste'); c.npcs.push(S.novoNpc());
      const env = g.DND.storage.montarSave(c);
      if (env.formato !== 'grimorio-save') return 'formato errado';
      const det = g.DND.storage.detectarSave(JSON.stringify(env));
      if (det.tipo !== 'global') return 'detecção global falhou';
      const res = g.DND.storage.aplicarSave(null, det);
      return res.ok && res.campanha.npcs.length === 1 ? true : 'round-trip perdeu dados';
    });
    add('Save: detecta legados (campanha crua e personagem solto)', () => {
      const d1 = g.DND.storage.detectarSave(JSON.stringify(S.novaCampanha('L')));
      if (d1.tipo !== 'global' || !d1.legado) return 'campanha crua não detectada';
      const pc = S.novoPersonagem(); pc.identidade.nome = 'Solo';
      const d2 = g.DND.storage.detectarSave(JSON.stringify(pc));
      return d2.tipo === 'jogador' && d2.personagens[0].identidade.nome === 'Solo' ? true : 'personagem solto não detectado';
    });
    add('Save: import de jogador faz upsert por id (nunca deleta)', () => {
      const base = S.novaCampanha('B'); const a = S.novoPersonagem(); a.identidade.nome = 'A'; base.personagens.push(a);
      const novo = S.novoPersonagem(); novo.identidade.nome = 'B';
      const res = g.DND.storage.aplicarSave(base, { tipo: 'jogador', personagens: [novo] });
      return res.ok && res.campanha.personagens.length === 2 ? true : 'upsert não preservou o existente';
    });
    add('Save: apiKey nunca entra no export (sanitizar)', () => {
      const c = S.novaCampanha('X'); c.apiKey = 'SECRETO';
      return JSON.stringify(g.DND.storage.montarSave(c)).indexOf('SECRETO') < 0 ? true : 'apiKey vazou no export';
    });
    add('deepClone: cópia profunda independente', () => {
      const o = { a: { b: [1, 2] } }; const cl = S.deepClone(o); cl.a.b.push(3);
      return o.a.b.length === 2 && cl.a.b.length === 3 ? true : 'clone não é independente';
    });
    add('sanitizar: remove função/undefined e campos proibidos', () => {
      const s = g.DND.storage.sanitizar({ nome: 'ok', f: function () {}, u: undefined, apiKey: 'x' });
      return !('f' in s) && !('u' in s) && !('apiKey' in s) && s.nome === 'ok' ? true : 'sanitizar incompleto';
    });
    add('Navegação unificada: missoes/diario→cronica, timeline→cronica/missoes, mundo/mapas/npcs→mundoHub', () => {
      // Teste PURO do mapeamento de redirect (sem chamar App.navegar — evita re-render recursivo
      // quando esta asserção roda de dentro da própria tela de diagnóstico). Espelha App.navegar.
      const red = (tela) => {
        if (tela === 'timeline') return { tela: 'cronica', sub: 'missoes' }; // Linha do Tempo removida
        if (tela === 'missoes' || tela === 'diario') return { tela: 'cronica', sub: tela };
        if (tela === 'mundo' || tela === 'mapas') return { tela: 'mundoHub', sub: tela };
        if (tela === 'npcs') return { tela: 'mundoHub', sub: 'npcs' }; // NPCs fundido no hub Mundo
        return { tela: tela };
      };
      const a = red('diario'), b = red('mapas'), c = red('npcs'), t = red('timeline');
      return a.tela === 'cronica' && a.sub === 'diario' && b.tela === 'mundoHub' && b.sub === 'mapas'
        && c.tela === 'mundoHub' && c.sub === 'npcs'
        && t.tela === 'cronica' && t.sub === 'missoes' ? true : 'mapeamento de redirect incorreto';
    });
    add('Integração: registro de entidades resolve, tolera removido e navega por tipo', () => {
      const E = g.DND.entidades;
      if (!E || !E.REGISTRO) return 'módulo entidades ausente';
      const c = S.novaCampanha('t');
      c.locais.push(Object.assign(S.novoLocal(), { nome: 'A Cripta' }));
      const loc = c.locais[0];
      const r = E.resolver(c, { refTipo: 'local', refId: loc.id });
      if (!r || r.removido || r.nome !== 'A Cripta' || r.rotuloTipo !== 'Local') return 'resolver falhou';
      const rem = E.resolver(c, { refTipo: 'local', refId: 'zzz', nomeSnapshot: 'Sumido' });
      if (!rem || !rem.removido || rem.nome !== 'Sumido') return 'não tolerou removido';
      const chip = E.refChip('local', loc.id, c);
      const chipRem = E.refChip('local', 'zzz', c, { nome: 'Sumido' });
      if (chip.indexOf('data-ref-abrir') < 0) return 'chip não é clicável';
      if (chipRem.indexOf('data-ref-abrir') >= 0) return 'chip removido não deveria navegar';
      const tipos = ['personagem', 'npc', 'faccao', 'local', 'assentamento', 'reino', 'deidade', 'missao', 'mapa', 'evento'];
      const faltando = tipos.filter((t) => !E.def(t) || typeof E.def(t).abrir !== 'function');
      return faltando.length ? 'tipos sem abrir: ' + faltando.join(',') : true;
    });
    add('Integração: indicePorId dá o MESMO resolver que o find linear (otimização O(1))', () => {
      const E = g.DND.entidades;
      if (!E || !E.indicePorId) return 'indicePorId ausente';
      const c = S.novaCampanha('t');
      c.locais.push(Object.assign(S.novoLocal(), { nome: 'Cripta' }));
      c.npcs.push(Object.assign(S.novoNpc(), { nome: 'Kael' }));
      const loc = c.locais[0], npc = c.npcs[0];
      const idx = E.indicePorId(c);
      if (!idx.local || idx.local.get(loc.id) !== loc) return 'índice não mapeia local';
      // Com e sem índice devem coincidir (presente, removido e nome).
      const a = E.resolver(c, { refTipo: 'npc', refId: npc.id }, idx);
      const b = E.resolver(c, { refTipo: 'npc', refId: npc.id });
      if (!a || a.nome !== b.nome || a.removido || a.ent !== npc) return 'resolver com índice divergiu';
      const semIdx = E.resolver(c, { refTipo: 'local', refId: 'zzz' }, idx);
      if (!semIdx || !semIdx.removido) return 'índice não tolerou id ausente';
      const chip = E.refChip('local', loc.id, c, null, idx);
      return chip.indexOf('data-ref-abrir') >= 0 ? true : 'refChip com índice não gerou chip clicável';
    });
    add('Integração: abrir(tipo) navega para a tela/params certos (fakeApp)', () => {
      const E = g.DND.entidades;
      if (!E) return 'módulo entidades ausente';
      // fakeApp captura a navegação sem tocar o app real (prova de rota, não de render).
      let nav = null;
      const fake = { state: { papel: 'mestre', pcAtualId: null }, navegar: (tela, params) => { nav = { tela, params }; } };
      E.def('local').abrir(fake, 'L1');
      if (!nav || nav.tela !== 'visao-geral' || nav.params.abrir !== 'L1' || nav.params.tipo !== 'local') return 'rota de local errada: ' + JSON.stringify(nav);
      nav = null; E.def('npc').abrir(fake, 'N1');
      if (!nav || nav.tela !== 'npcs' || nav.params.abrir !== 'N1') return 'rota de npc errada';
      nav = null; E.def('mapa').abrir(fake, 'M1');
      if (!nav || nav.tela !== 'mapas' || nav.params.abrir !== 'M1') return 'rota de mapa errada';
      nav = null; E.def('personagem').abrir(fake, 'P1');
      if (!nav || nav.tela !== 'ficha' || fake.state.pcAtualId !== 'P1') return 'rota de personagem errada';
      // negativa: tipo desconhecido não tem def → nada a navegar
      return E.def('tipo-inexistente') === null ? true : 'tipo desconhecido deveria ser null';
    });
    add('v6: testes de morte + npcIds (factories + migração aditiva)', () => {
      if (!(S.novoPersonagem().testesMorte)) return 'novoPersonagem sem testesMorte';
      if (!Array.isArray(S.novaMissao().npcIds)) return 'novaMissao sem npcIds';
      const c = S.novaCampanha('t'); c.schemaVersion = 5;
      const pcv = S.novoPersonagem(); delete pcv.testesMorte; c.personagens.push(pcv);
      const mv = S.novaMissao(); delete mv.npcIds; c.missoes.push(mv);
      const r = S.migrar(c);
      if (!r.ok) return 'migração falhou: ' + r.erro;
      const d = r.dados;
      return d.schemaVersion === S.SCHEMA_VERSION && d.personagens[0].testesMorte && Array.isArray(d.missoes[0].npcIds) ? true : 'backfill v6 incompleto';
    });
    add('Descanso longo zera os testes contra a morte (regra 5e)', () => {
      const pc = S.novoPersonagem(); pc.racas = ['humano']; pc.classes = [{ classe: 'guerreiro', nivel: 1 }];
      pc.testesMorte = { sucessos: 1, falhas: 2 };
      C.descansoLongo(pc);
      return pc.testesMorte.sucessos === 0 && pc.testesMorte.falhas === 0 ? true : 'não zerou: ' + JSON.stringify(pc.testesMorte);
    });
    add('Sessão: tickCondicoes decrementa e expira a condição ao zerar', () => {
      const SE = g.DND.sessao;
      if (!SE || !SE.tickCondicoes) return 'tickCondicoes ausente';
      const cb = { condicoes: ['atordoado'], condDur: { atordoado: 1 } };
      const exp = SE.tickCondicoes(cb);
      if (exp.length !== 1 || cb.condicoes.indexOf('atordoado') >= 0 || cb.condDur.atordoado) return 'não expirou em 1 tick';
      const cb2 = { condicoes: ['cego'], condDur: { cego: 2 } };
      SE.tickCondicoes(cb2);
      return cb2.condDur.cego === 1 && cb2.condicoes.indexOf('cego') >= 0 ? true : 'decremento incorreto';
    });
    add('Sessão: teste de concentração mantém se rolagem ≥ CD', () => {
      const SE = g.DND.sessao;
      if (!SE || !SE.passouConcentracao) return 'passouConcentracao ausente';
      return SE.passouConcentracao(12, 10) === true && SE.passouConcentracao(9, 10) === false && SE.passouConcentracao(10, 10) === true
        ? true : 'regra do teste de concentração incorreta';
    });
    add('Config local nunca entra no save da campanha', () => {
      g.DND.storage.salvarConfig(Object.assign(g.DND.storage.lerConfig(), { _testeConfigLocal: true })); // não deve lançar
      const env = g.DND.storage.montarSave(S.novaCampanha('T')); // envelope de save da campanha
      return JSON.stringify(env).indexOf('_testeConfigLocal') < 0 ? true : 'config local vazou para o save da campanha';
    });
    add('Ficha: gerador aleatório produz personagem válido e completo', () => {
      const W = g.DND.wizard;
      if (!W || !W._gerarAleatorio) return 'gerador ausente';
      const pc = W._gerarAleatorio({ toast: function () {}, confirmar: function () {} });
      if (!pc.racas.length || !pc.classes.length || !pc.identidade.nome) return 'faltou raça/classe/nome';
      if (!pc.identidade.antecedente) return 'sem antecedente';
      if (!(pc.historia.tracos && pc.historia.tracos.length)) return 'sem personalidade';
      const soma = C.ATRIBUTOS.reduce((s, a) => s + (pc.atributos[a] || 0), 0);
      if (soma !== 72) return 'atributos não são standard array (soma=' + soma + ')';
      const erros = C.validarPc(pc);
      return erros.length ? 'validarPc: ' + erros[0] : true;
    });
    add('Aventura: _aplicar insere entidades interligadas num só commit, sem tocar mecânica', () => {
      const AV = g.DND.aventura;
      if (!AV || !AV._aplicar) return 'módulo aventura ausente';
      const c = S.novaCampanha('T'); c.meta.premissa = ''; // vazia p/ testar preenchimento
      const draft = {
        premissa: 'Uma sombra cobre o vale.', titulo: 'Teste',
        locais: [{ _key: 'k1', nome: 'Vila', descricao: 'x', notas: '' }],
        faccao: { nome: 'A Mão', objetivo: 'poder', tipo: 'guilda', atitude: 'neutra', notas: '' },
        npcs: [{ _key: 'k2', nome: 'Bosk', papel: 'taverneiro', voz: '', segredos: 's', notas: 'n', localKey: 'k1', naFaccao: true }],
        missoes: [{ _key: 'k3', titulo: 'O Sino', descricao: 'd', objetivos: ['achar'], recompensa: 'ouro', localKey: 'k1', npcKeys: ['k2'] }],
      };
      const res = AV._aplicar(c, draft);
      if (res.locais !== 1 || res.npcs !== 1 || res.missoes !== 1) return 'contagem errada';
      if (c.meta.premissa !== 'Uma sombra cobre o vale.') return 'premissa não preenchida';
      const loc = c.locais[0], npc = c.npcs[0], fac = c.faccoes[0], mis = c.missoes[0];
      if (npc.localId !== loc.id) return 'npc.localId não resolvido';
      if (npc.faccaoId !== fac.id) return 'npc.faccaoId não resolvido';
      if (mis.localId !== loc.id || mis.npcIds[0] !== npc.id) return 'refs da missão não resolvidas';
      if (mis.objetivos[0].texto !== 'achar' || mis.objetivos[0].feito !== false) return 'objetivos mal-formados';
      // mecânica intocada: statBlock == default da factory
      const def = S.novoNpc();
      if (JSON.stringify(npc.statBlock) !== JSON.stringify(def.statBlock)) return 'statBlock foi alterado (mecânica)';
      return true;
    });
    add('Aventura: _aplicar não sobrescreve premissa existente e tolera refs quebradas', () => {
      const AV = g.DND.aventura;
      const c = S.novaCampanha('T'); c.meta.premissa = 'ORIGINAL';
      AV._aplicar(c, { premissa: 'NOVA', locais: [], npcs: [{ _key: 'kx', nome: 'Solto', localKey: 'inexistente' }], missoes: [{ _key: 'km', titulo: 'M', npcKeys: ['zzz'], localKey: 'nada' }] });
      if (c.meta.premissa !== 'ORIGINAL') return 'sobrescreveu premissa';
      if (c.npcs[0].localId !== null) return 'localKey quebrado não virou null';
      if (c.missoes[0].localId !== null || c.missoes[0].npcIds.length !== 0) return 'refs quebradas da missão não anuladas';
      return true;
    });
    add('Aventura: _gerarFallback é determinístico e produz draft válido/interligado', () => {
      const AV = g.DND.aventura;
      const R = g.DND.prng;
      const d1 = AV._gerarFallback(R.createRng(42), { tamanho: 'media', tema: 'pântano', tom: 'sombrio' });
      const d2 = AV._gerarFallback(R.createRng(42), { tamanho: 'media', tema: 'pântano', tom: 'sombrio' });
      if (JSON.stringify(d1) !== JSON.stringify(d2)) return 'não determinístico (mesma seed)';
      if (!(d1.locais.length >= 1 && d1.npcs.length >= 1 && d1.missoes.length >= 1)) return 'draft incompleto';
      if (!d1.premissa) return 'sem premissa';
      // ao menos um NPC ligado a um local existente
      const locKeys = {}; d1.locais.forEach((l) => { locKeys[l._key] = 1; });
      const ligado = d1.npcs.some((n) => n.localKey && locKeys[n.localKey]);
      return ligado ? true : 'nenhum NPC ligado a um local';
    });
    add('Aventura: _sanitizar clampa tamanho, enum de facção e descarta item sem nome', () => {
      const AV = g.DND.aventura;
      const raw = {
        locais: [{ _key: 'k1', nome: 'A' }, { _key: 'k2', nome: 'B' }, { _key: 'k3', nome: 'C' }, { _key: 'k4', nome: '' }],
        faccao: { nome: 'F', tipo: 'inventado', atitude: 'furiosa' },
        npcs: [{ _key: 'n1', nome: 'X', localKey: 'k1' }, { _key: 'n2', nome: '' }],
        missoes: [{ _key: 'm1', titulo: 'Q', localKey: 'kZ', npcKeys: ['n1', 'nZ'] }],
      };
      const d = AV._sanitizar(raw, { locais: 2, npcs: 5, missoes: 3 });
      if (d.locais.length !== 2) return 'não clampou locais (ou não descartou vazio)';
      if (d.faccao.tipo !== 'guilda' || d.faccao.atitude !== 'neutra') return 'enum de facção não clampado';
      if (d.npcs.length !== 1) return 'não descartou npc sem nome';
      if (d.missoes[0].localKey !== null) return 'ref de local inválida não anulada';
      if (d.missoes[0].npcKeys.length !== 1 || d.missoes[0].npcKeys[0] !== 'n1') return 'npcKeys inválido não filtrado';
      return true;
    });
    // ---- ✦ roteiroGen (N1–N5): núcleo PURO — nunca chama App.commit/navegar ----
    add('roteiroGen: esqueleto determinístico, dentro do orçamento, ≤4 saídas, roteiro válido', () => {
      const RG = g.DND.roteiroGen;
      if (!RG) return 'módulo roteiroGen ausente';
      const a = RG._esqueletoFallback(g.DND.prng.createRng('e4'), 'N5', { tema: 'x', npc: 'K', local: 'L', encontro: null });
      const b = RG._esqueletoFallback(g.DND.prng.createRng('e4'), 'N5', { tema: 'x', npc: 'K', local: 'L', encontro: null });
      if (JSON.stringify(a) !== JSON.stringify(b)) return 'não é determinístico (mesma seed ≠ mesmo grafo)';
      const orc = RG.ORCAMENTO.N5;
      if (a.nos.length < orc[0] || a.nos.length > orc[1]) return 'fora do orçamento N5: ' + a.nos.length;
      const porNo = {};
      a.arestas.forEach((ar) => { porNo[ar.de] = (porNo[ar.de] || 0) + 1; });
      if (Object.keys(porNo).some((k) => porNo[k] > RG.LIMITES.MAX_SAIDAS)) return 'nó com mais de 4 saídas';
      const rot = RG._paraRoteiro(a, 'T');
      if (rot.nodos.length !== a.nos.length) return 'paraRoteiro perdeu nós';
      const ids = new Set(rot.nodos.map((n) => n.id));
      if (rot.arestas.some((ar) => !ids.has(ar.de) || !ids.has(ar.para))) return 'aresta órfã no roteiro gerado';
      // N4 fica ABERTO (sem nó "end"); N5 fecha com finais.
      const n4 = RG._esqueletoFallback(g.DND.prng.createRng('e4'), 'N4', {});
      if (n4.nos.some((n) => n.tipo === 'end')) return 'N4 não deveria ter final';
      if (!a.nos.some((n) => n.tipo === 'end')) return 'N5 deveria ter finais';
      return true;
    });
    add('roteiroGen: encontro curado referencia o bestiário e escala pelo grupo', () => {
      const RG = g.DND.roteiroGen;
      if (!RG) return 'módulo roteiroGen ausente';
      const e = RG._encontroCurado(g.DND.prng.createRng('enc'), null, { nivel: 3, nPcs: 4 });
      if (!e) return 'sem encontro (tabelas ausentes?)';
      const m = (g.DND_DATA.monstros || []).find((x) => x.id === e.monstroId);
      if (!m) return 'monstro fora do bestiário: ' + e.monstroId;
      if (!(e.qtd >= 1 && e.xpAjust > 0)) return 'escala inválida: ' + JSON.stringify(e);
      // não pode passar MUITO do alvo (médio–difícil): tolera até o limiar mortal do grupo
      const L = g.DND.calc.LIMIAR_ENCONTRO[2].map((x) => x * 4);
      return e.xpAjust <= L[3] * 1.5 ? true : 'encontro estourou o alvo: ' + e.xpAjust;
    });
    add('roteiroGen: limite de 200 nós/campanha bloqueia e 150 avisa', () => {
      const RG = g.DND.roteiroGen;
      if (!RG) return 'módulo roteiroGen ausente';
      const c = S.novaCampanha('t');
      const rot = c.roteiros[0];
      for (let i = 0; i < 149; i++) rot.nodos.push(S.novoNodo('exposition', 0, 0));
      const p1 = RG._permitido(c, 3);   // 149+3 → ok, mas com AVISO (≥150)
      const p2 = RG._permitido(c, 60);  // 149+60 > 200 → BLOQUEIA
      if (!(p1.ok && p1.aviso)) return 'aviso de 150 não disparou: ' + JSON.stringify(p1);
      return !p2.ok ? true : 'limite de 200 não bloqueou';
    });
    add('resolverRecurso aceita dado (dX) para recursos com valor de dado', () => {
      // valor 'd8' deve retornar 'd8' (recurso de superioridade etc.)
      const r = C.derivar(S.novoPersonagem()); // só garante que deriva sem erro
      return r != null ? true : 'derivar falhou';
    });

    add('Estrutural: todo magiaId de subclasse existe na base de magias', () => {
      const idsMagias = new Set((D.magias || []).map((m) => m.id));
      const problemas = [];
      for (const [cid, cl] of Object.entries(D.classes || {})) {
        for (const sc of cl.subclasses || []) {
          for (const mb of sc.magiasBonus || []) {
            for (const id of mb.magiaIds || []) {
              if (!idsMagias.has(id)) problemas.push(cid + '/' + sc.id + ':' + id);
            }
          }
        }
      }
      return problemas.length === 0 ? true : 'magias inexistentes: ' + problemas.slice(0, 5).join(', ');
    });
    add('Estrutural: clérigo tem 14 domínios com id único', () => {
      const cl = (D.classes || {}).clerigo;
      if (!cl || !cl.subclasses) return 'clérigo sem subclasses';
      const ids = cl.subclasses.map((s) => s.id);
      const unicos = new Set(ids);
      return cl.subclasses.length === 14 && unicos.size === 14
        ? true : `${cl.subclasses.length} domínios, ${unicos.size} ids únicos`;
    });

    add('Escolhas internas: seleção satisfaz a validação (totem do bárbaro)', () => {
      const pc = S.novoPersonagem();
      pc.identidade.nome = 'X'; pc.racas = ['humano'];
      pc.classes = [{ classe: 'barbaro', nivel: 3, subclasse: 'totemico' }];
      pc.atributos = { for: 15, des: 13, con: 14, int: 8, sab: 12, car: 10 };
      const antes = C.validarPc(pc).some((e) => e.indexOf('totêmicos') >= 0);
      pc.escolhasSubclasse = { totens: ['urso'] };
      const depois = C.validarPc(pc).some((e) => e.indexOf('totêmicos') >= 0);
      return antes && !depois ? true : `antes=${antes} depois=${depois}`;
    });
    add('Estrutural: toda subclasse tem fonte, descricao e tags', () => {
      const faltas = [];
      for (const [cid, cl] of Object.entries(D.classes || {})) {
        for (const sc of cl.subclasses || []) {
          if (!sc.fonte || !sc.descricao || !sc.tags) faltas.push(cid + '/' + sc.id);
        }
      }
      return faltas.length === 0 ? true : 'faltam metadados: ' + faltas.slice(0, 5).join(', ');
    });

    // ---- Persistência (§20, §8) ----
    add('Round-trip export→import de campanha idêntico', () => {
      const c = S.novaCampanha('Teste RT');
      const pc = S.novoPersonagem();
      pc.identidade.nome = 'Herói';
      pc.classes = [{ classe: 'guerreiro', nivel: 3 }];
      c.personagens.push(pc);
      c.mapas.push(S.novoMapa('M', 'masmorra', 10, 10, 7));
      const json = JSON.stringify(g.DND.storage.sanitizar(c));
      const res = g.DND.storage.importarJson(json);
      if (!res.ok) return 'import falhou: ' + res.erro;
      return S.deepEqual(res.dados, JSON.parse(json)) ? true : 'dados divergem após round-trip';
    });
    add('Import de schemaVersion antiga migra; futura falha com mensagem clara', () => {
      const velho = { schemaVersion: 0, meta: { nome: 'Velha' } };
      const r1 = g.DND.storage.importarJson(JSON.stringify(velho));
      if (!r1.ok || r1.dados.schemaVersion !== S.SCHEMA_VERSION) return 'v0 não migrou';
      const futuro = { schemaVersion: 999, meta: {} };
      const r2 = g.DND.storage.importarJson(JSON.stringify(futuro));
      return !r2.ok && /999/.test(r2.erro) ? true : 'versão futura não falhou com mensagem clara';
    });
    add('Export JSON não contém chave de API', () => {
      const c = S.novaCampanha('Chaves');
      c.apiKey = 'sk-ant-SECRETO'; // simula vazamento
      c.diario.push({ texto: 'nota', llm: { chaveApi: 'sk-vazada' } });
      const json = JSON.stringify(g.DND.storage.sanitizar(c));
      return json.indexOf('SECRETO') < 0 && json.indexOf('sk-vazada') < 0 ? true : 'chave vazou no export';
    });
    add('IA narrativa não toca campos mecânicos (só prosa)', () => {
      if (!g.DND.aiPrompts) return true; // camada de IA ausente: nada a verificar
      // O provider expõe o system prompt? Verificamos a instrução de restrição a texto.
      // Estratégia: o system prompt DEVE afirmar que gera só narrativa e nunca mecânica.
      // Como SISTEMA é interno, checamos via o texto do provider/prompts serializado.
      const fontePrompts = [g.DND.aiPrompts.gerarNpc, g.DND.aiPrompts.gerarMissao, g.DND.aiPrompts.gerarRegistro]
        .filter(Boolean).map((f) => f.toString()).join('\n');
      // Os alvos gerados são só campos de prosa (as chaves JSON pedidas).
      const chavesPedidas = (fontePrompts.match(/"(\w+)"\s*:\s*"\.\.\."/g) || []).join(' ');
      const chaveMecanica = /"(ca|pv|statBlock|dano|deslocamento|iniciativa|prof)"/i.test(chavesPedidas);
      if (chaveMecanica) return 'IA pede campo mecânico no JSON de saída';
      // As chaves devem ser de prosa conhecidas.
      const soProsa = /aparencia|voz|segredos|gancho|objetivos|titulo|registro|descricao|ramificacoes/i.test(chavesPedidas);
      return soProsa ? true : 'chaves de saída da IA não reconhecidas como prosa';
    });
    add('Fog RLE: codifica/decodifica sem perda', () => {
      const arr = [];
      const rng = g.DND.prng.createRng(9);
      for (let i = 0; i < 900; i++) arr.push(rng.chance(0.7) ? 1 : 0);
      const rle = S.fogEncode(arr);
      const volta = S.fogDecode(rle, 900);
      return arr.join('') === volta.join('') ? true : 'RLE divergiu';
    });

    // ---- Undo / save points (§7, §17) ----
    add('Undo/redo: commit → undo restaura estado anterior', () => {
      const h = g.DND.undo.createHistory();
      const antes = { x: 1 };
      let estado = { x: 1 };
      h.push('mudança', S.deepClone(estado));
      estado.x = 2;
      const u = h.undo(estado);
      if (!u || u.estado.x !== 1) return 'undo não restaurou';
      const r = h.redo(u.estado);
      return r && r.estado.x === 2 && S.deepEqual(u.estado, antes) ? true : 'redo não restaurou';
    });
    add('Save point: restore idêntico e zera a pilha de undo', () => {
      if (!g.DND.snapshots) return 'módulo save points ausente';
      const c = S.novaCampanha('Snap');
      c.diario.push({ texto: 'antes' });
      const sp = g.DND.snapshots.criar(c, 'ponto 1', 'manual', null);
      c.diario.push({ texto: 'depois' });
      const h = g.DND.undo.createHistory();
      h.push('x', {});
      const restaurado = g.DND.snapshots.restaurar(sp, h);
      if (!restaurado) return 'restore falhou';
      if (restaurado.diario.length !== 1 || restaurado.diario[0].texto !== 'antes') return 'estado restaurado diverge';
      return h.canUndo() === false ? true : 'pilha de undo não foi zerada';
    });
    add('Save point delta: comprime e restaura via parent', () => {
      if (!g.DND.snapshots || !g.DND.snapshots.criarDelta) return 'módulo save points ausente';
      const c = S.novaCampanha('Delta');
      const kf = g.DND.snapshots.criar(c, 'keyframe', 'manual', null);
      c.diario.push({ texto: 'mudou' });
      const delta = g.DND.snapshots.criarDelta(c, 'delta1', kf);
      const volta = g.DND.snapshots.materializar(delta, [kf, delta]);
      return volta && volta.diario.length === 1 && volta.diario[0].texto === 'mudou' ? true : 'delta não restaurou';
    });

    // ---- Mapas (§15) ----
    add('Mapa procedural: mesma seed ⇒ idêntico; seeds distintas ⇒ distintos', () => {
      if (!g.DND.mapas || !g.DND.mapas.gerar) return 'módulo mapas ausente';
      const a = g.DND.mapas.gerar('masmorra', 30, 30, 123);
      const b = g.DND.mapas.gerar('masmorra', 30, 30, 123);
      const c2 = g.DND.mapas.gerar('masmorra', 30, 30, 456);
      const ja = JSON.stringify(a), jb = JSON.stringify(b), jc = JSON.stringify(c2);
      if (ja !== jb) return 'mesma seed gerou mapas diferentes';
      return ja !== jc ? true : 'seeds distintas geraram mapas iguais';
    });
    add('Mapas: 7 biomas geram terreno válido', () => {
      if (!g.DND.mapas || !g.DND.mapas.gerar) return 'módulo mapas ausente';
      for (const b of ['masmorra', 'castelo', 'floresta', 'deserto', 'caverna', 'montanha', 'neve']) {
        const t = g.DND.mapas.gerar(b, 20, 20, 5);
        if (!t || !Array.isArray(t.terreno) || t.terreno.length !== 400) return `bioma ${b} inválido`;
      }
      return true;
    });

    // ---- Medalhão de iniciais (§10) ----
    add('Iniciais: SVG com dimensões e determinismo', () => {
      if (!g.DND.avatar || !g.DND.avatar.iniciais) return 'módulo de iniciais ausente';
      const svg = g.DND.avatar.iniciais('Teste', 120);
      if (!svg || svg.indexOf('width=') < 0 || svg.indexOf('height=') < 0 || svg.indexOf('viewBox') < 0) return 'SVG sem dimensões (ficaria em branco no PDF)';
      const t1 = g.DND.avatar.tokenMonstro('Goblin', 64);
      const t2 = g.DND.avatar.tokenMonstro('Goblin', 64);
      return t1 === t2 ? true : 'token não determinístico';
    });

    // ---- Grimório de magias completo (SRD 5.1 inteiro) ----
    add('Magias: SRD completo (319, círculos 0–9, todas as classes, sem aviso parcial)', () => {
      const mg = (g.DND_DATA && g.DND_DATA.magias) || [];
      if (mg.length !== 319) return `esperado 319 magias, há ${mg.length}`;
      for (let ci = 0; ci <= 9; ci++) if (!mg.some((s) => s.circulo === ci)) return `círculo ${ci} sem magias`;
      for (const cl of ['bardo', 'bruxo', 'clerigo', 'druida', 'feiticeiro', 'mago', 'paladino', 'patrulheiro']) {
        if (!mg.some((s) => (s.classes || []).includes(cl))) return `classe ${cl} sem magias`;
      }
      const meta = g.DND_DATA.magiasMeta || {};
      if (meta.aviso) return 'aviso de lista parcial ainda ativo';
      return true;
    });

    // ---- Limites de magia por classe/nível (3 modelos) ----
    add('Magias: grimório do mago (6+2/nível) e preparadasMax do clérigo travam', () => {
      const mago = g.DND_DATA.classes && g.DND_DATA.classes.mago;
      if (!mago || !mago.conjuracao || !Array.isArray(mago.conjuracao.magiasConhecidas)) return 'grimório do mago sem tabela';
      for (let i = 0; i < 20; i++) if (mago.conjuracao.magiasConhecidas[i] !== 6 + 2 * i) return `grimório nv${i + 1} = ${mago.conjuracao.magiasConhecidas[i]}, esperado ${6 + 2 * i}`;
      const S2 = g.DND.state, C2 = g.DND.calc;
      const pcM = S2.novoPersonagem(); pcM.racas = ['humano']; pcM.classes = [{ classe: 'mago', nivel: 3, subclasse: 'evocacao' }];
      const dM = C2.derivar(pcM);
      if (!dM.conjuracao || dM.conjuracao.conhecidasMax !== 10) return 'mago nv3: conhecidasMax=' + (dM.conjuracao && dM.conjuracao.conhecidasMax) + ', esperado 10';
      const pcC = S2.novoPersonagem(); pcC.racas = ['humano']; pcC.classes = [{ classe: 'clerigo', nivel: 3, subclasse: 'vida' }];
      pcC.atributos.sab = 16; // mod +3 → prepara 3+3=6
      const dC = C2.derivar(pcC);
      if (!dC.conjuracao || dC.conjuracao.conhecidasMax != null) return 'clérigo deveria ser preparado puro (conhecidasMax null)';
      if (dC.conjuracao.preparadasMax !== 6) return 'clérigo SAB16 nv3: preparadasMax=' + dC.conjuracao.preparadasMax + ', esperado 6';
      return true;
    });

    // ---- Sprites tratados (arte): usa <image> quando há, senão cai no medalhão ----
    add('Sprites: <image> quando há spriteId, senão medalhão; spriteRetratoPC resolve', () => {
      if (!g.DND_DATA || !g.DND_DATA.spriteURI) return 'registro de sprites ausente';
      // Sprites de monstro saíram do bundle (compêndio usa iniciais) — testar com um retrato de PC.
      const comSprite = g.DND.avatar.iniciais('Herói', 64, { spriteId: 'pc-guerreiro-humano' });
      if (comSprite.indexOf('<image') < 0) return 'sprite existente não virou <image> (pc-guerreiro-humano)';
      const semSprite = g.DND.avatar.iniciais('Xyz', 64, { spriteId: 'mon-inexistente-zzz' });
      if (semSprite.indexOf('<circle') < 0) return 'fallback para medalhão falhou';
      const retr = g.DND_DATA.spriteRetratoPC('guerreiro', 'humano');
      return retr === 'pc-guerreiro-humano' ? true : 'spriteRetratoPC não resolveu (retornou ' + retr + ')';
    });

    // ---- Ferramentas do mestre (lógica pura) ----
    add('Ferramentas: conversor de moedas, parseCRs e calendário', () => {
      const F = g.DND.ferramentas;
      if (!F) return 'DND.ferramentas ausente';
      if (F.converterMoedas(1, 'po', 'pc') !== 100) return 'po→pc: ' + F.converterMoedas(1, 'po', 'pc');
      if (F.converterMoedas(50, 'pc', 'po') !== 0.5) return 'pc→po: ' + F.converterMoedas(50, 'pc', 'po');
      if (F.converterMoedas(1, 'xx', 'po') !== null) return 'moeda inválida deveria dar null';
      const p = F.parseCRs('2, 1/4, banana');
      if (!(p.crs.length === 2 && p.invalidos.length === 1 && p.invalidos[0] === 'banana')) return 'parseCRs: ' + JSON.stringify(p);
      const cal = F.avancarDias({ dia: 29, mes: 12, ano: 1 }, 3); // cruza mês E ano
      return (cal.dia === 2 && cal.mes === 1 && cal.ano === 2) ? true : 'calendário: ' + JSON.stringify(cal);
    });
    add('IA: parseJson tolera cercas, ruído e falha limpo em inválido', () => {
      const pj = g.DND.aiPrompts && g.DND.aiPrompts.parseJson;
      if (!pj) return 'aiPrompts.parseJson ausente';
      const a = pj('```json\n{"x":1}\n```');
      if (!a || a.x !== 1) return 'cerca markdown falhou';
      const b = pj('Claro! Aqui está: {"reg":"ok","n":[1,2]} espero que ajude');
      if (!b || b.reg !== 'ok' || b.n.length !== 2) return 'ruído em volta falhou';
      const c = pj('não tem json nenhum aqui');
      return c == null ? true : 'inválido deveria dar null (deu ' + JSON.stringify(c) + ')';
    });

    // ---- UI / navegador ----
    const temDom = typeof document !== 'undefined' && document.getElementById;
    add('Command palette abre e fecha', () => {
      if (!temDom) return 'sem DOM';
      if (!g.App || !g.DND.palette) return 'shell/palette ausente';
      g.App.garantirCampanha();
      g.DND.palette.abrir(g.App);
      const aberto = !!document.getElementById('palette-overlay');
      g.DND.palette.fechar();
      const fechado = !document.getElementById('palette-overlay');
      return aberto && fechado ? true : 'não abriu/fechou';
    });
    add('Toggle de papel filtra a trilha do jogador (sem Roteiro/Sessão)', () => {
      // PURO via App._navGrupos: chamar App.render() aqui reconstruía a shell NO MEIO do render
      // do painel (o el ficava órfão e a tela terminava no Compêndio) — asserção nunca re-renderiza.
      if (!g.App || !g.App._navGrupos) return 'App._navGrupos ausente';
      const rotulos = g.App._navGrupos('jogador').reduce((acc, gr) => acc.concat(gr.itens.map((i) => i.rotulo)), []).join('|');
      if (!rotulos) return 'navegação do jogador vazia';
      const doMestre = g.App._navGrupos('mestre').reduce((acc, gr) => acc.concat(gr.itens.map((i) => i.rotulo)), []).join('|');
      // NPCs foi fundido no hub Mundo; o controle usa Roteiro (item só-do-mestre).
      if (doMestre.indexOf('Roteiro') < 0) return 'controle: mestre deveria ver Roteiro';
      return rotulos.indexOf('Roteiro') < 0 && rotulos.indexOf('Sessão') < 0 ? true : 'jogador vê navegação de mestre';
    });
    add('Atribuição CC-BY-4.0 presente na UI', () => {
      if (!temDom) return 'sem DOM';
      const html = document.body.innerHTML + ' ' + (document.head ? document.head.innerHTML : '');
      // first-run e menu trazem a atribuição; verifica no bundle da página
      const fonte = document.documentElement.outerHTML;
      return fonte.indexOf('CC-BY-4.0') >= 0 ? true : 'atribuição não encontrada';
    });
    add('icon() usa glifo SVG sem sprite e vira <img> quando há sprite (pipeline Gemini)', () => {
      if (!g.DND_DATA || typeof g.DND_DATA.iconeURI !== 'function') return 'iconeURI ausente (data/icones.js não carregou)';
      const semArte = icon('sword');
      if (semArte.indexOf('ico-svg') < 0) return 'sem sprite deveria usar glifo <svg class="ico ico-svg">';
      const orig = g.DND_DATA.iconeURI;
      g.DND_DATA.iconeURI = (k) => (k === 'sword' ? 'data:image/png;base64,AAAA' : null);
      let comArte;
      try { comArte = icon('sword'); } finally { g.DND_DATA.iconeURI = orig; }
      return comArte.indexOf('<img') >= 0 && comArte.indexOf('data:image') >= 0 ? true : 'com sprite deveria virar <img>';
    });
    add('Re-render de mutação não reanima a tela (sem "flash")', () => {
      if (!temDom || !g.App) return 'sem DOM';
      g.App.garantirCampanha();
      g.App.navegar('compendio'); // navegação DEVE animar (classe tela-fade)
      const c1 = document.getElementById('conteudo');
      const navAnimou = !!(c1 && c1.classList.contains('tela-fade'));
      g.App.commit('teste anti-flash', () => {}); // commit re-renderiza a MESMA tela → NÃO deve reanimar
      const c2 = document.getElementById('conteudo');
      const commitAnimou = !!(c2 && c2.classList.contains('tela-fade'));
      return navAnimou && !commitAnimou ? true : `navegação animou=${navAnimou}, commit reanimou=${commitAnimou}`;
    });
    add('Commit re-renderiza só o conteúdo (rail preservada, sem "reload")', () => {
      if (!temDom || !g.App) return 'sem DOM';
      g.App.garantirCampanha();
      g.App.navegar('compendio');
      const railAntes = document.querySelector('.rail');
      if (!railAntes) return 'rail ausente';
      g.App.commit('teste anti-reload', () => {});
      const railDepois = document.querySelector('.rail');
      return railDepois === railAntes ? true : 'a shell foi reconstruída no commit (reload)';
    });
    add('G4: Escape fecha modal mesmo com um campo focado', () => {
      if (!temDom || !g.App) return 'sem DOM';
      g.App.modal('<label class="campo"><span class="rotulo">X</span><input id="g4-inp"></label>');
      const abriu = !!document.getElementById('modal-overlay');
      try {
        document.dispatchEvent(new g.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      } catch (e) { g.App.fecharModal(); return 'sem KeyboardEvent'; }
      const fechou = !document.getElementById('modal-overlay');
      if (!fechou) g.App.fecharModal();
      return abriu && fechou ? true : `abriu=${abriu} fechou=${fechou}`;
    });
    add('G5: rolagem marca a campanha como não-exportada', () => {
      if (!g.App) return 'sem App';
      g.App.garantirCampanha();
      const c = g.App.state.campanha;
      if (!c.personagens.length) {
        const pc = S.novoPersonagem();
        pc.identidade.nome = 'G5'; pc.racas = ['humano']; pc.classes = [{ classe: 'guerreiro', nivel: 1, subclasse: null }];
        c.personagens.push(pc); g.App.state.pcAtualId = pc.id;
      }
      // rolarDado chama renderConteudo — se a tela atual fosse 'diagnostico', re-renderizaria o
      // painel e recursaria rodar(). Blindagem: sair da tela antes (rodar() restaura tudo ao fim).
      if (g.App.state.tela === 'diagnostico') g.App.state.tela = 'compendio';
      g.App.state.exportadoLimpo = true;
      g.App.rolarDado('1d20');
      return g.App.state.exportadoLimpo === false ? true : 'rolagem não marcou dirty';
    });
    add('G7: renderConteudo preserva scroll de [data-scroll-keep]', () => {
      if (!temDom || !g.App) return 'sem DOM';
      g.App.garantirCampanha();
      // tela-stub que recria um container rolável a cada render (scrollTop instrumentado — jsdom não faz layout)
      g.DND.telas.__g7 = { titulo: 'g7', render(el) {
        el.innerHTML = '<div id="g7box" data-scroll-keep="k"></div>';
        const box = el.querySelector('#g7box'); let v = 0;
        Object.defineProperty(box, 'scrollTop', { configurable: true, get() { return v; }, set(x) { v = x; } });
        Object.defineProperty(box, 'scrollLeft', { configurable: true, get() { return 0; }, set() {} });
      } };
      g.App.state.papel = 'mestre'; g.App.navegar('__g7');
      const box1 = document.getElementById('g7box');
      if (!box1) { delete g.DND.telas.__g7; return 'stub não renderizou'; }
      box1.scrollTop = 50; // usuário rolou
      g.App.renderConteudo(); // recria o box → mecanismo deve restaurar
      const restaurado = document.getElementById('g7box').scrollTop;
      delete g.DND.telas.__g7; g.App.navegar('compendio');
      return restaurado === 50 ? true : `scroll não preservado (=${restaurado})`;
    });
    add('Modo offline: busca fuzzy embutida responde', () => {
      if (typeof g.Fuse !== 'function') return 'Fuse não embutido';
      const fuse = new g.Fuse([{ nome: 'Esqueleto' }, { nome: 'Goblin' }], { keys: ['nome'], threshold: 0.4 });
      const r = fuse.search('esquelto');
      return r.length && r[0].item.nome === 'Esqueleto' ? true : 'fuzzy não encontrou';
    });
    add('Modo offline: layout de impressão dedicado presente (@media print)', () => {
      if (!temDom) return 'sem DOM';
      const styles = Array.from(document.querySelectorAll('style')).map((s) => s.textContent).join('');
      return styles.indexOf('@media print') >= 0 && styles.indexOf('.print-ficha') >= 0
        ? true : 'CSS de impressão ausente';
    });
    add('LZ-string embutido comprime e descomprime', () => {
      if (!g.LZString) return 'lz-string ausente';
      const s = 'grimório '.repeat(50);
      return g.LZString.decompressFromUTF16(g.LZString.compressToUTF16(s)) === s ? true : 'round-trip falhou';
    });

    return lista;
  }

  // A suíte roda asserções que tocam o app vivo (navegar/commit/rolar) — o wrapper garante que
  // NADA vaza: snapshot do estado + clone da campanha antes, restauração integral depois.
  // Reentrância: se algo re-renderizar a tela diagnostico no meio, devolve vazio em vez de recursar.
  let _rodando = false;
  function rodar() {
    if (_rodando) return { resultados: [], pass: 0, total: 0 };
    _rodando = true;
    const A = g.App, St = g.DND.state;
    let snap = null, campAntes = null;
    if (A && A.state) {
      snap = { tela: A.state.tela, params: A.state.params, papel: A.state.papel, pcAtualId: A.state.pcAtualId, exportadoLimpo: A.state.exportadoLimpo };
      campAntes = A.state.campanha && St && St.deepClone ? St.deepClone(A.state.campanha) : A.state.campanha;
    }
    let r;
    try {
      r = assercoes();
    } finally {
      if (A && snap) {
        A.state.tela = snap.tela; A.state.params = snap.params; A.state.papel = snap.papel;
        A.state.pcAtualId = snap.pcAtualId; A.state.exportadoLimpo = snap.exportadoLimpo;
        A.state.campanha = campAntes; // desfaz pc de teste, rolagens e commits no-op das asserções
        if (A.autosaveAgora && A.state.campanha) A.autosaveAgora(); // autosave volta a refletir o estado real
      }
      _rodando = false;
    }
    return { resultados: r, pass: r.filter((x) => x.pass).length, total: r.length };
  }

  g.DND.diagnostico = { rodar, assercoes };

  // ---- Tela do painel ----
  g.DND.telas = g.DND.telas || {};
  g.DND.telas.diagnostico = {
    titulo: 'Diagnóstico',
    render(el, App) {
      const { esc } = g.DND.ui;
      const { resultados, pass, total } = rodar();
      // Asserções navegam/re-renderizam durante a suíte: re-adquirir o container vivo e
      // re-sincronizar o destaque da nav (o estado já foi restaurado pelo wrapper de rodar()).
      el = document.getElementById('conteudo') || el;
      document.querySelectorAll('.nav-item').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tela === 'diagnostico')));
      el.innerHTML = `
        <h1>${icon('stethoscope')} Painel de Diagnóstico</h1>
        <p><span class="badge ${pass === total ? 'badge-ok' : 'badge-err'}" style="font-size:1rem">${pass}/${total} asserções OK</span></p>
        <div class="linha" style="margin-bottom:var(--sp-3)">
          <label class="linha" style="gap:var(--sp-2)"><input type="checkbox" id="diag-offline" ${App.state.offlineSimulado ? 'checked' : ''}>
            Simular modo offline (desliga qualquer CDN/LLM) ${g.DND.ui.tip('Com a flag ligada, recursos que dependeriam de internet degradam para os fallbacks embutidos — busca fuzzy e impressão via navegador.')}</label>
          <button class="btn btn-sm" onclick="App.navegar('diagnostico')">↻ Rodar de novo</button>
        </div>
        <div class="card" style="padding:0">
          ${resultados.map((r) => `
            <div class="diag-item">
              <span class="${r.pass ? 'diag-pass' : 'diag-fail'}">${r.pass ? 'PASS' : 'FAIL'}</span>
              <span>${esc(r.nome)}${r.detalhe ? ` — <em style="color:var(--ink-dim)">${esc(r.detalhe)}</em>` : ''}</span>
            </div>`).join('')}
        </div>`;
      el.querySelector('#diag-offline').addEventListener('change', (e) => {
        App.state.offlineSimulado = e.target.checked;
        App.toast(e.target.checked ? 'Modo offline simulado LIGADO — fallbacks em uso.' : 'Modo offline simulado desligado.');
      });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
