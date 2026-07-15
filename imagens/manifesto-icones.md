# Manifesto de ícones — arte pixel-art (Gemini)

Substitui os emojis da UI por sprites pixel-art coesos. Ao tratar os PNGs e rodar o pipeline, o `icon()` troca o emoji pelo sprite automaticamente (fallback: sem arte, fica o emoji — nada quebra).

## Especificação (vale para TODOS os ícones)

- **Estilo:** pixel-art limpo, contorno escuro (#14110d) de 1px, sem anti-aliasing/dithering.
- **Tamanho:** alvo 24×24 px (gere maior, ex. 96×96, e o pipeline reduz).
- **Fundo:** magenta chroma sólido **#FF00FF** (o pipeline recorta e deixa transparente).
- **Paleta:** as 34 cores do projeto (PALETA em `tools/normalizar-sprites.mjs`).
- **Legibilidade:** precisa ler a 16px — silhueta simples, 1 objeto centralizado, sem texto.
- **Arquivo:** exatamente a CHAVE + `.png` (ex.: `sword.png`).

## Fluxo

1. Gere os PNGs no Gemini (1 por chave) em `imagens/icones/`.
2. `node tools/normalizar-sprites.mjs imagens/icones --out imagens/_icones --size 24`
3. `node tools/gerar-icones-js.mjs` → regenera `data/icones.js`.
4. `node build.mjs` → ícones aparecem (emoji some).

## Ícones (chave · usos · assunto EN) — 79 no total, 69 em uso

| chave | usos | emoji | assunto (EN) |
|---|---|---|---|
| `plus` | 38 | ✚ | plus sign |
| `d20` | 35 | 🎲 | d20 die |
| `trash` | 21 | 🗑 | trash bin |
| `sparkle` | 19 | ✨ | magic sparkles |
| `close` | 15 | ✕ | X mark |
| `compass` | 14 | 🗺️ | folded treasure map |
| `save` | 14 | 💾 | floppy disk |
| `diary` | 13 | 📔 | leather journal |
| `sword` | 12 | ⚔️ | crossed swords |
| `pencil` | 11 | ✎ | quill pen |
| `pin` | 10 | 📍 | location pin |
| `lock` | 10 | 🔒 | padlock |
| `world` | 8 | 🌍 | globe |
| `mask` | 7 | 🎭 | theater masks |
| `coin` | 7 | 💰 | stack of gold coins |
| `calendar` | 7 | 🗓️ | calendar |
| `wizard` | 6 | 🧙 | wizard figure |
| `deity` | 5 | 🙏 | praying hands |
| `book` | 4 | 📖 | open tome |
| `scroll` | 4 | 📜 | rolled parchment scroll |
| `print` | 4 | 🖨 | printer |
| `restore` | 4 | ↩ | restore arrow |
| `party` | 4 | 🎉 | party popper |
| `moon` | 4 | 🌙 | crescent moon |
| `note` | 4 | 📝 | note paper |
| `target` | 4 | 🎯 | target bullseye |
| `fog` | 4 | 🌫 | fog mist |
| `backpack` | 3 | 🎒 | leather backpack |
| `eye` | 3 | 👁 | open eye |
| `arrowup` | 3 | ⬆ | up arrow |
| `dragon` | 3 | 🐉 | dragon head |
| `stethoscope` | 3 | 🩺 | stethoscope |
| `folder` | 3 | 📂 | open folder |
| `web` | 3 | 🕸 | web of nodes |
| `scholar` | 3 | 📚 | stack of books |
| `monsters` | 3 | 👹 | ogre face |
| `star` | 3 | ⭐ | star |
| `info` | 3 | ℹ️ | info letter i |
| `village` | 3 | 🏘️ | village houses |
| `castle` | 2 | 🏰 | castle keep |
| `shield` | 2 | 🛡️ | heater shield |
| `check` | 2 | ✅ | check mark |
| `flag` | 2 | ⚑ | map pin flag |
| `chest` | 2 | 📦 | treasure chest |
| `gear` | 2 | ☰ | menu bars |
| `help` | 2 | ❓ | question mark |
| `undo` | 2 | ↶ | undo arrow |
| `redo` | 2 | ↷ | redo arrow |
| `bed` | 2 | 🛌 | bed |
| `bolt` | 2 | ⚡ | lightning bolt |
| `keyboard` | 2 | ⌨️ | keyboard |
| `manualJog` | 2 | 📕 | red handbook |
| `manualMest` | 2 | 📗 | green handbook |
| `scale` | 2 | ⚖️ | balance scale |
| `hourglass` | 1 | 🕰️ | ornate hourglass |
| `heart` | 1 | ❤️ | red heart |
| `skull` | 1 | 💀 | skull |
| `brush` | 1 | 🖌 | paint brush |
| `broom` | 1 | 🧹 | broom |
| `ruler` | 1 | 📏 | measuring ruler |
| `tree` | 1 | 🌳 | pine tree |
| `search` | 1 | 🔍 | magnifying glass |
| `beer` | 1 | 🍺 | beer mug |
| `seedling` | 1 | 🌱 | seedling sprout |
| `church` | 1 | ⛪ | temple |
| `bell` | 1 | 🔔 | alarm bell |
| `names` | 1 | 🪪 | id card |
| `rumor` | 1 | 🗣️ | speech bubble |
| `weather` | 1 | 🌦️ | weather cloud |
| `mirror` | 0 | 🪞 | hand mirror |
| `banner` | 0 | 🚩 | war banner on pole |
| `crown` | 0 | 👑 | royal crown |
| `chalice` | 0 | 🍷 | wine chalice |
| `box` | 0 | ☐ | empty checkbox |
| `cloud` | 0 | 🌦️ | rain cloud |
| `ring` | 0 | 💍 | magic ring |
| `tag` | 0 | 🏷 | price tag |
| `npcgen` | 0 | 🎭 | theater masks |
| `loot` | 0 | 💰 | gold coins |

> Prompt-modelo (troque ASSUNTO): `pixel art icon of ASSUNTO, 24x24, dark 1px outline, flat colors no dithering, centered single object, solid magenta #FF00FF background, medieval fantasy RPG UI, readable at 16px`

## Retratos pendentes (lote 3 — mesmo pipeline, `--size 96`, `imagens/retratos` → `imagens/_normalizado`)

Hoje existem 16 sprites `pc-*` e 0 `raca-*`.
- **Raças (9):** `raca-humano`, `raca-elfo`, `raca-anao`, `raca-halfling`, `raca-meio-elfo`, `raca-meio-orc`, `raca-draconato`, `raca-tiefling`, `raca-gnomo` — busto heroico de meio-corpo.
- **Combos `pc-<classe>-<raca>` faltantes:** gerar conforme a mesa usar (o app cai no retrato da raça e depois no medalhão de iniciais quando o combo exato não existe).
