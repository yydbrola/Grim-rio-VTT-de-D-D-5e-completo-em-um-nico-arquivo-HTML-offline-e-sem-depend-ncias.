/*
 * srd.spells.extra.js — COMPLEMENTO das magias do SRD 5.1 (CC-BY-4.0, Wizards of the Coast).
 * Completa o compêndio para TODAS as 319 magias do SRD (círculos 0–9, todas as classes).
 * Mecânica extraída do SRD via tools/fetch-spells.mjs (dev-time); resumos em PT-BR autorais.
 * Carrega APÓS data/srd.spells.js: dá push em DND_DATA.magias e substitui magiasMeta.
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  g.DND_DATA.magias = (g.DND_DATA.magias || []).concat([
    // ============ TRUQUES (CÍRCULO 0) ============
    {
      id: 'artes-druidicas', nome: 'Artes Druídicas', nomeOriginal: 'Druidcraft', circulo: 0,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['druida'],
      resumo: 'Pequenos prodígios da natureza: prevê o clima das próximas 24 horas, faz uma flor desabrochar ou uma semente germinar na hora, cria um efeito sensorial inofensivo (folhas farfalhando, cheiro de mata) ou acende/apaga uma vela, tocha ou fogueira pequena.'
    },
    {
      id: 'rajada-mistica', nome: 'Rajada Mística', nomeOriginal: 'Eldritch Blast', circulo: 0,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bruxo'],
      resumo: 'Um feixe de energia crepitante atinge o alvo: ataque mágico à distância que causa 1d10 de dano de energia. Nos níveis 5, 11 e 17 a magia dispara um feixe ADICIONAL (até 4), cada um com ataque e alvo próprios.',
      dano: '1d10 energia'
    },
    {
      id: 'produzir-chama', nome: 'Produzir Chama', nomeOriginal: 'Produce Flame', circulo: 0,
      escola: 'conjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '10 minutos', concentracao: false, ritual: false, classes: ['druida'],
      resumo: 'Uma chama tremulante surge na sua mão, iluminando 3 m (plena) + 3 m (penumbra) sem ferir você. Pode arremessá-la em uma criatura a até 9 m: ataque mágico à distância, 1d8 de dano de fogo (a magia então termina). O dano cresce nos níveis 5 (2d8), 11 (3d8) e 17 (4d8).',
      dano: '1d8 fogo'
    },
    {
      id: 'cajado-agreste', nome: 'Cajado Agreste', nomeOriginal: 'Shillelagh', circulo: 0,
      escola: 'transmutacao', tempo: '1 ação bônus', alcance: 'Toque', componentes: 'V, S, M (visco, folha de trevo e o porrete/bordão)',
      duracao: '1 minuto', concentracao: false, ritual: false, classes: ['druida'],
      resumo: 'Imbui o porrete ou bordão que você segura: pelo tempo da magia, você usa seu atributo de conjuração nos ataques com ele, e o dado de dano da arma passa a ser d8. A arma também conta como mágica.'
    },
    {
      id: 'zombaria-cruel', nome: 'Zombaria Cruel', nomeOriginal: 'Vicious Mockery', circulo: 0,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo'],
      resumo: 'Insultos entretecidos de magia sutil atingem uma criatura que possa ouvi-lo: salvaguarda de Sabedoria ou sofre 1d4 de dano psíquico e tem desvantagem no próximo ataque antes do fim do próximo turno dela. O dano cresce nos níveis 5 (2d4), 11 (3d4) e 17 (4d4).',
      dano: '1d4 psíquico', salvaguarda: 'SAB anula'
    },
    // ============ 1º CÍRCULO ============
    {
      id: 'amizade-animal', nome: 'Amizade Animal', nomeOriginal: 'Animal Friendship', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (um pedaço de comida)',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['bardo', 'druida', 'patrulheiro'],
      resumo: 'Convence uma besta (INT 3 ou menos) de que você não é ameaça: se falhar na salvaguarda de Sabedoria, ela fica enfeitiçada por você pela duração — ou até você ou seus aliados a ferirem.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: '+1 besta afetada por espaço acima do 1º'
    },
    {
      id: 'favor-divino', nome: 'Favor Divino', nomeOriginal: 'Divine Favor', circulo: 1,
      escola: 'evocacao', tempo: '1 ação bônus', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['paladino'],
      resumo: 'Sua oração é atendida com poder: pela duração, seus ataques com arma causam +1d4 de dano radiante ao acertar.',
      dano: '+1d4 radiante'
    },
    {
      id: 'enredar', nome: 'Enredar', nomeOriginal: 'Entangle', circulo: 1,
      escola: 'conjuracao', tempo: '1 ação', alcance: '27 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Ervas e trepadeiras agarram um quadrado de 6 m: a área vira terreno difícil, e cada criatura ali quando a magia surge faz salvaguarda de Força ou fica impedida (pode repetir o teste com sua ação).',
      salvaguarda: 'FOR anula'
    },
    {
      id: 'fogo-das-fadas', nome: 'Fogo das Fadas', nomeOriginal: 'Faerie Fire', circulo: 1,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Um cubo de 6 m se ilumina em contornos azuis, verdes ou violetas: objetos e criaturas na área (salvaguarda de Destreza anula) ficam delineados — emitem penumbra em 3 m, não se beneficiam de invisibilidade, e ataques contra eles têm vantagem.',
      salvaguarda: 'DES anula'
    },
    {
      id: 'boa-baga', nome: 'Boa Baga', nomeOriginal: 'Goodberry', circulo: 1,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (um raminho de visco)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'Até dez bagas surgem imbuídas de magia por 24 horas: comer uma (1 ação) restaura 1 PV e nutre uma criatura por um dia inteiro.'
    },
    {
      id: 'reprimenda-infernal', nome: 'Reprimenda Infernal', nomeOriginal: 'Hellish Rebuke', circulo: 1,
      escola: 'evocacao', tempo: '1 reação (ao sofrer dano de criatura a até 18 m)', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bruxo'],
      resumo: 'Quem o feriu é momentaneamente cercado por chamas infernais: salvaguarda de Destreza, sofrendo 2d10 de dano de fogo (metade se passar).',
      dano: '2d10 fogo', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d10 por espaço acima do 1º'
    },
    {
      id: 'heroismo', nome: 'Heroísmo', nomeOriginal: 'Heroism', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'paladino'],
      resumo: 'Uma criatura tocada se enche de bravura: fica imune a ficar amedrontada e ganha PV temporários iguais ao seu modificador de conjuração no início de cada turno dela.',
      emNivelSuperior: '+1 criatura por espaço acima do 1º'
    },
    {
      id: 'marca-do-cacador', nome: 'Marca do Caçador', nomeOriginal: 'Hunter\'s Mark', circulo: 1,
      escola: 'adivinhacao', tempo: '1 ação bônus', alcance: '27 m', componentes: 'V',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['patrulheiro'],
      resumo: 'Marca uma criatura como sua presa: seus ataques com arma contra ela causam +1d6 de dano, e você tem vantagem em Percepção e Sobrevivência para rastreá-la. Se a presa cair, uma ação bônus transfere a marca a outra criatura.',
      dano: '+1d6',
      emNivelSuperior: 'duração 8 h (3º-4º) ou 24 h (5º+)'
    },
    {
      id: 'falar-com-animais', nome: 'Falar com Animais', nomeOriginal: 'Speak with Animals', circulo: 1,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '10 minutos', concentracao: false, ritual: true, classes: ['bardo', 'druida', 'patrulheiro'],
      resumo: 'Você compreende bestas e se comunica verbalmente com elas pela duração. O conhecimento delas é limitado pela sua inteligência, mas podem relatar o que viram por perto ou fazer pequenos favores.'
    },
    // ============ 2º CÍRCULO ============
    {
      id: 'mensageiro-animal', nome: 'Mensageiro Animal', nomeOriginal: 'Animal Messenger', circulo: 2,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (um pedaço de comida)',
      duracao: '24 horas', concentracao: false, ritual: true, classes: ['bardo', 'druida', 'patrulheiro'],
      resumo: 'Uma besta Miúda leva sua mensagem: descreva um local e um destinatário; o animal viaja até lá (~80 km voando / 40 km por terra em 24 h) e repete uma mensagem de até 25 palavras a quem corresponder à descrição.',
      emNivelSuperior: '+48 horas de duração por espaço acima do 2º'
    },
    {
      id: 'pele-de-arvore', nome: 'Pele de Árvore', nomeOriginal: 'Barkskin', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (um punhado de casca de carvalho)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'A pele do alvo ganha aspecto de casca áspera: sua CA não pode ser menor que 16, independentemente da armadura que vista.'
    },
    {
      id: 'golpe-marcante', nome: 'Golpe Marcante', nomeOriginal: 'Branding Smite', circulo: 2,
      escola: 'evocacao', tempo: '1 ação bônus', alcance: 'Pessoal', componentes: 'V',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['paladino'],
      resumo: 'Seu próximo acerto com arma reluz astral: +2d6 de dano radiante, e o alvo fica visível ao emitir penumbra em 1,5 m — não pode ficar invisível enquanto a magia durar.',
      dano: '+2d6 radiante',
      emNivelSuperior: '+1d6 por espaço acima do 2º'
    },
    {
      id: 'cativar', nome: 'Cativar', nomeOriginal: 'Enthrall', circulo: 2,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: '1 minuto', concentracao: false, ritual: false, classes: ['bardo', 'bruxo'],
      resumo: 'Suas palavras hipnotizam: criaturas à escolha que possam ouvi-lo fazem salvaguarda de Sabedoria ou têm desvantagem em Percepção para notar qualquer coisa além de você até a magia acabar.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'encontrar-corcel', nome: 'Encontrar Corcel', nomeOriginal: 'Find Steed', circulo: 2,
      escola: 'conjuracao', tempo: '10 minutos', alcance: '9 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['paladino'],
      resumo: 'Invoca um espírito que assume a forma de um corcel leal e inteligente (cavalo de guerra, pônei, camelo, alce ou mastim). Vocês se comunicam telepaticamente; enquanto montado, magias que miram só você podem incluí-lo. Se destruído, pode ser invocado de novo.'
    },
    {
      id: 'lamina-flamejante', nome: 'Lâmina Flamejante', nomeOriginal: 'Flame Blade', circulo: 2,
      escola: 'evocacao', tempo: '1 ação bônus', alcance: 'Pessoal', componentes: 'V, S, M (folha de sumagre)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Uma lâmina de fogo se forma na sua mão: ataque mágico corpo a corpo que causa 3d6 de dano de fogo; ilumina 3 m (plena) + 3 m (penumbra). Pode ser dispensada e reinvocada com ação bônus.',
      dano: '3d6 fogo',
      emNivelSuperior: '+1d6 a cada DOIS espaços acima do 2º'
    },
    {
      id: 'esquentar-metal', nome: 'Esquentar Metal', nomeOriginal: 'Heat Metal', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um pedaço de ferro e uma chama)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'druida'],
      resumo: 'Um objeto metálico manufaturado incandesce: quem o toca sofre 2d8 de dano de fogo (repetível com ação bônus nos turnos seguintes). Quem segura o objeto faz salvaguarda de Constituição ou o larga; se não puder largar, tem desvantagem em ataques e testes até o início do seu próximo turno.',
      dano: '2d8 fogo', salvaguarda: 'CON (ver texto)',
      emNivelSuperior: '+1d8 por espaço acima do 2º'
    },
    {
      id: 'localizar-animais-plantas', nome: 'Localizar Animais ou Plantas', nomeOriginal: 'Locate Animals or Plants', circulo: 2,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (um tufo de pelo de cão de caça)',
      duracao: 'Instantânea', concentracao: false, ritual: true, classes: ['bardo', 'druida', 'patrulheiro'],
      resumo: 'Nomeie um tipo específico de besta ou planta: você sente a direção e a distância do exemplar mais próximo num raio de 8 km, se houver algum.'
    },
    {
      id: 'raio-de-lua', nome: 'Raio de Lua', nomeOriginal: 'Moonbeam', circulo: 2,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (sementes de lunária e opalina)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Um facho prateado de 1,5 m de raio desce sobre a área: criaturas que entram nele ou começam o turno ali fazem salvaguarda de Constituição, sofrendo 2d10 de dano radiante (metade se passarem); metamorfos testam com desvantagem e podem reverter à forma original. Uma ação move o facho em até 18 m.',
      dano: '2d10 radiante', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d10 por espaço acima do 2º'
    },
    {
      id: 'passos-sem-rastros', nome: 'Passos sem Rastros', nomeOriginal: 'Pass Without Trace', circulo: 2,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (cinzas de folha de visco queimada)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'Um véu de sombras e silêncio envolve o grupo: você e cada criatura escolhida a até 9 m ganham +10 em Furtividade e não podem ser rastreados por meios não-mágicos.'
    },
    {
      id: 'crescimento-de-espinhos', nome: 'Crescimento de Espinhos', nomeOriginal: 'Spike Growth', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (sete espinhos afiados)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'O chão num raio de 6 m brota espinhos camuflados: a área vira terreno difícil e cada 1,5 m percorrido ali custa 2d4 de dano perfurante. A transformação é sutil — reconhecê-la exige teste de Percepção (Sabedoria) contra sua CD.',
      dano: '2d4 perfurante por 1,5 m'
    },
    // ============ 3º CÍRCULO ============
    {
      id: 'invocar-relampagos', nome: 'Invocar Relâmpagos', nomeOriginal: 'Call Lightning', circulo: 3,
      escola: 'conjuracao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Uma nuvem de tempestade se forma acima (precisa de céu aberto): um raio cai num ponto à escolha — criaturas a até 1,5 m fazem salvaguarda de Destreza, sofrendo 3d10 de dano elétrico (metade se passarem). Nos turnos seguintes, sua ação chama novos raios. Sob tempestade natural, o dano aumenta em 1d10.',
      dano: '3d10 elétrico', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d10 por espaço acima do 3º'
    },
    {
      id: 'conjurar-animais', nome: 'Conjurar Animais', nomeOriginal: 'Conjure Animals', circulo: 3,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'Espíritos feéricos assumem forma de bestas: escolha 1 besta de ND 2, 2 de ND 1, 4 de ND 1/2 ou 8 de ND 1/4. São aliadas, obedecem suas ordens verbais e agem na própria iniciativa.',
      emNivelSuperior: 'dobra a quantidade no 5º, triplica no 7º, quadruplica no 9º'
    },
    {
      id: 'crescimento-vegetal', nome: 'Crescimento Vegetal', nomeOriginal: 'Plant Growth', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação (ou 8 horas)', alcance: '45 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'druida', 'patrulheiro'],
      resumo: 'Canaliza vitalidade às plantas: em 1 ação, a vegetação num raio de 30 m fica emaranhada — mover-se ali custa 4× o deslocamento (áreas podem ser excluídas). Em 8 horas de conjuração, abençoa a terra: por 1 ano, as colheitas num raio de 800 m rendem o dobro.'
    },
    {
      id: 'falar-com-plantas', nome: 'Falar com Plantas', nomeOriginal: 'Speak with Plants', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '10 minutos', concentracao: false, ritual: false, classes: ['bardo', 'druida', 'patrulheiro'],
      resumo: 'Plantas num raio de 9 m ganham consciência rudimentar: relatam eventos recentes, podem abrir passagem em vegetação densa (terreno difícil vira normal — ou o contrário) e realizar pequenos favores ao seu comando.'
    },
    {
      id: 'muralha-de-vento', nome: 'Muralha de Vento', nomeOriginal: 'Wind Wall', circulo: 3,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um leque minúsculo e uma pena exótica)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'Um muro de vento violento (até 15 m de comprimento, 4,5 m de altura) ergue-se do chão: criaturas na sua linha fazem salvaguarda de Força, sofrendo 3d8 de dano de concussão (metade se passarem). Flechas e projéteis leves são desviados; gases e criaturas gasosas não o atravessam.',
      dano: '3d8 concussão', salvaguarda: 'FOR metade'
    },
    // ============ 4º CÍRCULO ============
    {
      id: 'olho-arcano', nome: 'Olho Arcano', nomeOriginal: 'Arcane Eye', circulo: 4,
      escola: 'adivinhacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (um tufo de pelo de morcego)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['clerigo', 'mago'],
      resumo: 'Cria um olho invisível e flutuante que envia o que vê à sua mente: enxerga no escuro (9 m), voa e passa por frestas de 2,5 cm. Uma ação o move em até 9 m em qualquer direção.'
    },
    {
      id: 'banimento', nome: 'Banimento', nomeOriginal: 'Banishment', circulo: 4,
      escola: 'abjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um item repugnante ao alvo)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['clerigo', 'paladino', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Salvaguarda de Carisma ou o alvo é banido: nativo deste plano vai para um semiplano inofensivo (volta ao acabar a magia); criatura de outro plano é devolvida ao plano natal — e NÃO volta se a magia durar o minuto inteiro.',
      salvaguarda: 'CAR anula',
      emNivelSuperior: '+1 alvo por espaço acima do 4º'
    },
    {
      id: 'tentaculos-negros', nome: 'Tentáculos Negros', nomeOriginal: 'Black Tentacles', circulo: 4,
      escola: 'conjuracao', tempo: '1 ação', alcance: '27 m', componentes: 'V, S, M (um pedaço de tentáculo de polvo gigante)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Tentáculos de escuridão retorcem-se num quadrado de 6 m (terreno difícil): quem começa o turno ali faz salvaguarda de Destreza ou sofre 3d6 de dano de concussão e fica impedido. Escapar exige teste de Força ou Destreza contra sua CD; preso na área, sofre o dano de novo a cada turno.',
      dano: '3d6 concussão', salvaguarda: 'DES anula'
    },
    {
      id: 'definhar', nome: 'Definhar', nomeOriginal: 'Blight', circulo: 4,
      escola: 'necromancia', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['druida', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Energia necromântica drena umidade e vitalidade: salvaguarda de Constituição, sofrendo 8d8 de dano necrótico (metade se passar). Plantas e criaturas vegetais testam com desvantagem e sofrem dano máximo; plantas não-mágicas simplesmente morrem.',
      dano: '8d8 necrótico', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d8 por espaço acima do 4º'
    },
    {
      id: 'compulsao', nome: 'Compulsão', nomeOriginal: 'Compulsion', circulo: 4,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo'],
      resumo: 'Criaturas à escolha que possam ouvi-lo fazem salvaguarda de Sabedoria ou ficam compelidas: com sua ação bônus você aponta uma direção, e cada alvo usa o próprio movimento para ir naquela direção pelo caminho mais direto (repete o teste ao fim de cada turno).',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'confusao', nome: 'Confusão', nomeOriginal: 'Confusion', circulo: 4,
      escola: 'encantamento', tempo: '1 ação', alcance: '27 m', componentes: 'V, S, M (três cascas de noz)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'druida', 'feiticeiro', 'mago'],
      resumo: 'Distorce mentes numa esfera de 3 m: salvaguarda de Sabedoria ou a criatura age ao acaso a cada turno (d10 — vaga sem rumo, ataca quem estiver perto, ou fica parada balbuciando). Repete o teste ao fim de cada turno para se livrar.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: '+1,5 m de raio por espaço acima do 4º'
    },
    {
      id: 'conjurar-elementais-menores', nome: 'Conjurar Elementais Menores', nomeOriginal: 'Conjure Minor Elementals', circulo: 4,
      escola: 'conjuracao', tempo: '1 minuto', alcance: '27 m', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'mago'],
      resumo: 'Invoca elementais menores: 1 de ND 2, 2 de ND 1, 4 de ND 1/2 ou 8 de ND 1/4. São aliados, obedecem ordens verbais e agem na própria iniciativa.',
      emNivelSuperior: 'dobra a quantidade no 6º, triplica no 8º'
    },
    {
      id: 'conjurar-seres-da-floresta', nome: 'Conjurar Seres da Floresta', nomeOriginal: 'Conjure Woodland Beings', circulo: 4,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (uma baga de azevinho por criatura)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'Criaturas feéricas surgem em seu auxílio: 1 de ND 2, 2 de ND 1, 4 de ND 1/2 ou 8 de ND 1/4. Aliadas, obedecem ordens verbais e agem na própria iniciativa.',
      emNivelSuperior: 'dobra a quantidade no 6º, triplica no 8º'
    },
    {
      id: 'controlar-aguas', nome: 'Controlar Águas', nomeOriginal: 'Control Water', circulo: 4,
      escola: 'transmutacao', tempo: '1 ação', alcance: '90 m', componentes: 'V, S, M (uma gota d\'água e uma pitada de pó)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['clerigo', 'druida', 'mago'],
      resumo: 'Domina a água num cubo de 30 m: erguer o nível em até 6 m, abrir um canal seco, mudar a correnteza ou criar um redemoinho (salvaguarda de Força; 2d8 de concussão, metade se passar). Um efeito por turno, trocável com sua ação.',
      dano: '2d8 concussão (redemoinho)', salvaguarda: 'FOR metade'
    },
    {
      id: 'adivinhacao-ritual', nome: 'Adivinhação', nomeOriginal: 'Divination', circulo: 4,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (incenso e oferenda sacrificial apropriada, 25 po consumidos)',
      duracao: 'Instantânea', concentracao: false, ritual: true, classes: ['druida', 'clerigo'],
      resumo: 'Uma pergunta sobre meta, evento ou atividade que ocorra em até 7 dias: seus deuses respondem com uma frase curta, verdadeira — um presságio, um conselho ou um enigma. Usos repetidos antes de descanso longo têm chance cumulativa de resposta aleatória.'
    },
    {
      id: 'dominar-besta', nome: 'Dominar Besta', nomeOriginal: 'Dominate Beast', circulo: 4,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida', 'feiticeiro'],
      resumo: 'Uma besta faz salvaguarda de Sabedoria (vantagem se você ou aliados a combatem) ou fica enfeitiçada e obedece seus comandos telepáticos; com sua ação você assume controle total até o fim do turno. Cada dano sofrido permite novo teste.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: 'duração: 10 min (5º), 1 h (6º), 8 h (7º+)'
    },
    {
      id: 'fabricar', nome: 'Fabricar', nomeOriginal: 'Fabricate', circulo: 4,
      escola: 'transmutacao', tempo: '10 minutos', alcance: '36 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Converte matéria-prima em produto acabado do mesmo material: madeira em ponte, corda em escada, pano em roupas (cubo de 3 m; 1,5 m se mineral). Itens que exigem arte fina pedem proficiência com as ferramentas do ofício.'
    },
    {
      id: 'cao-fiel', nome: 'Cão Fiel', nomeOriginal: 'Faithful Hound', circulo: 4,
      escola: 'conjuracao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (apito de prata, osso e barbante)',
      duracao: '8 horas', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Um cão de guarda espectral invisível vigia um ponto: late alto se criatura Pequena+ se aproximar a 9 m sem a senha, enxerga o invisível e ignora ilusões. Morde intrusos a 1,5 m: +ataque com seu bônus mágico, 4d8 de dano perfurante.',
      dano: '4d8 perfurante'
    },
    {
      id: 'escudo-de-fogo', nome: 'Escudo de Fogo', nomeOriginal: 'Fire Shield', circulo: 4,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (um pouco de fósforo ou um vaga-lume)',
      duracao: '10 minutos', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Chamas finas envolvem seu corpo (luz em 3 m): escolha escudo QUENTE (resistência a dano de frio) ou FRIO (resistência a fogo). Quem o acerta corpo a corpo a 1,5 m sofre 2d8 de dano — de fogo (quente) ou de frio (frio).',
      dano: '2d8 fogo/frio (retaliação)'
    },
    {
      id: 'liberdade-de-movimento', nome: 'Liberdade de Movimento', nomeOriginal: 'Freedom of Movement', circulo: 4,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (tira de couro amarrada ao braço)',
      duracao: '1 hora', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'druida', 'patrulheiro'],
      resumo: 'O alvo ignora terreno difícil, e magias não conseguem reduzir seu deslocamento nem deixá-lo paralisado ou impedido. Gasta 1,5 m para escapar de agarrões não-mágicos, e move-se e luta normalmente debaixo d\'água.'
    },
    {
      id: 'inseto-gigante', nome: 'Inseto Gigante', nomeOriginal: 'Giant Insect', circulo: 4,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Transforma insetos comuns em versões gigantes sob seu comando: até 10 centopeias, 3 aranhas, 5 vespas ou 1 escorpião. Obedecem ordens verbais; revertem ao normal quando a magia acaba ou ao morrerem.'
    },
    {
      id: 'terreno-alucinatorio', nome: 'Terreno Alucinatório', nomeOriginal: 'Hallucinatory Terrain', circulo: 4,
      escola: 'ilusao', tempo: '10 minutos', alcance: '90 m', componentes: 'V, S, M (pedra, graveto e planta verde)',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['bardo', 'druida', 'bruxo', 'mago'],
      resumo: 'Um cubo de 45 m de terreno natural parece, soa e cheira como outro tipo de terreno: um pântano vira estrada firme, um precipício vira campina. Estruturas e criaturas não mudam. Ver através exige Investigação (Inteligência) contra sua CD.'
    },
    {
      id: 'tempestade-de-gelo', nome: 'Tempestade de Gelo', nomeOriginal: 'Ice Storm', circulo: 4,
      escola: 'evocacao', tempo: '1 ação', alcance: '90 m', componentes: 'V, S, M (pó e gotas d\'água)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Granizo martelante despenca num cilindro de 6 m de raio por 12 m de altura: salvaguarda de Destreza, sofrendo 2d8 de concussão + 4d6 de frio (metade se passar). O chão vira terreno difícil até o fim do seu próximo turno.',
      dano: '2d8 concussão + 4d6 frio', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d8 de concussão por espaço acima do 4º'
    },
    {
      id: 'localizar-criatura', nome: 'Localizar Criatura', nomeOriginal: 'Locate Creature', circulo: 4,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (um tufo de pelo de cão de caça)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['bardo', 'clerigo', 'druida', 'paladino', 'patrulheiro', 'mago'],
      resumo: 'Sente a direção de uma criatura familiar ou do tipo mais próximo (num raio de 300 m), enquanto ela se mover. Água corrente com 3 m+ de largura quebra o rastro; não funciona se o alvo estiver disfarçado por transmutação.'
    },
    {
      id: 'assassino-fantasmagorico', nome: 'Assassino Fantasmagórico', nomeOriginal: 'Phantasmal Killer', circulo: 4,
      escola: 'ilusao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Extrai o pior pesadelo do alvo e o materializa (só ele vê): salvaguarda de Sabedoria ou fica amedrontado; ao fim de cada turno dele, repete o teste — falhando, sofre 4d10 de dano psíquico. Passando, a magia acaba.',
      dano: '4d10 psíquico', salvaguarda: 'SAB anula',
      emNivelSuperior: '+1d10 por espaço acima do 4º'
    },
    {
      id: 'santuario-particular', nome: 'Santuário Particular', nomeOriginal: 'Private Sanctum', circulo: 4,
      escola: 'abjuracao', tempo: '10 minutos', alcance: '36 m', componentes: 'V, S, M (folha de chumbo, vidro opaco, algodão e giz)',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Protege uma área cúbica (até 30 m): escolha os efeitos — som não sai; a área fica opaca por fora; adivinhações e sentidos mágicos não penetram; teletransporte planar bloqueado. Conjurar no mesmo lugar por 1 ano torna permanente.',
      emNivelSuperior: '+30 m de aresta por espaço acima do 4º'
    },
    {
      id: 'esfera-resiliente', nome: 'Esfera Resiliente', nomeOriginal: 'Resilient Sphere', circulo: 4,
      escola: 'evocacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (hemisfério de cristal e outro de goma-arábica)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Uma esfera de força cintilante encerra uma criatura Grande ou menor (salvaguarda de Destreza anula): nada passa por ela em nenhuma direção — dentro, o alvo está seguro E preso. Imune a dano; só Desintegrar a destrói. A esfera pode ser rolada.',
      salvaguarda: 'DES anula'
    },
    {
      id: 'bau-secreto', nome: 'Baú Secreto', nomeOriginal: 'Secret Chest', circulo: 4,
      escola: 'conjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (baú requintado de 5.000 po + réplica minúscula de 50 po)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Esconde um baú (e até 350 L de conteúdo) no Plano Etéreo; a réplica em miniatura o traz de volta ao seu alcance com 1 ação. Após 60 dias, há chance cumulativa por dia de a magia se romper e o baú se perder.'
    },
    {
      id: 'moldar-pedra', nome: 'Moldar Pedra', nomeOriginal: 'Stone Shape', circulo: 4,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (argila mole na forma desejada)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo', 'druida', 'mago'],
      resumo: 'Molda pedra (objeto ou seção de até 1,5 m) na forma que quiser: abre uma passagem em muro, cria uma porta ou um recipiente, sela uma fenda. Formas com partes móveis grosseiras são possíveis; detalhes finos, não.'
    },
    {
      id: 'pele-de-pedra', nome: 'Pele de Pedra', nomeOriginal: 'Stoneskin', circulo: 4,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (pó de diamante de 100 po, consumido)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro', 'feiticeiro', 'mago'],
      resumo: 'A carne do alvo endurece como rocha: resistência a dano contundente, perfurante e cortante NÃO-mágico pela duração.'
    },
    // ============ 5º CÍRCULO ============
    {
      id: 'animar-objetos', nome: 'Animar Objetos', nomeOriginal: 'Animate Objects', circulo: 5,
      escola: 'transmutacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Até dez objetos não-vestidos ganham vida e obedecem seus comandos (ação bônus para ordenar): objetos maiores contam como vários — Médio 2, Grande 4, Enorme 8. Cada um vira um constructo com estatísticas por tamanho, atacando quem você mandar.',
      emNivelSuperior: '+2 objetos por espaço acima do 5º'
    },
    {
      id: 'redoma-antivida', nome: 'Redoma Antivida', nomeOriginal: 'Antilife Shell', circulo: 5,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Uma barreira cintilante de 3 m de raio o acompanha: criaturas VIVAS não podem atravessá-la nem alcançá-lo através dela (mortos-vivos e constructos passam). Se você forçar a barreira contra uma criatura, a magia termina.'
    },
    {
      id: 'mao-arcana', nome: 'Mão Arcana', nomeOriginal: 'Arcane Hand', circulo: 5,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (casca de ovo e luva de pele de cobra)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Uma mão Grande de força reluzente (CA 20, PV = seus máximos, FOR 26): a cada turno, sua ação bônus a move em até 18 m e ela esmaga (4d8 de energia), empurra, agarra ou bloqueia uma criatura.',
      dano: '4d8 energia (punho)',
      emNivelSuperior: '+2d8 no punho por espaço acima do 5º'
    },
    {
      id: 'despertar', nome: 'Despertar', nomeOriginal: 'Awaken', circulo: 5,
      escola: 'transmutacao', tempo: '8 horas', alcance: 'Toque', componentes: 'V, S, M (ágata de 1.000 po, consumida)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'druida'],
      resumo: 'Uma besta ou planta (INT 3-) desperta: ganha INT 10, fala um idioma seu e (planta) capacidade de mover-se. O alvo fica enfeitiçado por 30 dias; depois, escolhe como o tratará dali em diante.'
    },
    {
      id: 'nuvem-mortifera', nome: 'Nuvem Mortífera', nomeOriginal: 'Cloudkill', circulo: 5,
      escola: 'conjuracao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Uma esfera de névoa amarelo-esverdeada (6 m de raio) que se afasta de você 3 m por rodada, contornando o terreno: quem entra ou começa o turno nela faz salvaguarda de Constituição, sofrendo 5d8 de dano de veneno (metade se passar). A névoa é mais densa que o ar e escoa para baixo.',
      dano: '5d8 veneno', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d8 por espaço acima do 5º'
    },
    {
      id: 'comunhao', nome: 'Comunhão', nomeOriginal: 'Commune', circulo: 5,
      escola: 'adivinhacao', tempo: '1 minuto', alcance: 'Pessoal', componentes: 'V, S, M (incenso e água benta ou profana)',
      duracao: '1 minuto', concentracao: false, ritual: true, classes: ['clerigo'],
      resumo: 'Contata sua divindade ou um intermediário: até três perguntas de sim-ou-não, respondidas corretamente ("incerto" quando além do conhecimento divino). Usos repetidos antes de descanso longo arriscam não obter resposta.'
    },
    {
      id: 'comunhao-com-a-natureza', nome: 'Comunhão com a Natureza', nomeOriginal: 'Commune With Nature', circulo: 5,
      escola: 'adivinhacao', tempo: '1 minuto', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: true, classes: ['druida', 'patrulheiro'],
      resumo: 'Torna-se um com a terra num raio de 4,5 km (800 m em cavernas): aprende instantaneamente três fatos à escolha — terreno e águas, criaturas dominantes, presença de povos, celestiais, fadas, corruptores, elementais ou mortos-vivos. Não funciona em construções.'
    },
    {
      id: 'conjurar-elemental', nome: 'Conjurar Elemental', nomeOriginal: 'Conjure Elemental', circulo: 5,
      escola: 'conjuracao', tempo: '1 minuto', alcance: '27 m', componentes: 'V, S, M (incenso, argila, enxofre ou água conforme o elemento)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'mago'],
      resumo: 'Um elemental de ND 5 ou menor surge do elemento presente na área (fogueira, poça, ar). Obedece enquanto você concentrar — SE a concentração quebrar, o elemental fica hostil e livre.',
      emNivelSuperior: '+1 no ND máximo por espaço acima do 5º'
    },
    {
      id: 'contatar-outro-plano', nome: 'Contatar Outro Plano', nomeOriginal: 'Contact Other Plane', circulo: 5,
      escola: 'adivinhacao', tempo: '1 minuto', alcance: 'Pessoal', componentes: 'V',
      duracao: '1 minuto', concentracao: false, ritual: true, classes: ['bruxo', 'mago'],
      resumo: 'Sua mente toca um semideus ou entidade planar: salvaguarda de Inteligência CD 15 — falha causa 6d6 de dano psíquico e insanidade até descanso longo; sucesso permite CINCO perguntas respondidas com uma palavra.',
      dano: '6d6 psíquico (falha)', salvaguarda: 'INT (própria, CD 15)'
    },
    {
      id: 'contagio', nome: 'Contágio', nomeOriginal: 'Contagion', circulo: 5,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: '7 dias', concentracao: false, ritual: false, classes: ['clerigo', 'druida'],
      resumo: 'Ataque corpo a corpo mágico inflige doença: o alvo fica envenenado e, após 3 falhas em salvaguardas de Constituição (uma ao fim de cada turno; 3 sucessos curam), a doença escolhida se instala por 7 dias — cegueira, febre imunda, mente febril, convulsões ou podridão.',
      salvaguarda: 'CON (ver texto)'
    },
    {
      id: 'criacao', nome: 'Criação', nomeOriginal: 'Creation', circulo: 5,
      escola: 'ilusao', tempo: '1 minuto', alcance: '9 m', componentes: 'V, S, M (fiapo do material a criar)',
      duracao: 'Especial', concentracao: false, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Tece matéria sombria do Plano das Sombras na forma de um objeto (cubo de 1,5 m) de matéria vegetal ou mineral: a duração depende do material — tecido/madeira horas, pedra/cristal minutos, metais preciosos instantes. Usar como componente ou moeda falha quando a magia expira.',
      emNivelSuperior: '+1,5 m de cubo por espaço acima do 5º'
    },
    {
      id: 'dissipar-o-bem-e-o-mal', nome: 'Dissipar o Bem e o Mal', nomeOriginal: 'Dispel Evil and Good', circulo: 5,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (água benta ou prata e ferro em pó)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['clerigo', 'paladino'],
      resumo: 'Celestiais, elementais, fadas, corruptores e mortos-vivos têm desvantagem para atacá-lo. Pode encerrar a magia para: libertar um aliado enfeitiçado/amedrontado/possuído por essas criaturas, ou desterrar uma delas (salvaguarda de Carisma ou volta ao plano natal).',
      salvaguarda: 'CAR anula (desterro)'
    },
    {
      id: 'dominar-pessoa', nome: 'Dominar Pessoa', nomeOriginal: 'Dominate Person', circulo: 5,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Um humanoide faz salvaguarda de Sabedoria (vantagem se em combate com você) ou fica enfeitiçado e obedece comandos telepáticos; sua ação assume controle total até o fim do turno. Cada dano sofrido permite novo teste.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: 'duração: 10 min (6º), 1 h (7º), 8 h (8º+)'
    },
    {
      id: 'sonho', nome: 'Sonho', nomeOriginal: 'Dream', circulo: 5,
      escola: 'ilusao', tempo: '1 minuto', alcance: 'Especial', componentes: 'V, S, M (areia, tinta e uma pena de pássaro canoro)',
      duracao: '8 horas', concentracao: false, ritual: false, classes: ['bardo', 'bruxo', 'mago'],
      resumo: 'Você (ou um mensageiro tocado) entra nos sonhos de uma criatura conhecida no mesmo plano: molda a paisagem onírica e conversa. Pode virar pesadelo (com salvaguarda de Sabedoria): o alvo não descansa e sofre 3d6 de dano psíquico ao acordar.',
      dano: '3d6 psíquico (pesadelo)', salvaguarda: 'SAB anula (pesadelo)'
    },
    {
      id: 'geas', nome: 'Missão Obrigatória', nomeOriginal: 'Geas', circulo: 5,
      escola: 'encantamento', tempo: '1 minuto', alcance: '18 m', componentes: 'V',
      duracao: '30 dias', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'druida', 'paladino', 'mago'],
      resumo: 'Impõe um comando mágico a uma criatura que o entenda (salvaguarda de Sabedoria anula): agir contra a ordem custa 5d10 de dano psíquico (1×/dia). Comandos suicidas encerram a magia. Remover exige Remover Maldição, Restauração Maior ou Desejo.',
      dano: '5d10 psíquico (desobediência)', salvaguarda: 'SAB anula',
      emNivelSuperior: 'duração 1 ano (7º-8º); até ser removida (9º)'
    },
    {
      id: 'santificar', nome: 'Santificar', nomeOriginal: 'Hallow', circulo: 5,
      escola: 'evocacao', tempo: '24 horas', alcance: 'Toque', componentes: 'V, S, M (ervas, óleos e incenso de 1.000 po, consumidos)',
      duracao: 'até ser dissipada', concentracao: false, ritual: false, classes: ['clerigo'],
      resumo: 'Consagra um local (raio de até 18 m): celestiais, elementais, fadas, corruptores e mortos-vivos não entram nem enfeitiçam/amedrontam/possuem quem está dentro. Escolha ainda um efeito extra ligado à área (coragem, silêncio, luz eterna, proteção contra energia etc.), com salvaguarda de Carisma para resistir.',
      salvaguarda: 'CAR (efeito extra)'
    },
    {
      id: 'imobilizar-monstro', nome: 'Imobilizar Monstro', nomeOriginal: 'Hold Monster', circulo: 5,
      escola: 'encantamento', tempo: '1 ação', alcance: '27 m', componentes: 'V, S, M (um pedacinho de ferro)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma criatura qualquer (exceto mortos-vivos) faz salvaguarda de Sabedoria ou fica PARALISADA pela duração; repete o teste ao fim de cada turno.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: '+1 alvo por espaço acima do 5º'
    },
    {
      id: 'praga-de-insetos', nome: 'Praga de Insetos', nomeOriginal: 'Insect Plague', circulo: 5,
      escola: 'conjuracao', tempo: '1 ação', alcance: '90 m', componentes: 'V, S, M (açúcar, grãos e banha)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['clerigo', 'druida', 'feiticeiro'],
      resumo: 'Uma esfera de 6 m de raio fervilha de gafanhotos: área levemente obscurecida e terreno difícil; quem entra ou começa o turno nela faz salvaguarda de Constituição, sofrendo 4d10 de dano perfurante (metade se passar).',
      dano: '4d10 perfurante', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d10 por espaço acima do 5º'
    },
    {
      id: 'conhecimento-lendario', nome: 'Conhecimento Lendário', nomeOriginal: 'Legend Lore', circulo: 5,
      escola: 'adivinhacao', tempo: '10 minutos', alcance: 'Pessoal', componentes: 'V, S, M (incenso de 250 po consumido + 4 varetas de marfim de 50 po)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'mago'],
      resumo: 'Nomeie ou descreva pessoa, lugar ou objeto lendário: lendas, histórias e saber oculto sobre ele afloram à sua mente — mais precisos quanto mais você já souber ou estiver perto do alvo.'
    },
    {
      id: 'despistar', nome: 'Despistar', nomeOriginal: 'Mislead', circulo: 5,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'S',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'Você fica invisível e uma cópia ilusória sua surge no seu lugar: a cópia se move e age ao seu comando (ação bônus), e você pode ver e ouvir através dela. A invisibilidade (mas não a cópia) termina se você atacar ou conjurar.'
    },
    {
      id: 'modificar-memoria', nome: 'Modificar Memória', nomeOriginal: 'Modify Memory', circulo: 5,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'Salvaguarda de Sabedoria (vantagem em combate) ou o alvo fica enfeitiçado e incapacitado enquanto você reescreve UMA memória das últimas 24 horas (até 10 minutos de evento). Memórias absurdas podem ser descartadas pela mente do alvo.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: 'memórias mais antigas: 7 dias (6º), 30 dias (7º), 1 ano (8º), qualquer (9º)'
    },
    {
      id: 'atravessar-paredes', nome: 'Atravessar Paredes', nomeOriginal: 'Passwall', circulo: 5,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (uma pitada de gergelim)',
      duracao: '1 hora', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Abre uma passagem em muro de madeira, gesso ou pedra (1,5 m largura × 2,4 m altura × 6 m de profundidade) pela duração. Quando some, criaturas dentro são expelidas ilesas para o lado mais próximo.'
    },
    {
      id: 'vinculo-planar', nome: 'Vínculo Planar', nomeOriginal: 'Planar Binding', circulo: 5,
      escola: 'abjuracao', tempo: '1 hora', alcance: '18 m', componentes: 'V, S, M (joia de 1.000 po, consumida)',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'druida', 'mago'],
      resumo: 'Compele um celestial, elemental, fada ou corruptor presente (geralmente preso num círculo mágico) a servi-lo: salvaguarda de Carisma ou obedece suas instruções pela duração — a contragosto, se hostil, cumprindo a letra da ordem.',
      salvaguarda: 'CAR anula',
      emNivelSuperior: 'duração: 10 dias (6º), 30 dias (7º), 180 dias (8º), 1 ano e 1 dia (9º)'
    },
    {
      id: 'reencarnar', nome: 'Reencarnar', nomeOriginal: 'Reincarnate', circulo: 5,
      escola: 'transmutacao', tempo: '1 hora', alcance: 'Toque', componentes: 'V, S, M (óleos raros de 1.000 po, consumidos)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['druida'],
      resumo: 'Devolve à vida um humanoide morto há até 10 dias — num CORPO NOVO de raça sorteada. A alma precisa estar livre e disposta; o personagem mantém memórias e capacidades, trocando os traços raciais pelos da nova forma.'
    },
    {
      id: 'videncia', nome: 'Vidência', nomeOriginal: 'Scrying', circulo: 5,
      escola: 'adivinhacao', tempo: '10 minutos', alcance: 'Pessoal', componentes: 'V, S, M (foco de 1.000 po: bola de cristal, espelho de prata ou pia com água benta)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['bardo', 'clerigo', 'druida', 'bruxo', 'mago'],
      resumo: 'Vê e ouve uma criatura específica no mesmo plano (salvaguarda de Sabedoria; modificada por quão bem você a conhece e por ter algo dela): um sensor invisível a acompanha. Pode também espiar um LOCAL já visitado ou conhecido.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'parecer', nome: 'Parecer', nomeOriginal: 'Seeming', circulo: 5,
      escola: 'ilusao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: '8 horas', concentracao: false, ritual: false, classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Muda a aparência de quantas criaturas quiser ao alcance (salvaguarda de Carisma para relutantes): roupas, armaduras, rostos e corpos parecem outros (até 30 cm a mais ou menos). O disfarce não resiste ao toque; ver através exige Investigação contra sua CD.',
      salvaguarda: 'CAR anula (relutantes)'
    },
    {
      id: 'telecinesia', nome: 'Telecinesia', nomeOriginal: 'Telekinesis', circulo: 5,
      escola: 'transmutacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Move pelo pensamento, a cada turno (ação): uma CRIATURA Enorme- (disputa entre sua conjuração e a Força dela — erguida, é movida em até 9 m e pode ficar impedida) ou um OBJETO de até 500 kg (9 m; se carregado, disputa também). Controle fino é possível.'
    },
    {
      id: 'vinculo-telepatico', nome: 'Vínculo Telepático', nomeOriginal: 'Telepathic Bond', circulo: 5,
      escola: 'adivinhacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (cascas de ovo de duas espécies diferentes)',
      duracao: '1 hora', concentracao: false, ritual: true, classes: ['mago'],
      resumo: 'Liga até oito criaturas voluntárias em rede telepática: comunicação mental entre todas, em qualquer idioma, a qualquer distância no mesmo plano.'
    },
    {
      id: 'circulo-de-teletransporte', nome: 'Círculo de Teletransporte', nomeOriginal: 'Teleportation Circle', circulo: 5,
      escola: 'conjuracao', tempo: '1 minuto', alcance: '3 m', componentes: 'V, M (giz e tintas raras com pedras preciosas, 50 po consumidos)',
      duracao: '1 rodada', concentracao: false, ritual: false, classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Desenha um círculo de 3 m ligado a um círculo PERMANENTE conhecido (você aprende 2 sigilos): um portal cintilante se abre até o fim da próxima rodada. Conjurar no mesmo lugar todo dia por 1 ano cria um círculo permanente novo.'
    },
    {
      id: 'passo-arboreo', nome: 'Passo Arbóreo', nomeOriginal: 'Tree Stride', circulo: 5,
      escola: 'conjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida', 'patrulheiro'],
      resumo: 'Entre numa árvore e saia por outra da mesma espécie a até 150 m (custa 1,5 m de movimento; 1 viagem por rodada). Você percebe a localização das árvores compatíveis ao redor.'
    },
    {
      id: 'muralha-de-forca', nome: 'Muralha de Força', nomeOriginal: 'Wall of Force', circulo: 5,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (pó de gema clara)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Uma parede invisível de força pura (cúpula/esfera de 3 m de raio, ou 10 painéis de 3×3 m): nada físico a atravessa, é imune a dano e ignora dissipar magia — só Desintegrar a destrói. Bloqueia até viagem etérea.'
    },
    {
      id: 'muralha-de-pedra', nome: 'Muralha de Pedra', nomeOriginal: 'Wall of Stone', circulo: 5,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um bloquinho de granito)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Ergue pedra sólida: 10 painéis de 3×3 m (15 cm) ou 3×6 m (7,5 cm), emendados ao terreno. Pode formar pontes, rampas e muralhas (criaturas na linha podem se afastar com salvaguarda de Destreza). Concentrando o tempo todo, torna-se permanente.',
      salvaguarda: 'DES (evitar ser cercado)'
    },
    // ============ 6º CÍRCULO ============
    {
      id: 'barreira-de-laminas', nome: 'Barreira de Lâminas', nomeOriginal: 'Blade Barrier', circulo: 6,
      escola: 'evocacao', tempo: '1 ação', alcance: '27 m', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['clerigo'],
      resumo: 'Um muro de lâminas giratórias (reta de 30×6 m ou anel de 18 m de diâmetro; cobertura de 3/4): quem entra ou começa o turno na parede faz salvaguarda de Destreza, sofrendo 6d10 de dano cortante (metade se passar).',
      dano: '6d10 cortante', salvaguarda: 'DES metade'
    },
    {
      id: 'relampago-em-cadeia', nome: 'Relâmpago em Cadeia', nomeOriginal: 'Chain Lightning', circulo: 6,
      escola: 'evocacao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (pelo, âmbar e três alfinetes de prata)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Um raio salta do alvo principal para até 3 outros a 9 m dele: cada um faz salvaguarda de Destreza, sofrendo 10d8 de dano elétrico (metade se passar).',
      dano: '10d8 elétrico', salvaguarda: 'DES metade',
      emNivelSuperior: '+1 salto por espaço acima do 6º'
    },
    {
      id: 'circulo-da-morte', nome: 'Círculo da Morte', nomeOriginal: 'Circle of Death', circulo: 6,
      escola: 'necromancia', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (pó de pérola negra de 500 po)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma esfera de 18 m de raio de energia negativa: cada criatura na área faz salvaguarda de Constituição, sofrendo 8d6 de dano necrótico (metade se passar).',
      dano: '8d6 necrótico', salvaguarda: 'CON metade',
      emNivelSuperior: '+2d6 por espaço acima do 6º'
    },
    {
      id: 'conjurar-fada', nome: 'Conjurar Fada', nomeOriginal: 'Conjure Fey', circulo: 6,
      escola: 'conjuracao', tempo: '1 minuto', alcance: '27 m', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'bruxo'],
      resumo: 'Uma criatura feérica (ou besta em forma de espírito feérico) de ND 6 ou menor surge: aliada enquanto você concentrar — se a concentração quebrar, ela fica hostil e livre.',
      emNivelSuperior: '+1 no ND máximo por espaço acima do 6º'
    },
    {
      id: 'contingencia', nome: 'Contingência', nomeOriginal: 'Contingency', circulo: 6,
      escola: 'evocacao', tempo: '10 minutos', alcance: 'Pessoal', componentes: 'V, S, M (estatueta sua em marfim com gemas, 1.500 po)',
      duracao: '10 dias', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Prepara uma magia de até 5º círculo (que mire você, tempo de 1 ação) para disparar SOZINHA quando a condição que você descrever ocorrer — ex.: Respirar na Água quando submerso. Uma contingência por vez.'
    },
    {
      id: 'criar-morto-vivo', nome: 'Criar Morto-Vivo', nomeOriginal: 'Create Undead', circulo: 6,
      escola: 'necromancia', tempo: '1 minuto', alcance: '3 m', componentes: 'V, S, M (pote de terra de cova, pote de água salobra e ônix de 150 po por cadáver)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo', 'bruxo', 'mago'],
      resumo: 'Só à noite: transforma até 3 cadáveres de humanoides Médios em CARNIÇAIS sob seu comando (ordens com ação bônus, a até 36 m). O controle dura 24 horas — reconjure antes de expirar ou eles se libertam.',
      emNivelSuperior: '4 carniçais (7º); 5 carniçais ou 2 ghasts/wights (8º); 6 carniçais ou 3 ghasts/wights ou 2 múmias (9º)'
    },
    {
      id: 'desintegrar', nome: 'Desintegrar', nomeOriginal: 'Disintegrate', circulo: 6,
      escola: 'transmutacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (magnetita e pó)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Um raio verde e fino: salvaguarda de Destreza ou o alvo sofre 10d6+40 de dano de energia — reduzido a 0 PV, vira pó fino (junto com o que veste). Desfaz criaturas de força, objetos Grandes- e Muralhas de Força. Ressurreição só via Ressurreição Verdadeira ou Desejo.',
      dano: '10d6+40 energia', salvaguarda: 'DES anula',
      emNivelSuperior: '+3d6 por espaço acima do 6º'
    },
    {
      id: 'mau-olhado', nome: 'Mau-Olhado', nomeOriginal: 'Eyebite', circulo: 6,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Seus olhos se tornam poços de poder: a cada turno (ação), mire uma criatura a 18 m que possa vê-lo — salvaguarda de Sabedoria ou é posta para DORMIR, entra em PÂNICO (amedrontada, foge) ou fica ENJOADA (desvantagem em ataques e testes).',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'encontrar-o-caminho', nome: 'Encontrar o Caminho', nomeOriginal: 'Find the Path', circulo: 6,
      escola: 'adivinhacao', tempo: '1 minuto', alcance: 'Pessoal', componentes: 'V, S, M (instrumentos de adivinhação + objeto do local desejado)',
      duracao: 'até 24 horas', concentracao: true, ritual: false, classes: ['bardo', 'clerigo', 'druida'],
      resumo: 'Revela o caminho físico mais curto até um LOCAL específico e fixo que você conheça, no mesmo plano: sabe a distância e a direção enquanto viajar, e as escolhas certas em bifurcações.'
    },
    {
      id: 'carne-para-pedra', nome: 'Carne para Pedra', nomeOriginal: 'Flesh to Stone', circulo: 6,
      escola: 'transmutacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (cal, água e terra)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bruxo', 'mago'],
      resumo: 'Salvaguarda de Constituição ou o alvo começa a petrificar (impedido; repete o teste ao fim de cada turno): três falhas = PETRIFICADO pela duração; três sucessos = livre. Concentrando o minuto inteiro, a petrificação é permanente até removida.',
      salvaguarda: 'CON (3 falhas petrificam)'
    },
    {
      id: 'interdicao', nome: 'Interdição', nomeOriginal: 'Forbiddance', circulo: 6,
      escola: 'abjuracao', tempo: '10 minutos', alcance: 'Toque', componentes: 'V, S, M (água benta, incenso raro e pó de rubi de 1.000 po)',
      duracao: '24 horas', concentracao: false, ritual: true, classes: ['clerigo'],
      resumo: 'Sela uma área (até 40 mil pés²) contra viagem mágica: teletransporte e portais falham. Celestiais, elementais, fadas, corruptores e mortos-vivos (escolha os tipos) sofrem 5d10 de dano radiante ou necrótico ao entrar. 30 dias seguidos tornam permanente.',
      dano: '5d10 radiante/necrótico'
    },
    {
      id: 'esfera-congelante', nome: 'Esfera Congelante', nomeOriginal: 'Freezing Sphere', circulo: 6,
      escola: 'evocacao', tempo: '1 ação', alcance: '90 m', componentes: 'V, S, M (uma pequena esfera de cristal)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Um globo gélido explode em esfera de 18 m de raio: salvaguarda de Constituição, 10d6 de dano de frio (metade se passar). Congela água num quadrado de 9 m (criaturas nadando são presas no gelo). Pode ser arremessada ou guardada como pedra fria (explode em até 1 minuto).',
      dano: '10d6 frio', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d6 por espaço acima do 6º'
    },
    {
      id: 'globo-de-invulnerabilidade', nome: 'Globo de Invulnerabilidade', nomeOriginal: 'Globe of Invulnerability', circulo: 6,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (conta de vidro que estilhaça ao fim)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Uma barreira imóvel de 3 m de raio cintila ao seu redor: magias de 5º círculo ou MENOS não afetam nada dentro dela (mesmo conjuradas com espaço maior... de nível base 5-).',
      emNivelSuperior: 'bloqueia +1 círculo por espaço acima do 6º'
    },
    {
      id: 'guardas-e-avisos', nome: 'Guardas e Avisos', nomeOriginal: 'Guards and Wards', circulo: 6,
      escola: 'abjuracao', tempo: '10 minutos', alcance: 'Toque', componentes: 'V, S, M (incenso, enxofre, giz, ervas e chave de prata)',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'Protege até 2.500 pés² de piso: corredores enevoados (levemente obscurecidos), portas trancadas magicamente ou disfarçadas, escadas cheias de teias, e UM efeito extra por andar (bocas mágicas, nuvem fétida, rajada de vento ou sugestão). Senha isenta criaturas. Uso diário por 1 ano torna permanente.'
    },
    {
      id: 'ferir', nome: 'Ferir', nomeOriginal: 'Harm', circulo: 6,
      escola: 'necromancia', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo'],
      resumo: 'Uma doença virulenta assola o alvo: salvaguarda de Constituição — falha causa 14d6 de dano necrótico (metade se passar) E reduz o PV MÁXIMO pelo mesmo valor por 1 hora (não baixa de 1 PV). Só Restauração Maior ou similar remove antes.',
      dano: '14d6 necrótico', salvaguarda: 'CON metade'
    },
    {
      id: 'banquete-dos-herois', nome: 'Banquete dos Heróis', nomeOriginal: 'Heroes\' Feast', circulo: 6,
      escola: 'conjuracao', tempo: '10 minutos', alcance: '9 m', componentes: 'V, S, M (tigela incrustada de gemas de 1.000 po, consumida)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo', 'druida'],
      resumo: 'Um banquete magnífico para até doze: quem termina a refeição (1 hora) é curado de doenças e venenos, fica imune a veneno e a ficar amedrontado, tem vantagem em salvaguardas de Sabedoria e ganha +2d10 de PV máximo — tudo por 24 horas.'
    },
    {
      id: 'invocacao-instantanea', nome: 'Invocação Instantânea', nomeOriginal: 'Instant Summons', circulo: 6,
      escola: 'conjuracao', tempo: '1 minuto', alcance: 'Toque', componentes: 'V, S, M (safira de 1.000 po)',
      duracao: 'até ser dissipada', concentracao: false, ritual: true, classes: ['mago'],
      resumo: 'Vincula um objeto (até 5 kg) a uma safira: a qualquer momento, esmagar a gema o invoca à sua mão instantaneamente, de onde quer que esteja (mesmo em outro plano). Se outra criatura o segura, você descobre quem e onde.'
    },
    {
      id: 'danca-irresistivel', nome: 'Dança Irresistível', nomeOriginal: 'Irresistible Dance', circulo: 6,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'O alvo começa uma dança cômica e não para: gasta todo o movimento dançando no lugar, tem desvantagem em ataques e salvaguardas de Destreza, e ataques contra ele têm vantagem. Com uma AÇÃO, ele pode fazer salvaguarda de Sabedoria para encerrar.',
      salvaguarda: 'SAB encerra (custa ação)'
    },
    {
      id: 'jarra-magica', nome: 'Jarra Mágica', nomeOriginal: 'Magic Jar', circulo: 6,
      escola: 'necromancia', tempo: '1 minuto', alcance: 'Pessoal', componentes: 'V, S, M (gema, cristal ou relicário de 500 po)',
      duracao: 'até ser dissipada', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Sua alma entra no recipiente; de lá, tenta POSSUIR um humanoide a até 30 m (salvaguarda de Carisma; imunizado por 24 h se passar): você usa o corpo dele (mantendo seus valores mentais) enquanto a alma dele fica presa na jarra. Se o corpo morre, você precisa voltar à jarra ou ao seu corpo.',
      salvaguarda: 'CAR anula (possessão)'
    },
    {
      id: 'sugestao-em-massa', nome: 'Sugestão em Massa', nomeOriginal: 'Mass Suggestion', circulo: 6,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, M (língua de cobra com mel ou óleo doce)',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Sugere um curso de ação razoável (1-2 frases) a até DOZE criaturas que possam ouvi-lo e entendê-lo: salvaguarda de Sabedoria ou seguem a sugestão. Pedidos obviamente daninhos quebram o efeito.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: 'duração: 10 dias (7º), 30 dias (8º), 1 ano e 1 dia (9º)'
    },
    {
      id: 'mover-terra', nome: 'Mover Terra', nomeOriginal: 'Move Earth', circulo: 6,
      escola: 'transmutacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (lâmina de ferro e saquinho com terras variadas)',
      duracao: 'até 2 horas', concentracao: true, ritual: false, classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Remodela terra, areia ou barro num quadrado de até 12 m: ergue ou abaixa a elevação, abre trincheiras, faz colinas e rampas (cada mudança leva 10 minutos). A cada 10 min pode escolher nova área. Não afeta pedra trabalhada nem criaturas diretamente.'
    },
    {
      id: 'aliado-planar', nome: 'Aliado Planar', nomeOriginal: 'Planar Ally', circulo: 6,
      escola: 'conjuracao', tempo: '10 minutos', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo'],
      resumo: 'Roga a sua divindade, que envia um celestial, elemental ou corruptor (ND livre, à escolha dela): o ser não é obrigado a nada — serviços exigem PAGAMENTO negociado (100 po/min, 1.000 po/hora, 10.000 po/dia, ou doações e missões à causa).'
    },
    {
      id: 'ilusao-programada', nome: 'Ilusão Programada', nomeOriginal: 'Programmed Illusion', circulo: 6,
      escola: 'ilusao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (lã e pó de jade de 25 po)',
      duracao: 'até ser dissipada', concentracao: false, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'Programa uma ilusão (objeto, criatura ou cena de até 9 m de cubo, com som) que dispara quando a condição descrita ocorrer: executa a performance por até 5 minutos e hiberna por 10. Investigação contra sua CD revela a farsa.'
    },
    {
      id: 'raio-solar', nome: 'Raio Solar', nomeOriginal: 'Sunbeam', circulo: 6,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (uma lente de aumento)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Uma linha de luz solar (18 m × 1,5 m) jorra da sua mão: salvaguarda de Constituição, 6d8 de dano radiante (metade se passar) e CEGO até seu próximo turno (falha). Mortos-vivos e limos testam com desvantagem. Pela duração, nova rajada a cada turno (ação); a luz é solar de verdade.',
      dano: '6d8 radiante', salvaguarda: 'CON metade'
    },
    {
      id: 'transporte-vegetal', nome: 'Transporte Vegetal', nomeOriginal: 'Transport via Plants', circulo: 6,
      escola: 'conjuracao', tempo: '1 ação', alcance: '3 m', componentes: 'V, S',
      duracao: '1 rodada', concentracao: false, ritual: false, classes: ['druida'],
      resumo: 'Liga uma planta Grande+ a outra planta que você já tenha visto, EM QUALQUER LUGAR do mesmo plano: pela rodada, qualquer criatura pode entrar numa e sair da outra gastando 1,5 m de movimento.'
    },
    {
      id: 'visao-da-verdade', nome: 'Visão da Verdade', nomeOriginal: 'True Seeing', circulo: 6,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (pomada ocular de cogumelo, açafrão e gordura, 25 po consumidos)',
      duracao: '1 hora', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'O alvo ganha VISÃO VERDADEIRA (36 m): enxerga no escuro comum e mágico, vê criaturas e objetos invisíveis, ilusões e metamorfos na forma real, e enxerga o Plano Etéreo.'
    },
    {
      id: 'muralha-de-gelo', nome: 'Muralha de Gelo', nomeOriginal: 'Wall of Ice', circulo: 6,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um pedacinho de quartzo)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Gelo sólido (cúpula de 3 m de raio ou 10 painéis de 3×3 m, 30 cm): quem estiver na linha faz salvaguarda de Destreza (10d6 de frio, metade se passar). Romper um trecho deixa ar gélido: atravessar custa 5d6 de frio (CON metade).',
      dano: '10d6 frio (surgimento)', salvaguarda: 'DES metade',
      emNivelSuperior: '+2d6 no surgimento e +1d6 no ar gélido por espaço acima do 6º'
    },
    {
      id: 'muralha-de-espinhos', nome: 'Muralha de Espinhos', nomeOriginal: 'Wall of Thorns', circulo: 6,
      escola: 'conjuracao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um punhado de espinhos)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Uma cerca viva de arbustos espinhentos (reta de 18×3 m ou anel de 6 m de diâmetro; bloqueia visão): quem está na linha faz salvaguarda de Destreza, 7d8 perfurante (metade se passar). Atravessar é terreno difícil lentíssimo + 7d8 cortante por 1,5 m (DES metade).',
      dano: '7d8 perfurante/cortante', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d8 em ambos os danos por espaço acima do 6º'
    },
    {
      id: 'caminhar-no-vento', nome: 'Caminhar no Vento', nomeOriginal: 'Wind Walk', circulo: 6,
      escola: 'transmutacao', tempo: '1 minuto', alcance: '9 m', componentes: 'V, S, M (fogo e água benta)',
      duracao: '8 horas', concentracao: false, ritual: false, classes: ['druida'],
      resumo: 'Você e até dez criaturas viram névoa etérea: voo 90 m, resistência a dano de arma não-mágica, mas só ação de Disparada. Reverter/retomar a forma gasosa leva 1 minuto (atordoado enquanto muda).'
    },
    {
      id: 'palavra-de-retorno', nome: 'Palavra de Retorno', nomeOriginal: 'Word of Recall', circulo: 6,
      escola: 'conjuracao', tempo: '1 ação', alcance: '1,5 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo'],
      resumo: 'Você e até cinco criaturas voluntárias a 1,5 m se teletransportam instantaneamente para o SANTUÁRIO previamente designado (um local dedicado à sua divindade onde você já usou esta magia).'
    },
    // ============ 7º CÍRCULO ============
    {
      id: 'espada-arcana', nome: 'Espada Arcana', nomeOriginal: 'Arcane Sword', circulo: 7,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (espada miniatura de platina, 250 po)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'Uma espada espectral de força: ataque mágico corpo a corpo contra alvo a até 1,5 m dela, 3d10 de dano de energia. Com ação bônus, move a espada em até 6 m e ataca de novo.',
      dano: '3d10 energia'
    },
    {
      id: 'conjurar-celestial', nome: 'Conjurar Celestial', nomeOriginal: 'Conjure Celestial', circulo: 7,
      escola: 'conjuracao', tempo: '1 minuto', alcance: '27 m', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['clerigo'],
      resumo: 'Um celestial de ND 4 ou menor atende ao chamado: aliado, obedece ordens que não violem sua natureza boa. Some se a magia acabar ou seus PV chegarem a 0.',
      emNivelSuperior: 'ND 5 ou menor com espaço de 9º'
    },
    {
      id: 'palavra-divina', nome: 'Palavra Divina', nomeOriginal: 'Divine Word', circulo: 7,
      escola: 'evocacao', tempo: '1 ação bônus', alcance: '9 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo'],
      resumo: 'Pronuncia a palavra do princípio da criação: criaturas à escolha fazem salvaguarda de Carisma — efeitos por PV atuais (50-: ensurdecida; 40-: +cega; 30-: +atordoada; 20-: MORRE). Celestiais, elementais, fadas e corruptores que falham são devolvidos ao plano de origem.',
      salvaguarda: 'CAR anula'
    },
    {
      id: 'forma-eterea', nome: 'Forma Etérea', nomeOriginal: 'Etherealness', circulo: 7,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '8 horas', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Entra na Fronteira Etérea: vê e ouve o plano de origem (turvo, 18 m), mas atravessa matéria sólida e ignora tudo de lá — só criaturas etéreas interagem com você. Ao fim, retorna no ponto mais próximo desocupado.',
      emNivelSuperior: '+3 criaturas voluntárias por espaço acima do 7º'
    },
    {
      id: 'dedo-da-morte', nome: 'Dedo da Morte', nomeOriginal: 'Finger of Death', circulo: 7,
      escola: 'necromancia', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Dor negativa lancinante: salvaguarda de Constituição, sofrendo 7d8+30 de dano necrótico (metade se passar). Um HUMANOIDE morto por esta magia levanta no seu próximo turno como ZUMBI permanentemente sob suas ordens.',
      dano: '7d8+30 necrótico', salvaguarda: 'CON metade'
    },
    {
      id: 'tempestade-de-fogo', nome: 'Tempestade de Fogo', nomeOriginal: 'Fire Storm', circulo: 7,
      escola: 'evocacao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo', 'druida', 'feiticeiro'],
      resumo: 'Uma muralha de chamas rugintes em até dez cubos de 3 m conectados: salvaguarda de Destreza, sofrendo 7d10 de dano de fogo (metade se passar). Você pode poupar a vegetação da área.',
      dano: '7d10 fogo', salvaguarda: 'DES metade'
    },
    {
      id: 'jaula-de-forca', nome: 'Jaula de Força', nomeOriginal: 'Forcecage', circulo: 7,
      escola: 'evocacao', tempo: '1 ação', alcance: '30 m', componentes: 'V, S, M (pó de rubi de 1.500 po)',
      duracao: '1 hora', concentracao: false, ritual: false, classes: ['bardo', 'bruxo', 'mago'],
      resumo: 'Uma prisão invisível de força: GAIOLA de 6 m (barras, dá pra passar objetos) ou CAIXA sólida de 3 m (nem magia atravessa). Não pode ser dissipada; sair por teletransporte exige salvaguarda de Carisma. Imune a dano.',
      salvaguarda: 'CAR (fuga mágica)'
    },
    {
      id: 'mansao-magnifica', nome: 'Mansão Magnífica', nomeOriginal: 'Magnificent Mansion', circulo: 7,
      escola: 'conjuracao', tempo: '1 minuto', alcance: '90 m', componentes: 'V, S, M (portal de marfim em miniatura, mármore polido e colher de prata, 15 po)',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'Cria uma morada extradimensional (portal visível só a quem você permitir): até 50 cômodos luxuosos, banquete para 100 pessoas e uma centena de servos translúcidos. Quem estiver dentro quando acabar é expelido.'
    },
    {
      id: 'miragem-arcana', nome: 'Miragem Arcana', nomeOriginal: 'Mirage Arcane', circulo: 7,
      escola: 'ilusao', tempo: '10 minutos', alcance: 'Alcance da visão', componentes: 'V, S',
      duracao: '10 dias', concentracao: false, ritual: false, classes: ['bardo', 'druida', 'mago'],
      resumo: 'Faz um terreno de até 1,6 km² parecer, soar, cheirar e até TOCAR como outro: a ilusão inclui elementos táteis (uma ponte ilusória pode ser atravessada) e engana até interação física. Estruturas podem ser adicionadas ou escondidas; criaturas não.'
    },
    {
      id: 'mudanca-de-plano', nome: 'Mudança de Plano', nomeOriginal: 'Plane Shift', circulo: 7,
      escola: 'conjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (bastão bifurcado de metal de 250 po, sintonizado ao plano)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo', 'druida', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Você e até oito criaturas de mãos dadas viajam a outro plano de existência (destino geral ou círculo de teletransporte conhecido). Ofensivo: ataque corpo a corpo mágico + salvaguarda de Carisma, ou o alvo é BANIDO a um plano aleatório.',
      salvaguarda: 'CAR anula (uso ofensivo)'
    },
    {
      id: 'borrifo-prismatico', nome: 'Borrifo Prismático', nomeOriginal: 'Prismatic Spray', circulo: 7,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Oito raios multicoloridos num cone de 18 m: cada criatura é atingida por uma cor ao acaso (d8) — fogo, ácido, elétrico, veneno, frio (10d6, DES metade), petrificação, cegueira ou BANIMENTO a outro plano (8 = dois raios).',
      dano: '10d6 (varia)', salvaguarda: 'DES (varia por cor)'
    },
    {
      id: 'projetar-imagem', nome: 'Projetar Imagem', nomeOriginal: 'Project Image', circulo: 7,
      escola: 'ilusao', tempo: '1 ação', alcance: '800 km', componentes: 'V, S, M (uma réplica sua em miniatura, 5 po)',
      duracao: 'até 24 horas', concentracao: true, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'Uma cópia ilusória sua surge em local conhecido (mesmo plano, qualquer distância): você vê pelos olhos dela e fala através dela; move-a e anima-a com sua ação. Interação física revela a farsa; Investigação contra sua CD idem.'
    },
    {
      id: 'regenerar', nome: 'Regenerar', nomeOriginal: 'Regenerate', circulo: 7,
      escola: 'transmutacao', tempo: '1 minuto', alcance: 'Toque', componentes: 'V, S, M (roda de orações e água benta)',
      duracao: '1 hora', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'druida'],
      resumo: 'O alvo recupera 4d8+15 PV imediatamente e regenera 1 PV a cada rodada (10 PV/min) pela duração. Membros decepados voltam a crescer em 2 minutos (ou reatam na hora se pressionados ao coto).'
    },
    {
      id: 'ressurreicao', nome: 'Ressurreição', nomeOriginal: 'Resurrection', circulo: 7,
      escola: 'necromancia', tempo: '1 hora', alcance: 'Toque', componentes: 'V, S, M (diamante de 1.000 po, consumido)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'clerigo'],
      resumo: 'Devolve à vida uma criatura morta há até um SÉCULO (alma livre e disposta; não de velhice): volta com todos os PV, ferimentos mortais fechados, venenos e doenças neutralizados. Penalidade temporária de −4 em rolagens, reduzindo a cada descanso longo.'
    },
    {
      id: 'reverter-gravidade', nome: 'Reverter Gravidade', nomeOriginal: 'Reverse Gravity', circulo: 7,
      escola: 'transmutacao', tempo: '1 ação', alcance: '30 m', componentes: 'V, S, M (magnetita e limalha de ferro)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Num cilindro de 15 m de raio × 30 m de altura, a gravidade INVERTE: tudo que não estiver preso "cai" para cima (salvaguarda de Destreza para se agarrar). No topo da área, o objeto flutua; quando a magia acaba, tudo despenca.',
      salvaguarda: 'DES (agarrar-se)'
    },
    {
      id: 'sequestrar', nome: 'Sequestrar', nomeOriginal: 'Sequester', circulo: 7,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (pó de gemas de 5.000 po, consumido)',
      duracao: 'até ser dissipada', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Esconde um objeto ou criatura VOLUNTÁRIA: fica invisível, indetectável por adivinhação e fora de vidência. Criatura entra em animação suspensa (não envelhece). Defina a condição que encerra a magia (ex.: "quando o reino precisar").'
    },
    {
      id: 'simulacro', nome: 'Simulacro', nomeOriginal: 'Simulacrum', circulo: 7,
      escola: 'ilusao', tempo: '12 horas', alcance: 'Toque', componentes: 'V, S, M (neve/gelo no tamanho da criatura + rubi em pó de 1.500 po, consumidos)',
      duracao: 'até ser dissipada', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Esculpe uma cópia de neve de uma criatura (besta ou humanoide presente durante todo o ritual): o duplo tem METADE dos PV máximos, mesmas estatísticas, sem equipamento — e obedece você. Não aprende nem recupera espaços de magia; reparo custa 100 po/PV. Um simulacro por vez.'
    },
    {
      id: 'simbolo', nome: 'Símbolo', nomeOriginal: 'Symbol', circulo: 7,
      escola: 'abjuracao', tempo: '1 minuto', alcance: 'Toque', componentes: 'V, S, M (mercúrio, fósforo, diamante e opala em pó, 1.000 po consumidos)',
      duracao: 'até ser dissipada', concentracao: false, ritual: false, classes: ['bardo', 'clerigo', 'mago'],
      resumo: 'Grava um glifo oculto (Percepção contra sua CD) que dispara com a condição definida: escolha o efeito — MORTE (10d10 necrótico, CON metade), discórdia, medo, insanidade, dor atordoante, sono ou aturdimento, atingindo todos na esfera de 18 m.',
      dano: '10d10 necrótico (Morte)', salvaguarda: 'varia por efeito'
    },
    {
      id: 'teletransporte', nome: 'Teletransporte', nomeOriginal: 'Teleport', circulo: 7,
      escola: 'conjuracao', tempo: '1 ação', alcance: '3 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Transporta você e até oito criaturas (ou um objeto Grande) a QUALQUER destino no mesmo plano: a precisão depende da familiaridade — de "muito familiar" (quase certo) a "descrição vaga" (risco de erro grave ou acidente). Objetos associados ao destino garantem chegada perfeita.'
    },
    // ============ 8º CÍRCULO ============
    {
      id: 'formas-animais', nome: 'Formas Animais', nomeOriginal: 'Animal Shapes', circulo: 8,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'até 24 horas', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Transforma quantas criaturas voluntárias quiser em BESTAS (ND 4-, tamanho Grande-): cada uma ganha as estatísticas da nova forma (PV temporários da forma), mantendo mente e alinhamento. Você pode trocar as formas com uma ação.'
    },
    {
      id: 'campo-antimagia', nome: 'Campo Antimagia', nomeOriginal: 'Antimagic Field', circulo: 8,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (ferro em pó ou limalha)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['clerigo', 'mago'],
      resumo: 'Uma esfera de 3 m de raio o acompanha, imune à magia: dentro dela, magias são suprimidas, itens mágicos viram mundanos, invocações somem e efeitos mágicos não entram. Nem Dissipar Magia a afeta.'
    },
    {
      id: 'antipatia-simpatia', nome: 'Antipatia/Simpatia', nomeOriginal: 'Antipathy/Sympathy', circulo: 8,
      escola: 'encantamento', tempo: '1 hora', alcance: '18 m', componentes: 'V, S, M (alume no vinagre ou gotas de mel)',
      duracao: '10 dias', concentracao: false, ritual: false, classes: ['druida', 'mago'],
      resumo: 'Encanta um alvo (criatura Enorme-, objeto ou área de 60 m) para um tipo de criatura: ANTIPATIA repele (salvaguarda de Sabedoria ou amedrontada, foge); SIMPATIA atrai (falha = compelida a se aproximar). Testes repetidos a cada 24 h.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'clone', nome: 'Clone', nomeOriginal: 'Clone', circulo: 8,
      escola: 'necromancia', tempo: '1 hora', alcance: 'Toque', componentes: 'V, S, M (diamante de 1.000 po + 2,5 cm³ de carne + recipiente de 2.000 po, consumidos)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Cultiva uma cópia inerte de uma criatura viva (maturação: 120 dias; pode ser mais jovem): se o original morrer, a alma migra ao clone — que É a criatura, com memórias e capacidades, sem o equipamento. Os restos originais viram inertes.'
    },
    {
      id: 'controlar-o-clima', nome: 'Controlar o Clima', nomeOriginal: 'Control Weather', circulo: 8,
      escola: 'transmutacao', tempo: '10 minutos', alcance: 'Pessoal', componentes: 'V, S, M (incenso e pedaços de terra e madeira na água)',
      duracao: 'até 8 horas', concentracao: true, ritual: false, classes: ['clerigo', 'druida', 'mago'],
      resumo: 'Domina o clima num raio de 8 km (precisa de céu aberto): muda precipitação, temperatura e vento em estágios graduais (cada mudança leva 1d4×10 minutos) — de céu limpo a tempestade, de calor tórrido a nevasca.'
    },
    {
      id: 'semiplano', nome: 'Semiplano', nomeOriginal: 'Demiplane', circulo: 8,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'S',
      duracao: '1 hora', concentracao: false, ritual: false, classes: ['bruxo', 'mago'],
      resumo: 'Uma porta sombria surge numa superfície plana: leva a um semiplano — sala vazia de 9 m de lado (pedra ou madeira). Reconjurar pode reabrir o MESMO semiplano (ou o de outro conjurador cujo componente você conheça). Quem fica dentro quando fecha, fica preso.'
    },
    {
      id: 'dominar-monstro', nome: 'Dominar Monstro', nomeOriginal: 'Dominate Monster', circulo: 8,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'QUALQUER criatura faz salvaguarda de Sabedoria (vantagem se em combate com você) ou fica enfeitiçada e obedece comandos telepáticos; sua ação assume controle total até o fim do turno. Cada dano sofrido permite novo teste.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: 'duração 8 h com espaço de 9º'
    },
    {
      id: 'terremoto', nome: 'Terremoto', nomeOriginal: 'Earthquake', circulo: 8,
      escola: 'evocacao', tempo: '1 ação', alcance: '150 m', componentes: 'V, S, M (terra, pedra e argila)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['clerigo', 'druida', 'feiticeiro'],
      resumo: 'O chão convulsiona num círculo de 30 m de raio: terreno difícil, concentrações quebram (CD 20), criaturas caem (salvaguarda de Destreza); FENDAS engolem quem falhar (DES) e ESTRUTURAS desabam (dano macico, soterramento). Devastação de área em escala épica.',
      salvaguarda: 'DES/CON (vários efeitos)'
    },
    {
      id: 'mente-debil', nome: 'Mente Débil', nomeOriginal: 'Feeblemind', circulo: 8,
      escola: 'encantamento', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (esferas de argila, cristal, vidro ou mineral)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'druida', 'bruxo', 'mago'],
      resumo: 'Estilhaça o intelecto: 4d6 de dano psíquico + salvaguarda de Inteligência — falha reduz INT e CAR a 1 (sem magias, idiomas ou comunicação; ainda reconhece e protege amigos). Novo teste a cada 30 dias; Restauração Maior ou superior remove.',
      dano: '4d6 psíquico', salvaguarda: 'INT (reduz mente)'
    },
    {
      id: 'labia', nome: 'Lábia', nomeOriginal: 'Glibness', circulo: 8,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V',
      duracao: '1 hora', concentracao: false, ritual: false, classes: ['bardo', 'bruxo'],
      resumo: 'Pela duração, em qualquer teste de Carisma você pode TROCAR o resultado do d20 por 15. Além disso, magias de detectar mentiras indicam que você sempre fala a verdade — não importa o que diga.'
    },
    {
      id: 'aura-sagrada', nome: 'Aura Sagrada', nomeOriginal: 'Holy Aura', circulo: 8,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (relicário de 1.000 po)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['clerigo'],
      resumo: 'Luz divina envolve você e aliados a 9 m: vantagem em TODAS as salvaguardas, e ataques contra os protegidos têm desvantagem. Corruptor ou morto-vivo que acerte um protegido corpo a corpo faz salvaguarda de Constituição ou fica CEGO até a magia acabar.',
      salvaguarda: 'CON (cegueira do atacante)'
    },
    {
      id: 'nuvem-incendiaria', nome: 'Nuvem Incendiária', nomeOriginal: 'Incendiary Cloud', circulo: 8,
      escola: 'conjuracao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Uma nuvem de fagulhas e fumaça (esfera de 6 m, fortemente obscurecida) que se afasta 3 m por rodada: quem entra ou começa o turno nela faz salvaguarda de Destreza, sofrendo 10d8 de dano de fogo (metade se passar).',
      dano: '10d8 fogo', salvaguarda: 'DES metade'
    },
    {
      id: 'labirinto', nome: 'Labirinto', nomeOriginal: 'Maze', circulo: 8,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Bane o alvo a um labirinto extradimensional (SEM salvaguarda): escapar exige, com uma ação, teste de Inteligência CD 20. Minotauros e demônios-goristro saem automaticamente. Ao sair (ou a magia acabar), reaparece onde estava.'
    },
    {
      id: 'mente-em-branco', nome: 'Mente em Branco', nomeOriginal: 'Mind Blank', circulo: 8,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: '24 horas', concentracao: false, ritual: false, classes: ['bardo', 'mago'],
      resumo: 'O alvo fica IMUNE a dano psíquico, leitura de mente, adivinhações e à condição enfeitiçado. Nem DESEJO consegue ler a mente ou localizar o protegido.'
    },
    {
      id: 'palavra-de-poder-atordoar', nome: 'Palavra de Poder: Atordoar', nomeOriginal: 'Power Word Stun', circulo: 8,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma única palavra esmaga a mente: se o alvo tem 150 PV ou MENOS, fica ATORDOADO (sem salvaguarda inicial; repete Constituição ao fim de cada turno). Acima de 150 PV, nada acontece.',
      salvaguarda: 'CON (para encerrar)'
    },
    {
      id: 'explosao-solar', nome: 'Explosão Solar', nomeOriginal: 'Sunburst', circulo: 8,
      escola: 'evocacao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (fogo e um pedaço de pedra-do-sol)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Luz solar fulgurante numa esfera de 18 m: salvaguarda de Constituição, sofrendo 12d6 de dano radiante (metade se passar) e CEGO por 1 minuto (falha; novo teste ao fim de cada turno). Mortos-vivos e limos testam com desvantagem; dissipa escuridão mágica.',
      dano: '12d6 radiante', salvaguarda: 'CON metade'
    },
    // ============ 9º CÍRCULO ============
    {
      id: 'projecao-astral', nome: 'Projeção Astral', nomeOriginal: 'Astral Projection', circulo: 9,
      escola: 'necromancia', tempo: '1 hora', alcance: '3 m', componentes: 'V, S, M (por criatura: jacinto de 1.000 po + barra de prata de 100 po, consumidos)',
      duracao: 'Especial', concentracao: false, ritual: false, classes: ['clerigo', 'bruxo', 'mago'],
      resumo: 'Você e até oito companheiros projetam corpos astrais no Plano Astral (os corpos físicos ficam em animação suspensa): viajem de lá a outros planos. O cordão prateado é o elo — cortá-lo (raro) mata; morrer no astral devolve ao corpo exausto.'
    },
    {
      id: 'presciencia', nome: 'Presciência', nomeOriginal: 'Foresight', circulo: 9,
      escola: 'adivinhacao', tempo: '1 minuto', alcance: 'Toque', componentes: 'V, S, M (uma pena de beija-flor)',
      duracao: '8 horas', concentracao: false, ritual: false, classes: ['bardo', 'druida', 'bruxo', 'mago'],
      resumo: 'Concede vislumbres do futuro imediato: o alvo não pode ser surpreendido, tem VANTAGEM em ataques, testes e salvaguardas, e ataques contra ele têm DESVANTAGEM — por 8 horas.'
    },
    {
      id: 'portal', nome: 'Portal', nomeOriginal: 'Gate', circulo: 9,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (diamante de 5.000 po)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['clerigo', 'feiticeiro', 'mago'],
      resumo: 'Abre um portal circular (1,5–6 m) ligado a um ponto preciso de OUTRO plano. Pronunciar o nome verdadeiro de uma criatura específica puxa-a através do portal (deuses podem recusar e retaliar).'
    },
    {
      id: 'aprisionamento', nome: 'Aprisionamento', nomeOriginal: 'Imprisonment', circulo: 9,
      escola: 'abjuracao', tempo: '1 minuto', alcance: '9 m', componentes: 'V, S, M (estatueta/retrato do alvo + componente especial de 500 po por DV)',
      duracao: 'até ser dissipada', concentracao: false, ritual: false, classes: ['bruxo', 'mago'],
      resumo: 'Prisão eterna (salvaguarda de Sabedoria anula; sucesso imuniza): escolha — enterrado numa esfera de força nas profundezas, acorrentado, num sono sem idade, encolhido numa gema ou num sepulcro no limbo etéreo. O alvo não precisa de ar, comida nem envelhece. Defina a condição secreta que o liberta.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'cura-em-massa', nome: 'Cura em Massa', nomeOriginal: 'Mass Heal', circulo: 9,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo'],
      resumo: 'Uma torrente de energia curativa: distribui até 700 PV de cura entre quantas criaturas quiser ao alcance, além de curar cegueira, surdez e doenças. Não afeta mortos-vivos nem constructos.'
    },
    {
      id: 'chuva-de-meteoros', nome: 'Chuva de Meteoros', nomeOriginal: 'Meteor Swarm', circulo: 9,
      escola: 'evocacao', tempo: '1 ação', alcance: '1,6 km', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'Quatro meteoros incandescentes despencam em pontos à escolha: esferas de 12 m de raio; salvaguarda de Destreza, sofrendo 20d6 de dano de fogo + 20d6 de concussão (metade se passar; áreas sobrepostas não acumulam). Objetos inflamáveis pegam fogo.',
      dano: '20d6 fogo + 20d6 concussão', salvaguarda: 'DES metade'
    },
    {
      id: 'palavra-de-poder-matar', nome: 'Palavra de Poder: Matar', nomeOriginal: 'Power Word Kill', circulo: 9,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma palavra de poder absoluto: se a criatura tem 100 PV ou MENOS, ela MORRE. Sem salvaguarda, sem dano — apenas morte. Acima de 100 PV, nada acontece.'
    },
    {
      id: 'muralha-prismatica', nome: 'Muralha Prismática', nomeOriginal: 'Prismatic Wall', circulo: 9,
      escola: 'abjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: '10 minutos', concentracao: false, ritual: false, classes: ['mago'],
      resumo: 'Sete camadas de luz (muro de 27×9 m ou esfera de 9 m): quem se aproxima a 6 m e enxerga fica cego (CON). Atravessar exige vencer camada por camada — fogo, ácido, raio, veneno, frio, petrificação e banimento — cada uma destruída por um contra-efeito específico.',
      dano: '10d6 por camada elemental', salvaguarda: 'DES/CON (por camada)'
    },
    {
      id: 'metamorfosear', nome: 'Metamorfosear', nomeOriginal: 'Shapechange', circulo: 9,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (diadema de jade de 1.500 po)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['druida', 'mago'],
      resumo: 'Assume a forma de QUALQUER criatura de ND igual ou menor ao seu nível (exceto constructos e mortos-vivos), já vista: estatísticas da forma com seus valores mentais, PV temporários da forma, e pode trocar de forma à vontade (ação) pela duração. Mantém a capacidade de falar e conjurar.'
    },
    {
      id: 'tempestade-da-vinganca', nome: 'Tempestade da Vingança', nomeOriginal: 'Storm of Vengeance', circulo: 9,
      escola: 'conjuracao', tempo: '1 ação', alcance: 'Alcance da visão', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['druida'],
      resumo: 'Uma supertempestade de 540 m de raio se forma: rodada 1 — trovão ensurdecedor (2d6, CON); rodada 2 — chuva ácida (1d6); rodada 3 — seis RAIOS (10d6 elétrico, DES metade); rodada 4 — granizo (2d6); rodadas 5-10 — ventania e chuva gélida (1d6 de frio, terreno difícil, visão obscurecida).',
      dano: '10d6 elétrico (pico)', salvaguarda: 'CON/DES (por rodada)'
    },
    {
      id: 'parar-o-tempo', nome: 'Parar o Tempo', nomeOriginal: 'Time Stop', circulo: 9,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'O tempo congela para todos menos você: ganhe 1d4+1 turnos seguidos. A magia termina na hora se qualquer ação sua (ou efeito criado nesse período) afetar outra criatura ou o que ela veste/carrega — ou se você se afastar mais de 300 m de onde conjurou.'
    },
    {
      id: 'polimorfia-verdadeira', nome: 'Polimorfia Verdadeira', nomeOriginal: 'True Polymorph', circulo: 9,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (mercúrio, goma-arábica e fumaça)',
      duracao: 'até 1 hora', concentracao: true, ritual: false, classes: ['bardo', 'bruxo', 'mago'],
      resumo: 'Transforma criatura em OUTRA criatura (ND até o nível/ND do alvo), criatura em OBJETO ou objeto em CRIATURA (salvaguarda de Sabedoria para relutantes): concentrando a hora inteira, a mudança é PERMANENTE até dissipada. A nova forma traz suas estatísticas.',
      salvaguarda: 'SAB anula (relutantes)'
    },
    {
      id: 'ressurreicao-verdadeira', nome: 'Ressurreição Verdadeira', nomeOriginal: 'True Resurrection', circulo: 9,
      escola: 'necromancia', tempo: '1 hora', alcance: 'Toque', componentes: 'V, S, M (água benta e diamantes de 25.000 po, consumidos)',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['clerigo', 'druida'],
      resumo: 'Revive uma criatura morta há até 200 ANOS (alma livre e disposta), por qualquer causa: volta com PV cheios, sem doenças, maldições ou penalidades; membros e órgãos restaurados. Funciona até SEM o corpo — basta pronunciar o nome (novo corpo idêntico surge).'
    },
    {
      id: 'aberracao-onirica', nome: 'Aberração Onírica', nomeOriginal: 'Weird', circulo: 9,
      escola: 'ilusao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false, classes: ['mago'],
      resumo: 'Materializa os piores medos de TODAS as criaturas numa esfera de 9 m (só cada uma vê o próprio pesadelo): salvaguarda de Sabedoria ou amedrontadas; ao fim de cada turno delas, falhar no teste custa 4d10 de dano psíquico — passar encerra o efeito para ela.',
      dano: '4d10 psíquico/turno', salvaguarda: 'SAB anula'
    },
    {
      id: 'desejo', nome: 'Desejo', nomeOriginal: 'Wish', circulo: 9,
      escola: 'conjuracao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false, classes: ['feiticeiro', 'mago'],
      resumo: 'A magia mais poderosa: duplica QUALQUER magia de 8º- (sem componentes) — ou dobra a realidade: cria riquezas (25.000 po), cura 20 criaturas, concede resistências ou imunidade a UMA magia, refaz uma rolagem... Pedidos maiores ficam a critério do mestre (e podem sair torto). Usos além da duplicação causam 1d10 necrótico por magia conjurada por dias, FOR 3, e 33% de chance de NUNCA mais poder conjurar Desejo.',
      dano: '1d10 necrótico/magia (estresse)'
    }
  ]);

  // O compêndio agora cobre TODAS as 319 magias do SRD 5.1 (círculos 0–9, todas as classes).
  g.DND_DATA.magiasMeta = {
    completas: { bardo: [0, 9], bruxo: [0, 9], clerigo: [0, 9], druida: [0, 9], feiticeiro: [0, 9], mago: [0, 9], paladino: [1, 5], patrulheiro: [1, 5] },
    aviso: null
  };
})(typeof window !== 'undefined' ? window : globalThis);
