/* Motor de regras 5e (SRD 5.1) — todos os números derivados da ficha.
   Contrato de fidelidade (§9): tabelas exatas 1–20; nada "quase certo". */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // ===== Tabelas SRD exatas =====
  const PROF = (nivel) => 2 + Math.floor((Math.max(1, Math.min(20, nivel)) - 1) / 4);

  // Espaços de magia — conjurador completo (bardo, clérigo, druida, feiticeiro, mago).
  const SLOTS_COMPLETO = [
    [2, 0, 0, 0, 0, 0, 0, 0, 0], // nv1
    [3, 0, 0, 0, 0, 0, 0, 0, 0],
    [4, 2, 0, 0, 0, 0, 0, 0, 0],
    [4, 3, 0, 0, 0, 0, 0, 0, 0],
    [4, 3, 2, 0, 0, 0, 0, 0, 0],
    [4, 3, 3, 0, 0, 0, 0, 0, 0],
    [4, 3, 3, 1, 0, 0, 0, 0, 0],
    [4, 3, 3, 2, 0, 0, 0, 0, 0],
    [4, 3, 3, 3, 1, 0, 0, 0, 0],
    [4, 3, 3, 3, 2, 0, 0, 0, 0], // nv10
    [4, 3, 3, 3, 2, 1, 0, 0, 0],
    [4, 3, 3, 3, 2, 1, 0, 0, 0],
    [4, 3, 3, 3, 2, 1, 1, 0, 0],
    [4, 3, 3, 3, 2, 1, 1, 0, 0],
    [4, 3, 3, 3, 2, 1, 1, 1, 0],
    [4, 3, 3, 3, 2, 1, 1, 1, 0],
    [4, 3, 3, 3, 2, 1, 1, 1, 1],
    [4, 3, 3, 3, 3, 1, 1, 1, 1],
    [4, 3, 3, 3, 3, 2, 1, 1, 1],
    [4, 3, 3, 3, 3, 2, 2, 1, 1], // nv20
  ];
  // Meio conjurador (paladino, patrulheiro) — começa no nível 2.
  const SLOTS_MEIO = [
    [0, 0, 0, 0, 0],
    [2, 0, 0, 0, 0],
    [3, 0, 0, 0, 0],
    [3, 0, 0, 0, 0],
    [4, 2, 0, 0, 0],
    [4, 2, 0, 0, 0],
    [4, 3, 0, 0, 0],
    [4, 3, 0, 0, 0],
    [4, 3, 2, 0, 0],
    [4, 3, 2, 0, 0],
    [4, 3, 3, 0, 0],
    [4, 3, 3, 0, 0],
    [4, 3, 3, 1, 0],
    [4, 3, 3, 1, 0],
    [4, 3, 3, 2, 0],
    [4, 3, 3, 2, 0],
    [4, 3, 3, 3, 1],
    [4, 3, 3, 3, 1],
    [4, 3, 3, 3, 2],
    [4, 3, 3, 3, 2],
  ];
  // Magia de Pacto (bruxo): [nº de slots, círculo dos slots] por nível.
  const SLOTS_PACTO = [
    [1, 1], [2, 1], [2, 2], [2, 2], [2, 3], [2, 3], [2, 4], [2, 4], [2, 5], [2, 5],
    [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [4, 5],
  ];
  // Terço de conjurador (Cavaleiro Arcano/Trapaceiro Arcano) — tabela EXATA do PHB, começa no nível 3.
  // (floor(nv/3) sobre a tabela completa erraria em quase todo nível fora dos múltiplos de 3.)
  const SLOTS_TERCO = [
    [0, 0, 0, 0], // nv1
    [0, 0, 0, 0],
    [2, 0, 0, 0], // nv3
    [3, 0, 0, 0],
    [3, 0, 0, 0],
    [3, 0, 0, 0],
    [4, 2, 0, 0], // nv7
    [4, 2, 0, 0],
    [4, 2, 0, 0],
    [4, 3, 0, 0], // nv10
    [4, 3, 0, 0],
    [4, 3, 0, 0],
    [4, 3, 2, 0], // nv13
    [4, 3, 2, 0],
    [4, 3, 2, 0],
    [4, 3, 3, 0], // nv16
    [4, 3, 3, 0],
    [4, 3, 3, 0],
    [4, 3, 3, 1], // nv19
    [4, 3, 3, 1], // nv20
  ];

  const POINT_BUY_CUSTO = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
  const POINT_BUY_ORCAMENTO = 27;
  const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

  // XP acumulado para atingir cada nível (índice 0 = nível 1).
  const XP_NIVEL = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
    85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

  // XP por CR (encounter builder / recompensas).
  const XP_POR_CR = {
    '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700,
    '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900, '9': 5000, '10': 5900,
    '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000,
    '17': 18000, '18': 20000, '19': 22000, '20': 25000, '21': 33000, '22': 41000,
    '23': 50000, '24': 62000, '25': 75000, '26': 90000, '27': 105000, '28': 120000,
    '29': 135000, '30': 155000,
  };

  // Limiares de dificuldade de encontro por nível de personagem [fácil, médio, difícil, mortal].
  const LIMIAR_ENCONTRO = [
    [25, 50, 75, 100], [50, 100, 150, 200], [75, 150, 225, 400], [125, 250, 375, 500],
    [250, 500, 750, 1100], [300, 600, 900, 1400], [350, 750, 1100, 1700], [450, 900, 1400, 2100],
    [550, 1100, 1600, 2400], [600, 1200, 1900, 2800], [800, 1600, 2400, 3600], [1000, 2000, 3000, 4500],
    [1100, 2200, 3400, 5100], [1250, 2500, 3800, 5700], [1400, 2800, 4300, 6400], [1600, 3200, 4800, 7200],
    [2000, 3900, 5900, 8800], [2100, 4200, 6300, 9500], [2400, 4900, 7300, 10900], [2800, 5700, 8500, 12700],
  ];

  function multiplicadorEncontro(nMonstros) {
    if (nMonstros <= 1) return 1;
    if (nMonstros === 2) return 1.5;
    if (nMonstros <= 6) return 2;
    if (nMonstros <= 10) return 2.5;
    if (nMonstros <= 14) return 3;
    return 4;
  }

  const ATRIBUTOS = ['for', 'des', 'con', 'int', 'sab', 'car'];
  const NOME_ATRIBUTO = { for: 'Força', des: 'Destreza', con: 'Constituição', int: 'Inteligência', sab: 'Sabedoria', car: 'Carisma' };

  const mod = (valor) => Math.floor((valor - 10) / 2);
  const fmtMod = (m) => (m >= 0 ? '+' + m : String(m));

  function custoPointBuy(atributos) {
    let total = 0;
    for (const a of ATRIBUTOS) {
      const v = atributos[a];
      if (POINT_BUY_CUSTO[v] == null) return null; // fora da faixa 8–15
      total += POINT_BUY_CUSTO[v];
    }
    return total;
  }

  function dados() { return (g.DND_DATA || {}); }
  function getClasse(id) { return (dados().classes || {})[id] || null; }
  function getRaca(id) {
    const rs = dados().racas;
    if (!rs) return null;
    return Array.isArray(rs) ? rs.find((r) => r.id === id) || null : rs[id] || null;
  }
  // Subclasses da classe: suporta `subclasses` (array, homebrew futuro)
  // com fallback para `subclasse` (objeto único do SRD).
  function subclassesDe(cl) {
    if (!cl) return [];
    if (Array.isArray(cl.subclasses) && cl.subclasses.length) return cl.subclasses;
    return cl.subclasse ? [cl.subclasse] : [];
  }
  function getSubclasse(cl, id) {
    return subclassesDe(cl).find((sc) => sc.id === id) || null;
  }

  function getAntecedente(id) {
    const as = dados().antecedentes;
    if (!as) return null;
    return Array.isArray(as) ? as.find((a) => a.id === id) || null : as[id] || null;
  }

  function nivelTotal(pc) {
    return (pc.classes || []).reduce((s, c) => s + (c.nivel || 0), 0) || 1;
  }

  // Resolve fórmulas de recursos: número, 'nivel', 'mod:car', 'prof', 'ilimitado'.
  function resolverRecurso(valor, nivelClasse, atribs, prof) {
    if (typeof valor === 'number') return valor;
    if (valor === 'nivel') return nivelClasse;
    if (valor === 'prof') return prof;
    if (valor === 'ilimitado') return Infinity;
    const m = typeof valor === 'string' ? /^mod:([a-z]{3})(?:\+(\d+))?$/.exec(valor) : null;
    if (m) return Math.max(1, mod(atribs[m[1]] || 10) + (m[2] ? parseInt(m[2], 10) : 0));
    // 'dado:d8' → devolve a face como string (recurso cujo VALOR é um dado, ex.: superioridade).
    if (typeof valor === 'string' && /^d\d+$/.test(valor)) return valor;
    return null;
  }

  // ===== Derivação completa da ficha =====
  // Retorna objeto com todos os valores calculados; overrides do PC vencem.
  function derivar(pc) {
    const raca = getRaca((pc.racas || [])[0]);
    const nvTotal = nivelTotal(pc);
    const prof = PROF(nvTotal);
    const ov = pc.overrides || {};

    // Subclasses escolhidas por classe (motor de subclasses).
    // subsEscolhidas: [{ entry, cl, sc }] — sc pode ser null se ainda não escolhida.
    const subsEscolhidas = (pc.classes || []).map((entry) => {
      const cl = getClasse(entry.classe);
      const sc = entry.subclasse ? getSubclasse(cl, entry.subclasse) : null;
      return { entry, cl, sc };
    });

    // Atributos finais = base + ASI racial (+ escolha racial) + melhorias de nível.
    const atribs = {};
    for (const a of ATRIBUTOS) {
      let v = (pc.atributos && pc.atributos[a]) || 10;
      if (raca && raca.asi && raca.asi[a]) v += raca.asi[a];
      if (pc.asiRacialEscolha && pc.asiRacialEscolha[a]) v += pc.asiRacialEscolha[a];
      for (const m of pc.melhorias || []) {
        if (m.tipo === 'asi' && m.valores && m.valores[a]) v += m.valores[a];
      }
      atribs[a] = Math.min(20, v);
      if (ov['atrib_' + a] != null) atribs[a] = ov['atrib_' + a];
    }
    const mods = {};
    for (const a of ATRIBUTOS) mods[a] = mod(atribs[a]);

    // Salvaguardas: proficiência vem da PRIMEIRA classe (regra de multiclasse).
    const classePrimaria = (pc.classes || [])[0] ? getClasse(pc.classes[0].classe) : null;
    const savesProf = new Set([...(classePrimaria ? classePrimaria.salvaguardas : []), ...(pc.salvaguardasExtra || [])]);
    const proficientesSub = new Set();
    // Proficiências concedidas por subclasse — ANTES de calcular saves/perícias.
    for (const { sc } of subsEscolhidas) {
      if (!sc || !sc.proficiencias) continue;
      for (const pr of sc.proficiencias.pericias || []) proficientesSub.add(pr);
      for (const sv of sc.proficiencias.salvaguardas || []) savesProf.add(sv);
    }
    const saves = {};
    for (const a of ATRIBUTOS) saves[a] = mods[a] + (savesProf.has(a) ? prof : 0);

    // Perícias.
    const periciasData = dados().pericias || [];
    const proficientes = new Set([...(pc.pericias || []), ...proficientesSub]);
    const pericias = {};
    for (const p of periciasData) {
      pericias[p.id] = mods[p.atributo] + (proficientes.has(p.id) ? prof : 0);
    }
    const percepcaoPassiva = 10 + (pericias.percepcao != null ? pericias.percepcao : mods.sab);

    // PV: nível 1 = dado máximo + CON (+ bônus racial); demais níveis por modo.
    let pvMax = 0;
    const pvBonusRacial = (raca && raca.pvBonusPorNivel) || 0;
    let nivelGlobal = 0;
    for (const entry of pc.classes || []) {
      const cl = getClasse(entry.classe);
      const dv = cl ? cl.dadoVida : 8;
      for (let n = 1; n <= (entry.nivel || 0); n++) {
        nivelGlobal++;
        if (nivelGlobal === 1) pvMax += dv + mods.con;
        else if (pc.pv && pc.pv.modoPv === 'rolado' && pc.pvRolados && pc.pvRolados[nivelGlobal - 2] != null) {
          pvMax += Math.max(1, pc.pvRolados[nivelGlobal - 2] + mods.con);
        } else {
          pvMax += Math.floor(dv / 2) + 1 + mods.con; // média
        }
        pvMax += pvBonusRacial;
      }
    }
    if (nivelGlobal === 0) pvMax = 8 + mods.con; // sem classe ainda
    pvMax = Math.max(1, pvMax);
    if (ov.pvMax != null) pvMax = ov.pvMax;

    // CA: armadura equipada > defesa sem armadura (bárbaro/monge) > 10+DES.
    const eq = dados().equipamento || {};
    const armaduras = eq.armaduras || [];
    const armEquip = pc.armadura && pc.armadura.armaduraId
      ? armaduras.find((x) => x.id === pc.armadura.armaduraId) : null;
    let ca;
    let caFonte;
    if (armEquip && armEquip.tipo !== 'escudo') {
      let bonusDes = armEquip.somaDes ? mods.des : 0;
      if (armEquip.maxDes != null && armEquip.somaDes) bonusDes = Math.min(bonusDes, armEquip.maxDes);
      if (armEquip.maxDes === 0) bonusDes = 0;
      ca = armEquip.caBase + bonusDes;
      caFonte = armEquip.nome;
    } else {
      const ids = (pc.classes || []).map((c) => c.classe);
      if (ids.includes('barbaro')) { ca = 10 + mods.des + mods.con; caFonte = 'Defesa sem Armadura (bárbaro)'; }
      else if (ids.includes('monge')) { ca = 10 + mods.des + mods.sab; caFonte = 'Defesa sem Armadura (monge)'; }
      else { ca = 10 + mods.des; caFonte = 'sem armadura'; }
    }
    if (pc.armadura && pc.armadura.escudo) { ca += 2; caFonte += ' + escudo'; }
    if (ov.ca != null) { ca = ov.ca; caFonte = 'manual'; }

    const iniciativa = ov.iniciativa != null ? ov.iniciativa : mods.des;
    let deslocamento = raca ? raca.deslocamento : 9;
    if (ov.deslocamento != null) deslocamento = ov.deslocamento;

    // Conjuração (classe única; multiclasse de conjurador = P2, sinalizado na UI).
    let conjuracao = null;
    for (const entry of pc.classes || []) {
      const cl = getClasse(entry.classe);
      if (!cl || !cl.conjuracao) continue;
      const cj = cl.conjuracao;
      const nv = entry.nivel || 1;
      if (cj.inicioNivel && nv < cj.inicioNivel) continue;
      const atrMod = mods[cj.atributo];
      let slots = null, slotsPacto = null;
      if (cj.progressao === 'completa') slots = SLOTS_COMPLETO[nv - 1];
      else if (cj.progressao === 'meia') slots = SLOTS_MEIO[nv - 1];
      else if (cj.progressao === 'pacto') {
        const sp = (cj.slotsPacto && cj.slotsPacto[nv - 1]) || SLOTS_PACTO[nv - 1];
        slotsPacto = Array.isArray(sp) ? { slots: sp[0], circulo: sp[1] } : sp;
      }
      let preparadas = null;
      if (cj.preparada) {
        preparadas = cj.formulaPreparadas === 'mod+nivel/2'
          ? Math.max(1, atrMod + Math.floor(nv / 2))
          : Math.max(1, atrMod + nv);
      }
      conjuracao = {
        classe: cl.id, atributo: cj.atributo, cd: 8 + prof + atrMod, ataque: prof + atrMod,
        slots, slotsPacto, preparada: !!cj.preparada, preparadasMax: preparadas,
        truques: cj.truquesConhecidos ? cj.truquesConhecidos[nv - 1] : null,
        conhecidasMax: cj.magiasConhecidas ? cj.magiasConhecidas[nv - 1] : null,
        ritual: !!cj.ritual,
      };
      break; // primeira classe conjuradora
    }

    // Conjuração VINDA da subclasse (Cavaleiro Arcano, Trapaceiro Arcano): 1/3, começa no nível 3.
    if (!conjuracao) {
      for (const { entry, sc } of subsEscolhidas) {
        if (!sc || !sc.conjuracaoSubclasse) continue;
        const cs = sc.conjuracaoSubclasse;
        const nv = entry.nivel || 1;
        if (nv < (cs.inicioNivel || 3)) continue;
        const atrMod = mods[cs.atributo];
        const slots = SLOTS_TERCO[nv - 1] ? SLOTS_TERCO[nv - 1].slice() : null; // tabela exata do PHB (1/3)
        conjuracao = {
          classe: sc.id, atributo: cs.atributo, cd: 8 + prof + atrMod, ataque: prof + atrMod,
          slots, slotsPacto: null, preparada: false, preparadasMax: null,
          truques: cs.truques ? cs.truques[nv - 1] : null,
          conhecidasMax: cs.magiasConhecidas ? cs.magiasConhecidas[nv - 1] : null,
          ritual: false, deSubclasse: true, listaRestrita: cs.listaRestrita || null,
        };
        break;
      }
    }

    // Recursos contáveis por classe.
    const recursos = [];
    for (const entry of pc.classes || []) {
      const cl = getClasse(entry.classe);
      if (!cl) continue;
      for (const r of cl.recursos || []) {
        const porNivel = Array.isArray(r.porNivel) ? r.porNivel[(entry.nivel || 1) - 1] : r.porNivel;
        const max = resolverRecurso(porNivel, entry.nivel || 1, atribs, prof);
        if (max == null || max === 0) continue;
        recursos.push({
          nome: r.nome, nomeOriginal: r.nomeOriginal, max,
          gastos: (pc.recursosGastos || {})[r.nome] || 0, recupera: r.recupera || 'longo',
        });
      }
    }
    // Recursos vindos da subclasse escolhida (mesmo formato e mesma recarga por descanso).
    for (const { entry, sc } of subsEscolhidas) {
      if (!sc || !sc.recursos) continue;
      for (const r of sc.recursos) {
        const porNivel = Array.isArray(r.porNivel) ? r.porNivel[(entry.nivel || 1) - 1] : r.porNivel;
        const max = resolverRecurso(porNivel, entry.nivel || 1, atribs, prof);
        if (max == null || max === 0) continue;
        recursos.push({
          nome: r.nome, nomeOriginal: r.nomeOriginal, max,
          gastos: (pc.recursosGastos || {})[r.nome] || 0, recupera: r.recupera || 'longo',
          deSubclasse: true,
        });
      }
    }

    // Magias bônus da subclasse (sempre preparadas, fora do limite de conhecidas).
    const magiasBonus = [];
    for (const { entry, sc } of subsEscolhidas) {
      if (!sc || !sc.magiasBonus) continue;
      for (const mb of sc.magiasBonus) {
        if ((entry.nivel || 1) >= (mb.nivel || 1)) {
          for (const id of mb.magiaIds || []) if (!magiasBonus.includes(id)) magiasBonus.push(id);
        }
      }
    }

    // Modificadores de subclasse (resistências/imunidades/sentidos; CA/PV já entram via override se preciso).
    const resistencias = [];
    const imunidades = [];
    const sentidos = [];
    for (const { sc } of subsEscolhidas) {
      if (!sc || !sc.modificadores) continue;
      for (const r of sc.modificadores.resistencias || []) if (!resistencias.includes(r)) resistencias.push(r);
      for (const i of sc.modificadores.imunidades || []) if (!imunidades.includes(i)) imunidades.push(i);
      for (const se of sc.modificadores.sentidos || []) if (!sentidos.includes(se)) sentidos.push(se);
    }

    // Subclasse primária (para a UI exibir nome/features).
    const subclassePrimaria = subsEscolhidas[0] ? subsEscolhidas[0].sc : null;

    // Proficiências extras (armaduras/armas/ferramentas) concedidas por subclasse — expostas para a UI.
    const profExtras = { armaduras: [], armas: [], ferramentas: [] };
    for (const { sc } of subsEscolhidas) {
      if (!sc || !sc.proficiencias) continue;
      for (const a of sc.proficiencias.armaduras || []) if (!profExtras.armaduras.includes(a)) profExtras.armaduras.push(a);
      for (const a of sc.proficiencias.armas || []) if (!profExtras.armas.includes(a)) profExtras.armas.push(a);
      for (const f of sc.proficiencias.ferramentas || []) if (!profExtras.ferramentas.includes(f)) profExtras.ferramentas.push(f);
    }

    // Dados de vida totais (para descanso curto).
    const dadosVida = (pc.classes || []).map((c) => {
      const cl = getClasse(c.classe);
      return { dado: 'd' + (cl ? cl.dadoVida : 8), total: c.nivel || 0 };
    });

    return {
      atributos: atribs, mods, prof, nivelTotal: nvTotal, saves, savesProf: [...savesProf],
      pericias, proficientes: [...proficientes], percepcaoPassiva,
      pvMax, ca, caFonte, iniciativa, deslocamento, conjuracao, recursos, dadosVida,
      raca, classePrimaria, subclassePrimaria, magiasBonus, resistencias, imunidades, sentidos, profExtras,
    };
  }

  // ===== Descanso (§9) =====
  function descansoCurto(pc, dadosGastos, rng) {
    const d = derivar(pc);
    const r = rng || g.DND.prng.liveRng();
    let curado = 0;
    const rolagens = [];
    const disponiveis = d.nivelTotal - (pc.pv.dadosVidaGastos || 0);
    const usar = Math.min(dadosGastos || 0, disponiveis);
    // Pool de dados de vida por classe (RAW: guerreiro 5/mago 3 = 5d10+3d8).
    // Política determinística: consome na ordem das classes da ficha.
    const pool = [];
    for (const entry of pc.classes || []) {
      const cl = getClasse(entry.classe);
      const faces = cl ? cl.dadoVida : 8;
      for (let n = 0; n < (entry.nivel || 0); n++) pool.push(faces);
    }
    if (!pool.length) pool.push(8);
    const jaGastos = pc.pv.dadosVidaGastos || 0;
    for (let i = 0; i < usar; i++) {
      const faces = pool[Math.min(jaGastos + i, pool.length - 1)];
      const v = r.die(faces) + d.mods.con;
      rolagens.push({ dado: 'd' + faces, total: v });
      curado += Math.max(0, v);
    }
    pc.pv.dadosVidaGastos = jaGastos + usar;
    pc.pv.atual = Math.min(d.pvMax, (pc.pv.atual == null ? d.pvMax : pc.pv.atual) + curado);
    for (const rec of d.recursos) {
      if (rec.recupera === 'curto') delete pc.recursosGastos[rec.nome];
    }
    // Magia de Pacto recupera no descanso curto — SOMENTE os slots de pacto;
    // slots convencionais (multiclasse bruxo/conjurador) permanecem gastos.
    if (d.conjuracao && d.conjuracao.slotsPacto && pc.magias.slotsGastos) {
      delete pc.magias.slotsGastos.pacto;
    }
    return { curado, rolagens, dadosUsados: usar };
  }

  function descansoLongo(pc) {
    const d = derivar(pc);
    pc.pv.atual = d.pvMax;
    pc.pv.temp = 0;
    // Recupera metade dos dados de vida (mínimo 1).
    pc.pv.dadosVidaGastos = Math.max(0, (pc.pv.dadosVidaGastos || 0) - Math.max(1, Math.floor(d.nivelTotal / 2)));
    pc.magias.slotsGastos = {};
    pc.recursosGastos = {};
    pc.testesMorte = { sucessos: 0, falhas: 0 }; // recuperar PV zera os testes contra a morte (5e)
    return { pvMax: d.pvMax };
  }

  // Validação da criação — mensagens claras (§7).
  function validarPc(pc) {
    const erros = [];
    if (!pc.identidade.nome || !pc.identidade.nome.trim()) erros.push('Dê um nome ao personagem.');
    for (const entry of pc.classes || []) {
      const cl = getClasse(entry.classe);
      const subs = subclassesDe(cl);
      const nivelSub = subs.length ? (subs[0].nivelEscolha || 3) : null;
      if (nivelSub != null && (entry.nivel || 1) >= nivelSub && !entry.subclasse) {
        erros.push(`Escolha a subclasse de ${cl ? cl.nome : entry.classe} (obrigatória a partir do nível ${nivelSub}).`);
      }
      // Escolhas internas obrigatórias (manobras, disciplinas, runas...) da subclasse escolhida.
      const sc = entry.subclasse ? getSubclasse(cl, entry.subclasse) : null;
      if (sc && sc.opcoesInternas) {
        const oi = sc.opcoesInternas;
        const nvl = entry.nivel || 1;
        let qtd = 0;
        if (Array.isArray(oi.escolheQtd)) {
          // carry-forward: usa o último valor definido até o nível atual (acumulado de escolhas).
          for (let i = 0; i < nvl && i < oi.escolheQtd.length; i++) {
            if (oi.escolheQtd[i] != null) qtd = oi.escolheQtd[i];
          }
        } else { qtd = oi.escolheQtd || 0; }
        const escolhidas = ((pc.escolhasSubclasse || {})[oi.categoria] || []).length;
        if (qtd > 0 && escolhidas < qtd) {
          erros.push(`Escolha ${qtd} ${oi.rotulo || 'opções'} de ${sc.nome} (faltam ${qtd - escolhidas}).`);
        }
      }
    }
    if (!(pc.racas || [])[0]) erros.push('Escolha uma raça.');
    if (!(pc.classes || [])[0]) erros.push('Escolha uma classe.');
    if (pc.metodoAtributos === 'pointbuy' && !pc.homebrew) {
      const custo = custoPointBuy(pc.atributos);
      if (custo == null) erros.push('Point Buy: valores devem ficar entre 8 e 15.');
      else if (custo > POINT_BUY_ORCAMENTO) erros.push(`Point Buy: ${custo} pontos usados — o máximo é ${POINT_BUY_ORCAMENTO}.`);
    }
    return erros;
  }

  // Quantas opções internas de subclasse (totens, manobras, auras…) o PC pode escolher
  // ATÉ um nível. escolheQtd é número fixo OU tabela cumulativa por nível (último valor
  // não-nulo até `nivel`). Fonte única — a ficha (level-up) e o wizard reusam.
  function qtdOpcoesNoNivel(oi, nivel) {
    if (!oi) return 0;
    if (!Array.isArray(oi.escolheQtd)) return oi.escolheQtd || 0;
    let q = 0;
    for (let i = 0; i < nivel && i < oi.escolheQtd.length; i++) if (oi.escolheQtd[i] != null) q = oi.escolheQtd[i];
    return q;
  }

  g.DND.calc = {
    PROF, SLOTS_COMPLETO, SLOTS_MEIO, SLOTS_PACTO, SLOTS_TERCO,
    POINT_BUY_CUSTO, POINT_BUY_ORCAMENTO, STANDARD_ARRAY, XP_NIVEL, XP_POR_CR,
    LIMIAR_ENCONTRO, multiplicadorEncontro, ATRIBUTOS, NOME_ATRIBUTO,
    mod, fmtMod, custoPointBuy, nivelTotal, derivar, descansoCurto, descansoLongo,
    validarPc, getClasse, subclassesDe, getSubclasse, getRaca, getAntecedente,
    qtdOpcoesNoNivel,
  };
})(typeof window !== 'undefined' ? window : globalThis);
