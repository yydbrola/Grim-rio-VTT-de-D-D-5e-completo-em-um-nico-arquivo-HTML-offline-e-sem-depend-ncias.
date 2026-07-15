/* Ícones da UI (emoji) + monogramas de classe/raça.
 * O antigo sistema de sprite sheet (pixel art) foi removido — icon() apenas
 * devolve o emoji correspondente, centralizado num <span> para estilo/acessibilidade.
 * Sem base64, sem imagens, sem dependências. */
(function (g) {
  'use strict';
  g.DND = g.DND || {};

  // nome → emoji + rótulo (para aria-label quando o ícone é o único conteúdo).
  const UI = {
    sword: ['⚔️', 'Combate'], book: ['📖', 'Compêndio'], backpack: ['🎒', 'Inventário'],
    scroll: ['📜', 'História'], mirror: ['🪞', 'Aparência'], castle: ['🏰', 'Visão geral'],
    mask: ['🎭', 'NPCs'], compass: ['🗺️', 'Mapas'], banner: ['🚩', 'Estandarte'],
    diary: ['📔', 'Diário'], hourglass: ['🕰️', 'Timeline'], crown: ['👑', 'Coroa'],
    chalice: ['🍷', 'Cálice'], coin: ['💰', 'Tesouro'], shield: ['🛡️', 'Escudo'],
    heart: ['❤️', 'Vida'], plus: ['✚', 'Adicionar'], pencil: ['✎', 'Editar'],
    trash: ['🗑', 'Apagar'], close: ['✕', 'Fechar'], check: ['✅', 'Concluído'],
    box: ['☐', 'Caixa'], skull: ['💀', 'Morte'], d20: ['🎲', 'Rolar'], brush: ['🖌', 'Pincel'],
    broom: ['🧹', 'Limpar'], flag: ['⚑', 'Marcador'], ruler: ['📏', 'Régua'],
    eye: ['👁', 'Revelar'], cloud: ['🌦️', 'Clima'], tree: ['🌳', 'Árvore'], chest: ['📦', 'Baú'],
    gear: ['☰', 'Menu'], search: ['🔍', 'Buscar'], sparkle: ['✨', 'Magias'], pin: ['📍', 'Local'],
    ring: ['💍', 'Anel'], beer: ['🍺', 'Taverna'], tag: ['🏷', 'Etiqueta'], arrowup: ['⬆', 'Subir de nível'],
    wizard: ['🧙', 'Personagem'], dragon: ['🐉', 'Campanha'], seedling: ['🌱', 'Começar'],
    stethoscope: ['🩺', 'Diagnóstico'], help: ['❓', 'Ajuda'], save: ['💾', 'Salvar'],
    folder: ['📂', 'Abrir'], print: ['🖨', 'Imprimir'], undo: ['↶', 'Desfazer'], redo: ['↷', 'Refazer'],
    restore: ['↩', 'Restaurar'], party: ['🎉', 'Pronto'], moon: ['🌙', 'Descanso curto'],
    bed: ['🛌', 'Descanso longo'], world: ['🌍', 'Mundo'], church: ['⛪', 'Panteão'],
    note: ['📝', 'Recap'], calendar: ['🗓️', 'Calendário'], lock: ['🔒', 'Somente mestre'],
    web: ['🕸', 'Grafo'], target: ['🎯', 'Objetivo'], bolt: ['⚡', 'Ativa'], bell: ['🔔', 'Alerta'],
    fog: ['🌫', 'Ocultar'], scholar: ['📚', 'Glossário'], keyboard: ['⌨️', 'Atalhos'],
    manualJog: ['📕', 'Manual do Jogador'], manualMest: ['📗', 'Manual do Mestre'],
    npcgen: ['🎭', 'NPC'], loot: ['💰', 'Tesouro'], names: ['🪪', 'Nomes'], monsters: ['👹', 'Encontro'],
    rumor: ['🗣️', 'Rumores'], weather: ['🌦️', 'Clima'], scale: ['⚖️', 'Comparar'], star: ['⭐', 'Favorito'],
    info: ['ℹ️', 'Info'], village: ['🏘️', 'Assentamento'], deity: ['🙏', 'Divindade'],
  };

  function esc(s) { return g.DND.ui ? g.DND.ui.esc(s) : String(s); }

  // icon('nome' | opts) → <span> com o emoji, OU <img> com o sprite tratado quando existir.
  // Pipeline Gemini: quando data/icones.js traz iconeURI(nome), o emoji é trocado pela arte
  // automaticamente (mesmo tamanho, pixelated). Sem arte, cai no emoji — nada quebra.
  function icon(nome, opts) {
    const def = UI[nome];
    const label = (opts && opts.label) || (def && def[1]) || nome;
    const a11y = opts && opts.label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
    const uri = (g.DND_DATA && g.DND_DATA.iconeURI) ? g.DND_DATA.iconeURI(nome) : null;
    if (uri) return `<img class="ico ico-img" ${a11y} src="${uri}" alt="">`;
    const emoji = def ? def[0] : '';
    return `<span class="ico" ${a11y}>${emoji}</span>`;
  }

  // Chip de monograma (iniciais) para classe/raça — substitui os antigos ícones de sprite.
  function iconClasse(id) {
    const mono = String(id || '?').slice(0, 1).toUpperCase();
    return `<span class="ico ico-classe" aria-hidden="true"><span class="ico-mono">${esc(mono)}</span></span>`;
  }
  function iconRaca(id) {
    const mono = String(id || '?').slice(0, 1).toUpperCase();
    return `<span class="ico ico-raca" aria-hidden="true"><span class="ico-mono">${esc(mono)}</span></span>`;
  }

  g.DND.icons = { icon, classe: iconClasse, raca: iconRaca, UI };
  g.icon = icon; // atalho usado nos templates
})(typeof window !== 'undefined' ? window : globalThis);
