/*
 * tables.js — Tabelas de geração para o mestre (nomes, tavernas, rumores,
 * clima, NPCs, tesouro, encontros, ganchos). Conteúdo 100% original (PT-BR).
 * Os ids de encontrosPorBioma referenciam g.DND_DATA.monstros (srd.monsters.js).
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  g.DND_DATA.tabelas = {

    nomes: {
      anao: {
        masc: ['Borim', 'Thrandur', 'Kazgar', 'Dolvin', 'Urgan', 'Melkor', 'Brumir', 'Snorri', 'Valgrim', 'Hodrek', 'Torvald', 'Grumbar', 'Aldrin', 'Kelgar'],
        fem: ['Dagna', 'Brunhild', 'Vestra', 'Torla', 'Ymira', 'Ketra', 'Sigruna', 'Marduna', 'Helga', 'Ondra', 'Rasla', 'Gunnvor', 'Elda', 'Skadi'],
        familia: ['Martelo-de-Bronze', 'Barba-de-Ferro', 'Pé-de-Granito', 'Escudo-Rachado', 'Forja-Funda', 'Bigorna-Alta', 'Veio-de-Prata', 'Punho-de-Pedra', 'Cerveja-Amarga', 'Machado-Velho']
      },
      elfo: {
        masc: ['Aerendil', 'Thalion', 'Sylvar', 'Caelum', 'Faelar', 'Ilvandor', 'Querion', 'Anduviel', 'Loras', 'Miradan', 'Vaelis', 'Erevan', 'Solandir', 'Nythel'],
        fem: ['Lyrienne', 'Sylwen', 'Amariel', 'Thessaly', 'Caladwen', 'Ithilia', 'Naevys', 'Quelanna', 'Viressa', 'Elowyn', 'Maerith', 'Selphine', 'Aravae', 'Nimloth'],
        familia: ['Folha-de-Prata', 'Canto-do-Crepúsculo', 'Vento-nos-Salgueiros', 'Lâmina-de-Luar', 'Flor-de-Inverno', 'Olhar-de-Estrela', 'Rio-Sereno', 'Corça-Branca', 'Galho-Dourado', 'Névoa-da-Manhã']
      },
      halfling: {
        masc: ['Bodo', 'Wilberto', 'Tobin', 'Farlei', 'Quenildo', 'Rosco', 'Pipino', 'Aldo', 'Merric', 'Coriandro', 'Nedo', 'Samwin', 'Teodino', 'Bilroto'],
        fem: ['Rosinha', 'Amora', 'Petúnia', 'Clarabela', 'Mirla', 'Dília', 'Tulipa', 'Genoveva', 'Prímula', 'Salvinha', 'Boneca', 'Erva-Doce', 'Margarina', 'Feliz'],
        familia: ['Pé-Ligeiro', 'Barrigalegre', 'Colina-Verde', 'Bolso-Fundo', 'Torrada-Quente', 'Cachimbo-Torto', 'Mão-de-Manteiga', 'Sapato-Furado', 'Caneca-Cheia', 'Pomar-Antigo']
      },
      humano: {
        masc: ['Aldric', 'Bram', 'Cassian', 'Dorian', 'Evaldo', 'Gareth', 'Henrique', 'Ivo', 'Leoric', 'Marek', 'Otto', 'Rodrigo', 'Teobaldo', 'Ulric'],
        fem: ['Adela', 'Beatriz', 'Cateline', 'Doroteia', 'Elsbeth', 'Fiora', 'Gisela', 'Helena', 'Isolda', 'Jocasta', 'Lisandra', 'Maren', 'Rowena', 'Sabina'],
        familia: ['Valcorvo', 'Pedravau', 'do Vau Frio', 'Sete-Ventos', 'Candelário', 'Montessol', 'da Ponte Velha', 'Ferreiro', 'Salgueiral', 'Bragamonte', 'do Campo Raso', 'Meia-Légua']
      },
      orc: {
        masc: ['Grashnak', 'Urzoth', 'Makkar', 'Drogtar', 'Shargol', 'Vrukk', 'Thargash', 'Olgur', 'Karmuk', 'Zugdan', 'Ragmor', 'Bruzgul', 'Hokkan', 'Murgoth'],
        fem: ['Ushka', 'Gralta', 'Morvash', 'Zenga', 'Karrukh', 'Draguna', 'Sharva', 'Ulmatra', 'Vozka', 'Grishla', 'Tarkuna', 'Yagra', 'Bulma', 'Rukhsa'],
        familia: ['Quebra-Crânio', 'Presa-Torta', 'Mão-Sangrenta', 'Come-Ferro', 'Lua-Rachada', 'Uivo-Negro', 'Pele-de-Cinza', 'Olho-Furado', 'Tambor-de-Guerra', 'Garra-do-Vale']
      },
      draconato: {
        masc: ['Balazar', 'Kriv Thanor', 'Dorn', 'Rhogar', 'Szarvin', 'Mehtar', 'Quarrion', 'Vozhan', 'Ildrex', 'Karnoth', 'Sauriv', 'Bharek', 'Tazgar', 'Ormund'],
        fem: ['Akra', 'Vezera', 'Sorrath', 'Nyxis', 'Kaladra', 'Themyscara', 'Irvatra', 'Bellaxa', 'Qorenna', 'Savaris', 'Uldrixa', 'Merzenna', 'Halvaxa', 'Drassa'],
        familia: ['Clã Escama-de-Bronze', 'Clã Fumaça-Antiga', 'Clã Garra-do-Sol', 'Clã Voz-do-Trovão', 'Clã Chama-Serena', 'Clã Asa-Partida', 'Clã Coração-de-Brasas', 'Clã Presa-de-Prata', 'Clã Olho-de-Âmbar', 'Clã Rugido-Baixo']
      },
      tiefling: {
        masc: ['Malzor', 'Kaidos', 'Zeretai', 'Amon', 'Vessek', 'Therion', 'Ozmandio', 'Rakiel', 'Damaskus', 'Ecos', 'Lucival', 'Morthai', 'Sazerac', 'Belverin'],
        fem: ['Nemeia', 'Zaruna', 'Lilivex', 'Astaroth', 'Criptia', 'Velvethra', 'Morgause', 'Sirixa', 'Damaia', 'Ophira', 'Ravenna', 'Calcedônia', 'Zephyrine', 'Nocturna'],
        familia: ['Herdeiro-do-Ocaso', 'Cinza-e-Sal', 'Véu-Rasgado', 'Promessa', 'Redenção', 'Sombra-Doce', 'Pacto-Velho', 'Espinho', 'Vigília', 'Última-Vela']
      },
      gnomo: {
        masc: ['Fizzwick', 'Bimbaldo', 'Trocante', 'Nimo', 'Gilzedoque', 'Parafuso', 'Quiquiriqui', 'Zundapp', 'Merlindo', 'Copernico', 'Badulaque', 'Estanislau', 'Faguldes', 'Trepim'],
        fem: ['Nixie', 'Brilhalda', 'Tilinta', 'Zizeta', 'Mimolina', 'Carambola', 'Fagulha', 'Doquinha', 'Vivalda', 'Pirueta', 'Lentilha', 'Quintessa', 'Rodopia', 'Bússola'],
        familia: ['Girassóis-e-Molas', 'Chaleira-Voadora', 'Doze-Engrenagens', 'Pólvora-Fina', 'Lente-Rachada', 'Faísca-Alegre', 'Mapa-do-Avesso', 'Relógio-Atrasado', 'Botão-de-Ouro', 'Cata-Vento']
      }
    },

    reinos: {
      prefixos: ['Alto', 'Velho', 'Grão-', 'Novo', 'Baixo'],
      nucleos: ['Vale', 'Reino', 'Principado', 'Domínio', 'Marca', 'Condado', 'Império', 'Ducado'],
      lugares: ['Corvim', 'Eldras', 'Tharen', 'Vok', 'Almira', 'Brasfell', 'Nórvia', 'Sundar', 'Ceralt', 'Ravena', 'Ostmar', 'Ilvara'],
      governos: ['monarquia', 'conselho de guildas', 'teocracia', 'ducado eletivo', 'matriarcado tribal', 'magocracia'],
      tensoes: [
        'Sucessão disputada: dois herdeiros, uma coroa, três exércitos.',
        'A colheita falhou pelo segundo ano — os celeiros do templo estão trancados.',
        'Uma guilda de mercadores compra dívidas da coroa e cobra em favores.',
        'Fronteira norte assediada por incursões que ninguém admite financiar.',
        'O culto proibido cresce entre os plebeus — e entre a guarda.',
        'Um dragão jovem cobra tributo e o rei paga em segredo.',
        'A rainha morreu sem testemunhas. O boticário real sumiu na mesma noite.',
        'Minas exauridas: a moeda do reino perde valor a cada estação.',
      ],
    },
    tavernas: {
      nomes: [
        'O Javali Dourado', 'A Caneca Rachada', 'O Grifo Sonolento', 'A Sereia de Cobre',
        'O Barril Sem Fundo', 'A Forja Apagada', 'O Corvo e a Coroa', 'A Última Vela',
        'O Dragão de Palha', 'A Égua Teimosa', 'O Anzol Torto', 'A Lua no Poço',
        'O Escudo Amassado', 'A Rosa e o Machado', 'O Peregrino Descalço', 'A Adaga Enferrujada',
        'O Ganso Enforcado', 'A Sétima Filha', 'O Troll Educado', 'A Bota do Gigante',
        'O Farol da Colina', 'A Abóbora Bêbada', 'O Sino Roubado', 'A Tocaia do Raposo'
      ],
      pratos: [
        'Ensopado de javali com cerveja preta', 'Torta de coelho com casca queimada (é assim mesmo)',
        'Truta do rio recheada com ervas do quintal', 'Pão de centeio com toucinho e mel',
        'Caldo de cebola servido em pão oco', 'Costela de carneiro com purê de nabo',
        'Linguiça da casa com chucrute azedo', 'Empadão de pombo (o cozinheiro jura que é pombo)',
        'Queijo curado na palha com maçã assada', 'Mingau de aveia com frutas secas e canela',
        'Perna de ganso com molho de amoras', 'Bolinhos de bacalhau salgado da estrada do porto',
        'Cogumelos selvagens salteados na banha', 'Sopa fria de beterraba que ninguém pede duas vezes'
      ],
      bebidas: [
        'Cerveja preta "Coice de Mula"', 'Hidromel da viúva Berta', 'Vinho tinto de talha, áspero e honesto',
        'Sidra de maçã do pomar dos fundos', 'Aguardente de ameixa que arde até a alma',
        'Cerveja clara aguada (a mais barata)', 'Chá de ervas da montanha para os abstêmios',
        'Licor de mel e pimenta "Beijo de Dragão"', 'Grogue do porto com limão e canela',
        'Vinho quente com especiarias nas noites frias'
      ],
      clientela: [
        'Caravaneiros empoeirados contando vantagem sobre estradas que nunca viram',
        'Um velho soldado que bebe sozinho olhando a porta',
        'Mineiros de folga apostando braço de ferro na mesa do canto',
        'Uma barda desafinada que ninguém tem coragem de mandar parar',
        'Dois mercadores discutindo em sussurros sobre um mapa',
        'A guarda da vila fingindo que não está bebendo em serviço',
        'Um forasteiro encapuzado que paga em moedas antigas demais',
        'Lavradores comemorando (ou lamentando) a colheita',
        'Um escriba bêbado oferecendo-se para escrever cartas de amor',
        'Caçadores de recompensa comparando cartazes de procurado',
        'Uma senhora que conhece a fofoca de três gerações da região',
        'Aprendizes de ferreiro gastando o primeiro salário em uma noite'
      ]
    },

    rumores: [
      'Dizem que o moleiro achou uma porta de pedra no fundo do açude quando a seca baixou a água.',
      'O filho do estalajadeiro jura que as corujas da torre velha conversam em língua de gente.',
      'Um mascate está vendendo mapas do "tesouro do rei esquecido" — o terceiro este mês, todos diferentes.',
      'As cabras do pastor Aldo voltaram do desfiladeiro com as pupilas brancas e mansas demais.',
      'Ninguém entrega mais carta na aldeia do vau: o último mensageiro voltou sem falar e sem as botas.',
      'A velha do brejo paga bem por sapos de três olhos, e ultimamente anda pagando muito.',
      'Sumiu o sino da capela abandonada — e mesmo assim ele tocou na última lua cheia.',
      'Um nobre arruinado anda contratando gente que não faz perguntas para escavar o jardim da mansão do avô.',
      'Os lobos do bosque norte não uivam há nove noites, e os caçadores acham isso pior do que o contrário.',
      'Dizem que a nova cartomante da feira acerta demais — e que ela mesma anda com medo das próprias cartas.',
      'Um pescador tirou do rio uma bota cheia de moedas de ouro cunhadas com um rosto que ninguém reconhece.',
      'A estrada velha pela serra está dois dias mais curta, juram os tropeiros — como se a montanha tivesse se afastado.',
      'O ferreiro recebeu encomenda de cem pontas de lança, pagas adiantado, para entregar "a quem trouxer a outra metade da moeda".',
      'Crianças andam desenhando o mesmo símbolo espiral na poeira, e nenhuma sabe dizer onde o viu.',
      'O poço da praça amanheceu doce como mel por três dias; depois amargou, e agora ninguém quer beber dele.',
      'Um monge peregrino pergunta em cada vila pela "sepultura que canta" — e paga uma prata por resposta.',
      'Falam que o coletor de impostos do barão sumiu com o cofre, mas o cavalo dele voltou sozinho... selado por outra mão.',
      'O eremita do penhasco acendeu duas fogueiras esta semana. Duas fogueiras é aviso de guerra, dizia meu avô.'
    ],

    clima: {
      temperado: [
        'Manhã de neblina baixa que só levanta perto do meio-dia',
        'Sol firme com vento fresco do oeste; dia perfeito de estrada',
        'Garoa fina e teimosa que encharca tudo aos poucos',
        'Céu carregado com trovoada armando no horizonte',
        'Chuva forte de fim de tarde, curta e barulhenta',
        'Dia abafado, sem vento, com moscas e mau humor',
        'Noite límpida e fria, céu coalhado de estrelas',
        'Vendaval que arranca galhos e vira carroças mal amarradas',
        'Orvalho pesado; a manhã cheira a terra molhada'
      ],
      deserto: [
        'Calor de rachar pedra; o horizonte dança e mente',
        'Vento de areia que apaga trilhas em minutos',
        'Noite gelada de cortar; o dia inteiro se paga à noite',
        'Tempestade de areia no horizonte, uma muralha ocre subindo',
        'Céu branco de tão claro; sombra vale mais que ouro',
        'Brisa seca constante que rouba a água do corpo sem avisar',
        'Miragem persistente de um lago a leste — alguns juram ter visto barcos'
      ],
      neve: [
        'Nevasca cerrada; visibilidade de dez passos, no máximo',
        'Frio limpo e ensolarado, neve firme e boa de andar',
        'Neve derretendo em lama traiçoeira que engole botas',
        'Vento cortante que exige rosto coberto e turnos curtos de vigia',
        'Silêncio total de neve fresca; até os passos somem no branco',
        'Gelo fino sobre o lago — parece firme, e é mentira',
        'Aurora colorida dançando no céu noturno; os locais fazem sinais de proteção'
      ],
      costa: [
        'Maresia grossa e gaivotas gritando; tempo firme',
        'Ressaca forte; os barcos não saem e os preços do peixe sobem',
        'Nevoeiro do mar engolindo o porto até o meio da manhã',
        'Tempestade chegando: os pescadores recolhem tudo e olham feio para o horizonte',
        'Vento sul constante, ideal para velas — e para espalhar fogo',
        'Maré baixa histórica expõe cascos afundados e um banco de lodo fedorento',
        'Chuva morna e passageira que ninguém se dá o trabalho de evitar'
      ]
    },

    tracosNpc: [
      'Fala alto demais sem perceber', 'Nunca olha nos olhos de quem fala', 'Otimista incorrigível, até no enterro',
      'Desconfia de qualquer gentileza', 'Ri nervosamente em momentos tensos', 'Chama todo mundo de "meu jovem"',
      'Generoso até o próprio prejuízo', 'Guarda rancor com carinho e catálogo', 'Muda de assunto quando o tema é família',
      'Corajoso de manhã, covarde à noite', 'Educado ao extremo, mesmo com inimigos', 'Impaciente com explicações longas',
      'Supersticioso: vê presságios em tudo', 'Vaidoso com as próprias cicatrizes', 'Curioso ao ponto da imprudência',
      'Avarento, conta moedas duas vezes', 'Sonhador que descreve planos impossíveis', 'Leal primeiro, esperto depois',
      'Cínico que finge não se importar (se importa)', 'Metódico: tudo tem hora, lugar e lista', 'Fanfarrão inofensivo, história sempre cresce',
      'Melancólico que fala do passado como um lugar', 'Prático a ponto da grosseria', 'Devoto discreto, reza tocando um amuleto'
    ],
    manias: [
      'Afia a faca quando pensa', 'Coleciona botões de casacos alheios', 'Assobia sempre a mesma música pela metade',
      'Mastiga um palito de cravo o dia todo', 'Fala com os próprios pés quando está nervoso', 'Empilha as moedas por tamanho antes de pagar',
      'Cheira o ar antes de entrar em qualquer lugar', 'Anota tudo num caderninho ilegível', 'Estala os dedos um por um, sempre da esquerda',
      'Guarda metade de tudo que come "para depois"', 'Cumprimenta cavalos antes das pessoas', 'Desenha espirais na poeira das mesas',
      'Nunca senta de costas para a porta', 'Conta os degraus de toda escada em voz baixa', 'Ajeita o cabelo antes de mentir',
      'Bate três vezes na madeira ao ouvir nome de morto', 'Rouba saleiros sem perceber que rouba', 'Trata a própria arma pelo nome, com formalidade'
    ],
    objetivos: [
      'Pagar uma dívida antiga antes que o credor descubra onde mora',
      'Recuperar a terra da família, perdida num jogo de cartas',
      'Provar que é melhor do que o irmão famoso',
      'Juntar o suficiente para nunca mais passar um inverno com fome',
      'Encontrar a pessoa que o abandonou na porta do orfanato',
      'Limpar o nome de um crime que (talvez) não cometeu',
      'Ver o mar uma vez antes de morrer',
      'Comprar a carta de alforria de alguém que ficou para trás',
      'Vingar um mestre morto por causa de um segredo pequeno demais',
      'Fundar algo que dure: uma taverna, uma escola, uma estrada',
      'Descobrir se a maldição da família é real antes de ter filhos',
      'Ser lembrado por qualquer coisa, qualquer uma, mas ser lembrado'
    ],
    segredos: [
      'Deve dinheiro a uma guilda de agiotas com paciência curta',
      'É desertor de um exército que ainda o procura',
      'Vendeu um objeto de família falsificado — e o comprador acabou de chegar à cidade',
      'Sabe onde está enterrado alguém que oficialmente "sumiu"',
      'Escreve cartas anônimas que já derrubaram dois casamentos',
      'É o herdeiro legítimo de um título que outro usa',
      'Envenenou o poço do rival anos atrás; ninguém morreu, mas ninguém esqueceu o ano ruim',
      'Guarda no porão uma coisa que se mexe e que ele alimenta à meia-noite',
      'Não é a pessoa que diz ser: comprou o nome de um morto',
      'Fez um pacto verbal com algo na encruzilhada e o prazo está chegando',
      'Espiona os vizinhos para o coletor de impostos em troca de silêncio sobre o próprio passado',
      'Ama a pessoa errada da casa errada, e há cartas que provam'
    ],

    loot: {
      '0-4': {
        moedas: '3d6 × 10 pc + 2d6 × 10 pp + 1d6 po',
        itens: [
          'Um saco de dentes de animais variados, furados para colar',
          'Mapa tosco desenhado em couro de coelho, com um X otimista',
          'Anel de latão com pedra de vidro (parece valioso a três passos)',
          'Baralho de cartas marcadas por três donos diferentes',
          'Frasco de banha "milagrosa" que cheira a alecrim e mentira',
          'Botas boas demais para o dono anterior',
          'Um sino pequeno sem badalo, gravado com um nome raspado',
          'Corda de 3 m surpreendentemente bem cuidada',
          'Caderno de dívidas de gente da vila mais próxima',
          'Amuleto de madeira em forma de olho, ainda quente ao toque'
        ]
      },
      '5-10': {
        moedas: '2d6 × 100 pp + 4d6 × 10 po',
        itens: [
          'Cálice de prata com brasão limado a faca',
          'Rolo de seda tingida que vale uma pequena fortuna se não molhar',
          'Adaga de aço bom com bainha de couro de basilisco',
          'Chave de ferro ornamentada — sem indicação alguma da fechadura',
          'Pote de especiarias raras lacrado com cera do outro lado do mar',
          'Diário de um explorador, com as dez últimas páginas arrancadas',
          'Broche de âmbar com um inseto desconhecido preso dentro',
          'Estatueta de obsidiana de um deus que ninguém do grupo reconhece',
          'Escritura legítima de um moinho abandonado (e mal-assombrado, dizem)'
        ]
      },
      '11-16': {
        moedas: '4d6 × 100 po + 3d6 × 10 pl',
        itens: [
          'Coroa votiva de ouro batido, fina demais para ser usada, valiosa demais para derreter sem culpa',
          'Par de dados de marfim de mamute com pontos de safira',
          'Tapeçaria narrando uma batalha que os livros de história não mencionam',
          'Selo de chancelaria de um reino extinto — documentos falsificados com ele passam por relíquias',
          'Espada cerimonial nunca afiada, com sete esmeraldas no punho',
          'Cofre de bronze anão que só abre em resposta a uma canção de ninar',
          'Globo de vidro com uma tempestade em miniatura, eternamente armando e nunca caindo',
          'Manto de plumas de fênix (as plumas são reais; a fênix, garante o vendedor, "doou")'
        ]
      },
      '17+': {
        moedas: '6d6 × 1000 po + 5d6 × 100 pl',
        itens: [
          'Ovos de dragão petrificados — ou apenas adormecidos, opiniões divergem',
          'Trono de ferro meteórico, desmontável em nove peças numeradas em Gigante',
          'Biblioteca lacrada de um arquimago: quarenta tomos, três deles trancados por fora',
          'Coração de gelo eterno do covil de um dragão branco, que nunca derrete e esfria um salão inteiro',
          'Estandarte imperial bordado a fio de ouro, cuja simples posse é declaração política',
          'Coleção de máscaras funerárias de ouro de uma dinastia esquecida',
          'Âncora de um navio voador, com o nome do navio gravado: ninguém achou o navio até hoje',
          'Diadema com uma gema que sussurra nomes de quem mente por perto'
        ]
      }
    },

    encontrosPorBioma: {
      masmorra: {
        '1-4': ['esqueleto', 'zumbi', 'goblin', 'kobold', 'ghoul', 'bugbear', 'ghast'],
        '5-10': ['wight', 'gargula', 'minotauro', 'wraith', 'troll'],
        '11+': ['wraith', 'behir', 'dragao-vermelho-adulto']
      },
      floresta: {
        '1-4': ['lobo', 'goblin', 'bandido', 'lobo-atroz', 'orc', 'bugbear'],
        '5-10': ['urso-coruja', 'ogro', 'troll', 'gigante-da-colina'],
        '11+': ['behir', 'dragao-vermelho-adulto']
      },
      caverna: {
        '1-4': ['kobold', 'goblin', 'orc', 'lobo-atroz', 'bugbear'],
        '5-10': ['ogro', 'basilisco', 'minotauro', 'troll', 'ettin', 'gigante-de-pedra'],
        '11+': ['behir', 'dragao-vermelho-jovem', 'dragao-branco-adulto', 'dragao-vermelho-adulto']
      },
      montanha: {
        '1-4': ['kobold', 'orc', 'lobo', 'lobo-atroz', 'bandido'],
        '5-10': ['ogro', 'ettin', 'gigante-da-colina', 'gigante-de-pedra', 'gigante-de-fogo', 'dragao-vermelho-jovem'],
        '11+': ['behir', 'dragao-branco-adulto', 'dragao-vermelho-adulto']
      },
      deserto: {
        '1-4': ['bandido', 'kobold', 'esqueleto', 'zumbi'],
        '5-10': ['basilisco', 'ogro', 'wight', 'gigante-de-fogo'],
        '11+': ['dragao-vermelho-adulto']
      },
      neve: {
        '1-4': ['lobo', 'lobo-atroz', 'orc', 'bandido'],
        '5-10': ['ogro', 'troll', 'ettin', 'gigante-da-colina'],
        '11+': ['dragao-branco-adulto', 'behir']
      },
      castelo: {
        '1-4': ['esqueleto', 'zumbi', 'hobgoblin', 'bandido', 'ghoul'],
        '5-10': ['gargula', 'wight', 'ghast', 'wraith', 'gigante-de-fogo'],
        '11+': ['wraith', 'dragao-vermelho-adulto']
      }
    },

    ganchosBackstory: [
      'Cresceu num lugar que não existe mais — e alguém anda perguntando por sobreviventes.',
      'Foi criado para herdar um ofício que odiava e fugiu na véspera de assumir.',
      'Deve a vida a um estranho que sumiu deixando apenas um objeto e uma instrução: "quando for a hora, você saberá".',
      'É a única pessoa da família sem o "dom" — ou assim todos acreditam.',
      'Testemunhou algo na infância que os adultos juraram que foi um sonho. Não foi.',
      'Carrega uma dívida de honra com quem hoje está do lado errado de tudo.',
      'Perdeu a memória de um ano inteiro, e alguém desse ano acabou de reconhecê-lo na rua.',
      'Treinou sob um mestre exigente que desapareceu deixando a última lição inacabada.',
      'Nasceu durante um presságio (cometa, eclipse, enchente) e a vila nunca o deixou esquecer.',
      'Trocou de nome três vezes; o primeiro deles ainda vale uma recompensa.',
      'Fez uma promessa no leito de morte de alguém — impossível, específica, e ainda pendente.',
      'Foi o único que voltou de uma expedição, e não conta a mesma versão duas vezes.',
      'Guardou por anos uma carta lacrada endereçada a alguém que só agora descobriu quem é.',
      'Tem talento demais para a própria origem, e gente poderosa quer saber de onde ele veio de verdade.'
    ],

    eventosViagem: [
      'Uma carroça tombada bloqueia a estrada; o condutor sumiu, a carga não.',
      'Um peregrino pede companhia até a próxima encruzilhada — e conhece atalhos suspeitos de tão bons.',
      'A ponte da rota caiu no último temporal; a alternativa passa por terras cercadas de avisos.',
      'Um cavalo selado, sem cavaleiro, aparece trotando na direção contrária.',
      'Fumaça fina sobe atrás da colina: acampamento, sinal ou incêndio começando.',
      'Uma criança da vila mais próxima está escondida entre os fardos da bagagem desde a última parada.',
      'O grupo cruza com uma procissão fúnebre em silêncio absoluto — e o caixão é pequeno demais para o tamanho da escolta.',
      'Pegadas enormes cruzam a estrada e desaparecem na mata, recentes o bastante para o barro ainda escorrer.',
      'Um posto de pedágio novo, com guardas de uniforme que ninguém reconhece, cobra uma taxa "do regente".',
      'Chuva repentina obriga a abrigar-se numa ruína com sinais de fogueira ainda morna.',
      'Um mercador ambulante vende exatamente o item de que o grupo precisa, por um preço estranho: uma história verdadeira.',
      'Ao longe, dois grupos armados negociam algo; um deles acena para os aventureiros se aproximarem.'
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
