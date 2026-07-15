/*
 * srd.spells.js — Magias do SRD 5.1 (CC-BY-4.0, Wizards of the Coast)
 * Dados bilíngues PT-BR / inglês. Unidades convertidas para metros (1,5 m = 5 ft).
 * Cobertura completa verificada: Mago e Clérigo, círculos 0–3. Demais classes/círculos: parcial.
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  g.DND_DATA.magias = [
    // ============ TRUQUES (CÍRCULO 0) ============
    {
      id: 'respingo-acido', nome: 'Respingo Ácido', nomeOriginal: 'Acid Splash', circulo: 0,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Arremessa uma bolha de ácido em uma criatura, ou em duas criaturas a até 1,5 m uma da outra. Cada alvo deve ser bem-sucedido em uma salvaguarda de Destreza ou sofre 1d6 de dano ácido. O dano aumenta em 1d6 nos níveis 5 (2d6), 11 (3d6) e 17 (4d6).',
      dano: '1d6 ácido', salvaguarda: 'DES anula'
    },
    {
      id: 'toque-gelido', nome: 'Toque Gélido', nomeOriginal: 'Chill Touch', circulo: 0,
      escola: 'necromancia', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: '1 rodada', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma mão esquelética espectral ataca o alvo: ataque mágico à distância que causa 1d8 de dano necrótico e impede o alvo de recuperar pontos de vida até o início do seu próximo turno. Mortos-vivos atingidos têm desvantagem em ataques contra você. O dano aumenta nos níveis 5 (2d8), 11 (3d8) e 17 (4d8).',
      dano: '1d8 necrótico'
    },
    {
      id: 'luzes-dancantes', nome: 'Luzes Dançantes', nomeOriginal: 'Dancing Lights', circulo: 0,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um pouco de fósforo ou madeira apodrecida, ou um vaga-lume)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Cria até quatro luzes do tamanho de tochas que pairam no ar, ou as combina em uma forma vagamente humanoide brilhante. Cada luz emite penumbra num raio de 3 m e pode ser movida até 18 m com uma ação bônus.'
    },
    {
      id: 'raio-de-fogo', nome: 'Raio de Fogo', nomeOriginal: 'Fire Bolt', circulo: 0,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Arremessa um jato de fogo contra uma criatura ou objeto: ataque mágico à distância que causa 1d10 de dano de fogo. Objetos inflamáveis não vestidos nem carregados pegam fogo. O dano aumenta nos níveis 5 (2d10), 11 (3d10) e 17 (4d10).',
      dano: '1d10 fogo'
    },
    {
      id: 'luz', nome: 'Luz', nomeOriginal: 'Light', circulo: 0,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, M (um vaga-lume ou musgo fosforescente)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'feiticeiro', 'mago'],
      resumo: 'Um objeto tocado de até 3 m de lado passa a emitir luz plena num raio de 6 m e penumbra por mais 6 m. Se o alvo for um objeto segurado por uma criatura hostil, ela pode fazer uma salvaguarda de Destreza para evitar a magia.'
    },
    {
      id: 'mao-magica', nome: 'Mão Mágica', nomeOriginal: 'Mage Hand', circulo: 0,
      escola: 'conjuracao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma mão espectral flutuante surge e pode manipular objetos, abrir portas destrancadas, guardar ou retirar itens de recipientes e despejar conteúdos de frascos. A mão não pode atacar, ativar itens mágicos nem carregar mais de 5 kg.'
    },
    {
      id: 'remendar', nome: 'Remendar', nomeOriginal: 'Mending', circulo: 0,
      escola: 'transmutacao', tempo: '1 minuto', alcance: 'Toque', componentes: 'V, S, M (duas pedras-ímã)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'druida', 'feiticeiro', 'mago'],
      resumo: 'Repara um único rompimento ou rachadura de até 30 cm em um objeto, sem deixar vestígios. Pode restaurar fisicamente um item mágico ou constructo, mas não sua magia.'
    },
    {
      id: 'mensagem', nome: 'Mensagem', nomeOriginal: 'Message', circulo: 0,
      escola: 'transmutacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um pedaço curto de fio de cobre)',
      duracao: '1 rodada', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Sussurra uma mensagem para uma criatura dentro do alcance, que só ela ouve e à qual pode responder também em sussurro. A magia atravessa obstáculos sólidos se você conhece o alvo, mas é bloqueada por 30 cm de pedra, 2,5 cm de metal comum, uma folha fina de chumbo ou 90 cm de madeira.'
    },
    {
      id: 'ilusao-menor', nome: 'Ilusão Menor', nomeOriginal: 'Minor Illusion', circulo: 0,
      escola: 'ilusao', tempo: '1 ação', alcance: '9 m', componentes: 'S, M (um pouco de lã)',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Cria um som ou a imagem de um objeto de até 1,5 m de lado dentro do alcance. Interação física revela a ilusão; uma criatura pode usar sua ação para examiná-la com um teste de Inteligência (Investigação) contra a sua CD de magia.'
    },
    {
      id: 'borrifo-venenoso', nome: 'Borrifo Venenoso', nomeOriginal: 'Poison Spray', circulo: 0,
      escola: 'conjuracao', tempo: '1 ação', alcance: '3 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['druida', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Projeta uma nuvem de gás nocivo em uma criatura próxima, que deve ser bem-sucedida em uma salvaguarda de Constituição ou sofre 1d12 de dano de veneno. O dano aumenta nos níveis 5 (2d12), 11 (3d12) e 17 (4d12).',
      dano: '1d12 veneno', salvaguarda: 'CON anula'
    },
    {
      id: 'prestidigitacao', nome: 'Prestidigitação', nomeOriginal: 'Prestidigitation', circulo: 0,
      escola: 'transmutacao', tempo: '1 ação', alcance: '3 m', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Truque mágico menor: cria efeitos sensoriais inofensivos, acende ou apaga pequenas chamas, limpa ou suja objetos pequenos, esquenta/esfria/tempera material não vivo, faz marcas ou símbolos aparecerem, ou cria uma bugiganga ilusória. Até três efeitos não instantâneos podem estar ativos por vez.'
    },
    {
      id: 'raio-de-gelo', nome: 'Raio de Gelo', nomeOriginal: 'Ray of Frost', circulo: 0,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Um feixe de luz azul e gélida atinge uma criatura: ataque mágico à distância que causa 1d8 de dano de frio e reduz o deslocamento do alvo em 3 m até o início do seu próximo turno. O dano aumenta nos níveis 5 (2d8), 11 (3d8) e 17 (4d8).',
      dano: '1d8 frio'
    },
    {
      id: 'toque-chocante', nome: 'Toque Chocante', nomeOriginal: 'Shocking Grasp', circulo: 0,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Eletricidade salta da sua mão: ataque mágico corpo a corpo, com vantagem se o alvo usar armadura de metal. Causa 1d8 de dano elétrico e o alvo não pode realizar reações até o início do próximo turno dele. O dano aumenta nos níveis 5 (2d8), 11 (3d8) e 17 (4d8).',
      dano: '1d8 elétrico'
    },
    {
      id: 'golpe-certeiro', nome: 'Golpe Certeiro', nomeOriginal: 'True Strike', circulo: 0,
      escola: 'adivinhacao', tempo: '1 ação', alcance: '9 m', componentes: 'S',
      duracao: 'até 1 rodada', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Você aponta para um alvo e obtém uma percepção momentânea de suas defesas. No seu próximo turno, você tem vantagem na primeira jogada de ataque contra esse alvo, desde que a magia não tenha terminado.'
    },
    {
      id: 'orientacao', nome: 'Orientação', nomeOriginal: 'Guidance', circulo: 0,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['clerigo', 'druida'],
      resumo: 'Toca uma criatura voluntária, que pode rolar 1d4 e somar o resultado a um teste de habilidade à sua escolha, antes ou depois da rolagem. A magia então termina.'
    },
    {
      id: 'resistencia', nome: 'Resistência', nomeOriginal: 'Resistance', circulo: 0,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma capa em miniatura)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['clerigo', 'druida'],
      resumo: 'Toca uma criatura voluntária, que pode rolar 1d4 e somar o resultado a uma salvaguarda à sua escolha, antes ou depois da rolagem. A magia então termina.'
    },
    {
      id: 'chama-sagrada', nome: 'Chama Sagrada', nomeOriginal: 'Sacred Flame', circulo: 0,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Radiância flamejante desce sobre uma criatura, que deve ser bem-sucedida em uma salvaguarda de Destreza ou sofre 1d8 de dano radiante; o alvo não se beneficia de cobertura nessa salvaguarda. O dano aumenta nos níveis 5 (2d8), 11 (3d8) e 17 (4d8).',
      dano: '1d8 radiante', salvaguarda: 'DES anula'
    },
    {
      id: 'poupar-os-moribundos', nome: 'Poupar os Moribundos', nomeOriginal: 'Spare the Dying', circulo: 0,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Toca uma criatura viva com 0 pontos de vida e ela fica estabilizada. Não tem efeito sobre mortos-vivos ou constructos.'
    },
    {
      id: 'taumaturgia', nome: 'Taumaturgia', nomeOriginal: 'Thaumaturgy', circulo: 0,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V',
      duracao: 'até 1 minuto', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Manifesta um prodígio menor: sua voz fica três vezes mais alta, chamas tremulam ou mudam de cor, o chão treme de forma inofensiva, sons ecoam de um ponto escolhido, portas e janelas se abrem ou fecham, ou seus olhos mudam de aparência. Até três efeitos de 1 minuto podem estar ativos por vez.'
    },
    // ============ 1º CÍRCULO ============
    {
      id: 'alarme', nome: 'Alarme', nomeOriginal: 'Alarm', circulo: 1,
      escola: 'abjuracao', tempo: '1 minuto', alcance: '9 m', componentes: 'V, S, M (um sininho e um pedaço de fio de prata fino)',
      duracao: '8 horas', concentracao: false, ritual: true,
      classes: ['patrulheiro', 'mago'],
      resumo: 'Protege uma porta, janela ou área de até um cubo de 6 m contra intrusos. Quando uma criatura Miúda ou maior toca ou entra na área protegida, você recebe um alerta mental (se estiver a até 1,5 km) ou um sino audível soa por 10 segundos. Criaturas designadas por você não disparam o alarme.'
    },
    {
      id: 'maos-flamejantes', nome: 'Mãos Flamejantes', nomeOriginal: 'Burning Hands', circulo: 1,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal (cone de 4,5 m)', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Uma lâmina fina de chamas irrompe dos seus dedos em um cone de 4,5 m. Cada criatura na área faz uma salvaguarda de Destreza, sofrendo 3d6 de dano de fogo se falhar, ou metade se passar. Objetos inflamáveis não carregados pegam fogo.',
      dano: '3d6 fogo', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d6 por espaço acima do 1º'
    },
    {
      id: 'enfeiticar-pessoa', nome: 'Enfeitiçar Pessoa', nomeOriginal: 'Charm Person', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['bardo', 'druida', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Um humanoide que você possa ver faz uma salvaguarda de Sabedoria, com vantagem se você ou seus aliados estiverem lutando contra ele. Se falhar, fica enfeitiçado por você até a magia acabar ou até você ou seus aliados o ferirem. Quando a magia termina, ele sabe que foi enfeitiçado.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: '+1 criatura por espaço acima do 1º (a até 9 m entre si)'
    },
    {
      id: 'borrifo-de-cores', nome: 'Borrifo de Cores', nomeOriginal: 'Color Spray', circulo: 1,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Pessoal (cone de 4,5 m)', componentes: 'V, S, M (uma pitada de pó ou areia colorida de vermelho, amarelo e azul)',
      duracao: '1 rodada', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Um leque deslumbrante de luzes coloridas cega criaturas em um cone de 4,5 m. Role 6d10: esse total é quantos pontos de vida de criaturas a magia afeta, em ordem crescente de PV atuais (ignorando inconscientes e quem não enxerga). As criaturas afetadas ficam cegas até o fim do seu próximo turno.',
      emNivelSuperior: '+2d10 ao total de PV por espaço acima do 1º'
    },
    {
      id: 'compreender-idiomas', nome: 'Compreender Idiomas', nomeOriginal: 'Comprehend Languages', circulo: 1,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (uma pitada de fuligem e sal)',
      duracao: '1 hora', concentracao: false, ritual: true,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Pela duração, você compreende o significado literal de qualquer idioma falado que ouvir e de textos escritos que tocar (cerca de 1 página por minuto). Não decodifica símbolos secretos nem mensagens em glifos que não sejam parte de uma escrita.'
    },
    {
      id: 'detectar-magia', nome: 'Detectar Magia', nomeOriginal: 'Detect Magic', circulo: 1,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: true,
      classes: ['bardo', 'clerigo', 'druida', 'paladino', 'patrulheiro', 'feiticeiro', 'mago'],
      resumo: 'Pela duração, você sente a presença de magia a até 9 m de você. Com sua ação, pode ver uma aura tênue ao redor de criaturas e objetos mágicos visíveis e descobrir a escola de magia envolvida. O efeito é bloqueado por 30 cm de pedra, 2,5 cm de metal comum, uma folha fina de chumbo ou 90 cm de madeira ou terra.'
    },
    {
      id: 'disfarcar-se', nome: 'Disfarçar-se', nomeOriginal: 'Disguise Self', circulo: 1,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Muda ilusoriamente sua aparência, incluindo roupas e equipamento, podendo parecer até 30 cm mais alto ou mais baixo. O disfarce não resiste à inspeção física; para perceber a ilusão, uma criatura pode usar sua ação e fazer um teste de Inteligência (Investigação) contra a sua CD de magia.'
    },
    {
      id: 'retirada-expedita', nome: 'Retirada Expedita', nomeOriginal: 'Expeditious Retreat', circulo: 1,
      escola: 'transmutacao', tempo: '1 ação bônus', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Permite que você se mova com velocidade incrível: ao conjurar a magia, e como ação bônus em cada um dos seus turnos até ela acabar, você pode realizar a ação de Disparada.'
    },
    {
      id: 'vida-falsa', nome: 'Vida Falsa', nomeOriginal: 'False Life', circulo: 1,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (uma pequena quantidade de álcool ou bebida destilada)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Você se fortalece com um simulacro necromântico de vida, recebendo 1d4 + 4 pontos de vida temporários pela duração.',
      emNivelSuperior: '+5 pontos de vida temporários por espaço acima do 1º'
    },
    {
      id: 'queda-suave', nome: 'Queda Suave', nomeOriginal: 'Feather Fall', circulo: 1,
      escola: 'transmutacao', tempo: '1 reação (quando você ou uma criatura a até 18 m cai)', alcance: '18 m', componentes: 'V, M (uma pequena pena ou plumagem)',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Até cinco criaturas em queda têm sua descida reduzida a 18 m por rodada. Se uma criatura pousar antes de a magia acabar, não sofre dano de queda e cai de pé, encerrando a magia para ela.'
    },
    {
      id: 'encontrar-familiar', nome: 'Encontrar Familiar', nomeOriginal: 'Find Familiar', circulo: 1,
      escola: 'conjuracao', tempo: '1 hora', alcance: '3 m', componentes: 'V, S, M (10 po em carvão, incenso e ervas, consumidos em fogo num braseiro de latão)',
      duracao: 'Instantânea', concentracao: false, ritual: true,
      classes: ['mago'],
      resumo: 'Invoca um espírito que assume a forma animal escolhida (morcego, gato, corvo, coruja, sapo etc.) e serve como familiar. Você pode se comunicar telepaticamente com ele a até 30 m, ver pelos olhos dele e conjurar magias de toque através dele. O familiar não pode atacar.'
    },
    {
      id: 'disco-flutuante', nome: 'Disco Flutuante', nomeOriginal: 'Floating Disk', circulo: 1,
      escola: 'conjuracao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (uma gota de mercúrio)',
      duracao: '1 hora', concentracao: false, ritual: true,
      classes: ['mago'],
      resumo: 'Cria um disco circular de força de 90 cm de diâmetro que flutua a 90 cm do chão e carrega até 225 kg. O disco segue você, mantendo-se a até 6 m, e não atravessa desníveis de 3 m ou mais. Se você se afastar mais de 30 m dele, a magia termina.'
    },
    {
      id: 'nuvem-de-nevoa', nome: 'Nuvem de Névoa', nomeOriginal: 'Fog Cloud', circulo: 1,
      escola: 'conjuracao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['druida', 'patrulheiro', 'feiticeiro', 'mago'],
      resumo: 'Cria uma esfera de névoa com raio de 6 m centrada num ponto dentro do alcance. A área fica totalmente encoberta, e a névoa contorna esquinas. Um vento moderado ou mais forte a dispersa.',
      emNivelSuperior: '+6 m de raio por espaço acima do 1º'
    },
    {
      id: 'graxa', nome: 'Graxa', nomeOriginal: 'Grease', circulo: 1,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um pedaço de pele de porco ou manteiga)',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['mago'],
      resumo: 'Cobre um quadrado de 3 m de lado com graxa escorregadia, transformando-o em terreno difícil. Criaturas na área quando a magia é conjurada, ou que entrem ou terminem o turno nela, devem ser bem-sucedidas em uma salvaguarda de Destreza ou caem no chão.',
      salvaguarda: 'DES anula (queda)'
    },
    {
      id: 'riso-incontrolavel', nome: 'Riso Incontrolável', nomeOriginal: 'Hideous Laughter', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (pequenas tortas e uma pena agitada no ar)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'mago'],
      resumo: 'Uma criatura com Inteligência 5 ou mais faz uma salvaguarda de Sabedoria; se falhar, cai no chão em gargalhadas, ficando caída e incapacitada. Ao final de cada turno dela e sempre que sofrer dano, repete a salvaguarda (com vantagem se o gatilho for dano), encerrando o efeito se passar.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'identificar', nome: 'Identificar', nomeOriginal: 'Identify', circulo: 1,
      escola: 'adivinhacao', tempo: '1 minuto', alcance: 'Toque', componentes: 'V, S, M (uma pérola de pelo menos 100 po e uma pena de coruja)',
      duracao: 'Instantânea', concentracao: false, ritual: true,
      classes: ['bardo', 'mago'],
      resumo: 'Ao tocar um objeto mágico durante a conjuração, você aprende suas propriedades, como usá-las, se requer sintonização e quantas cargas restam, além de magias que o afetam. Se tocar uma criatura, descobre quais magias a afetam no momento.'
    },
    {
      id: 'escrita-ilusoria', nome: 'Escrita Ilusória', nomeOriginal: 'Illusory Script', circulo: 1,
      escola: 'ilusao', tempo: '1 minuto', alcance: 'Toque', componentes: 'S, M (tinta à base de chumbo no valor de pelo menos 10 po, consumida pela magia)',
      duracao: '10 dias', concentracao: false, ritual: true,
      classes: ['bardo', 'bruxo', 'mago'],
      resumo: 'Você escreve em pergaminho ou outro material uma mensagem que só você e as criaturas designadas conseguem ler; para os demais, ela parece escrita em idioma desconhecido ou exibe uma mensagem completamente diferente. Criaturas com visão verdadeira leem a mensagem oculta.'
    },
    {
      id: 'salto', nome: 'Salto', nomeOriginal: 'Jump', circulo: 1,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma perna traseira de gafanhoto)',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['druida', 'patrulheiro', 'feiticeiro', 'mago'],
      resumo: 'Toca uma criatura, cuja distância de salto é triplicada até a magia acabar.'
    },
    {
      id: 'passos-longos', nome: 'Passos Longos', nomeOriginal: 'Longstrider', circulo: 1,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma pitada de terra)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['bardo', 'druida', 'patrulheiro', 'mago'],
      resumo: 'Toca uma criatura, cujo deslocamento aumenta em 3 m até a magia acabar.',
      emNivelSuperior: '+1 criatura por espaço acima do 1º'
    },
    {
      id: 'armadura-arcana', nome: 'Armadura Arcana', nomeOriginal: 'Mage Armor', circulo: 1,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (um pedaço de couro curtido)',
      duracao: '8 horas', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Toca uma criatura voluntária que não esteja usando armadura; uma força mágica protetora a envolve, tornando sua CA base 13 + modificador de Destreza. A magia termina se o alvo vestir armadura ou se você a dissipar com uma ação.'
    },
    {
      id: 'misseis-magicos', nome: 'Mísseis Mágicos', nomeOriginal: 'Magic Missile', circulo: 1,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Cria três dardos de força mágica que atingem automaticamente criaturas visíveis à sua escolha dentro do alcance. Cada dardo causa 1d4 + 1 de dano de força; os dardos atingem simultaneamente e podem ser divididos entre alvos.',
      dano: '1d4+1 força por dardo (3 dardos)',
      emNivelSuperior: '+1 dardo por espaço acima do 1º'
    },
    {
      id: 'protecao-contra-o-bem-e-o-mal', nome: 'Proteção contra o Bem e o Mal', nomeOriginal: 'Protection from Evil and Good', circulo: 1,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (água benta ou pó de prata e ferro, consumidos pela magia)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['clerigo', 'paladino', 'bruxo', 'mago'],
      resumo: 'Uma criatura voluntária tocada fica protegida contra aberrações, celestiais, elementais, fadas, corruptores e mortos-vivos: essas criaturas têm desvantagem em ataques contra o alvo, que também não pode ser enfeitiçado, amedrontado ou possuído por elas. Se já estiver sob tal efeito, o alvo tem vantagem em novas salvaguardas contra ele.'
    },
    {
      id: 'escudo-arcano', nome: 'Escudo Arcano', nomeOriginal: 'Shield', circulo: 1,
      escola: 'abjuracao', tempo: '1 reação (quando você é atingido por um ataque ou alvo de mísseis mágicos)', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '1 rodada', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Uma barreira invisível de força mágica surge: até o início do seu próximo turno, você recebe +5 de bônus na CA (inclusive contra o ataque que disparou a reação) e não sofre dano de Mísseis Mágicos.'
    },
    {
      id: 'imagem-silenciosa', nome: 'Imagem Silenciosa', nomeOriginal: 'Silent Image', circulo: 1,
      escola: 'ilusao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um pouco de lã)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Cria a imagem de um objeto, criatura ou fenômeno visível dentro de um cubo de 4,5 m; a ilusão é puramente visual, sem som, cheiro ou outros efeitos sensoriais. Você pode movê-la com sua ação. Interação física a revela, e uma criatura pode examiná-la com um teste de Inteligência (Investigação) contra a sua CD.'
    },
    {
      id: 'sono', nome: 'Sono', nomeOriginal: 'Sleep', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: '27 m', componentes: 'V, S, M (uma pitada de areia fina, pétalas de rosa ou um grilo)',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Role 5d8: esse total é quantos pontos de vida de criaturas a magia pode adormecer, num raio de 6 m de um ponto escolhido. Criaturas são afetadas em ordem crescente de PV atuais e caem inconscientes até a magia acabar, sofrerem dano ou alguém usar uma ação para acordá-las. Mortos-vivos e criaturas imunes a enfeitiçamento não são afetados.',
      emNivelSuperior: '+2d8 ao total de PV por espaço acima do 1º'
    },
    {
      id: 'onda-trovejante', nome: 'Onda Trovejante', nomeOriginal: 'Thunderwave', circulo: 1,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal (cubo de 4,5 m)', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'druida', 'feiticeiro', 'mago'],
      resumo: 'Uma onda de força trovejante varre um cubo de 4,5 m a partir de você. Cada criatura na área faz uma salvaguarda de Constituição: se falhar, sofre 2d8 de dano de trovão e é empurrada 3 m para longe; se passar, sofre metade do dano e não é empurrada. O estrondo é audível a até 90 m.',
      dano: '2d8 trovão', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d8 por espaço acima do 1º'
    },
    {
      id: 'servo-invisivel', nome: 'Servo Invisível', nomeOriginal: 'Unseen Servant', circulo: 1,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um pedaço de barbante e um pedacinho de madeira)',
      duracao: '1 hora', concentracao: false, ritual: true,
      classes: ['bardo', 'bruxo', 'mago'],
      resumo: 'Cria uma força invisível, sem mente e sem forma (CA 10, 1 PV, Força 2) que realiza tarefas simples sob seu comando: buscar coisas, limpar, consertar, dobrar roupas, servir comida. Com uma ação bônus você pode ordenar que se mova até 4,5 m e interaja com um objeto. A magia termina se o servo ficar a mais de 18 m de você.'
    },
    {
      id: 'perdicao', nome: 'Perdição', nomeOriginal: 'Bane', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (uma gota de sangue)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'clerigo'],
      resumo: 'Até três criaturas à sua escolha fazem salvaguardas de Carisma. Quem falhar deve subtrair 1d4 de cada jogada de ataque e salvaguarda que fizer enquanto a magia durar.',
      salvaguarda: 'CAR anula',
      emNivelSuperior: '+1 criatura por espaço acima do 1º'
    },
    {
      id: 'bencao', nome: 'Bênção', nomeOriginal: 'Bless', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (um borrifo de água benta)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Abençoa até três criaturas à sua escolha. Enquanto a magia durar, cada alvo pode rolar 1d4 e somar o resultado a cada jogada de ataque e salvaguarda que fizer.',
      emNivelSuperior: '+1 criatura por espaço acima do 1º'
    },
    {
      id: 'comando', nome: 'Comando', nomeOriginal: 'Command', circulo: 1,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V',
      duracao: '1 rodada', concentracao: false, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Você profere um comando de uma palavra (como "aproxime-se", "largue", "fuja", "prostre-se" ou "pare") a uma criatura que possa ouvi-lo. Se ela falhar em uma salvaguarda de Sabedoria, obedece ao comando no próximo turno dela. Não afeta mortos-vivos nem quem não entende seu idioma.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: '+1 criatura por espaço acima do 1º (a até 9 m entre si)'
    },
    {
      id: 'criar-ou-destruir-agua', nome: 'Criar ou Destruir Água', nomeOriginal: 'Create or Destroy Water', circulo: 1,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (uma gota de água para criar ou alguns grãos de areia para destruir)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo', 'druida'],
      resumo: 'Cria até 40 litros de água limpa em um recipiente aberto ou como chuva numa área de cubo de 9 m, ou destrói a mesma quantidade de água (ou névoa num cubo de 9 m).',
      emNivelSuperior: '+40 litros (ou +1,5 m no lado do cubo) por espaço acima do 1º'
    },
    {
      id: 'curar-ferimentos', nome: 'Curar Ferimentos', nomeOriginal: 'Cure Wounds', circulo: 1,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'druida', 'paladino', 'patrulheiro'],
      resumo: 'Uma criatura tocada recupera pontos de vida iguais a 1d8 + seu modificador de habilidade de conjuração. Não tem efeito sobre mortos-vivos ou constructos.',
      emNivelSuperior: '+1d8 de cura por espaço acima do 1º'
    },
    {
      id: 'detectar-o-bem-e-o-mal', nome: 'Detectar o Bem e o Mal', nomeOriginal: 'Detect Evil and Good', circulo: 1,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Pela duração, você sabe se há aberrações, celestiais, elementais, fadas, corruptores ou mortos-vivos a até 9 m de você, e onde estão, além de locais ou objetos consagrados ou profanados. O efeito é bloqueado por 30 cm de pedra, 2,5 cm de metal comum, uma folha fina de chumbo ou 90 cm de madeira ou terra.'
    },
    {
      id: 'detectar-veneno-e-doenca', nome: 'Detectar Veneno e Doença', nomeOriginal: 'Detect Poison and Disease', circulo: 1,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (uma folha de teixo)',
      duracao: 'até 10 minutos', concentracao: true, ritual: true,
      classes: ['clerigo', 'druida', 'paladino', 'patrulheiro'],
      resumo: 'Pela duração, você sente a presença e a localização de venenos, criaturas venenosas e doenças a até 9 m, identificando o tipo de cada um. O efeito é bloqueado por 30 cm de pedra, 2,5 cm de metal comum, uma folha fina de chumbo ou 90 cm de madeira ou terra.'
    },
    {
      id: 'raio-guiador', nome: 'Raio Guiador', nomeOriginal: 'Guiding Bolt', circulo: 1,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: '1 rodada', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Um raio de luz atinge uma criatura: ataque mágico à distância que causa 4d6 de dano radiante. O alvo fica cintilando com luz mística, e a próxima jogada de ataque contra ele antes do fim do seu próximo turno tem vantagem.',
      dano: '4d6 radiante',
      emNivelSuperior: '+1d6 por espaço acima do 1º'
    },
    {
      id: 'palavra-curativa', nome: 'Palavra Curativa', nomeOriginal: 'Healing Word', circulo: 1,
      escola: 'evocacao', tempo: '1 ação bônus', alcance: '18 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'druida'],
      resumo: 'Uma criatura visível dentro do alcance recupera pontos de vida iguais a 1d4 + seu modificador de habilidade de conjuração. Não tem efeito sobre mortos-vivos ou constructos.',
      emNivelSuperior: '+1d4 de cura por espaço acima do 1º'
    },
    {
      id: 'infligir-ferimentos', nome: 'Infligir Ferimentos', nomeOriginal: 'Inflict Wounds', circulo: 1,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Faça um ataque mágico corpo a corpo contra uma criatura ao seu alcance; se atingir, ela sofre 3d10 de dano necrótico.',
      dano: '3d10 necrótico',
      emNivelSuperior: '+1d10 por espaço acima do 1º'
    },
    {
      id: 'purificar-alimentos-e-bebidas', nome: 'Purificar Alimentos e Bebidas', nomeOriginal: 'Purify Food and Drink', circulo: 1,
      escola: 'transmutacao', tempo: '1 ação', alcance: '3 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: true,
      classes: ['clerigo', 'druida', 'paladino'],
      resumo: 'Toda comida e bebida não mágica dentro de uma esfera de 1,5 m de raio é purificada, ficando livre de venenos e doenças.'
    },
    {
      id: 'santuario', nome: 'Santuário', nomeOriginal: 'Sanctuary', circulo: 1,
      escola: 'abjuracao', tempo: '1 ação bônus', alcance: '9 m', componentes: 'V, S, M (um pequeno espelho de prata)',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Protege uma criatura: quem quiser atacá-la ou visá-la com magia nociva deve antes fazer uma salvaguarda de Sabedoria; se falhar, precisa escolher outro alvo ou perde o ataque/magia. A proteção não impede efeitos de área e termina se o alvo protegido atacar ou conjurar magia que afete um inimigo.',
      salvaguarda: 'SAB (do atacante)'
    },
    {
      id: 'escudo-da-fe', nome: 'Escudo da Fé', nomeOriginal: 'Shield of Faith', circulo: 1,
      escola: 'abjuracao', tempo: '1 ação bônus', alcance: '18 m', componentes: 'V, S, M (um pequeno pergaminho com um trecho de texto sagrado escrito nele)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Um campo cintilante envolve uma criatura à sua escolha dentro do alcance, concedendo +2 de bônus na CA pela duração.'
    },
    // ============ 2º CÍRCULO ============
    {
      id: 'flecha-acida', nome: 'Flecha Ácida', nomeOriginal: 'Acid Arrow', circulo: 2,
      escola: 'evocacao', tempo: '1 ação', alcance: '27 m', componentes: 'V, S, M (folha de ruibarbo em pó e o estômago de uma víbora)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['mago'],
      resumo: 'Uma flecha verde cintilante voa até o alvo: ataque mágico à distância. Se atingir, o alvo sofre 4d4 de dano ácido imediatamente e 2d4 de dano ácido no fim do próximo turno dele. Se errar, a flecha causa metade do dano inicial e nenhum dano posterior.',
      dano: '4d4 ácido + 2d4 no turno seguinte',
      emNivelSuperior: '+1d4 (no dano inicial e no posterior) por espaço acima do 2º'
    },
    {
      id: 'alterar-se', nome: 'Alterar-se', nomeOriginal: 'Alter Self', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Assume uma forma diferente à sua escolha: adaptação aquática (guelras e nado), mudança de aparência (altera traços físicos visíveis) ou armas naturais (garras, presas etc. que causam 1d6 e contam como mágicas). Pode trocar de opção com uma ação enquanto a magia durar.'
    },
    {
      id: 'tranca-arcana', nome: 'Tranca Arcana', nomeOriginal: 'Arcane Lock', circulo: 2,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (pó de ouro no valor de pelo menos 25 po, consumido pela magia)',
      duracao: 'Até ser dissipada', concentracao: false, ritual: false,
      classes: ['mago'],
      resumo: 'Tranca magicamente uma porta, janela, portão, baú ou outra entrada tocada; você e criaturas designadas podem abri-la normalmente, e você pode definir uma senha que suprime a magia por 1 minuto. Arrombar ou forçar o objeto trancado tem a CD aumentada em 10.'
    },
    {
      id: 'aura-magica-do-arcanista', nome: 'Aura Mágica do Arcanista', nomeOriginal: "Arcanist's Magic Aura", circulo: 2,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (um pequeno quadrado de seda)',
      duracao: '24 horas', concentracao: false, ritual: false,
      classes: ['mago'],
      resumo: 'Altera como magias de adivinhação percebem uma criatura ou objeto tocado: pode falsificar a aura mágica (aparentar ser mágico ou não, ou de outra escola) ou a máscara de tipo (aparentar ser de outro tipo de criatura). Conjurada no mesmo alvo todo dia por 30 dias, a ilusão se torna permanente.'
    },
    {
      id: 'cegueira-surdez', nome: 'Cegueira/Surdez', nomeOriginal: 'Blindness/Deafness', circulo: 2,
      escola: 'necromancia', tempo: '1 ação', alcance: '9 m', componentes: 'V',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'feiticeiro', 'mago'],
      resumo: 'Uma criatura à sua escolha faz uma salvaguarda de Constituição; se falhar, fica cega ou surda (à sua escolha) pela duração. Ao final de cada turno dela, repete a salvaguarda, encerrando o efeito se passar.',
      salvaguarda: 'CON anula',
      emNivelSuperior: '+1 criatura por espaço acima do 2º'
    },
    {
      id: 'borrao', nome: 'Borrão', nomeOriginal: 'Blur', circulo: 2,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Seu corpo fica embaçado e trêmulo aos olhos alheios: pela duração, criaturas têm desvantagem em jogadas de ataque contra você. Atacantes imunes a esse efeito são os que não dependem da visão ou que enxergam através de ilusões.'
    },
    {
      id: 'chama-continua', nome: 'Chama Contínua', nomeOriginal: 'Continual Flame', circulo: 2,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (pó de rubi no valor de 50 po, consumido pela magia)',
      duracao: 'Até ser dissipada', concentracao: false, ritual: false,
      classes: ['clerigo', 'mago'],
      resumo: 'Uma chama equivalente à de uma tocha, mas que não emite calor nem consome oxigênio, surge em um objeto tocado. Pode ser coberta ou escondida, mas não abafada nem extinta.'
    },
    {
      id: 'escuridao', nome: 'Escuridão', nomeOriginal: 'Darkness', circulo: 2,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, M (pelo de morcego e uma gota de piche ou um pedaço de carvão)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Escuridão mágica se espalha de um ponto escolhido, preenchendo uma esfera de 4,5 m de raio; nem visão no escuro enxerga através dela, e luz não mágica não a ilumina. Se o ponto for um objeto que você segura, a escuridão se move com ele. Luz criada por magia de 2º círculo ou menor na área é suprimida.'
    },
    {
      id: 'visao-no-escuro', nome: 'Visão no Escuro', nomeOriginal: 'Darkvision', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma pitada de cenoura seca ou uma ágata)',
      duracao: '8 horas', concentracao: false, ritual: false,
      classes: ['druida', 'patrulheiro', 'feiticeiro', 'mago'],
      resumo: 'Uma criatura voluntária tocada ganha a capacidade de enxergar no escuro a até 18 m pela duração.'
    },
    {
      id: 'detectar-pensamentos', nome: 'Detectar Pensamentos', nomeOriginal: 'Detect Thoughts', circulo: 2,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (uma peça de cobre)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Lê os pensamentos superficiais de uma criatura a até 9 m com Inteligência 4+ que fale algum idioma. Pode sondar mais fundo com sua ação, forçando uma salvaguarda de Sabedoria; se o alvo falhar, você acessa memórias e emoções, mas ele sabe que a mente dele está sendo sondada. Também detecta criaturas pensantes invisíveis ou ocultas.',
      salvaguarda: 'SAB (contra sondagem profunda)'
    },
    {
      id: 'ampliar-reduzir', nome: 'Ampliar/Reduzir', nomeOriginal: 'Enlarge/Reduce', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (uma pitada de ferro em pó)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Uma criatura ou objeto cresce ou encolhe uma categoria de tamanho pela duração (criatura involuntária faz salvaguarda de Constituição). Ampliado: vantagem em testes e salvaguardas de Força, +1d4 no dano com armas. Reduzido: desvantagem em Força, −1d4 no dano com armas.',
      salvaguarda: 'CON anula (criatura involuntária)'
    },
    {
      id: 'esfera-flamejante', nome: 'Esfera Flamejante', nomeOriginal: 'Flaming Sphere', circulo: 2,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um pouco de sebo, uma pitada de enxofre e um punhado de ferro em pó)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['druida', 'mago'],
      resumo: 'Cria uma esfera de fogo de 1,5 m de diâmetro. Criaturas que terminem o turno a até 1,5 m dela fazem salvaguarda de Destreza, sofrendo 2d6 de dano de fogo (metade se passarem). Com uma ação bônus, você move a esfera até 9 m, podendo arremeter contra uma criatura (mesma salvaguarda) e incendiar objetos.',
      dano: '2d6 fogo', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d6 por espaço acima do 2º'
    },
    {
      id: 'repouso-tranquilo', nome: 'Repouso Tranquilo', nomeOriginal: 'Gentle Repose', circulo: 2,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma pitada de sal e uma moeda de cobre sobre cada olho do cadáver, que devem lá permanecer)',
      duracao: '10 dias', concentracao: false, ritual: true,
      classes: ['clerigo', 'mago'],
      resumo: 'Protege um cadáver ou restos mortais tocados contra apodrecimento e contra se tornarem mortos-vivos. Os dias sob o efeito da magia não contam para o limite de tempo de magias como Reviver os Mortos.'
    },
    {
      id: 'rajada-de-vento', nome: 'Rajada de Vento', nomeOriginal: 'Gust of Wind', circulo: 2,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal (linha de 18 m)', componentes: 'V, S, M (uma semente de leguminosa)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Um vento forte sopra em uma linha de 18 m por 3 m a partir de você. Criaturas que começem o turno na linha devem ser bem-sucedidas em uma salvaguarda de Força ou são empurradas 4,5 m na direção do vento; mover-se contra o vento custa o dobro. O vento apaga chamas desprotegidas e dispersa gases e névoas.',
      salvaguarda: 'FOR anula (empurrão)'
    },
    {
      id: 'imobilizar-pessoa', nome: 'Imobilizar Pessoa', nomeOriginal: 'Hold Person', circulo: 2,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um pedaço pequeno e reto de ferro)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'clerigo', 'druida', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Um humanoide que você possa ver faz uma salvaguarda de Sabedoria; se falhar, fica paralisado pela duração. Ao final de cada turno dele, repete a salvaguarda, encerrando o efeito se passar.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: '+1 humanoide por espaço acima do 2º (a até 9 m entre si)'
    },
    {
      id: 'invisibilidade', nome: 'Invisibilidade', nomeOriginal: 'Invisibility', circulo: 2,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (um cílio envolto em goma arábica)',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma criatura tocada fica invisível até a magia acabar, junto com tudo que estiver vestindo ou carregando. A magia termina para um alvo que ataque ou conjure uma magia.',
      emNivelSuperior: '+1 criatura por espaço acima do 2º'
    },
    {
      id: 'destrancar', nome: 'Destrancar', nomeOriginal: 'Knock', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: '18 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Um objeto trancado, barrado ou travado (porta, baú, algemas, cadeado) é aberto: uma tranca comum é destrancada e uma Tranca Arcana é suprimida por 10 minutos. A magia emite uma batida alta, audível a até 90 m.'
    },
    {
      id: 'levitar', nome: 'Levitar', nomeOriginal: 'Levitate', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (uma pequena alça de couro ou um pedaço de fio de ouro dobrado em forma de taça de haste longa)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Uma criatura ou objeto solto de até 225 kg sobe verticalmente até 6 m e flutua pela duração (criatura involuntária faz salvaguarda de Constituição). Em cada turno, você pode mudar a altitude do alvo em até 6 m. Quando a magia termina, o alvo desce suavemente ao chão.',
      salvaguarda: 'CON anula (criatura involuntária)'
    },
    {
      id: 'localizar-objeto', nome: 'Localizar Objeto', nomeOriginal: 'Locate Object', circulo: 2,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (um galho bifurcado)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['bardo', 'clerigo', 'druida', 'paladino', 'patrulheiro', 'mago'],
      resumo: 'Sente a direção de um objeto específico que lhe seja familiar, desde que esteja a até 300 m, ou do objeto mais próximo de um tipo descrito. A magia é bloqueada se qualquer espessura de chumbo estiver no caminho.'
    },
    {
      id: 'boca-magica', nome: 'Boca Mágica', nomeOriginal: 'Magic Mouth', circulo: 2,
      escola: 'ilusao', tempo: '1 minuto', alcance: '9 m', componentes: 'V, S, M (um pedacinho de favo de mel e pó de jade no valor de pelo menos 10 po, consumidos pela magia)',
      duracao: 'Até ser dissipada', concentracao: false, ritual: true,
      classes: ['bardo', 'mago'],
      resumo: 'Implanta em um objeto uma mensagem de até 25 palavras (falada em até 10 minutos) que é proferida quando uma condição de gatilho definida por você ocorre. Uma boca ilusória aparece no objeto e recita a mensagem, audível a até 9 m.'
    },
    {
      id: 'arma-magica', nome: 'Arma Mágica', nomeOriginal: 'Magic Weapon', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação bônus', alcance: 'Toque', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['paladino', 'mago'],
      resumo: 'Uma arma não mágica tocada se torna uma arma mágica com bônus de +1 nas jogadas de ataque e de dano pela duração.',
      emNivelSuperior: 'bônus +2 com espaço de 4º círculo ou maior; +3 com espaço de 6º ou maior'
    },
    {
      id: 'imagem-espelhada', nome: 'Imagem Espelhada', nomeOriginal: 'Mirror Image', circulo: 2,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Três duplicatas ilusórias suas surgem e imitam seus movimentos. Quando você é alvo de um ataque, role 1d20 para ver se ele atinge uma duplicata (6+ com três, 8+ com duas, 11+ com uma); duplicatas têm CA 10 + seu modificador de Destreza e são destruídas ao serem atingidas. Atacantes que não enxergam ou não dependem da visão ignoram o efeito.'
    },
    {
      id: 'passo-nebuloso', nome: 'Passo Nebuloso', nomeOriginal: 'Misty Step', circulo: 2,
      escola: 'conjuracao', tempo: '1 ação bônus', alcance: 'Pessoal', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Envolto em névoa prateada, você se teleporta até 9 m para um espaço desocupado que possa ver.'
    },
    {
      id: 'raio-de-enfraquecimento', nome: 'Raio de Enfraquecimento', nomeOriginal: 'Ray of Enfeeblement', circulo: 2,
      escola: 'necromancia', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bruxo', 'mago'],
      resumo: 'Um raio negro de energia debilitante atinge uma criatura: ataque mágico à distância. Se atingir, o alvo causa apenas metade do dano com ataques com armas que usem Força até a magia acabar. Ao final de cada turno dele, o alvo pode fazer uma salvaguarda de Constituição para encerrar o efeito.',
      salvaguarda: 'CON encerra (ao fim de cada turno do alvo)'
    },
    {
      id: 'truque-da-corda', nome: 'Truque da Corda', nomeOriginal: 'Rope Trick', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (extrato de milho em pó e uma alça retorcida de pergaminho)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['mago'],
      resumo: 'Uma corda de até 18 m tocada se ergue no ar e leva a um espaço extradimensional invisível que comporta até oito criaturas Médias ou menores. Ataques e magias não cruzam a entrada, e de dentro é possível observar o exterior por uma janela de 0,9 m por 1,5 m. Tudo dentro do espaço cai quando a magia termina.'
    },
    {
      id: 'raio-ardente', nome: 'Raio Ardente', nomeOriginal: 'Scorching Ray', circulo: 2,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Cria três raios de fogo que você arremessa contra um ou mais alvos dentro do alcance. Faça um ataque mágico à distância para cada raio; cada raio que atingir causa 2d6 de dano de fogo.',
      dano: '2d6 fogo por raio (3 raios)',
      emNivelSuperior: '+1 raio por espaço acima do 2º'
    },
    {
      id: 'ver-o-invisivel', nome: 'Ver o Invisível', nomeOriginal: 'See Invisibility', circulo: 2,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S, M (uma pitada de talco e um pouco de prata em pó)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Pela duração, você enxerga criaturas e objetos invisíveis como se fossem visíveis e pode ver o Plano Etéreo; criaturas e objetos etéreos aparecem espectrais e translúcidos.'
    },
    {
      id: 'estilhacar', nome: 'Estilhaçar', nomeOriginal: 'Shatter', circulo: 2,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (uma lasca de mica)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Um estrondo súbito e doloroso ecoa de um ponto escolhido: cada criatura em uma esfera de 3 m de raio faz uma salvaguarda de Constituição, sofrendo 3d8 de dano de trovão (metade se passar). Criaturas de matéria inorgânica (pedra, cristal, metal) têm desvantagem na salvaguarda; objetos não carregados também sofrem o dano.',
      dano: '3d8 trovão', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d8 por espaço acima do 2º'
    },
    {
      id: 'escalada-de-aranha', nome: 'Escalada de Aranha', nomeOriginal: 'Spider Climb', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma gota de betume e uma aranha)',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma criatura voluntária tocada pode se mover por superfícies verticais e tetos, de cabeça para baixo, com as mãos livres, ganhando deslocamento de escalada igual ao seu deslocamento normal.'
    },
    {
      id: 'sugestao', nome: 'Sugestão', nomeOriginal: 'Suggestion', circulo: 2,
      escola: 'encantamento', tempo: '1 ação', alcance: '9 m', componentes: 'V, M (uma língua de cobra e um pedaço de favo de mel ou uma gota de óleo doce)',
      duracao: 'até 8 horas', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Sugere um curso de ação (em uma ou duas frases, soando razoável) a uma criatura que possa ouvi-lo e entendê-lo. Se ela falhar em uma salvaguarda de Sabedoria, segue a sugestão até completá-la ou até a magia acabar. Pedidos obviamente nocivos ao alvo encerram a magia; ferir o alvo também.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'teia', nome: 'Teia', nomeOriginal: 'Web', circulo: 2,
      escola: 'conjuracao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um pouco de teia de aranha)',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Teias grossas e pegajosas preenchem um cubo de 6 m (precisam ser ancoradas entre superfícies, senão desabam), criando terreno difícil e área levemente encoberta. Criaturas que comecem o turno nas teias ou entrem nelas fazem salvaguarda de Destreza; se falharem, ficam impedidas (podem se soltar com teste de Força contra sua CD). As teias são inflamáveis: fogo queima um cubo de 1,5 m por rodada, causando 2d4 de dano de fogo a quem estiver nele.',
      salvaguarda: 'DES anula (impedido)'
    },
    {
      id: 'ajuda', nome: 'Ajuda', nomeOriginal: 'Aid', circulo: 2,
      escola: 'abjuracao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (uma pequena tira de tecido branco)',
      duracao: '8 horas', concentracao: false, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Fortalece até três criaturas à sua escolha: o máximo de pontos de vida e os pontos de vida atuais de cada uma aumentam em 5 pela duração.',
      emNivelSuperior: '+5 pontos de vida por espaço acima do 2º'
    },
    {
      id: 'augurio', nome: 'Augúrio', nomeOriginal: 'Augury', circulo: 2,
      escola: 'adivinhacao', tempo: '1 minuto', alcance: 'Pessoal', componentes: 'V, S, M (bastões marcados, ossos ou peças similares no valor de pelo menos 25 po)',
      duracao: 'Instantânea', concentracao: false, ritual: true,
      classes: ['clerigo'],
      resumo: 'Você recebe um presságio de uma entidade extraplanar sobre os resultados de um curso de ação específico que planeja tomar nos próximos 30 minutos: bem-aventurança, desgraça, ambos ou nenhum. Usos repetidos antes de um descanso longo têm chance cumulativa de 25% de dar uma resposta aleatória.'
    },
    {
      id: 'acalmar-emocoes', nome: 'Acalmar Emoções', nomeOriginal: 'Calm Emotions', circulo: 2,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'clerigo'],
      resumo: 'Tenta suprimir emoções fortes em humanoides numa esfera de 6 m de raio; cada um pode falhar voluntariamente na salvaguarda de Carisma. Você pode suprimir efeitos de enfeitiçamento ou medo (que retornam quando a magia acaba) ou tornar alvos indiferentes a criaturas escolhidas (a indiferença termina se o alvo for atacado ou ferido).',
      salvaguarda: 'CAR anula'
    },
    {
      id: 'aprimorar-habilidade', nome: 'Aprimorar Habilidade', nomeOriginal: 'Enhance Ability', circulo: 2,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (pelo ou pena de uma besta)',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['bardo', 'clerigo', 'druida', 'feiticeiro'],
      resumo: 'Concede a uma criatura tocada vantagem em testes de uma habilidade à sua escolha, com benefício adicional conforme o efeito: Constituição também dá 2d6 PV temporários; Força dobra a capacidade de carga; Destreza evita dano de quedas de até 6 m.',
      emNivelSuperior: '+1 criatura por espaço acima do 2º'
    },
    {
      id: 'encontrar-armadilhas', nome: 'Encontrar Armadilhas', nomeOriginal: 'Find Traps', circulo: 2,
      escola: 'adivinhacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo', 'druida', 'patrulheiro'],
      resumo: 'Você sente a presença de qualquer armadilha (mecânica ou mágica, criada para causar dano ou efeito inesperado) dentro do alcance que esteja na sua linha de visão. A magia revela que há uma armadilha e sua natureza geral, mas não a localização exata de cada uma.'
    },
    {
      id: 'restauracao-menor', nome: 'Restauração Menor', nomeOriginal: 'Lesser Restoration', circulo: 2,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'druida', 'paladino', 'patrulheiro'],
      resumo: 'Toca uma criatura e encerra uma doença ou uma condição que a aflija: cega, surda, paralisada ou envenenada.'
    },
    {
      id: 'prece-de-cura', nome: 'Prece de Cura', nomeOriginal: 'Prayer of Healing', circulo: 2,
      escola: 'evocacao', tempo: '10 minutos', alcance: '9 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Até seis criaturas à sua escolha dentro do alcance recuperam pontos de vida iguais a 2d8 + seu modificador de habilidade de conjuração. Não tem efeito sobre mortos-vivos ou constructos.',
      emNivelSuperior: '+1d8 de cura por espaço acima do 2º'
    },
    {
      id: 'protecao-contra-veneno', nome: 'Proteção contra Veneno', nomeOriginal: 'Protection from Poison', circulo: 2,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['clerigo', 'druida', 'paladino', 'patrulheiro'],
      resumo: 'Neutraliza um veneno que afete a criatura tocada (se houver mais de um, você escolhe qual). Pela duração, o alvo tem vantagem em salvaguardas contra ser envenenado e resistência a dano de veneno.'
    },
    {
      id: 'silencio', nome: 'Silêncio', nomeOriginal: 'Silence', circulo: 2,
      escola: 'ilusao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'até 10 minutos', concentracao: true, ritual: true,
      classes: ['bardo', 'clerigo', 'patrulheiro'],
      resumo: 'Nenhum som pode ser criado dentro nem atravessar uma esfera de 6 m de raio centrada num ponto escolhido. Criaturas na área ficam imunes a dano de trovão e surdas; conjurar magias com componente verbal lá dentro é impossível.'
    },
    {
      id: 'arma-espiritual', nome: 'Arma Espiritual', nomeOriginal: 'Spiritual Weapon', circulo: 2,
      escola: 'evocacao', tempo: '1 ação bônus', alcance: '18 m', componentes: 'V, S',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Cria uma arma espectral flutuante que ataca ao ser conjurada e depois com sua ação bônus: ataque mágico corpo a corpo contra uma criatura a até 1,5 m da arma, causando 1d8 + seu modificador de habilidade de conjuração de dano de força. Como parte da ação bônus, você pode mover a arma até 6 m.',
      dano: '1d8 + mod. de conjuração (força)',
      emNivelSuperior: '+1d8 a cada dois espaços acima do 2º'
    },
    {
      id: 'vinculo-protetor', nome: 'Vínculo Protetor', nomeOriginal: 'Warding Bond', circulo: 2,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (um par de anéis de platina no valor de pelo menos 50 po cada, que você e o alvo devem usar pela duração)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Cria um vínculo místico com uma criatura tocada: enquanto estiver a até 18 m de você, ela recebe +1 na CA e nas salvaguardas e tem resistência a todo dano — mas cada vez que sofrer dano, você sofre a mesma quantidade. A magia termina se você chegar a 0 PV ou se a distância passar de 18 m.'
    },
    {
      id: 'zona-da-verdade', nome: 'Zona da Verdade', nomeOriginal: 'Zone of Truth', circulo: 2,
      escola: 'encantamento', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: '10 minutos', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'paladino'],
      resumo: 'Cria uma esfera de 4,5 m de raio onde criaturas não conseguem proferir mentiras deliberadas. Quem entra na área ou começa o turno nela faz uma salvaguarda de Carisma; se falhar, não pode mentir enquanto estiver na esfera (mas pode ser evasivo). Você sabe quem falhou na salvaguarda.',
      salvaguarda: 'CAR anula'
    },
    // ============ 3º CÍRCULO ============
    {
      id: 'animar-mortos', nome: 'Animar Mortos', nomeOriginal: 'Animate Dead', circulo: 3,
      escola: 'necromancia', tempo: '1 minuto', alcance: '3 m', componentes: 'V, S, M (uma gota de sangue, um pedaço de carne e uma pitada de pó de osso)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo', 'mago'],
      resumo: 'Transforma os ossos ou o cadáver de um humanoide Médio ou Pequeno em um esqueleto ou zumbi sob seu comando. Com uma ação bônus, você dá ordens mentais a mortos-vivos a até 18 m; o controle dura 24 horas e pode ser renovado conjurando a magia novamente.',
      emNivelSuperior: 'anima ou reafirma controle sobre +2 mortos-vivos por espaço acima do 3º'
    },
    {
      id: 'rogar-maldicao', nome: 'Rogar Maldição', nomeOriginal: 'Bestow Curse', circulo: 3,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'clerigo', 'mago'],
      resumo: 'Amaldiçoa uma criatura tocada que falhe em uma salvaguarda de Sabedoria. Escolha o efeito: desvantagem em testes e salvaguardas de uma habilidade; desvantagem em ataques contra você; salvaguarda de Sabedoria no início de cada turno ou perde a ação; ou seus ataques e magias causam +1d8 de dano necrótico ao alvo.',
      salvaguarda: 'SAB anula',
      emNivelSuperior: '4º círculo: concentração até 10 min; 5º: 8 horas sem concentração; 7º: 24 horas; 9º: até ser dissipada'
    },
    {
      id: 'piscar', nome: 'Piscar', nomeOriginal: 'Blink', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: '1 minuto', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Ao final de cada um dos seus turnos, role 1d20: com 11 ou mais, você some para o Plano Etéreo, ficando imune a ataques e efeitos originados no plano material. No início do seu próximo turno, retorna em um espaço desocupado à sua escolha a até 3 m de onde sumiu.'
    },
    {
      id: 'clarividencia', nome: 'Clarividência', nomeOriginal: 'Clairvoyance', circulo: 3,
      escola: 'adivinhacao', tempo: '10 minutos', alcance: '1,5 km', componentes: 'V, S, M (um foco no valor de pelo menos 100 po: um chifre cravejado de joias para audição ou um olho de vidro para visão)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['bardo', 'clerigo', 'feiticeiro', 'mago'],
      resumo: 'Cria um sensor invisível em um local conhecido ou óbvio dentro do alcance. Você escolhe ver ou ouvir através do sensor (podendo alternar com sua ação) como se estivesse lá. Criaturas que enxergam o invisível veem o sensor como um orbe luminoso.'
    },
    {
      id: 'contramagica', nome: 'Contramágica', nomeOriginal: 'Counterspell', circulo: 3,
      escola: 'abjuracao', tempo: '1 reação (quando você vê uma criatura a até 18 m conjurando uma magia)', alcance: '18 m', componentes: 'S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Interrompe uma criatura no processo de conjuração: se a magia dela for de 3º círculo ou menor, falha automaticamente. Se for de círculo maior, faça um teste de habilidade de conjuração com CD 10 + o círculo da magia; se passar, a magia falha.',
      emNivelSuperior: 'interrompe automaticamente magias de círculo igual ou inferior ao espaço usado'
    },
    {
      id: 'dissipar-magia', nome: 'Dissipar Magia', nomeOriginal: 'Dispel Magic', circulo: 3,
      escola: 'abjuracao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'druida', 'paladino', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Encerra magias ativas sobre uma criatura, objeto ou fenômeno mágico: magias de 3º círculo ou menor terminam automaticamente. Para cada magia de círculo maior, faça um teste de habilidade de conjuração com CD 10 + o círculo da magia; se passar, ela termina.',
      emNivelSuperior: 'encerra automaticamente magias de círculo igual ou inferior ao espaço usado'
    },
    {
      id: 'medo', nome: 'Medo', nomeOriginal: 'Fear', circulo: 3,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Pessoal (cone de 9 m)', componentes: 'V, S, M (uma pena branca ou o coração de uma galinha)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Projeta uma imagem fantasmagórica dos piores medos das criaturas em um cone de 9 m. Quem falhar na salvaguarda de Sabedoria larga o que estiver segurando e fica amedrontado, precisando usar a ação de Disparada para se afastar de você. Se terminar o turno sem linha de visão para você, o alvo repete a salvaguarda para encerrar o efeito.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'bola-de-fogo', nome: 'Bola de Fogo', nomeOriginal: 'Fireball', circulo: 3,
      escola: 'evocacao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (uma bolinha de guano de morcego e enxofre)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Um lampejo brilhante explode em uma esfera de 6 m de raio a partir de um ponto escolhido, contornando esquinas. Cada criatura na área faz uma salvaguarda de Destreza, sofrendo 8d6 de dano de fogo se falhar, ou metade se passar. Objetos inflamáveis não carregados pegam fogo.',
      dano: '8d6 fogo', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d6 por espaço acima do 3º'
    },
    {
      id: 'voo', nome: 'Voo', nomeOriginal: 'Fly', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma pena da asa de qualquer pássaro)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Uma criatura voluntária tocada ganha deslocamento de voo de 18 m pela duração. Quando a magia termina, o alvo cai se ainda estiver no ar, a menos que possa impedir a queda.',
      emNivelSuperior: '+1 criatura por espaço acima do 3º'
    },
    {
      id: 'forma-gasosa', nome: 'Forma Gasosa', nomeOriginal: 'Gaseous Form', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (um pedaço de gaze e um fiapo de fumaça)',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'bruxo', 'mago'],
      resumo: 'Transforma uma criatura voluntária tocada (e seu equipamento) em uma nuvem de névoa com deslocamento de voo de 3 m, resistência a dano não mágico e vantagem em salvaguardas de Força, Destreza e Constituição. Na forma gasosa, o alvo pode passar por frestas, mas não pode falar, atacar, conjurar magias nem usar itens.'
    },
    {
      id: 'glifo-de-protecao', nome: 'Glifo de Proteção', nomeOriginal: 'Glyph of Warding', circulo: 3,
      escola: 'abjuracao', tempo: '1 hora', alcance: 'Toque', componentes: 'V, S, M (incenso e diamante em pó no valor de pelo menos 200 po, consumidos pela magia)',
      duracao: 'Até ser dissipada ou disparada', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'mago'],
      resumo: 'Inscreve um glifo oculto em uma superfície ou objeto (que não pode ser movido mais de 3 m, ou o glifo se quebra). Ao ser disparado por condição definida, o glifo explosivo causa 5d8 de dano (ácido, frio, fogo, elétrico ou trovão) em esfera de 6 m de raio, com salvaguarda de Destreza para metade; alternativamente, armazena uma magia de até 3º círculo que é conjurada no invasor.',
      dano: '5d8 (tipo à escolha, glifo explosivo)', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d8 (glifo explosivo) ou magia armazenada de círculo igual ao espaço usado'
    },
    {
      id: 'aceleracao', nome: 'Aceleração', nomeOriginal: 'Haste', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (uma raspa de raiz de alcaçuz)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Uma criatura voluntária tem o deslocamento dobrado, +2 na CA, vantagem em salvaguardas de Destreza e uma ação adicional por turno (usável para Atacar uma vez com arma, Disparada, Desengajar, Esconder-se ou Usar um Objeto). Quando a magia termina, o alvo fica letárgico: não pode se mover nem agir até depois do próximo turno dele.'
    },
    {
      id: 'padrao-hipnotico', nome: 'Padrão Hipnótico', nomeOriginal: 'Hypnotic Pattern', circulo: 3,
      escola: 'ilusao', tempo: '1 ação', alcance: '36 m', componentes: 'S, M (um bastão de incenso incandescente ou um frasco de cristal com material fosforescente)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Um padrão de cores entrelaçadas surge em um cubo de 9 m. Criaturas na área que vejam o padrão fazem salvaguarda de Sabedoria; quem falhar fica enfeitiçado, incapacitado e com deslocamento 0 pela duração. O efeito termina para uma criatura que sofra dano ou seja sacudida por outra (ação).',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'relampago', nome: 'Relâmpago', nomeOriginal: 'Lightning Bolt', circulo: 3,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal (linha de 30 m)', componentes: 'V, S, M (um pouco de pelo e um bastão de âmbar, cristal ou vidro)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Um relâmpago dispara de você em uma linha de 30 m de comprimento por 1,5 m de largura. Cada criatura na linha faz uma salvaguarda de Destreza, sofrendo 8d6 de dano elétrico se falhar, ou metade se passar. Objetos inflamáveis não carregados pegam fogo.',
      dano: '8d6 elétrico', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d6 por espaço acima do 3º'
    },
    {
      id: 'circulo-magico', nome: 'Círculo Mágico', nomeOriginal: 'Magic Circle', circulo: 3,
      escola: 'abjuracao', tempo: '1 minuto', alcance: '3 m', componentes: 'V, S, M (água benta ou pó de prata e ferro no valor de pelo menos 100 po, consumidos pela magia)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['clerigo', 'paladino', 'bruxo', 'mago'],
      resumo: 'Cria um cilindro de energia mágica de 3 m de raio e 6 m de altura. Escolha um ou mais tipos entre celestiais, elementais, fadas, corruptores e mortos-vivos: essas criaturas não podem entrar voluntariamente no cilindro por meios não mágicos, têm desvantagem em ataques contra alvos dentro dele e não podem enfeitiçá-los, amedrontá-los ou possuí-los. Pode ser invertido para prender a criatura dentro.',
      emNivelSuperior: '+1 hora de duração por espaço acima do 3º'
    },
    {
      id: 'imagem-maior', nome: 'Imagem Maior', nomeOriginal: 'Major Image', circulo: 3,
      escola: 'ilusao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um pouco de lã)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Cria a imagem de um objeto, criatura ou fenômeno em um cubo de 6 m, completa com sons, cheiros e temperatura adequados. Interação física revela a ilusão, e uma criatura pode examiná-la com teste de Inteligência (Investigação) contra sua CD. Você pode mover e animar a imagem com sua ação.',
      emNivelSuperior: 'com espaço de 6º círculo ou maior, dura até ser dissipada, sem concentração'
    },
    {
      id: 'indeteccao', nome: 'Indetecção', nomeOriginal: 'Nondetection', circulo: 3,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (uma pitada de pó de diamante no valor de 25 po aspergida sobre o alvo, consumida pela magia)',
      duracao: '8 horas', concentracao: false, ritual: false,
      classes: ['bardo', 'patrulheiro', 'mago'],
      resumo: 'Oculta um alvo tocado (criatura voluntária, lugar ou objeto de até 3 m em qualquer dimensão) contra magias de adivinhação: ele não pode ser alvo delas nem percebido por sensores mágicos de vidência.'
    },
    {
      id: 'corcel-fantasma', nome: 'Corcel Fantasma', nomeOriginal: 'Phantom Steed', circulo: 3,
      escola: 'ilusao', tempo: '1 minuto', alcance: '9 m', componentes: 'V, S',
      duracao: '1 hora', concentracao: false, ritual: true,
      classes: ['mago'],
      resumo: 'Cria uma criatura quase real semelhante a um cavalo, montaria para você ou uma criatura à sua escolha, com deslocamento de 30 m (permitindo viajar cerca de 15 km por hora). A montaria some se sofrer dano ou se você a dispensar com uma ação, e a magia termina 1 minuto depois que a montaria deixa de ter cavaleiro.'
    },
    {
      id: 'protecao-contra-energia', nome: 'Proteção contra Energia', nomeOriginal: 'Protection from Energy', circulo: 3,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['clerigo', 'druida', 'patrulheiro', 'feiticeiro', 'mago'],
      resumo: 'Uma criatura voluntária tocada ganha resistência a um tipo de dano à sua escolha pela duração: ácido, frio, fogo, elétrico ou trovão.'
    },
    {
      id: 'remover-maldicao', nome: 'Remover Maldição', nomeOriginal: 'Remove Curse', circulo: 3,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo', 'paladino', 'bruxo', 'mago'],
      resumo: 'Todas as maldições que afetam a criatura ou objeto tocado terminam. Em um item mágico amaldiçoado, a maldição permanece, mas a sintonização do dono com o item é quebrada, permitindo removê-lo ou descartá-lo.'
    },
    {
      id: 'enviar-mensagem', nome: 'Enviar Mensagem', nomeOriginal: 'Sending', circulo: 3,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Ilimitado', componentes: 'V, S, M (um pedaço curto de fio de cobre fino)',
      duracao: '1 rodada', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'mago'],
      resumo: 'Envia uma mensagem de até 25 palavras a uma criatura que lhe seja familiar, em qualquer lugar (mesmo em outros planos, com 5% de chance de falha). O alvo a ouve na mente, reconhece você como remetente e pode responder imediatamente da mesma forma.'
    },
    {
      id: 'tempestade-de-granizo', nome: 'Tempestade de Granizo', nomeOriginal: 'Sleet Storm', circulo: 3,
      escola: 'conjuracao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (uma pitada de poeira e algumas gotas de água)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Granizo e gelo caem em um cilindro de 12 m de raio e 6 m de altura, encobrindo totalmente a área e apagando chamas expostas. O chão vira gelo escorregadio (terreno difícil); quem entra na área ou começa o turno nela faz salvaguarda de Destreza ou cai. Conjuradores concentrando-se na área fazem salvaguarda de Constituição ou perdem a concentração.',
      salvaguarda: 'DES anula (queda)'
    },
    {
      id: 'lentidao', nome: 'Lentidão', nomeOriginal: 'Slow', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (uma gota de melaço)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Altera o tempo para até seis criaturas em um cubo de 12 m. Quem falhar na salvaguarda de Sabedoria tem o deslocamento reduzido à metade, sofre −2 na CA e em salvaguardas de Destreza, não pode usar reações e só pode realizar uma ação OU uma ação bônus por turno (e apenas um ataque). Alvos afetados repetem a salvaguarda ao final de cada turno.',
      salvaguarda: 'SAB anula'
    },
    {
      id: 'nuvem-fetida', nome: 'Nuvem Fétida', nomeOriginal: 'Stinking Cloud', circulo: 3,
      escola: 'conjuracao', tempo: '1 ação', alcance: '27 m', componentes: 'V, S, M (um ovo podre ou algumas folhas de repolho-fedorento)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Cria uma esfera de gás nauseante de 6 m de raio, que encobre totalmente a área. Criaturas que comecem o turno na nuvem fazem salvaguarda de Constituição; quem falhar passa a ação do turno engasgando e vomitando. Criaturas que não precisam respirar são imunes; vento moderado ou forte dispersa a nuvem.',
      salvaguarda: 'CON anula'
    },
    {
      id: 'cabana-diminuta', nome: 'Cabana Diminuta', nomeOriginal: 'Tiny Hut', circulo: 3,
      escola: 'evocacao', tempo: '1 minuto', alcance: 'Pessoal (hemisfério de 3 m de raio)', componentes: 'V, S, M (uma pequena conta de cristal)',
      duracao: '8 horas', concentracao: false, ritual: true,
      classes: ['bardo', 'mago'],
      resumo: 'Uma cúpula imóvel de força surge ao seu redor, abrigando até nove criaturas Médias. Magias e criaturas não designadas não conseguem atravessá-la; dentro, o clima é confortável e seco, independentemente do exterior. A magia termina se você sair da cúpula.'
    },
    {
      id: 'idiomas', nome: 'Idiomas', nomeOriginal: 'Tongues', circulo: 3,
      escola: 'adivinhacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, M (um pequeno modelo de argila de um zigurate)',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'A criatura tocada compreende qualquer idioma falado que ouvir e, ao falar, qualquer criatura que conheça pelo menos um idioma a entende.'
    },
    {
      id: 'toque-vampirico', nome: 'Toque Vampírico', nomeOriginal: 'Vampiric Touch', circulo: 3,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Pessoal', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bruxo', 'mago'],
      resumo: 'Sua mão envolta em sombras drena vida: ataque mágico corpo a corpo que causa 3d6 de dano necrótico, e você recupera pontos de vida iguais à metade do dano causado. Enquanto a magia durar, você pode repetir o ataque em cada um dos seus turnos com sua ação.',
      dano: '3d6 necrótico (cura metade do dano)',
      emNivelSuperior: '+1d6 por espaço acima do 3º'
    },
    {
      id: 'respirar-na-agua', nome: 'Respirar na Água', nomeOriginal: 'Water Breathing', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (um junco curto ou pedaço de palha)',
      duracao: '24 horas', concentracao: false, ritual: true,
      classes: ['druida', 'patrulheiro', 'feiticeiro', 'mago'],
      resumo: 'Até dez criaturas voluntárias à sua escolha dentro do alcance ganham a capacidade de respirar debaixo d’água pela duração, mantendo também sua forma normal de respiração.'
    },
    {
      id: 'farol-da-esperanca', nome: 'Farol da Esperança', nomeOriginal: 'Beacon of Hope', circulo: 3,
      escola: 'abjuracao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['clerigo'],
      resumo: 'Confere esperança e vitalidade a qualquer número de criaturas à sua escolha dentro do alcance: pela duração, cada alvo tem vantagem em salvaguardas de Sabedoria e contra a morte, e recupera o máximo possível de pontos de vida em qualquer cura.'
    },
    {
      id: 'criar-alimentos-e-agua', nome: 'Criar Alimentos e Água', nomeOriginal: 'Create Food and Water', circulo: 3,
      escola: 'conjuracao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Cria cerca de 20 kg de comida e 120 litros de água no chão ou em recipientes dentro do alcance — o suficiente para sustentar até quinze humanoides ou cinco montarias por 24 horas. A comida é insossa, mas nutritiva, e estraga em 24 horas se não for consumida.'
    },
    {
      id: 'luz-do-dia', nome: 'Luz do Dia', nomeOriginal: 'Daylight', circulo: 3,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: '1 hora', concentracao: false, ritual: false,
      classes: ['clerigo', 'druida', 'paladino', 'patrulheiro', 'feiticeiro'],
      resumo: 'Uma esfera de luz de 18 m de raio (luz plena, mais 18 m de penumbra) surge de um ponto escolhido; se o ponto for um objeto que você segura, a luz se move com ele. Se a área se sobrepuser a escuridão criada por magia de 3º círculo ou menor, essa magia é dissipada.'
    },
    {
      id: 'palavra-curativa-em-massa', nome: 'Palavra Curativa em Massa', nomeOriginal: 'Mass Healing Word', circulo: 3,
      escola: 'evocacao', tempo: '1 ação bônus', alcance: '18 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Até seis criaturas à sua escolha dentro do alcance recuperam pontos de vida iguais a 1d4 + seu modificador de habilidade de conjuração. Não tem efeito sobre mortos-vivos ou constructos.',
      emNivelSuperior: '+1d4 de cura por espaço acima do 3º'
    },
    {
      id: 'fundir-se-a-pedra', nome: 'Fundir-se à Pedra', nomeOriginal: 'Meld into Stone', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: '8 horas', concentracao: false, ritual: true,
      classes: ['clerigo', 'druida'],
      resumo: 'Você adentra um objeto ou superfície de pedra grande o bastante para conter seu corpo, fundindo-se com a rocha junto com seu equipamento. Lá dentro, você percebe pouco do exterior (desvantagem em Percepção) e pode sair de onde entrou; dano à pedra pode feri-lo ou expulsá-lo.'
    },
    {
      id: 'revivificar', nome: 'Revivificar', nomeOriginal: 'Revivify', circulo: 3,
      escola: 'necromancia', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (diamantes no valor de 300 po, consumidos pela magia)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Toca uma criatura que tenha morrido no último minuto e ela retorna à vida com 1 ponto de vida. A magia não devolve à vida quem morreu de velhice nem restaura partes do corpo perdidas.'
    },
    {
      id: 'falar-com-os-mortos', nome: 'Falar com os Mortos', nomeOriginal: 'Speak with Dead', circulo: 3,
      escola: 'necromancia', tempo: '1 ação', alcance: '3 m', componentes: 'V, S, M (incenso aceso)',
      duracao: '10 minutos', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo'],
      resumo: 'Concede semelhança de vida a um cadáver com boca dentro do alcance, permitindo fazer até cinco perguntas. O cadáver só sabe o que sabia em vida, responde de forma breve, enigmática ou repetitiva, e não é obrigado a dizer a verdade se for hostil a você.'
    },
    {
      id: 'guardioes-espirituais', nome: 'Guardiões Espirituais', nomeOriginal: 'Spirit Guardians', circulo: 3,
      escola: 'conjuracao', tempo: '1 ação', alcance: 'Pessoal (raio de 4,5 m)', componentes: 'V, S, M (um símbolo sagrado)',
      duracao: 'até 10 minutos', concentracao: true, ritual: false,
      classes: ['clerigo'],
      resumo: 'Espíritos protetores flutuam ao seu redor num raio de 4,5 m. O deslocamento de criaturas não designadas é reduzido à metade na área; quando uma entra na área pela primeira vez no turno ou começa o turno nela, faz salvaguarda de Sabedoria, sofrendo 3d8 de dano radiante (ou necrótico, se você for maligno) — metade se passar.',
      dano: '3d8 radiante ou necrótico', salvaguarda: 'SAB metade',
      emNivelSuperior: '+1d8 por espaço acima do 3º'
    },
    {
      id: 'caminhar-sobre-as-aguas', nome: 'Caminhar sobre as Águas', nomeOriginal: 'Water Walk', circulo: 3,
      escola: 'transmutacao', tempo: '1 ação', alcance: '9 m', componentes: 'V, S, M (um pedaço de cortiça)',
      duracao: '1 hora', concentracao: false, ritual: true,
      classes: ['clerigo', 'druida', 'patrulheiro', 'feiticeiro'],
      resumo: 'Até dez criaturas voluntárias dentro do alcance podem se mover sobre qualquer superfície líquida (água, ácido, lama, neve, areia movediça, lava) como se fosse solo firme e inofensivo (lava ainda causa dano pelo calor). Um alvo submerso é levado à superfície a 18 m por rodada.'
    },
    // ============ CÍRCULOS 4+ (SELEÇÃO PARCIAL DE MAGIAS ICÔNICAS) ============
    {
      id: 'protecao-contra-a-morte', nome: 'Proteção contra a Morte', nomeOriginal: 'Death Ward', circulo: 4,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: '8 horas', concentracao: false, ritual: false,
      classes: ['clerigo', 'paladino'],
      resumo: 'Protege uma criatura tocada contra a morte: na primeira vez que ela cairia a 0 pontos de vida, fica com 1 PV e a magia termina. Se um efeito mataria o alvo instantaneamente sem causar dano, o efeito é anulado e a magia termina.'
    },
    {
      id: 'porta-dimensional', nome: 'Porta Dimensional', nomeOriginal: 'Dimension Door', circulo: 4,
      escola: 'conjuracao', tempo: '1 ação', alcance: '150 m', componentes: 'V',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'feiticeiro', 'bruxo', 'mago'],
      resumo: 'Teleporta você a qualquer ponto dentro do alcance que possa ver, visualizar ou descrever por distância e direção. Pode levar uma criatura voluntária do seu tamanho ou menor ao seu alcance. Se o destino estiver ocupado, você e a criatura sofrem 4d6 de dano de força cada e a magia falha.'
    },
    {
      id: 'guardiao-da-fe', nome: 'Guardião da Fé', nomeOriginal: 'Guardian of Faith', circulo: 4,
      escola: 'conjuracao', tempo: '1 ação', alcance: '9 m', componentes: 'V',
      duracao: '8 horas', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Um guardião espectral Grande empunhando uma espada reluzente surge e ocupa um espaço escolhido. Inimigos que se aproximem a até 3 m dele pela primeira vez no turno fazem salvaguarda de Destreza, sofrendo 20 de dano radiante (metade se passarem). O guardião desaparece após causar 60 de dano no total.',
      dano: '20 radiante', salvaguarda: 'DES metade'
    },
    {
      id: 'invisibilidade-maior', nome: 'Invisibilidade Maior', nomeOriginal: 'Greater Invisibility', circulo: 4,
      escola: 'ilusao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['bardo', 'feiticeiro', 'mago'],
      resumo: 'Você ou uma criatura tocada fica invisível (junto com o que veste e carrega) até a magia acabar — inclusive ao atacar ou conjurar magias.'
    },
    {
      id: 'metamorfose', nome: 'Metamorfose', nomeOriginal: 'Polymorph', circulo: 4,
      escola: 'transmutacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (um casulo de lagarta)',
      duracao: 'até 1 hora', concentracao: true, ritual: false,
      classes: ['bardo', 'druida', 'feiticeiro', 'mago'],
      resumo: 'Transforma uma criatura visível em uma besta de nível de desafio igual ou inferior ao nível/ND dela (criatura involuntária faz salvaguarda de Sabedoria; metamorfos e criaturas com 0 PV são imunes). O alvo assume as estatísticas da nova forma, e a transformação termina quando a forma cai a 0 PV ou a magia acaba.',
      salvaguarda: 'SAB anula (criatura involuntária)'
    },
    {
      id: 'muralha-de-fogo', nome: 'Muralha de Fogo', nomeOriginal: 'Wall of Fire', circulo: 4,
      escola: 'evocacao', tempo: '1 ação', alcance: '36 m', componentes: 'V, S, M (um pequeno pedaço de fósforo)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['druida', 'feiticeiro', 'mago'],
      resumo: 'Cria uma muralha de fogo de até 18 m de comprimento, 6 m de altura e 30 cm de espessura (ou um anel de 6 m de diâmetro). Criaturas na área ao surgir fazem salvaguarda de Destreza, sofrendo 5d8 de dano de fogo (metade se passarem). Um lado escolhido causa 5d8 de fogo a quem terminar o turno a até 3 m dele ou dentro da muralha.',
      dano: '5d8 fogo', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d8 por espaço acima do 4º'
    },
    {
      id: 'cone-de-frio', nome: 'Cone de Frio', nomeOriginal: 'Cone of Cold', circulo: 5,
      escola: 'evocacao', tempo: '1 ação', alcance: 'Pessoal (cone de 18 m)', componentes: 'V, S, M (um pequeno cone de cristal ou vidro)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Uma rajada de ar gélido irrompe das suas mãos em um cone de 18 m. Cada criatura na área faz uma salvaguarda de Constituição, sofrendo 8d8 de dano de frio se falhar, ou metade se passar. Criaturas mortas pela magia viram estátuas congeladas.',
      dano: '8d8 frio', salvaguarda: 'CON metade',
      emNivelSuperior: '+1d8 por espaço acima do 5º'
    },
    {
      id: 'coluna-de-chamas', nome: 'Coluna de Chamas', nomeOriginal: 'Flame Strike', circulo: 5,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S, M (uma pitada de enxofre)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo'],
      resumo: 'Uma coluna vertical de fogo divino desce dos céus em um cilindro de 3 m de raio e 12 m de altura. Cada criatura na área faz uma salvaguarda de Destreza, sofrendo 4d6 de dano de fogo e 4d6 de dano radiante se falhar, ou metade se passar.',
      dano: '4d6 fogo + 4d6 radiante', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d6 (fogo ou radiante, à sua escolha) por espaço acima do 5º'
    },
    {
      id: 'restauracao-maior', nome: 'Restauração Maior', nomeOriginal: 'Greater Restoration', circulo: 5,
      escola: 'abjuracao', tempo: '1 ação', alcance: 'Toque', componentes: 'V, S, M (diamante em pó no valor de pelo menos 100 po, consumido pela magia)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'druida'],
      resumo: 'Reduz a exaustão do alvo em um nível ou encerra um dos seguintes efeitos: enfeitiçamento ou petrificação, uma maldição (inclusive sintonização com item amaldiçoado), redução de um valor de habilidade ou redução do máximo de pontos de vida.'
    },
    {
      id: 'curar-ferimentos-em-massa', nome: 'Curar Ferimentos em Massa', nomeOriginal: 'Mass Cure Wounds', circulo: 5,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'druida'],
      resumo: 'Uma onda de energia curativa emana de um ponto escolhido: até seis criaturas em uma esfera de 9 m de raio recuperam pontos de vida iguais a 3d8 + seu modificador de habilidade de conjuração. Não tem efeito sobre mortos-vivos ou constructos.',
      emNivelSuperior: '+1d8 de cura por espaço acima do 5º'
    },
    {
      id: 'reviver-os-mortos', nome: 'Reviver os Mortos', nomeOriginal: 'Raise Dead', circulo: 5,
      escola: 'necromancia', tempo: '1 hora', alcance: 'Toque', componentes: 'V, S, M (um diamante no valor de pelo menos 500 po, consumido pela magia)',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['bardo', 'clerigo', 'paladino'],
      resumo: 'Retorna à vida, com 1 ponto de vida, uma criatura morta há no máximo 10 dias, desde que a alma esteja livre e disposta. A magia neutraliza venenos e cura doenças não mágicas, mas não restaura partes do corpo perdidas; o retornado sofre −4 em ataques, salvaguardas e testes de habilidade, penalidade que diminui em 1 a cada descanso longo.'
    },
    {
      id: 'cura-completa', nome: 'Cura Completa', nomeOriginal: 'Heal', circulo: 6,
      escola: 'evocacao', tempo: '1 ação', alcance: '18 m', componentes: 'V, S',
      duracao: 'Instantânea', concentracao: false, ritual: false,
      classes: ['clerigo', 'druida'],
      resumo: 'Uma torrente de energia positiva restaura 70 pontos de vida de uma criatura visível e encerra cegueira, surdez e quaisquer doenças que a afetem. Não tem efeito sobre mortos-vivos ou constructos.',
      emNivelSuperior: '+10 pontos de vida de cura por espaço acima do 6º'
    },
    {
      id: 'bola-de-fogo-retardada', nome: 'Bola de Fogo Retardada', nomeOriginal: 'Delayed Blast Fireball', circulo: 7,
      escola: 'evocacao', tempo: '1 ação', alcance: '45 m', componentes: 'V, S, M (uma bolinha de guano de morcego e enxofre)',
      duracao: 'até 1 minuto', concentracao: true, ritual: false,
      classes: ['feiticeiro', 'mago'],
      resumo: 'Um feixe amarelo cria uma conta incandescente que detona quando a magia termina (por fim da concentração ou à sua escolha), explodindo em uma esfera de 6 m de raio. Cada criatura na área faz salvaguarda de Destreza, sofrendo 12d6 de dano de fogo (metade se passar); o dano base aumenta em 1d6 por turno em que a conta permanecer intacta.',
      dano: '12d6 fogo (base)', salvaguarda: 'DES metade',
      emNivelSuperior: '+1d6 no dano base por espaço acima do 7º'
    }
  ];

  g.DND_DATA.magiasMeta = {
    completas: { mago: [0, 3], clerigo: [0, 3] },
    aviso: 'Listas de outras classes e círculos 4+ são parciais nesta versão.'
  };
})(typeof window !== 'undefined' ? window : globalThis);
