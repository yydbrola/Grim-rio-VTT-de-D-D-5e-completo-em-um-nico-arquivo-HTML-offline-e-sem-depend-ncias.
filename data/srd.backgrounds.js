/* ============================================================
 * srd.backgrounds.js — Antecedentes e alinhamentos (PT-BR)
 * 'acolito' vem do SRD 5.1 (CC-BY-4.0, texto parafraseado).
 * Os demais 5 antecedentes são CONTEÚDO ORIGINAL desta ferramenta
 * (conceitos genéricos de fantasia, texto próprio).
 * Script clássico (não módulo).
 * ============================================================ */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};

  /* ---------- Alinhamentos ---------- */
  g.DND_DATA.alinhamentos = [
    { id: 'LB', nome: 'Leal e Bom' },
    { id: 'NB', nome: 'Neutro e Bom' },
    { id: 'CB', nome: 'Caótico e Bom' },
    { id: 'LN', nome: 'Leal e Neutro' },
    { id: 'N', nome: 'Neutro' },
    { id: 'CN', nome: 'Caótico e Neutro' },
    { id: 'LM', nome: 'Leal e Mau' },
    { id: 'NM', nome: 'Neutro e Mau' },
    { id: 'CM', nome: 'Caótico e Mau' }
  ];

  /* ---------- Antecedentes ---------- */
  g.DND_DATA.antecedentes = {

    /* ============ ACÓLITO (SRD) ============ */
    acolito: {
      id: 'acolito', nome: 'Acólito', nomeOriginal: 'Acolyte', origem: 'srd',
      descricao: 'Você passou a vida servindo em um templo, aprendendo os ritos e as tradições de uma divindade. Você é um elo entre o mundo sagrado e as pessoas comuns, e ainda conta com o apoio da sua fé.',
      pericias: ['intuicao', 'religiao'],
      idiomasEscolha: 2,
      ferramentas: [],
      equipamento: [
        'um símbolo sagrado (presente de quando você entrou para o sacerdócio)',
        'um livro de orações ou roda de orações',
        '5 varetas de incenso',
        'vestes religiosas',
        'um conjunto de roupas comuns',
        '15 po'
      ],
      caracteristica: {
        nome: 'Abrigo dos Fiéis (Shelter of the Faithful)',
        resumo: 'Você e seus companheiros podem receber cura e abrigo gratuitos em templos e santuários da sua fé (materiais de magias ainda precisam ser pagos). Quem compartilha sua religião o sustenta com estilo de vida modesto, e você pode pedir ajuda dos sacerdotes do seu templo quando o pedido não for perigoso.'
      },
      tracos: [
        'Idolatro um herói da minha fé e cito seus feitos e ensinamentos toda hora.',
        'Consigo encontrar pontos em comum até entre os inimigos mais ferozes, sempre buscando a paz.',
        'Vejo presságios em cada acontecimento; os deuses falam conosco, só precisamos ouvir.',
        'Nada abala meu otimismo.',
        'Cito (ou invento) textos sagrados e provérbios para quase toda situação.',
        'Sou tolerante (ou intolerante) com outras religiões e respeito (ou condeno) outros deuses.',
        'Aprecio comida boa, bebida boa e a alta sociedade do meu templo; a vida simples me irrita.',
        'Passei tanto tempo no templo que tenho pouca experiência prática com o mundo lá fora.'
      ],
      ideais: [
        'Tradição. As antigas tradições de adoração devem ser preservadas e mantidas. (Leal)',
        'Caridade. Sempre tento ajudar quem precisa, custe o que custar. (Bom)',
        'Mudança. Devemos ajudar a trazer as mudanças que os deuses estão sempre operando no mundo. (Caótico)',
        'Poder. Espero um dia subir ao topo da hierarquia religiosa da minha fé. (Leal)',
        'Fé. Confio que minha divindade guiará minhas ações; quem trabalha com fé será recompensado. (Leal)',
        'Aspiração. Busco provar que sou digno do favor do meu deus agindo de acordo com seus ensinamentos. (Qualquer)'
      ],
      vinculos: [
        'Eu morreria para recuperar uma relíquia antiga da minha fé que foi perdida há muito tempo.',
        'Um dia ainda vou me vingar da hierarquia corrupta que me marcou como herege.',
        'Devo minha vida ao sacerdote que me acolheu quando meus pais morreram.',
        'Tudo o que faço é pelas pessoas comuns.',
        'Farei qualquer coisa para proteger o templo onde servi.',
        'Preciso preservar um texto sagrado que meus inimigos consideram herético e querem destruir.'
      ],
      defeitos: [
        'Julgo os outros com dureza — e a mim mesmo com mais dureza ainda.',
        'Confio demais em quem detém poder dentro da hierarquia do meu templo.',
        'Minha devoção é tão profunda que confio cegamente em qualquer um que professe minha fé.',
        'Sou inflexível no meu modo de pensar.',
        'Desconfio de estranhos e sempre espero o pior deles.',
        'Depois de escolher um objetivo, fico obcecado por ele em detrimento de tudo o mais na vida.'
      ]
    },

    /* ============ SOLDADO (original) ============ */
    soldado: {
      id: 'soldado', nome: 'Soldado', nomeOriginal: 'Soldier', origem: 'original',
      descricao: 'Você serviu em um exército, milícia ou companhia mercenária. Aprendeu disciplina, tática e camaradagem no campo de batalha — e carrega as marcas (e as histórias) de guerras que a maioria só conhece por canções.',
      pericias: ['atletismo', 'intimidacao'],
      idiomasEscolha: 0,
      ferramentas: ['um tipo de jogo (baralho ou dados)', 'veículos terrestres'],
      equipamento: [
        'uma insígnia da sua antiga unidade',
        'um troféu de uma batalha (bandeira rasgada, adaga inimiga ou medalha)',
        'um baralho ou conjunto de dados',
        'um conjunto de roupas comuns',
        '10 po'
      ],
      caracteristica: {
        nome: 'Voz de Comando',
        resumo: 'Soldados e veteranos reconhecem sua experiência. Você consegue acesso a acampamentos militares e fortalezas aliadas, e soldados de patente inferior à sua antiga patente tendem a cooperar com pedidos razoáveis. Você também sabe onde encontrar antigos companheiros de armas.'
      },
      tracos: [
        'Falo pouco e vou direto ao ponto, como num relatório.',
        'Encaro qualquer tarefa como uma missão: começo, meio e fim.',
        'Faço piadas nos momentos mais tensos — foi assim que sobrevivi à guerra.',
        'Durmo leve e acordo com qualquer barulho.',
        'Mantenho meu equipamento impecável, mesmo quando eu mesmo estou um trapo.',
        'Avalio cada lugar em que entro procurando saídas e pontos fracos.',
        'Protejo os mais novos do grupo como protegia os recrutas.',
        'Tenho dificuldade em relaxar: sempre acho que algo está prestes a dar errado.'
      ],
      ideais: [
        'Dever. Ordens existem para ser cumpridas, e responsabilidades, honradas. (Leal)',
        'Proteção. Quem tem força deve usá-la para defender quem não tem. (Bom)',
        'Liberdade. Já obedeci demais na vida; agora ninguém manda em mim. (Caótico)',
        'Vitória. O que importa é vencer — o resto é detalhe. (Neutro)',
        'Lealdade. Nunca abandono um companheiro no campo, não importa o custo. (Qualquer)',
        'Força. A guerra me ensinou que os fortes decidem e os fracos aceitam. (Mau)'
      ],
      vinculos: [
        'Ainda faria qualquer coisa pelos veteranos da minha antiga unidade.',
        'Perdi alguém sob meu comando e carrego essa dívida até hoje.',
        'Minha honra é minha vida; prefiro morrer a manchá-la.',
        'Um oficial me traiu, e um dia acertaremos as contas.',
        'Luto pelos que não podem lutar por si mesmos.',
        'Guardo a arma de um amigo caído e pretendo entregá-la à família dele.'
      ],
      defeitos: [
        'Obedeço a ordens mesmo quando sei que estão erradas.',
        'O que vi na guerra ainda me assombra, e às vezes eu congelo.',
        'Resolvo na força o que a paciência resolveria melhor.',
        'Desprezo quem nunca lutou por nada.',
        'Bebo para esquecer — e às vezes esqueço demais.',
        'Tenho um inimigo dos tempos de guerra que jamais me perdoará.'
      ]
    },

    /* ============ CRIMINOSO (original) ============ */
    criminoso: {
      id: 'criminoso', nome: 'Criminoso', nomeOriginal: 'Criminal', origem: 'original',
      descricao: 'Você viveu do lado errado da lei: contrabando, furtos, golpes ou coisa pior. Conhece o submundo, sabe como ele funciona e ainda tem contatos nele — para o bem e para o mal.',
      pericias: ['enganacao', 'furtividade'],
      idiomasEscolha: 0,
      ferramentas: ['ferramentas de ladrão', 'um tipo de jogo (baralho ou dados)'],
      equipamento: [
        'um pé de cabra',
        'um conjunto de roupas escuras com capuz',
        '15 po'
      ],
      caracteristica: {
        nome: 'Contato no Submundo',
        resumo: 'Você conhece uma pessoa que serve de ponte entre você e a rede criminosa da região. Sabe como trocar mensagens com ela mesmo a grandes distâncias e consegue descobrir, em qualquer cidade grande, onde procurar receptadores, informantes e portas que se abrem por moedas.'
      },
      tracos: [
        'Sempre tenho um plano de fuga — na verdade, dois.',
        'Fico calmo em situações em que qualquer pessoa sensata entraria em pânico.',
        'Não resisto a testar a segurança de qualquer fechadura que encontro.',
        'Prefiro fazer amigos a fazer inimigos: gente morta não paga dívidas.',
        'Minto por hábito, até quando a verdade seria mais fácil.',
        'Avalio o preço de tudo (e de todos) num relance.',
        'Nunca conto todo o plano a ninguém.',
        'O perigo é um jogo, e eu odeio perder.'
      ],
      ideais: [
        'Honra entre Ladrões. Não roubo dos meus nem entrego um parceiro. (Leal)',
        'Redenção. Quero acreditar que qualquer um pode mudar de vida — inclusive eu. (Bom)',
        'Liberdade. Correntes existem para ser quebradas, e regras, para ser dribladas. (Caótico)',
        'Lucro. Faço qualquer trabalho se o pagamento compensar. (Neutro)',
        'Caridade. Roubo dos poderosos para dar a quem precisa. (Bom)',
        'Ganância. Nada nem ninguém vale mais do que a minha parte. (Mau)'
      ],
      vinculos: [
        'Devo tudo ao mestre que me ensinou o ofício, e a dívida ainda não foi paga.',
        'Cometi um erro que arruinou alguém inocente; quero consertar isso um dia.',
        'Sustento em segredo a família que deixei para trás.',
        'Alguém me entregou para a guarda uma vez. Nunca esqueci.',
        'Meu antigo bando ainda acha que eu devo algo a eles — e talvez eu deva.',
        'Roubei algo que não devia, e agora gente perigosa está atrás de mim.'
      ],
      defeitos: [
        'Quando vejo algo valioso, meus dedos coçam.',
        'Se o plano dá errado, salvo minha pele primeiro e peço desculpas depois.',
        'Confio em todo mundo de menos — e em dinheiro de mais.',
        'Não resisto a uma aposta, mesmo com as chances contra mim.',
        'Sou procurado por um crime (que talvez eu nem tenha cometido).',
        'Provocar os poderosos é um vício que ainda vai me custar caro.'
      ]
    },

    /* ============ SÁBIO (original) ============ */
    sabio: {
      id: 'sabio', nome: 'Sábio', nomeOriginal: 'Sage', origem: 'original',
      descricao: 'Você dedicou anos ao estudo: bibliotecas, arquivos, academias ou a tutela de um mestre erudito. Onde outros veem um mistério, você vê uma pergunta — e sabe exatamente em que livro procurar a resposta.',
      pericias: ['arcanismo', 'historia'],
      idiomasEscolha: 2,
      ferramentas: [],
      equipamento: [
        'um frasco de tinta preta e uma pena',
        'uma faca pequena para apontar penas',
        'uma carta de um colega com uma pergunta que você ainda não conseguiu responder',
        'um conjunto de roupas comuns',
        '10 po'
      ],
      caracteristica: {
        nome: 'Trilha do Conhecimento',
        resumo: 'Quando você não sabe algo, quase sempre sabe ONDE ou COM QUEM a informação pode ser encontrada: uma biblioteca, um arquivo, uma universidade ou um estudioso específico. O mestre pode usar isso para guiar a busca por respostas importantes.'
      },
      tracos: [
        'Uso palavras difíceis sem perceber que ninguém está entendendo.',
        'Já li algo sobre praticamente qualquer assunto — e faço questão de citar.',
        'Prefiro a companhia de livros: eles não interrompem.',
        'Faço perguntas demais, inclusive as que não devia.',
        'Anoto tudo o que vejo de interessante num caderno que nunca sai do meu bolso.',
        'Detesto estar errado e demoro a admitir quando estou.',
        'Esqueço o mundo ao redor quando algo captura minha curiosidade.',
        'Explico com calma e paciência — até para quem não pediu explicação.'
      ],
      ideais: [
        'Conhecimento. Compreender o mundo é o caminho para aperfeiçoá-lo. (Neutro)',
        'Verdade. Fatos não se dobram a reis nem a multidões. (Qualquer)',
        'Ensino. Saber só tem valor quando é compartilhado. (Bom)',
        'Método. Sem rigor e disciplina, o estudo vira superstição. (Leal)',
        'Questionamento. Toda doutrina merece ser posta à prova. (Caótico)',
        'Poder. Conhecimento é a forma mais duradoura de poder, e eu o quero. (Mau)'
      ],
      vinculos: [
        'Protejo com a vida as minhas anotações: são o trabalho da minha vida.',
        'Busco um livro raro que desapareceu junto com a biblioteca onde estudei.',
        'Devo minha formação a um mestre a quem ainda quero orgulhar.',
        'Uma pergunta sem resposta me tirou o sono por anos — e me trouxe até aqui.',
        'Um rival roubou minha pesquisa e ficou com o crédito. Isso não vai ficar assim.',
        'Descobri algo perigoso demais, e preciso decidir o que fazer com essa verdade.'
      ],
      defeitos: [
        'Fico paralisado analisando quando deveria estar agindo.',
        'Menosprezo quem considero menos instruído.',
        'Por um livro raro, sou capaz de esquecer qualquer princípio.',
        'Confio mais em teorias do que em pessoas.',
        'Não resisto a corrigir os outros, mesmo quando é perigoso.',
        'Guardo segredos importantes só para ter a vantagem de saber.'
      ]
    },

    /* ============ ARTESÃO (original) ============ */
    artesao: {
      id: 'artesao', nome: 'Artesão', nomeOriginal: 'Artisan', origem: 'original',
      descricao: 'Você aprendeu um ofício — forja, carpintaria, tecelagem, alquimia ou outro — e viveu do trabalho das suas mãos. Conhece o valor do esforço bem feito, o mercado das cidades e a irmandade de quem produz.',
      pericias: ['intuicao', 'persuasao'],
      idiomasEscolha: 0,
      ferramentas: ['um tipo de ferramentas de artesão à sua escolha'],
      equipamento: [
        'um conjunto de ferramentas de artesão do seu ofício',
        'uma pequena amostra do seu melhor trabalho',
        'uma carta de recomendação da sua guilda ou do seu antigo mestre',
        'um conjunto de roupas de viajante',
        '15 po'
      ],
      caracteristica: {
        nome: 'Mãos que Falam por Si',
        resumo: 'Seu trabalho abre portas: artesãos e mercadores reconhecem sua competência e o tratam como colega de ofício. Em cidades, você encontra oficinas dispostas a ceder espaço e ferramentas, e consegue sustento modesto exercendo seu ofício onde houver demanda.'
      },
      tracos: [
        'Avalio a qualidade de qualquer objeto que pego nas mãos, por hábito.',
        'Tenho orgulho enorme do meu trabalho e gosto de mostrá-lo.',
        'Prefiro resolver problemas com paciência e ferramenta certa, não com pressa.',
        'Assobio ou cantarolo enquanto trabalho — e enquanto luto também.',
        'Sou direto nos negócios: preço justo, palavra mantida.',
        'Não suporto ver trabalho malfeito, ainda mais se for meu.',
        'Colecciono materiais curiosos que "um dia podem servir para algo".',
        'Falo dos meus projetos inacabados como se fossem filhos.'
      ],
      ideais: [
        'Excelência. Se vale a pena fazer, vale a pena fazer bem feito. (Qualquer)',
        'Comunidade. Ofícios e guildas mantêm as cidades de pé; cuidamos uns dos outros. (Leal)',
        'Generosidade. Minhas habilidades existem para servir às pessoas, não só à minha bolsa. (Bom)',
        'Inovação. Regras de guilda engessam; o novo nasce de quem ousa. (Caótico)',
        'Prosperidade. Trabalho duro merece recompensa justa, e eu vou atrás da minha. (Neutro)',
        'Ambição. Serei o maior do meu ofício, não importa quem eu precise passar para trás. (Mau)'
      ],
      vinculos: [
        'A oficina onde aprendi meu ofício é sagrada para mim.',
        'Criei uma obra-prima que foi roubada; pretendo recuperá-la.',
        'Devo tudo ao mestre que me aceitou como aprendiz quando ninguém mais aceitou.',
        'Trabalho para dar uma vida melhor à minha família.',
        'Minha guilda é minha segunda família, e defendo seu nome.',
        'Um dia farei uma obra que ninguém jamais esquecerá.'
      ],
      defeitos: [
        'Sou perfeccionista ao ponto de nunca dar nada por terminado.',
        'Não sei recusar trabalho, mesmo quando já estou sobrecarregado.',
        'Subestimo quem não trabalha com as mãos.',
        'Sou teimoso: do meu jeito ou de jeito nenhum.',
        'Aceito qualquer negócio que pareça lucrativo, sem pensar duas vezes.',
        'Tenho inveja secreta de artesãos mais talentosos que eu.'
      ]
    },

    /* ============ FORASTEIRO (original) ============ */
    forasteiro: {
      id: 'forasteiro', nome: 'Forasteiro', nomeOriginal: 'Outlander', origem: 'original',
      descricao: 'Você cresceu longe das cidades: nas florestas, montanhas, estepes ou desertos. A natureza foi sua casa e sua escola — você sabe caçar, se orientar e sobreviver onde os "civilizados" morreriam em uma semana.',
      pericias: ['adestrar-animais', 'sobrevivencia'],
      idiomasEscolha: 1,
      ferramentas: ['um instrumento musical à sua escolha'],
      equipamento: [
        'um cajado de viagem',
        'uma armadilha de caça',
        'uma lembrança da sua terra natal (pedra, pena ou amuleto)',
        'um conjunto de roupas de viajante',
        '10 po'
      ],
      caracteristica: {
        nome: 'Filho dos Ermos',
        resumo: 'Você tem memória excelente para geografia e sempre sabe se orientar em regiões selvagens. Além disso, encontra comida e água potável para si e até cinco outras pessoas por dia, desde que a terra ofereça caça, frutos ou nascentes.'
      },
      tracos: [
        'Fico inquieto entre muros; preciso ver o céu aberto.',
        'Falo pouco, mas observo tudo.',
        'Julgo as pessoas pelo que fazem, nunca pelo que vestem.',
        'Tenho mais paciência com animais do que com gente.',
        'Leio o tempo, o vento e os rastros como outros leem livros.',
        'As regras da cidade me confundem — e algumas me parecem simplesmente tolas.',
        'Conto histórias da minha terra ao redor de qualquer fogueira.',
        'Como qualquer coisa que o mato oferece, para espanto dos meus companheiros.'
      ],
      ideais: [
        'Equilíbrio. A natureza dá e tira; cabe a nós respeitar o ciclo. (Neutro)',
        'Liberdade. Nasci sob o céu aberto e ninguém me porá numa gaiola. (Caótico)',
        'Comunidade. Meu povo vem primeiro, hoje e sempre. (Leal)',
        'Proteção. Defendo a terra e os que vivem dela contra quem só quer explorá-la. (Bom)',
        'Sobrevivência. Os ermos me ensinaram: primeiro sobreviva, depois filosofe. (Qualquer)',
        'Domínio. Na natureza, o mais forte fica com a melhor caça. Eu sou o mais forte. (Mau)'
      ],
      vinculos: [
        'Minha tribo (ou clã) é tudo para mim, mesmo à distância.',
        'Algo destruiu minha terra natal, e eu não descansarei até dar um basta.',
        'Sou o último a guardar as histórias do meu povo, e elas não podem morrer comigo.',
        'Um animal me acompanhou por anos; devo minha vida a criaturas como ele.',
        'Deixei os ermos por uma missão, e só volto quando ela terminar.',
        'Um estranho me salvou de morrer no gelo (ou no deserto); pago essa dívida ajudando viajantes.'
      ],
      defeitos: [
        'Resolvo desentendimentos como nos ermos: rápido e sem cerimônia.',
        'Desconfio de qualquer pessoa nascida entre muros.',
        'Não entendo (nem tento entender) etiqueta, títulos e formalidades.',
        'Guardo rancor como as montanhas guardam neve.',
        'Arrisco demais confiando que sempre vou sobreviver, como sempre sobrevivi.',
        'Fico agressivo quando me sinto encurralado, mesmo entre amigos.'
      ]
    }
  };

})(typeof window !== 'undefined' ? window : globalThis);
