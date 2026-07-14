# Mapa de integração dos sprites — Grimório

Documento de **pré-integração** (nada no app foi alterado ainda). Cobre: (1) o tratamento feito, (2) onde/como os sprites entram, (3) a avaliação de encaixe na estrutura atual, (4) o blueprint da futura integração.

## 1. Tratamento (feito)
- Ferramenta: `tools/normalizar-sprites.mjs` (Node/`jimp`, dev-only). Autoteste verde; determinística.
- Pipeline: recorte por mediana-de-canto + distância → bbox quadrada + margem → 96×96 (bicúbico) → **snap na paleta Codex (14 cores, sem dithering)** → **flood-fill dos cantos + de-fringe por assinatura de magenta** → PNG transparente + preview ×4.
- Saída: `imagens/_normalizado/<bloco>/*.png` (36 sprites) + `.preview.png`.
- **Tamanho real medido: ~7,2 KB/sprite** (crop apertado enche o quadro → mais detalhe que um downscale solto, porém com enquadramento consistente = coesão). 36 sprites = **253 KB PNG / ~337 KB base64**.
- Lever de otimização (futuro, se a coleção cheia pesar): **PNG indexado** (paleta + tRNS) cortaria ~2–3× (já temos ≤14 cores + alfa) — exige `pngjs`/otimizador; não feito agora.

## 2. Onde cada sprite entra (mapeamento)
| Categoria (nome) | Telas de exibição | px hoje | Ajuste de layout |
|---|---|---|---|
| Criaturas `mon-<id>` | Compêndio **statblock** (`compendium/index.js:256`) | 128 | **encaixe perfeito** (melhor casa) |
| | Compêndio **lista** (`:606`) | 56 | subir p/ ~72–96 p/ a arte render |
| | Compêndio **comparador** (`:417/:418`) | 36 | ok pequeno (downscale) |
| | **Sessão/combate** (`session.js` iniciativa) | — | **inserção NOVA**: token ~40px por combatente |
| Retratos `pc-<classe>-<raca>` | **Ficha** cabeçalho (`sheet.js:1076`) | 56 | subir p/ ~72–96 |
| | **Wizard** revisão (`wizard.js:563/:695`) | 160/180 | folgado, sem ajuste |
| | **Ficha impressa** (`sheet.js` `.pf-cabecalho`) | — | **inserção NOVA**: 96×96 à esquerda |
| NPCs `npc-<papel>` (bloco vazio) | NPC cards (`campaign.js:1058`) | 72 | ok |
| | NPC editor / gerador (`campaign.js:1092/:1138`, `tools.js:168`) | 96 | **encaixe perfeito** |

Fora do choke point (integração separada, opcional): grafo de NPCs (`campaign.js:1241`), tokens de mapa (`maps.js:389`), chips de classe/raça (`icons.js`).

## 3. Avaliação de encaixe — a estrutura comporta "de forma clara e útil"?
**Sim.** Três achados:

**a) Ponto de estrangulamento (o que torna limpo):** `src/char/avatar.js:35-50` (`iniciais`/`tokenMonstro`) alimenta quase todos os locais e retorna `<svg width/height viewBox="0 0 100 100">`. Basta trocar o miolo por `<image href="data:..." >` **se houver sprite, senão o medalhão** — e Compêndio, Ficha, Wizard, NPC cards/editor/gerador acendem **de uma vez**, sem tocar nos call sites.

**b) Camada de seleção (hoje é por NOME; precisa virar por spriteId):**
- Monstros → `mon-<id>` (o compêndio já tem `m.id`) — trivial.
- Personagens → `pc-<classe>-<raca>` (ficha/wizard compõem o id) — trivial.
- NPCs → `npc-<papel>` é texto livre → precisa de **picker** (mestre escolhe) ou mapa curado — decisão da integração.
- **Fallback gracioso:** ~36–80 sprites vs 334 monstros + nomes livres → sem sprite ⇒ medalhão. Degrada bem; nada "quebra" visualmente.

**c) 2 inserções novas para valer a pena:** token pequeno na **lista de combate** (reconhecer a criatura na hora) e retrato na **ficha impressa**. As duas exigem editar layout (não são cobertas pelo choke point).

**Guarda de teste:** `tests/smoke-icons.mjs:23` exige `SHEETS===undefined` em `icons.js` → a arte nova passa por `avatar.js`, não por `icons.js`. Suíte segue verde.

## 4. Blueprint da futura integração (NÃO executado)
1. **Registro de sprites** (`data/sprites.extra.js`, gerado): mapa `spriteId → dataURI` (base64 dos `_normalizado/`), comprimido com `LZString`, com loader ocioso (`spritesProntos/carregarSpritesAgora`) espelhando `srd.monsters.extra.js`; entrar no `SPLITTABLE` do `build.mjs` → **irmão `.js` sob demanda** (principal segue < 2 MB).
2. **`avatar.js`**: `iniciais(nomeOuSeed, px, {spriteId})` e `tokenMonstro(...)` → se `spriteId` existe no registro, emite `<svg><image>`; senão, medalhão atual (fallback).
3. **Call sites** passam o spriteId: compêndio `'mon-'+m.id`; ficha/wizard `'pc-'+classe+'-'+raca`; NPC via campo `npc.spriteId` (picker).
4. **Novas inserções**: token ~40px em `session.js`; 96×96 no `.pf-cabecalho` da impressão.
5. Verde: 7 suítes + QG (incl. asserção "avatar usa sprite quando há, senão medalhão", pura) + screenshots claro/escuro; principal < 2 MB.

## Estimativa (real) para decidir o escopo da integração
- Agora (36): ~337 KB base64 (irmão sob demanda → principal +≈0).
- Coleção cheia (~394: 334 bestiário + ~60 retratos/PNPs): **~2,8 MB PNG / ~3,8 MB base64** — pesado; mitigações: PNG indexado (~1,5 MB), split por categoria (monstros/retratos em irmãos separados), ou cobrir só um subconjunto curado do bestiário.
