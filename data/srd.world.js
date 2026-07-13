/*
 * srd.world.js — Dados de referência de construção de mundo (§14, roadmap #1/#4).
 * Domínios divinos do SRD 5.1; demais tabelas (tipos de governo/facção/
 * assentamento, títulos e símbolos divinos) são conteúdo original PT-BR.
 * Reutilizado por: aba "Mundo" do compêndio, editores de campanha e gerador de
 * panteão (tools.js). Sem Math.random; sem dependências.
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};

  g.DND_DATA.mundo = {
    // Domínios divinos disponíveis a clérigos no SRD 5.1.
    dominios: [
      { id: 'vida', nome: 'Vida', descricao: 'Cura e preservação da vida.', concede: 'Cura aprimorada; proficiência em armaduras pesadas.' },
      { id: 'luz', nome: 'Luz', descricao: 'Fogo, luz e revelação da verdade.', concede: 'Truque de luz (luminescência) e Flâmula de Fogo Radiante.' },
      { id: 'guerra', nome: 'Guerra', descricao: 'Combate, conquista e coragem.', concede: 'Proficiência em armas marciais e armadura pesada; ataques divinos.' },
      { id: 'natureza', nome: 'Natureza', descricao: 'Animais, plantas e os elementos.', concede: 'Um truque de druida e proficiências adicionais.' },
      { id: 'tempestade', nome: 'Tempestade', descricao: 'Clima, trovão e relâmpago.', concede: 'Proficiência em armas marciais e represália elemental.' },
      { id: 'enganacao', nome: 'Enganação', descricao: 'Ilusão, trapaça e sombras.', concede: 'Bênção da Trapaça e sósia ilusório.' },
      { id: 'conhecimento', nome: 'Conhecimento', descricao: 'Sabedoria, memória e erudição.', concede: 'Duas proficiências (perícias ou idiomas) e visões do passado.' },
      { id: 'forja', nome: 'Forja', descricao: 'Artesanato, metalurgia e fogo criador.', concede: 'Bônus em armaduras/armas e criação de itens.' },
    ],
    tiposDeidade: [
      { id: 'deus maior', nome: 'Deus Maior', descricao: 'Poder amplo, adorado em muitas regiões, com clero, templos e dogmas estabelecidos.' },
      { id: 'deus menor', nome: 'Deus Menor', descricao: 'Poder limitado a um aspecto ou região; um deus local ou de um único domínio.' },
      { id: 'semideus', nome: 'Semideus', descricao: 'Poderes divinos limitados; em geral filho de um deus maior com um mortal.' },
      { id: 'heroi divino', nome: 'Herói Divino', descricao: 'Mortal elevado à divindade por feitos lendários; culto local, sem clero formal.' },
    ],
    tiposFaccao: [
      { id: 'guilda', nome: 'Guilda', descricao: 'Associação profissional que regula um ofício.', exemplo: 'Guilda de mercadores, ferreiros ou ladrões.' },
      { id: 'culto', nome: 'Culto', descricao: 'Grupo religioso secreto ou marginalizado.', exemplo: 'Seita de um deus proibido.' },
      { id: 'casa nobre', nome: 'Casa Nobre', descricao: 'Família aristocrática com poder político e econômico.', exemplo: 'Linhagem real ou ducal.' },
      { id: 'templo', nome: 'Templo', descricao: 'Organização religiosa estabelecida.', exemplo: 'Igreja da Luz.' },
      { id: 'ordem', nome: 'Ordem', descricao: 'Irmandade com propósito específico.', exemplo: 'Ordem de cavaleiros ou magos.' },
      { id: 'exercito', nome: 'Exército', descricao: 'Força militar organizada.', exemplo: 'Guarda da cidade, legião imperial.' },
      { id: 'governo', nome: 'Governo', descricao: 'Entidade política administradora.', exemplo: 'Senado, conselho dos anciões.' },
      { id: 'seita', nome: 'Seita', descricao: 'Facção dissidente dentro de outra maior.', exemplo: 'Ala herege de um templo.' },
    ],
    poder: {
      recursos: ['pobre', 'modesto', 'rico', 'imenso'],
      alcance: ['local', 'regional', 'continental', 'planetario'],
      alcanceRotulo: { local: 'Local', regional: 'Regional', continental: 'Continental', planetario: 'Planetário' },
    },
    tiposGoverno: [
      { id: 'monarquia', nome: 'Monarquia', descricao: 'Governo por um monarca hereditário.' },
      { id: 'oligarquia', nome: 'Oligarquia', descricao: 'Governo por um pequeno grupo de elite.' },
      { id: 'teocracia', nome: 'Teocracia', descricao: 'Governo religioso: o clero governa.' },
      { id: 'democracia', nome: 'Democracia', descricao: 'Governo pelo povo ou seus representantes eleitos.' },
      { id: 'ditadura', nome: 'Ditadura', descricao: 'Governo por um líder único, sem freios legais.' },
      { id: 'anarquia', nome: 'Anarquia', descricao: 'Ausência de governo organizado.' },
      { id: 'conselho', nome: 'Conselho', descricao: 'Governo por um grupo de representantes.' },
      { id: 'feudalismo', nome: 'Feudalismo', descricao: 'Hierarquia de suseranos e vassalos.' },
      { id: 'magocracia', nome: 'Magocracia', descricao: 'Governo por magos ou conjuradores.' },
      { id: 'tribal', nome: 'Tribal', descricao: 'Governo por chefe tribal ou conselho de clãs.' },
    ],
    tiposAssentamento: [
      { id: 'acampamento', nome: 'Acampamento', populacao: '10–100', descricao: 'Grupo nômade ou temporário.' },
      { id: 'aldeia', nome: 'Aldeia', populacao: '50–500', descricao: 'Pequena comunidade agrícola.' },
      { id: 'vila', nome: 'Vila', populacao: '200–2.000', descricao: 'Mercado local e alguns ofícios.' },
      { id: 'cidade', nome: 'Cidade', populacao: '2.000–20.000', descricao: 'Comércio, guildas e governo organizado.' },
      { id: 'metropole', nome: 'Metrópole', populacao: '20.000+', descricao: 'Grande centro populacional e político.' },
      { id: 'fortaleza', nome: 'Fortaleza', populacao: '200–2.000', descricao: 'Assentamento fortificado com guarnição.' },
      { id: 'templo-cidade', nome: 'Templo-Cidade', populacao: '500–5.000', descricao: 'Cidade governada por uma ordem religiosa.' },
    ],
    demografia: [
      { raca: 'Humanos', tipico: '50–80%', notas: 'Maioria na maioria dos assentamentos.' },
      { raca: 'Anões', tipico: '5–15%', notas: 'Comuns em cidades com mineração.' },
      { raca: 'Elfos', tipico: '5–15%', notas: 'Florestas e grandes cidades.' },
      { raca: 'Halflings', tipico: '5–10%', notas: 'Comunidades agrícolas.' },
      { raca: 'Gnomos', tipico: '2–8%', notas: 'Cidades de ofícios e engenhocas.' },
      { raca: 'Meio-Elfos', tipico: '1–5%', notas: 'Assentamentos cosmopolitas.' },
      { raca: 'Meio-Orcs', tipico: '1–5%', notas: 'Fronteiras e portos.' },
      { raca: 'Outros', tipico: '1–10%', notas: 'Draconatos, tieflings e mais.' },
    ],
    // Para o gerador de panteão (tools.js) — conteúdo original.
    titulosDivinos: [
      'o Guardião', 'a Mãe de Todos', 'o Punho de Ferro', 'a Voz Silenciosa', 'o Senhor das Chamas',
      'a Dama dos Mares', 'o Portador da Aurora', 'a Sombra Paciente', 'o Juiz Implacável',
      'a Tecelã do Destino', 'o Pai das Tormentas', 'a Guardiã dos Mortos', 'o Andarilho das Estrelas',
      'a Chama da Forja', 'o Rei do Inverno', 'a Semeadora', 'o Cavaleiro Sem Rosto', 'a Rainha das Feras',
    ],
    simbolosSagrados: [
      'um olho aberto dentro de um sol', 'uma espada quebrada envolta em louros', 'três chamas concêntricas',
      'uma balança de prata suspensa no vazio', 'um crânio de lobo coroado de espinhos', 'uma onda erguendo-se em espiral',
      'uma árvore com raízes de estrelas', 'um martelo cruzado sobre uma bigorna em brasa', 'uma lua partida ao meio',
      'uma mão aberta derramando grãos', 'uma serpente mordendo a própria cauda', 'um portão de pedra entreaberto',
      'uma pena de corvo sobre um pergaminho', 'uma chave dourada sem fechadura', 'uma coroa de gelo',
    ],
  };
})(typeof window !== 'undefined' ? window : globalThis);
