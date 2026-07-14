# Manifesto de sprites — Grimório

Imagens geradas no Gemini (fundo magenta chapado, pixel art), organizadas por bloco. Passam pelo **tratamento** (`tools/normalizar-sprites.mjs`, a construir): recorte → 96×96 → snap na paleta de 14 cores → fundo transparente. Depois embutidas via **lazy-load/split** (irmão `.js` sob demanda), não inline.

## Convenções de nome / binding
- **Criaturas** → `mon-<id_do_monstro>.png` (o `<id>` casa com `DND_DATA.monstros[].id`) → token no **Compêndio** e na **Sessão**.
- **Retratos** → `pc-<classe>-<raca>.png` → avatar da **Ficha** (escolhido por classe/raça; fallback = medalhão procedural).
- **PNPs** (bloco ainda vazio) → `npc-<papel>.png` → gerador de NPC do mestre.

## Estimativa de peso (medida em amostras reais)
- Sprite tratado 96×96 (14 cores, transparente): **~2,5 KB** PNG · **~3,3 KB** base64.
- **36 sprites atuais ≈ 90 KB PNG / ~120 KB embutido.** Via lazy-load/split → o `dist/index.html` principal cresce ≈ 0 (só loader+tag); o irmão ≈ 120 KB.
- Projeção coleção cheia (~334 bestiário + ~60 retratos/PNPs) ≈ **~1,3 MB** embutido, fora do principal (por isso lazy-load).

## Bloco: creature sprites (20) — todos casam com o bestiário (334)
| Sprite | Monstro (id / nome) |
|---|---|
| mon-zumbi | zumbi / Zumbi |
| mon-hobgoblin | hobgoblin / Hobgoblin ⚠️(confirmado, humanoide armado #2) |
| mon-aranha-gigante | aranha-gigante / Aranha-gigante |
| mon-ghoul | ghoul / Carniçal |
| mon-urso-coruja | urso-coruja / Urso-coruja |
| mon-lobo | lobo / Lobo |
| mon-cubo-gelatinoso | cubo-gelatinoso / Cubo Gelatinoso |
| mon-cultista | cultista / Cultista |
| mon-orc | orc / Orc |
| mon-esqueleto | esqueleto / Esqueleto |
| mon-harpia | harpia / Harpia |
| mon-bugbear | bugbear / Bugbear |
| mon-lobo-atroz | lobo-atroz / Lobo Atroz |
| mon-ogro | ogro / Ogro ⚠️(confirmado, bruto grande #14) |
| mon-bandido | bandido / Bandido |
| mon-kobold | kobold / Kobold |
| mon-rato-gigante | rato-gigante / Rato-gigante |
| mon-goblin | goblin / Goblin |
| mon-gnoll | gnoll / Gnoll |
| mon-armadura-animada | armadura-animada / Armadura Animada ⚠️(confirmado, armadura fechada #20) |

## Bloco: Retratos de classe (16) — cobre as 12 classes do SRD
| Sprite | Classe / Raça |
|---|---|
| pc-guerreiro-humano | Guerreiro / Humano |
| pc-guerreiro-anao | Guerreiro / Anã (guerreira anã) |
| pc-barbaro-meio-orc | Bárbaro / Meio-orc |
| pc-bardo-humano | Bardo / Humano |
| pc-clerigo-anao | Clérigo / Anão |
| pc-clerigo-humano | Clérigo / Humano ⚠️(vestes celestiais — conferir; pode ser Mago) |
| pc-druida-anao | Druida / Anão |
| pc-feiticeiro-humano | Feiticeiro / Humano (jovem, livro+cristal) |
| pc-ladino-elfo | Ladino / Elfo |
| pc-mago-elfo | Mago / Elfo |
| pc-monge-humano | Monge / Humano |
| pc-paladino-draconato | Paladino / Draconato |
| pc-paladino-humano | Paladino / Humano |
| pc-patrulheiro-elfo | Patrulheiro / Elfo |
| pc-bruxo-tiefling | Bruxo / Tiefling |
| pc-bruxo-humano | Bruxo / Humano |

## Bloco: PNPs- humanos — VAZIO (aguardando geração)

## Lote 3 — ENCOMENDADO (retratos de raça + classes sem repetição)
Paleta v2 (32 cores) já ativa na ferramenta. Nomes de arquivo ao gerar:
- **9 retratos de RAÇA** (busto, roupa civil/neutra de classe, para o painel de Raça):
  `raca-anao`, `raca-elfo`, `raca-humano`, `raca-halfling`, `raca-gnomo`, `raca-meio-elfo`, `raca-meio-orc`, `raca-draconato`, `raca-tiefling`
  (o código já prefere `raca-<id>` quando existir — retratoDaRaca em wizard.js)
- **12 retratos de CLASSE** com raças NOVAS (nenhum combo repete os 16 existentes; cobre halfling/gnomo/meio-elfo):
  `pc-barbaro-anao`, `pc-bardo-halfling`, `pc-bruxo-elfo`, `pc-clerigo-meio-elfo`, `pc-druida-gnomo`, `pc-feiticeiro-tiefling`, `pc-guerreiro-meio-orc`, `pc-ladino-halfling`, `pc-mago-gnomo`, `pc-monge-elfo`, `pc-paladino-anao`, `pc-patrulheiro-humano`

## Próximos passos
1. Construir `tools/normalizar-sprites.mjs` (Node/jimp): recorte por mediana-de-canto + distância; 96×96; snap na paleta Codex (14, derivada dos tokens brutalistas, sem dithering); flood-fill dos cantos → transparência.
2. Rodar sobre `imagens/**` → `data/sprites/*.png` normalizados.
3. Embedding (`data/sprites.extra.js`, base64+LZString, loader ocioso + `SPLITTABLE`) + exibição (compêndio/ficha/sessão; fallback = medalhão procedural).

> Artefato de origem: manter esta pasta `imagens/` fora do build (fonte). ⚠️ = itens que a arte não deixava 100% óbvios e foram confirmados pelo usuário.
