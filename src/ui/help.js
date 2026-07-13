/* Central de Ajuda (§19): Manual do Jogador, Manual do Mestre,
   glossário 5e com busca e lista de atalhos. Linguagem para quem nunca jogou. */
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

  function manualJogador() {
    return `
<h2>${icon('manualJog')} Manual do Jogador</h2>
<h3>O que é uma ficha?</h3>
<p>A ficha é o "cartão de identidade" do seu herói: quem ele é, o que sabe fazer e quanto aguenta. Tudo nela deriva de 6 atributos — <b>Força, Destreza, Constituição, Inteligência, Sabedoria e Carisma</b> — que vão de 8 a 20 para aventureiros.</p>
<h3>Atributos e modificadores</h3>
<p>O que importa no dia a dia é o <b>modificador</b>: (valor − 10) ÷ 2, arredondado para baixo. Força 16 → +3; Destreza 8 → −1. Esse número entra em quase toda rolagem. A ferramenta calcula tudo sozinha.</p>
<h3>Como rolar testes e ataques</h3>
<p>Quase tudo em D&D é: <b>1d20 + modificador + proficiência (se treinado) contra um número-alvo</b>. Para testes, o alvo é a CD que o mestre define; para ataques, é a CA do inimigo. Acertou o ataque? Role o dano da arma e some o modificador. Na aba <b>Combate</b>, clique em qualquer perícia, salvaguarda ou ataque para rolar — o resultado aparece no canto com todos os detalhes.</p>
<h3>Vantagem e desvantagem</h3>
<p>Situação a seu favor: role 2d20 e use o maior (vantagem). Contra você: use o menor (desvantagem). Os botões de rolagem oferecem as três opções.</p>
<h3>Magias: preparar e lançar</h3>
<p>Conjuradores têm <b>truques</b> (à vontade) e magias de círculos 1–9 que gastam <b>espaços de magia</b>. Clérigos, druidas, magos e paladinos <b>preparam</b> a cada dia uma lista dentre as que têm acesso; bardos, feiticeiros e bruxos <b>conhecem</b> um repertório fixo. Na aba <b>Magias</b>: marque as preparadas, clique para ver detalhes e use os contadores de espaço ao lançar. A CD das suas magias e o bônus de ataque mágico aparecem no topo.</p>
<h3>Como descansar</h3>
<p><b>Descanso curto</b> (1 h): gaste Dados de Vida para curar. <b>Descanso longo</b> (8 h): PV cheios, espaços de magia de volta. Os dois botões ficam na aba Combate — a ferramenta aplica as regras certas para a sua classe.</p>
<h3>As abas da sua ficha</h3>
<p><b>Combate</b>: PV, CA, iniciativa, ataques, perícias, salvaguardas, condições e descanso. <b>Magias</b>: repertório, espaços e CD. <b>Inventário</b>: equipamento, moedas e armadura equipada (muda sua CA!). <b>História</b>: antecedente, traços de personalidade e diário. <b>Aparência</b>: monte o retrato do herói — ele sai no PDF.</p>
<h3>Dicas de mesa</h3>
<p>Descreva o que seu personagem <i>tenta</i>, não a regra ("eu escalo pela sacada" em vez de "rolo Atletismo"). Deixe o mestre pedir o teste. E anote tudo de estranho — em D&D, detalhe esquecido vira plot.</p>`;
  }

  function manualMestre() {
    return `
<h2>${icon('manualMest')} Manual do Mestre</h2>
<h3>Primeira vez mestrando?</h3>
<p>Respire. Mestrar é só isto: descrever uma cena, perguntar <i>"o que vocês fazem?"</i>, decidir se o que tentaram precisa de rolagem e narrar o resultado. Você não é adversário dos jogadores — é o narrador e o árbitro. Errou uma regra? Siga o jogo e confira depois. Diversão > precisão.</p>
<h3>Preparando uma sessão (o checklist)</h3>
<p>Na <b>Visão Geral</b> há um checklist de preparação: ① cadastre os personagens do grupo; ② crie 2–3 NPCs com quem interagir; ③ um local com mapa; ④ uma missão com objetivo claro; ⑤ um encontro de combate equilibrado. Com esses cinco itens, você tem UMA sessão inteira. Não prepare mais do que isso no começo.</p>
<h3>Rodando combate e iniciativa</h3>
<p>No <b>Modo Sessão</b>: adicione PCs e monstros ao encontro, clique em "Rolar iniciativa" e siga a ordem. No turno de cada monstro, os ataques dele são roláveis com um clique (a ferramenta soma acerto e dano). Aplique dano e condições direto nos cartões — barra de PV ao vivo. Espaço avança o turno.</p>
<h3>Equilibrando encontros por XP</h3>
<p>Cada monstro vale XP pelo seu ND. O <b>Encounter Builder</b> soma o XP do grupo de monstros, aplica o multiplicador por quantidade e compara com os limiares do seu grupo (fácil/médio/difícil/mortal). Comece com encontros "médios"; "mortal" é para clímax — e ainda assim raramente mata se o grupo jogar bem.</p>
<h3>Mapas e fog of war</h3>
<p>Em <b>Mapas</b>, gere um mapa por bioma com uma seed (o mesmo número recria o mesmo mapa) e edite por cima com a paleta de tiles. O <b>fog of war</b> esconde células dos jogadores: revele conforme exploram (tecla F alterna o pincel). Tokens de PCs e monstros entram no mapa e na iniciativa juntos.</p>
<h3>Save points e timeline</h3>
<p>Ao fim de cada sessão, crie um <b>save point</b> na Timeline — um retrato completo da campanha naquele momento. Se o grupo tomar um rumo drástico (ou você quiser testar um "e se..."), restaure um ponto antigo: nasce um ramo novo na timeline, sem perder nada. Restaurar zera o desfazer — a ferramenta cria um snapshot de segurança antes, sempre.</p>
<h3>Anotações que valem ouro</h3>
<p>Use o <b>Diário</b> durante a sessão (o que os jogadores fizeram, nomes que você inventou na hora) e escreva o <b>recap</b> logo depois, enquanto lembra. Notas marcadas "somente mestre" nunca aparecem para os jogadores nem saem em handouts.</p>
<h3>A regra de ouro</h3>
<p>Quando não souber a regra: decida rápido em favor da história, anote e siga. A mesa lembra da cena épica, não da consulta ao manual.</p>`;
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
        <h1>${icon('help')} Central de Ajuda</h1>
        <div class="linha" style="margin-bottom:16px">
          ${abas.map(([id, r]) => `<button class="btn btn-sm ${sub === id ? 'btn-primary' : ''}" onclick="App.navegar('ajuda',{sub:'${id}'})">${r}</button>`).join('')}
        </div>
        <div class="card" id="ajuda-corpo" style="max-width:820px"></div>`;
      const corpo = el.querySelector('#ajuda-corpo');
      if (sub === 'jogador') corpo.innerHTML = manualJogador();
      else if (sub === 'mestre') corpo.innerHTML = manualMestre();
      else if (sub === 'atalhos') {
        corpo.innerHTML = `<h2>${icon('keyboard')} Atalhos de teclado</h2><table class="tabela"><thead><tr><th>Tecla</th><th>Ação</th></tr></thead><tbody>
          ${ATALHOS.map(([k, d]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>`;
      } else {
        corpo.innerHTML = `<h2>${icon('scholar')} Glossário 5e</h2>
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
  g.DND.ajudaDados = { GLOSSARIO, ATALHOS };
})(typeof window !== 'undefined' ? window : globalThis);
