/*
 * srd.equipment.js — Equipamento do SRD 5.1 (CC-BY-4.0, Wizards of the Coast)
 * Dados bilíngues PT-BR / inglês. Pesos em kg (1 lb = 0,5 kg), distâncias em metros (1,5 m = 5 ft).
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  g.DND_DATA.equipamento = {
    // ============ ARMADURAS (tabela SRD completa: 12 armaduras + escudo) ============
    armaduras: [
      { id: 'acolchoada', nome: 'Acolchoada', nomeOriginal: 'Padded', tipo: 'leve', caBase: 11, somaDes: true, maxDes: null, forcaMin: 0, furtividadeDesv: true, peso: 4, preco: '5 po' },
      { id: 'couro', nome: 'Couro', nomeOriginal: 'Leather', tipo: 'leve', caBase: 11, somaDes: true, maxDes: null, forcaMin: 0, furtividadeDesv: false, peso: 5, preco: '10 po' },
      { id: 'couro-batido', nome: 'Couro Batido', nomeOriginal: 'Studded Leather', tipo: 'leve', caBase: 12, somaDes: true, maxDes: null, forcaMin: 0, furtividadeDesv: false, peso: 6.5, preco: '45 po' },
      { id: 'gibao-de-peles', nome: 'Gibão de Peles', nomeOriginal: 'Hide', tipo: 'media', caBase: 12, somaDes: true, maxDes: 2, forcaMin: 0, furtividadeDesv: false, peso: 6, preco: '10 po' },
      { id: 'camisao-de-malha', nome: 'Camisão de Malha', nomeOriginal: 'Chain Shirt', tipo: 'media', caBase: 13, somaDes: true, maxDes: 2, forcaMin: 0, furtividadeDesv: false, peso: 10, preco: '50 po' },
      { id: 'brunea', nome: 'Brunea', nomeOriginal: 'Scale Mail', tipo: 'media', caBase: 14, somaDes: true, maxDes: 2, forcaMin: 0, furtividadeDesv: true, peso: 22.5, preco: '50 po' },
      { id: 'peitoral', nome: 'Peitoral', nomeOriginal: 'Breastplate', tipo: 'media', caBase: 14, somaDes: true, maxDes: 2, forcaMin: 0, furtividadeDesv: false, peso: 10, preco: '400 po' },
      { id: 'meia-armadura', nome: 'Meia-Armadura', nomeOriginal: 'Half Plate', tipo: 'media', caBase: 15, somaDes: true, maxDes: 2, forcaMin: 0, furtividadeDesv: true, peso: 20, preco: '750 po' },
      { id: 'cota-de-aneis', nome: 'Cota de Anéis', nomeOriginal: 'Ring Mail', tipo: 'pesada', caBase: 14, somaDes: false, maxDes: 0, forcaMin: 0, furtividadeDesv: true, peso: 20, preco: '30 po' },
      { id: 'cota-de-malha', nome: 'Cota de Malha', nomeOriginal: 'Chain Mail', tipo: 'pesada', caBase: 16, somaDes: false, maxDes: 0, forcaMin: 13, furtividadeDesv: true, peso: 27.5, preco: '75 po' },
      { id: 'cota-de-talas', nome: 'Cota de Talas', nomeOriginal: 'Splint', tipo: 'pesada', caBase: 17, somaDes: false, maxDes: 0, forcaMin: 15, furtividadeDesv: true, peso: 30, preco: '200 po' },
      { id: 'placas', nome: 'Placas', nomeOriginal: 'Plate', tipo: 'pesada', caBase: 18, somaDes: false, maxDes: 0, forcaMin: 15, furtividadeDesv: true, peso: 32.5, preco: '1.500 po' },
      { id: 'escudo', nome: 'Escudo', nomeOriginal: 'Shield', tipo: 'escudo', caBase: 2, somaDes: false, maxDes: null, forcaMin: 0, furtividadeDesv: false, peso: 3, preco: '10 po', notas: '+2 na CA' }
    ],
    // ============ ARMAS (tabela SRD: todas as simples + marciais) ============
    armas: [
      // --- Simples, corpo a corpo ---
      { id: 'clava', nome: 'Clava', nomeOriginal: 'Club', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d4', tipoDano: 'concussao', propriedades: ['leve'], peso: 1, preco: '1 pp' },
      { id: 'adaga', nome: 'Adaga', nomeOriginal: 'Dagger', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d4', tipoDano: 'perfurante', propriedades: ['acuidade', 'leve', 'arremesso (distância 6/18 m)'], peso: 0.5, preco: '2 po' },
      { id: 'clava-grande', nome: 'Clava Grande', nomeOriginal: 'Greatclub', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'concussao', propriedades: ['duas mãos'], peso: 5, preco: '2 pp' },
      { id: 'machadinha', nome: 'Machadinha', nomeOriginal: 'Handaxe', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'cortante', propriedades: ['leve', 'arremesso (distância 6/18 m)'], peso: 1, preco: '5 po' },
      { id: 'azagaia', nome: 'Azagaia', nomeOriginal: 'Javelin', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'perfurante', propriedades: ['arremesso (distância 9/36 m)'], peso: 1, preco: '5 pp' },
      { id: 'martelo-leve', nome: 'Martelo Leve', nomeOriginal: 'Light Hammer', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d4', tipoDano: 'concussao', propriedades: ['leve', 'arremesso (distância 6/18 m)'], peso: 1, preco: '2 po' },
      { id: 'maca', nome: 'Maça', nomeOriginal: 'Mace', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'concussao', propriedades: [], peso: 2, preco: '5 po' },
      { id: 'bordao', nome: 'Bordão', nomeOriginal: 'Quarterstaff', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'concussao', propriedades: ['versátil (1d8)'], peso: 2, preco: '2 pp' },
      { id: 'foice', nome: 'Foice', nomeOriginal: 'Sickle', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d4', tipoDano: 'cortante', propriedades: ['leve'], peso: 1, preco: '1 po' },
      { id: 'lanca', nome: 'Lança', nomeOriginal: 'Spear', categoria: 'simples', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'perfurante', propriedades: ['arremesso (distância 6/18 m)', 'versátil (1d8)'], peso: 1.5, preco: '1 po' },
      // --- Simples, à distância ---
      { id: 'besta-leve', nome: 'Besta Leve', nomeOriginal: 'Light Crossbow', categoria: 'simples', tipo: 'distancia', dano: '1d8', tipoDano: 'perfurante', propriedades: ['munição (distância 24/96 m)', 'recarga', 'duas mãos'], peso: 2.5, preco: '25 po' },
      { id: 'dardo', nome: 'Dardo', nomeOriginal: 'Dart', categoria: 'simples', tipo: 'distancia', dano: '1d4', tipoDano: 'perfurante', propriedades: ['acuidade', 'arremesso (distância 6/18 m)'], peso: 0.125, preco: '5 pc' },
      { id: 'arco-curto', nome: 'Arco Curto', nomeOriginal: 'Shortbow', categoria: 'simples', tipo: 'distancia', dano: '1d6', tipoDano: 'perfurante', propriedades: ['munição (distância 24/96 m)', 'duas mãos'], peso: 1, preco: '25 po' },
      { id: 'funda', nome: 'Funda', nomeOriginal: 'Sling', categoria: 'simples', tipo: 'distancia', dano: '1d4', tipoDano: 'concussao', propriedades: ['munição (distância 9/36 m)'], peso: 0, preco: '1 pp' },
      // --- Marciais, corpo a corpo ---
      { id: 'machado-de-batalha', nome: 'Machado de Batalha', nomeOriginal: 'Battleaxe', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'cortante', propriedades: ['versátil (1d10)'], peso: 2, preco: '10 po' },
      { id: 'mangual', nome: 'Mangual', nomeOriginal: 'Flail', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'concussao', propriedades: [], peso: 1, preco: '10 po' },
      { id: 'glaive', nome: 'Glaive', nomeOriginal: 'Glaive', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d10', tipoDano: 'cortante', propriedades: ['pesada', 'alcance', 'duas mãos'], peso: 3, preco: '20 po' },
      { id: 'machado-grande', nome: 'Machado Grande', nomeOriginal: 'Greataxe', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d12', tipoDano: 'cortante', propriedades: ['pesada', 'duas mãos'], peso: 3.5, preco: '30 po' },
      { id: 'espada-grande', nome: 'Espada Grande', nomeOriginal: 'Greatsword', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '2d6', tipoDano: 'cortante', propriedades: ['pesada', 'duas mãos'], peso: 3, preco: '50 po' },
      { id: 'alabarda', nome: 'Alabarda', nomeOriginal: 'Halberd', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d10', tipoDano: 'cortante', propriedades: ['pesada', 'alcance', 'duas mãos'], peso: 3, preco: '20 po' },
      { id: 'lanca-de-cavalaria', nome: 'Lança de Cavalaria', nomeOriginal: 'Lance', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d12', tipoDano: 'perfurante', propriedades: ['alcance', 'especial'], peso: 3, preco: '10 po', notas: 'Desvantagem ao atacar alvo a até 1,5 m; requer duas mãos quando não montado.' },
      { id: 'espada-longa', nome: 'Espada Longa', nomeOriginal: 'Longsword', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'cortante', propriedades: ['versátil (1d10)'], peso: 1.5, preco: '15 po' },
      { id: 'malho', nome: 'Malho', nomeOriginal: 'Maul', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '2d6', tipoDano: 'concussao', propriedades: ['pesada', 'duas mãos'], peso: 5, preco: '10 po' },
      { id: 'maca-estrela', nome: 'Maça Estrela', nomeOriginal: 'Morningstar', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'perfurante', propriedades: [], peso: 2, preco: '15 po' },
      { id: 'pique', nome: 'Pique', nomeOriginal: 'Pike', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d10', tipoDano: 'perfurante', propriedades: ['pesada', 'alcance', 'duas mãos'], peso: 9, preco: '5 po' },
      { id: 'rapieira', nome: 'Rapieira', nomeOriginal: 'Rapier', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'perfurante', propriedades: ['acuidade'], peso: 1, preco: '25 po' },
      { id: 'cimitarra', nome: 'Cimitarra', nomeOriginal: 'Scimitar', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'cortante', propriedades: ['acuidade', 'leve'], peso: 1.5, preco: '25 po' },
      { id: 'espada-curta', nome: 'Espada Curta', nomeOriginal: 'Shortsword', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'perfurante', propriedades: ['acuidade', 'leve'], peso: 1, preco: '10 po' },
      { id: 'tridente', nome: 'Tridente', nomeOriginal: 'Trident', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d6', tipoDano: 'perfurante', propriedades: ['arremesso (distância 6/18 m)', 'versátil (1d8)'], peso: 2, preco: '5 po' },
      { id: 'picareta-de-guerra', nome: 'Picareta de Guerra', nomeOriginal: 'War Pick', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'perfurante', propriedades: [], peso: 1, preco: '5 po' },
      { id: 'martelo-de-guerra', nome: 'Martelo de Guerra', nomeOriginal: 'Warhammer', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d8', tipoDano: 'concussao', propriedades: ['versátil (1d10)'], peso: 1, preco: '15 po' },
      { id: 'chicote', nome: 'Chicote', nomeOriginal: 'Whip', categoria: 'marcial', tipo: 'corpo-a-corpo', dano: '1d4', tipoDano: 'cortante', propriedades: ['acuidade', 'alcance'], peso: 1.5, preco: '2 po' },
      // --- Marciais, à distância ---
      { id: 'besta-de-mao', nome: 'Besta de Mão', nomeOriginal: 'Hand Crossbow', categoria: 'marcial', tipo: 'distancia', dano: '1d6', tipoDano: 'perfurante', propriedades: ['munição (distância 9/36 m)', 'leve', 'recarga'], peso: 1.5, preco: '75 po' },
      { id: 'besta-pesada', nome: 'Besta Pesada', nomeOriginal: 'Heavy Crossbow', categoria: 'marcial', tipo: 'distancia', dano: '1d10', tipoDano: 'perfurante', propriedades: ['munição (distância 30/120 m)', 'pesada', 'recarga', 'duas mãos'], peso: 9, preco: '50 po' },
      { id: 'arco-longo', nome: 'Arco Longo', nomeOriginal: 'Longbow', categoria: 'marcial', tipo: 'distancia', dano: '1d8', tipoDano: 'perfurante', propriedades: ['munição (distância 45/180 m)', 'pesada', 'duas mãos'], peso: 1, preco: '50 po' }
    ],
    // ============ PACOTES DE EQUIPAMENTO (SRD) ============
    pacotes: [
      {
        id: 'aventureiro', nome: 'Pacote de Aventureiro', nomeOriginal: "Explorer's Pack", preco: '10 po',
        conteudo: ['mochila', 'saco de dormir', 'kit de cozinha', 'caixa de fogo', '10 tochas', 'rações (10 dias)', 'cantil', 'corda de cânhamo 15 m']
      },
      {
        id: 'explorador-de-masmorras', nome: 'Pacote de Explorador de Masmorras', nomeOriginal: "Dungeoneer's Pack", preco: '12 po',
        conteudo: ['mochila', 'pé de cabra', 'martelo', '10 pítons', '10 tochas', 'caixa de fogo', 'rações (10 dias)', 'cantil', 'corda de cânhamo 15 m']
      },
      {
        id: 'sacerdote', nome: 'Pacote de Sacerdote', nomeOriginal: "Priest's Pack", preco: '19 po',
        conteudo: ['mochila', 'cobertor', '10 velas', 'caixa de fogo', 'caixa de esmolas', '2 blocos de incenso', 'incensário', 'vestes religiosas', 'rações (2 dias)', 'cantil']
      },
      {
        id: 'estudioso', nome: 'Pacote de Estudioso', nomeOriginal: "Scholar's Pack", preco: '40 po',
        conteudo: ['mochila', 'livro de conhecimento', 'frasco de tinta', 'caneta-tinteiro', '10 folhas de pergaminho', 'saquinho de areia', 'faca pequena']
      },
      {
        id: 'assaltante', nome: 'Pacote de Assaltante', nomeOriginal: "Burglar's Pack", preco: '16 po',
        conteudo: ['mochila', 'saco com 1.000 bolinhas de metal', '3 m de barbante', 'sino', '5 velas', 'pé de cabra', 'martelo', '10 pítons', 'lanterna coberta', '2 frascos de óleo', 'rações (5 dias)', 'caixa de fogo', 'cantil', 'corda de cânhamo 15 m']
      },
      {
        id: 'diplomata', nome: 'Pacote de Diplomata', nomeOriginal: "Diplomat's Pack", preco: '39 po',
        conteudo: ['baú', '2 estojos para mapas e pergaminhos', 'traje fino', 'frasco de tinta', 'caneta-tinteiro', 'lampião', '2 frascos de óleo', '5 folhas de papel', 'frasco de perfume', 'cera de lacre', 'sabão']
      },
      {
        id: 'artista', nome: 'Pacote de Artista', nomeOriginal: "Entertainer's Pack", preco: '40 po',
        conteudo: ['mochila', 'saco de dormir', '2 fantasias', '5 velas', 'rações (5 dias)', 'cantil', 'kit de disfarce']
      }
    ],
    // ============ ITENS GERAIS (SRD, seleção de itens comuns) ============
    itensGerais: [
      { id: 'tocha', nome: 'Tocha', nomeOriginal: 'Torch', preco: '1 pc', peso: 0.5, notas: 'Queima por 1 hora: luz plena em 6 m e penumbra por mais 6 m. Como arma improvisada acesa, causa 1 de dano de fogo.' },
      { id: 'corda-de-canhamo', nome: 'Corda de Cânhamo (15 m)', nomeOriginal: 'Hempen Rope (50 feet)', preco: '1 po', peso: 5, notas: 'Tem 2 pontos de vida e pode ser partida com teste de Força CD 17.' },
      { id: 'corda-de-seda', nome: 'Corda de Seda (15 m)', nomeOriginal: 'Silk Rope (50 feet)', preco: '10 po', peso: 2.5, notas: 'Tem 2 pontos de vida e pode ser partida com teste de Força CD 17.' },
      { id: 'pocao-de-cura', nome: 'Poção de Cura', nomeOriginal: 'Potion of Healing', preco: '50 po', peso: 0.25, notas: 'Recupera 2d4+2 pontos de vida ao ser bebida (uma ação).' },
      { id: 'simbolo-sagrado-amuleto', nome: 'Símbolo Sagrado (amuleto)', nomeOriginal: 'Holy Symbol (amulet)', preco: '5 po', peso: 0.5, notas: 'Foco de conjuração para magias divinas. Versões: amuleto (5 po), emblema (5 po) ou relicário (5 po).' },
      { id: 'foco-arcano-cristal', nome: 'Foco Arcano (cristal)', nomeOriginal: 'Arcane Focus (crystal)', preco: '10 po', peso: 0.5, notas: 'Foco de conjuração para magias arcanas. Outras formas: orbe (20 po), bastão (10 po), cajado (5 po), varinha (10 po).' },
      { id: 'ferramentas-de-ladrao', nome: 'Ferramentas de Ladrão', nomeOriginal: "Thieves' Tools", preco: '25 po', peso: 0.5, notas: 'Inclui lima, gazuas, espelhinho, tesoura e alicate. Proficiência permite abrir fechaduras e desarmar armadilhas.' },
      { id: 'mochila', nome: 'Mochila', nomeOriginal: 'Backpack', preco: '2 po', peso: 2.5, notas: 'Comporta cerca de 15 kg de equipamento (0,03 m³).' },
      { id: 'saco-de-dormir', nome: 'Saco de Dormir', nomeOriginal: 'Bedroll', preco: '1 po', peso: 3.5 },
      { id: 'racoes-1-dia', nome: 'Rações de Viagem (1 dia)', nomeOriginal: 'Rations (1 day)', preco: '5 pp', peso: 1, notas: 'Comida seca: carne curada, frutas secas, biscoitos e nozes.' },
      { id: 'cantil', nome: 'Cantil', nomeOriginal: 'Waterskin', preco: '2 pp', peso: 2.5, notas: 'Peso com água (cerca de 2 litros); vazio pesa bem menos.' },
      { id: 'lanterna-coberta', nome: 'Lanterna Coberta', nomeOriginal: 'Hooded Lantern', preco: '5 po', peso: 1, notas: 'Queima 1 frasco de óleo por 6 horas: luz plena em 9 m e penumbra por mais 9 m. Pode ser coberta para reduzir a penumbra a 1,5 m.' },
      { id: 'oleo-frasco', nome: 'Óleo (frasco)', nomeOriginal: 'Oil (flask)', preco: '1 pp', peso: 0.5, notas: 'Arremessado (arma improvisada), cobre o alvo: +5 de dano de fogo se ele sofrer dano de fogo antes de o óleo secar. Derramado no chão, queima por 2 rodadas causando 5 de dano de fogo.' },
      { id: 'caixa-de-fogo', nome: 'Caixa de Fogo', nomeOriginal: 'Tinderbox', preco: '5 pp', peso: 0.5, notas: 'Pederneira, aço e isca para acender fogo. Acender uma tocha leva uma ação; outros fogos, 1 minuto.' },
      { id: 'pe-de-cabra', nome: 'Pé de Cabra', nomeOriginal: 'Crowbar', preco: '2 po', peso: 2.5, notas: 'Usá-lo como alavanca dá vantagem em testes de Força apropriados.' },
      { id: 'martelo', nome: 'Martelo', nomeOriginal: 'Hammer', preco: '1 po', peso: 1.5 },
      { id: 'piton', nome: 'Píton', nomeOriginal: 'Piton', preco: '5 pc', peso: 0.125, notas: 'Cravo de metal para ancorar cordas em escaladas.' },
      { id: 'kit-de-curandeiro', nome: 'Kit de Curandeiro', nomeOriginal: "Healer's Kit", preco: '5 po', peso: 1.5, notas: '10 usos. Com uma ação, estabiliza uma criatura com 0 pontos de vida sem exigir teste de Sabedoria (Medicina).' },
      { id: 'agua-benta', nome: 'Água Benta (frasco)', nomeOriginal: 'Holy Water (flask)', preco: '25 po', peso: 0.5, notas: 'Arremessada (arma improvisada) em um corruptor ou morto-vivo, causa 2d6 de dano radiante.' },
      { id: 'grilhoes', nome: 'Grilhões', nomeOriginal: 'Manacles', preco: '2 po', peso: 3, notas: 'Prendem criaturas Pequenas ou Médias. Escapar: teste de Destreza CD 20; quebrar: teste de Força CD 20. Têm 15 pontos de vida.' },
      { id: 'espelho-de-aco', nome: 'Espelho de Aço', nomeOriginal: 'Steel Mirror', preco: '5 po', peso: 0.25 },
      { id: 'vela', nome: 'Vela', nomeOriginal: 'Candle', preco: '1 pc', peso: 0, notas: 'Queima por 1 hora: luz plena em 1,5 m e penumbra por mais 1,5 m.' },
      { id: 'flechas-20', nome: 'Flechas (20)', nomeOriginal: 'Arrows (20)', preco: '1 po', peso: 0.5, notas: 'Munição para arcos.' },
      { id: 'virotes-20', nome: 'Virotes (20)', nomeOriginal: 'Crossbow Bolts (20)', preco: '1 po', peso: 0.75, notas: 'Munição para bestas.' },
      { id: 'aljava', nome: 'Aljava', nomeOriginal: 'Quiver', preco: '1 po', peso: 0.5, notas: 'Comporta 20 flechas.' },
      { id: 'bolsa-de-componentes', nome: 'Bolsa de Componentes', nomeOriginal: 'Component Pouch', preco: '25 po', peso: 1, notas: 'Bolsa à prova de água com os componentes materiais de magias que não listam custo específico.' },
      { id: 'foco-druidico', nome: 'Foco Druídico (varinha de teixo)', nomeOriginal: 'Druidic Focus (yew wand)', preco: '10 po', peso: 0.5, notas: 'Foco de conjuração para magias druídicas. Outras formas: galho de visco (1 po), totem (1 po), cajado de madeira (5 po).' },
      { id: 'grimorio', nome: 'Grimório', nomeOriginal: 'Spellbook', preco: '50 po', peso: 1.5, notas: 'Livro de capa de couro com 100 páginas de pergaminho, onde o mago registra suas magias.' },
      { id: 'alaude', nome: 'Alaúde', nomeOriginal: 'Lute', preco: '35 po', peso: 1, notas: 'Instrumento musical de cordas; pode servir de foco de conjuração para bardos.' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
