/*
 * srd.classes.extra.js — SUBCLASSES COMPLEMENTARES (elenco completo 5e 2014:
 * PHB + DMG + SCAG + Xanathar + Tasha, mesmo corte do bárbaro/clérigo).
 * Resumos PT-BR autorais (mecânica não é protegível; o texto é nosso).
 * Carrega APÓS data/srd.classes.js: dá push em DND_DATA.classes[<id>].subclasses.
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  var C = g.DND_DATA.classes || {};
  function add(classe, subs) { if (C[classe] && Array.isArray(C[classe].subclasses)) C[classe].subclasses.push.apply(C[classe].subclasses, subs); }

  // ============ MAGO (+10) ============
  add('mago', [
    {
      nivelEscolha: 2, id: 'abjuracao', nome: 'Escola de Abjuração', nomeOriginal: 'School of Abjuration', fonte: 'PHB',
      descricao: 'O especialista em proteção: barreiras, contramagias e um escudo arcano que absorve dano no seu lugar.',
      tags: { papel: ['tanque', 'suporte'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Guardião Arcano (Arcane Ward)', resumo: 'Ao conjurar abjuração de 1º+ pela primeira vez no dia, cria um escudo mágico com PV = 2×nível de mago + INT que absorve dano por você; abjurações recarregam-no.' },
        { nivel: 6, nome: 'Guardião Projetado (Projected Ward)', resumo: 'Com sua reação, o Guardião Arcano absorve o dano de uma criatura a até 9 m.' },
        { nivel: 10, nome: 'Abjuração Aprimorada (Improved Abjuration)', resumo: 'Soma o bônus de proficiência aos testes de Contramagia e Dissipar Magia.' },
        { nivel: 14, nome: 'Resistência a Magia (Spell Resistance)', resumo: 'Vantagem em salvaguardas contra magias e resistência ao dano de magias.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'conjuracao-escola', nome: 'Escola de Conjuração', nomeOriginal: 'School of Conjuration', fonte: 'PHB',
      descricao: 'Invoca objetos e criaturas do nada e teletransporta-se pelo campo de batalha.',
      tags: { papel: ['utilidade', 'controle'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Conjuração Menor (Minor Conjuration)', resumo: 'Cria um objeto inanimado simples (até 1 kg e 30 cm) na mão ou no chão — some após 1 hora ou se sofrer dano.' },
        { nivel: 6, nome: 'Transposição Benigna (Benign Transposition)', resumo: 'Teletransporta-se 9 m, ou troca de lugar com uma criatura voluntária Pequena/Média; recarrega com descanso longo ou conjuração de 1º+.' },
        { nivel: 10, nome: 'Conjuração Focada (Focused Conjuration)', resumo: 'Sua concentração em magias de conjuração não pode ser quebrada por dano.' },
        { nivel: 14, nome: 'Invocação Duradoura (Durable Summons)', resumo: 'Criaturas que você conjura ou cria ganham 30 PV temporários.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'adivinhacao-escola', nome: 'Escola de Adivinhação', nomeOriginal: 'School of Divination', fonte: 'PHB',
      descricao: 'Vê o futuro e o reescreve: os dados do destino ficam literalmente na sua mão.',
      tags: { papel: ['controle', 'suporte'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Portento (Portent)', resumo: 'Após descanso longo, role 2d20 e anote: pode SUBSTITUIR qualquer rolagem de ataque, salvaguarda ou teste (sua ou de criatura visível) por um desses resultados. Uma das habilidades mais fortes do jogo.' },
        { nivel: 6, nome: 'Adivinhação Especialista (Expert Divination)', resumo: 'Ao conjurar adivinhação de 2º+, recupera um espaço de magia menor já gasto.' },
        { nivel: 10, nome: 'O Terceiro Olho (The Third Eye)', resumo: 'Com uma ação: visão no escuro, ver o invisível (3 m), ler qualquer idioma ou visão etérea — um por descanso.' },
        { nivel: 14, nome: 'Portento Maior (Greater Portent)', resumo: 'Role 3d20 no Portento em vez de 2.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'encantamento-escola', nome: 'Escola de Encantamento', nomeOriginal: 'School of Enchantment', fonte: 'PHB',
      descricao: 'Encanta mentes e dobra vontades — o mago social e controlador.',
      tags: { papel: ['controle'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Olhar Hipnótico (Hypnotic Gaze)', resumo: 'Com uma ação, encanta uma criatura a 1,5 m (SAB anula): fica fascinada e incapacitada enquanto você mantiver o olhar, turno após turno.' },
        { nivel: 6, nome: 'Encantamento Instintivo (Instinctive Charm)', resumo: 'Reação: quando atacado, desvia o golpe (SAB anula) — o atacante mira a criatura mais próxima que não seja você.' },
        { nivel: 10, nome: 'Encantamento Dividido (Split Enchantment)', resumo: 'Encantamentos de alvo único podem mirar uma segunda criatura.' },
        { nivel: 14, nome: 'Alterar Memórias (Alter Memories)', resumo: 'Criatura encantada por você pode ficar inconsciente do encanto e esquecer as horas em que esteve sob ele.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'ilusao-escola', nome: 'Escola de Ilusão', nomeOriginal: 'School of Illusion', fonte: 'PHB',
      descricao: 'Mestre do engano: ilusões cada vez mais reais — até se tornarem reais de verdade.',
      tags: { papel: ['controle', 'utilidade'], complexidade: 3 },
      features: [
        { nivel: 2, nome: 'Ilusão Menor Aprimorada (Improved Minor Illusion)', resumo: 'Aprende Ilusão Menor (não conta no limite) e ela produz som E imagem juntos.' },
        { nivel: 6, nome: 'Ilusões Maleáveis (Malleable Illusions)', resumo: 'Com uma ação, remodela ilusões suas em andamento (duração ≥1 min) sem reconjurar.' },
        { nivel: 10, nome: 'Eu Ilusório (Illusory Self)', resumo: 'Reação ao ser atingido: revela que era um duplo ilusório — o ataque erra. Um uso por descanso.' },
        { nivel: 14, nome: 'Realidade Ilusória (Illusory Reality)', resumo: 'Torna um objeto inanimado de uma ilusão sua REAL por 1 minuto (não causa dano direto).' }
      ]
    },
    {
      nivelEscolha: 2, id: 'necromancia-escola', nome: 'Escola de Necromancia', nomeOriginal: 'School of Necromancy', fonte: 'PHB',
      descricao: 'Colhe vida dos que caem e comanda exércitos de mortos-vivos.',
      tags: { papel: ['dano', 'utilidade'], complexidade: 3 },
      features: [
        { nivel: 2, nome: 'Colheita Sinistra (Grim Harvest)', resumo: 'Ao MATAR com magia de 1º+, recupera PV = 2× o círculo da magia (3× se necromancia; nada contra constructos/mortos-vivos).' },
        { nivel: 6, nome: 'Servos Mortos-Vivos (Undead Thralls)', resumo: 'Animar Mortos afeta +1 cadáver, e seus mortos-vivos ganham PV extras (seu nível) e +proficiência no dano de arma.' },
        { nivel: 10, nome: 'Curtido pela Não-Morte (Inured to Undeath)', resumo: 'Resistência a dano necrótico e seu PV máximo não pode ser reduzido.' },
        { nivel: 14, nome: 'Comandar Mortos-Vivos (Command Undead)', resumo: 'Com uma ação, subjuga um morto-vivo permanentemente (CAR anula; inteligentes repetem o teste a cada dia).' }
      ]
    },
    {
      nivelEscolha: 2, id: 'transmutacao-escola', nome: 'Escola de Transmutação', nomeOriginal: 'School of Transmutation', fonte: 'PHB',
      descricao: 'Altera matéria e forma — com uma pedra filosofal menor no bolso.',
      tags: { papel: ['utilidade'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Alquimia Menor (Minor Alchemy)', resumo: 'Transforma um material em outro (madeira↔pedra↔ferro↔cobre↔prata) por 1 hora — 10 min de ritual por 30 cm³.' },
        { nivel: 6, nome: 'Pedra do Transmutador (Transmuter\'s Stone)', resumo: 'Cria uma pedra que dá ao portador: visão no escuro, +3 m de deslocamento, proficiência em salvaguarda de CON ou resistência elemental (trocável ao conjurar transmutação).' },
        { nivel: 10, nome: 'Metamorfo (Shapechanger)', resumo: 'Aprende Polimorfia (não conta no limite) e pode conjurá-la em si mesmo sem gastar espaço (1×/descanso).' },
        { nivel: 14, nome: 'Transmutador Mestre (Master Transmuter)', resumo: 'Consome a Pedra para: transmutação maior de matéria, remover maldições/doenças/venenos, ou rejuvenescer 3d10 anos.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'lamina-cantante', nome: 'Lâmina Cantante', nomeOriginal: 'Bladesinging', fonte: 'SCAG/TCE',
      descricao: 'A dança de guerra élfica: um mago-esgrimista que entrelaça lâmina e magia.',
      tags: { papel: ['dano'], complexidade: 3 },
      features: [
        { nivel: 2, nome: 'Canção da Lâmina (Bladesong)', resumo: 'Ação bônus (prof./descanso, 1 min): +INT na CA, +3 m de deslocamento, vantagem em Acrobacia e +INT em testes de concentração. Exige armadura leve/nenhuma e uma mão livre.' },
        { nivel: 6, nome: 'Ataque Extra (Extra Attack)', resumo: 'Ataca duas vezes com a ação de Ataque — e pode trocar um dos ataques por um truque.' },
        { nivel: 10, nome: 'Canção da Defesa (Song of Defense)', resumo: 'Durante a Canção, reação: gasta um espaço de magia para reduzir dano em 5× o círculo.' },
        { nivel: 14, nome: 'Canção da Vitória (Song of Victory)', resumo: 'Durante a Canção, soma INT ao dano dos ataques com arma corpo a corpo.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'magia-de-guerra', nome: 'Magia de Guerra', nomeOriginal: 'War Magic', fonte: 'XGE',
      descricao: 'O mago de linha de frente: deflexões táticas e poder acumulado em cada contramagia.',
      tags: { papel: ['tanque', 'controle'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Deflexão Arcana (Arcane Deflection)', resumo: 'Reação: +2 na CA contra um ataque ou +4 numa salvaguarda — mas no próximo turno só conjura truques.' },
        { nivel: 2, nome: 'Sagacidade Tática (Tactical Wit)', resumo: 'Soma INT à iniciativa.' },
        { nivel: 6, nome: 'Surto de Poder (Power Surge)', resumo: 'Acumula surtos ao dissipar/contramagiar com sucesso; gasta um para causar +metade do nível de mago em dano de energia numa magia que cause dano.' },
        { nivel: 10, nome: 'Magia Duradoura (Durable Magic)', resumo: 'Enquanto concentra numa magia: +2 na CA e em todas as salvaguardas.' },
        { nivel: 14, nome: 'Escudo Deflector (Deflecting Shroud)', resumo: 'A Deflexão Arcana explode: até 3 criaturas a 18 m sofrem metade do seu nível em dano de energia.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'escribas', nome: 'Ordem dos Escribas', nomeOriginal: 'Order of Scribes', fonte: 'TCE',
      descricao: 'O grimório desperto: um livro senciente que troca os tipos de dano das suas magias.',
      tags: { papel: ['utilidade', 'dano'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Grimório Desperto (Awakened Spellbook)', resumo: 'Seu livro é senciente: conjura ritual em tempo normal (1×/dia), serve de foco, e ao conjurar você pode TROCAR o tipo de dano pelo de outra magia do mesmo círculo no livro.' },
        { nivel: 2, nome: 'Escriba Prodigioso (Wizardly Quill)', resumo: 'Pena mágica: copiar magias custa 2 min por círculo e nada de ouro em tinta.' },
        { nivel: 6, nome: 'Mente Manifesta (Manifest Mind)', resumo: 'Projeta o espírito do livro (luz espectral flutuante): vê/ouve por ele a 90 m e conjura magias a partir dele.' },
        { nivel: 10, nome: 'Um com a Palavra (One with the Word)', resumo: 'Vantagem em Arcanismo; se sofrer dano concentrado, pode anular o dano sacrificando magias do livro temporariamente.' },
        { nivel: 14, nome: 'Manuscrito Mestre (Master Scrivener)', resumo: 'Cria diariamente um pergaminho com magia de 1º/2º conjurada em círculo superior; escreve pergaminhos pela metade do custo/tempo.' }
      ]
    }
  ]);

  // ============ GUERREIRO (+8) ============
  add('guerreiro', [
    {
      nivelEscolha: 3, id: 'mestre-batalha', nome: 'Mestre de Batalha', nomeOriginal: 'Battle Master', fonte: 'PHB',
      descricao: 'O tático supremo: manobras de combate versáteis alimentadas por dados de superioridade.',
      tags: { papel: ['dano', 'controle'], complexidade: 3 },
      features: [
        { nivel: 3, nome: 'Superioridade em Combate (Combat Superiority)', resumo: '4 dados de superioridade (d8; d10 no nv10, d12 no nv18) por descanso, gastos nas manobras escolhidas abaixo. Recupera todos em qualquer descanso.' },
        { nivel: 3, nome: 'Estudante de Guerra (Student of War)', resumo: 'Proficiência com um tipo de ferramenta de artesão.' },
        { nivel: 7, nome: 'Conhecer o Inimigo (Know Your Enemy)', resumo: 'Após 1 min observando uma criatura, descobre se ela é superior, inferior ou igual a você em FOR/DES/CON, CA, PV atual, níveis de classe...' },
        { nivel: 10, nome: 'Superioridade Aprimorada', resumo: 'Dados de superioridade viram d10.' },
        { nivel: 15, nome: 'Implacável (Relentless)', resumo: 'Ao rolar iniciativa sem dados de superioridade, recupera 1.' },
        { nivel: 18, nome: 'Superioridade Máxima', resumo: 'Dados de superioridade viram d12.' }
      ],
      opcoesInternas: {
        categoria: 'manobras', rotulo: 'manobras de combate',
        escolheQtd: [null, null, 3, null, null, null, 5, null, null, 7, null, null, null, null, 9],
        opcoes: [
          { id: 'ataque-preciso', nome: 'Ataque Preciso', resumo: 'Soma o dado de superioridade a uma rolagem de ataque (antes ou depois de saber se acertou).', dado: 'd8' },
          { id: 'aparar', nome: 'Aparar', resumo: 'Reação ao sofrer dano corpo a corpo: reduz o dano em dado + DES.', dado: 'd8' },
          { id: 'revide', nome: 'Revide', resumo: 'Reação quando uma criatura erra você corpo a corpo: ataque contra ela com dado somado ao dano.', dado: 'd8' },
          { id: 'ataque-desarmante', nome: 'Ataque Desarmante', resumo: 'Ao acertar: dado no dano; o alvo faz salvaguarda de FOR ou larga um item que segure.', dado: 'd8' },
          { id: 'ataque-empurrao', nome: 'Ataque com Empurrão', resumo: 'Ao acertar: dado no dano; alvo Grande- faz salvaguarda de FOR ou é empurrado 4,5 m.', dado: 'd8' },
          { id: 'ataque-rasteira', nome: 'Ataque com Rasteira', resumo: 'Ao acertar: dado no dano; o alvo faz salvaguarda de FOR ou cai.', dado: 'd8' },
          { id: 'ataque-ameacador', nome: 'Ataque Ameaçador', resumo: 'Ao acertar: dado no dano; o alvo faz salvaguarda de SAB ou fica amedrontado até o fim do seu próximo turno.', dado: 'd8' },
          { id: 'provocar', nome: 'Provocação (Goading Attack)', resumo: 'Ao acertar: dado no dano; o alvo faz salvaguarda de SAB ou tem desvantagem para atacar outros que não você.', dado: 'd8' },
          { id: 'manobra-comandante', nome: 'Golpe de Comando', resumo: 'Ação bônus: um aliado usa a reação para atacar, somando o dado ao dano dele.', dado: 'd8' },
          { id: 'fintar', nome: 'Finta', resumo: 'Ação bônus: vantagem no próximo ataque contra uma criatura a 1,5 m neste turno; dado no dano se acertar.', dado: 'd8' }
        ]
      }
    },
    {
      nivelEscolha: 3, id: 'cavaleiro-eldrico', nome: 'Cavaleiro Éldrico', nomeOriginal: 'Eldritch Knight', fonte: 'PHB',
      descricao: 'Espada numa mão, magia na outra: um guerreiro que conjura como um terço de mago.',
      tags: { papel: ['dano', 'tanque'], complexidade: 3 },
      features: [
        { nivel: 3, nome: 'Conjuração (Spellcasting)', resumo: 'Conjura magias de mago (foco em abjuração/evocação): 2 truques + magias de até 4º círculo ao longo da carreira (INT).' },
        { nivel: 3, nome: 'Vínculo com Arma (Weapon Bond)', resumo: 'Ritual vincula até 2 armas: não podem ser desarmadas e vêm à sua mão com ação bônus.' },
        { nivel: 7, nome: 'Magia de Guerra (War Magic)', resumo: 'Ao conjurar um truque com a ação, ataca com arma como ação bônus.' },
        { nivel: 10, nome: 'Golpe Éldrico (Eldritch Strike)', resumo: 'Quem você acerta com arma tem desvantagem na próxima salvaguarda contra magia sua até o fim do seu próximo turno.' },
        { nivel: 15, nome: 'Investida Arcana (Arcane Charge)', resumo: 'Ao usar Surto de Ação, teletransporta-se 9 m antes ou depois.' },
        { nivel: 18, nome: 'Magia de Guerra Aprimorada', resumo: 'Ao conjurar QUALQUER magia com a ação, ataca com arma como ação bônus.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'banneret', nome: 'Cavaleiro do Dragão Púrpura (Banneret)', nomeOriginal: 'Purple Dragon Knight (Banneret)', fonte: 'SCAG',
      descricao: 'O líder inspirador: cada recurso seu ecoa nos aliados ao redor.',
      tags: { papel: ['suporte'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Grito de Guerra (Rallying Cry)', resumo: 'Seu Retomar o Fôlego também cura até 3 aliados (nível de guerreiro em PV).' },
        { nivel: 7, nome: 'Enviado Real (Royal Envoy)', resumo: 'Proficiência em Persuasão (ou outra social) e DOBRA a proficiência nela.' },
        { nivel: 10, nome: 'Inspirador (Inspiring Surge)', resumo: 'Seu Surto de Ação concede um ataque com a reação a um aliado (dois no nv18).' },
        { nivel: 15, nome: 'Baluarte (Bulwark)', resumo: 'Seu Indomável estende a repetição da salvaguarda (INT/SAB/CAR) a um aliado próximo.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'arqueiro-arcano', nome: 'Arqueiro Arcano', nomeOriginal: 'Arcane Archer', fonte: 'XGE',
      descricao: 'Flechas imbuídas de magia élfica: cada disparo pode banir, enfeitiçar ou estourar.',
      tags: { papel: ['dano', 'controle'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Disparo Arcano (Arcane Shot)', resumo: '2 usos por descanso: aplica um efeito mágico a uma flecha que acerte — banir, enfeitiçar, agarrar, estourar (2d6 de energia em área), perfurar, buscar, sombrio ou envenenar. Conhece 2 opções (+1 nos nv 7/10/15/18).' },
        { nivel: 3, nome: 'Saber Arcano (Arcane Archer Lore)', resumo: 'Proficiência em Arcanismo ou Natureza + o truque Prestidigitação ou Artes Druídicas.' },
        { nivel: 7, nome: 'Flecha Mágica (Magic Arrow)', resumo: 'Toda flecha sua conta como mágica; Disparo Curvado: reação para redirecionar uma flecha que errou.' },
        { nivel: 15, nome: 'Flecha Constante (Ever-Ready Shot)', resumo: 'Ao rolar iniciativa sem usos de Disparo Arcano, recupera 1.' },
        { nivel: 18, nome: 'Disparos Aprimorados', resumo: 'O dano extra dos seus Disparos Arcanos dobra (2d6→4d6).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'cavalier', nome: 'Cavaleiro (Cavalier)', nomeOriginal: 'Cavalier', fonte: 'XGE',
      descricao: 'O protetor montado: marca inimigos, pune quem ataca seus aliados e é quase impossível de derrubar da sela.',
      tags: { papel: ['tanque'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Nascido na Sela (Born to the Saddle)', resumo: 'Vantagem para não cair da montaria; montar/desmontar custa só 1,5 m.' },
        { nivel: 3, nome: 'Marca Indelével (Unwavering Mark)', resumo: 'Quem você acerta fica marcado: desvantagem para atacar outros; se ferir alguém que não você, você ganha um ataque punitivo com vantagem e dano extra (ação bônus).' },
        { nivel: 7, nome: 'Guerreiro Reverente (Warding Maneuver)', resumo: 'Reação: +1d8 na CA de aliado adjacente atacado; se ainda acertar, o dano é resistido.' },
        { nivel: 10, nome: 'Manter a Linha (Hold the Line)', resumo: 'Criaturas provocam ataque de oportunidade só de ENTRAR no seu alcance; seu ataque de oportunidade zera o deslocamento delas.' },
        { nivel: 15, nome: 'Carga Feroz (Ferocious Charger)', resumo: 'Após mover 3 m em linha, o primeiro acerto derruba o alvo (FOR anula).' },
        { nivel: 18, nome: 'Defensor Vigilante (Vigilant Defender)', resumo: 'Uma reação EXTRA por turno de cada outra criatura, só para ataques de oportunidade.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'samurai', nome: 'Samurai', nomeOriginal: 'Samurai', fonte: 'XGE',
      descricao: 'Espírito de aço: rajadas de vontade que dão vantagem total e resistência ao cansaço.',
      tags: { papel: ['dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Espírito de Luta (Fighting Spirit)', resumo: 'Ação bônus (3/descanso longo): VANTAGEM em todos os ataques com arma neste turno + 5 PV temporários (10 no nv10, 15 no nv15).' },
        { nivel: 3, nome: 'Cortesão Marcial (Elegant Courtier)', resumo: 'Soma SAB a testes de Persuasão; proficiência em salvaguarda de SAB (ou INT/CAR).' },
        { nivel: 7, nome: 'Vontade Incansável (Tireless Spirit)', resumo: 'Ao rolar iniciativa sem usos de Espírito de Luta, recupera 1.' },
        { nivel: 10, nome: 'Golpe Rápido (Rapid Strike)', resumo: 'Uma vez por turno, troca a vantagem de um ataque por um ataque EXTRA.' },
        { nivel: 15, nome: 'Espírito Inquebrável (Strength Before Death)', resumo: 'Ao cair a 0 PV, um turno completo IMEDIATO antes de desmaiar (1/descanso longo).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'guerreiro-psiquico', nome: 'Guerreiro Psíquico', nomeOriginal: 'Psi Warrior', fonte: 'TCE',
      descricao: 'Poder psiônico canalizado em golpes, escudos e telecinesia.',
      tags: { papel: ['dano', 'tanque'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Poder Psiônico (Psionic Power)', resumo: 'Dados psiônicos (2×prof., d6→d12 com os níveis): Golpe Psiônico (+dado de energia no dano), Campo Protetor (reação: reduz dano em dado+INT) e Salto Telecinético (voo = dado×3 m).' },
        { nivel: 7, nome: 'Adepto Telecinético (Telekinetic Adept)', resumo: 'Investida Psiônica (mover criatura 9 m com salvaguarda de FOR ao usar Golpe) e aprende Mão Mágica invisível.' },
        { nivel: 10, nome: 'Escudo Guardião (Guarded Mind)', resumo: 'Resistência a dano psíquico; gasta um dado para limpar enfeitiçado/amedrontado.' },
        { nivel: 15, nome: 'Baluarte de Força (Bulwark of Force)', resumo: 'Cobertura média psiônica para você + INT aliados por 1 minuto (1/descanso ou 1 dado).' },
        { nivel: 18, nome: 'Mestre Telecinético (Telekinetic Master)', resumo: 'Conjura Telecinesia (sem espaço); enquanto concentra nela, ataca com arma como ação bônus.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'cavaleiro-runico', nome: 'Cavaleiro Rúnico', nomeOriginal: 'Rune Knight', fonte: 'TCE',
      descricao: 'Runas de gigante gravadas no equipamento — e o poder de crescer como um.',
      tags: { papel: ['tanque', 'dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Escriba de Runas (Rune Carver)', resumo: 'Grava 2 runas de gigante no equipamento (+1 nos nv 7/10/15): Fogo (agarra e queima), Gelo (ganha robustez), Pedra (encanta e enraíza), Nuvem (redireciona ataques), Colina (resistência física), Tempestade (presciência). Cada uma dá efeito passivo + ativo.' },
        { nivel: 3, nome: 'Poder do Gigante (Giant\'s Might)', resumo: 'Ação bônus (prof./descanso longo): cresce para Grande por 1 min — vantagem em FOR, +1d6 no dano com arma (d8/d10 depois).' },
        { nivel: 7, nome: 'Defesa Rúnica (Runic Shield)', resumo: 'Reação: força um inimigo a rerrolar um ataque que acertou um aliado.' },
        { nivel: 10, nome: 'Grande Escriba (Great Stature)', resumo: 'Cresce 7-15 cm permanentemente; dano do Poder do Gigante vira d8.' },
        { nivel: 15, nome: 'Vínculo Rúnico (Master of Runes)', resumo: 'Cada runa pode ser invocada DUAS vezes por descanso.' },
        { nivel: 18, nome: 'Poder de Colosso (Runic Juggernaut)', resumo: 'Poder do Gigante o torna ENORME (d10 no dano, +1,5 m de alcance).' }
      ]
    }
  ]);

  // ============ LADINO (+8) ============
  add('ladino', [
    {
      nivelEscolha: 3, id: 'assassino', nome: 'Assassino', nomeOriginal: 'Assassin', fonte: 'PHB',
      descricao: 'O matador de elite: golpes devastadores contra quem ainda não reagiu, disfarces e venenos.',
      tags: { papel: ['dano', 'furtividade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Assassinar (Assassinate)', resumo: 'Vantagem contra quem ainda não agiu no combate; TODO acerto contra criatura surpreendida é CRÍTICO.' },
        { nivel: 3, nome: 'Proficiências de Ofício', resumo: 'Kit de disfarce e kit de venenos.' },
        { nivel: 9, nome: 'Mestre da Infiltração (Infiltration Expertise)', resumo: 'Cria identidades falsas completas (7 dias, 25 po cada) — documentação, profissão, história.' },
        { nivel: 13, nome: 'Impostor (Impostor)', resumo: 'Imita fala, escrita e maneirismos de alguém após 3 horas de estudo; suspeitas exigem Percepção contra sua Enganação com vantagem sua.' },
        { nivel: 17, nome: 'Golpe Mortal (Death Strike)', resumo: 'Acerto contra criatura surpreendida: salvaguarda de CON ou o dano DOBRA.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'trapaceiro-arcano', nome: 'Trapaceiro Arcano', nomeOriginal: 'Arcane Trickster', fonte: 'PHB',
      descricao: 'Ladrão com truques de mago: mão mágica invisível que furta e distrai, ilusões e encantamentos.',
      tags: { papel: ['utilidade', 'furtividade'], complexidade: 3 },
      features: [
        { nivel: 3, nome: 'Conjuração (Spellcasting)', resumo: 'Conjura magias de mago (foco em ilusão/encantamento): 3 truques incl. Mão Mágica + magias de até 4º círculo ao longo da carreira (INT).' },
        { nivel: 3, nome: 'Prestidigitação Arcana (Mage Hand Legerdemain)', resumo: 'Sua Mão Mágica é INVISÍVEL e pode furtar, plantar objetos e abrir fechaduras — com Prestidigitação disputada.' },
        { nivel: 9, nome: 'Emboscada Mágica (Magical Ambush)', resumo: 'Alvos que não o veem têm desvantagem na salvaguarda contra suas magias.' },
        { nivel: 13, nome: 'Trapaceiro Versátil (Versatile Trickster)', resumo: 'Ação bônus: a Mão Mágica distrai uma criatura a 1,5 m dela — você ganha vantagem contra ela.' },
        { nivel: 17, nome: 'Ladrão de Magias (Spell Thief)', resumo: 'Reação: rouba uma magia conjurada contra você (salvaguarda do conjurador anula) — a magia falha e VOCÊ pode conjurá-la por 8 horas.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'mente-criminosa', nome: 'Mente Criminosa (Mastermind)', nomeOriginal: 'Mastermind', fonte: 'XGE',
      descricao: 'O estrategista das sombras: manipula, ajuda à distância e lê intenções como um livro.',
      tags: { papel: ['suporte', 'utilidade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Mestre da Intriga (Master of Intrigue)', resumo: 'Kit de disfarce, kit de falsificação, um jogo e 2 idiomas; imita sotaques e padrões de fala ouvidos por 1 minuto.' },
        { nivel: 3, nome: 'Mestre da Tática (Master of Tactics)', resumo: 'Usa a ação de AJUDAR como ação bônus — e a até 9 m de distância.' },
        { nivel: 9, nome: 'Insight do Manipulador (Insightful Manipulator)', resumo: 'Após 1 min observando, sabe se a criatura é superior/inferior em INT/SAB/CAR e níveis.' },
        { nivel: 13, nome: 'Erro Deles (Misdirection)', resumo: 'Reação: quando atacado por causa de outra criatura adjacente, o ataque mira ELA em vez de você.' },
        { nivel: 17, nome: 'Alma de Aço (Soul of Deceit)', resumo: 'Pensamentos ilegíveis (telepatia lê o que você quiser mostrar); detecções mágicas sempre o dão como verdadeiro.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'espadachim', nome: 'Espadachim (Swashbuckler)', nomeOriginal: 'Swashbuckler', fonte: 'XGE',
      descricao: 'O duelista carismático: luta sozinho na linha de frente com estilo, provocação e fuga elegante.',
      tags: { papel: ['dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Jogo de Pernas (Fancy Footwork)', resumo: 'Quem você ataca corpo a corpo não pode fazer ataque de oportunidade contra você neste turno.' },
        { nivel: 3, nome: 'Audácia Elegante (Rakish Audacity)', resumo: 'Soma CAR à iniciativa; Ataque Furtivo SEM aliado adjacente, desde que o alvo esteja sozinho com você.' },
        { nivel: 9, nome: 'Panache', resumo: 'Persuasão vs Intuição: hostil fica provocado (desvantagem contra outros); não-hostil fica encantado por 1 minuto.' },
        { nivel: 13, nome: 'Andarilho Elegante (Elegant Maneuver)', resumo: 'Ação bônus: vantagem no próximo teste de Acrobacia ou Atletismo do turno.' },
        { nivel: 17, nome: 'Sorte de Mestre (Master Duelist)', resumo: 'Ao errar um ataque, rerrola com vantagem (1/descanso).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'inquisitivo', nome: 'Inquisitivo', nomeOriginal: 'Inquisitive', fonte: 'XGE',
      descricao: 'O detetive: fareja mentiras, encontra fraquezas e transforma observação em dano constante.',
      tags: { papel: ['utilidade', 'dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Ouvido para o Engano (Ear for Deceit)', resumo: 'Intuição contra mentira: trata rolagens ≤7 no d20 como 8.' },
        { nivel: 3, nome: 'Olho para o Detalhe (Eye for Detail)', resumo: 'Ação bônus para Percepção (achar oculto) ou Investigação (pistas).' },
        { nivel: 3, nome: 'Farejar Fraquezas (Insightful Fighting)', resumo: 'Ação bônus: Intuição vs Enganação — sucesso permite Ataque Furtivo SEM vantagem contra o alvo por 1 minuto.' },
        { nivel: 9, nome: 'Olhar Firme (Steady Eye)', resumo: 'Vantagem em Percepção/Investigação se mover no máximo metade do deslocamento.' },
        { nivel: 13, nome: 'Vigilância Incansável (Unerring Eye)', resumo: 'Sente ilusões, metamorfos e magia de engano a 9 m (SAB usos/dia).' },
        { nivel: 17, nome: 'Olho do Perito (Eye for Weakness)', resumo: 'Com Farejar Fraquezas ativo, o Ataque Furtivo causa +3d6.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'batedor', nome: 'Batedor (Scout)', nomeOriginal: 'Scout', fonte: 'XGE',
      descricao: 'O explorador ágil dos ermos: reposiciona-se sem parar e domina a sobrevivência.',
      tags: { papel: ['utilidade', 'dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Escaramuçador (Skirmisher)', resumo: 'Reação quando um inimigo termina o turno a 1,5 m: move metade do deslocamento sem provocar ataques.' },
        { nivel: 3, nome: 'Sobrevivencialista (Survivalist)', resumo: 'Proficiência + especialização em Natureza e Sobrevivência.' },
        { nivel: 9, nome: 'Mobilidade Superior (Superior Mobility)', resumo: '+3 m de deslocamento (também escalada/natação).' },
        { nivel: 13, nome: 'Ataque de Emboscada (Ambush Master)', resumo: 'Vantagem na iniciativa; o primeiro inimigo que você acertar no 1º turno vira alvo fácil (todos têm vantagem contra ele por 1 rodada).' },
        { nivel: 17, nome: 'Ataque Súbito (Sudden Strike)', resumo: 'Com a ação bônus, um segundo ataque — e o Furtivo pode entrar nos DOIS ataques (um por alvo).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'fantasma', nome: 'Fantasma (Phantom)', nomeOriginal: 'Phantom', fonte: 'TCE',
      descricao: 'Andarilho entre vida e morte: sussurros dos mortos e dano necrótico que salta entre inimigos.',
      tags: { papel: ['dano', 'utilidade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Sussurros dos Mortos (Whispers of the Dead)', resumo: 'A cada descanso, ganha proficiência em uma perícia ou ferramenta à escolha (ecos dos mortos).' },
        { nivel: 3, nome: 'Ceifar Almas (Wails from the Grave)', resumo: 'Ao dar Ataque Furtivo, metade dos dados também atinge OUTRA criatura a 9 m como dano necrótico (prof./dia).' },
        { nivel: 9, nome: 'Fichas de Alma (Tokens of the Departed)', resumo: 'Quando alguém morre perto, cria uma ficha de alma: vantagem em salvaguardas de morte, pergunta a um espírito, ou consome para usar Ceifar sem gastar uso.' },
        { nivel: 13, nome: 'Caminhar Fantasma (Ghost Walk)', resumo: 'Forma espectral (10 min): voo 3 m, atravessar criaturas e objetos, ataques contra você com desvantagem.' },
        { nivel: 17, nome: 'Muitas Mortes (Death\'s Friend)', resumo: 'Ceifar Almas atinge o próprio alvo também; sempre tem ao menos 1 ficha de alma após descanso longo.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'lamina-dalma', nome: 'Lâmina d\'Alma (Soulknife)', nomeOriginal: 'Soulknife', fonte: 'TCE',
      descricao: 'Facas psíquicas manifestadas da mente: ataque à distância silencioso e telepatia tática.',
      tags: { papel: ['dano', 'furtividade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Poder Psiônico (Psionic Power)', resumo: 'Dados psiônicos (2×prof.): Sussurros Psíquicos (telepatia com o grupo por horas) e Golpe de Sorte (+dado em teste que falhou).' },
        { nivel: 3, nome: 'Lâminas Psíquicas (Psychic Blades)', resumo: 'Facas de energia (1d6 psíquico, arremessáveis 18 m, somem ao atingir): ataque bônus com a segunda (1d4). Silenciosas e nunca desarmáveis.' },
        { nivel: 9, nome: 'Véu da Alma (Soul Blades)', resumo: 'Lâmina Certeira (+dado no ataque) e Facas Voltantes (rerrota do arremesso); as lâminas ficam mais letais.' },
        { nivel: 13, nome: 'Véu Psíquico (Psychic Veil)', resumo: 'Invisibilidade psíquica por 1 hora (quebra ao atacar; 1/descanso ou 1 dado).' },
        { nivel: 17, nome: 'Cortar a Mente (Rend Mind)', resumo: 'Ataque Furtivo com a lâmina: o alvo faz salvaguarda de SAB ou fica ATORDOADO até o fim do seu próximo turno (1/descanso ou 3 dados).' }
      ]
    }
  ]);

  // ============ MONGE (+8) ============
  add('monge', [
    {
      nivelEscolha: 3, id: 'sombra-monge', nome: 'Caminho da Sombra', nomeOriginal: 'Way of Shadow', fonte: 'PHB',
      descricao: 'O ninja: ki vira escuridão, silêncio e teletransporte entre sombras.',
      tags: { papel: ['furtividade', 'dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Artes das Sombras (Shadow Arts)', resumo: 'Gasta 2 ki para conjurar Escuridão, Visão no Escuro, Passos sem Rastro ou Silêncio; aprende o truque Ilusão Menor.' },
        { nivel: 6, nome: 'Passo das Sombras (Shadow Step)', resumo: 'Ação bônus na penumbra/escuridão: teletransporta-se 18 m para outra sombra + vantagem no próximo ataque corpo a corpo.' },
        { nivel: 11, nome: 'Manto de Sombras (Cloak of Shadows)', resumo: 'Invisível na penumbra/escuridão até atacar, conjurar ou entrar na luz.' },
        { nivel: 17, nome: 'Oportunista (Opportunist)', resumo: 'Reação: quando uma criatura a 1,5 m é ATINGIDA por outro, você a golpeia também.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'quatro-elementos', nome: 'Caminho dos Quatro Elementos', nomeOriginal: 'Way of the Four Elements', fonte: 'PHB',
      descricao: 'Dobra os elementos com ki: chicotes de água, bolas de fogo e punhos de pedra.',
      tags: { papel: ['dano', 'controle'], complexidade: 3 },
      features: [
        { nivel: 3, nome: 'Discípulo dos Elementos (Disciple of the Elements)', resumo: 'Aprende disciplinas elementais (abaixo) alimentadas por ki; sempre conhece Sintonia Elemental (efeitos sensoriais menores dos 4 elementos).' },
        { nivel: 6, nome: 'Nova Disciplina', resumo: 'Aprende mais uma disciplina elemental (e pode trocar uma conhecida).' },
        { nivel: 11, nome: 'Disciplinas Maiores', resumo: 'Mais uma disciplina; as de dano escalam com ki extra investido.' },
        { nivel: 17, nome: 'Mestre Elemental', resumo: 'Quarta disciplina — o arsenal completo do dobrador.' }
      ],
      opcoesInternas: {
        categoria: 'disciplinas', rotulo: 'disciplinas elementais',
        escolheQtd: [null, null, 1, null, null, 2, null, null, null, null, 3, null, null, null, null, null, 4],
        opcoes: [
          { id: 'presas-serpente', nome: 'Presas da Serpente de Fogo', resumo: 'Chicotes de chama (2 ki): ataque desarmado com alcance 3 m e +1d10 de fogo.', dado: 'd10' },
          { id: 'chicote-agua', nome: 'Chicote d\'Água', resumo: '(2 ki) 3d10 de concussão + puxa a criatura 7,5 m ou derruba (DES metade/anula).', dado: 'd10' },
          { id: 'bola-fogo', nome: 'Sopro do Dragão (Bola de Fogo)', resumo: '(4 ki) Conjura Mãos Flamejantes/Bola de Fogo com ki — o canhão do caminho.', dado: 'd6' },
          { id: 'punho-pedra', nome: 'Punho da Montanha Inabalável', resumo: '(2 ki) Empurrão de pedra: FOR anula ou o alvo é arremessado 6 m e cai.', dado: 'd8' },
          { id: 'passo-vento', nome: 'Passo do Vento', resumo: '(2 ki) Disparada + voo até o fim do turno — mobilidade elemental pura.' },
          { id: 'esfera-gelo', nome: 'Esfera das Neves Eternas', resumo: '(6 ki) Conjura Tempestade de Gelo com ki; gelo persiste como terreno difícil.', dado: 'd8' }
        ]
      }
    },
    {
      nivelEscolha: 3, id: 'alma-solar', nome: 'Caminho da Alma Solar', nomeOriginal: 'Way of the Sun Soul', fonte: 'XGE',
      descricao: 'O ki vira luz radiante: rajadas à distância como um conjurador marcial.',
      tags: { papel: ['dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Rajada Solar (Radiant Sun Bolt)', resumo: 'Ataque à distância (9 m) com dado de artes marciais em dano RADIANTE; 1 ki = duas rajadas extras na ação bônus.' },
        { nivel: 6, nome: 'Chama Ardente (Searing Arc Strike)', resumo: 'Após atacar, gasta 2+ ki para conjurar Mãos Flamejantes como ação bônus.' },
        { nivel: 11, nome: 'Explosão Solar (Searing Sunburst)', resumo: '2 ki: esfera de luz explode em 6 m — 2d6 radiante por ki gasto (CON anula).' },
        { nivel: 17, nome: 'Coroa de Luz (Sun Shield)', resumo: 'Aura luminosa: quem o acerta corpo a corpo sofre 5+SAB de dano radiante (reação).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'longa-morte', nome: 'Caminho da Longa Morte', nomeOriginal: 'Way of the Long Death', fonte: 'SCAG',
      descricao: 'Estuda a morte de perto: colhe vitalidade dos que caem e recusa a própria morte.',
      tags: { papel: ['tanque'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Toque da Morte (Touch of Death)', resumo: 'Ao reduzir uma criatura a 0 PV, ganha SAB + nível de monge em PV temporários.' },
        { nivel: 6, nome: 'Presságio da Morte (Hour of Reaping)', resumo: 'Ação: todos a 9 m que o vejam fazem salvaguarda de SAB ou ficam amedrontados até o fim do seu próximo turno.' },
        { nivel: 11, nome: 'Domínio da Morte (Mastery of Death)', resumo: 'Ao cair a 0 PV, gasta 1 ki para ficar com 1 PV — quantas vezes tiver ki.' },
        { nivel: 17, nome: 'Toque do Longo Adeus (Touch of the Long Death)', resumo: 'Ação: 1-10 ki → 2d10 de dano necrótico POR KI numa criatura tocada (CON metade).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'kensei', nome: 'Caminho do Kensei', nomeOriginal: 'Way of the Kensei', fonte: 'XGE',
      descricao: 'A arma como extensão da alma: maestria absoluta com lâminas e arcos escolhidos.',
      tags: { papel: ['dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Armas Kensei (Path of the Kensei)', resumo: '2 armas à escolha viram armas de monge (+2 nos nv 6/11/17); Defesa Ágil (+2 CA com golpe desarmado bônus) e disparos precisos (+1d4 no arco).' },
        { nivel: 6, nome: 'Precisão Única (One with the Blade)', resumo: 'Armas kensei contam como mágicas; 1 ki após acertar = +dado de artes marciais no dano (1×/turno).' },
        { nivel: 11, nome: 'Lâmina Afiada (Sharpen the Blade)', resumo: 'Até 3 ki: a arma kensei ganha +1/+2/+3 em ataque e dano por 1 minuto.' },
        { nivel: 17, nome: 'Precisão Infalível (Unerring Accuracy)', resumo: 'Uma vez por turno, rerrola um ataque errado com arma de monge.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'mestre-bebado', nome: 'Caminho do Mestre Bêbado', nomeOriginal: 'Way of the Drunken Master', fonte: 'XGE',
      descricao: 'Cambaleia como um tolo, golpeia como um mestre: imprevisível e escorregadio.',
      tags: { papel: ['dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Técnica do Bêbado (Drunken Technique)', resumo: 'Rajada de Golpes também dá Desengajar + 3 m de deslocamento — flui entre inimigos sem apanhar.' },
        { nivel: 6, nome: 'Cambalear Sortudo (Tipsy Sway)', resumo: 'Levanta do chão por 1,5 m; 1 ki: um ataque que ERROU você atinge outra criatura a 1,5 m.' },
        { nivel: 11, nome: 'Sorte do Bêbado (Drunkard\'s Luck)', resumo: '2 ki: cancela desvantagem num teste, ataque ou salvaguarda.' },
        { nivel: 17, nome: 'Golpe Intoxicado (Intoxicated Frenzy)', resumo: 'Rajada de Golpes: até 5 golpes extras se alternar entre 3+ alvos.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'misericordia', nome: 'Caminho da Misericórdia', nomeOriginal: 'Way of Mercy', fonte: 'TCE',
      descricao: 'Mãos que curam e ferem: o médico mascarado que decide quem se levanta.',
      tags: { papel: ['suporte', 'dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Mãos que Curam (Hand of Healing)', resumo: '1 ki: cura dado de artes marciais + SAB com o toque; pode substituir um golpe da Rajada por cura.' },
        { nivel: 3, nome: 'Mãos que Ferem (Hand of Harm)', resumo: '1 ki (1×/turno): golpe desarmado causa +dado + SAB de dano NECRÓTICO.' },
        { nivel: 6, nome: 'Toque do Médico (Physician\'s Touch)', resumo: 'Curar também remove doença/veneno/cegueira/surdez/paralisia/atordoamento; Ferir também ENVENENA por 1 turno.' },
        { nivel: 11, nome: 'Rajada de Cura e Dor (Flurry of Healing and Harm)', resumo: 'Na Rajada, substitui TODOS os golpes por curas sem gastar ki extra; um golpe pode levar Ferir grátis.' },
        { nivel: 17, nome: 'Mãos do Último Suspiro (Hand of Ultimate Mercy)', resumo: '5 ki: reanima uma criatura morta há até 24 h com 4d10+SAB PV (1/descanso longo).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'eu-astral', nome: 'Caminho do Eu Astral', nomeOriginal: 'Way of the Astral Self', fonte: 'TCE',
      descricao: 'Manifesta a própria alma como braços, rosto e corpo astrais — o avatar de ki.',
      tags: { papel: ['dano', 'tanque'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Braços da Alma (Arms of the Astral Self)', resumo: '1 ki (ação bônus + 2d6 de energia nos vizinhos, DES anula): braços astrais por 10 min — golpes com SAB, alcance +1,5 m, FOR astral em testes.' },
        { nivel: 6, nome: 'Rosto da Alma (Visage of the Astral Self)', resumo: '1 ki: visão no escuro 36 m, vantagem em Intimidação/Intuição, voz que alcança 180 m.' },
        { nivel: 11, nome: 'Corpo da Alma (Body of the Astral Self)', resumo: 'Com braços+rosto ativos: deflete dano elemental (reação, 4d8+SAB a menos) e +dado de artes marciais no dano 1×/turno.' },
        { nivel: 17, nome: 'Alma Desperta (Awakened Astral Self)', resumo: '5 ki: avatar completo — +2 CA, braços atacam como ação bônus extra a cada ataque.' }
      ]
    }
  ]);

  // ============ PALADINO (+8) ============
  add('paladino', [
    {
      nivelEscolha: 3, id: 'ancioes', nome: 'Juramento dos Anciões', nomeOriginal: 'Oath of the Ancients', fonte: 'PHB',
      descricao: 'O cavaleiro verde: defende a luz, a alegria e a vida contra a escuridão — com a natureza como aliada.',
      tags: { papel: ['tanque', 'suporte'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Ira da Natureza (vinhas espectrais prendem — FOR/DES anula) ou Repreender os Infiéis (fadas e corruptores fogem).' },
        { nivel: 7, nome: 'Aura de Proteção Feérica (Aura of Warding)', resumo: 'Você e aliados a 3 m têm RESISTÊNCIA a dano de MAGIA.' },
        { nivel: 15, nome: 'Sentinela Imortal (Undying Sentinel)', resumo: 'Ao cair a 0 PV, fica com 1 (1/descanso longo); não envelhece visivelmente.' },
        { nivel: 20, nome: 'Campeão Ancião (Elder Champion)', resumo: 'Forma de força primal (1 min): regenera 10 PV/turno, conjura auras como ação bônus, inimigos próximos têm desvantagem contra suas magias.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'vinganca', nome: 'Juramento de Vingança', nomeOriginal: 'Oath of Vengeance', fonte: 'PHB',
      descricao: 'O anjo vingador: nada importa além de punir os culpados — a qualquer custo.',
      tags: { papel: ['dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Abjurar Inimigo (amedronta e paralisa o movimento — SAB resiste) ou Voto de Inimizade (vantagem contra UM alvo por 1 min).' },
        { nivel: 7, nome: 'Avanço Implacável (Relentless Avenger)', resumo: 'Seu ataque de oportunidade acerta → você se move metade do deslocamento atrás do alvo, de graça.' },
        { nivel: 15, nome: 'Alma de Vingança (Soul of Vengeance)', resumo: 'Reação: quando o alvo do seu Voto ataca, você o ataca primeiro.' },
        { nivel: 20, nome: 'Anjo Vingador (Avenging Angel)', resumo: 'Asas (voo 18 m) + aura de medo de 9 m por 1 hora.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'coroa', nome: 'Juramento da Coroa', nomeOriginal: 'Oath of the Crown', fonte: 'SCAG',
      descricao: 'O soldado da lei e da civilização: mantém a linha e morre pela ordem, não pela glória.',
      tags: { papel: ['tanque'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Desafio do Campeão (inimigos a 9 m não podem se afastar de você — SAB resiste) ou Virar a Maré (cura em massa aos aliados feridos: 1d6+CAR).' },
        { nivel: 7, nome: 'Aura Divina (Divine Allegiance)', resumo: 'Quando criatura a 1,5 m sofre dano, você pode ABSORVER todo esse dano no lugar dela.' },
        { nivel: 15, nome: 'Coragem Inabalável (Unyielding Spirit)', resumo: 'Vantagem em salvaguardas contra paralisia e atordoamento.' },
        { nivel: 20, nome: 'Exaltado Campeão (Exalted Champion)', resumo: '1 hora: resistência a dano físico não-mágico, aliados a 9 m com vantagem em salvaguardas de morte e SAB.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'quebrador', nome: 'Quebrador de Juramentos', nomeOriginal: 'Oathbreaker', fonte: 'DMG',
      descricao: 'O paladino caído: quebrou seus votos por ambição ou vingança — e abraçou o poder sombrio (vilão/antiherói).',
      tags: { papel: ['dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Controlar Morto-Vivo (comanda um — SAB resiste) ou Olhar Aterrorizante (amedronta — SAB resiste).' },
        { nivel: 7, nome: 'Aura de Ódio (Aura of Hate)', resumo: 'Você E corruptores/mortos-vivos a 3 m somam CAR ao dano corpo a corpo.' },
        { nivel: 15, nome: 'Resistência Sobrenatural (Supernatural Resistance)', resumo: 'Resistência a dano físico não-mágico.' },
        { nivel: 20, nome: 'Senhor do Medo (Dread Lord)', resumo: 'Aura de pavor de 9 m (1 min): amedrontados sofrem 4d10 psíquico/turno; sombras atacam por você.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'conquista', nome: 'Juramento de Conquista', nomeOriginal: 'Oath of Conquest', fonte: 'XGE',
      descricao: 'A vitória pelo aço e pelo terror: esmaga a vontade do inimigo antes do corpo.',
      tags: { papel: ['tanque', 'controle'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Presença Conquistadora (medo em massa a 9 m — SAB resiste) ou Golpe Guiado (+10 num ataque).' },
        { nivel: 7, nome: 'Aura de Conquista (Aura of Conquest)', resumo: 'Criaturas AMEDRONTADAS a 3 m têm deslocamento 0 e sofrem CAR÷2×... dano psíquico = metade do seu nível por turno.' },
        { nivel: 15, nome: 'Punição Escaldante (Scornful Rebuke)', resumo: 'Quem o acerta sofre CAR de dano psíquico (reação passiva).' },
        { nivel: 20, nome: 'Cavaleiro Invencível (Invincible Conqueror)', resumo: '1 min: resistência a TODO dano, +1 ataque por ação, críticos em 19-20.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'redencao', nome: 'Juramento de Redenção', nomeOriginal: 'Oath of Redemption', fonte: 'XGE',
      descricao: 'A violência é o último recurso: protege, absorve e converte — o pacifista armado.',
      tags: { papel: ['tanque', 'suporte'], complexidade: 3 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Emissário da Paz (+5 em Persuasão por 10 min) ou Repreensão dos Violentos (reflete o dano de um ataque a aliado no atacante — SAB metade).' },
        { nivel: 7, nome: 'Aura do Guardião (Aura of the Guardian)', resumo: 'Reação: absorve NO SEU CORPO o dano que uma criatura a 3 m sofreria.' },
        { nivel: 15, nome: 'Espírito Protetor (Protective Spirit)', resumo: 'Regenera 1d6 + metade do nível no fim dos seus turnos se estiver abaixo de metade dos PV.' },
        { nivel: 20, nome: 'Emissário da Redenção (Emissary of Redemption)', resumo: 'Permanente: resistência a TODO dano de criaturas, e quem o fere sofre metade de volta (até você atacá-la).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'gloria', nome: 'Juramento da Glória', nomeOriginal: 'Oath of Glory', fonte: 'TCE',
      descricao: 'O herói atlético dos mitos: destinado à lenda, inspira pelo exemplo físico e coragem.',
      tags: { papel: ['suporte', 'dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Atleta Inigualável (vantagem em Atletismo/Acrobacia, +3 m de salto por 10 min) ou Golpes Inspiradores (distribui 2×nível em PV temporários ao acertar).' },
        { nivel: 7, nome: 'Aura de Coragem Veloz (Aura of Alacrity)', resumo: 'Seu deslocamento +3 m; aliados que começam o turno a 1,5 m também.' },
        { nivel: 15, nome: 'Defesa Gloriosa (Glorious Defense)', resumo: 'Reação: +CAR na CA de quem foi atacado perto de você; se o ataque errar, você contra-ataca.' },
        { nivel: 20, nome: 'Avatar Vivo da Lenda (Living Legend)', resumo: '1 min: vantagem em CAR, transforma erro em acerto 1×/turno, rerrola salvaguardas falhas.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'vigilantes', nome: 'Juramento dos Vigilantes', nomeOriginal: 'Oath of the Watchers', fonte: 'TCE',
      descricao: 'Sentinela contra o extraplanar: fadas, corruptores e aberrações não passarão.',
      tags: { papel: ['suporte', 'controle'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Canalizar Divindade', resumo: 'Sentinela Vigilante (aliados a 9 m: +CAR na iniciativa... vantagem) ou Abjurar o Extraplanar (fadas/corruptores/aberrações/celestiais/elementais fogem — SAB resiste).' },
        { nivel: 7, nome: 'Aura da Sentinela (Aura of the Sentinel)', resumo: 'Você e aliados a 3 m somam seu bônus de proficiência à INICIATIVA.' },
        { nivel: 15, nome: 'Contramedida Vigilante (Vigilant Rebuke)', resumo: 'Reação: quem faz você ou aliado passar numa salvaguarda de INT/SAB/CAR sofre 2d8+CAR de dano de energia.' },
        { nivel: 20, nome: 'Sentinela Mortal (Mortal Bulwark)', resumo: '1 min: visão verdadeira 36 m, vantagem contra extraplanares, acertos podem BANIR (CAR resiste).' }
      ]
    }
  ]);

  // ============ BRUXO (+7) ============
  add('bruxo', [
    {
      nivelEscolha: 1, id: 'arquifada', nome: 'O Arquifada', nomeOriginal: 'The Archfey', fonte: 'PHB',
      descricao: 'Patrono feérico caprichoso: encantos, medo e teletransportes travessos.',
      tags: { papel: ['controle'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Presença Feérica (Fey Presence)', resumo: 'Ação (1/descanso): criaturas num cubo de 3 m ficam encantadas OU amedrontadas até o fim do seu próximo turno (SAB anula).' },
        { nivel: 6, nome: 'Fuga Enevoada (Misty Escape)', resumo: 'Reação ao sofrer dano: fica invisível e teletransporta-se 18 m (1/descanso).' },
        { nivel: 10, nome: 'Defesas Sedutoras (Beguiling Defenses)', resumo: 'Imune a encantamento; quem tentar encantá-lo pode ser encantado de volta (SAB anula).' },
        { nivel: 14, nome: 'Verniz Sombrio (Dark Delirium)', resumo: 'Ação: mergulha uma criatura numa ilusão de reino feérico — encantada/amedrontada e cega para o mundo real por 1 min (SAB anula).' }
      ]
    },
    {
      nivelEscolha: 1, id: 'grande-antigo', nome: 'O Grande Antigo', nomeOriginal: 'The Great Old One', fonte: 'PHB',
      descricao: 'Patrono cósmico incompreensível: telepatia, sussurros e escravização mental.',
      tags: { papel: ['controle'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Mente Desperta (Awakened Mind)', resumo: 'Telepatia com qualquer criatura visível a 9 m (mesmo sem idioma comum).' },
        { nivel: 6, nome: 'Escudo Entrópico (Entropic Ward)', resumo: 'Reação: impõe desvantagem num ataque contra você; se errar, seu próximo ataque contra ele tem vantagem.' },
        { nivel: 10, nome: 'Pensamento Blindado (Thought Shield)', resumo: 'Mente ilegível, resistência a dano psíquico — e quem lhe causa dano psíquico sofre o mesmo.' },
        { nivel: 14, nome: 'Criar Escravo (Create Thrall)', resumo: 'Toque encanta um humanoide incapacitado INDEFINIDAMENTE (até Remover Maldição); telepatia sem limite de distância com ele.' }
      ]
    },
    {
      nivelEscolha: 1, id: 'imortal', nome: 'O Imortal', nomeOriginal: 'The Undying', fonte: 'SCAG',
      descricao: 'Patrono que venceu a morte: o bruxo que se recusa a morrer — e entende os mortos.',
      tags: { papel: ['tanque', 'utilidade'], complexidade: 1 },
      features: [
        { nivel: 1, nome: 'Entre os Mortos (Among the Dead)', resumo: 'Aprende Poupar os Moribundos; mortos-vivos tendem a ignorá-lo (SAB do atacante).' },
        { nivel: 6, nome: 'Fuga da Morte (Defy Death)', resumo: 'Recupera 1d8+CON PV ao passar numa salvaguarda de morte ou estabilizar alguém (1/descanso longo).' },
        { nivel: 10, nome: 'Vida Indomável (Undying Nature)', resumo: 'Respira e envelhece 10× mais devagar; não precisa de comida, água ou sono.' },
        { nivel: 14, nome: 'Imortalidade Parcial (Indestructible Life)', resumo: 'Ação bônus (1/descanso): recupera 1d8+nível PV e reata membros decepados.' }
      ]
    },
    {
      nivelEscolha: 1, id: 'celestial', nome: 'O Celestial', nomeOriginal: 'The Celestial', fonte: 'XGE',
      descricao: 'Patrono dos céus: o bruxo curandeiro, com fogo radiante e bênçãos.',
      tags: { papel: ['suporte', 'dano'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Luz Curativa (Healing Light)', resumo: 'Reserva de d6 (1+nível) por descanso longo: ação bônus cura criatura a 18 m.' },
        { nivel: 6, nome: 'Alma Radiante (Radiant Soul)', resumo: 'Resistência a dano radiante; +CAR no dano de UMA rolagem de fogo/radiante por magia.' },
        { nivel: 10, nome: 'Resiliência Celestial (Celestial Resilience)', resumo: 'PV temporários para você (nível+CAR) e 5 aliados (metade) a cada descanso.' },
        { nivel: 14, nome: 'Vingança Flamejante (Searing Vengeance)', resumo: 'Ao fazer salvaguarda de morte: levanta com metade dos PV numa explosão radiante (2d8+CAR e cega inimigos a 9 m). 1/descanso longo.' }
      ]
    },
    {
      nivelEscolha: 1, id: 'lamina-maldita', nome: 'A Lâmina Maldita (Hexblade)', nomeOriginal: 'The Hexblade', fonte: 'XGE',
      descricao: 'Pacto com uma arma senciente do Plano das Sombras: o bruxo guerreiro por excelência.',
      tags: { papel: ['dano'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Guerreiro Maldito (Hexblade\'s Curse)', resumo: 'Ação bônus (1/descanso): amaldiçoa uma criatura — +prof. no dano contra ela, crítico em 19-20, e cura nível+CAR se ela morrer.' },
        { nivel: 1, nome: 'Combatente do Pacto (Hex Warrior)', resumo: 'Armadura média, escudos e armas marciais; ataca com CARISMA usando uma arma (ou a arma de pacto).' },
        { nivel: 6, nome: 'Espectro Amaldiçoado (Accursed Specter)', resumo: 'Humanoide morto por você levanta como espectro aliado até o próximo descanso longo.' },
        { nivel: 10, nome: 'Armadura de Maldições (Armor of Hexes)', resumo: 'Ataque do alvo amaldiçoado contra você tem 50% de chance de errar (d6 ≥4).' },
        { nivel: 14, nome: 'Golpe Maldito (Master of Hexes)', resumo: 'Quando o amaldiçoado morre, transfere a maldição a outra criatura (sem gastar uso).' }
      ]
    },
    {
      nivelEscolha: 1, id: 'insondavel', nome: 'O Insondável', nomeOriginal: 'The Fathomless', fonte: 'TCE',
      descricao: 'Patrono das profundezas: tentáculos espectrais, frio abissal e refúgio nas águas.',
      tags: { papel: ['controle', 'dano'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Tentáculo das Profundezas (Tentacle of the Deeps)', resumo: 'Ação bônus (prof./descanso): tentáculo espectral a 18 m — 1d8 de frio (2d8 no nv10) e −3 m no deslocamento do alvo.' },
        { nivel: 1, nome: 'Dádiva do Mar (Gift of the Sea)', resumo: 'Nado 12 m e respira debaixo d\'água.' },
        { nivel: 6, nome: 'Alma Oceânica (Oceanic Soul)', resumo: 'Resistência a frio; fala normalmente submerso (e todos entendem).' },
        { nivel: 6, nome: 'Manto Protetor (Guardian Coil)', resumo: 'Reação: o tentáculo absorve 1d8 (2d8 nv10) de dano de criatura próxima.' },
        { nivel: 10, nome: 'Agarrão das Profundezas (Grasping Tentacles)', resumo: 'Conjura Tentáculos Negros sem espaço (1/descanso longo) com PV temporários; concentração imune a dano.' },
        { nivel: 14, nome: 'Andarilho das Águas (Fathomless Plunge)', resumo: 'Ação: teletransporta você + 5 aliados a até 1,6 km, para perto de água (1/descanso).' }
      ]
    },
    {
      nivelEscolha: 1, id: 'genio', nome: 'O Gênio', nomeOriginal: 'The Genie', fonte: 'TCE',
      descricao: 'Patrono nobre elemental: um recipiente-refúgio, dano extra do elemento e — no fim — desejos.',
      tags: { papel: ['utilidade', 'dano'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Recipiente do Gênio (Genie\'s Vessel)', resumo: 'Um objeto-relicário: esconde-se DENTRO dele (nível+prof. horas por dia) e ele adiciona prof. de dano do tipo do seu gênio (fogo/gelo/trovão/ácido) 1×/turno.' },
        { nivel: 6, nome: 'Ira Elemental (Elemental Gift)', resumo: 'Resistência ao elemento do patrono; voo 9 m por 10 min (prof./dia).' },
        { nivel: 10, nome: 'Refúgio Aprimorado (Sanctuary Vessel)', resumo: 'Leva até 5 criaturas para dentro do recipiente; descanso curto lá dentro em 10 min com PV extras.' },
        { nivel: 14, nome: 'Desejo Limitado (Limited Wish)', resumo: 'Pede ao patrono o efeito de QUALQUER magia de 6º- (1/1d4 descansos longos).' }
      ]
    }
  ]);

  // ============ BARDO (+6) ============
  add('bardo', [
    {
      nivelEscolha: 3, id: 'bravura', nome: 'Colégio da Bravura', nomeOriginal: 'College of Valor', fonte: 'PHB',
      descricao: 'O escaldo de guerra: canta a coragem na linha de frente, de armadura média e escudo.',
      tags: { papel: ['dano', 'suporte'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Proficiências de Combate', resumo: 'Armadura média, escudos e armas marciais.' },
        { nivel: 3, nome: 'Inspiração de Combate (Combat Inspiration)', resumo: 'Sua Inspiração de Bardo também pode somar no DANO de um ataque ou na CA contra um golpe (reação).' },
        { nivel: 6, nome: 'Ataque Extra (Extra Attack)', resumo: 'Ataca duas vezes com a ação de Ataque.' },
        { nivel: 14, nome: 'Magia de Batalha (Battle Magic)', resumo: 'Ao conjurar magia de bardo com a ação, ataca com arma como ação bônus.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'glamour', nome: 'Colégio do Glamour', nomeOriginal: 'College of Glamour', fonte: 'XGE',
      descricao: 'A majestade feérica: beleza sobrenatural que hipnotiza plateias e comanda corações.',
      tags: { papel: ['suporte', 'controle'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Manto de Inspiração (Mantle of Inspiration)', resumo: 'Ação bônus + 1 Inspiração: CAR aliados ganham 5 PV temporários (mais nos níveis altos) e podem MOVER-SE com a reação sem provocar ataques.' },
        { nivel: 3, nome: 'Performance Fascinante (Enthralling Performance)', resumo: '1 min de arte: até CAR humanoides ficam encantados por 1 hora e defendem sua reputação (SAB anula).' },
        { nivel: 6, nome: 'Manto de Majestade (Mantle of Majesty)', resumo: 'Ação bônus (1/descanso longo, 1 min): conjura Comando de graça a cada turno; encantados falham direto.' },
        { nivel: 14, nome: 'Majestade Inflexível (Unbreakable Majesty)', resumo: 'Presença régia (1 min): quem tentar atacá-lo faz salvaguarda de CAR ou mira outro alvo.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'espadas', nome: 'Colégio das Espadas', nomeOriginal: 'College of Swords', fonte: 'XGE',
      descricao: 'O lâmina-bailarino: floreios de espada que ferem, protegem e deslumbram.',
      tags: { papel: ['dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Estilo de Luta + Floreios (Blade Flourish)', resumo: 'Armadura média e cimitarra; ao atacar, gasta Inspiração num FLOREIO: defensivo (+dado na CA), ofensivo em área (dano no vizinho) ou móvel (empurra e desliza).' },
        { nivel: 6, nome: 'Ataque Extra (Extra Attack)', resumo: 'Ataca duas vezes com a ação de Ataque.' },
        { nivel: 14, nome: 'Floreio de Mestre (Master\'s Flourish)', resumo: 'Floreios de graça com um d6 (sem gastar Inspiração).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'sussurros', nome: 'Colégio dos Sussurros', nomeOriginal: 'College of Whispers', fonte: 'XGE',
      descricao: 'O bardo sinistro: palavras que apavoram, segredos que destroem e rostos roubados.',
      tags: { papel: ['dano', 'furtividade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Lâminas Psíquicas (Psychic Blades)', resumo: 'Gasta Inspiração ao acertar com arma: +2d6 de dano PSÍQUICO (escala até 8d6).' },
        { nivel: 3, nome: 'Palavras de Terror (Words of Terror)', resumo: '1 min de conversa: o alvo fica amedrontado de você ou de alguém à sua escolha por 1 hora (SAB anula).' },
        { nivel: 6, nome: 'Manto de Sussurros (Mantle of Whispers)', resumo: 'Captura a SOMBRA de um humanoide que morre perto: assume a persona dele (memórias superficiais inclusas) por 1 hora.' },
        { nivel: 14, nome: 'Alma Sombria (Shadow Lore)', resumo: 'Sussurra o segredo que o alvo TEME: encantado e obediente por 8 horas (SAB anula).' }
      ]
    },
    {
      nivelEscolha: 3, id: 'criacao', nome: 'Colégio da Criação', nomeOriginal: 'College of Creation', fonte: 'TCE',
      descricao: 'A Canção da Criação: dança as notas primordiais e materializa objetos e animação.',
      tags: { papel: ['suporte', 'utilidade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Nota de Potencial (Mote of Potential)', resumo: 'Sua Inspiração vira uma nota flutuante com bônus: teste (vantagem sonora), ataque (dano de trovão em área) ou salvaguarda (PV temporários).' },
        { nivel: 3, nome: 'Performance de Criação (Performance of Creation)', resumo: 'Cria um objeto não-mágico (até 20×nível po) por prof. horas — de uma corda a uma banheira.' },
        { nivel: 6, nome: 'Animar Performance (Animating Performance)', resumo: 'Anima um objeto Grande- que luta por você (dançando) por 1 hora.' },
        { nivel: 14, nome: 'Criação Suprema (Creative Crescendo)', resumo: 'Cria VÁRIOS objetos na performance (sem limite de valor prático); a nota beneficia mais aliados.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'eloquencia', nome: 'Colégio da Eloquência', nomeOriginal: 'College of Eloquence', fonte: 'TCE',
      descricao: 'O orador perfeito: retórica infalível que nunca desperdiça uma palavra — nem uma Inspiração.',
      tags: { papel: ['suporte', 'controle'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Língua de Prata (Silver Tongue)', resumo: 'Persuasão e Enganação: d20 ≤9 vira 10 — você nunca falha feio no papo.' },
        { nivel: 3, nome: 'Palavras Inquietantes (Unsettling Words)', resumo: 'Ação bônus + Inspiração: SUBTRAI o dado da próxima salvaguarda de uma criatura.' },
        { nivel: 6, nome: 'Inspiração Infalível (Unfailing Inspiration)', resumo: 'Se o aliado gastar sua Inspiração e ainda falhar, o dado NÃO é perdido.' },
        { nivel: 6, nome: 'Voz Universal (Universal Speech)', resumo: 'Até CAR criaturas o entendem magicamente por 1 hora, em qualquer idioma.' },
        { nivel: 14, nome: 'Retórica Infinita (Infectious Inspiration)', resumo: 'Quando um aliado usa sua Inspiração com sucesso, você distribui outra de graça (reação).' }
      ]
    }
  ]);

  // ============ DRUIDA (+6) ============
  add('druida', [
    {
      nivelEscolha: 2, id: 'lua', nome: 'Círculo da Lua', nomeOriginal: 'Circle of the Moon', fonte: 'PHB',
      descricao: 'O metamorfo de combate: vira feras poderosas e luta na forma selvagem.',
      tags: { papel: ['tanque', 'dano'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Forma Selvagem de Combate (Combat Wild Shape)', resumo: 'Forma Selvagem como AÇÃO BÔNUS; na forma, gasta espaços de magia para curar 1d8 por círculo.' },
        { nivel: 2, nome: 'Formas do Círculo (Circle Forms)', resumo: 'Transforma-se em bestas de ND 1 já no nível 2 (depois ND = nível÷3) — ursos, tigres e piores.' },
        { nivel: 6, nome: 'Golpes Primais (Primal Strike)', resumo: 'Ataques na forma de besta contam como mágicos.' },
        { nivel: 10, nome: 'Forma Elemental (Elemental Wild Shape)', resumo: 'Gasta 2 usos para virar elemental de ar, terra, fogo ou água.' },
        { nivel: 14, nome: 'Mil Formas (Thousand Forms)', resumo: 'Conjura Alterar-se à vontade.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'sonhos', nome: 'Círculo dos Sonhos', nomeOriginal: 'Circle of Dreams', fonte: 'XGE',
      descricao: 'Ligado ao reino feérico dos sonhos: cura radiante e refúgios noturnos seguros.',
      tags: { papel: ['suporte'], complexidade: 1 },
      features: [
        { nivel: 2, nome: 'Bálsamo da Corte do Verão (Balm of the Summer Court)', resumo: 'Reserva de d6 = nível: ação bônus cura criatura a 36 m e dá 1 PV temporário por dado.' },
        { nivel: 6, nome: 'Lar Crepuscular (Hearth of Moonlight and Shadow)', resumo: 'No descanso: esfera invisível de 9 m — +5 em Furtividade/Percepção dentro, luz não vaza.' },
        { nivel: 10, nome: 'Caminhos Ocultos (Hidden Paths)', resumo: 'Ação bônus: teletransporta-se 18 m, ou teletransporta um aliado voluntário.' },
        { nivel: 14, nome: 'Andarilho dos Sonhos (Walker in Dreams)', resumo: 'Após descanso curto: Sonho, Passo Enevoado ou Teletransporte via árvores/sonhos — viagem onírica.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'pastor', nome: 'Círculo do Pastor', nomeOriginal: 'Circle of the Shepherd', fonte: 'XGE',
      descricao: 'O guardião dos espíritos animais: totens que curam, protegem e fortalecem o bando.',
      tags: { papel: ['suporte'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Elo Selvagem (Speech of the Woods)', resumo: 'Fala Silvestre e conversa com bestas (elas entendem e respondem à sua maneira).' },
        { nivel: 2, nome: 'Totem Espiritual (Spirit Totem)', resumo: 'Ação bônus: espírito numa aura de 9 m — Urso (PV temporários + vantagem em FOR), Falcão (reação: vantagem num ataque; +Percepção) ou Unicórnio (curas suas também curam a área).' },
        { nivel: 6, nome: 'Guardião Poderoso (Mighty Summoner)', resumo: 'Bestas e fadas conjuradas: +2 PV por dado e ataques mágicos.' },
        { nivel: 10, nome: 'Baluarte Protetor (Guardian Spirit)', resumo: 'Invocações que terminam o turno na aura do totem curam metade do seu nível.' },
        { nivel: 14, nome: 'Convocação Fiel (Faithful Summons)', resumo: 'Ao cair a 0 PV, 4 bestas ND 2 surgem para defendê-lo por 1 hora.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'esporos', nome: 'Círculo dos Esporos', nomeOriginal: 'Circle of Spores', fonte: 'TCE',
      descricao: 'A beleza da decomposição: nuvens de esporos letais e zumbis fúngicos temporários.',
      tags: { papel: ['dano'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Esporos Simbióticos (Halo of Spores)', resumo: 'Reação: criatura a 3 m sofre 1d4 necrótico (CON anula; escala até 1d12).' },
        { nivel: 2, nome: 'Corpo Simbiótico (Symbiotic Entity)', resumo: 'Gasta Forma Selvagem: 4×nível PV temporários, Halo dobrado e +1d6 necrótico nos golpes.' },
        { nivel: 6, nome: 'Renascer Fúngico (Fungal Infestation)', resumo: 'Reação: besta/humanoide que morre a 3 m levanta como ZUMBI de 1 PV sob suas ordens.' },
        { nivel: 10, nome: 'Esporos Difundidos (Spreading Spores)', resumo: 'Lança o Halo num cubo a 9 m que persiste ferindo quem entra.' },
        { nivel: 14, nome: 'Corpo Fúngico (Fungal Body)', resumo: 'Imune a cegueira/surdez/medo/veneno; críticos contra você viram acertos normais.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'estrelas', nome: 'Círculo das Estrelas', nomeOriginal: 'Circle of Stars', fonte: 'TCE',
      descricao: 'Lê as constelações e veste uma forma estelar: arqueiro cósmico, cálice curador ou dragão vidente.',
      tags: { papel: ['suporte', 'dano'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Mapa Estelar (Star Map)', resumo: 'Aprende Fogo das Fadas e Orientação Divina; conjura Orientação como ação bônus prof./dia.' },
        { nivel: 2, nome: 'Forma Estelar (Starry Form)', resumo: 'Gasta Forma Selvagem: constelação luminosa — Arqueiro (ataque 1d8+SAB radiante bônus), Cálice (curas suas curam +1d8 a outro) ou Dragão (concentração: d20 ≤9 vira 10).' },
        { nivel: 6, nome: 'Presságio Cósmico (Cosmic Omen)', resumo: 'Após descanso longo, o mapa dita: reação soma ou subtrai 1d6 em rolagens de criaturas próximas (prof./dia).' },
        { nivel: 10, nome: 'Constelações Cintilantes (Twinkling Constellations)', resumo: 'A Forma melhora (2d8) e você pode TROCAR de constelação a cada turno; voo 6 m no Dragão.' },
        { nivel: 14, nome: 'Corpo Estelar (Full of Stars)', resumo: 'Na Forma Estelar: resistência a dano contundente, perfurante e cortante.' }
      ]
    },
    {
      nivelEscolha: 2, id: 'fogo-selvagem', nome: 'Círculo do Fogo Selvagem', nomeOriginal: 'Circle of Wildfire', fonte: 'TCE',
      descricao: 'Destruição que renova: um espírito de fogo selvagem companheiro e chamas que curam.',
      tags: { papel: ['dano', 'suporte'], complexidade: 2 },
      features: [
        { nivel: 2, nome: 'Espírito do Fogo Selvagem (Summon Wildfire Spirit)', resumo: 'Gasta Forma Selvagem: invoca o espírito flamejante (voa, teletransporta aliados, sopra fogo) que age sob seu comando.' },
        { nivel: 2, nome: 'Magias de Fogo (Circle Spells)', resumo: 'Mãos Flamejantes, Esfera Flamejante, Curar Ferimentos e mais — sempre preparadas.' },
        { nivel: 6, nome: 'Vínculo Aprimorado (Enhanced Bond)', resumo: 'Magias de fogo +1d8 de dano; magias de cura +1d8; conjura ATRAVÉS do espírito.' },
        { nivel: 10, nome: 'Chamas Purificadoras (Cauterizing Flames)', resumo: 'Quando criatura morre perto, um fantasma de fogo pode CURAR ou FERIR outra no mesmo lugar (2d10+SAB).' },
        { nivel: 14, nome: 'Chamas Abrasadoras (Blazing Revival)', resumo: 'Ao cair a 0 PV com o espírito ativo: ele se sacrifica e você levanta com METADE dos PV (1/descanso longo).' }
      ]
    }
  ]);

  // ============ FEITICEIRO (+6) ============
  add('feiticeiro', [
    {
      nivelEscolha: 1, id: 'magia-selvagem-feiticeiro', nome: 'Magia Selvagem', nomeOriginal: 'Wild Magic', fonte: 'PHB',
      descricao: 'O caos encarnado: cada magia pode disparar um surto imprevisível — glorioso ou desastroso.',
      tags: { papel: ['dano'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Surto de Magia Selvagem (Wild Magic Surge)', resumo: 'Ao conjurar magia de 1º+, o mestre pode pedir 1d20: com 1, role na tabela de surtos — bola de fogo centrada em você, virar planta, teletransporte, unicórnio...' },
        { nivel: 1, nome: 'Marés do Caos (Tides of Chaos)', resumo: 'Vantagem em UM ataque, teste ou salvaguarda (1/descanso longo); recarrega quando um surto acontece.' },
        { nivel: 6, nome: 'Dobrar a Sorte (Bend Luck)', resumo: 'Reação + 2 pontos de feitiçaria: soma ou subtrai 1d4 da rolagem de outra criatura.' },
        { nivel: 14, nome: 'Caos Controlado (Controlled Chaos)', resumo: 'Nos surtos, role DUAS vezes e escolha o resultado.' },
        { nivel: 18, nome: 'Bombardeio de Magia (Spell Bombardment)', resumo: 'Dado máximo numa rolagem de dano → role um dado extra do mesmo tipo.' }
      ]
    },
    {
      nivelEscolha: 1, id: 'tempestade-feiticeiro', nome: 'Feitiçaria da Tempestade', nomeOriginal: 'Storm Sorcery', fonte: 'XGE',
      descricao: 'Sangue de tempestade: ventos que carregam, trovões que punem quem chega perto.',
      tags: { papel: ['dano'], complexidade: 1 },
      features: [
        { nivel: 1, nome: 'Alma da Tempestade (Wind Speaker/Tempestuous Magic)', resumo: 'Fala Primordial; ao conjurar magia de 1º+, voa 3 m sem provocar ataques (ação bônus).' },
        { nivel: 6, nome: 'Coração da Tormenta (Heart of the Storm)', resumo: 'Resistência a elétrico/trovão; magias desses tipos explodem: metade do nível de dano em inimigos a 3 m.' },
        { nivel: 6, nome: 'Guia da Tempestade (Storm Guide)', resumo: 'Controla chuva e vento leves ao seu redor.' },
        { nivel: 14, nome: 'Fúria da Tempestade (Storm\'s Fury)', resumo: 'Reação ao ser atingido corpo a corpo: o atacante sofre elétrico = seu nível e é empurrado 6 m (FOR resiste).' },
        { nivel: 18, nome: 'Alma dos Ventos (Wind Soul)', resumo: 'Imune a elétrico/trovão; voo 18 m — e pode compartilhar voo reduzido com aliados.' }
      ]
    },
    {
      nivelEscolha: 1, id: 'sombra-feiticeiro', nome: 'Magia das Sombras', nomeOriginal: 'Shadow Magic', fonte: 'XGE',
      descricao: 'Nascido do Reino das Sombras: escuridão que só você enxerga e um cão sombrio de caça.',
      tags: { papel: ['controle', 'dano'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Olhos da Escuridão (Eyes of the Dark)', resumo: 'Visão no escuro 36 m; conjura Escuridão com pontos de feitiçaria E enxerga através dela.' },
        { nivel: 1, nome: 'Força do Túmulo (Strength of the Grave)', resumo: 'Ao cair a 0 PV, salvaguarda de CAR (CD 5+dano) para ficar com 1 PV.' },
        { nivel: 6, nome: 'Cão da Perdição (Hound of Ill Omen)', resumo: '3 pontos: invoca um cão sombrio que caça UM alvo através de paredes; perto dele, o alvo tem desvantagem em salvaguardas contra suas magias.' },
        { nivel: 14, nome: 'Andarilho Sombrio (Shadow Walk)', resumo: 'Ação bônus na penumbra/escuridão: teletransporta-se 36 m para outra sombra.' },
        { nivel: 18, nome: 'Forma Umbral (Umbral Form)', resumo: '6 pontos: forma de sombra por 1 min — resistência a tudo exceto energia/radiante, atravessa paredes.' }
      ]
    },
    {
      nivelEscolha: 1, id: 'alma-divina', nome: 'Alma Divina', nomeOriginal: 'Divine Soul', fonte: 'XGE',
      descricao: 'Tocado pelos deuses: o único feiticeiro com a lista de magias de CLÉRIGO inteira à disposição.',
      tags: { papel: ['suporte', 'dano'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Magia Divina (Divine Magic)', resumo: 'Sua lista inclui TODAS as magias de clérigo (além das de feiticeiro) + uma magia de afinidade grátis.' },
        { nivel: 1, nome: 'Favor dos Deuses (Favored by the Gods)', resumo: 'Falhou numa salvaguarda ou errou um ataque? Soma 2d4 (1/descanso).' },
        { nivel: 6, nome: 'Cura Fortalecida (Empowered Healing)', resumo: '1 ponto: rerrola dados de cura seus ou de aliado próximo.' },
        { nivel: 14, nome: 'Asas Angelicais (Otherworldly Wings)', resumo: 'Ação bônus: asas espectrais — voo 9 m.' },
        { nivel: 18, nome: 'Recuperação Sagrada (Unearthly Recovery)', resumo: 'Ação bônus abaixo de metade dos PV: recupera METADE do máximo (1/descanso longo).' }
      ]
    },
    {
      nivelEscolha: 1, id: 'mente-aberrante', nome: 'Mente Aberrante', nomeOriginal: 'Aberrant Mind', fonte: 'TCE',
      descricao: 'Um toque alienígena na mente: magias psiônicas silenciosas e tentáculos do além.',
      tags: { papel: ['controle'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Fala Telepática (Telepathic Speech)', resumo: 'Telepatia com uma criatura a 9 m (alcance vira km com o nível).' },
        { nivel: 1, nome: 'Magias Psiônicas (Psionic Spells)', resumo: 'Lista extra sempre conhecida (Braços de Hadar, Detectar Pensamentos, Enxame...) — trocável por adivinhação/encantamento.' },
        { nivel: 6, nome: 'Feitiçaria Psiônica (Psionic Sorcery)', resumo: 'Conjura as magias psiônicas com PONTOS em vez de espaços — sem componentes, silenciosas, indetectáveis.' },
        { nivel: 6, nome: 'Defesas Psíquicas (Psychic Defenses)', resumo: 'Resistência a dano psíquico; vantagem contra enfeitiçar/amedrontar.' },
        { nivel: 14, nome: 'Revelação em Carne (Revelation in Flesh)', resumo: '1+ pontos: corpo aberrante — voo, nado, atravessar frestas, ver o invisível.' },
        { nivel: 18, nome: 'Devorar Mente (Warping Implosion)', resumo: '5 pontos: teletransporta-se 36 m; quem estava perto sofre 3d10 e é puxado ao vácuo que você deixou.' }
      ]
    },
    {
      nivelEscolha: 1, id: 'alma-mecanica', nome: 'Alma Mecânica', nomeOriginal: 'Clockwork Soul', fonte: 'TCE',
      descricao: 'A ordem absoluta de Mechanus no sangue: cancela vantagens, restaura o equilíbrio.',
      tags: { papel: ['suporte', 'controle'], complexidade: 2 },
      features: [
        { nivel: 1, nome: 'Magias da Ordem (Clockwork Magic)', resumo: 'Lista extra sempre conhecida (Alarme, Ajuda, Proteção contra Energia, Muralha de Força...).' },
        { nivel: 1, nome: 'Restaurar Equilíbrio (Restore Balance)', resumo: 'Reação: CANCELA a vantagem ou desvantagem de uma rolagem a 18 m (prof./descanso longo).' },
        { nivel: 6, nome: 'Baluarte da Lei (Bastion of Law)', resumo: '1-5 pontos: ward de d8s em uma criatura — gasta dados para reduzir dano.' },
        { nivel: 14, nome: 'Truque da Ordem (Trance of Order)', resumo: 'Ação bônus (1 min): ataques contra você sem vantagem, e seus d20 ≤9 viram 10.' },
        { nivel: 18, nome: 'Cavalaria Mecânica (Clockwork Cavalcade)', resumo: '7 pontos: espíritos mecânicos num cubo de 9 m — curam 100 PV distribuídos, consertam objetos, dissipam magias de 6º-.' }
      ]
    }
  ]);

  // ============ PATRULHEIRO (+6) ============
  add('patrulheiro', [
    {
      nivelEscolha: 3, id: 'mestre-feras', nome: 'Mestre das Feras', nomeOriginal: 'Beast Master', fonte: 'PHB',
      descricao: 'Caça em dupla: um companheiro animal leal que luta ao seu lado.',
      tags: { papel: ['dano', 'utilidade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Companheiro do Patrulheiro (Ranger\'s Companion)', resumo: 'Uma besta Média- de ND 1/4 vira sua companheira: age sob seu comando (ação para atacar), soma sua proficiência à CA/perícias e sobe de PV com você.' },
        { nivel: 7, nome: 'Treinamento Excepcional (Exceptional Training)', resumo: 'Ação bônus comanda Disparada/Desengajar/Ajudar; os ataques da fera contam como mágicos.' },
        { nivel: 11, nome: 'Fúria da Fera (Bestial Fury)', resumo: 'A companheira ataca DUAS vezes quando comandada.' },
        { nivel: 15, nome: 'Compartilhar Magias (Share Spells)', resumo: 'Magias que você conjura em si também afetam a companheira a 9 m.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'perseguidor-sombrio', nome: 'Perseguidor Sombrio', nomeOriginal: 'Gloom Stalker', fonte: 'XGE',
      descricao: 'O caçador do escuro: invisível para a visão no escuro, letal na primeira rodada.',
      tags: { papel: ['dano', 'furtividade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Emboscador Terrível (Dread Ambusher)', resumo: '+SAB na iniciativa; no 1º turno: +3 m de deslocamento e um ataque EXTRA com +1d8 de dano.' },
        { nivel: 3, nome: 'Visão Umbral (Umbral Sight)', resumo: 'Visão no escuro 18 m — e você é INVISÍVEL para quem depende de visão no escuro.' },
        { nivel: 7, nome: 'Ferro na Mente (Iron Mind)', resumo: 'Proficiência em salvaguardas de SAB (depois INT/CAR).' },
        { nivel: 11, nome: 'Golpes do Perseguidor (Stalker\'s Flurry)', resumo: 'Errou um ataque? Ataca de novo (1×/turno).' },
        { nivel: 15, nome: 'Esquiva Sombria (Shadowy Dodge)', resumo: 'Reação: impõe desvantagem num ataque contra você.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'andarilho-horizonte', nome: 'Andarilho do Horizonte', nomeOriginal: 'Horizon Walker', fonte: 'XGE',
      descricao: 'Guardião das fronteiras planares: detecta portais e teleporta entre golpes.',
      tags: { papel: ['dano', 'utilidade'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Detectar Portal (Detect Portal)', resumo: 'Sente o portal planar mais próximo num raio de 1,6 km (1/descanso).' },
        { nivel: 3, nome: 'Guerreiro Planar (Planar Warrior)', resumo: 'Ação bônus: o próximo acerto vira dano de ENERGIA +1d8 (2d8 no nv11).' },
        { nivel: 7, nome: 'Passo Etéreo (Ethereal Step)', resumo: 'Ação bônus: etéreo até o fim do turno — atravessa paredes (1/descanso).' },
        { nivel: 11, nome: 'Ataque Distorcido (Distant Strike)', resumo: 'Ao atacar, teletransporta-se 3 m antes de cada golpe; 3 alvos diferentes = um QUARTO ataque.' },
        { nivel: 15, nome: 'Defesa Espectral (Spectral Defense)', resumo: 'Reação ao sofrer dano: resistência contra aquele ataque.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'matador-monstros', nome: 'Matador de Monstros', nomeOriginal: 'Monster Slayer', fonte: 'XGE',
      descricao: 'O caçador de aberrações e mortos-vivos: estuda a presa e desmonta suas defesas.',
      tags: { papel: ['dano'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Sentido do Caçador (Hunter\'s Sense)', resumo: 'SAB usos: descobre imunidades, resistências e vulnerabilidades do alvo.' },
        { nivel: 3, nome: 'Presa do Matador (Slayer\'s Prey)', resumo: 'Ação bônus: marca um alvo — +1d6 no primeiro acerto contra ele a cada turno.' },
        { nivel: 7, nome: 'Defesa Sobrenatural (Supernatural Defense)', resumo: '+1d6 nas salvaguardas contra a presa marcada (e para escapar de agarrões dela).' },
        { nivel: 11, nome: 'Quebra-Magias (Magic-User\'s Nemesis)', resumo: 'Reação: quando a presa conjura ou teleporta, salvaguarda de SAB ou o efeito FALHA.' },
        { nivel: 15, nome: 'Contra-Ataque do Matador (Slayer\'s Counter)', resumo: 'Reação: quando a presa força uma salvaguarda sua, você ataca ANTES — acertou, a salvaguarda passa automaticamente.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'andarilho-feerico', nome: 'Andarilho Feérico', nomeOriginal: 'Fey Wanderer', fonte: 'TCE',
      descricao: 'Tocado pelo reino das fadas: charme mortal, dano psíquico extra e presença encantadora.',
      tags: { papel: ['dano', 'suporte'], complexidade: 1 },
      features: [
        { nivel: 3, nome: 'Golpes Assombrosos (Dreadful Strikes)', resumo: '+1d4 de dano PSÍQUICO por criatura por turno (1d6 no nv11).' },
        { nivel: 3, nome: 'Dádiva Feérica (Otherworldly Glamour)', resumo: '+SAB em testes de Carisma; proficiência social extra.' },
        { nivel: 7, nome: 'Sorriso Enganador (Beguiling Twist)', resumo: 'Vantagem contra encantar/amedrontar; reação redireciona o efeito falho para OUTRA criatura.' },
        { nivel: 11, nome: 'Convocação Feérica (Fey Reinforcements)', resumo: 'Conjura Invocar Fada (1/dia sem espaço).' },
        { nivel: 15, nome: 'Névoa Enganadora (Misty Wanderer)', resumo: 'Passo Enevoado SAB×/dia sem espaço — e leva um aliado junto.' }
      ]
    },
    {
      nivelEscolha: 3, id: 'guardiao-enxame', nome: 'Guardião do Enxame', nomeOriginal: 'Swarmkeeper', fonte: 'TCE',
      descricao: 'Um enxame de espíritos da natureza o acompanha: empurra inimigos, move você e ferroa.',
      tags: { papel: ['controle', 'dano'], complexidade: 2 },
      features: [
        { nivel: 3, nome: 'Enxame Reunido (Gathered Swarm)', resumo: 'Após acertar: o enxame causa 1d6 perfurante extra, empurra o alvo 4,5 m OU move VOCÊ 1,5 m sem provocar.' },
        { nivel: 3, nome: 'Magias do Enxame (Swarmkeeper Magic)', resumo: 'Mage Hand (enxame) + magias extras (Fog Cloud, Web...).' },
        { nivel: 7, nome: 'Deslocamento Estranho (Writhing Tide)', resumo: 'Ação bônus: o enxame o carrega — voo 3 m por 1 min (prof./dia).' },
        { nivel: 11, nome: 'Enxame Poderoso (Mighty Swarm)', resumo: 'Dado do enxame vira d8; o empurrão pode DERRUBAR; a movimentação dá meia-cobertura.' },
        { nivel: 15, nome: 'Enxameação (Swarming Dispersal)', resumo: 'Reação ao sofrer dano: resistência + teletransporte de 7,5 m em forma de enxame (prof./dia).' }
      ]
    }
  ]);
})(typeof window !== 'undefined' ? window : globalThis);
