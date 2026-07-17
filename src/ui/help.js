/* Central de Ajuda (§19): Manual do Jogador, Manual do Mestre,
   glossário 5e com busca e lista de atalhos. Linguagem para quem nunca jogou.
   Manuais paginados em capítulos (Anterior/Próximo) com drop-cap de manuscrito (.lore). */
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  const GLOSSARIO = [
    ['CA (Classe de Armadura)', 'Armor Class', 'O número que um ataque precisa igualar ou superar para acertar você. Vem da armadura + agilidade. CA 15 é melhor que CA 12.'],
    ['CD (Classe de Dificuldade)', 'Difficulty Class', 'O número-alvo de um teste. O mestre diz "CD 15", você rola 1d20 + bônus; se der 15 ou mais, conseguiu.'],
    ['Vantagem', 'Advantage', 'Role DOIS d20 e use o MAIOR. Você ganha vantagem quando a situação te favorece (atacar alguém caído, por exemplo).'],
    ['Desvantagem', 'Disadvantage', 'Role DOIS d20 e use o MENOR. Acontece quando algo atrapalha (atacar no escuro, atirar longe demais).'],
    ['Proficiência', 'Proficiency', 'Seu "treinamento". Um bônus fixo (+2 a +6, cresce com o nível) somado ao que você é treinado: certas perícias, armas e salvaguardas.'],
    ['Modificador', 'Modifier', 'O bônus (ou pênalti) derivado de um atributo: (valor − 10) ÷ 2, arredondado para baixo. Força 16 dá +3.'],
    ['Teste de Atributo', 'Ability Check', '1d20 + modificador (+ proficiência, se treinado). Usado para escalar, persuadir, notar coisas...'],
    ['Salvaguarda', 'Saving Throw', 'Um teste de reação para resistir a algo ruim: veneno, magia, armadilha. 1d20 + modificador do atributo pedido.'],
    ['Iniciativa', 'Initiative', 'Rolagem de 1d20 + Destreza no início do combate que define a ordem dos turnos.'],
    ['Turno e Rodada', 'Turn / Round', 'Na sua vez (turno) você tem 1 ação, 1 movimento e talvez uma ação bônus. Quando todos agiram, fecha-se uma rodada (~6 segundos no jogo).'],
    ['Ação Bônus', 'Bonus Action', 'Uma ação rápida extra que só algumas habilidades e magias usam. Você só tem 1 por turno, e só se algo permitir.'],
    ['Reação', 'Reaction', 'Uma resposta fora do seu turno — como o ataque de oportunidade quando um inimigo foge de você. 1 por rodada.'],
    ['Pontos de Vida (PV)', 'Hit Points', 'Quanto dano você aguenta. A 0 PV você cai inconsciente e começa a fazer salvaguardas contra a morte.'],
    ['Dado de Vida', 'Hit Die', 'O dado da sua classe usado para PV e para se curar em descansos curtos (guerreiro d10, mago d6...).'],
    ['Descanso Curto', 'Short Rest', '1 hora de pausa. Gaste Dados de Vida para recuperar PV; algumas habilidades recarregam.'],
    ['Descanso Longo', 'Long Rest', '8 horas de sono. Recupera todos os PV, metade dos Dados de Vida e os espaços de magia.'],
    ['Espaço de Magia', 'Spell Slot', 'A "munição" do conjurador. Cada magia de círculo 1+ gasta um espaço do círculo dela (ou maior). Volta no descanso longo.'],
    ['Truque', 'Cantrip', 'Magia de círculo 0: pode ser lançada à vontade, sem gastar espaços.'],
    ['Concentração', 'Concentration', 'Algumas magias exigem foco contínuo. Você só concentra em UMA por vez, e pode perdê-la se tomar dano (salvaguarda de CON).'],
    ['Ritual', 'Ritual', 'Magias com a tag "ritual" podem ser lançadas gastando 10 minutos a mais em vez de um espaço de magia.'],
    ['Resistência', 'Resistance', 'Metade do dano daquele tipo. Imunidade = dano nenhum. Vulnerabilidade = dano em dobro.'],
    ['Percepção Passiva', 'Passive Perception', '10 + bônus de Percepção. O mestre compara com a furtividade dos inimigos sem você rolar nada.'],
    ['ND / CR (Nível de Desafio)', 'Challenge Rating', 'O "peso" de um monstro. Um grupo de 4 aventureiros de nível X enfrenta bem um monstro de ND X.'],
    ['ASI (Melhoria de Atributo)', 'Ability Score Improvement', 'Em certos níveis (4º, 8º...) você aumenta atributos em +2 (ou +1/+1) — ou troca por um talento.'],
    ['Talento', 'Feat', 'Uma habilidade especial opcional escolhida no lugar de uma Melhoria de Atributo.'],
    ['Acerto Crítico', 'Critical Hit', '20 natural no d20 de ataque: acerta sempre e dobra os dados de dano.'],
    ['Teste Oposto', 'Contest', 'Dois lados rolam e compara-se o total — ex.: seu Atletismo contra a Acrobacia do inimigo ao agarrar.'],
    ['Ataque de Oportunidade', 'Opportunity Attack', 'Reação: golpeie um inimigo que sai do seu alcance corpo a corpo sem se desengajar.'],
    ['Condição', 'Condition', 'Estados que mudam o que você pode fazer: caído, agarrado, atordoado, envenenado, cego...'],
    ['Inspiração', 'Inspiration', 'Recompensa do mestre por bom roleplay: gaste para ganhar vantagem em uma rolagem.'],
    ['PdM / NPC', 'Non-Player Character', 'Personagem do Mestre: aliados, vilões, taverneiros — todo mundo que não é jogador.'],
  ];

  const ATALHOS = [
    ['Ctrl+K', 'Busca global / command palette (telas, monstros, magias, /r 2d6+3)'],
    ['R', 'Rolar dados'],
    ['I', 'Ir para a iniciativa (Modo Sessão)'],
    ['Espaço', 'Próximo turno (durante um encontro)'],
    ['F', 'Alternar pincel de fog of war (no editor de mapa)'],
    ['Ctrl+Z / Ctrl+Y', 'Desfazer / refazer'],
    ['Esc', 'Fechar janela, gaveta ou busca'],
    ['?', 'Abrir esta ajuda'],
  ];

  // Manuais em capítulos (título + corpo). O 1º parágrafo de cada capítulo ganha o drop-cap (.lore).
  const MANUAL_JOGADOR = [
    ['O que é uma ficha', '<p class="lore">A ficha é o "cartão de identidade" do seu herói: quem ele é, o que sabe fazer e quanto aguenta. Tudo nela deriva de 6 atributos — <b>Força, Destreza, Constituição, Inteligência, Sabedoria e Carisma</b> — que vão de 8 a 20 para aventureiros.</p>'],
    ['Atributos e modificadores', '<p class="lore">O que importa no dia a dia é o <b>modificador</b>: (valor − 10) ÷ 2, arredondado para baixo. Força 16 → +3; Destreza 8 → −1. Esse número entra em quase toda rolagem. A ferramenta calcula tudo sozinha.</p>'],
    ['Como rolar testes e ataques', '<p class="lore">Quase tudo em D&D é: <b>1d20 + modificador + proficiência (se treinado) contra um número-alvo</b>. Para testes, o alvo é a CD que o mestre define; para ataques, é a CA do inimigo. Acertou o ataque? Role o dano da arma e some o modificador. Na aba <b>Combate</b>, clique em qualquer perícia, salvaguarda ou ataque para rolar — o resultado aparece no log com todos os detalhes.</p>'],
    ['Vantagem e desvantagem', '<p class="lore">Situação a seu favor: role 2d20 e use o maior (vantagem). Contra você: use o menor (desvantagem). Os botões de rolagem oferecem as três opções — clique normal, Shift para vantagem, Alt para desvantagem.</p>'],
    ['Magias: preparar e lançar', '<p class="lore">Conjuradores têm <b>truques</b> (à vontade) e magias de círculos 1–9 que gastam <b>espaços de magia</b>. Clérigos, druidas, magos e paladinos <b>preparam</b> a cada dia uma lista dentre as que têm acesso; bardos, feiticeiros e bruxos <b>conhecem</b> um repertório fixo.</p><p>As magias vivem na própria aba <b>Combate</b>: os cartões de Conjuração (CD e ataque mágico), Truques, Espaços de magia e a lista por círculo aparecem para quem conjura. Marque as preparadas, clique no nome para ver os detalhes e use os ± dos espaços ao lançar.</p>'],
    ['Como descansar', '<p class="lore"><b>Descanso curto</b> (1 h): gaste Dados de Vida para curar. <b>Descanso longo</b> (8 h): PV cheios, espaços de magia de volta. Os dois botões ficam em "Ações rápidas", na aba Combate — a ferramenta aplica as regras certas para a sua classe.</p>'],
    ['As abas da sua ficha', '<p class="lore"><b>Combate</b>: PV, CA, iniciativa, atributos, perícias, salvaguardas, condições, descanso e — para conjuradores — as magias. <b>Inventário</b>: equipamento, moedas e armadura equipada (muda sua CA!). <b>História</b>: antecedente, personalidade e anotações. O retrato de iniciais e o botão "Ficha em PDF" ficam no topo.</p>'],
    ['Dicas de mesa', '<p class="lore">Descreva o que seu personagem <i>tenta</i>, não a regra ("eu escalo pela sacada" em vez de "rolo Atletismo"). Deixe o mestre pedir o teste. E anote tudo de estranho — em D&D, detalhe esquecido vira plot.</p>'],
  ];

  const MANUAL_MESTRE = [
    ['Primeira vez mestrando?', '<p class="lore">Respire. Mestrar é só isto: descrever uma cena, perguntar <i>"o que vocês fazem?"</i>, decidir se o que tentaram precisa de rolagem e narrar o resultado. Você não é adversário dos jogadores — é o narrador e o árbitro. Errou uma regra? Siga o jogo e confira depois. Diversão > precisão.</p>'],
    ['Preparando uma sessão (o checklist)', '<p class="lore">Na <b>Visão Geral</b> há um checklist de preparação: ① cadastre os personagens do grupo; ② crie 2–3 NPCs com quem interagir; ③ um local com mapa; ④ uma missão com objetivo claro; ⑤ um encontro de combate equilibrado. Com esses cinco itens, você tem UMA sessão inteira. Não prepare mais do que isso no começo.</p>'],
    ['Rodando combate e iniciativa', '<p class="lore">No <b>Modo Sessão</b>: adicione PCs e monstros ao encontro, clique em "Rolar iniciativa" e siga a ordem. No turno de cada monstro, os ataques dele são roláveis com um clique (a ferramenta soma acerto e dano). Aplique dano e condições direto nos cartões — barra de PV ao vivo. Espaço avança o turno.</p>'],
    ['Equilibrando encontros por XP', '<p class="lore">Cada monstro vale XP pelo seu ND. A <b>calculadora de XP</b> soma o XP do grupo de monstros, aplica o multiplicador por quantidade e compara com os limiares do seu grupo (fácil/médio/difícil/mortal). Comece com encontros "médios"; "mortal" é para clímax — e ainda assim raramente mata se o grupo jogar bem.</p>'],
    ['Mapas e fog of war', '<p class="lore">Em <b>Mundo → Mapas</b>, gere um mapa por bioma com uma seed (o mesmo número recria o mesmo mapa) e edite por cima com a paleta de tiles. O <b>fog of war</b> esconde células dos jogadores: revele conforme exploram (tecla F alterna o pincel). Tokens de PCs e monstros entram no mapa e na iniciativa juntos.</p>'],
    ['Anotações que valem ouro', '<p class="lore">Use o <b>Diário</b> (Crônica) durante a sessão — o que os jogadores fizeram, nomes que você inventou na hora — e escreva o <b>recap</b> logo depois, enquanto lembra. Notas marcadas "somente mestre" nunca aparecem para os jogadores nem saem em handouts.</p>'],
    ['A regra de ouro', '<p class="lore">Quando não souber a regra: decida rápido em favor da história, anote e siga. A mesa lembra da cena épica, não da consulta ao manual.</p>'],
  ];

  function renderManual(corpo, App, capitulos, sub, rotuloManual) {
    const { esc } = g.DND.ui;
    const idx = Math.max(0, Math.min(capitulos.length - 1, parseInt(App.state.params.cap, 10) || 0));
    const [titulo, html] = capitulos[idx];
    const prox = capitulos[idx + 1];
    const ant = capitulos[idx - 1];
    corpo.innerHTML = `
      <div class="card-titulo"><h3>Capítulo ${idx + 1} — ${esc(titulo)}</h3><span class="conta">${esc(rotuloManual)}</span></div>
      ${html}
      <div class="linha" style="gap:var(--sp-2);margin-top:var(--sp-3)">
        <button class="btn btn-sm btn-ghost" ${ant ? '' : 'disabled'} ${ant ? `onclick="App.navegar('ajuda',{sub:'${sub}',cap:${idx - 1}})"` : ''}>← Anterior</button>
        <span class="espaco" style="flex:1"></span>
        ${prox ? `<button class="btn btn-sm" onclick="App.navegar('ajuda',{sub:'${sub}',cap:${idx + 1}})">Próximo: ${esc(prox[0])} →</button>` : '<span class="ajuda-inline">Fim do manual.</span>'}
      </div>`;
  }

  g.DND.telas = g.DND.telas || {};
  g.DND.telas.ajuda = {
    titulo: 'Ajuda',
    render(el, App) {
      const { esc } = g.DND.ui;
      const sub = App.state.params.sub || 'jogador';
      const abas = [
        ['jogador', `${icon('manualJog')} Manual do Jogador`],
        ['mestre', `${icon('manualMest')} Manual do Mestre`],
        ['glossario', `${icon('scholar')} Glossário`],
        ['atalhos', `${icon('keyboard')} Atalhos`],
      ];
      el.innerHTML = `
        <div class="tela-hero"><h1>${icon('help')} Central de Ajuda</h1></div>
        <div class="sub-abas">
          ${abas.map(([id, r]) => `<button class="btn btn-sm ${sub === id ? 'btn-primary' : ''}" onclick="App.navegar('ajuda',{sub:'${id}'})">${r}</button>`).join('')}
        </div>
        <div class="card" id="ajuda-corpo" style="max-width:820px"></div>`;
      const corpo = el.querySelector('#ajuda-corpo');
      if (sub === 'jogador') renderManual(corpo, App, MANUAL_JOGADOR, 'jogador', 'manual do jogador');
      else if (sub === 'mestre') renderManual(corpo, App, MANUAL_MESTRE, 'mestre', 'manual do mestre');
      else if (sub === 'atalhos') {
        corpo.innerHTML = `<div class="card-titulo"><h3>${icon('keyboard')} Atalhos de teclado</h3></div><table class="tabela"><thead><tr><th>Tecla</th><th>Ação</th></tr></thead><tbody>
          ${ATALHOS.map(([k, d]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>`;
      } else {
        corpo.innerHTML = `<div class="card-titulo"><h3>${icon('scholar')} Glossário 5e</h3></div>
          <label class="campo"><span class="rotulo">Buscar termo</span><input type="search" id="glos-busca" placeholder="vantagem, concentração, CD..."></label>
          <div id="glos-lista"></div>`;
        const lista = corpo.querySelector('#glos-lista');
        const renderGlos = (q) => {
          const ql = (q || '').toLowerCase();
          const itens = GLOSSARIO.filter(([t, o, d]) => !ql || (t + o + d).toLowerCase().includes(ql));
          lista.innerHTML = itens.length
            ? itens.map(([t, o, d]) => `<div style="padding:10px 0;border-bottom:1px solid var(--border)"><b>${esc(t)}</b> <em style="color:var(--ink-faint)">(${esc(o)})</em><br>${esc(d)}</div>`).join('')
            : g.DND.ui.estadoVazio('🔎', 'Nada encontrado', 'Tente outro termo.');
        };
        renderGlos('');
        corpo.querySelector('#glos-busca').addEventListener('input', g.DND.ui.debounce((e) => renderGlos(e.target.value), 150));
      }
    },
  };
  // (GLOSSARIO/ATALHOS/MANUAL_* são usados só aqui dentro — sem export público.)
})(typeof window !== 'undefined' ? window : globalThis);
