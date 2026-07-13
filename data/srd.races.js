/* ============================================================
 * srd.races.js — Dados das 9 raças do SRD 5.1 (CC-BY-4.0)
 * Ferramenta de D&D 5e em PT-BR. Script clássico (não módulo).
 * Distâncias em METROS (9 m = 30 pés; 7,5 m = 25 pés; 18 m = 60 pés).
 * ============================================================ */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};

  g.DND_DATA.racas = {

    /* ============ ANÃO DA COLINA ============ */
    anao: {
      id: 'anao', nome: 'Anão da Colina', nomeOriginal: 'Hill Dwarf',
      descricaoCurta: 'Um povo baixo e robusto das montanhas, resistente a venenos e conhecido pela teimosia e pelo bom senso.',
      asi: { con: 2, sab: 1 },
      asiEscolha: null,
      deslocamento: 7.5,
      tamanho: 'Médio',
      visaoEscuro: 18,
      idiomas: ['Comum', 'Anão'],
      idiomasEscolha: 0,
      tracos: [
        { nome: 'Deslocamento Anão (Dwarven Speed)', resumo: 'Seu deslocamento é 7,5 m, mas ele NÃO é reduzido por usar armadura pesada.' },
        { nome: 'Visão no Escuro (Darkvision)', resumo: 'Você enxerga na penumbra a até 18 m como se fosse luz plena, e no escuro como se fosse penumbra (em tons de cinza).' },
        { nome: 'Resiliência Anã (Dwarven Resilience)', resumo: 'Vantagem em salvaguardas contra veneno e resistência a dano de veneno.' },
        { nome: 'Treinamento Anão em Combate (Dwarven Combat Training)', resumo: 'Proficiência com machado de batalha, machadinha, martelo leve e martelo de guerra.' },
        { nome: 'Proficiência com Ferramentas (Tool Proficiency)', resumo: 'Proficiência com uma destas ferramentas de artesão: ferramentas de ferreiro, utensílios de cervejeiro ou ferramentas de pedreiro.' },
        { nome: 'Especialização em Rochas (Stonecunning)', resumo: 'Em testes de História sobre construções de pedra, você é considerado proficiente e soma o dobro do bônus de proficiência.' },
        { nome: 'Robustez Anã (Dwarven Toughness)', resumo: 'Seus pontos de vida máximos aumentam em 1, e aumentam em 1 novamente a cada nível.' }
      ],
      pvBonusPorNivel: 1,
      proficiencias: ['machado de batalha', 'machadinha', 'martelo leve', 'martelo de guerra'],
      periciasBonus: [],
      info: {}
    },

    /* ============ ALTO ELFO ============ */
    elfo: {
      id: 'elfo', nome: 'Alto Elfo', nomeOriginal: 'High Elf',
      descricaoCurta: 'Um povo gracioso e de vida longa, com sentidos aguçados, afinidade natural com magia e amor pela arte.',
      asi: { des: 2, int: 1 },
      asiEscolha: null,
      deslocamento: 9,
      tamanho: 'Médio',
      visaoEscuro: 18,
      idiomas: ['Comum', 'Élfico'],
      idiomasEscolha: 1,
      tracos: [
        { nome: 'Visão no Escuro (Darkvision)', resumo: 'Você enxerga na penumbra a até 18 m como se fosse luz plena, e no escuro como se fosse penumbra (em tons de cinza).' },
        { nome: 'Sentidos Aguçados (Keen Senses)', resumo: 'Você tem proficiência na perícia Percepção.' },
        { nome: 'Ancestral Feérico (Fey Ancestry)', resumo: 'Vantagem em salvaguardas contra ser enfeitiçado, e magia não pode fazer você dormir.' },
        { nome: 'Transe (Trance)', resumo: 'Elfos não dormem: meditam semiconscientes por 4 horas e obtêm o mesmo benefício que um humano teria com 8 horas de sono.' },
        { nome: 'Treinamento Élfico com Armas (Elf Weapon Training)', resumo: 'Proficiência com espada longa, espada curta, arco curto e arco longo.' },
        { nome: 'Truque (Cantrip)', resumo: 'Você conhece um truque à sua escolha da lista de magias do mago. Inteligência é seu atributo de conjuração para ele.' },
        { nome: 'Idioma Extra (Extra Language)', resumo: 'Você fala, lê e escreve um idioma adicional à sua escolha.' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: ['espada longa', 'espada curta', 'arco curto', 'arco longo'],
      periciasBonus: ['percepcao'],
      info: {}
    },

    /* ============ HALFLING PÉS-LEVES ============ */
    halfling: {
      id: 'halfling', nome: 'Halfling Pés-Leves', nomeOriginal: 'Lightfoot Halfling',
      descricaoCurta: 'Um povo pequeno, alegre e sortudo, ótimo em passar despercebido e em escapar do perigo.',
      asi: { des: 2, car: 1 },
      asiEscolha: null,
      deslocamento: 7.5,
      tamanho: 'Pequeno',
      visaoEscuro: 0,
      idiomas: ['Comum', 'Halfling'],
      idiomasEscolha: 0,
      tracos: [
        { nome: 'Sortudo (Lucky)', resumo: 'Quando tirar 1 no d20 em um ataque, teste de atributo ou salvaguarda, você pode rolar de novo e deve usar o novo resultado.' },
        { nome: 'Bravura (Brave)', resumo: 'Vantagem em salvaguardas contra ser amedrontado.' },
        { nome: 'Agilidade Halfling (Halfling Nimbleness)', resumo: 'Você pode atravessar o espaço de qualquer criatura de tamanho maior que o seu.' },
        { nome: 'Furtividade Natural (Naturally Stealthy)', resumo: 'Você pode tentar se esconder mesmo quando está apenas atrás de uma criatura de tamanho maior que o seu.' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: [],
      periciasBonus: [],
      info: {}
    },

    /* ============ HUMANO ============ */
    humano: {
      id: 'humano', nome: 'Humano', nomeOriginal: 'Human',
      descricaoCurta: 'O povo mais adaptável e ambicioso: um pouco melhor em tudo, sem se destacar em nada específico.',
      asi: { for: 1, des: 1, con: 1, int: 1, sab: 1, car: 1 },
      asiEscolha: null,
      deslocamento: 9,
      tamanho: 'Médio',
      visaoEscuro: 0,
      idiomas: ['Comum'],
      idiomasEscolha: 1,
      tracos: [
        { nome: 'Versatilidade Humana (Ability Score Increase)', resumo: 'Todos os seus seis atributos aumentam em 1.' },
        { nome: 'Idioma Extra (Languages)', resumo: 'Você fala, lê e escreve o Comum e um idioma adicional à sua escolha.' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: [],
      periciasBonus: [],
      info: {}
    },

    /* ============ DRACONATO ============ */
    draconato: {
      id: 'draconato', nome: 'Draconato', nomeOriginal: 'Dragonborn',
      descricaoCurta: 'Um humanoide com sangue de dragão: tem escamas, um sopro elemental e orgulho de sua ancestralidade.',
      asi: { for: 2, car: 1 },
      asiEscolha: null,
      deslocamento: 9,
      tamanho: 'Médio',
      visaoEscuro: 0,
      idiomas: ['Comum', 'Dracônico'],
      idiomasEscolha: 0,
      tracos: [
        { nome: 'Ancestral Dracônico (Draconic Ancestry)', resumo: 'Você escolhe um tipo de dragão como ancestral (veja a tabela). Ele define o tipo de dano e o formato do seu sopro.' },
        { nome: 'Arma de Sopro (Breath Weapon)', resumo: 'Como ação, exala energia destrutiva: 2d6 de dano do tipo do seu ancestral (3d6 no nível 6, 4d6 no 11, 5d6 no 16). Quem estiver na área faz uma salvaguarda (CD 8 + mod. de Constituição + proficiência) para sofrer metade. 1 uso por descanso curto ou longo.' },
        { nome: 'Resistência a Dano (Damage Resistance)', resumo: 'Você tem resistência ao tipo de dano do seu ancestral dracônico.' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: [],
      periciasBonus: [],
      info: {
        sopro: {
          linha: 'Linha de 1,5 m de largura por 9 m de comprimento (5 × 30 pés)',
          cone: 'Cone de 4,5 m (15 pés)'
        },
        ancestrais: [
          { dragao: 'Preto', dragaoOriginal: 'Black', dano: 'ácido', sopro: 'linha', salvaguarda: 'des' },
          { dragao: 'Azul', dragaoOriginal: 'Blue', dano: 'elétrico', sopro: 'linha', salvaguarda: 'des' },
          { dragao: 'Latão', dragaoOriginal: 'Brass', dano: 'fogo', sopro: 'linha', salvaguarda: 'des' },
          { dragao: 'Bronze', dragaoOriginal: 'Bronze', dano: 'elétrico', sopro: 'linha', salvaguarda: 'des' },
          { dragao: 'Cobre', dragaoOriginal: 'Copper', dano: 'ácido', sopro: 'linha', salvaguarda: 'des' },
          { dragao: 'Ouro', dragaoOriginal: 'Gold', dano: 'fogo', sopro: 'cone', salvaguarda: 'des' },
          { dragao: 'Verde', dragaoOriginal: 'Green', dano: 'veneno', sopro: 'cone', salvaguarda: 'con' },
          { dragao: 'Vermelho', dragaoOriginal: 'Red', dano: 'fogo', sopro: 'cone', salvaguarda: 'des' },
          { dragao: 'Prata', dragaoOriginal: 'Silver', dano: 'frio', sopro: 'cone', salvaguarda: 'con' },
          { dragao: 'Branco', dragaoOriginal: 'White', dano: 'frio', sopro: 'cone', salvaguarda: 'con' }
        ]
      }
    },

    /* ============ GNOMO DAS ROCHAS ============ */
    gnomo: {
      id: 'gnomo', nome: 'Gnomo das Rochas', nomeOriginal: 'Rock Gnome',
      descricaoCurta: 'Um povo minúsculo, curioso e inventivo, apaixonado por engenhocas, ilusões e conhecimento.',
      asi: { int: 2, con: 1 },
      asiEscolha: null,
      deslocamento: 7.5,
      tamanho: 'Pequeno',
      visaoEscuro: 18,
      idiomas: ['Comum', 'Gnômico'],
      idiomasEscolha: 0,
      tracos: [
        { nome: 'Visão no Escuro (Darkvision)', resumo: 'Você enxerga na penumbra a até 18 m como se fosse luz plena, e no escuro como se fosse penumbra (em tons de cinza).' },
        { nome: 'Esperteza Gnômica (Gnome Cunning)', resumo: 'Vantagem em todas as salvaguardas de Inteligência, Sabedoria e Carisma contra magia.' },
        { nome: 'Conhecimento de Artífice (Artificer\'s Lore)', resumo: 'Em testes de História sobre itens mágicos, objetos alquímicos ou dispositivos tecnológicos, some o dobro do seu bônus de proficiência.' },
        { nome: 'Engenhoqueiro (Tinker)', resumo: 'Proficiência com ferramentas de engenhoqueiro. Com elas, gastando 1 hora e 10 po, você monta um dispositivo Miúdo mecânico (brinquedo de corda, acendedor de fogo ou caixa de música).' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: ['ferramentas de engenhoqueiro'],
      periciasBonus: [],
      info: {}
    },

    /* ============ MEIO-ELFO ============ */
    'meio-elfo': {
      id: 'meio-elfo', nome: 'Meio-Elfo', nomeOriginal: 'Half-Elf',
      descricaoCurta: 'Filho de dois mundos, combina o charme e a versatilidade humana com a graça e os sentidos élficos.',
      asi: { car: 2 },
      asiEscolha: { quantidade: 2, valor: 1, excluir: ['car'] },
      deslocamento: 9,
      tamanho: 'Médio',
      visaoEscuro: 18,
      idiomas: ['Comum', 'Élfico'],
      idiomasEscolha: 1,
      tracos: [
        { nome: 'Visão no Escuro (Darkvision)', resumo: 'Você enxerga na penumbra a até 18 m como se fosse luz plena, e no escuro como se fosse penumbra (em tons de cinza).' },
        { nome: 'Ancestral Feérico (Fey Ancestry)', resumo: 'Vantagem em salvaguardas contra ser enfeitiçado, e magia não pode fazer você dormir.' },
        { nome: 'Versatilidade em Perícias (Skill Versatility)', resumo: 'Você ganha proficiência em duas perícias à sua escolha.' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: [],
      periciasBonus: [],
      info: {
        periciasEscolha: 2
      }
    },

    /* ============ MEIO-ORC ============ */
    'meio-orc': {
      id: 'meio-orc', nome: 'Meio-Orc', nomeOriginal: 'Half-Orc',
      descricaoCurta: 'Forte e imponente, herda a ferocidade orc e a determinação humana — difícil de derrubar e assustador em combate.',
      asi: { for: 2, con: 1 },
      asiEscolha: null,
      deslocamento: 9,
      tamanho: 'Médio',
      visaoEscuro: 18,
      idiomas: ['Comum', 'Orc'],
      idiomasEscolha: 0,
      tracos: [
        { nome: 'Visão no Escuro (Darkvision)', resumo: 'Você enxerga na penumbra a até 18 m como se fosse luz plena, e no escuro como se fosse penumbra (em tons de cinza).' },
        { nome: 'Ameaçador (Menacing)', resumo: 'Você tem proficiência na perícia Intimidação.' },
        { nome: 'Resistência Implacável (Relentless Endurance)', resumo: 'Quando cair a 0 pontos de vida sem morrer na hora, você fica com 1 PV em vez disso. 1 uso por descanso longo.' },
        { nome: 'Ataques Selvagens (Savage Attacks)', resumo: 'Em um acerto crítico com arma corpo a corpo, role um dado de dano da arma a mais e some ao dano extra do crítico.' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: [],
      periciasBonus: ['intimidacao'],
      info: {}
    },

    /* ============ TIEFLING ============ */
    tiefling: {
      id: 'tiefling', nome: 'Tiefling', nomeOriginal: 'Tiefling',
      descricaoCurta: 'Um humanoide com herança infernal (chifres, cauda e olhos incomuns), resistente ao fogo e com magia inata.',
      asi: { car: 2, int: 1 },
      asiEscolha: null,
      deslocamento: 9,
      tamanho: 'Médio',
      visaoEscuro: 18,
      idiomas: ['Comum', 'Infernal'],
      idiomasEscolha: 0,
      tracos: [
        { nome: 'Visão no Escuro (Darkvision)', resumo: 'Você enxerga na penumbra a até 18 m como se fosse luz plena, e no escuro como se fosse penumbra (em tons de cinza).' },
        { nome: 'Resistência Infernal (Hellish Resistance)', resumo: 'Você tem resistência a dano de fogo.' },
        { nome: 'Legado Infernal (Infernal Legacy)', resumo: 'Você conhece o truque taumaturgia. No nível 3, pode conjurar repreensão infernal (como magia de 2º círculo) 1 vez por descanso longo; no nível 5, pode conjurar escuridão 1 vez por descanso longo. Carisma é o atributo de conjuração.' }
      ],
      pvBonusPorNivel: 0,
      proficiencias: [],
      periciasBonus: [],
      info: {
        legadoInfernal: [
          { nivel: 1, magia: 'Taumaturgia', magiaOriginal: 'Thaumaturgy', uso: 'truque, à vontade' },
          { nivel: 3, magia: 'Repreensão Infernal', magiaOriginal: 'Hellish Rebuke', uso: 'como magia de 2º círculo, 1 vez por descanso longo' },
          { nivel: 5, magia: 'Escuridão', magiaOriginal: 'Darkness', uso: '1 vez por descanso longo' }
        ]
      }
    }
  };

})(typeof window !== 'undefined' ? window : globalThis);
