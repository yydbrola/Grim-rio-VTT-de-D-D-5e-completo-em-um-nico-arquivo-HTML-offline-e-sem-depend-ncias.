/* ============================================================
 * srd.classes.js — Dados das 12 classes do SRD 5.1 (CC-BY-4.0)
 * Ferramenta de D&D 5e em PT-BR. Script clássico (não módulo).
 * ============================================================ */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};

  /* ---------- Perícias (18 do SRD) ---------- */
  g.DND_DATA.pericias = [
    { id: 'acrobacia', nome: 'Acrobacia', nomeOriginal: 'Acrobatics', atributo: 'des' },
    { id: 'adestrar-animais', nome: 'Adestrar Animais', nomeOriginal: 'Animal Handling', atributo: 'sab' },
    { id: 'arcanismo', nome: 'Arcanismo', nomeOriginal: 'Arcana', atributo: 'int' },
    { id: 'atletismo', nome: 'Atletismo', nomeOriginal: 'Athletics', atributo: 'for' },
    { id: 'atuacao', nome: 'Atuação', nomeOriginal: 'Performance', atributo: 'car' },
    { id: 'enganacao', nome: 'Enganação', nomeOriginal: 'Deception', atributo: 'car' },
    { id: 'furtividade', nome: 'Furtividade', nomeOriginal: 'Stealth', atributo: 'des' },
    { id: 'historia', nome: 'História', nomeOriginal: 'History', atributo: 'int' },
    { id: 'intimidacao', nome: 'Intimidação', nomeOriginal: 'Intimidation', atributo: 'car' },
    { id: 'intuicao', nome: 'Intuição', nomeOriginal: 'Insight', atributo: 'sab' },
    { id: 'investigacao', nome: 'Investigação', nomeOriginal: 'Investigation', atributo: 'int' },
    { id: 'medicina', nome: 'Medicina', nomeOriginal: 'Medicine', atributo: 'sab' },
    { id: 'natureza', nome: 'Natureza', nomeOriginal: 'Nature', atributo: 'int' },
    { id: 'percepcao', nome: 'Percepção', nomeOriginal: 'Perception', atributo: 'sab' },
    { id: 'persuasao', nome: 'Persuasão', nomeOriginal: 'Persuasion', atributo: 'car' },
    { id: 'prestidigitacao', nome: 'Prestidigitação', nomeOriginal: 'Sleight of Hand', atributo: 'des' },
    { id: 'religiao', nome: 'Religião', nomeOriginal: 'Religion', atributo: 'int' },
    { id: 'sobrevivencia', nome: 'Sobrevivência', nomeOriginal: 'Survival', atributo: 'sab' }
  ];

  var TODAS_PERICIAS = [
    'acrobacia', 'adestrar-animais', 'arcanismo', 'atletismo', 'atuacao', 'enganacao',
    'furtividade', 'historia', 'intimidacao', 'intuicao', 'investigacao', 'medicina',
    'natureza', 'percepcao', 'persuasao', 'prestidigitacao', 'religiao', 'sobrevivencia'
  ];

  /* ---------- Classes ---------- */
  g.DND_DATA.classes = {

    /* ============ BÁRBARO ============ */
    barbaro: {
      id: 'barbaro', nome: 'Bárbaro', nomeOriginal: 'Barbarian', dadoVida: 12,
      descricaoCurta: 'Um guerreiro feroz que entra em fúria para bater mais forte e aguentar mais dano do que qualquer outro.',
      salvaguardas: ['for', 'con'],
      pericias: { escolhe: 2, de: ['adestrar-animais', 'atletismo', 'intimidacao', 'natureza', 'percepcao', 'sobrevivencia'] },
      armaduras: ['leve', 'media', 'escudo'],
      armas: ['simples', 'marciais'],
      ferramentas: [],
      conjuracao: null,
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Fúria', nomeOriginal: 'Rage',
          porNivel: [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 'ilimitado'],
          recupera: 'longo'
        }
      ],
      features: [
        { nivel: 1, nome: 'Fúria (Rage)', resumo: 'Como ação bônus, você entra em fúria por até 1 minuto: causa dano extra com ataques corpo a corpo usando Força (+2; +3 no nível 9; +4 no nível 16), tem vantagem em testes e salvaguardas de Força e resistência a dano de concussão, cortante e perfurante. Não funciona com armadura pesada.' },
        { nivel: 1, nome: 'Defesa sem Armadura (Unarmored Defense)', resumo: 'Sem armadura, sua Classe de Armadura é 10 + modificador de Destreza + modificador de Constituição. Pode usar escudo.' },
        { nivel: 2, nome: 'Ataque Descuidado (Reckless Attack)', resumo: 'Você pode atacar com vantagem usando Força corpo a corpo, mas até seu próximo turno os ataques contra você também têm vantagem.' },
        { nivel: 2, nome: 'Sentido de Perigo (Danger Sense)', resumo: 'Vantagem em salvaguardas de Destreza contra efeitos que você possa ver (como armadilhas e magias), desde que não esteja cego, surdo ou incapacitado.' },
        { nivel: 3, nome: 'Caminho Primitivo (Primal Path)', resumo: 'Você escolhe sua subclasse, que concede características nos níveis 3, 6, 10 e 14.' },
        { nivel: 5, nome: 'Ataque Extra (Extra Attack)', resumo: 'Quando usa a ação de Ataque, você ataca duas vezes em vez de uma.' },
        { nivel: 5, nome: 'Movimento Rápido (Fast Movement)', resumo: 'Seu deslocamento aumenta em 3 metros (10 pés) quando você não usa armadura pesada.' },
        { nivel: 7, nome: 'Instinto Selvagem (Feral Instinct)', resumo: 'Vantagem em testes de iniciativa. Se for surpreendido, ainda pode agir normalmente no primeiro turno caso entre em fúria antes de qualquer outra coisa.' },
        { nivel: 9, nome: 'Crítico Brutal (Brutal Critical)', resumo: 'Em um acerto crítico corpo a corpo, você rola 1 dado de dano adicional da arma.' },
        { nivel: 11, nome: 'Fúria Implacável (Relentless Rage)', resumo: 'Se cair a 0 pontos de vida em fúria, pode fazer uma salvaguarda de Constituição CD 10 para ficar com 1 PV. A CD aumenta em 5 a cada uso até um descanso.' },
        { nivel: 13, nome: 'Crítico Brutal (2 dados)', resumo: 'O Crítico Brutal passa a adicionar 2 dados de dano da arma.' },
        { nivel: 15, nome: 'Fúria Persistente (Persistent Rage)', resumo: 'Sua fúria só termina antes de 1 minuto se você ficar inconsciente ou decidir encerrá-la.' },
        { nivel: 17, nome: 'Crítico Brutal (3 dados)', resumo: 'O Crítico Brutal passa a adicionar 3 dados de dano da arma.' },
        { nivel: 18, nome: 'Força Indomável (Indomitable Might)', resumo: 'Se o resultado de um teste de Força for menor que seu valor de Força, use o valor de Força no lugar.' },
        { nivel: 20, nome: 'Campeão Primitivo (Primal Champion)', resumo: 'Sua Força e Constituição aumentam em 4, e o máximo desses atributos passa a ser 24. Fúrias ilimitadas.' }
      ],
      subclasses: [
        {
          nivelEscolha: 3, id: 'furioso', nome: 'Caminho do Furioso', nomeOriginal: 'Path of the Berserker', fonte: 'PHB',
          descricao: 'A fúria em sua forma mais pura e destrutiva — mais ataques ao custo do próprio corpo.',
          tags: { papel: ['dano'], complexidade: 1 },
          features: [
            { nivel: 3, nome: 'Frenesi (Frenzy)', resumo: 'Ao entrar em fúria, pode entrar em frenesi: faz um ataque corpo a corpo adicional como ação bônus a cada turno. Quando a fúria acaba, sofre um nível de exaustão.' },
            { nivel: 6, nome: 'Fúria Inconsciente (Mindless Rage)', resumo: 'Você não pode ser enfeitiçado nem amedrontado enquanto estiver em fúria.' },
            { nivel: 10, nome: 'Presença Intimidante (Intimidating Presence)', resumo: 'Com uma ação, pode amedrontar uma criatura próxima (salvaguarda de Sabedoria; CD baseada em Carisma).' },
            { nivel: 14, nome: 'Retaliação (Retaliation)', resumo: 'Quando sofre dano de uma criatura a até 1,5 m, pode usar sua reação para fazer um ataque corpo a corpo contra ela.' }
          ]
        },
        {
          nivelEscolha: 3, id: 'totemico', nome: 'Caminho do Guerreiro Totêmico', nomeOriginal: 'Path of the Totem Warrior', fonte: 'PHB',
          descricao: 'Um bárbaro espiritual que adota o espírito de um animal totêmico, ganhando bênçãos místicas conforme o totem escolhido.',
          tags: { papel: ['tank', 'suporte'], complexidade: 2 },
          opcoesInternas: {
            categoria: 'totens', rotulo: 'espíritos totêmicos', escolheQtd: [0, 0, 1],
            opcoes: [
              { id: 'urso', nome: 'Urso', resumo: 'Enquanto em fúria, tem resistência a todo tipo de dano exceto psíquico. O bárbaro tanque definitivo.' },
              { id: 'aguia', nome: 'Águia', resumo: 'Enquanto em fúria e sem armadura pesada, criaturas têm desvantagem em ataques de oportunidade contra você e pode Disparada como ação bônus.' },
              { id: 'lobo', nome: 'Lobo', resumo: 'Enquanto em fúria, seus aliados têm vantagem em ataques corpo a corpo contra inimigos a até 1,5 m de você.' }
            ]
          },
          features: [
            { nivel: 3, nome: 'Vidente Espiritual (Spirit Seeker)', resumo: 'Ganha a habilidade de conjurar Sentido Animal e Falar com Animais como rituais.' },
            { nivel: 3, nome: 'Espírito Totêmico (Totem Spirit)', resumo: 'Escolhe um totem (Urso, Águia ou Lobo) que concede um benefício enquanto você está em fúria.' },
            { nivel: 6, nome: 'Aspecto da Fera (Aspect of the Beast)', resumo: 'Ganha um benefício permanente ligado a um animal totêmico à sua escolha.' },
            { nivel: 10, nome: 'Andarilho Espiritual (Spirit Walker)', resumo: 'Pode conjurar Comunhão com a Natureza como ritual para invocar um espírito guia.' },
            { nivel: 14, nome: 'Sintonia Totêmica (Totemic Attunement)', resumo: 'Ganha uma habilidade adicional poderosa ligada a um totem à sua escolha.' }
          ]
        },
        {
          nivelEscolha: 3, id: 'battlerager', nome: 'Caminho do Battlerager', nomeOriginal: 'Path of the Battlerager', fonte: 'SCAG',
          descricao: 'Um bárbaro anão especializado em armadura cravada de pontas, transformando o próprio corpo em arma.',
          tags: { papel: ['dano', 'tank'], complexidade: 1 },
          proficiencias: { armaduras: ['cravada'] },
          features: [
            { nivel: 3, nome: 'Armadura Cravada de Batalha (Battlerager Armor)', resumo: 'Com armadura cravada, pode fazer um ataque com as pontas como ação bônus (1d4 perfurante); quando agarra um inimigo, causa dano das pontas automaticamente.' },
            { nivel: 6, nome: 'Investida Descuidada (Reckless Abandon)', resumo: 'Quando usa Ataque Descuidado em fúria, ganha PV temporários iguais ao seu modificador de Constituição.' },
            { nivel: 10, nome: 'Bravura do Battlerager (Battlerager Charge)', resumo: 'Pode usar a ação de Disparada como ação bônus enquanto estiver em fúria.' },
            { nivel: 14, nome: 'Represália Espinhosa (Spiked Retribution)', resumo: 'Quando uma criatura a até 1,5 m o atinge em fúria, ela sofre 3 de dano perfurante das suas pontas.' }
          ]
        },
        {
          nivelEscolha: 3, id: 'guardiao-ancestral', nome: 'Caminho do Guardião Ancestral', nomeOriginal: 'Path of the Ancestral Guardian', fonte: 'XGE',
          descricao: 'Um bárbaro protetor cujos ancestrais espirituais atrapalham os inimigos e escudam os aliados.',
          tags: { papel: ['tank', 'controle'], complexidade: 2 },
          features: [
            { nivel: 3, nome: 'Protetores Ancestrais (Ancestral Protectors)', resumo: 'Em fúria, o primeiro alvo que você ataca fica assombrado: tem desvantagem contra outros e causa metade do dano contra outros que não você.' },
            { nivel: 6, nome: 'Escudo Espiritual (Spirit Shield)', resumo: 'Como reação, reduz o dano sofrido por um aliado próximo em 2d6 (aumenta com o nível).' },
            { nivel: 10, nome: 'Consultar os Espíritos (Consult the Spirits)', resumo: 'Pode conjurar Augúrio ou Clarividência sem gastar espaço de magia, usando os espíritos ancestrais.' },
            { nivel: 14, nome: 'Vingança dos Espíritos (Vengeful Ancestors)', resumo: 'Quando o Escudo Espiritual reduz dano, o atacante sofre a quantidade reduzida como dano de força.' }
          ]
        },
        {
          nivelEscolha: 3, id: 'arauto-tempestade', nome: 'Caminho do Arauto da Tempestade', nomeOriginal: 'Path of the Storm Herald', fonte: 'XGE',
          descricao: 'Um bárbaro elemental que emana uma aura de tempestade — deserto, mar ou tundra — enquanto está em fúria.',
          tags: { papel: ['dano', 'suporte'], complexidade: 2 },
          opcoesInternas: {
            categoria: 'auras', rotulo: 'aura de tempestade', escolheQtd: [0, 0, 1],
            opcoes: [
              { id: 'deserto', nome: 'Deserto', resumo: 'Ao entrar em fúria, inimigos a até 3 m sofrem dano de fogo. Foco ofensivo.', dado: 'd6' },
              { id: 'mar', nome: 'Mar', resumo: 'Como reação, atinge uma criatura na aura com dano de relâmpago (salvaguarda para metade). Ataque à distância.', dado: 'd6' },
              { id: 'tundra', nome: 'Tundra', resumo: 'Ao entrar em fúria, aliados na aura ganham PV temporários. Foco defensivo/suporte.' }
            ]
          },
          features: [
            { nivel: 3, nome: 'Aura de Tempestade (Storm Aura)', resumo: 'Escolhe um ambiente (deserto, mar ou tundra) que define o efeito da sua aura de 3 m ao entrar e a cada turno em fúria.' },
            { nivel: 6, nome: 'Alma da Tempestade (Storm Soul)', resumo: 'Ganha resistência a dano ligada ao seu ambiente e um benefício de sobrevivência.' },
            { nivel: 10, nome: 'Manto da Tempestade (Shielding Storm)', resumo: 'Aliados na sua aura ganham a mesma resistência a dano da sua Alma da Tempestade.' },
            { nivel: 14, nome: 'Fúria da Tempestade (Raging Storm)', resumo: 'Sua aura ganha um efeito adicional poderoso ligado ao ambiente escolhido.' }
          ]
        },
        {
          nivelEscolha: 3, id: 'zelota', nome: 'Caminho do Zelota', nomeOriginal: 'Path of the Zealot', fonte: 'XGE',
          descricao: 'Um bárbaro tomado por fervor divino — canaliza dano sagrado e é quase impossível de manter morto.',
          tags: { papel: ['dano'], complexidade: 1 },
          features: [
            { nivel: 3, nome: 'Fúria Divina (Divine Fury)', resumo: 'Em fúria, o primeiro acerto de cada turno causa 1d6 + metade do nível de dano necrótico ou radiante extra.' },
            { nivel: 3, nome: 'Guerreiro Fanático (Warrior of the Gods)', resumo: 'Magias que o trazem de volta à vida (como Revivificar) não precisam de materiais.' },
            { nivel: 6, nome: 'Fervor Fanático (Fanatical Focus)', resumo: 'Uma vez por fúria, pode refazer uma salvaguarda que falhou.' },
            { nivel: 10, nome: 'Presença Zelota (Zealous Presence)', resumo: 'Como ação bônus, concede vantagem em ataques e salvaguardas a até 10 aliados por 1 turno.' },
            { nivel: 14, nome: 'Fúria Além da Morte (Rage Beyond Death)', resumo: 'Em fúria, cair a 0 PV não o derruba — você continua lutando até a fúria acabar.' }
          ]
        },
        {
          nivelEscolha: 3, id: 'fera', nome: 'Caminho da Fera', nomeOriginal: 'Path of the Beast', fonte: 'TCoE',
          descricao: 'Um bárbaro que manifesta armas naturais bestiais — presas, garras ou cauda — ao entrar em fúria.',
          tags: { papel: ['dano'], complexidade: 2 },
          opcoesInternas: {
            categoria: 'armas-naturais', rotulo: 'arma natural', escolheQtd: [0, 0, 1],
            opcoes: [
              { id: 'mordida', nome: 'Mordida', resumo: 'Presas que causam 1d8 perfurante e curam você quando está abaixo de metade dos PV.', dado: 'd8' },
              { id: 'garras', nome: 'Garras', resumo: 'Garras que causam 1d6 cortante e permitem um ataque adicional ao usar a ação de Ataque.', dado: 'd6' },
              { id: 'cauda', nome: 'Cauda', resumo: 'Uma cauda de 1d8 perfurante com alcance de 3 m, usável como reação para +1d8 na CA contra um ataque.', dado: 'd8' }
            ]
          },
          features: [
            { nivel: 3, nome: 'Forma da Fera (Form of the Beast)', resumo: 'Ao entrar em fúria, manifesta uma arma natural à escolha (mordida, garras ou cauda), que pode variar a cada fúria.' },
            { nivel: 6, nome: 'Fúria Bestial (Bestial Soul)', resumo: 'Suas armas naturais contam como mágicas e você ganha adaptações de natação, escalada ou salto.' },
            { nivel: 10, nome: 'Regeneração Infecciosa (Infectious Fury)', resumo: 'Ao acertar com arma natural em fúria, pode forçar o alvo a se atacar ou sofrer dano psíquico.' },
            { nivel: 14, nome: 'Chamado da Caçada (Call the Hunt)', resumo: 'Ao entrar em fúria, concede dano extra a aliados próximos e ganha PV temporários por aliado incluído.' }
          ]
        },
        {
          nivelEscolha: 3, id: 'magia-selvagem', nome: 'Caminho da Magia Selvagem', nomeOriginal: 'Path of Wild Magic', fonte: 'TCoE',
          descricao: 'Um bárbaro cuja fúria desencadeia surtos de magia selvagem imprevisível a cada vez que entra em ira.',
          tags: { papel: ['controle', 'utilidade'], complexidade: 2 },
          opcoesInternas: {
            categoria: 'surtos', rotulo: 'efeitos de surto', escolheQtd: [0, 0, 0],
            opcoes: [
              { id: 'aleatorio', nome: 'Surto Aleatório (d8)', resumo: 'Ao entrar em fúria, role 1d8 numa tabela de efeitos mágicos — dano em área, teleporte, cura de aliados etc. É sempre aleatório, não escolhido.' }
            ]
          },
          features: [
            { nivel: 3, nome: 'Consciência da Magia Selvagem (Magic Awareness)', resumo: 'Como ação, detecta magia e criaturas mágicas num raio de 18 m.' },
            { nivel: 3, nome: 'Magia Selvagem (Wild Surge)', resumo: 'Ao entrar em fúria, role 1d8 numa tabela de efeitos mágicos aleatórios que se manifestam ao seu redor.' },
            { nivel: 6, nome: 'Corrente de Feitiçaria (Bolstering Magic)', resumo: 'Toca um aliado para conceder um bônus mágico em ataques/testes ou recuperar um espaço de magia.' },
            { nivel: 10, nome: 'Fúria Controlada (Unstable Backlash)', resumo: 'Quando sofre dano ou falha em salvaguarda em fúria, pode forçar um novo surto de magia como reação.' },
            { nivel: 14, nome: 'Surto Controlado (Controlled Surge)', resumo: 'Ao rolar na tabela de surto, role dois dados e escolha qual efeito acontece.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'pacote', id: 'aventureiro' }, { cat: 'arma', id: 'azagaia', qtd: 4 }],
        escolhas: [
          { rotulo: 'Arma principal', opcoes: [
            { rotulo: 'um machado grande', itens: [{ cat: 'arma', id: 'machado-grande' }] },
            { rotulo: 'qualquer arma marcial corpo a corpo', itens: [{ escolherArma: { categoria: 'marcial', tipo: 'corpo-a-corpo' } }] }
          ] },
          { rotulo: 'Arma secundária', opcoes: [
            { rotulo: 'duas machadinhas', itens: [{ cat: 'arma', id: 'machadinha', qtd: 2 }] },
            { rotulo: 'qualquer arma simples', itens: [{ escolherArma: { categoria: 'simples' } }] }
          ] }
        ],
        ouroAlternativo: '2d4 × 10 po'
      },
      multiclasse: { requisito: { for: 13 }, requisitoTexto: 'Força 13', conjuradorMulticlasse: null }
    },

    /* ============ BARDO ============ */
    bardo: {
      id: 'bardo', nome: 'Bardo', nomeOriginal: 'Bard', dadoVida: 8,
      descricaoCurta: 'Um artista mágico que inspira aliados, atrapalha inimigos e conjura magias por meio de música e palavras.',
      salvaguardas: ['des', 'car'],
      pericias: { escolhe: 3, de: TODAS_PERICIAS.slice() },
      armaduras: ['leve'],
      armas: ['simples', 'besta de mão', 'espada longa', 'rapieira', 'espada curta'],
      ferramentas: ['três instrumentos musicais à sua escolha'],
      conjuracao: {
        atributo: 'car', progressao: 'completa', preparada: false, inicioNivel: 1,
        truquesConhecidos: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
        magiasConhecidas: [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
        formulaPreparadas: null
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Inspiração de Bardo', nomeOriginal: 'Bardic Inspiration',
          porNivel: 'mod:car', recupera: 'longo',
          nota: 'Usos = modificador de Carisma (mínimo 1). A partir do nível 5 (Fonte de Inspiração), recupera também em descanso curto. O dado é d6, e vira d8 no nível 5, d10 no 10 e d12 no 15.'
        }
      ],
      features: [
        { nivel: 1, nome: 'Conjuração (Spellcasting)', resumo: 'Você conjura magias de bardo usando Carisma. Conhece um número fixo de magias e truques (veja a tabela) e pode usar um instrumento musical como foco.' },
        { nivel: 1, nome: 'Inspiração de Bardo (Bardic Inspiration)', resumo: 'Como ação bônus, dá um dado de inspiração (d6) a uma criatura, que pode somá-lo a um teste, ataque ou salvaguarda nos próximos 10 minutos. O dado cresce com o nível.' },
        { nivel: 2, nome: 'Pau para Toda Obra (Jack of All Trades)', resumo: 'Soma metade do bônus de proficiência (arredondado para baixo) a qualquer teste de atributo que ainda não use seu bônus de proficiência.' },
        { nivel: 2, nome: 'Canção de Descanso (Song of Rest)', resumo: 'Durante um descanso curto, aliados que gastarem Dados de Vida recuperam 1d6 PV extras (d8 no nível 9, d10 no 13, d12 no 17).' },
        { nivel: 3, nome: 'Colégio de Bardo (Bard College)', resumo: 'Você escolhe sua subclasse, que concede características nos níveis 3, 6 e 14.' },
        { nivel: 3, nome: 'Especialização (Expertise)', resumo: 'Escolha 2 perícias em que é proficiente: seu bônus de proficiência é dobrado nelas. Escolhe mais 2 no nível 10.' },
        { nivel: 5, nome: 'Fonte de Inspiração (Font of Inspiration)', resumo: 'Você recupera todos os usos da Inspiração de Bardo também em descansos curtos.' },
        { nivel: 6, nome: 'Contra-Encanto (Countercharm)', resumo: 'Como ação, faz uma apresentação que dá a você e aliados próximos vantagem em salvaguardas contra ser amedrontado ou enfeitiçado.' },
        { nivel: 10, nome: 'Segredos Mágicos (Magical Secrets)', resumo: 'Aprende 2 magias de QUALQUER classe (também nos níveis 14 e 18). Elas contam como magias de bardo.' },
        { nivel: 10, nome: 'Especialização adicional (Expertise)', resumo: 'Escolha mais 2 perícias para dobrar o bônus de proficiência.' },
        { nivel: 20, nome: 'Inspiração Superior (Superior Inspiration)', resumo: 'Ao rolar iniciativa sem nenhum uso de Inspiração de Bardo restante, você recupera 1 uso.' }
      ],
      subclasses: [
        {
          nivelEscolha: 3, id: 'conhecimento', nome: 'Colégio do Conhecimento', nomeOriginal: 'College of Lore', fonte: 'PHB',
          descricao: 'O colégio dos eruditos e sátiros — coleta segredos, corta a confiança dos inimigos com palavras e rouba magias de qualquer classe.',
          tags: { papel: ['suporte', 'controle'], complexidade: 1 },
          features: [
            { nivel: 3, nome: 'Proficiências Adicionais (Bonus Proficiencies)', resumo: 'Você ganha proficiência em 3 perícias à sua escolha.' },
            { nivel: 3, nome: 'Palavras Cortantes (Cutting Words)', resumo: 'Como reação, gasta uma Inspiração de Bardo para SUBTRAIR o dado de um ataque, teste ou dano de um inimigo próximo que possa ouvi-lo.' },
            { nivel: 6, nome: 'Segredos Mágicos Adicionais (Additional Magical Secrets)', resumo: 'Aprende 2 magias de qualquer classe mais cedo (no nível 6).' },
            { nivel: 14, nome: 'Habilidade Incomparável (Peerless Skill)', resumo: 'Pode gastar uma Inspiração de Bardo para somar o dado a um teste de atributo seu.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'armadura', id: 'couro' }, { cat: 'arma', id: 'adaga' }],
        escolhas: [
          { rotulo: 'Arma', opcoes: [
            { rotulo: 'uma rapieira', itens: [{ cat: 'arma', id: 'rapieira' }] },
            { rotulo: 'uma espada longa', itens: [{ cat: 'arma', id: 'espada-longa' }] },
            { rotulo: 'qualquer arma simples', itens: [{ escolherArma: { categoria: 'simples' } }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de diplomata', itens: [{ cat: 'pacote', id: 'diplomata' }] },
            { rotulo: 'um kit de artista', itens: [{ cat: 'pacote', id: 'artista' }] }
          ] },
          { rotulo: 'Instrumento', opcoes: [
            { rotulo: 'um alaúde', itens: [{ cat: 'item', id: 'alaude' }] },
            { rotulo: 'qualquer outro instrumento musical', itens: [{ nome: 'Instrumento musical (à escolha)' }] }
          ] }
        ],
        ouroAlternativo: '5d4 × 10 po'
      },
      multiclasse: { requisito: { car: 13 }, requisitoTexto: 'Carisma 13', conjuradorMulticlasse: 'completo' }
    },

    /* ============ BRUXO ============ */
    bruxo: {
      id: 'bruxo', nome: 'Bruxo', nomeOriginal: 'Warlock', dadoVida: 8,
      descricaoCurta: 'Um conjurador que fez um pacto com uma entidade poderosa e recebe magia em troca — poucos espaços de magia, mas que voltam em descansos curtos.',
      salvaguardas: ['sab', 'car'],
      pericias: { escolhe: 2, de: ['arcanismo', 'enganacao', 'historia', 'intimidacao', 'investigacao', 'natureza', 'religiao'] },
      armaduras: ['leve'],
      armas: ['simples'],
      ferramentas: [],
      conjuracao: {
        atributo: 'car', progressao: 'pacto', preparada: false, inicioNivel: 1,
        truquesConhecidos: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
        magiasConhecidas: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
        formulaPreparadas: null,
        slotsPacto: [
          { slots: 1, circulo: 1 }, { slots: 2, circulo: 1 }, { slots: 2, circulo: 2 }, { slots: 2, circulo: 2 },
          { slots: 2, circulo: 3 }, { slots: 2, circulo: 3 }, { slots: 2, circulo: 4 }, { slots: 2, circulo: 4 },
          { slots: 2, circulo: 5 }, { slots: 2, circulo: 5 }, { slots: 3, circulo: 5 }, { slots: 3, circulo: 5 },
          { slots: 3, circulo: 5 }, { slots: 3, circulo: 5 }, { slots: 3, circulo: 5 }, { slots: 3, circulo: 5 },
          { slots: 4, circulo: 5 }, { slots: 4, circulo: 5 }, { slots: 4, circulo: 5 }, { slots: 4, circulo: 5 }
        ]
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [],
      features: [
        { nivel: 1, nome: 'Patrono Sobrenatural (Otherworldly Patron)', resumo: 'Você escolhe sua subclasse (o ser com quem fez o pacto), que concede características nos níveis 1, 6, 10 e 14.' },
        { nivel: 1, nome: 'Magia de Pacto (Pact Magic)', resumo: 'Você conjura magias usando Carisma. Tem poucos espaços de magia, mas todos do mesmo círculo (o mais alto que pode conjurar) e eles voltam em descansos curtos ou longos.' },
        { nivel: 2, nome: 'Invocações Místicas (Eldritch Invocations)', resumo: 'Você aprende poderes mágicos permanentes chamados invocações (2 no nível 2, chegando a 8 no nível 18). Pode trocar uma ao subir de nível.' },
        { nivel: 3, nome: 'Dádiva do Pacto (Pact Boon)', resumo: 'Seu patrono lhe concede um presente: Pacto da Corrente (um familiar especial), Pacto da Lâmina (uma arma mágica invocável) ou Pacto do Tomo (um grimório com truques extras).' },
        { nivel: 11, nome: 'Arcano Místico — 6º círculo (Mystic Arcanum)', resumo: 'Você aprende uma magia de 6º círculo e pode conjurá-la 1 vez por descanso longo sem gastar espaço de magia.' },
        { nivel: 13, nome: 'Arcano Místico — 7º círculo (Mystic Arcanum)', resumo: 'Uma magia de 7º círculo, 1 vez por descanso longo.' },
        { nivel: 15, nome: 'Arcano Místico — 8º círculo (Mystic Arcanum)', resumo: 'Uma magia de 8º círculo, 1 vez por descanso longo.' },
        { nivel: 17, nome: 'Arcano Místico — 9º círculo (Mystic Arcanum)', resumo: 'Uma magia de 9º círculo, 1 vez por descanso longo.' },
        { nivel: 20, nome: 'Mestre Místico (Eldritch Master)', resumo: 'Uma vez por descanso longo, você pode passar 1 minuto suplicando ao patrono para recuperar todos os espaços de Magia de Pacto.' }
      ],
      subclasses: [
        {
          nivelEscolha: 1, id: 'corruptor', nome: 'O Corruptor', nomeOriginal: 'The Fiend', fonte: 'PHB',
          descricao: 'Um pacto com uma entidade infernal — poder destrutivo, PV temporários a cada abate e resiliência sombria.',
          tags: { papel: ['dano'], complexidade: 1 },
          features: [
            { nivel: 1, nome: 'Bênção do Tinhoso (Dark One\'s Blessing)', resumo: 'Quando você reduz uma criatura hostil a 0 PV, ganha pontos de vida temporários iguais a seu modificador de Carisma + seu nível de bruxo.' },
            { nivel: 6, nome: 'Sorte do Tinhoso (Dark One\'s Own Luck)', resumo: 'Pode somar 1d10 a um teste de atributo ou salvaguarda depois de rolar. 1 uso por descanso curto ou longo.' },
            { nivel: 10, nome: 'Resiliência Infernal (Fiendish Resilience)', resumo: 'Após cada descanso, escolhe um tipo de dano e ganha resistência a ele (exceto dano mágico ou de armas de prata).' },
            { nivel: 14, nome: 'Arremessar Através do Inferno (Hurl Through Hell)', resumo: 'Ao acertar um ataque, pode enviar o alvo aos planos infernais até o fim do seu próximo turno; ele sofre 10d10 de dano psíquico ao voltar. 1 uso por descanso longo.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'armadura', id: 'couro' }, { escolherArma: { categoria: 'simples' } }, { cat: 'arma', id: 'adaga', qtd: 2 }],
        escolhas: [
          { rotulo: 'Arma', opcoes: [
            { rotulo: 'uma besta leve e 20 virotes', itens: [{ cat: 'arma', id: 'besta-leve' }, { cat: 'item', id: 'virotes-20' }] },
            { rotulo: 'qualquer arma simples', itens: [{ escolherArma: { categoria: 'simples' } }] }
          ] },
          { rotulo: 'Foco', opcoes: [
            { rotulo: 'uma bolsa de componentes', itens: [{ cat: 'item', id: 'bolsa-de-componentes' }] },
            { rotulo: 'um foco arcano', itens: [{ cat: 'item', id: 'foco-arcano-cristal' }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de aventureiro (dungeoneer)', itens: [{ cat: 'pacote', id: 'explorador-de-masmorras' }] },
            { rotulo: 'um kit de estudioso', itens: [{ cat: 'pacote', id: 'estudioso' }] }
          ] }
        ],
        ouroAlternativo: '4d4 × 10 po'
      },
      multiclasse: { requisito: { car: 13 }, requisitoTexto: 'Carisma 13', conjuradorMulticlasse: 'pacto' }
    },

    /* ============ CLÉRIGO ============ */
    clerigo: {
      id: 'clerigo', nome: 'Clérigo', nomeOriginal: 'Cleric', dadoVida: 8,
      descricaoCurta: 'Um servo de uma divindade que canaliza poder divino para curar aliados, proteger os fracos e expulsar mortos-vivos.',
      salvaguardas: ['sab', 'car'],
      pericias: { escolhe: 2, de: ['historia', 'intuicao', 'medicina', 'persuasao', 'religiao'] },
      armaduras: ['leve', 'media', 'escudo'],
      armas: ['simples'],
      ferramentas: [],
      conjuracao: {
        atributo: 'sab', progressao: 'completa', preparada: true, inicioNivel: 1,
        truquesConhecidos: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
        magiasConhecidas: null,
        formulaPreparadas: 'mod+nivel'
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Canalizar Divindade', nomeOriginal: 'Channel Divinity',
          porNivel: [0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3],
          recupera: 'curto'
        }
      ],
      features: [
        { nivel: 1, nome: 'Conjuração (Spellcasting)', resumo: 'Você conjura magias de clérigo usando Sabedoria. Tem acesso a toda a lista de clérigo e PREPARA a cada dia um número de magias igual ao modificador de Sabedoria + nível de clérigo.' },
        { nivel: 1, nome: 'Domínio Divino (Divine Domain)', resumo: 'Você escolhe sua subclasse (o domínio do seu deus) já no nível 1, com características nos níveis 1, 2, 6, 8 e 17, além de magias de domínio sempre preparadas.' },
        { nivel: 2, nome: 'Canalizar Divindade: Expulsar Mortos-Vivos (Channel Divinity: Turn Undead)', resumo: 'Como ação, força mortos-vivos próximos a fazer uma salvaguarda de Sabedoria; quem falha foge de você por 1 minuto.' },
        { nivel: 5, nome: 'Destruir Mortos-Vivos (Destroy Undead)', resumo: 'Quando você expulsa mortos-vivos, os de Nível de Desafio 1/2 ou menor são destruídos na hora (o limite sobe: ND 1 no nível 8, ND 2 no 11, ND 3 no 14, ND 4 no 17).' },
        { nivel: 10, nome: 'Intervenção Divina (Divine Intervention)', resumo: 'Como ação, você implora ajuda ao seu deus: role d100; se tirar seu nível de clérigo ou menos, a divindade intervém. Se funcionar, só pode usar de novo após 7 dias; senão, após um descanso longo.' },
        { nivel: 20, nome: 'Intervenção Divina Aprimorada (Divine Intervention Improvement)', resumo: 'Sua Intervenção Divina passa a funcionar automaticamente, sem precisar rolar.' }
      ],
      subclasses: [
        {
          nivelEscolha: 1, id: 'vida', nome: 'Domínio da Vida', nomeOriginal: 'Life Domain', fonte: 'PHB',
          descricao: 'O domínio da cura e da vitalidade — o clérigo curandeiro por excelência, que mantém os aliados de pé.',
          tags: { papel: ['suporte'], complexidade: 1 },
          proficiencias: { armaduras: ['pesada'] },
          magiasBonus: [
            { nivel: 1, magiaIds: ['bencao', 'curar-ferimentos'] },
            { nivel: 3, magiaIds: ['arma-espiritual', 'restauracao-menor'] },
            { nivel: 5, magiaIds: ['farol-da-esperanca', 'revivificar'] }
          ],
          features: [
            { nivel: 1, nome: 'Proficiência Adicional (Bonus Proficiency)', resumo: 'Você ganha proficiência com armaduras pesadas.' },
            { nivel: 1, nome: 'Discípulo da Vida (Disciple of Life)', resumo: 'Suas magias de cura restauram PV adicionais iguais a 2 + o círculo da magia usada.' },
            { nivel: 2, nome: 'Canalizar Divindade: Preservar a Vida (Preserve Life)', resumo: 'Como ação, distribui cura igual a 5 × seu nível de clérigo entre criaturas feridas próximas (sem passar da metade dos PV máximos delas).' },
            { nivel: 6, nome: 'Curandeiro Abençoado (Blessed Healer)', resumo: 'Quando cura outra criatura com magia, você também recupera 2 + o círculo da magia em PV.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano radiante extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Cura Suprema (Supreme Healing)', resumo: 'Quando rolaria dados para curar com magia, use o valor máximo de cada dado em vez de rolar.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'conhecimento', nome: 'Domínio do Conhecimento', nomeOriginal: 'Knowledge Domain', fonte: 'PHB',
          descricao: 'O domínio do saber e dos segredos — proficiências extras, línguas e a capacidade de ler o passado dos objetos.',
          tags: { papel: ['utilidade', 'suporte'], complexidade: 2 },
          proficiencias: { escolhePericias: { qtd: 2, de: ['arcanismo', 'historia', 'natureza', 'religiao'] } },
          magiasBonus: [
            { nivel: 1, magiaIds: ['comando', 'identificar'] },
            { nivel: 3, magiaIds: ['aprimorar-habilidade', 'sugestao'] },
            { nivel: 5, magiaIds: ['dissipar-magia', 'falar-com-os-mortos'] }
          ],
          features: [
            { nivel: 1, nome: 'Bênçãos do Conhecimento (Blessings of Knowledge)', resumo: 'Aprende 2 idiomas e ganha proficiência (com competência dobrada) em duas perícias entre Arcanismo, História, Natureza e Religião.' },
            { nivel: 2, nome: 'Canalizar Divindade: Ler os Pensamentos (Knowledge of the Ages)', resumo: 'Como ação, ganha proficiência em uma perícia ou ferramenta à escolha por 10 minutos.' },
            { nivel: 6, nome: 'Visões do Passado (Read Thoughts)', resumo: 'Concentra-se para invocar visões sobre uma criatura ou objeto próximo, revelando eventos ligados a eles.' },
            { nivel: 8, nome: 'Golpe Potente (Potent Spellcasting)', resumo: 'Adiciona seu modificador de Sabedoria ao dano dos seus truques de clérigo.' },
            { nivel: 17, nome: 'Visões do Passado (Visions of the Past)', resumo: 'Aprofunda a leitura de objetos e locais, revelando sua história recente.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'luz', nome: 'Domínio da Luz', nomeOriginal: 'Light Domain', fonte: 'PHB',
          descricao: 'O domínio do fogo e da radiância — dano ofensivo com chamas e um clarão protetor que atrapalha os ataques inimigos.',
          tags: { papel: ['dano', 'controle'], complexidade: 2 },
          magiasBonus: [
            { nivel: 1, magiaIds: ['maos-flamejantes', 'medo'] },
            { nivel: 3, magiaIds: ['raio-ardente', 'cegueira-surdez'] },
            { nivel: 5, magiaIds: ['bola-de-fogo', 'luz-do-dia'] }
          ],
          features: [
            { nivel: 1, nome: 'Truque Adicional (Bonus Cantrip)', resumo: 'Você aprende o truque Luz.' },
            { nivel: 1, nome: 'Clarão Protetor (Warding Flare)', resumo: 'Quando é atacado, pode usar a reação para impor desvantagem no ataque (usos = modificador de Sabedoria por descanso longo).' },
            { nivel: 2, nome: 'Canalizar Divindade: Radiância do Amanhecer (Radiance of the Dawn)', resumo: 'Dissipa escuridão mágica próxima e causa 2d10 + nível de clérigo de dano radiante aos inimigos ao redor (metade se passarem na salvaguarda).' },
            { nivel: 6, nome: 'Clarão Protetor Aprimorado (Improved Flare)', resumo: 'Pode usar o Clarão Protetor para proteger também outras criaturas próximas, não só a si mesmo.' },
            { nivel: 8, nome: 'Golpe Potente (Potent Spellcasting)', resumo: 'Adiciona seu modificador de Sabedoria ao dano dos seus truques de clérigo.' },
            { nivel: 17, nome: 'Coroa da Luz (Corona of Light)', resumo: 'Emite luz solar por 1 minuto; inimigos na área têm desvantagem em salvaguardas contra magias que causam dano de fogo ou radiante.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'natureza', nome: 'Domínio da Natureza', nomeOriginal: 'Nature Domain', fonte: 'PHB',
          descricao: 'O domínio dos deuses da natureza — proficiências marciais, um truque de druida e controle sobre plantas e feras.',
          tags: { papel: ['suporte', 'controle'], complexidade: 2 },
          proficiencias: { armaduras: ['pesada'], escolhePericias: { qtd: 1, de: ['adestrar-animais', 'natureza', 'sobrevivencia'] } },
          magiasBonus: [
            { nivel: 1, magiaIds: ['curar-ferimentos', 'onda-trovejante'] },
            { nivel: 3, magiaIds: ['aprimorar-habilidade', 'protecao-contra-veneno'] },
            { nivel: 5, magiaIds: ['luz-do-dia', 'relampago'] }
          ],
          features: [
            { nivel: 1, nome: 'Acólito da Natureza (Acolyte of Nature)', resumo: 'Aprende um truque de druida e ganha proficiência numa perícia entre Adestrar Animais, Natureza e Sobrevivência.' },
            { nivel: 1, nome: 'Proficiência Adicional (Bonus Proficiency)', resumo: 'Você ganha proficiência com armaduras pesadas.' },
            { nivel: 2, nome: 'Canalizar Divindade: Encantar Animais e Plantas (Charm Animals and Plants)', resumo: 'Encanta feras e plantas próximas que falhem numa salvaguarda de Sabedoria por 1 minuto.' },
            { nivel: 6, nome: 'Dádiva da Terra (Dampen Elements)', resumo: 'Como reação, concede resistência a dano de ácido, frio, fogo, relâmpago ou trovão a uma criatura atingida.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano frio, fogo ou relâmpago extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Mestre da Natureza (Master of Nature)', resumo: 'Pode comandar as criaturas encantadas por Canalizar Divindade como ação bônus.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'tempestade', nome: 'Domínio da Tempestade', nomeOriginal: 'Tempest Domain', fonte: 'PHB',
          descricao: 'O domínio do trovão e do relâmpago — o clérigo mais ofensivo, que troca dano com quem o atinge e maximiza magias elementais.',
          tags: { papel: ['dano'], complexidade: 1 },
          proficiencias: { armaduras: ['pesada'], armas: ['marciais'] },
          magiasBonus: [
            { nivel: 1, magiaIds: ['maos-flamejantes', 'onda-trovejante'] },
            { nivel: 3, magiaIds: ['rajada-de-vento', 'estilhacar'] },
            { nivel: 5, magiaIds: ['chama-continua', 'relampago'] }
          ],
          features: [
            { nivel: 1, nome: 'Proficiência Adicional (Bonus Proficiency)', resumo: 'Você ganha proficiência com armaduras pesadas e armas marciais.' },
            { nivel: 1, nome: 'Ira Trovejante (Wrath of the Storm)', resumo: 'Quando uma criatura próxima o atinge, pode usar a reação para causar 2d8 de dano de relâmpago ou trovão (metade na salvaguarda). Usos = modificador de Sabedoria.' },
            { nivel: 2, nome: 'Canalizar Divindade: Destruição Destrutiva (Destructive Wrath)', resumo: 'Ao causar dano de relâmpago ou trovão, use o valor máximo dos dados em vez de rolar.' },
            { nivel: 6, nome: 'Golpe Trovejante (Thunderbolt Strike)', resumo: 'Quando causa dano de relâmpago a uma criatura Grande ou menor, pode empurrá-la 3 metros.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano de trovão extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Avatar da Tempestade (Stormborn)', resumo: 'Você ganha velocidade de voo igual ao seu deslocamento em terreno aberto.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'trapaca', nome: 'Domínio da Trapaça', nomeOriginal: 'Trickery Domain', fonte: 'PHB',
          descricao: 'O domínio da ilusão e do engano — furtividade, bênçãos trapaceiras e uma duplicata ilusória para confundir inimigos.',
          tags: { papel: ['controle', 'utilidade'], complexidade: 2 },
          magiasBonus: [
            { nivel: 1, magiaIds: ['enfeiticar-pessoa', 'disfarcar-se'] },
            { nivel: 3, magiaIds: ['imagem-espelhada', 'passo-nebuloso'] },
            { nivel: 5, magiaIds: ['dissipar-magia', 'nuvem-de-nevoa'] }
          ],
          features: [
            { nivel: 1, nome: 'Bênção do Trapaceiro (Blessing of the Trickster)', resumo: 'Toca uma criatura para dar-lhe vantagem em testes de Furtividade por 1 hora.' },
            { nivel: 2, nome: 'Canalizar Divindade: Invocar Duplicata (Invoke Duplicity)', resumo: 'Cria uma ilusão perfeita de si mesmo por 1 minuto; pode conjurar magias como se estivesse na posição dela e ganha vantagem quando ambos flanqueiam um alvo.' },
            { nivel: 6, nome: 'Manto das Sombras (Cloak of Shadows)', resumo: 'Canalizar Divindade: torna-se invisível até o fim do próximo turno.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano venenoso extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Trapaceiro Aprimorado (Improved Duplicity)', resumo: 'Sua Invocar Duplicata cria até quatro duplicatas simultâneas.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'guerra', nome: 'Domínio da Guerra', nomeOriginal: 'War Domain', fonte: 'PHB',
          descricao: 'O domínio do combate — o clérigo mais marcial, com ataques extras, bônus de acerto e a fúria dos deuses da batalha.',
          tags: { papel: ['dano'], complexidade: 1 },
          proficiencias: { armaduras: ['pesada'], armas: ['marciais'] },
          recursos: [
            { nome: 'Sacerdote de Guerra', nomeOriginal: 'War Priest', porNivel: 'mod:sab', recupera: 'longo' }
          ],
          magiasBonus: [
            { nivel: 1, magiaIds: ['escudo-da-fe', 'perdicao'] },
            { nivel: 3, magiaIds: ['arma-magica', 'arma-espiritual'] },
            { nivel: 5, magiaIds: ['corcel-fantasma', 'protecao-contra-energia'] }
          ],
          features: [
            { nivel: 1, nome: 'Proficiência Adicional (Bonus Proficiency)', resumo: 'Você ganha proficiência com armaduras pesadas e armas marciais.' },
            { nivel: 1, nome: 'Sacerdote de Guerra (War Priest)', resumo: 'Quando ataca com o Ataque (ação), pode fazer um ataque com arma adicional como ação bônus. Usos = modificador de Sabedoria por descanso longo.' },
            { nivel: 2, nome: 'Canalizar Divindade: Fúria Guiada (Guided Strike)', resumo: 'Concede +10 a uma jogada de ataque sua (ou de outra criatura, no nível 8).' },
            { nivel: 6, nome: 'Canalizar Divindade: Bênção do Deus da Guerra (War God\'s Blessing)', resumo: 'Como reação, concede +10 ao ataque de uma criatura próxima gastando Canalizar Divindade.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano extra do tipo da arma (2d8 no nível 14).' },
            { nivel: 17, nome: 'Avatar da Batalha (Avatar of Battle)', resumo: 'Ganha resistência a dano de concussão, cortante e perfurante de armas não mágicas.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'morte', nome: 'Domínio da Morte', nomeOriginal: 'Death Domain', fonte: 'DMG',
          descricao: 'O domínio da morte e da necromancia — um clérigo sombrio (opção de vilão) que canaliza energia necrótica e ataca duas vezes com truques.',
          tags: { papel: ['dano'], complexidade: 2 },
          proficiencias: { armas: ['marciais'] },
          magiasBonus: [
            { nivel: 1, magiaIds: ['infligir-ferimentos', 'raio-guiador'] },
            { nivel: 3, magiaIds: ['cegueira-surdez', 'raio-de-enfraquecimento'] },
            { nivel: 5, magiaIds: ['animar-mortos', 'toque-vampirico'] }
          ],
          features: [
            { nivel: 1, nome: 'Toque Ceifador (Reaper)', resumo: 'Aprende um truque de necromancia; quando conjura um truque de necromancia que mira só uma criatura, pode mirar duas adjacentes.' },
            { nivel: 2, nome: 'Canalizar Divindade: Toque da Morte (Touch of Death)', resumo: 'Ao atingir com ataque corpo a corpo, causa dano necrótico extra igual a 5 + o dobro do nível de clérigo.' },
            { nivel: 6, nome: 'Ceifador Inevitável (Inescapable Destruction)', resumo: 'Suas magias e recursos que causam dano necrótico ignoram resistência a necrótico.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano necrótico extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Ceifador Aprimorado (Improved Reaper)', resumo: 'Quando conjura uma magia de necromancia de círculo 1 a 5 que mira só uma criatura, pode mirar duas.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'arcano', nome: 'Domínio Arcano', nomeOriginal: 'Arcana Domain', fonte: 'SCAG',
          descricao: 'O domínio da magia arcana — o único clérigo com truques de mago, especialista em dissipar e combater criaturas mágicas.',
          tags: { papel: ['controle', 'utilidade'], complexidade: 2 },
          proficiencias: { escolheTruques: { qtd: 2, de: 'mago' } },
          magiasBonus: [
            { nivel: 1, magiaIds: ['detectar-magia', 'misseis-magicos'] },
            { nivel: 3, magiaIds: ['imagem-espelhada', 'borrao'] },
            { nivel: 5, magiaIds: ['contramagica', 'dissipar-magia'] }
          ],
          features: [
            { nivel: 1, nome: 'Iniciado Arcano (Arcane Initiate)', resumo: 'Aprende 2 truques da lista de mago e ganha proficiência em Arcanismo.' },
            { nivel: 2, nome: 'Canalizar Divindade: Expulsar o Arcano (Arcane Abjuration)', resumo: 'Expulsa uma criatura celestial, elemental, feérica ou infernal, forçando-a a fugir de você.' },
            { nivel: 6, nome: 'Resistência Espiritual (Spell Breaker)', resumo: 'Quando cura um aliado, também pode encerrar uma magia de círculo igual ou inferior afetando-o.' },
            { nivel: 8, nome: 'Golpe Potente (Potent Spellcasting)', resumo: 'Adiciona seu modificador de Sabedoria ao dano dos seus truques de clérigo.' },
            { nivel: 17, nome: 'Domínio Arcano (Arcane Mastery)', resumo: 'Adiciona magias de mago de círculos 6, 7, 8 e 9 à sua lista de magias de clérigo.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'forja', nome: 'Domínio da Forja', nomeOriginal: 'Forge Domain', fonte: 'XGE',
          descricao: 'O domínio da metalurgia — um clérigo resistente que abençoa armas e armaduras e cria itens mágicos.',
          tags: { papel: ['tank', 'suporte'], complexidade: 2 },
          proficiencias: { armaduras: ['pesada'], ferramentas: ['ferramentas-de-ferreiro'] },
          magiasBonus: [
            { nivel: 1, magiaIds: ['identificar', 'protecao-contra-veneno'] },
            { nivel: 3, magiaIds: ['esfera-flamejante', 'arma-magica'] },
            { nivel: 5, magiaIds: ['protecao-contra-energia', 'chama-continua'] }
          ],
          features: [
            { nivel: 1, nome: 'Bênção do Ferreiro (Blessing of the Forge)', resumo: 'Após um descanso longo, encanta uma arma ou armadura não mágica que toca: ela passa a dar +1 até você usar de novo.' },
            { nivel: 2, nome: 'Canalizar Divindade: Bênção da Fornalha (Artisan\'s Blessing)', resumo: 'Cria ritualisticamente um item simples de metal (arma, armadura não mágica ou objeto) em 1 hora.' },
            { nivel: 6, nome: 'Alma da Forja (Soul of the Forge)', resumo: '+1 de CA ao usar armadura pesada e resistência a dano de fogo.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano de fogo extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Santo da Forja (Saint of Forge and Fire)', resumo: 'Imune a dano de fogo e, com armadura pesada, resistência a concussão, cortante e perfurante de armas não mágicas.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'tumulo', nome: 'Domínio do Túmulo', nomeOriginal: 'Grave Domain', fonte: 'XGE',
          descricao: 'O domínio da fronteira entre vida e morte — protege os moribundos, amplifica dano contra feridos e nega curas inimigas.',
          tags: { papel: ['suporte', 'controle'], complexidade: 2 },
          magiasBonus: [
            { nivel: 1, magiaIds: ['infligir-ferimentos', 'raio-guiador'] },
            { nivel: 3, magiaIds: ['acalmar-emocoes', 'aprimorar-habilidade'] },
            { nivel: 5, magiaIds: ['animar-mortos', 'revivificar'] }
          ],
          features: [
            { nivel: 1, nome: 'Olhar do Túmulo (Circle of Mortality)', resumo: 'Cura o máximo possível em criaturas com 0 PV; aprende o truque Poupar os Moribundos com alcance estendido.' },
            { nivel: 1, nome: 'Sentença do Ceifador (Eyes of the Grave)', resumo: 'Detecta mortos-vivos num raio de 18 metros (usos = modificador de Sabedoria).' },
            { nivel: 2, nome: 'Canalizar Divindade: Caminho para a Tumba (Path to the Grave)', resumo: 'Marca uma criatura: o próximo ataque contra ela tem vulnerabilidade a todo o dano.' },
            { nivel: 6, nome: 'Sentinela da Morte (Sentinel at Death\'s Door)', resumo: 'Como reação, transforma um acerto crítico contra você ou um aliado próximo em acerto normal.' },
            { nivel: 8, nome: 'Golpe Potente (Potent Spellcasting)', resumo: 'Adiciona seu modificador de Sabedoria ao dano dos seus truques de clérigo.' },
            { nivel: 17, nome: 'Guardião das Almas (Keeper of Souls)', resumo: 'Quando um inimigo morre perto de você, um aliado próximo recupera PV.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'ordem', nome: 'Domínio da Ordem', nomeOriginal: 'Order Domain', fonte: 'GGtR/TCoE',
          descricao: 'O domínio da lei e da disciplina — comanda aliados a atacar e transforma suas curas e encantamentos em ações táticas.',
          tags: { papel: ['suporte', 'controle'], complexidade: 2 },
          proficiencias: { armaduras: ['pesada'], escolhePericias: { qtd: 1, de: ['intimidacao', 'persuasao'] } },
          magiasBonus: [
            { nivel: 1, magiaIds: ['comando', 'heroismo'] },
            { nivel: 3, magiaIds: ['imobilizar-pessoa', 'zona-da-verdade'] },
            { nivel: 5, magiaIds: ['palavra-curativa-em-massa', 'lentidao'] }
          ],
          features: [
            { nivel: 1, nome: 'Voz de Autoridade (Voice of Authority)', resumo: 'Quando conjura uma magia de círculo 1+ em um aliado, ele pode usar a reação para atacar uma criatura à sua escolha.' },
            { nivel: 2, nome: 'Canalizar Divindade: Ordem Comandante (Order\'s Demand)', resumo: 'Como ação, força inimigos próximos a se curvarem: falham numa salvaguarda de Sabedoria ou ficam enfeitiçados por você por 1 minuto.' },
            { nivel: 6, nome: 'Golpe da Ordem (Embodiment of the Law)', resumo: 'Pode conjurar magias de encantamento como ação bônus (usos = modificador de Sabedoria).' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano psíquico extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Autoridade Suprema (Order\'s Wrath)', resumo: 'Ao acertar com Golpe Divino, o alvo fica vulnerável ao próximo ataque de um aliado.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'paz', nome: 'Domínio da Paz', nomeOriginal: 'Peace Domain', fonte: 'TCoE',
          descricao: 'O domínio da união e da harmonia — cria vínculos entre aliados que compartilham proteção e mobilidade.',
          tags: { papel: ['suporte'], complexidade: 2 },
          proficiencias: { escolhePericias: { qtd: 1, de: ['intuicao', 'atuacao', 'persuasao'] } },
          magiasBonus: [
            { nivel: 1, magiaIds: ['ajuda', 'santuario'] },
            { nivel: 3, magiaIds: ['acalmar-emocoes', 'aprimorar-habilidade'] },
            { nivel: 5, magiaIds: ['farol-da-esperanca', 'dissipar-magia'] }
          ],
          features: [
            { nivel: 1, nome: 'Vínculo do Emissário (Emboldening Bond)', resumo: 'Une até modificador de Sabedoria + 1 criaturas por vínculo mágico; quando uma faz um ataque, teste ou salvaguarda e outra está por perto, pode somar 1d4.' },
            { nivel: 2, nome: 'Canalizar Divindade: Bênção Balsâmica (Balm of Peace)', resumo: 'Move-se sem provocar ataques e cura cada criatura por onde passa (cura = 2d6 + modificador de Sabedoria).' },
            { nivel: 6, nome: 'Guardião Protetor (Protective Bond)', resumo: 'Criaturas ligadas pelo vínculo podem usar a reação para teleportar até um aliado atingido e tomar o dano no lugar dele.' },
            { nivel: 8, nome: 'Golpe Potente (Potent Spellcasting)', resumo: 'Adiciona seu modificador de Sabedoria ao dano dos seus truques de clérigo.' },
            { nivel: 17, nome: 'Expansão da Paz (Expansive Bond)', resumo: 'Os benefícios do vínculo funcionam a distâncias maiores e concedem resistência a dano.' }
          ]
        },
        {
          nivelEscolha: 1, id: 'crepusculo', nome: 'Domínio do Crepúsculo', nomeOriginal: 'Twilight Domain', fonte: 'TCoE',
          descricao: 'O domínio da fronteira entre luz e escuridão — visão no escuro superior, PV temporários em área e proteção contra medo e encantamento.',
          tags: { papel: ['suporte', 'tank'], complexidade: 3 },
          proficiencias: { armaduras: ['pesada'], armas: ['marciais'] },
          modificadores: { sentidos: ['visão no escuro 90 m'] },
          magiasBonus: [
            { nivel: 1, magiaIds: ['farol-da-esperanca', 'sono'] },
            { nivel: 3, magiaIds: ['aprimorar-habilidade', 'passos-longos'] },
            { nivel: 5, magiaIds: ['aura-magica-do-arcanista', 'protecao-contra-energia'] }
          ],
          features: [
            { nivel: 1, nome: 'Olhos da Noite (Eyes of Night)', resumo: 'Ganha visão no escuro de 90 metros e pode compartilhá-la com aliados próximos.' },
            { nivel: 1, nome: 'Bênção do Vigia (Vigilant Blessing)', resumo: 'Como ação, concede vantagem na próxima iniciativa a uma criatura (ou a si mesmo).' },
            { nivel: 2, nome: 'Canalizar Divindade: Santuário Crepuscular (Twilight Sanctuary)', resumo: 'Cria uma esfera de 9 metros por 1 minuto; a cada turno, aliados ali ganham 1d6 + nível de clérigo de PV temporários ou têm um efeito de medo/encantamento encerrado.' },
            { nivel: 6, nome: 'Passos das Sombras (Steps of Night)', resumo: 'Na penumbra ou escuridão, pode usar ação bônus para ganhar velocidade de voo por 1 minuto.' },
            { nivel: 8, nome: 'Golpe Divino (Divine Strike)', resumo: 'Uma vez por turno, seus ataques com arma causam 1d8 de dano radiante extra (2d8 no nível 14).' },
            { nivel: 17, nome: 'Salvaguarda Crepuscular (Twilight Shroud)', resumo: 'Aliados dentro do Santuário Crepuscular ganham meia cobertura.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'armadura', id: 'escudo' }, { cat: 'item', id: 'simbolo-sagrado-amuleto' }],
        escolhas: [
          { rotulo: 'Arma', opcoes: [
            { rotulo: 'uma maça', itens: [{ cat: 'arma', id: 'maca' }] },
            { rotulo: 'um martelo de guerra', aviso: 'se proficiente', itens: [{ cat: 'arma', id: 'martelo-de-guerra' }] }
          ] },
          { rotulo: 'Armadura', opcoes: [
            { rotulo: 'brunea (scale mail)', itens: [{ cat: 'armadura', id: 'brunea' }] },
            { rotulo: 'armadura de couro', itens: [{ cat: 'armadura', id: 'couro' }] },
            { rotulo: 'cota de malha', aviso: 'se proficiente', itens: [{ cat: 'armadura', id: 'cota-de-malha' }] }
          ] },
          { rotulo: 'Arma à distância', opcoes: [
            { rotulo: 'uma besta leve e 20 virotes', itens: [{ cat: 'arma', id: 'besta-leve' }, { cat: 'item', id: 'virotes-20' }] },
            { rotulo: 'qualquer arma simples', itens: [{ escolherArma: { categoria: 'simples' } }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de sacerdote', itens: [{ cat: 'pacote', id: 'sacerdote' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '5d4 × 10 po'
      },
      multiclasse: { requisito: { sab: 13 }, requisitoTexto: 'Sabedoria 13', conjuradorMulticlasse: 'completo' }
    },

    /* ============ DRUIDA ============ */
    druida: {
      id: 'druida', nome: 'Druida', nomeOriginal: 'Druid', dadoVida: 8,
      descricaoCurta: 'Um guardião da natureza que conjura magias das forças naturais e pode se transformar em animais.',
      salvaguardas: ['int', 'sab'],
      pericias: { escolhe: 2, de: ['adestrar-animais', 'arcanismo', 'intuicao', 'medicina', 'natureza', 'percepcao', 'religiao', 'sobrevivencia'] },
      armaduras: ['leve', 'media', 'escudo'],
      armas: ['clava', 'adaga', 'dardo', 'azagaia', 'maça', 'bordão', 'cimitarra', 'foice', 'funda', 'lança'],
      ferramentas: ['kit de herbalismo'],
      notaArmadura: 'Druidas não vestem armaduras nem usam escudos feitos de metal.',
      conjuracao: {
        atributo: 'sab', progressao: 'completa', preparada: true, inicioNivel: 1,
        truquesConhecidos: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
        magiasConhecidas: null,
        formulaPreparadas: 'mod+nivel'
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Forma Selvagem', nomeOriginal: 'Wild Shape',
          porNivel: [0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 'ilimitado'],
          recupera: 'curto'
        }
      ],
      features: [
        { nivel: 1, nome: 'Druídico (Druidic)', resumo: 'Você conhece o idioma secreto dos druidas e pode deixar mensagens ocultas que só outros druidas percebem.' },
        { nivel: 1, nome: 'Conjuração (Spellcasting)', resumo: 'Você conjura magias de druida usando Sabedoria. PREPARA a cada dia um número de magias igual ao modificador de Sabedoria + nível de druida.' },
        { nivel: 2, nome: 'Forma Selvagem (Wild Shape)', resumo: 'Como ação, você se transforma em uma besta que já tenha visto (2 usos por descanso curto/longo). No nível 2: ND máx 1/4, sem nadar/voar; nível 4: ND 1/2 e pode nadar; nível 8: ND 1 e pode voar.' },
        { nivel: 2, nome: 'Círculo Druídico (Druid Circle)', resumo: 'Você escolhe sua subclasse, que concede características nos níveis 2, 6, 10 e 14.' },
        { nivel: 18, nome: 'Corpo Atemporal (Timeless Body)', resumo: 'Você envelhece 10 vezes mais devagar.' },
        { nivel: 18, nome: 'Magias de Fera (Beast Spells)', resumo: 'Você pode conjurar muitas de suas magias de druida mesmo transformado em besta.' },
        { nivel: 20, nome: 'Arquidruida (Archdruid)', resumo: 'Usos ilimitados de Forma Selvagem e pode ignorar componentes verbais, somáticos e materiais sem custo das magias de druida.' }
      ],
      subclasses: [
        {
          nivelEscolha: 2, id: 'terra', nome: 'Círculo da Terra', nomeOriginal: 'Circle of the Land', fonte: 'PHB',
          descricao: 'O druida místico ligado a uma paisagem — recupera magia em descansos curtos e ganha magias do seu terreno.',
          tags: { papel: ['suporte', 'utilidade'], complexidade: 2 },
          features: [
            { nivel: 2, nome: 'Truque Adicional (Bonus Cantrip)', resumo: 'Você aprende um truque de druida adicional.' },
            { nivel: 2, nome: 'Recuperação Natural (Natural Recovery)', resumo: 'Uma vez por dia, em um descanso curto, recupera espaços de magia cuja soma de círculos seja até metade do seu nível de druida (arredondado para cima), nenhum de 6º círculo ou maior.' },
            { nivel: 3, nome: 'Magias de Círculo (Circle Spells)', resumo: 'Você escolhe um tipo de terreno (ártico, deserto, floresta, pântano, etc.) e ganha magias extras sempre preparadas nos níveis 3, 5, 7 e 9.' },
            { nivel: 6, nome: 'Andarilho da Terra (Land\'s Stride)', resumo: 'Terreno difícil não mágico não reduz seu movimento, e plantas não mágicas não o ferem. Vantagem em salvaguardas contra plantas mágicas.' },
            { nivel: 10, nome: 'Proteção da Natureza (Nature\'s Ward)', resumo: 'Você não pode ser enfeitiçado ou amedrontado por elementais e fadas, e é imune a veneno e doenças.' },
            { nivel: 14, nome: 'Santuário da Natureza (Nature\'s Sanctuary)', resumo: 'Bestas e plantas hesitam em atacá-lo: precisam passar em uma salvaguarda de Sabedoria para conseguir.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'armadura', id: 'couro' }, { cat: 'pacote', id: 'aventureiro' }, { cat: 'item', id: 'foco-druidico' }],
        escolhas: [
          { rotulo: 'Escudo ou arma', opcoes: [
            { rotulo: 'um escudo de madeira', itens: [{ cat: 'armadura', id: 'escudo' }] },
            { rotulo: 'qualquer arma simples', itens: [{ escolherArma: { categoria: 'simples' } }] }
          ] },
          { rotulo: 'Arma', opcoes: [
            { rotulo: 'uma cimitarra', itens: [{ cat: 'arma', id: 'cimitarra' }] },
            { rotulo: 'qualquer arma simples corpo a corpo', itens: [{ escolherArma: { categoria: 'simples', tipo: 'corpo-a-corpo' } }] }
          ] }
        ],
        ouroAlternativo: '2d4 × 10 po'
      },
      multiclasse: { requisito: { sab: 13 }, requisitoTexto: 'Sabedoria 13', conjuradorMulticlasse: 'completo' }
    },

    /* ============ FEITICEIRO ============ */
    feiticeiro: {
      id: 'feiticeiro', nome: 'Feiticeiro', nomeOriginal: 'Sorcerer', dadoVida: 6,
      descricaoCurta: 'Um conjurador que nasceu com magia no sangue e a molda com Pontos de Feitiçaria e Metamagia.',
      salvaguardas: ['con', 'car'],
      pericias: { escolhe: 2, de: ['arcanismo', 'enganacao', 'intimidacao', 'intuicao', 'persuasao', 'religiao'] },
      armaduras: [],
      armas: ['adaga', 'dardo', 'funda', 'bordão', 'besta leve'],
      ferramentas: [],
      conjuracao: {
        atributo: 'car', progressao: 'completa', preparada: false, inicioNivel: 1,
        truquesConhecidos: [4, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
        magiasConhecidas: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
        formulaPreparadas: null
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Pontos de Feitiçaria', nomeOriginal: 'Sorcery Points',
          porNivel: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
          recupera: 'longo'
        }
      ],
      features: [
        { nivel: 1, nome: 'Conjuração (Spellcasting)', resumo: 'Você conjura magias de feiticeiro usando Carisma. Conhece um número fixo de magias e truques (veja a tabela).' },
        { nivel: 1, nome: 'Origem de Feitiçaria (Sorcerous Origin)', resumo: 'Você escolhe sua subclasse (a fonte do seu poder inato) já no nível 1, com características nos níveis 1, 6, 14 e 18.' },
        { nivel: 2, nome: 'Fonte de Magia (Font of Magic)', resumo: 'Você ganha Pontos de Feitiçaria (iguais ao seu nível) e pode convertê-los em espaços de magia e vice-versa.' },
        { nivel: 3, nome: 'Metamagia (Metamagic)', resumo: 'Você aprende 2 opções para modificar magias gastando Pontos de Feitiçaria (ex.: Magia Distante, Magia Acelerada, Magia Sutil). Aprende outra no nível 10 e outra no 17.' },
        { nivel: 20, nome: 'Restauração de Feitiçaria (Sorcerous Restoration)', resumo: 'Você recupera 4 Pontos de Feitiçaria ao terminar um descanso curto.' }
      ],
      subclasses: [
        {
          nivelEscolha: 1, id: 'draconica', nome: 'Linhagem Dracônica', nomeOriginal: 'Draconic Bloodline', fonte: 'PHB',
          descricao: 'Sangue de dragão nas veias — mais PV, pele resistente como escamas e afinidade elemental com seu ancestral.',
          tags: { papel: ['dano', 'tank'], complexidade: 2 },
          features: [
            { nivel: 1, nome: 'Ancestral Dracônico (Dragon Ancestor)', resumo: 'Você escolhe um tipo de dragão como ancestral, fala Dracônico e dobra o bônus de proficiência em testes de Carisma com dragões.' },
            { nivel: 1, nome: 'Resiliência Dracônica (Draconic Resilience)', resumo: 'Seus PV máximos aumentam em 1 por nível de feiticeiro e, sem armadura, sua CA é 13 + modificador de Destreza.' },
            { nivel: 6, nome: 'Afinidade Elemental (Elemental Affinity)', resumo: 'Ao conjurar uma magia com o tipo de dano do seu ancestral, soma o modificador de Carisma a uma rolagem de dano dela; pode gastar 1 Ponto de Feitiçaria para ganhar resistência a esse dano por 1 hora.' },
            { nivel: 14, nome: 'Asas de Dragão (Dragon Wings)', resumo: 'Você pode manifestar asas e ganhar deslocamento de voo igual ao seu deslocamento normal.' },
            { nivel: 18, nome: 'Presença Dracônica (Draconic Presence)', resumo: 'Gastando 5 Pontos de Feitiçaria, projeta uma aura de temor ou fascínio por 1 minuto (salvaguarda de Sabedoria anula).' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'arma', id: 'adaga', qtd: 2 }],
        escolhas: [
          { rotulo: 'Arma', opcoes: [
            { rotulo: 'uma besta leve e 20 virotes', itens: [{ cat: 'arma', id: 'besta-leve' }, { cat: 'item', id: 'virotes-20' }] },
            { rotulo: 'qualquer arma simples', itens: [{ escolherArma: { categoria: 'simples' } }] }
          ] },
          { rotulo: 'Foco', opcoes: [
            { rotulo: 'uma bolsa de componentes', itens: [{ cat: 'item', id: 'bolsa-de-componentes' }] },
            { rotulo: 'um foco arcano', itens: [{ cat: 'item', id: 'foco-arcano-cristal' }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de aventureiro (dungeoneer)', itens: [{ cat: 'pacote', id: 'explorador-de-masmorras' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '3d4 × 10 po'
      },
      multiclasse: { requisito: { car: 13 }, requisitoTexto: 'Carisma 13', conjuradorMulticlasse: 'completo' }
    },

    /* ============ GUERREIRO ============ */
    guerreiro: {
      id: 'guerreiro', nome: 'Guerreiro', nomeOriginal: 'Fighter', dadoVida: 10,
      descricaoCurta: 'Um mestre do combate com qualquer arma e armadura, versátil e resistente — a melhor escolha para quem quer lutar bem de forma simples.',
      salvaguardas: ['for', 'con'],
      pericias: { escolhe: 2, de: ['acrobacia', 'adestrar-animais', 'atletismo', 'historia', 'intimidacao', 'intuicao', 'percepcao', 'sobrevivencia'] },
      armaduras: ['leve', 'media', 'pesada', 'escudo'],
      armas: ['simples', 'marciais'],
      ferramentas: [],
      conjuracao: null,
      asiNiveis: [4, 6, 8, 12, 14, 16, 19],
      recursos: [
        {
          nome: 'Retomar o Fôlego', nomeOriginal: 'Second Wind',
          porNivel: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          recupera: 'curto'
        },
        {
          nome: 'Surto de Ação', nomeOriginal: 'Action Surge',
          porNivel: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2],
          recupera: 'curto'
        },
        {
          nome: 'Indomável', nomeOriginal: 'Indomitable',
          porNivel: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3],
          recupera: 'longo'
        }
      ],
      features: [
        { nivel: 1, nome: 'Estilo de Luta (Fighting Style)', resumo: 'Você escolhe uma especialidade de combate, como Arquearia (+2 em ataques à distância), Defesa (+1 CA), Duelismo (+2 de dano com arma em uma mão), Combate com Armas Grandes, Proteção ou Combate com Duas Armas.' },
        { nivel: 1, nome: 'Retomar o Fôlego (Second Wind)', resumo: 'Como ação bônus, você se cura em 1d10 + nível de guerreiro. 1 uso por descanso curto ou longo.' },
        { nivel: 2, nome: 'Surto de Ação (Action Surge)', resumo: 'Uma vez por descanso curto ou longo, você faz uma AÇÃO adicional no seu turno (2 usos a partir do nível 17, mas só 1 por turno).' },
        { nivel: 3, nome: 'Arquétipo Marcial (Martial Archetype)', resumo: 'Você escolhe sua subclasse, que concede características nos níveis 3, 7, 10, 15 e 18.' },
        { nivel: 5, nome: 'Ataque Extra (Extra Attack)', resumo: 'Quando usa a ação de Ataque, você ataca duas vezes em vez de uma.' },
        { nivel: 9, nome: 'Indomável (Indomitable)', resumo: 'Você pode rolar novamente uma salvaguarda que falhou (deve usar o novo resultado). 1 uso por descanso longo (2 no nível 13, 3 no 17).' },
        { nivel: 11, nome: 'Ataque Extra (2)', resumo: 'Você passa a atacar três vezes com a ação de Ataque.' },
        { nivel: 20, nome: 'Ataque Extra (3)', resumo: 'Você passa a atacar quatro vezes com a ação de Ataque.' }
      ],
      subclasses: [
        {
          nivelEscolha: 3, id: 'campeao', nome: 'Campeão', nomeOriginal: 'Champion', fonte: 'PHB',
          descricao: 'A excelência física pura — críticos em 19-20, atleta notável e regeneração. Simples e letal.',
          tags: { papel: ['dano'], complexidade: 1 },
          features: [
            { nivel: 3, nome: 'Crítico Aprimorado (Improved Critical)', resumo: 'Seus ataques com arma causam acerto crítico com 19 ou 20 no d20.' },
            { nivel: 7, nome: 'Atleta Notável (Remarkable Athlete)', resumo: 'Soma metade do bônus de proficiência a testes de Força, Destreza e Constituição sem proficiência, e seus saltos com corrida ficam mais longos.' },
            { nivel: 10, nome: 'Estilo de Luta Adicional (Additional Fighting Style)', resumo: 'Você escolhe um segundo Estilo de Luta.' },
            { nivel: 15, nome: 'Crítico Superior (Superior Critical)', resumo: 'Seus ataques com arma causam acerto crítico com 18, 19 ou 20 no d20.' },
            { nivel: 18, nome: 'Sobrevivente (Survivor)', resumo: 'No início de cada turno seu, se estiver com metade dos PV ou menos (e acima de 0), recupera 5 + modificador de Constituição em PV.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [],
        escolhas: [
          { rotulo: 'Armadura', opcoes: [
            { rotulo: 'cota de malha', itens: [{ cat: 'armadura', id: 'cota-de-malha' }] },
            { rotulo: 'armadura de couro, arco longo e 20 flechas', itens: [{ cat: 'armadura', id: 'couro' }, { cat: 'arma', id: 'arco-longo' }, { cat: 'item', id: 'flechas-20' }] }
          ] },
          { rotulo: 'Arma principal', opcoes: [
            { rotulo: 'uma arma marcial e um escudo', itens: [{ escolherArma: { categoria: 'marcial' } }, { cat: 'armadura', id: 'escudo' }] },
            { rotulo: 'duas armas marciais', itens: [{ escolherArma: { categoria: 'marcial', qtd: 2 } }] }
          ] },
          { rotulo: 'Arma secundária', opcoes: [
            { rotulo: 'uma besta leve e 20 virotes', itens: [{ cat: 'arma', id: 'besta-leve' }, { cat: 'item', id: 'virotes-20' }] },
            { rotulo: 'duas machadinhas', itens: [{ cat: 'arma', id: 'machadinha', qtd: 2 }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de aventureiro (dungeoneer)', itens: [{ cat: 'pacote', id: 'explorador-de-masmorras' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '5d4 × 10 po'
      },
      multiclasse: {
        requisito: { ou: [{ for: 13 }, { des: 13 }] },
        requisitoTexto: 'Força 13 ou Destreza 13',
        conjuradorMulticlasse: null
      }
    },

    /* ============ LADINO ============ */
    ladino: {
      id: 'ladino', nome: 'Ladino', nomeOriginal: 'Rogue', dadoVida: 8,
      descricaoCurta: 'Um especialista furtivo e habilidoso que causa dano enorme com ataques precisos quando o inimigo está distraído.',
      salvaguardas: ['des', 'int'],
      pericias: { escolhe: 4, de: ['acrobacia', 'atletismo', 'atuacao', 'enganacao', 'furtividade', 'intimidacao', 'intuicao', 'investigacao', 'percepcao', 'persuasao', 'prestidigitacao'] },
      armaduras: ['leve'],
      armas: ['simples', 'besta de mão', 'espada longa', 'rapieira', 'espada curta'],
      ferramentas: ['ferramentas de ladrão'],
      conjuracao: null,
      asiNiveis: [4, 8, 10, 12, 16, 19],
      recursos: [],
      features: [
        { nivel: 1, nome: 'Especialização (Expertise)', resumo: 'Escolha 2 proficiências entre perícias ou ferramentas de ladrão: o bônus de proficiência é dobrado nelas. Escolhe mais 2 no nível 6.' },
        { nivel: 1, nome: 'Ataque Furtivo (Sneak Attack)', resumo: 'Uma vez por turno, causa dano extra (1d6, subindo 1d6 a cada 2 níveis, até 10d6 no nível 19) quando ataca com vantagem — ou quando um aliado está ao lado do alvo — usando arma com acuidade ou à distância.' },
        { nivel: 1, nome: 'Gíria de Ladrão (Thieves\' Cant)', resumo: 'Você conhece o código secreto (falado e em sinais) do submundo do crime.' },
        { nivel: 2, nome: 'Ação Ardilosa (Cunning Action)', resumo: 'Em cada turno, pode usar uma ação bônus para Disparar, Desengajar ou Esconder-se.' },
        { nivel: 3, nome: 'Arquétipo de Ladino (Roguish Archetype)', resumo: 'Você escolhe sua subclasse, que concede características nos níveis 3, 9, 13 e 17.' },
        { nivel: 5, nome: 'Esquiva Sobrenatural (Uncanny Dodge)', resumo: 'Como reação, reduz pela metade o dano de um ataque que você possa ver.' },
        { nivel: 7, nome: 'Evasão (Evasion)', resumo: 'Em efeitos com salvaguarda de Destreza para metade do dano, você não sofre dano se passar e sofre só metade se falhar.' },
        { nivel: 11, nome: 'Talento Confiável (Reliable Talent)', resumo: 'Em testes de perícia com proficiência, qualquer resultado de 9 ou menos no d20 conta como 10.' },
        { nivel: 14, nome: 'Sentido Cego (Blindsense)', resumo: 'Se puder ouvir, você sabe onde estão criaturas escondidas ou invisíveis a até 3 metros.' },
        { nivel: 15, nome: 'Mente Escorregadia (Slippery Mind)', resumo: 'Você ganha proficiência em salvaguardas de Sabedoria.' },
        { nivel: 18, nome: 'Elusivo (Elusive)', resumo: 'Nenhum ataque tem vantagem contra você enquanto você não estiver incapacitado.' },
        { nivel: 20, nome: 'Golpe de Sorte (Stroke of Luck)', resumo: 'Uma vez por descanso curto ou longo, transforma um ataque errado em acerto, ou um teste de atributo falho em 20 natural.' }
      ],
      subclasses: [
        {
          nivelEscolha: 3, id: 'ladrao', nome: 'Ladrão', nomeOriginal: 'Thief', fonte: 'PHB',
          descricao: 'O especialista clássico em furto e agilidade — mãos rápidas, escaladas de segundo andar e uso de itens mágicos alheios.',
          tags: { papel: ['utilidade', 'mobilidade'], complexidade: 1 },
          features: [
            { nivel: 3, nome: 'Mãos Rápidas (Fast Hands)', resumo: 'Sua Ação Ardilosa também permite usar Prestidigitação, ferramentas de ladrão ou a ação Usar um Objeto como ação bônus.' },
            { nivel: 3, nome: 'Trabalho no Segundo Andar (Second-Story Work)', resumo: 'Você escala sem gastar movimento extra e seus saltos com corrida ficam mais longos.' },
            { nivel: 9, nome: 'Furtividade Suprema (Supreme Sneak)', resumo: 'Vantagem em testes de Furtividade se você se mover no máximo metade do seu deslocamento no turno.' },
            { nivel: 13, nome: 'Usar Dispositivo Mágico (Use Magic Device)', resumo: 'Você ignora requisitos de classe, raça e nível para usar itens mágicos.' },
            { nivel: 17, nome: 'Reflexos de Ladrão (Thief\'s Reflexes)', resumo: 'Você joga dois turnos na primeira rodada de combate: um na sua iniciativa e outro na sua iniciativa menos 10.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'armadura', id: 'couro' }, { cat: 'arma', id: 'adaga', qtd: 2 }, { cat: 'item', id: 'ferramentas-de-ladrao' }],
        escolhas: [
          { rotulo: 'Arma principal', opcoes: [
            { rotulo: 'uma rapieira', itens: [{ cat: 'arma', id: 'rapieira' }] },
            { rotulo: 'uma espada curta', itens: [{ cat: 'arma', id: 'espada-curta' }] }
          ] },
          { rotulo: 'Arma secundária', opcoes: [
            { rotulo: 'um arco curto e aljava com 20 flechas', itens: [{ cat: 'arma', id: 'arco-curto' }, { cat: 'item', id: 'aljava' }, { cat: 'item', id: 'flechas-20' }] },
            { rotulo: 'uma espada curta', itens: [{ cat: 'arma', id: 'espada-curta' }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de assaltante', itens: [{ cat: 'pacote', id: 'assaltante' }] },
            { rotulo: 'um kit de aventureiro (dungeoneer)', itens: [{ cat: 'pacote', id: 'explorador-de-masmorras' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '4d4 × 10 po'
      },
      multiclasse: { requisito: { des: 13 }, requisitoTexto: 'Destreza 13', conjuradorMulticlasse: null }
    },

    /* ============ MAGO ============ */
    mago: {
      id: 'mago', nome: 'Mago', nomeOriginal: 'Wizard', dadoVida: 6,
      descricaoCurta: 'Um estudioso da magia arcana que registra magias em um grimório e tem a maior variedade de magias do jogo.',
      salvaguardas: ['int', 'sab'],
      pericias: { escolhe: 2, de: ['arcanismo', 'historia', 'intuicao', 'investigacao', 'medicina', 'religiao'] },
      armaduras: [],
      armas: ['adaga', 'dardo', 'funda', 'bordão', 'besta leve'],
      ferramentas: [],
      conjuracao: {
        atributo: 'int', progressao: 'completa', preparada: true, inicioNivel: 1,
        truquesConhecidos: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
        // Grimório: 6 magias no nv1 + 2 por nível ganho (6+2×(nv−1)) — o limite do que o mago "conhece".
        magiasConhecidas: [6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44],
        formulaPreparadas: 'mod+nivel',
        notaGrimorio: 'O mago prepara magias a partir do seu grimório: começa com 6 magias de 1º círculo e copia 2 novas a cada nível de mago (além de magias encontradas no mundo).'
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Recuperação Arcana', nomeOriginal: 'Arcane Recovery',
          porNivel: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          recupera: 'longo',
          nota: '1 vez por dia, em um descanso curto, recupera espaços de magia cuja soma de círculos seja até metade do nível de mago (arredondado para cima), nenhum de 6º círculo ou maior.'
        }
      ],
      features: [
        { nivel: 1, nome: 'Conjuração (Spellcasting)', resumo: 'Você conjura magias de mago usando Inteligência. PREPARA a cada dia, a partir do seu grimório, um número de magias igual ao modificador de Inteligência + nível de mago.' },
        { nivel: 1, nome: 'Recuperação Arcana (Arcane Recovery)', resumo: 'Uma vez por dia, ao terminar um descanso curto, recupera espaços de magia gastos (soma de círculos até metade do nível de mago, arredondado para cima; nenhum de 6º ou maior).' },
        { nivel: 2, nome: 'Tradição Arcana (Arcane Tradition)', resumo: 'Você escolhe sua subclasse (uma escola de magia), que concede características nos níveis 2, 6, 10 e 14.' },
        { nivel: 18, nome: 'Maestria em Magia (Spell Mastery)', resumo: 'Escolha uma magia de 1º e uma de 2º círculo do grimório: você pode conjurá-las à vontade, sem gastar espaços de magia.' },
        { nivel: 20, nome: 'Magias Assinatura (Signature Spells)', resumo: 'Escolha duas magias de 3º círculo: ficam sempre preparadas e cada uma pode ser conjurada 1 vez sem gastar espaço, por descanso curto ou longo.' }
      ],
      subclasses: [
        {
          nivelEscolha: 2, id: 'evocacao', nome: 'Escola de Evocação', nomeOriginal: 'School of Evocation', fonte: 'PHB',
          descricao: 'O mago artilheiro — esculpe explosões para poupar aliados e potencializa truques e magias de dano.',
          tags: { papel: ['dano'], complexidade: 2 },
          features: [
            { nivel: 2, nome: 'Sábio de Evocação (Evocation Savant)', resumo: 'Copiar magias de evocação para o grimório custa metade do ouro e do tempo.' },
            { nivel: 2, nome: 'Esculpir Magias (Sculpt Spells)', resumo: 'Ao conjurar uma evocação, você cria bolsões de segurança: aliados escolhidos passam automaticamente na salvaguarda e não sofrem dano.' },
            { nivel: 6, nome: 'Truque Potente (Potent Cantrip)', resumo: 'Criaturas que passam na salvaguarda contra seus truques ainda sofrem metade do dano.' },
            { nivel: 10, nome: 'Evocação Aprimorada (Empowered Evocation)', resumo: 'Soma seu modificador de Inteligência a uma rolagem de dano de magias de evocação de mago.' },
            { nivel: 14, nome: 'Sobrecarga (Overchannel)', resumo: 'Uma magia de 1º a 5º círculo causa dano máximo. Usar mais de uma vez entre descansos longos causa dano necrótico crescente em você.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'item', id: 'grimorio' }],
        escolhas: [
          { rotulo: 'Arma', opcoes: [
            { rotulo: 'um bordão', itens: [{ cat: 'arma', id: 'bordao' }] },
            { rotulo: 'uma adaga', itens: [{ cat: 'arma', id: 'adaga' }] }
          ] },
          { rotulo: 'Foco', opcoes: [
            { rotulo: 'uma bolsa de componentes', itens: [{ cat: 'item', id: 'bolsa-de-componentes' }] },
            { rotulo: 'um foco arcano', itens: [{ cat: 'item', id: 'foco-arcano-cristal' }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de estudioso', itens: [{ cat: 'pacote', id: 'estudioso' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '4d4 × 10 po'
      },
      multiclasse: { requisito: { int: 13 }, requisitoTexto: 'Inteligência 13', conjuradorMulticlasse: 'completo' }
    },

    /* ============ MONGE ============ */
    monge: {
      id: 'monge', nome: 'Monge', nomeOriginal: 'Monk', dadoVida: 8,
      descricaoCurta: 'Um artista marcial ágil que luta sem armadura, usando os punhos e a energia interior (ki) para golpes rápidos e acrobacias.',
      salvaguardas: ['for', 'des'],
      pericias: { escolhe: 2, de: ['acrobacia', 'atletismo', 'furtividade', 'historia', 'intuicao', 'religiao'] },
      armaduras: [],
      armas: ['simples', 'espada curta'],
      ferramentas: ['uma ferramenta de artesão ou um instrumento musical à sua escolha'],
      conjuracao: null,
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Ki', nomeOriginal: 'Ki',
          porNivel: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
          recupera: 'curto'
        }
      ],
      features: [
        { nivel: 1, nome: 'Defesa sem Armadura (Unarmored Defense)', resumo: 'Sem armadura e sem escudo, sua CA é 10 + modificador de Destreza + modificador de Sabedoria.' },
        { nivel: 1, nome: 'Artes Marciais (Martial Arts)', resumo: 'Com ataques desarmados e armas de monge, pode usar Destreza no lugar de Força, o dado de dano é d4 (d6 no nível 5, d8 no 11, d10 no 17) e você pode fazer um ataque desarmado como ação bônus após atacar.' },
        { nivel: 2, nome: 'Ki', resumo: 'Você ganha pontos de ki (iguais ao seu nível de monge) para usar Rajada de Golpes (2 ataques desarmados como ação bônus), Defesa Paciente (Esquivar como ação bônus) e Passo do Vento (Disparar/Desengajar como ação bônus).' },
        { nivel: 2, nome: 'Movimento sem Armadura (Unarmored Movement)', resumo: 'Sem armadura, seu deslocamento aumenta em 3 m (aumenta mais nos níveis 6, 10, 14 e 18, até +9 m). No nível 9, você pode correr por paredes e sobre líquidos.' },
        { nivel: 3, nome: 'Tradição Monástica (Monastic Tradition)', resumo: 'Você escolhe sua subclasse, que concede características nos níveis 3, 6, 11 e 17.' },
        { nivel: 3, nome: 'Defletir Projéteis (Deflect Missiles)', resumo: 'Como reação, reduz o dano de um ataque à distância com arma em 1d10 + Destreza + nível de monge; se reduzir a 0, pode gastar 1 ki para devolver o projétil.' },
        { nivel: 4, nome: 'Queda Lenta (Slow Fall)', resumo: 'Como reação, reduz o dano de queda em 5 × seu nível de monge.' },
        { nivel: 5, nome: 'Ataque Extra (Extra Attack)', resumo: 'Quando usa a ação de Ataque, você ataca duas vezes em vez de uma.' },
        { nivel: 5, nome: 'Golpe Atordoante (Stunning Strike)', resumo: 'Ao acertar um ataque corpo a corpo, pode gastar 1 ki para tentar atordoar o alvo até o fim do seu próximo turno (salvaguarda de Constituição anula).' },
        { nivel: 6, nome: 'Golpes com Ki (Ki-Empowered Strikes)', resumo: 'Seus ataques desarmados contam como mágicos para superar resistências e imunidades.' },
        { nivel: 7, nome: 'Evasão (Evasion)', resumo: 'Em efeitos com salvaguarda de Destreza para metade do dano, você não sofre dano se passar e sofre só metade se falhar.' },
        { nivel: 7, nome: 'Quietude Mental (Stillness of Mind)', resumo: 'Você pode usar uma ação para encerrar um efeito que o deixe enfeitiçado ou amedrontado.' },
        { nivel: 10, nome: 'Pureza Corporal (Purity of Body)', resumo: 'Você fica imune a doenças e a veneno.' },
        { nivel: 13, nome: 'Língua do Sol e da Lua (Tongue of the Sun and Moon)', resumo: 'Você entende todos os idiomas falados, e qualquer criatura que entenda algum idioma entende você.' },
        { nivel: 14, nome: 'Alma de Diamante (Diamond Soul)', resumo: 'Você ganha proficiência em TODAS as salvaguardas e pode gastar 1 ki para rolar novamente uma salvaguarda que falhou.' },
        { nivel: 15, nome: 'Corpo Atemporal (Timeless Body)', resumo: 'Você não sofre os efeitos da velhice, não pode ser envelhecido magicamente e não precisa de comida nem água.' },
        { nivel: 18, nome: 'Corpo Vazio (Empty Body)', resumo: 'Gastando 4 ki, fica invisível por 1 minuto com resistência a quase todos os danos; gastando 8 ki, conjura projeção astral em si mesmo.' },
        { nivel: 20, nome: 'Perfeição Pessoal (Perfect Self)', resumo: 'Ao rolar iniciativa sem pontos de ki, você recupera 4 pontos.' }
      ],
      subclasses: [
        {
          nivelEscolha: 3, id: 'mao-aberta', nome: 'Caminho da Mão Aberta', nomeOriginal: 'Way of the Open Hand', fonte: 'PHB',
          descricao: 'A arte marcial em estado puro — rajadas que derrubam, empurram e negam reações, culminando na Palma Vibrante.',
          tags: { papel: ['dano', 'controle'], complexidade: 2 },
          features: [
            { nivel: 3, nome: 'Técnica da Mão Aberta (Open Hand Technique)', resumo: 'Ao acertar com a Rajada de Golpes, pode derrubar o alvo, empurrá-lo 4,5 m ou impedi-lo de usar reações até o fim do seu próximo turno.' },
            { nivel: 6, nome: 'Integridade Corporal (Wholeness of Body)', resumo: 'Como ação, você se cura em 3 × seu nível de monge. 1 uso por descanso longo.' },
            { nivel: 11, nome: 'Tranquilidade (Tranquility)', resumo: 'Ao fim de um descanso longo, você fica sob um efeito de santuário: criaturas precisam passar em uma salvaguarda para conseguir atacá-lo.' },
            { nivel: 17, nome: 'Palma Vibrante (Quivering Palm)', resumo: 'Gastando 3 ki ao acertar um ataque desarmado, planta vibrações letais: ao usar uma ação depois, o alvo faz salvaguarda de Constituição ou cai a 0 PV (sofre 10d10 necrótico se passar).' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'arma', id: 'dardo', qtd: 10 }],
        escolhas: [
          { rotulo: 'Arma', opcoes: [
            { rotulo: 'uma espada curta', itens: [{ cat: 'arma', id: 'espada-curta' }] },
            { rotulo: 'qualquer arma simples', itens: [{ escolherArma: { categoria: 'simples' } }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de aventureiro (dungeoneer)', itens: [{ cat: 'pacote', id: 'explorador-de-masmorras' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '5d4 po'
      },
      multiclasse: { requisito: { des: 13, sab: 13 }, requisitoTexto: 'Destreza 13 e Sabedoria 13', conjuradorMulticlasse: null }
    },

    /* ============ PALADINO ============ */
    paladino: {
      id: 'paladino', nome: 'Paladino', nomeOriginal: 'Paladin', dadoVida: 10,
      descricaoCurta: 'Um guerreiro sagrado preso a um juramento, que combina combate pesado, curas e explosões de dano divino.',
      salvaguardas: ['sab', 'car'],
      pericias: { escolhe: 2, de: ['atletismo', 'intimidacao', 'intuicao', 'medicina', 'persuasao', 'religiao'] },
      armaduras: ['leve', 'media', 'pesada', 'escudo'],
      armas: ['simples', 'marciais'],
      ferramentas: [],
      conjuracao: {
        atributo: 'car', progressao: 'meia', preparada: true, inicioNivel: 2,
        truquesConhecidos: null,
        magiasConhecidas: null,
        formulaPreparadas: 'mod+nivel/2'
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [
        {
          nome: 'Cura pelas Mãos', nomeOriginal: 'Lay on Hands',
          porNivel: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100],
          recupera: 'longo',
          nota: 'Reserva de pontos de cura igual a 5 × nível de paladino. Gastar 5 pontos também pode curar uma doença ou neutralizar um veneno.'
        },
        {
          nome: 'Sentido Divino', nomeOriginal: 'Divine Sense',
          porNivel: 'mod:car+1', recupera: 'longo',
          nota: 'Usos por descanso longo = 1 + modificador de Carisma.'
        },
        {
          nome: 'Canalizar Divindade', nomeOriginal: 'Channel Divinity',
          porNivel: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
          recupera: 'curto',
          nota: 'Concedida pelo Juramento Sagrado no nível 3.'
        }
      ],
      features: [
        { nivel: 1, nome: 'Sentido Divino (Divine Sense)', resumo: 'Como ação, detecta celestiais, corruptores (demônios/diabos) e mortos-vivos a até 18 m, além de locais consagrados ou profanados.' },
        { nivel: 1, nome: 'Cura pelas Mãos (Lay on Hands)', resumo: 'Você tem uma reserva de cura de 5 × seu nível de paladino. Com uma ação e um toque, restaura PV dessa reserva, ou gasta 5 pontos para curar doença/veneno.' },
        { nivel: 2, nome: 'Estilo de Luta (Fighting Style)', resumo: 'Escolha uma especialidade: Defesa (+1 CA), Duelismo (+2 de dano com arma em uma mão), Combate com Armas Grandes ou Proteção.' },
        { nivel: 2, nome: 'Conjuração (Spellcasting)', resumo: 'Você conjura magias de paladino usando Carisma. PREPARA magias iguais a modificador de Carisma + metade do nível de paladino (arredondado para baixo).' },
        { nivel: 2, nome: 'Destruição Divina (Divine Smite)', resumo: 'Ao acertar um ataque corpo a corpo com arma, pode gastar um espaço de magia para causar 2d8 de dano radiante extra (+1d8 por círculo acima do 1º, máx. 5d8; +1d8 contra mortos-vivos e corruptores).' },
        { nivel: 3, nome: 'Saúde Divina (Divine Health)', resumo: 'Você fica imune a doenças.' },
        { nivel: 3, nome: 'Juramento Sagrado (Sacred Oath)', resumo: 'Você escolhe sua subclasse (seu juramento), com características nos níveis 3, 7, 15 e 20, magias de juramento sempre preparadas e opções de Canalizar Divindade.' },
        { nivel: 5, nome: 'Ataque Extra (Extra Attack)', resumo: 'Quando usa a ação de Ataque, você ataca duas vezes em vez de uma.' },
        { nivel: 6, nome: 'Aura de Proteção (Aura of Protection)', resumo: 'Você e aliados a até 3 m somam seu modificador de Carisma (mín. +1) em todas as salvaguardas. A aura cresce para 9 m no nível 18.' },
        { nivel: 10, nome: 'Aura de Coragem (Aura of Courage)', resumo: 'Você e aliados a até 3 m (9 m no nível 18) não podem ser amedrontados enquanto você estiver consciente.' },
        { nivel: 11, nome: 'Destruição Divina Aprimorada (Improved Divine Smite)', resumo: 'Todos os seus acertos corpo a corpo com arma causam 1d8 de dano radiante extra.' },
        { nivel: 14, nome: 'Toque Purificador (Cleansing Touch)', resumo: 'Como ação, encerra uma magia em você ou em uma criatura tocada. Usos = modificador de Carisma por descanso longo.' }
      ],
      subclasses: [
        {
          nivelEscolha: 3, id: 'devocao', nome: 'Juramento de Devoção', nomeOriginal: 'Oath of Devotion', fonte: 'PHB',
          descricao: 'O cavaleiro ideal — arma sagrada imbuída de Carisma, proteção contra encantamento e pureza contra o mal.',
          tags: { papel: ['tank', 'suporte'], complexidade: 1 },
          features: [
            { nivel: 3, nome: 'Canalizar Divindade: Arma Sagrada (Sacred Weapon)', resumo: 'Por 1 minuto, soma o modificador de Carisma aos ataques com uma arma, que também emite luz e conta como mágica.' },
            { nivel: 3, nome: 'Canalizar Divindade: Expulsar o Profano (Turn the Unholy)', resumo: 'Força corruptores e mortos-vivos próximos a fazer uma salvaguarda de Sabedoria ou fugir de você por 1 minuto.' },
            { nivel: 7, nome: 'Aura de Devoção (Aura of Devotion)', resumo: 'Você e aliados a até 3 m (9 m no nível 18) não podem ser enfeitiçados enquanto você estiver consciente.' },
            { nivel: 15, nome: 'Pureza de Espírito (Purity of Spirit)', resumo: 'Você fica permanentemente sob o efeito da magia proteção contra o bem e o mal.' },
            { nivel: 20, nome: 'Nimbo Sagrado (Holy Nimbus)', resumo: 'Como ação, emana luz solar por 1 minuto: inimigos próximos sofrem dano radiante e você tem vantagem em salvaguardas contra magias de corruptores e mortos-vivos. 1 uso por descanso longo.' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'armadura', id: 'cota-de-malha' }, { cat: 'item', id: 'simbolo-sagrado-amuleto' }],
        escolhas: [
          { rotulo: 'Arma principal', opcoes: [
            { rotulo: 'uma arma marcial e um escudo', itens: [{ escolherArma: { categoria: 'marcial' } }, { cat: 'armadura', id: 'escudo' }] },
            { rotulo: 'duas armas marciais', itens: [{ escolherArma: { categoria: 'marcial', qtd: 2 } }] }
          ] },
          { rotulo: 'Arma secundária', opcoes: [
            { rotulo: 'cinco azagaias', itens: [{ cat: 'arma', id: 'azagaia', qtd: 5 }] },
            { rotulo: 'qualquer arma simples corpo a corpo', itens: [{ escolherArma: { categoria: 'simples', tipo: 'corpo-a-corpo' } }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de sacerdote', itens: [{ cat: 'pacote', id: 'sacerdote' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '5d4 × 10 po'
      },
      multiclasse: { requisito: { for: 13, car: 13 }, requisitoTexto: 'Força 13 e Carisma 13', conjuradorMulticlasse: 'meio' }
    },

    /* ============ PATRULHEIRO ============ */
    patrulheiro: {
      id: 'patrulheiro', nome: 'Patrulheiro', nomeOriginal: 'Ranger', dadoVida: 10,
      descricaoCurta: 'Um caçador e rastreador dos ermos que combina combate (geralmente com arco) com magias da natureza.',
      salvaguardas: ['for', 'des'],
      pericias: { escolhe: 3, de: ['adestrar-animais', 'atletismo', 'furtividade', 'intuicao', 'investigacao', 'natureza', 'percepcao', 'sobrevivencia'] },
      armaduras: ['leve', 'media', 'escudo'],
      armas: ['simples', 'marciais'],
      ferramentas: [],
      conjuracao: {
        atributo: 'sab', progressao: 'meia', preparada: false, inicioNivel: 2,
        truquesConhecidos: null,
        magiasConhecidas: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11],
        formulaPreparadas: null
      },
      asiNiveis: [4, 8, 12, 16, 19],
      recursos: [],
      features: [
        { nivel: 1, nome: 'Inimigo Favorito (Favored Enemy)', resumo: 'Escolha um tipo de criatura (ou duas raças de humanoides): vantagem em Sobrevivência para rastreá-las e em testes de Inteligência para lembrar informações sobre elas. Escolhe outro nos níveis 6 e 14.' },
        { nivel: 1, nome: 'Explorador Natural (Natural Explorer)', resumo: 'Escolha um tipo de terreno favorito: você e seu grupo viajam melhor nele (sem se perder, mais furtivos, encontram mais comida). Escolhe outro nos níveis 6 e 10.' },
        { nivel: 2, nome: 'Estilo de Luta (Fighting Style)', resumo: 'Escolha uma especialidade: Arquearia (+2 em ataques à distância), Defesa (+1 CA), Duelismo ou Combate com Duas Armas.' },
        { nivel: 2, nome: 'Conjuração (Spellcasting)', resumo: 'Você conjura magias de patrulheiro usando Sabedoria. Conhece um número fixo de magias (veja a tabela) e não tem truques.' },
        { nivel: 3, nome: 'Arquétipo de Patrulheiro (Ranger Archetype)', resumo: 'Você escolhe sua subclasse, que concede características nos níveis 3, 7, 11 e 15.' },
        { nivel: 3, nome: 'Consciência Primitiva (Primeval Awareness)', resumo: 'Gastando um espaço de magia, sente por 1 minuto/círculo se há aberrações, celestiais, dragões, elementais, fadas, corruptores ou mortos-vivos a até 1,5 km (9 km no terreno favorito).' },
        { nivel: 5, nome: 'Ataque Extra (Extra Attack)', resumo: 'Quando usa a ação de Ataque, você ataca duas vezes em vez de uma.' },
        { nivel: 8, nome: 'Andarilho da Terra (Land\'s Stride)', resumo: 'Terreno difícil não mágico não reduz seu movimento, e plantas não mágicas não o ferem. Vantagem em salvaguardas contra plantas mágicas.' },
        { nivel: 10, nome: 'Esconder-se à Plena Vista (Hide in Plain Sight)', resumo: 'Gastando 1 minuto se camuflando, ganha +10 em Furtividade enquanto ficar parado contra uma superfície.' },
        { nivel: 14, nome: 'Desaparecer (Vanish)', resumo: 'Você pode se Esconder como ação bônus e não pode ser rastreado por meios não mágicos, a menos que queira.' },
        { nivel: 18, nome: 'Sentidos Selvagens (Feral Senses)', resumo: 'Você pode atacar criaturas invisíveis sem desvantagem e sabe onde estão criaturas invisíveis a até 9 m.' },
        { nivel: 20, nome: 'Matador de Inimigos (Foe Slayer)', resumo: 'Uma vez por turno, soma seu modificador de Sabedoria a um ataque ou dano contra um dos seus inimigos favoritos.' }
      ],
      subclasses: [
        {
          nivelEscolha: 3, id: 'cacador', nome: 'Caçador', nomeOriginal: 'Hunter', fonte: 'PHB',
          descricao: 'O predador versátil — escolhe táticas de caça contra hordas ou colossos e defesas contra multiataques.',
          tags: { papel: ['dano'], complexidade: 2 },
          features: [
            { nivel: 3, nome: 'Presa do Caçador (Hunter\'s Prey)', resumo: 'Escolha uma opção: Matador de Colossos (+1d8 de dano contra alvos feridos, 1x/turno), Destruidor de Gigantes ou Quebrador de Hordas (ataque extra contra outra criatura adjacente).' },
            { nivel: 7, nome: 'Táticas Defensivas (Defensive Tactics)', resumo: 'Escolha uma opção: Fuga da Horda, Defesa contra Múltiplos Ataques (+4 CA contra ataques seguintes da mesma criatura no turno) ou Vontade de Aço (vantagem contra medo).' },
            { nivel: 11, nome: 'Ataque Múltiplo (Multiattack)', resumo: 'Escolha uma opção: Saraivada (ataque à distância contra todas as criaturas em uma área) ou Ataque em Turbilhão (ataque corpo a corpo contra todas as criaturas ao alcance).' },
            { nivel: 15, nome: 'Defesa Superior do Caçador (Superior Hunter\'s Defense)', resumo: 'Escolha uma opção: Evasão, Ficar Contra a Maré ou Esquiva Sobrenatural (reação para reduzir o dano de um ataque pela metade).' }
          ]
        }
      ],
      equipInicial: {
        fixo: [{ cat: 'arma', id: 'arco-longo' }, { cat: 'item', id: 'aljava' }, { cat: 'item', id: 'flechas-20' }],
        escolhas: [
          { rotulo: 'Armadura', opcoes: [
            { rotulo: 'brunea (scale mail)', itens: [{ cat: 'armadura', id: 'brunea' }] },
            { rotulo: 'armadura de couro', itens: [{ cat: 'armadura', id: 'couro' }] }
          ] },
          { rotulo: 'Armas', opcoes: [
            { rotulo: 'duas espadas curtas', itens: [{ cat: 'arma', id: 'espada-curta', qtd: 2 }] },
            { rotulo: 'duas armas simples corpo a corpo', itens: [{ escolherArma: { categoria: 'simples', tipo: 'corpo-a-corpo', qtd: 2 } }] }
          ] },
          { rotulo: 'Pacote', opcoes: [
            { rotulo: 'um kit de aventureiro (dungeoneer)', itens: [{ cat: 'pacote', id: 'explorador-de-masmorras' }] },
            { rotulo: 'um kit de explorador', itens: [{ cat: 'pacote', id: 'aventureiro' }] }
          ] }
        ],
        ouroAlternativo: '5d4 × 10 po'
      },
      multiclasse: { requisito: { des: 13, sab: 13 }, requisitoTexto: 'Destreza 13 e Sabedoria 13', conjuradorMulticlasse: 'meio' }
    }
  };

})(typeof window !== 'undefined' ? window : globalThis);
