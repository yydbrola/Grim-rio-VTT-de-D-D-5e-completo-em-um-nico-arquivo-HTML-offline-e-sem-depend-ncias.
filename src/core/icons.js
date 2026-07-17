/* Ícones da UI (SVG monolinha) + monogramas de classe/raça.
 * icon() devolve um glifo SVG inline (viewBox 0 0 24 24, stroke currentColor) — o
 * novo padrão do redesign. Cai em <img> se houver sprite (iconeURI) e em <span> emoji
 * se a chave não tiver SVG. Sem base64 no bundle, sem dependências externas. */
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
    tools: ['🧰', 'Ferramentas'],
  };

  // nome → markup INTERNO de um glifo monolinha (viewBox 0 0 24 24). icon() embrulha
  // num <svg class="ico ico-svg"> e o CSS (svg.ico-svg) aplica fill:none + stroke:currentColor,
  // então o glifo herda a cor do texto (tema-aware) sem cor fixa. Portado da galeria de redesign.
  const ICONES_SVG = {
    wizard: '<path d="M12 3 L17 18 H7 Z"/><line x1="5" y1="18" x2="19" y2="18"/><circle cx="12" cy="10" r="0.9"/>',
    dragon: '<path d="M4 4 C6 5 7 6 7.5 7.5"/><path d="M7.5 7.5 C10 6 14 6.5 15.5 10 L21 11 L15.5 12.5 L19 15 L13 15 C11 17.5 6.5 17 5 13.5 C4 11 4.5 8.5 7.5 7.5 Z"/><circle cx="9.5" cy="10.5" r="0.9"/>',
    book: '<path d="M4 5 H11 V19 H4 Z"/><path d="M13 5 H20 V19 H13 Z"/><line x1="11" y1="5" x2="13" y2="5"/><line x1="11" y1="19" x2="13" y2="19"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="12,6 14,12 12,18 10,12"/>',
    castle: '<path d="M4 8 L8 13 L12 6 L16 13 L20 8 V18 H4 Z"/><line x1="4" y1="18" x2="20" y2="18"/>',
    mask: '<path d="M4 6 H20 V11 C20 16 16 19 12 19 C8 19 4 16 4 11 Z"/><circle cx="9" cy="11" r="1.1"/><circle cx="15" cy="11" r="1.1"/><path d="M9 15 C10.5 16 13.5 16 15 15"/>',
    banner: '<line x1="6" y1="3" x2="6" y2="21"/><path d="M6 4 H19 L16 8 L19 12 H6 Z"/>',
    gear: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>',
    sword: '<line x1="6" y1="18" x2="18" y2="6"/><line x1="6" y1="6" x2="18" y2="18"/><line x1="7" y1="13" x2="11" y2="17"/><line x1="13" y1="17" x2="17" y2="13"/><circle cx="6" cy="18" r="0.9"/><circle cx="18" cy="18" r="0.9"/>',
    shield: '<path d="M12 3 L20 6 V11 C20 16 16 20 12 21 C8 20 4 16 4 11 V6 Z"/>',
    heart: '<path d="M12 20 C4 13 4 8 7.5 6.2 C10 5 12 7 12 8.5 C12 7 14 5 16.5 6.2 C20 8 20 13 12 20 Z"/>',
    d20: '<polygon points="12,2 21,7 21,17 12,22 3,17 3,7"/><polygon points="7,9 17,9 12,18"/>',
    sparkle: '<polygon points="12,3 13.6,10.4 21,12 13.6,13.6 12,21 10.4,13.6 3,12 10.4,10.4"/>',
    skull: '<path d="M6 11 A6 6 0 0 1 18 11 V15 H15 V18 H9 V15 H6 Z"/><circle cx="9.5" cy="12" r="1.3"/><circle cx="14.5" cy="12" r="1.3"/>',
    arrowup: '<line x1="12" y1="20" x2="12" y2="5"/><polyline points="6,11 12,5 18,11"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    backpack: '<path d="M6 9 A6 6 0 0 1 18 9 V20 H6 Z"/><path d="M9 20 V13 H15 V20"/><line x1="10" y1="9" x2="14" y2="9"/>',
    chest: '<path d="M4 9 H20 V19 H4 Z"/><path d="M4 9 V7 A2 2 0 0 1 6 5 H18 A2 2 0 0 1 20 7 V9"/><rect x="11" y="11" width="2" height="4"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>',
    chalice: '<path d="M10 3 H14 V8 L17.5 17 A2 2 0 0 1 15.7 20 H8.3 A2 2 0 0 1 6.5 17 L10 8 Z"/><line x1="8" y1="14" x2="16" y2="14"/>',
    ring: '<circle cx="12" cy="14" r="6"/><polygon points="9,4 15,4 17,8 12,10 7,8"/>',
    scroll: '<path d="M6 4 H16 V18 A2 2 0 0 0 18 20 H8 A2 2 0 0 1 6 18 Z"/><path d="M16 4 A2 2 0 0 1 18 6 H16"/><line x1="9" y1="8" x2="14" y2="8"/><line x1="9" y1="11" x2="14" y2="11"/>',
    pin: '<path d="M12 21 C7.5 15 6 12 6 9 A6 6 0 0 1 18 9 C18 12 16.5 15 12 21 Z"/><circle cx="12" cy="9" r="2.2"/>',
    church: '<path d="M12 2 L12 6 M10 4 H14"/><path d="M6 21 V11 L12 7 L18 11 V21 Z"/><rect x="10" y="15" width="4" height="6"/>',
    beer: '<path d="M6 6 H16 V19 A1 1 0 0 1 15 20 H7 A1 1 0 0 1 6 19 Z"/><path d="M16 9 H19 V15 H16"/><line x1="6" y1="10" x2="16" y2="10"/>',
    moon: '<path d="M12 3 C14.5 6 16 8.5 16 11 A4 4 0 0 1 8 11 C8 9.5 9 8.5 10 7.8 C10 9.5 11 9.8 11 9.8 C12.5 8.5 12 5.5 12 3 Z"/><line x1="4" y1="20" x2="20" y2="16"/><line x1="4" y1="16" x2="20" y2="20"/>',
    bed: '<path d="M3 10 V19"/><path d="M3 14 H18 A3 3 0 0 1 21 17 V19"/><path d="M6 14 V11 H14 V14"/>',
    calendar: '<rect x="4" y="5" width="16" height="16"/><line x1="4" y1="9" x2="20" y2="9"/><line x1="9" y1="3" x2="9" y2="7"/><line x1="15" y1="3" x2="15" y2="7"/>',
    hourglass: '<path d="M6 3 H18 L13 12 L18 21 H6 L11 12 Z"/><line x1="6" y1="3" x2="18" y2="3"/><line x1="6" y1="21" x2="18" y2="21"/>',
    eye: '<path d="M2.5 12 C6 6.5 18 6.5 21.5 12 C18 17.5 6 17.5 2.5 12 Z"/><circle cx="12" cy="12" r="3"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    pencil: '<path d="M4 20 V16 L15 5 L19 9 L8 20 Z"/><line x1="14" y1="6" x2="18" y2="10"/>',
    trash: '<line x1="5" y1="7" x2="19" y2="7"/><path d="M8 7 V5 H16 V7"/><path d="M7 7 L8 20 H16 L17 7"/><line x1="11" y1="10" x2="11" y2="17"/><line x1="13" y1="10" x2="13" y2="17"/>',
    check: '<polyline points="4,12 10,18 20,6"/>',
    close: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>',
    save: '<path d="M5 4 H16 L20 8 V20 H5 Z"/><rect x="8" y="4" width="7" height="5"/><rect x="8" y="13" width="8" height="7"/>',
    print: '<path d="M7 9 V4 H17 V9"/><path d="M5 9 H19 V16 H17 V13 H7 V16 H5 Z"/><rect x="7" y="16" width="10" height="4"/>',
    search: '<circle cx="10" cy="10" r="6"/><line x1="14.5" y1="14.5" x2="21" y2="21"/>',
    ruler: '<rect x="3" y="8" width="18" height="8"/><line x1="7" y1="8" x2="7" y2="12"/><line x1="11" y1="8" x2="11" y2="12"/><line x1="15" y1="8" x2="15" y2="12"/>',
    lock: '<rect x="5" y="10" width="14" height="11"/><path d="M8 10 V7 A4 4 0 0 1 16 7 V10"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9 9 A3 3 0 0 1 14 11 C14 13 12 13 12 15"/><circle cx="12" cy="18" r="0.6"/>',
    mirror: '<ellipse cx="12" cy="9" rx="6" ry="7"/><line x1="12" y1="16" x2="12" y2="21"/><line x1="9" y1="21" x2="15" y2="21"/>',
    diary: '<path d="M6 4 H17 A1 1 0 0 1 18 5 V20 H6 Z"/><line x1="14" y1="3" x2="14" y2="10"/><line x1="9" y1="8" x2="11" y2="8"/>',
    scholar: '<path d="M4 5 H10 V19 H4 Z"/><path d="M11 6 H17 V19 H11 Z"/><line x1="4" y1="9" x2="10" y2="9"/><line x1="11" y1="10" x2="17" y2="10"/>',
    manualJog: '<path d="M6 4 H17 A1 1 0 0 1 18 5 V20 H6 A2 2 0 0 1 6 16 Z"/><line x1="9" y1="4" x2="9" y2="20"/>',
    manualMest: '<path d="M6 4 H17 A1 1 0 0 1 18 5 V20 H6 A2 2 0 0 1 6 16 Z"/><polygon points="13,8 13.9,10.4 16.5,10.5 14.4,12.1 15.1,14.6 13,13.1 10.9,14.6 11.6,12.1 9.5,10.5 12.1,10.4"/>',
    note: '<path d="M18 4 C19.2 8 17.5 13 13.5 16 C10.5 18.2 8 19.5 6 20.5 C7 18 8.5 12 12 8.5 C14.2 6.2 16.5 4.8 18 4 Z"/><line x1="8.5" y1="17" x2="16" y2="7"/><line x1="11" y1="12" x2="14.5" y2="13"/><line x1="9.5" y1="15" x2="12.5" y2="16"/><line x1="6" y1="20.5" x2="4" y2="22.5"/>',
    world: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/>',
    village: '<path d="M3 12 L7 8 L11 12 V20 H3 Z"/><path d="M11 14 L16 9 L21 14 V20 H11 Z"/>',
    deity: '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/><line x1="5" y1="5" x2="7" y2="7"/><line x1="17" y1="17" x2="19" y2="19"/><line x1="19" y1="5" x2="17" y2="7"/><line x1="7" y1="17" x2="5" y2="19"/>',
    tree: '<path d="M12 3 L7 10 H10 L6 16 H18 L14 10 H17 Z"/><line x1="12" y1="16" x2="12" y2="21"/><line x1="9" y1="21" x2="15" y2="21"/>',
    cloud: '<path d="M8 17 A4 4 0 0 1 7.5 9 A5 5 0 0 1 16.5 10 A3.5 3.5 0 0 1 16 17 Z"/><line x1="9" y1="20" x2="8" y2="22"/><line x1="14" y1="20" x2="13" y2="22"/>',
    fog: '<line x1="4" y1="8" x2="20" y2="8"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="4" y1="16" x2="20" y2="16"/>',
    monsters: '<path d="M4 9 C4 5 8 4 12 4 C16 4 20 5 20 9 C20 15 16 20 12 20 C8 20 4 15 4 9 Z"/><polyline points="8,13 9,16 11,13 12,16 13,13 15,16 16,13"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="9" r="1"/>',
    names: '<rect x="3" y="6" width="18" height="12"/><circle cx="8" cy="11" r="2"/><line x1="13" y1="10" x2="18" y2="10"/><line x1="13" y1="13" x2="18" y2="13"/>',
    rumor: '<path d="M4 5 H20 V16 H12 L7 20 V16 H4 Z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="12" x2="13" y2="12"/>',
    web: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="12" cy="18" r="2"/><line x1="8" y1="7" x2="16" y2="8"/><line x1="7" y1="8" x2="11" y2="16"/><line x1="17" y1="10" x2="13" y2="16"/>',
    scale: '<line x1="12" y1="4" x2="12" y2="20"/><line x1="6" y1="7" x2="18" y2="7"/><path d="M6 7 L3 13 H9 Z"/><path d="M18 7 L15 13 H21 Z"/><line x1="8" y1="20" x2="16" y2="20"/>',
    star: '<polygon points="12,3 14.6,9.2 21,9.7 16,14 17.6,20.5 12,16.8 6.4,20.5 8,14 3,9.7 9.4,9.2"/>',
    bolt: '<polygon points="13,2 5,13 11,13 10,22 19,10 13,10"/>',
    bell: '<path d="M6 17 C6 11 7 8 12 8 C17 8 18 11 18 17 Z"/><path d="M10 17 A2 2 0 0 0 14 17"/><line x1="12" y1="5" x2="12" y2="8"/>',
    flag: '<line x1="6" y1="3" x2="6" y2="21"/><path d="M6 4 H17 L14 7.5 L17 11 H6 Z"/>',
    tag: '<path d="M3 12 L11 4 H20 V13 L12 21 Z"/><circle cx="16" cy="8" r="1.3"/>',
    box: '<rect x="5" y="5" width="14" height="14"/>',
    seedling: '<path d="M12 21 V11"/><path d="M12 14 C8.5 14 6 11.5 6 8.5 C9.5 8.5 12 10.5 12 13.5"/><path d="M12 12 C15.5 12 18 9.5 18 6.5 C14.5 6.5 12 8.5 12 11.5"/>',
    party: '<path d="M4 20 L9 8 L16 15 Z"/><line x1="14" y1="6" x2="14" y2="4"/><line x1="17" y1="7" x2="19" y2="6"/><line x1="18" y1="10" x2="20" y2="10"/>',
    stethoscope: '<path d="M6 4 V9 A4 4 0 0 0 14 9 V4"/><path d="M10 13 V15 A4 4 0 0 0 18 15 V13.5"/><circle cx="18" cy="11.5" r="2"/>',
    info: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><circle cx="12" cy="8" r="0.6"/>',
    folder: '<path d="M3 6 H9 L11 8 H21 V19 H3 Z"/>',
    undo: '<polyline points="8,7 4,11 8,15"/><path d="M4 11 H14 A5 5 0 0 1 14 21 H10"/>',
    redo: '<polyline points="16,7 20,11 16,15"/><path d="M20 11 H10 A5 5 0 0 0 10 21 H14"/>',
    restore: '<polyline points="9,6 4,11 9,16"/><path d="M4 11 H15 A5 5 0 0 1 20 16 V18"/>',
    brush: '<path d="M4 20 C4 16 6 15 8 15 L9 16 C9 18 8 20 4 20 Z"/><line x1="9" y1="15" x2="18" y2="6"/><path d="M16 4 L20 8 L18 10 L14 6 Z"/>',
    broom: '<line x1="12" y1="21" x2="12" y2="13"/><line x1="9" y1="13" x2="15" y2="13"/><path d="M12 13 C8 12 6 8 7 4"/><path d="M12 13 C10 11 8 8 9 5"/><path d="M12 13 C12 9 12 6 12 4"/><path d="M12 13 C14 11 16 8 15 5"/><path d="M12 13 C16 12 18 8 17 4"/>',
    keyboard: '<rect x="3" y="7" width="18" height="11"/><line x1="8" y1="15" x2="16" y2="15"/><line x1="6" y1="11" x2="7" y2="11"/><line x1="10" y1="11" x2="11" y2="11"/><line x1="14" y1="11" x2="15" y2="11"/><line x1="18" y1="11" x2="18" y2="11"/>',
    tools: '<path d="M4 9 H20 V19 H4 Z"/><path d="M9 9 V7 A3 3 0 0 1 15 7 V9"/><line x1="4" y1="13" x2="20" y2="13"/><rect x="10" y="11" width="4" height="4"/>',
  };
  // Aliases: chaves que compartilham conceito/emoji com um glifo já definido.
  ICONES_SVG.crown = ICONES_SVG.castle;   // 👑 coroa
  ICONES_SVG.npcgen = ICONES_SVG.mask;    // 🎭 gerar NPC
  ICONES_SVG.loot = ICONES_SVG.coin;      // 💰 tesouro
  ICONES_SVG.weather = ICONES_SVG.cloud;  // 🌦️ clima

  function esc(s) { return g.DND.ui ? g.DND.ui.esc(s) : String(s); }

  // icon('nome' | opts) → glifo SVG monolinha (padrão), OU <img> com sprite tratado, OU <span> emoji.
  // Prioridade: (1) sprite explícito via data/icones.js iconeURI(nome) — pipeline Gemini — vence;
  // (2) glifo SVG inline de ICONES_SVG — o novo padrão do redesign; (3) emoji, fallback final.
  // Sem arte nem SVG (chave desconhecida), cai no emoji — nada quebra.
  function icon(nome, opts) {
    const def = UI[nome];
    const label = (opts && opts.label) || (def && def[1]) || nome;
    const a11y = opts && opts.label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"';
    const uri = (g.DND_DATA && g.DND_DATA.iconeURI) ? g.DND_DATA.iconeURI(nome) : null;
    if (uri) return `<img class="ico ico-img" ${a11y} src="${uri}" alt="">`;
    const svg = ICONES_SVG[nome];
    if (svg) return `<svg class="ico ico-svg" viewBox="0 0 24 24" ${a11y}>${svg}</svg>`;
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

  g.DND.icons = { icon, classe: iconClasse, raca: iconRaca, UI, ICONES_SVG };
  g.icon = icon; // atalho usado nos templates
})(typeof window !== 'undefined' ? window : globalThis);
