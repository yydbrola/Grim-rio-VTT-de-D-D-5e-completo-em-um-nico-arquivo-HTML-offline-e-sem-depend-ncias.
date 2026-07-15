/*
 * srd.monsters.js — Bestiário SRD 5.1 (CC-BY-4.0, Wizards of the Coast).
 * Stats mecânicos conforme o SRD 5.1. Todo o texto de lore é original (PT-BR).
 * Unidades convertidas: 5 ft = 1,5 m; 30 ft = 9 m.
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  g.DND_DATA.monstros = [

    // ============================ CR 0–1 ============================
    {
      id: 'kobold', nome: 'Kobold', nomeOriginal: 'Kobold',
      tipo: 'humanoide', tamanho: 'Pequeno', alinhamento: 'leal e mau',
      ca: 12, caTexto: '', pv: 5, pvFormula: '2d6-2', deslocamento: '9 m',
      atributos: { for: 7, des: 15, con: 9, int: 8, sab: 7, car: 8 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 8',
      idiomas: 'Comum, Dracônico',
      cr: '1/8', xp: 25,
      habilidades: [
        { nome: 'Sensibilidade à Luz do Sol', nomeOriginal: 'Sunlight Sensitivity', resumo: 'Sob luz do sol, tem desvantagem em jogadas de ataque e em testes de Sabedoria (Percepção) que dependam da visão.' },
        { nome: 'Táticas de Matilha', nomeOriginal: 'Pack Tactics', resumo: 'Tem vantagem na jogada de ataque contra uma criatura se ao menos um aliado do kobold estiver a 1,5 m da criatura e não estiver incapacitado.' }
      ],
      acoes: [
        { nome: 'Adaga', nomeOriginal: 'Dagger', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '4 (1d4+2) perfurante', dano: '1d4+2', tipoDano: 'perfurante' },
        { nome: 'Funda', nomeOriginal: 'Sling', tipo: 'ataque', bonus: 4, alcance: 'distância, 9/36 m', acerto: '4 (1d4+2) concussão', dano: '1d4+2', tipoDano: 'concussão' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Répteis pequenos e nervosos que veneram dragões como deuses vivos. Individualmente covardes, tornam-se perigosos em bandos organizados e túneis cheios de armadilhas.',
        ecologia: 'Escavam warrens em cavernas e minas abandonadas, de preferência perto do covil de um dragão a quem possam servir.',
        comportamento: 'Evitam luta justa a qualquer custo; preferem emboscadas, fossos ocultos e retiradas ensaiadas.',
        taticas: 'Atacam sempre em pares para ativar Táticas de Matilha, atirando com fundas de posições elevadas e recuando por passagens estreitas demais para os invasores.',
        ganchos: ['Uma mina reaberta está infestada de kobolds que juram servir a um "deus de escamas" adormecido lá embaixo.', 'Kobolds vêm roubando gado e ferramentas para construir algo grande no fundo de um desfiladeiro.'],
        fraseMestre: 'Olhinhos vermelhos piscam na escuridão dos túneis — e então vem o som de dezenas de garras pequenas correndo.'
      },
      tags: ['humanoide', 'bando', 'armadilhas', 'fraco'], ambiente: ['caverna', 'subterraneo', 'montanha'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'bandido', nome: 'Bandido', nomeOriginal: 'Bandit',
      tipo: 'humanoide', tamanho: 'Médio', alinhamento: 'qualquer alinhamento não leal',
      ca: 12, caTexto: 'armadura de couro', pv: 11, pvFormula: '2d8+2', deslocamento: '9 m',
      atributos: { for: 11, des: 12, con: 12, int: 10, sab: 10, car: 10 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'Percepção passiva 10',
      idiomas: 'qualquer um idioma (geralmente Comum)',
      cr: '1/8', xp: 25,
      habilidades: [],
      acoes: [
        { nome: 'Cimitarra', nomeOriginal: 'Scimitar', tipo: 'ataque', bonus: 3, alcance: 'corpo a corpo, 1,5 m', acerto: '4 (1d6+1) cortante', dano: '1d6+1', tipoDano: 'cortante' },
        { nome: 'Besta Leve', nomeOriginal: 'Light Crossbow', tipo: 'ataque', bonus: 3, alcance: 'distância, 24/96 m', acerto: '5 (1d8+1) perfurante', dano: '1d8+1', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Salteadores de estrada movidos por desespero, ganância ou simples falta de opção. A maioria prefere uma bolsa entregue sem luta a um cadáver para esconder.',
        ecologia: 'Acampam perto de rotas de comércio, pontes e desfiladeiros, sempre com uma rota de fuga planejada.',
        comportamento: 'Blefam primeiro, lutam depois. Fogem assim que a maré vira ou o líder cai.',
        taticas: 'Cercam as vítimas em número superior, exigem pedágio e usam bestas de cobertura na mata enquanto os demais fecham a estrada.',
        ganchos: ['Um bando cobra "pedágio do barão" numa ponte — mas o barão nunca ouviu falar deles.', 'Um bandido capturado oferece o esconderijo do bando em troca de proteção contra o próprio chefe.'],
        fraseMestre: 'Uma corda estica atravessada na estrada, e vozes saem do mato: "A bolsa ou a vida, viajante."'
      },
      tags: ['humanoide', 'bando', 'estrada', 'fraco'], ambiente: ['floresta', 'urbano', 'montanha', 'deserto'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'esqueleto', nome: 'Esqueleto', nomeOriginal: 'Skeleton',
      tipo: 'morto-vivo', tamanho: 'Médio', alinhamento: 'leal e mau',
      ca: 13, caTexto: 'restos de armadura', pv: 13, pvFormula: '2d8+4', deslocamento: '9 m',
      atributos: { for: 10, des: 14, con: 15, int: 6, sab: 8, car: 5 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: ['concussão'], resistencias: [], imunidadesDano: ['veneno'],
      imunidadesCondicao: ['envenenado', 'exaustão'],
      sentidos: 'visão no escuro 18 m, Percepção passiva 9',
      idiomas: 'entende os idiomas que conhecia em vida, mas não fala',
      cr: '1/4', xp: 50,
      habilidades: [],
      acoes: [
        { nome: 'Espada Curta', nomeOriginal: 'Shortsword', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '5 (1d6+2) perfurante', dano: '1d6+2', tipoDano: 'perfurante' },
        { nome: 'Arco Curto', nomeOriginal: 'Shortbow', tipo: 'ataque', bonus: 4, alcance: 'distância, 24/96 m', acerto: '5 (1d6+2) perfurante', dano: '1d6+2', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Ossos reanimados por magia profana, movidos por uma ordem simples gravada no lugar onde havia uma alma. Não sentem dor, medo ou cansaço.',
        ecologia: 'Não surgem naturalmente: alguém — necromante, maldição ou relíquia — os ergueu e os deixou de guarda.',
        comportamento: 'Cumprem a última ordem recebida com literalidade absurda, mesmo séculos depois.',
        taticas: 'Avançam em formação sem se importar com baixas; usam arcos enquanto há distância e trocam para espadas sem hesitar. Golpes de concussão os despedaçam rápido.',
        ganchos: ['Esqueletos patrulham uma cripta protegendo uma ordem que ninguém vivo lembra qual é.', 'Ossadas do cemitério da vila desapareceram — três noites antes de as fazendas serem atacadas.'],
        fraseMestre: 'Um estalar seco de ossos ecoa no corredor, e órbitas vazias se voltam para vocês com pontos de luz fria.'
      },
      tags: ['morto-vivo', 'cripta', 'fraco'], ambiente: ['masmorra', 'ruinas', 'castelo'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'zumbi', nome: 'Zumbi', nomeOriginal: 'Zombie',
      tipo: 'morto-vivo', tamanho: 'Médio', alinhamento: 'neutro e mau',
      ca: 8, caTexto: '', pv: 22, pvFormula: '3d8+9', deslocamento: '6 m',
      atributos: { for: 13, des: 6, con: 16, int: 3, sab: 6, car: 5 },
      salvaguardas: { sab: 0 }, pericias: {},
      vulnerabilidades: [], resistencias: [], imunidadesDano: ['veneno'],
      imunidadesCondicao: ['envenenado'],
      sentidos: 'visão no escuro 18 m, Percepção passiva 8',
      idiomas: 'entende os idiomas que conhecia em vida, mas não fala',
      cr: '1/4', xp: 50,
      habilidades: [
        { nome: 'Fortitude de Morto-Vivo', nomeOriginal: 'Undead Fortitude', resumo: 'Se o dano reduzir o zumbi a 0 PV, ele faz um teste de resistência de Constituição com CD 5 + o dano sofrido, a menos que o dano seja radiante ou de um acerto crítico. Se passar, fica com 1 PV.' }
      ],
      acoes: [
        { nome: 'Pancada', nomeOriginal: 'Slam', tipo: 'ataque', bonus: 3, alcance: 'corpo a corpo, 1,5 m', acerto: '4 (1d6+1) concussão', dano: '1d6+1', tipoDano: 'concussão' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Cadáveres arrastados de volta a uma paródia de vida. Lentos, silenciosos e assustadoramente difíceis de manter no chão.',
        ecologia: 'Brotam de campos de batalha profanados, pragas necromânticas e rituais malfeitos.',
        comportamento: 'Caminham na direção do vivo mais próximo e não param até serem destruídos ou comandados.',
        taticas: 'Não têm tática: têm quantidade. Cercam pela massa, absorvem golpes e continuam levantando graças à Fortitude de Morto-Vivo — faça os jogadores sentirem que eles não caem.',
        ganchos: ['Os enterrados da semana passada voltaram para casa e ficam parados diante das portas, esperando.', 'Uma carroça de "carga de sal" tombou na estrada, e os sacos estão se mexendo.'],
        fraseMestre: 'O cheiro chega antes deles: terra molhada e carne velha, e um arrastar de pés que não tem pressa nenhuma.'
      },
      tags: ['morto-vivo', 'horda', 'fraco'], ambiente: ['masmorra', 'ruinas', 'pantano', 'urbano'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'goblin', nome: 'Goblin', nomeOriginal: 'Goblin',
      tipo: 'humanoide', tamanho: 'Pequeno', alinhamento: 'neutro e mau',
      ca: 15, caTexto: 'armadura de couro, escudo', pv: 7, pvFormula: '2d6', deslocamento: '9 m',
      atributos: { for: 8, des: 14, con: 10, int: 10, sab: 8, car: 8 },
      salvaguardas: {}, pericias: { furtividade: 6 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 9',
      idiomas: 'Comum, Goblin',
      cr: '1/4', xp: 50,
      habilidades: [
        { nome: 'Fuga Ágil', nomeOriginal: 'Nimble Escape', resumo: 'Pode usar as ações de Desengajar ou Esconder-se como ação bônus em cada um de seus turnos.' }
      ],
      acoes: [
        { nome: 'Cimitarra', nomeOriginal: 'Scimitar', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '5 (1d6+2) cortante', dano: '1d6+2', tipoDano: 'cortante' },
        { nome: 'Arco Curto', nomeOriginal: 'Shortbow', tipo: 'ataque', bonus: 4, alcance: 'distância, 24/96 m', acerto: '5 (1d6+2) perfurante', dano: '1d6+2', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Pequenos saqueadores maliciosos que compensam a fraqueza com crueldade criativa e uma velocidade irritante. Riem alto quando o plano funciona e gritam mais alto ainda quando não funciona.',
        ecologia: 'Aninhados em cavernas, ruínas e florestas fechadas, quase sempre subordinados a algo maior: um chefe hobgoblin, um bugbear ou um monstro que alimentam.',
        comportamento: 'Ladrões oportunistas; roubam o que brilha, quebram o que não conseguem carregar.',
        taticas: 'Atiram de cobertura e usam Fuga Ágil para se esconder a cada turno, transformando a luta num jogo de acerte-a-toupeira. Corpo a corpo só quando estão em cima do número.',
        ganchos: ['Caravanas perdem sempre a mesma carga: sinos, espelhos e panelas de cobre. Alguém está colecionando.', 'Um goblin desertor implora proteção: o novo chefe da tribo "não é um goblin de verdade".'],
        fraseMestre: 'Risadinhas agudas se espalham pelo mato — três, seis, dez — e uma flecha se crava no poste ao lado da sua cabeça.'
      },
      tags: ['humanoide', 'bando', 'emboscada', 'fraco'], ambiente: ['floresta', 'caverna', 'masmorra', 'ruinas'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'lobo', nome: 'Lobo', nomeOriginal: 'Wolf',
      tipo: 'besta', tamanho: 'Médio', alinhamento: 'sem alinhamento',
      ca: 13, caTexto: 'armadura natural', pv: 11, pvFormula: '2d8+2', deslocamento: '12 m',
      atributos: { for: 12, des: 15, con: 12, int: 3, sab: 12, car: 6 },
      salvaguardas: {}, pericias: { percepcao: 3, furtividade: 4 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'Percepção passiva 13',
      idiomas: '—',
      cr: '1/4', xp: 50,
      habilidades: [
        { nome: 'Audição e Olfato Aguçados', nomeOriginal: 'Keen Hearing and Smell', resumo: 'Tem vantagem em testes de Sabedoria (Percepção) que dependam da audição ou do olfato.' },
        { nome: 'Táticas de Matilha', nomeOriginal: 'Pack Tactics', resumo: 'Tem vantagem na jogada de ataque contra uma criatura se ao menos um aliado do lobo estiver a 1,5 m da criatura e não estiver incapacitado.' }
      ],
      acoes: [
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '7 (2d4+2) perfurante; se o alvo for uma criatura, deve passar em um teste de resistência de Força CD 11 ou fica caído', dano: '2d4+2', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Predadores pacientes que caçam em família. Um lobo sozinho observa; a matilha decide.',
        ecologia: 'Percorrem florestas, colinas e tundras seguindo as manadas, marcando território a uivos.',
        comportamento: 'Evitam humanoides saudáveis, mas invernos duros e feridas mudam as regras.',
        taticas: 'Flanqueiam em silêncio para ativar Táticas de Matilha e derrubam um alvo isolado com a mordida; caído, ele vira o foco de toda a matilha.',
        ganchos: ['Os uivos na floresta respondem uns aos outros em padrão — quase como sentinelas trocando sinais.', 'Uma matilha faminta segue a caravana há dois dias, sempre fora do alcance de arco.'],
        fraseMestre: 'Entre as árvores, pares de olhos amarelos acendem um a um, e o uivo mais próximo é respondido por outro, atrás de vocês.'
      },
      tags: ['besta', 'matilha', 'fraco'], ambiente: ['floresta', 'montanha', 'neve'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'orc', nome: 'Orc', nomeOriginal: 'Orc',
      tipo: 'humanoide', tamanho: 'Médio', alinhamento: 'caótico e mau',
      ca: 13, caTexto: 'armadura de peles', pv: 15, pvFormula: '2d8+6', deslocamento: '9 m',
      atributos: { for: 16, des: 12, con: 16, int: 7, sab: 11, car: 10 },
      salvaguardas: {}, pericias: { intimidacao: 2 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 10',
      idiomas: 'Comum, Orc',
      cr: '1/2', xp: 100,
      habilidades: [
        { nome: 'Agressivo', nomeOriginal: 'Aggressive', resumo: 'Como ação bônus, pode se mover até seu deslocamento em direção a uma criatura hostil que possa ver.' }
      ],
      acoes: [
        { nome: 'Machado Grande', nomeOriginal: 'Greataxe', tipo: 'ataque', bonus: 5, alcance: 'corpo a corpo, 1,5 m', acerto: '9 (1d12+3) cortante', dano: '1d12+3', tipoDano: 'cortante' },
        { nome: 'Azagaia', nomeOriginal: 'Javelin', tipo: 'ataque', bonus: 5, alcance: 'corpo a corpo 1,5 m ou distância 9/36 m', acerto: '6 (1d6+3) perfurante', dano: '1d6+3', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Guerreiros brutais criados numa cultura onde força é a única moeda. Um bando de guerra orc se move rápido, bate forte e mede glória em cicatrizes.',
        ecologia: 'Tribos nômades ocupam colinas e cavernas, expandindo território a cada estação de saque.',
        comportamento: 'Respeitam quem os enfrenta de frente e desprezam quem negocia com medo na voz.',
        taticas: 'Fecham distância imediatamente com Agressivo e concentram os machados no inimigo mais forte visível — recuar é vergonha, então lutam até ordem expressa do chefe.',
        ganchos: ['Fogueiras de sinalização orcs acendem nas colinas: um novo chefe de guerra unificou três tribos.', 'Uma tribo orc oferece trégua estranha: querem ajuda contra algo que vive embaixo do território deles.'],
        fraseMestre: 'Tambores batem no ritmo de passos pesados, e um grito de guerra rouco rasga o vale.'
      },
      tags: ['humanoide', 'guerreiro', 'bando'], ambiente: ['montanha', 'floresta', 'caverna'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'hobgoblin', nome: 'Hobgoblin', nomeOriginal: 'Hobgoblin',
      tipo: 'humanoide', tamanho: 'Médio', alinhamento: 'leal e mau',
      ca: 18, caTexto: 'cota de malha, escudo', pv: 11, pvFormula: '2d8+2', deslocamento: '9 m',
      atributos: { for: 13, des: 12, con: 12, int: 10, sab: 10, car: 9 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 10',
      idiomas: 'Comum, Goblin',
      cr: '1/2', xp: 100,
      habilidades: [
        { nome: 'Vantagem Marcial', nomeOriginal: 'Martial Advantage', resumo: 'Uma vez por turno, causa 7 (2d6) de dano extra a uma criatura que atingir com um ataque de arma se essa criatura estiver a 1,5 m de um aliado do hobgoblin que não esteja incapacitado.' }
      ],
      acoes: [
        { nome: 'Espada Longa', nomeOriginal: 'Longsword', tipo: 'ataque', bonus: 3, alcance: 'corpo a corpo, 1,5 m', acerto: '5 (1d8+1) cortante, ou 6 (1d10+1) cortante se usada com duas mãos', dano: '1d8+1', tipoDano: 'cortante' },
        { nome: 'Arco Longo', nomeOriginal: 'Longbow', tipo: 'ataque', bonus: 3, alcance: 'distância, 45/180 m', acerto: '5 (1d8+1) perfurante', dano: '1d8+1', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Soldados goblinóides de disciplina férrea, criados em legiões onde deserção significa morte. Onde goblins são caos, hobgoblins são doutrina.',
        ecologia: 'Erguem fortalezas em passagens estratégicas e recrutam (ou escravizam) goblins e bugbears como tropas auxiliares.',
        comportamento: 'Tratam guerra como ofício: mapas, sentinelas em turnos, linhas de suprimento.',
        taticas: 'Lutam em duplas ombro a ombro para garantir Vantagem Marcial, mantêm formação de escudos e usam arqueiros em linha atrás da infantaria. Recuam em ordem, nunca em pânico.',
        ganchos: ['Batedores hobgoblins estão medindo a estrada do rei com cordas e estacas — preparando algo grande.', 'Uma legião oferece contratos de mercenário à cidade; o preço é assustadoramente razoável.'],
        fraseMestre: 'Escudos batem no chão em uníssono, uma única voz late uma ordem, e a linha inimiga avança como uma engrenagem.'
      },
      tags: ['humanoide', 'soldado', 'formacao'], ambiente: ['castelo', 'masmorra', 'montanha'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'ghoul', nome: 'Carniçal', nomeOriginal: 'Ghoul',
      tipo: 'morto-vivo', tamanho: 'Médio', alinhamento: 'caótico e mau',
      ca: 12, caTexto: '', pv: 22, pvFormula: '5d8', deslocamento: '9 m',
      atributos: { for: 13, des: 15, con: 10, int: 7, sab: 10, car: 6 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [], resistencias: [], imunidadesDano: ['veneno'],
      imunidadesCondicao: ['enfeitiçado', 'exaustão', 'envenenado'],
      sentidos: 'visão no escuro 18 m, Percepção passiva 10',
      idiomas: 'Comum',
      cr: '1', xp: 200,
      habilidades: [],
      acoes: [
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 2, alcance: 'corpo a corpo, 1,5 m', acerto: '9 (2d6+2) perfurante', dano: '2d6+2', tipoDano: 'perfurante' },
        { nome: 'Garras', nomeOriginal: 'Claws', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '7 (2d4+2) cortante; se o alvo for uma criatura que não seja elfo nem morto-vivo, deve passar em um teste de resistência de Constituição CD 10 ou fica paralisado por 1 minuto (repete o teste no fim de cada um de seus turnos)', dano: '2d4+2', tipoDano: 'cortante', salvaguarda: 'CON CD 10' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Mortos-vivos famintos de carne, corcundas e velozes, com dedos que terminam em garras paralisantes. A fome os move; a crueldade parece diversão extra.',
        ecologia: 'Infestam cemitérios, ossários e campos de batalha antigos, cavando tocas entre as sepulturas.',
        comportamento: 'Caçam em pequenos grupos noturnos e arrastam presas ainda vivas para comer com calma.',
        taticas: 'Correm direto para paralisar alguém com as garras e então ignoram todo o resto para se alimentar — o que dá ao grupo um turno de ouro para reagir, ou uma corrida desesperada para salvar o aliado.',
        ganchos: ['O coveiro jura que as covas amanhecem abertas por dentro, não por fora.', 'Carniçais pouparam uma testemunha e disseram, rindo, que "o mestre ainda não a quer".'],
        fraseMestre: 'Algo se desdobra de trás da lápide num movimento de aranha, e uma língua comprida demais lambe dentes escuros.'
      },
      tags: ['morto-vivo', 'paralisia', 'cemiterio'], ambiente: ['masmorra', 'ruinas', 'subterraneo', 'urbano'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'lobo-atroz', nome: 'Lobo Atroz', nomeOriginal: 'Dire Wolf',
      tipo: 'besta', tamanho: 'Grande', alinhamento: 'sem alinhamento',
      ca: 14, caTexto: 'armadura natural', pv: 37, pvFormula: '5d10+10', deslocamento: '15 m',
      atributos: { for: 17, des: 15, con: 15, int: 3, sab: 12, car: 7 },
      salvaguardas: {}, pericias: { percepcao: 3, furtividade: 4 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'Percepção passiva 13',
      idiomas: '—',
      cr: '1', xp: 200,
      habilidades: [
        { nome: 'Audição e Olfato Aguçados', nomeOriginal: 'Keen Hearing and Smell', resumo: 'Tem vantagem em testes de Sabedoria (Percepção) que dependam da audição ou do olfato.' },
        { nome: 'Táticas de Matilha', nomeOriginal: 'Pack Tactics', resumo: 'Tem vantagem na jogada de ataque contra uma criatura se ao menos um aliado do lobo estiver a 1,5 m da criatura e não estiver incapacitado.' }
      ],
      acoes: [
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 5, alcance: 'corpo a corpo, 1,5 m', acerto: '10 (2d6+3) perfurante; se o alvo for uma criatura, deve passar em um teste de resistência de Força CD 13 ou fica caído', dano: '2d6+3', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um lobo do tamanho de um cavalo, relíquia de eras mais selvagens. Tribos de goblins e orcs os criam como montarias e cães de guerra.',
        ecologia: 'Preferem florestas antigas e encostas geladas, onde só a caça grande sustenta seu apetite.',
        comportamento: 'Mais ousados que lobos comuns: um lobo atroz não considera humanoides fora do cardápio.',
        taticas: 'A matilha derruba um alvo com a mordida e o mantém no chão enquanto os demais atacam com vantagem; alvos montados são a prioridade favorita.',
        ganchos: ['Pegadas de lobo com o dobro do tamanho normal circundam a vila — sempre à mesma distância das muralhas.', 'Batedores goblins foram vistos selando lobos atrozes filhotes roubados de uma ninhada.'],
        fraseMestre: 'A sombra entre as árvores é grande demais para ser um lobo — até que ela dá um passo à frente e você percebe que é exatamente isso.'
      },
      tags: ['besta', 'matilha', 'montaria'], ambiente: ['floresta', 'montanha', 'neve'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'bugbear', nome: 'Bugbear', nomeOriginal: 'Bugbear',
      tipo: 'humanoide', tamanho: 'Médio', alinhamento: 'caótico e mau',
      ca: 16, caTexto: 'armadura de peles, escudo', pv: 27, pvFormula: '5d8+5', deslocamento: '9 m',
      atributos: { for: 15, des: 14, con: 13, int: 8, sab: 11, car: 9 },
      salvaguardas: {}, pericias: { furtividade: 6, sobrevivencia: 2 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 10',
      idiomas: 'Comum, Goblin',
      cr: '1', xp: 200,
      habilidades: [
        { nome: 'Bruto', nomeOriginal: 'Brute', resumo: 'Uma arma corpo a corpo causa um dado extra do seu dano quando o bugbear a atinge com ela (incluído nos ataques).' },
        { nome: 'Ataque Surpresa', nomeOriginal: 'Surprise Attack', resumo: 'Se o bugbear surpreender uma criatura e atingi-la com um ataque durante a primeira rodada de combate, o alvo sofre 7 (2d6) de dano extra do ataque.' }
      ],
      acoes: [
        { nome: 'Maça Estrela', nomeOriginal: 'Morningstar', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '11 (2d8+2) perfurante', dano: '2d8+2', tipoDano: 'perfurante' },
        { nome: 'Azagaia', nomeOriginal: 'Javelin', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo 1,5 m ou distância 9/36 m', acerto: '9 (2d6+2) perfurante corpo a corpo, ou 5 (1d6+2) perfurante à distância', dano: '2d6+2', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Goblinóides enormes e peludos, absurdamente silenciosos para o tamanho que têm. Vivem de emboscada e preguiça em partes iguais.',
        ecologia: 'Ocupam tocas próximas de trilhas movimentadas, ou servem como tropa de choque bem paga em legiões hobgoblins.',
        comportamento: 'Trabalham o mínimo possível: um bom susto rende comida por uma semana.',
        taticas: 'Esperam imóveis no escuro pelo Ataque Surpresa e abrem o combate com o golpe mais forte no alvo mais frágil; se a luta empacar, recuam para emboscar de novo adiante.',
        ganchos: ['Sentinelas somem dos postos sem barulho algum, um por noite, sempre o mais afastado.', 'Goblins pagam tributo a um "irmão grande" que mora na curva do desfiladeiro.'],
        fraseMestre: 'O silêncio da trilha é perfeito demais — e então uma montanha de pelos e músculos se ergue de onde havia só sombra.'
      },
      tags: ['humanoide', 'emboscada', 'bruto'], ambiente: ['floresta', 'caverna', 'masmorra'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },

    // ============================ CR 2–4 ============================
    {
      id: 'ogro', nome: 'Ogro', nomeOriginal: 'Ogre',
      tipo: 'gigante', tamanho: 'Grande', alinhamento: 'caótico e mau',
      ca: 11, caTexto: 'armadura de peles', pv: 59, pvFormula: '7d10+21', deslocamento: '12 m',
      atributos: { for: 19, des: 8, con: 16, int: 5, sab: 7, car: 7 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 8',
      idiomas: 'Comum, Gigante',
      cr: '2', xp: 450,
      habilidades: [],
      acoes: [
        { nome: 'Clava Grande', nomeOriginal: 'Greatclub', tipo: 'ataque', bonus: 6, alcance: 'corpo a corpo, 1,5 m', acerto: '13 (2d8+4) concussão', dano: '2d8+4', tipoDano: 'concussão' },
        { nome: 'Azagaia', nomeOriginal: 'Javelin', tipo: 'ataque', bonus: 6, alcance: 'corpo a corpo 1,5 m ou distância 9/36 m', acerto: '11 (2d6+4) perfurante', dano: '2d6+4', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Brutamontes de três metros com o raciocínio de uma criança mimada e a força de um aríete. Tudo o que um ogro quer, ele pega; tudo o que o irrita, ele esmaga.',
        ecologia: 'Vivem sós ou em pares em cavernas fedorentas, cercados de ossos e "tesouros" sem valor.',
        comportamento: 'Preguiçosos e glutões; podem ser subornados com comida, mas o acordo dura até a próxima fome.',
        taticas: 'Vai para cima do que fez barulho ou doeu por último, sem noção de recuo. Um ogro esperto (para padrões de ogro) joga azagaias antes de fechar.',
        ganchos: ['Um ogro bloqueou a ponte e cobra "um porco por cabeça" — a vila está ficando sem porcos.', 'Goblins alimentam um ogro na entrada da toca como porteiro involuntário.'],
        fraseMestre: 'O chão treme num ritmo pesado, e uma voz grossa reclama sozinha sobre estar com fome de novo.'
      },
      tags: ['gigante', 'bruto', 'solitario'], ambiente: ['caverna', 'montanha', 'floresta', 'pantano'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'gargula', nome: 'Gárgula', nomeOriginal: 'Gargoyle',
      tipo: 'elemental', tamanho: 'Médio', alinhamento: 'caótico e mau',
      ca: 15, caTexto: 'armadura natural', pv: 52, pvFormula: '7d8+21', deslocamento: '9 m, voo 18 m',
      atributos: { for: 15, des: 11, con: 16, int: 6, sab: 11, car: 7 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [],
      resistencias: ['concussão, perfurante e cortante de ataques não mágicos que não sejam de adamante'],
      imunidadesDano: ['veneno'],
      imunidadesCondicao: ['exaustão', 'petrificado', 'envenenado'],
      sentidos: 'visão no escuro 18 m, Percepção passiva 10',
      idiomas: 'Terrano',
      cr: '2', xp: 450,
      habilidades: [
        { nome: 'Aparência Falsa', nomeOriginal: 'False Appearance', resumo: 'Enquanto permanece imóvel, é indistinguível de uma estátua inanimada.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'A gárgula faz dois ataques: um de mordida e um de garras.' },
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '5 (1d6+2) perfurante', dano: '1d6+2', tipoDano: 'perfurante' },
        { nome: 'Garras', nomeOriginal: 'Claws', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '5 (1d6+2) cortante', dano: '1d6+2', tipoDano: 'cortante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Pedra elemental esculpida em malícia. Uma gárgula pode passar décadas imóvel numa cornija apenas pelo prazer do momento em que alguém confia nela.',
        ecologia: 'Empoleiram-se em catedrais, torres e ruínas — qualquer lugar alto onde uma estátua a mais passe despercebida.',
        comportamento: 'Pacientes e sádicas; servem a mestres cruéis quando isso garante vítimas regulares.',
        taticas: 'Ataca do alto quando o grupo está distraído ou dividido, agarra a atenção e volta a subir, forçando arqueiros e conjuradores a gastarem recursos. Sem armas mágicas, o grupo sofre para feri-la.',
        ganchos: ['O zelador jura que as estátuas da capela trocam de posição entre um sino e outro.', 'Um colecionador quer comprar "a gárgula da torre norte" — viva ou em pedaços.'],
        fraseMestre: 'Poeira de pedra escorre da cornija acima, e uma das estátuas vira a cabeça devagar, sorrindo com dentes de granito.'
      },
      tags: ['elemental', 'voo', 'emboscada', 'pedra'], ambiente: ['castelo', 'ruinas', 'urbano', 'masmorra'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'ghast', nome: 'Ghast', nomeOriginal: 'Ghast',
      tipo: 'morto-vivo', tamanho: 'Médio', alinhamento: 'caótico e mau',
      ca: 13, caTexto: '', pv: 36, pvFormula: '8d8', deslocamento: '9 m',
      atributos: { for: 16, des: 17, con: 10, int: 11, sab: 10, car: 8 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [], resistencias: ['necrótico'], imunidadesDano: ['veneno'],
      imunidadesCondicao: ['enfeitiçado', 'exaustão', 'envenenado'],
      sentidos: 'visão no escuro 18 m, Percepção passiva 10',
      idiomas: 'Comum',
      cr: '2', xp: 450,
      habilidades: [
        { nome: 'Fedor', nomeOriginal: 'Stench', resumo: 'Uma criatura que comece seu turno a 1,5 m do ghast deve passar em um teste de resistência de Constituição CD 10 ou fica envenenada até o início de seu próximo turno. Se passar, fica imune ao Fedor desse ghast por 24 horas.' },
        { nome: 'Desafio à Expulsão', nomeOriginal: 'Turning Defiance', resumo: 'O ghast e quaisquer carniçais a 9 m dele têm vantagem em testes de resistência contra efeitos que expulsam mortos-vivos.' }
      ],
      acoes: [
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 3, alcance: 'corpo a corpo, 1,5 m', acerto: '12 (2d8+3) perfurante', dano: '2d8+3', tipoDano: 'perfurante' },
        { nome: 'Garras', nomeOriginal: 'Claws', tipo: 'ataque', bonus: 5, alcance: 'corpo a corpo, 1,5 m', acerto: '10 (2d6+3) cortante; se o alvo for uma criatura que não seja morto-vivo, deve passar em um teste de resistência de Constituição CD 10 ou fica paralisada por 1 minuto (repete o teste no fim de cada um de seus turnos)', dano: '2d6+3', tipoDano: 'cortante', salvaguarda: 'CON CD 10' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um carniçal que reteve astúcia e ganhou apetite pior. O ghast pensa, planeja e comanda os primos menores como um açougueiro comanda os cães.',
        ecologia: 'Surge onde a fome necromântica encontra uma vontade forte demais para se dissolver nela.',
        comportamento: 'Lidera alcateias de carniçais em caçadas organizadas, guardando as melhores presas para si.',
        taticas: 'Deixa os carniçais absorverem os primeiros golpes, usa o Fedor para sufocar a linha de frente e mira as garras paralisantes em conjuradores. Contra clérigos, avança confiante no Desafio à Expulsão.',
        ganchos: ['Os carniçais da catacumba pararam de atacar ao acaso: agora escolhem alvos, como se recebessem ordens.', 'Um túmulo nobre foi aberto por dentro e o corpo deixou um bilhete de despedida — com boa caligrafia.'],
        fraseMestre: 'O fedor de podridão chega como um tapa, e por trás dele uma voz culta e úmida diz: "Tragam-me o que tem cheiro de medo."'
      },
      tags: ['morto-vivo', 'paralisia', 'lider'], ambiente: ['masmorra', 'ruinas', 'subterraneo'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'urso-coruja', nome: 'Urso-coruja', nomeOriginal: 'Owlbear',
      tipo: 'monstruosidade', tamanho: 'Grande', alinhamento: 'sem alinhamento',
      ca: 13, caTexto: 'armadura natural', pv: 59, pvFormula: '7d10+21', deslocamento: '12 m',
      atributos: { for: 20, des: 12, con: 17, int: 3, sab: 12, car: 7 },
      salvaguardas: {}, pericias: { percepcao: 3 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 13',
      idiomas: '—',
      cr: '3', xp: 700,
      habilidades: [
        { nome: 'Visão e Olfato Aguçados', nomeOriginal: 'Keen Sight and Smell', resumo: 'Tem vantagem em testes de Sabedoria (Percepção) que dependam da visão ou do olfato.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O urso-coruja faz dois ataques: um com o bico e um com as garras.' },
        { nome: 'Bico', nomeOriginal: 'Beak', tipo: 'ataque', bonus: 7, alcance: 'corpo a corpo, 1,5 m', acerto: '10 (1d10+5) perfurante', dano: '1d10+5', tipoDano: 'perfurante' },
        { nome: 'Garras', nomeOriginal: 'Claws', tipo: 'ataque', bonus: 7, alcance: 'corpo a corpo, 1,5 m', acerto: '14 (2d8+5) cortante', dano: '2d8+5', tipoDano: 'cortante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um corpo de urso encimado por cabeça e penas de coruja gigante, com o temperamento pior dos dois. Ninguém concorda sobre quem teve a ideia de criá-lo.',
        ecologia: 'Territorial ao extremo, marca florestas fechadas com troncos rasgados a três metros de altura.',
        comportamento: 'Ataca qualquer coisa que entre no território, faminto ou não. Filhotes valem fortunas — e funerais.',
        taticas: 'Zero sutileza: investe berrando no alvo mais próximo e o desmonta com bico e garras. Só larga uma presa caída se algo o machucar mais.',
        ganchos: ['Um nobre pagou caçadores para trazerem um filhote vivo; a mãe está seguindo o rastro deles até a cidade.', 'Troncos rasgados e um silêncio total de pássaros marcam o novo território de algo grande.'],
        fraseMestre: 'Um pio ensurdecedor, fundo demais para qualquer coruja, faz a floresta inteira prender a respiração.'
      },
      tags: ['monstruosidade', 'territorial', 'bruto'], ambiente: ['floresta', 'caverna'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'wight', nome: 'Wight', nomeOriginal: 'Wight',
      tipo: 'morto-vivo', tamanho: 'Médio', alinhamento: 'neutro e mau',
      ca: 14, caTexto: 'couro batido', pv: 45, pvFormula: '6d8+18', deslocamento: '9 m',
      atributos: { for: 15, des: 14, con: 16, int: 10, sab: 13, car: 15 },
      salvaguardas: {}, pericias: { percepcao: 3, furtividade: 4 },
      vulnerabilidades: [],
      resistencias: ['necrótico', 'concussão, perfurante e cortante de ataques não mágicos que não sejam de prata'],
      imunidadesDano: ['veneno'],
      imunidadesCondicao: ['exaustão', 'envenenado'],
      sentidos: 'visão no escuro 18 m, Percepção passiva 13',
      idiomas: 'os idiomas que conhecia em vida',
      cr: '3', xp: 700,
      habilidades: [
        { nome: 'Sensibilidade à Luz do Sol', nomeOriginal: 'Sunlight Sensitivity', resumo: 'Sob luz do sol, tem desvantagem em jogadas de ataque e em testes de Sabedoria (Percepção) que dependam da visão.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O wight faz dois ataques de espada longa ou dois ataques de arco longo. Pode usar Dreno de Vida no lugar de um ataque de espada longa.' },
        { nome: 'Dreno de Vida', nomeOriginal: 'Life Drain', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '5 (1d6+2) necrótico; o alvo deve passar em um teste de resistência de Constituição CD 13 ou seu máximo de PV é reduzido no mesmo valor até um descanso longo. O alvo morre se o máximo chegar a 0; um humanoide morto assim se ergue 24 horas depois como zumbi sob comando do wight', dano: '1d6+2', tipoDano: 'necrótico', salvaguarda: 'CON CD 13' },
        { nome: 'Espada Longa', nomeOriginal: 'Longsword', tipo: 'ataque', bonus: 4, alcance: 'corpo a corpo, 1,5 m', acerto: '6 (1d8+2) cortante, ou 7 (1d10+2) cortante se usada com duas mãos', dano: '1d8+2', tipoDano: 'cortante' },
        { nome: 'Arco Longo', nomeOriginal: 'Longbow', tipo: 'ataque', bonus: 4, alcance: 'distância, 45/180 m', acerto: '6 (1d8+2) perfurante', dano: '1d8+2', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um guerreiro que odiou a morte com tanta força que voltou dela — vazio, gelado e no comando. Wights lembram quem foram e desprezam tudo o que ainda respira.',
        ecologia: 'Assombram túmulos de guerra, fortalezas caídas e os próprios salões onde morreram.',
        comportamento: 'Constroem cortes de zumbis e esqueletos, refazendo em morte a hierarquia que tinham em vida.',
        taticas: 'Comanda os mortos menores como escudo, abre com flechas no escuro e reserva o Dreno de Vida para o inimigo mais perigoso — cada vítima drenada é um futuro soldado.',
        ganchos: ['Os mortos de uma batalha antiga marcham de novo, sob o mesmo estandarte rasgado de trezentos anos atrás.', 'Um wight exige de volta a espada enterrada com ele — que hoje está pendurada na parede do salão do conde.'],
        fraseMestre: 'Os olhos na escuridão não brilham de fome, e sim de rancor — e a voz que sai da armadura antiga sabe o seu nome.'
      },
      tags: ['morto-vivo', 'lider', 'dreno'], ambiente: ['masmorra', 'ruinas', 'castelo'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'minotauro', nome: 'Minotauro', nomeOriginal: 'Minotaur',
      tipo: 'monstruosidade', tamanho: 'Grande', alinhamento: 'caótico e mau',
      ca: 14, caTexto: 'armadura natural', pv: 76, pvFormula: '9d10+27', deslocamento: '12 m',
      atributos: { for: 18, des: 11, con: 16, int: 6, sab: 16, car: 9 },
      salvaguardas: {}, pericias: { percepcao: 7 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 17',
      idiomas: 'Abissal',
      cr: '3', xp: 700,
      habilidades: [
        { nome: 'Investida', nomeOriginal: 'Charge', resumo: 'Se mover ao menos 3 m em linha reta até um alvo e o atingir com a chifrada no mesmo turno, o alvo sofre 9 (2d8) perfurante extra e, se for uma criatura, deve passar em um teste de resistência de Força CD 14 ou é empurrado até 3 m e fica caído.' },
        { nome: 'Memória Labiríntica', nomeOriginal: 'Labyrinthine Recall', resumo: 'Consegue refazer perfeitamente qualquer caminho que já tenha percorrido.' },
        { nome: 'Imprudente', nomeOriginal: 'Reckless', resumo: 'No início do seu turno, pode ganhar vantagem em todas as jogadas de ataque corpo a corpo daquele turno, mas as jogadas de ataque contra ele têm vantagem até o início do seu próximo turno.' }
      ],
      acoes: [
        { nome: 'Machado Grande', nomeOriginal: 'Greataxe', tipo: 'ataque', bonus: 6, alcance: 'corpo a corpo, 1,5 m', acerto: '17 (2d12+4) cortante', dano: '2d12+4', tipoDano: 'cortante' },
        { nome: 'Chifrada', nomeOriginal: 'Gore', tipo: 'ataque', bonus: 6, alcance: 'corpo a corpo, 1,5 m', acerto: '13 (2d8+4) perfurante', dano: '2d8+4', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Fúria com chifres, nascida de maldição e alimentada de caçadas. O minotauro conhece cada corredor do próprio covil como você conhece a palma da mão.',
        ecologia: 'Reivindica labirintos, minas retorcidas e ruínas de corredores estreitos, onde a presa se perde e ele nunca.',
        comportamento: 'Persegue pelo cheiro, brincando com a presa, deixando-a ouvir os cascos cada vez mais perto.',
        taticas: 'Abre com Investida num corredor longo para derrubar alguém, depois pica o machado com ataques Imprudentes. Se ferido, some pelos corredores e ataca de novo por um caminho que só ele conhece.',
        ganchos: ['Um labirinto de colheita ritual foi construído há gerações — e a coisa no centro cobra o aluguel.', 'Mineradores abriram uma parede para um túnel antigo: dos doze, voltou um, sem falar, contando os próprios passos.'],
        fraseMestre: 'O bufo ecoa por três corredores ao mesmo tempo, e o bater de cascos acelera — ele sabe exatamente onde vocês estão.'
      },
      tags: ['monstruosidade', 'labirinto', 'investida'], ambiente: ['masmorra', 'caverna', 'ruinas'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'basilisco', nome: 'Basilisco', nomeOriginal: 'Basilisk',
      tipo: 'monstruosidade', tamanho: 'Médio', alinhamento: 'sem alinhamento',
      ca: 12, caTexto: 'armadura natural', pv: 52, pvFormula: '8d8+16', deslocamento: '6 m',
      atributos: { for: 16, des: 8, con: 15, int: 2, sab: 8, car: 7 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 9',
      idiomas: '—',
      cr: '3', xp: 700,
      habilidades: [
        { nome: 'Olhar Petrificante', nomeOriginal: 'Petrifying Gaze', resumo: 'Se uma criatura começar seu turno a 9 m do basilisco e os dois se enxergarem, o basilisco pode forçá-la a um teste de resistência de Constituição CD 12 se ele não estiver incapacitado. Se falhar, ela começa a virar pedra e fica impedida; repete o teste no fim do seu próximo turno — sucesso encerra o efeito, falha a petrifica até ser libertada por magia. Quem desviar o olhar não sofre o teste, mas o basilisco tem vantagem em ataques contra ela. Se o basilisco vir seu reflexo a 9 m sob luz clara, toma a si mesmo por rival e mira o próprio olhar.' }
      ],
      acoes: [
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 5, alcance: 'corpo a corpo, 1,5 m', acerto: '10 (2d6+3) perfurante mais 7 (2d6) veneno', dano: '2d6+3', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um lagarto atarracado de oito patas cujo olhar transforma carne em pedra. Lento, estúpido e absolutamente letal para quem hesita.',
        ecologia: 'Toca é fácil de reconhecer: um jardim de estátuas em poses de pavor, algumas parcialmente roídas.',
        comportamento: 'Come pedra que ele mesmo fez — a digestão do basilisco amolece a presa petrificada.',
        taticas: 'Fica parado esperando os aventureiros olharem. O combate vira um dilema: lutar de olhos desviados dá vantagem a ele; um espelho bem posicionado resolve o problema de forma poética.',
        ganchos: ['Um escultor famoso vende "obras-primas de realismo impossível" — e ninguém nunca viu o ateliê.', 'A estátua na trilha tem os pertences do mercador desaparecido... e expressão de puro terror.'],
        fraseMestre: 'As estátuas ao redor da caverna têm todas a mesma pose: braços erguidos, boca aberta, olhos fixos no fundo escuro.'
      },
      tags: ['monstruosidade', 'petrificacao', 'covil'], ambiente: ['caverna', 'deserto', 'subterraneo', 'montanha'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'ettin', nome: 'Ettin', nomeOriginal: 'Ettin',
      tipo: 'gigante', tamanho: 'Grande', alinhamento: 'caótico e mau',
      ca: 12, caTexto: 'armadura natural', pv: 85, pvFormula: '10d10+30', deslocamento: '12 m',
      atributos: { for: 21, des: 8, con: 17, int: 6, sab: 10, car: 8 },
      salvaguardas: {}, pericias: { percepcao: 4 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 14',
      idiomas: 'Gigante, Orc',
      cr: '4', xp: 1100,
      habilidades: [
        { nome: 'Duas Cabeças', nomeOriginal: 'Two Heads', resumo: 'Tem vantagem em testes de Sabedoria (Percepção) e em testes de resistência contra ficar cego, enfeitiçado, surdo, amedrontado, atordoado ou inconsciente.' },
        { nome: 'Desperto', nomeOriginal: 'Wakeful', resumo: 'Quando uma das cabeças dorme, a outra permanece acordada.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O ettin faz dois ataques: um com o machado de batalha e um com a maça estrela.' },
        { nome: 'Machado de Batalha', nomeOriginal: 'Battleaxe', tipo: 'ataque', bonus: 7, alcance: 'corpo a corpo, 1,5 m', acerto: '14 (2d8+5) cortante', dano: '2d8+5', tipoDano: 'cortante' },
        { nome: 'Maça Estrela', nomeOriginal: 'Morningstar', tipo: 'ataque', bonus: 7, alcance: 'corpo a corpo, 1,5 m', acerto: '14 (2d8+5) perfurante', dano: '2d8+5', tipoDano: 'perfurante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um gigante de duas cabeças que discordam sobre quase tudo, menos sobre esmagar quem interrompe a discussão. Cada cabeça tem nome, opinião e rancores próprios.',
        ecologia: 'Vive em cavernas imundas nas colinas, tolerado por orcs que o veneram como abençoado.',
        comportamento: 'Briga consigo mesmo constantemente; subornar uma cabeça contra a outra é possível e perigosíssimo.',
        taticas: 'Duas cabeças significam ninguém o pega desprevenido: uma vigia enquanto a outra luta. Distribui machado e maça em alvos diferentes só para as cabeças não brigarem pela glória.',
        ganchos: ['Duas vozes enormes ecoam da caverna discutindo, há três dias, de quem foi a culpa de "ela" ter fugido.', 'Orcs pagam tributo a um ettin oráculo: perguntam a uma cabeça e temem a resposta da outra.'],
        fraseMestre: 'Duas vozes iguais e furiosas discutem no escuro — e as duas param no mesmo instante quando a tocha de vocês aparece.'
      },
      tags: ['gigante', 'bruto', 'duas-cabecas'], ambiente: ['montanha', 'caverna', 'ruinas'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },

    // ============================ CR 5–10 ============================
    {
      id: 'troll', nome: 'Troll', nomeOriginal: 'Troll',
      tipo: 'gigante', tamanho: 'Grande', alinhamento: 'caótico e mau',
      ca: 15, caTexto: 'armadura natural', pv: 84, pvFormula: '8d10+40', deslocamento: '9 m',
      atributos: { for: 18, des: 13, con: 20, int: 7, sab: 9, car: 7 },
      salvaguardas: {}, pericias: { percepcao: 2 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 12',
      idiomas: 'Gigante',
      cr: '5', xp: 1800,
      habilidades: [
        { nome: 'Olfato Aguçado', nomeOriginal: 'Keen Smell', resumo: 'Tem vantagem em testes de Sabedoria (Percepção) que dependam do olfato.' },
        { nome: 'Regeneração', nomeOriginal: 'Regeneration', resumo: 'Recupera 10 PV no início do seu turno. Se sofrer dano de ácido ou fogo, esse traço não funciona no início do próximo turno. O troll só morre se começar o turno com 0 PV e não regenerar.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O troll faz três ataques: um de mordida e dois de garras.' },
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 7, alcance: 'corpo a corpo, 1,5 m', acerto: '7 (1d6+4) perfurante', dano: '1d6+4', tipoDano: 'perfurante' },
        { nome: 'Garra', nomeOriginal: 'Claw', tipo: 'ataque', bonus: 7, alcance: 'corpo a corpo, 1,5 m', acerto: '11 (2d6+4) cortante', dano: '2d6+4', tipoDano: 'cortante' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um horror desengonçado de pele verde e braços longos demais, cuja carne se recompõe diante dos olhos. Só fogo e ácido convencem um troll a continuar morto.',
        ecologia: 'Assombra pântanos, pontes e cavernas úmidas, comendo o que passa e voltando a crescer do que sobra dele.',
        comportamento: 'Guiado pelo estômago; a dor mal o incomoda, porque nada nele fica ferido por muito tempo.',
        taticas: 'Avança sem defesa alguma confiando na Regeneração e rasga a linha de frente com três ataques por turno. O combate só termina de verdade quando o grupo traz fogo ou ácido — deixe-os descobrir isso da pior forma.',
        ganchos: ['A vila queimou o troll da ponte há dez anos; choveu cinza no pântano, e agora as trilhas amanhecem com pegadas fundas de novo.', 'Um alquimista compra dedos de troll frescos — eles não param de se mexer no pote.'],
        fraseMestre: 'O braço decepado no chão fecha o punho, e a criatura sorri enquanto o coto borbulha e brota carne nova.'
      },
      tags: ['gigante', 'regeneracao', 'bruto'], ambiente: ['pantano', 'caverna', 'montanha', 'floresta'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'gigante-da-colina', nome: 'Gigante da Colina', nomeOriginal: 'Hill Giant',
      tipo: 'gigante', tamanho: 'Enorme', alinhamento: 'caótico e mau',
      ca: 13, caTexto: 'armadura natural', pv: 105, pvFormula: '10d12+40', deslocamento: '12 m',
      atributos: { for: 21, des: 8, con: 19, int: 5, sab: 9, car: 6 },
      salvaguardas: {}, pericias: { percepcao: 2 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'Percepção passiva 12',
      idiomas: 'Gigante',
      cr: '5', xp: 1800,
      habilidades: [],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O gigante faz dois ataques de clava grande.' },
        { nome: 'Clava Grande', nomeOriginal: 'Greatclub', tipo: 'ataque', bonus: 8, alcance: 'corpo a corpo, 3 m', acerto: '18 (3d8+5) concussão', dano: '3d8+5', tipoDano: 'concussão' },
        { nome: 'Rocha', nomeOriginal: 'Rock', tipo: 'ataque', bonus: 8, alcance: 'distância, 18/72 m', acerto: '21 (3d10+5) concussão', dano: '3d10+5', tipoDano: 'concussão' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'O menor e mais estúpido dos gigantes verdadeiros: uma avalanche de gordura e músculo movida por um único pensamento — comida. Mede o mundo pelo que consegue engolir.',
        ecologia: 'Perambula por colinas e vales férteis, esvaziando pastos, celeiros e, ocasionalmente, vilas.',
        comportamento: 'Coleciona coisas que acha bonitas (vacas, sinos, gente barulhenta) num saco fedorento.',
        taticas: 'Abre jogando rochas em quem parece perigoso à distância e depois esmaga com a clava quem sobrar. Se algo doer de verdade, considera honestamente comer e ir embora.',
        ganchos: ['Fazendas inteiras amanhecem sem os telhados dos celeiros — arrancados, não destruídos.', 'Um gigante da colina adotou a vila como "fazenda de estimação" e a defende de outros monstros, cobrando o rebanho em troca.'],
        fraseMestre: 'Primeiro vem o cheiro, depois a sombra sobre a estrada, e por fim a pergunta, num Gigante arrastado: "Isso... é de comer?"'
      },
      tags: ['gigante', 'bruto', 'rochas'], ambiente: ['montanha', 'floresta', 'castelo'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'wraith', nome: 'Espectro Maior', nomeOriginal: 'Wraith',
      tipo: 'morto-vivo', tamanho: 'Médio', alinhamento: 'neutro e mau',
      ca: 13, caTexto: '', pv: 67, pvFormula: '9d8+27', deslocamento: '0 m, voo 18 m (flutuar)',
      atributos: { for: 6, des: 16, con: 16, int: 12, sab: 14, car: 15 },
      salvaguardas: {}, pericias: {},
      vulnerabilidades: [],
      resistencias: ['ácido', 'frio', 'fogo', 'relâmpago', 'trovão', 'concussão, perfurante e cortante de ataques não mágicos que não sejam de prata'],
      imunidadesDano: ['necrótico', 'veneno'],
      imunidadesCondicao: ['enfeitiçado', 'exaustão', 'agarrado', 'paralisado', 'petrificado', 'envenenado', 'caído', 'impedido'],
      sentidos: 'visão no escuro 18 m, Percepção passiva 12',
      idiomas: 'os idiomas que conhecia em vida',
      cr: '5', xp: 1800,
      habilidades: [
        { nome: 'Movimento Incorpóreo', nomeOriginal: 'Incorporeal Movement', resumo: 'Pode se mover através de outras criaturas e objetos como se fossem terreno difícil. Sofre 5 (1d10) de dano de energia se terminar o turno dentro de um objeto.' },
        { nome: 'Sensibilidade à Luz do Sol', nomeOriginal: 'Sunlight Sensitivity', resumo: 'Sob luz do sol, tem desvantagem em jogadas de ataque e em testes de Sabedoria (Percepção) que dependam da visão.' }
      ],
      acoes: [
        { nome: 'Dreno de Vida', nomeOriginal: 'Life Drain', tipo: 'ataque', bonus: 6, alcance: 'corpo a corpo, 1,5 m', acerto: '21 (4d8+3) necrótico; o alvo deve passar em um teste de resistência de Constituição CD 14 ou seu máximo de PV é reduzido no mesmo valor até um descanso longo. O alvo morre se o máximo chegar a 0', dano: '4d8+3', tipoDano: 'necrótico', salvaguarda: 'CON CD 14' },
        { nome: 'Criar Espectro', nomeOriginal: 'Create Specter', tipo: 'especial', resumo: 'Mira o cadáver de um humanoide a 3 m morto de forma violenta há menos de 1 minuto: a alma se ergue como espectro sob seu comando (máximo de sete espectros ao mesmo tempo).' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Ódio destilado em forma de sombra flutuante. O que restou da pessoa é só a lembrança do que ela odiava — e agora odeia tudo o que vive.',
        ecologia: 'Nasce de mortes carregadas de rancor: traições, execuções injustas, juramentos quebrados.',
        comportamento: 'Apaga vida como quem apaga velas, transformando as vítimas em espectros servos.',
        taticas: 'Atravessa paredes e chão para ignorar formações, dreno após dreno no membro mais isolado do grupo. Cada morto violento vira espectro no turno seguinte — a luta piora com o tempo, não melhora.',
        ganchos: ['As velas da capela apagam sempre na mesma ordem, do altar até o banco onde alguém foi assassinado.', 'Um espectro maior assombra o tribunal exigindo a revisão de uma sentença de cem anos atrás.'],
        fraseMestre: 'O frio chega pelos tornozelos, as tochas escurecem para um azul doente, e uma silhueta atravessa a parede como fumaça com propósito.'
      },
      tags: ['morto-vivo', 'incorporeo', 'dreno'], ambiente: ['masmorra', 'ruinas', 'castelo', 'urbano'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'gigante-de-pedra', nome: 'Gigante de Pedra', nomeOriginal: 'Stone Giant',
      tipo: 'gigante', tamanho: 'Enorme', alinhamento: 'neutro',
      ca: 17, caTexto: 'armadura natural', pv: 126, pvFormula: '11d12+55', deslocamento: '12 m',
      atributos: { for: 23, des: 15, con: 20, int: 10, sab: 12, car: 9 },
      salvaguardas: { des: 5, con: 8, sab: 4 }, pericias: { atletismo: 12, percepcao: 4 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: [],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 18 m, Percepção passiva 14',
      idiomas: 'Gigante',
      cr: '7', xp: 2900,
      habilidades: [
        { nome: 'Camuflagem de Pedra', nomeOriginal: 'Stone Camouflage', resumo: 'Tem vantagem em testes de Destreza (Furtividade) feitos para se esconder em terreno rochoso.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O gigante faz dois ataques de clava grande.' },
        { nome: 'Clava Grande', nomeOriginal: 'Greatclub', tipo: 'ataque', bonus: 9, alcance: 'corpo a corpo, 4,5 m', acerto: '19 (3d8+6) concussão', dano: '3d8+6', tipoDano: 'concussão' },
        { nome: 'Rocha', nomeOriginal: 'Rock', tipo: 'ataque', bonus: 9, alcance: 'distância, 18/72 m', acerto: '28 (4d10+6) concussão; se o alvo for uma criatura, deve passar em um teste de resistência de Força CD 17 ou fica caído', dano: '4d10+6', tipoDano: 'concussão' },
        { nome: 'Apanhar Rocha (reação)', nomeOriginal: 'Rock Catching', tipo: 'especial', resumo: 'Se uma rocha ou projétil semelhante for arremessado contra o gigante, ele pode, com um sucesso num teste de Destreza CD 10, apanhá-lo e não sofrer dano de concussão dele.' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Gigantes esguios e silenciosos, da cor do granito, que consideram o mundo da superfície um sonho barulhento. Falam pouco e esculpem muito.',
        ecologia: 'Habitam cavernas profundas e desfiladeiros, onde gravam nas paredes a memória do clã.',
        comportamento: 'Não são malignos, mas tratam intrusos como pedras fora do lugar — e pedras, eles arremessam.',
        taticas: 'Luta como artilharia: rochas precisas que derrubam alvos a 72 metros, apanhando no ar os projéteis devolvidos. Corpo a corpo, o alcance de 4,5 m da clava pune quem tenta se aproximar.',
        ganchos: ['Rochas caem "sozinhas" na passagem da montanha — todas aterrissando em padrões geométricos.', 'Um gigante de pedra pede ajuda em Gigante gutural: algo apagou as gravuras sagradas da caverna do clã.'],
        fraseMestre: 'O paredão do desfiladeiro se move — não era paredão — e olhos cinzentos e calmos avaliam se vocês valem o esforço de um arremesso.'
      },
      tags: ['gigante', 'rochas', 'neutro'], ambiente: ['montanha', 'caverna', 'subterraneo'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'gigante-de-fogo', nome: 'Gigante de Fogo', nomeOriginal: 'Fire Giant',
      tipo: 'gigante', tamanho: 'Enorme', alinhamento: 'leal e mau',
      ca: 18, caTexto: 'armadura de placas', pv: 162, pvFormula: '13d12+78', deslocamento: '9 m',
      atributos: { for: 25, des: 9, con: 23, int: 10, sab: 14, car: 13 },
      salvaguardas: { des: 3, con: 10, car: 5 }, pericias: { atletismo: 11, percepcao: 6 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: ['fogo'],
      imunidadesCondicao: [],
      sentidos: 'Percepção passiva 16',
      idiomas: 'Gigante',
      cr: '9', xp: 5000,
      habilidades: [],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O gigante faz dois ataques de espada grande.' },
        { nome: 'Espada Grande', nomeOriginal: 'Greatsword', tipo: 'ataque', bonus: 11, alcance: 'corpo a corpo, 3 m', acerto: '28 (6d6+7) cortante', dano: '6d6+7', tipoDano: 'cortante' },
        { nome: 'Rocha', nomeOriginal: 'Rock', tipo: 'ataque', bonus: 11, alcance: 'distância, 18/72 m', acerto: '29 (4d10+7) concussão', dano: '4d10+7', tipoDano: 'concussão' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Senhores de forjas vulcânicas com pele de carvão e barba de brasa. São os melhores ferreiros e os mais disciplinados soldados entre os gigantes.',
        ecologia: 'Constroem fortalezas em vulcões e campos de lava, mantidas por escravos e abastecidas de minério saqueado.',
        comportamento: 'Militaristas e hierárquicos: cada gigante conhece sua patente e o preço da insubordinação.',
        taticas: 'Luta como um cavaleiro do tamanho de uma casa: aproveita a imunidade a fogo lutando dentro de incêndios e lava, alterna rochas contra fugitivos e a espada grande — do peso de uma viga — contra quem fica.',
        ganchos: ['O rio da montanha desceu quente e com cheiro de enxofre: a forja lá em cima voltou a funcionar.', 'Um gigante de fogo compra todo o aço da região, pagando em ouro antigo — e alistando "voluntários" à força.'],
        fraseMestre: 'O calor da forja bate como uma parede, e do brilho alaranjado se ergue uma silhueta de armadura negra, espada apoiada no ombro como um mastro.'
      },
      tags: ['gigante', 'fogo', 'soldado', 'forja'], ambiente: ['montanha', 'castelo', 'subterraneo'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'dragao-vermelho-jovem', nome: 'Dragão Vermelho Jovem', nomeOriginal: 'Young Red Dragon',
      tipo: 'dragao', tamanho: 'Grande', alinhamento: 'caótico e mau',
      ca: 18, caTexto: 'armadura natural', pv: 178, pvFormula: '17d10+85', deslocamento: '12 m, escalada 12 m, voo 24 m',
      atributos: { for: 23, des: 10, con: 21, int: 14, sab: 11, car: 19 },
      salvaguardas: { des: 4, con: 9, sab: 4, car: 8 }, pericias: { percepcao: 8, furtividade: 4 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: ['fogo'],
      imunidadesCondicao: [],
      sentidos: 'visão às cegas 9 m, visão no escuro 36 m, Percepção passiva 18',
      idiomas: 'Comum, Dracônico',
      cr: '10', xp: 5900,
      habilidades: [],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O dragão faz três ataques: um de mordida e dois de garras.' },
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 10, alcance: 'corpo a corpo, 3 m', acerto: '17 (2d10+6) perfurante mais 3 (1d6) fogo', dano: '2d10+6', tipoDano: 'perfurante' },
        { nome: 'Garra', nomeOriginal: 'Claw', tipo: 'ataque', bonus: 10, alcance: 'corpo a corpo, 1,5 m', acerto: '13 (2d6+6) cortante', dano: '2d6+6', tipoDano: 'cortante' },
        { nome: 'Sopro de Fogo', nomeOriginal: 'Fire Breath', tipo: 'especial', recarga: '5–6', resumo: 'Exala fogo num cone de 9 m; cada criatura na área faz um teste de resistência de Destreza CD 17, sofrendo 56 (16d6) de dano de fogo se falhar, ou metade se passar.', dano: '16d6', salvaguarda: 'DES CD 17' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Um jovem tirano de escamas rubras, já maior que uma carroça e convencido de que o mundo lhe deve tributo. Toda a arrogância de um dragão adulto, sem nada da paciência.',
        ecologia: 'Reivindica picos, minas e ruínas vulcânicas, começando o tesouro que definirá seu valor pelos séculos.',
        comportamento: 'Colérico e vaidoso; exige tributo de assentamentos próximos e incinera um deles de exemplo quando o pagamento atrasa.',
        taticas: 'Abre com o Sopro de Fogo sobre o maior aglomerado, depois pousa para rasgar o sobrevivente mais atrevido com mordida e garras. Se ferido de verdade, levanta voo e sopra de longe — orgulho não é o mesmo que burrice.',
        ganchos: ['Vilas da encosta recebem exigências de tributo assinadas com uma garra queimada no pergaminho.', 'Mineradores encontraram a "caverna quente" — e o dono adolescente dela acha que os mineiros são o tributo.'],
        fraseMestre: 'O ar do desfiladeiro trepida de calor, e uma voz jovem e enorme ecoa das pedras: "Ajoelhem. Eu decido quem queima."'
      },
      tags: ['dragao', 'fogo', 'sopro', 'covil'], ambiente: ['montanha', 'caverna', 'masmorra'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },

    // ============================ CR 11+ ============================
    {
      id: 'behir', nome: 'Behir', nomeOriginal: 'Behir',
      tipo: 'monstruosidade', tamanho: 'Enorme', alinhamento: 'neutro e mau',
      ca: 17, caTexto: 'armadura natural', pv: 168, pvFormula: '16d12+64', deslocamento: '15 m, escalada 12 m',
      atributos: { for: 23, des: 16, con: 18, int: 7, sab: 14, car: 12 },
      salvaguardas: {}, pericias: { percepcao: 6, furtividade: 7 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: ['relâmpago'],
      imunidadesCondicao: [],
      sentidos: 'visão no escuro 27 m, Percepção passiva 16',
      idiomas: 'Dracônico',
      cr: '11', xp: 7200,
      habilidades: [],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O behir faz dois ataques: um de constrição e um de mordida.' },
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 10, alcance: 'corpo a corpo, 3 m', acerto: '22 (3d10+6) perfurante', dano: '3d10+6', tipoDano: 'perfurante' },
        { nome: 'Constrição', nomeOriginal: 'Constrict', tipo: 'ataque', bonus: 10, alcance: 'corpo a corpo, 1,5 m (uma criatura Grande ou menor)', acerto: '17 (2d10+6) concussão mais 17 (2d10+6) cortante; o alvo fica agarrado (escapar CD 16) se o behir não estiver constringindo outra criatura, e fica impedido enquanto agarrado', dano: '2d10+6', tipoDano: 'concussão' },
        { nome: 'Sopro Relampejante', nomeOriginal: 'Lightning Breath', tipo: 'especial', recarga: '5–6', resumo: 'Exala uma linha de relâmpago de 6 m de comprimento e 1,5 m de largura; cada criatura na linha faz um teste de resistência de Destreza CD 16, sofrendo 66 (12d10) de dano de relâmpago se falhar, ou metade se passar.', dano: '12d10', salvaguarda: 'DES CD 16' },
        { nome: 'Engolir', nomeOriginal: 'Swallow', tipo: 'especial', resumo: 'Faz um ataque de mordida contra uma criatura Média ou menor que esteja agarrada por ele. Se acertar, a criatura é engolida: fica cega e impedida, tem cobertura total e sofre 21 (6d6) de dano de ácido no início de cada turno do behir. Se o behir sofrer 30 de dano ou mais num único turno vindo de dentro, deve passar em um teste de Constituição CD 14 ou regurgita a criatura.', dano: '6d6', salvaguarda: 'CON CD 14 (regurgitar)' }
      ],
      acoesLendarias: [],
      lore: {
        descricao: 'Uma serpente de doze patas e escamas azuis crepitantes, comprida como um salão de festas. Odeia dragões com um rancor tão antigo quanto a própria espécie.',
        ecologia: 'Enrosca-se em cavernas verticais e fendas de montanha, de preferência em território que algum dragão já cobiçou.',
        comportamento: 'Caçador solitário e paciente; considera qualquer coisa menor que ele uma refeição em potencial.',
        taticas: 'Ataca do teto ou de fendas, abre com o sopro na fila de trás, constringe o guerreiro mais forte e o engole na rodada seguinte. Com o tanque dentro do estômago, o resto do grupo precisa decidir entre feri-lo o bastante para regurgitar ou fugir.',
        ganchos: ['Um dragão jovem oferece uma fortuna a quem limpar "a cobra insolente" do desfiladeiro que ele quer de covil.', 'Tempestades secas iluminam a montanha por dentro — os relâmpagos saem das cavernas, não do céu.'],
        fraseMestre: 'Doze garras arranham a pedra em algum lugar acima de vocês, e um cheiro de ozônio desce pelo poço junto com um sibilo satisfeito.'
      },
      tags: ['monstruosidade', 'relampago', 'engolir', 'covil'], ambiente: ['caverna', 'montanha', 'subterraneo'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'dragao-branco-adulto', nome: 'Dragão Branco Adulto', nomeOriginal: 'Adult White Dragon',
      tipo: 'dragao', tamanho: 'Enorme', alinhamento: 'caótico e mau',
      ca: 18, caTexto: 'armadura natural', pv: 200, pvFormula: '16d12+96', deslocamento: '12 m, escavação 9 m, voo 24 m, natação 12 m',
      atributos: { for: 22, des: 10, con: 22, int: 8, sab: 12, car: 12 },
      salvaguardas: { des: 5, con: 11, sab: 6, car: 6 }, pericias: { percepcao: 11, furtividade: 5 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: ['frio'],
      imunidadesCondicao: [],
      sentidos: 'visão às cegas 18 m, visão no escuro 36 m, Percepção passiva 21',
      idiomas: 'Comum, Dracônico',
      cr: '13', xp: 10000,
      habilidades: [
        { nome: 'Caminhar no Gelo', nomeOriginal: 'Ice Walk', resumo: 'Pode se mover e escalar superfícies de gelo sem teste de habilidade; terreno difícil de gelo ou neve não custa movimento extra.' },
        { nome: 'Resistência Lendária (3/dia)', nomeOriginal: 'Legendary Resistance (3/Day)', resumo: 'Se falhar em um teste de resistência, pode escolher passar em vez disso.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O dragão pode usar sua Presença Amedrontadora. Então faz três ataques: um de mordida e dois de garras.' },
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 11, alcance: 'corpo a corpo, 3 m', acerto: '17 (2d10+6) perfurante mais 4 (1d8) frio', dano: '2d10+6', tipoDano: 'perfurante' },
        { nome: 'Garra', nomeOriginal: 'Claw', tipo: 'ataque', bonus: 11, alcance: 'corpo a corpo, 1,5 m', acerto: '13 (2d6+6) cortante', dano: '2d6+6', tipoDano: 'cortante' },
        { nome: 'Cauda', nomeOriginal: 'Tail', tipo: 'ataque', bonus: 11, alcance: 'corpo a corpo, 4,5 m', acerto: '15 (2d8+6) concussão', dano: '2d8+6', tipoDano: 'concussão' },
        { nome: 'Presença Amedrontadora', nomeOriginal: 'Frightful Presence', tipo: 'especial', resumo: 'Cada criatura à escolha do dragão a até 36 m e ciente dele deve passar em um teste de resistência de Sabedoria CD 14 ou fica amedrontada por 1 minuto (repete o teste no fim de cada turno; sucesso imuniza contra esta Presença por 24 horas).', salvaguarda: 'SAB CD 14' },
        { nome: 'Sopro Congelante', nomeOriginal: 'Cold Breath', tipo: 'especial', recarga: '5–6', resumo: 'Exala uma rajada gélida num cone de 18 m; cada criatura na área faz um teste de resistência de Constituição CD 19, sofrendo 54 (12d8) de dano de frio se falhar, ou metade se passar.', dano: '12d8', salvaguarda: 'CON CD 19' }
      ],
      acoesLendarias: [
        { nome: 'Detectar', nomeOriginal: 'Detect', custo: 1, resumo: 'O dragão faz um teste de Sabedoria (Percepção).' },
        { nome: 'Ataque de Cauda', nomeOriginal: 'Tail Attack', custo: 1, resumo: 'O dragão faz um ataque de cauda.' },
        { nome: 'Ataque de Asas', nomeOriginal: 'Wing Attack', custo: 2, resumo: 'O dragão bate as asas: cada criatura a até 3 m dele deve passar em um teste de resistência de Destreza CD 19 ou sofre 13 (2d6+6) de dano de concussão e fica caída. O dragão pode então voar até metade do seu deslocamento de voo.' }
      ],
      lore: {
        descricao: 'O mais bestial dos dragões cromáticos: menos intriga, mais fome. Um dragão branco adulto não conversa com a comida por muito tempo, mas nunca esquece um rosto que o feriu.',
        ecologia: 'Cava covis em geleiras e picos congelados, conservando as presas inteiras num salão de troféus de gelo.',
        comportamento: 'Caça sozinho, guarda rancores por décadas e mede visitantes pelo que renderão: refeição ou decoração.',
        taticas: 'Emboscada é seu forte: irrompe de sob a neve, sopra frio no grupo agrupado e usa o Ataque de Asas para derrubar e reposicionar. Voa em círculos usando Detectar contra invisíveis e gasta a Resistência Lendária para ignorar os controles mais perigosos.',
        ganchos: ['Caravanas do passo congelado são achadas intactas — sem uma alma a bordo e com paredes de gelo novas ao redor.', 'Um clarividente viu o "coração da geleira": um salão de estátuas de gelo perfeitas demais, todas com expressão de pânico.'],
        fraseMestre: 'A nevasca cala de repente, e sob seus pés a geleira range — algo muito grande acabou de se mover lá embaixo.'
      },
      tags: ['dragao', 'frio', 'lendario', 'covil'], ambiente: ['neve', 'montanha', 'caverna'],
      arte: { tipoImagem: 'svg-token', seed: null }
    },
    {
      id: 'dragao-vermelho-adulto', nome: 'Dragão Vermelho Adulto', nomeOriginal: 'Adult Red Dragon',
      tipo: 'dragao', tamanho: 'Enorme', alinhamento: 'caótico e mau',
      ca: 19, caTexto: 'armadura natural', pv: 256, pvFormula: '19d12+133', deslocamento: '12 m, escalada 12 m, voo 24 m',
      atributos: { for: 27, des: 10, con: 25, int: 16, sab: 13, car: 21 },
      salvaguardas: { des: 6, con: 13, sab: 7, car: 11 }, pericias: { percepcao: 13, furtividade: 6 },
      vulnerabilidades: [], resistencias: [], imunidadesDano: ['fogo'],
      imunidadesCondicao: [],
      sentidos: 'visão às cegas 18 m, visão no escuro 36 m, Percepção passiva 23',
      idiomas: 'Comum, Dracônico',
      cr: '17', xp: 18000,
      habilidades: [
        { nome: 'Resistência Lendária (3/dia)', nomeOriginal: 'Legendary Resistance (3/Day)', resumo: 'Se falhar em um teste de resistência, pode escolher passar em vez disso.' }
      ],
      acoes: [
        { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: 'O dragão pode usar sua Presença Amedrontadora. Então faz três ataques: um de mordida e dois de garras.' },
        { nome: 'Mordida', nomeOriginal: 'Bite', tipo: 'ataque', bonus: 14, alcance: 'corpo a corpo, 3 m', acerto: '19 (2d10+8) perfurante mais 7 (2d6) fogo', dano: '2d10+8', tipoDano: 'perfurante' },
        { nome: 'Garra', nomeOriginal: 'Claw', tipo: 'ataque', bonus: 14, alcance: 'corpo a corpo, 1,5 m', acerto: '15 (2d6+8) cortante', dano: '2d6+8', tipoDano: 'cortante' },
        { nome: 'Cauda', nomeOriginal: 'Tail', tipo: 'ataque', bonus: 14, alcance: 'corpo a corpo, 4,5 m', acerto: '17 (2d8+8) concussão', dano: '2d8+8', tipoDano: 'concussão' },
        { nome: 'Presença Amedrontadora', nomeOriginal: 'Frightful Presence', tipo: 'especial', resumo: 'Cada criatura à escolha do dragão a até 36 m e ciente dele deve passar em um teste de resistência de Sabedoria CD 19 ou fica amedrontada por 1 minuto (repete o teste no fim de cada turno; sucesso imuniza contra esta Presença por 24 horas).', salvaguarda: 'SAB CD 19' },
        { nome: 'Sopro de Fogo', nomeOriginal: 'Fire Breath', tipo: 'especial', recarga: '5–6', resumo: 'Exala fogo num cone de 18 m; cada criatura na área faz um teste de resistência de Destreza CD 21, sofrendo 63 (18d6) de dano de fogo se falhar, ou metade se passar.', dano: '18d6', salvaguarda: 'DES CD 21' }
      ],
      acoesLendarias: [
        { nome: 'Detectar', nomeOriginal: 'Detect', custo: 1, resumo: 'O dragão faz um teste de Sabedoria (Percepção).' },
        { nome: 'Ataque de Cauda', nomeOriginal: 'Tail Attack', custo: 1, resumo: 'O dragão faz um ataque de cauda.' },
        { nome: 'Ataque de Asas', nomeOriginal: 'Wing Attack', custo: 2, resumo: 'O dragão bate as asas: cada criatura a até 3 m dele deve passar em um teste de resistência de Destreza CD 22 ou sofre 15 (2d6+8) de dano de concussão e fica caída. O dragão pode então voar até metade do seu deslocamento de voo.' }
      ],
      lore: {
        descricao: 'A vaidade feita fornalha. Um dragão vermelho adulto se considera realeza por direito de nascença, e cada moeda do covil é um artigo da sua constituição pessoal.',
        ecologia: 'Reina de covis vulcânicos ou montanhas ocas, sobre um tesouro cujo inventário ele sabe de cor, moeda por moeda.',
        comportamento: 'Colérico, orgulhoso e cruelmente inteligente; adora ser bajulado e nunca perdoa um furto — nem de um botão de cobre.',
        taticas: 'Luta no próprio covil, onde conhece cada corrente de ar: abre com Presença Amedrontadora e Sopro, alça voo com Ataque de Asas quando cercado e usa as ações lendárias para nunca dar um turno de folga. Resistência Lendária anula as três piores magias do grupo — conte-as.',
        ganchos: ['Uma única moeda cunhada há quatro séculos apareceu no mercado — e algo enorme está desmontando a cidade atrás dela.', 'O barão paga tributo secreto a "o Sócio" há vinte anos; este ano, o cofre não fecha a conta.'],
        fraseMestre: 'O ouro sob suas botas escorrega — a montanha de moedas respira — e duas fornalhas se abrem no escuro, na altura de um campanário.'
      },
      tags: ['dragao', 'fogo', 'lendario', 'chefe', 'covil'], ambiente: ['montanha', 'caverna', 'masmorra'],
      arte: { tipoImagem: 'svg-token', seed: null }
    }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
