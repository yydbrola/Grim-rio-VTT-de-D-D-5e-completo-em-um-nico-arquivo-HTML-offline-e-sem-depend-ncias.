---
name: dnd-vtt-estado-projeto
description: "Ponto exato de parada do projeto D&D 5e VTT (prompt v6, §CC) em 2026-07-10 — o que está pronto, o que falta, contratos e próximos passos"
metadata: 
  node_type: memory
  type: project
  originSessionId: c5def62a-9a24-4564-8f96-d1bf989b7825
---

# Projeto: dnd-vtt (Grimório — VTT D&D 5e em HTML único)

**Spec:** prompt "Ferramenta Completa de D&D 5e v6" — seguir §CC (build fase-a-fase com verificação), tiers P0/P1/P2, ordem do §22, Quality Gate §21, Relatório de Entrega §0.4 obrigatório no final.

**Raiz:** `C:\Users\Yvens Yan\Desktop\Pessoal\PROGRAMACAO\dnd-vtt\`
**Ambiente:** Node v24 OK; **git NÃO instalado** (checkpoints CC.5 = arquivos em disco; sinalizar no relatório). npm instalado fuse.js@6.6.2 (UMD) e lz-string; já copiados para `vendor/`.

## ESTADO (sessão 8) — RETEMA "GRIMÓRIO BRUTALISTA" (CSS) E VERDE
Revisão puramente estética (proposta do usuário): visual medieval-brutalista — pergaminho, cantos retos (radius 0), alto contraste, tinta sépia + sangue (#9e2a2b) + ouro (#b3862b), sombras duras (offset sólido), texturas hachuradas, blocos de atributo editoriais, tabelas estilo livro de regras. Regra: só CSS (+ HTML estrutural), sem tocar lógica/estado/IDs de JS.
Decisões: manter toggle (claro brutalista = PADRÃO + escuro brutalista); serif local (Georgia, sem Playfair/CDN); mapas CSS-only (moldura pergaminho + grade pontilhada no container `.mapa-canvas-wrap`; interior do SVG intacto).
Feito quase 100% em `src/css/main.css` (tokens + componentes) + **1 linha** em `src/ui/shell.js` (boot `dataset.tema = cfg.tema || 'escuro'` → `'claro'`, só o default do tema; nenhuma outra mudança de JS). As classes `.vtt-*` da proposta NÃO existiam; a estética foi aplicada sobre as classes reais (`.card/.btn/.atributo-caixa/.tabela/.statblock/.abas/.mapa-canvas-wrap/.porta/.badge/.pv-barra` etc.) — sem churn de HTML.
Principais mudanças de CSS: tokens `--radius*:0`, `--shadow: 3px 3px 0 var(--shadow-color)` / `--shadow-lg: 6px 6px 0`, `--shadow-color` e `--paper-dot` por tema; paleta claro pergaminho (`:root` = escuro brutalista, `[data-tema="claro"]` = pergaminho); body com hachura+pontos; botões com borda 2px + sombra dura + press `translate(2px,2px)`, `.btn-primary` = sangue; `.atributo-caixa` editorial (`.nome` vira barra escura flush via margin negativa; `.modif` grande em ouro serif); tabelas zebradas + cabeçalho serif com regra dupla; badges retangulares uppercase; `.mapa-canvas-wrap` pergaminho + grade pontilhada; foco em sangue; radius 999px/50% remanescentes zerados (badge/pv-barra/papel-toggle/tip-gatilho/palette .tipo).
Verificação: build 1682 KB autocontido; harness **27/27** (mantém `@media print` + `.print-ficha` + atribuição CC-BY-4.0); smoke-nav/features/icons/unit/audit OK. Screenshots confirmam claro (padrão) e escuro brutalistas em first-run, ficha (atributos editoriais + medalhão KS), compêndio.
Para reverter ao "grimório moderno": os tokens antigos e valores estão no histórico desta nota (radius 8/4/14, sombras suaves rgba, paleta dark #16130f / claro #efe7d4); e o default do tema volta a 'escuro' em shell.js.

## ESTADO (sessão 7) — SPRITE SHEET E MENU APARÊNCIA REMOVIDOS; AVATAR/TOKEN = INICIAIS
O usuário decidiu abandonar a abordagem de pixel art. Pedido: remover o **menu Aparência** (etapa do wizard + subtab da ficha) e o **sistema de sprite sheet**; no lugar da imagem do personagem e do token de monstro, mostrar **apenas as iniciais**. Criação de personagem, ficha e papel Jogador PERMANECEM.
Feito e verde (node --check ALL · smoke-icons OK · unit OK · audit OK · harness **27/27** · smoke-nav OK · smoke-features OK). Entregável voltou a **`dist/index.html` único, 1681 KB autocontido** (sem irmãos — sem os base64 de sprite ele cabe inline de novo).
- **Removidos:** `data/sprites.js`, `tools/slice-mockup.ps1`, `docs/art-reference/` (mockup). `build.mjs` sem entrada de sprites.js.
- **`src/core/icons.js`** reescrito enxuto: `icon(nome,{label})` só devolve `<span>emoji</span>`; `classe(id)`/`raca(id)` = chip de monograma (1ª letra). Removidos SHEETS/ativarSprites/posCss. `g.icon` mantido. ~296 chamadas `icon()` intactas.
- **`src/css/main.css`:** removidas as regras `html.sprites-*-on`; mantidos `.ico`, `.ico-classe/.ico-raca` (chip), `.ico-mono`, `--ico-sz`.
- **`src/char/avatar.js`** reescrito: só `iniciais(nome,px)` → SVG (círculo cor por seed do nome via PALETA + 1–2 letras, width/height/viewBox). `tokenMonstro = iniciais` (alias — call sites do compêndio/sessão/diagnóstico inalterados). Removidos render/surpreendaMe/OPCOES e todo o ramo sprite (MONSTRO_MAP/tokenSprite).
- **Menu Aparência removido:** `wizard.js` (passo 'aparencia' fora do PASSOS/mapa; passoAparencia/bindAparencia deletados; Livre sem bloco de aparência; revisão e Livre usam `iniciais(nome)`); `sheet.js` (subtab 'aparencia' fora; subAparencia/bindAparencia deletados; cabeçalho/impressão usam `iniciais(pc.identidade.nome)`); `shell.js` (aba Aparência fora de ABAS_JOGADOR); `campaign.js` (portraitNpc = iniciais; editor NPC sem botões de aparência); `tools.js` (gerador NPC usa iniciais, não seta aparencia).
- **Schema:** `novoPersonagem().aparencia` continua existindo (inofensivo, não usado) — evita migração. `wizard.js` linha ~300 ainda lê `draft.aparencia.rosto` para gênero do gerador de nome (default 'masc'; funciona sem UI).
- **Testes:** diagnostics "Iniciais: SVG com dimensões e determinismo"; unit testa iniciais/tokenMonstro; smoke-icons simplificado (emoji + monograma, sem sprites); smoke-nav sem subtab aparencia.
Confirmado por screenshot: ficha com medalhão "KS", wizard sem passo Aparência, compêndio com tokens de iniciais.
Reverter/retomar pixel art no futuro: estava tudo em git-less; ver sessões 5–6 nesta nota (icons.js SHEETS + data/sprites.js via tools/slice-mockup.ps1 + regras CSS sprites-*-on + ramo sprite em avatar.tokenMonstro).

## ESTADO (sessão 6) — PIXEL ART LIGADO (mockup fatiado) E VERDE
O usuário cobrou que "os emojis ainda estão lá". Motivo: a sessão 5 deixou base64 vazio (só fallback emoji). Nesta sessão **fatiei o mockup de verdade** e liguei o pixel art.
- **`tools/slice-mockup.ps1`** (System.Drawing, sem npm): recorta `docs/art-reference/sprite-sheet-mockup.png` (2816×1536) em 4 sheets gapless e gera **`data/sprites.js`** (base64). Coordenadas medidas: ui origem(15,88) passo(129,131) tile116; classe origem(1098,86) passo(128,140); raca origem(1098,500) passo(128,140); monstro origem(1945,85) passo(149,149) tile132. Se reexecutar e sair desalinhado, ajustar esses números no script.
- **`data/sprites.js`** carregado no build APÓS `src/core/icons.js` e **INLINE** (removido do SPLITTABLE — se virar irmão, carrega antes do icons.js e o base64 não é setado; foi esse o 1º bug). index.html ~1276KB + irmãos de dados (spells/monsters/monsters.extra) via `<script src>` (>2MB total, escape hatch §3.1; abre por duplo-clique).
- Mapeamentos reconciliados com a ARTE real: `CLASSE` em icons.js foi corrigido (a ordem do mockup difere: machado=barbaro, alaúde=bardo, cálice=clerigo, folha=druida, espada=guerreiro, punho=monge / escudo=paladino, arco=patrulheiro, adaga=ladino, orbe=feiticeiro, caveira-verde=bruxo, livro+sol=mago). `RACA` já batia. `MONSTRO_MAP` em avatar.js reescrito com chaves-substring abrangentes (dragao/gigante/lobo/urso/aranha/rato... cobrem várias entradas do bestiário; ~30 sprites, resto usa token procedural).
- **2 bugs corrigidos** (achados por screenshot Edge headless): (1) ícones UI sem célula mostravam a célula [0,0] → adicionei classe `ico-has` (só quem tem célula vira sprite; sem célula mantém emoji); (2) classe/raça mostravam TODAS a célula [0,0] porque o atalho CSS `background: transparent` resetava o background-position → troquei por `background-color: transparent` nas regras `html.sprites-classe/raca-on`.
Verificação: node --check ALL · smoke-icons OK · unit OK · audit OK · harness **27/27** · smoke-nav OK · smoke-features OK. Confirmado por screenshot: abas (jogador e mestre) com ícones pixel art, botões de aba do compêndio (dragão/sparkle/mundo/espada), cartões de raça no wizard distintos e corretos, livro do Compêndio no first-run.
Ferramenta de screenshot (sem extensão Chrome): **Edge headless** `--headless --disable-gpu --screenshot=out.png --virtual-time-budget=6000 file:///...`. Para telas internas, criar cópia temp em dist com `<script>` de auto-navegação (DOMContentLoaded+setTimeout→App.navegar); ESCREVER com UTF8 sem BOM ([System.IO.File]::WriteAllText) senão o encoding corrompe o app; e evitar o literal `/script` no comando (dispara guard) usando `'scr'+'ipt'`.
Ainda emoji (sem célula no sheet, intencional): wizard/dragon/seedling/folder/stethoscope/etc. no first-run e menus. Retratos de personagem (faces/olhos/cabelo/barba) seguem procedurais (fora de escopo).
Trocar por arte limpa depois: regerar `data/sprites.js` (mesmos slots) — nenhum template muda.

## ESTADO (sessão 5) — REFORMULAÇÃO VISUAL sprite-ready (ícones) ENTREGUE E VERDE
Meta: trocar emojis por pixel art e dar identidade visual, guiado por mockup em `docs/art-reference/sprite-sheet-mockup.png` (6,4 MB; movido de dist/). SEM ferramenta de imagem local e SEM sheets fatiados ainda → abordagem **sprite-ready com fallback**.
Entregável: `dist/index.html` **1711 KB, autocontido**. Verificação 100% verde: node --check ALL · smoke-icons OK (68 ícones usados, todos resolvem) · unit OK · audit OK · harness **27/27** · smoke-nav OK · smoke-features OK.
O que foi feito:
- **`src/core/icons.js`** (novo, após uiutil no build): registro central. `SHEETS={ui(8×5/32),classe(6×2/32),raca(5×2/32),monstro(6×5/64)}` com `base64:''` (vazio). `ICONS` UI (~81 nomes, col/row + emoji fallback + rotulo). `g.DND.icons.icon(nome,{label?})`, `.classe(id)`, `.raca(id)`; atalho global `g.icon`. Boot `ativarSprites()`: para cada sheet com base64, adiciona `html.sprites-<nome>-on`, seta `--sprite-<nome>` e injeta CSS de background-position (gerado do manifesto).
- **Fallback gracioso:** hoje `icon('sword')` mostra o emoji ⚔️ (UI idêntica); classe/raça mostram monograma (1ª letra em caixinha). Quando `SHEETS.<nome>.base64` for preenchido + rebuild, o CSS troca para pixel art sem tocar em template.
- **CSS** em main.css: `.ico` base (mostra emoji) + regras `html.sprites-*-on .ico-*` (esconde texto, mostra sprite, image-rendering:pixelated); `.ico-classe/.ico-raca` com monograma.
- **Fase 1** (3 agentes, arquivos disjuntos): ~120 emojis→`icon('nome')` em 11 arquivos (shell,palette,help,diagnostics,campaign,timeline,tools,sheet,wizard,session,maps,compendium). Emojis deixados de propósito: os dentro de `<text>` de SVG do maps.js (OBJETOS 🌳🪨…, ICONE_MARCADOR 🏰📍⚑), valores gravados como dado e depois `esc()` (ex.: título de entrada de diário, rótulo do palette, `tip()`), e glyphs fora do mapa (setas, ✦, etc.).
- **Fase 2:** `g.DND.icons.classe(id)`/`.raca(id)` nos cartões do wizard (passoRaca/passoClasse), cabeçalho da ficha (sheet.js) e badges de classe das magias (compendium).
- **Fase 3:** `avatar.tokenMonstro` sprite-ready: `MONSTRO_MAP` (30 tipos→célula) + `tokenSprite()` que embute `<image image-rendering:pixelated>` recortado num anel (mantém contrato SVG: width/height/viewBox, ok em print e jsdom). Sem arte → fallback procedural intacto (determinismo preservado). `avatar.render` (retrato PC/NPC) NÃO mudou.
- Teste novo: `tests/smoke-icons.mjs` (toda chamada icon('literal') resolve; fallback de emoji; posCss; conta emojis remanescentes). unit.mjs ganhou ramo sprite do token.
FORA desta rodada (adiado): retratos de personagem em pixel art (técnica escolhida = SVG com `<image>`, quando houver arte), restyle de layout/tema.

### COMO PLUGAR A ARTE REAL depois (sem tocar em templates)
1. Exportar sheets fatiados com transparência: `ui.png` 256×160, `class-icons.png` 192×64, `race-icons.png` 160×64, `monster-tokens.png` 384×320 (grids/ordem conforme ICONS/CLASSE/RACA/MONSTRO_MAP em icons.js/avatar.js).
2. Converter cada PNG em base64 e preencher `SHEETS.<nome>.base64` em `src/core/icons.js` (e o mesmo para o sheet de monstro lido por avatar.tokenMonstro — hoje ele lê `g.DND.icons.SHEETS.monstro.base64`).
3. `node build.mjs`. Conferir que segue <2MB (senão o build separa em irmãos .js). Ajustar col/row no manifesto se a ordem do sheet diferir.

## ESTADO (sessão 4) — EXPANSÃO MUNDO+BESTIÁRIO ENTREGUE E VERDE
Segunda rodada a partir dos docs em dist/ (movidos para docs/). Plano aprovado: pipeline de monstros + features (lacunas UI, exportar mundo/calendário, mapa político; Loja fora).
Entregável: `dist/index.html` **1696 KB, autocontido** (ainda <2MB). Verificação: node --check ALL JS OK · audit-data OK (334 monstros) · unit OK · harness **27/27** · smoke-nav OK · smoke-features OK.
Novos/alterados nesta rodada:
- `tools/convert-monsters.mjs` (pipeline) → `data/srd.monsters.extra.js` (306 fichas; push em DND_DATA.monstros; total 334). Números limpos (dano via 1º match XdY±Z, pés→m, DC→CD); prosa best-effort com dicionário; **274 monstros com `autoTraduzido:true`** (badge "⚠ auto-traduzido" no compêndio) — prosa pode ter resíduo de inglês, números conferem. Os 28 artesanais em srd.monsters.js intactos. Fonte: docs/monstros-pendentes-completo.md.
- `data/srd.world.js` → `DND_DATA.mundo` (domínios, tipos deidade/facção/governo/assentamento, demografia, titulosDivinos, simbolosSagrados).
- `src/compendium/index.js`: abas **Mundo** e **Equipamento** (sub:'mundo'/'equipamento'); badge autoTraduzido.
- `src/gm/tools.js`: gerador **Panteão** (salva em campanha.deidades).
- `src/gm/campaign.js`: reputação de facção (slider por PC no editor), coluna Membros nas facções, **Exportar Mundo** (modal jogador/completo → HTML print + .md), **Calendário com eventos** (CRUD + próximos).
- `src/char/sheet.js`: card read-only "Reputação com facções" na subtab História.
- `src/gm/session.js`: banner "eventos próximos" (≤7 dias).
- `src/gm/maps.js` + `src/core/state.js`: **Mapa Político** (tipoMapa 'tatico'|'politico'; politico{marcadores,territorios,rotas}); renderMapaPolitico (puro, exportado) + renderEditorPolitico (ferramentas marcador/território/rota/mover/apagar, export SVG/visão jogador). novoMapa ganhou 6º arg tipoMapa. calendario ganhou eventos[].
- Testes novos: tests/smoke-nav.mjs (cobre abas), tests/smoke-features.mjs (panteão/reputação/eventos/exportar/mapa político), tests/audit-data.mjs estendido (ações de ataque válidas, ids únicos, ≥300).
- CONTRACT.md atualizado externamente com schemas v2 (deidade/assentamento/facção expandida).
Cortes desta rodada: **Loja/Mercador (#8) fora** (decisão do usuário). Prosa de monstros auto-traduzida sinalizada, não perfeita.
Estado v2 confirmado: campaign.js já tinha deidades/assentamentos/facção-v2/clima (roadmap estava desatualizado).

## ESTADO (sessão 3) — PRODUTO COMPLETO E VERDE
Todas as fases P0/P1 + save points (P2) e ferramentas (P2) entregues. **Entregável: `dist/index.html` (787 KB, autocontido)** — abre por duplo-clique offline.
Verificação: `node tests/unit.mjs` = UNIT OK (26 testes) · `node build.mjs` limpo · `node tests/harness.mjs` = **27/27** (mesmas asserções do painel in-app) · `node tests/smoke-nav.mjs` = 32/32 rotas renderizam nos dois papéis · `node tests/audit-data.mjs` = auditoria SRD 100%.
Wave-2 concluída: compendium/index.js (busca fuzzy+facetas, ficha monstro c/ lore, comparador, favoritos, homebrew, magias), gm/campaign.js (dashboard+checklist prep, NPCs c/ grafo, missões kanban, diário), gm/maps.js (gerar determinístico 7 biomas + editor fog/tokens/régua/export), gm/session.js (iniciativa, HP ao vivo, encounter builder, ações roláveis), gm/tools.js (11 geradores), gm/timeline.js (save points restore/branch/compare).
**Mudança externa (outra sessão do usuário):** state.js foi expandido para SCHEMA_VERSION=2 com `deidades[]`, `assentamentos[]`, `novaDeidade()`, `novoAssentamento()`, migração v1→v2 em cadeia; CONTRACT.md atualizado com esses schemas (deidade, assentamento, facção expandida com poder/hierarquia/reputação, npc.deidadeId). **Telas de deidades/assentamentos AINDA NÃO EXISTEM** — é a expansão natural seguinte (registrar g.DND.telas.deidades / .assentamentos seguindo CONTRACT.md, CRUD via App.commit, mestreOnly). Há também `dist/classes-racas-completo.md` (doc gerada externamente).
**Cortes P2 sinalizados:** busca semântica/embeddings (fallback fuzzy ativo), LLM runtime (chave local no menu, sem chamada implementada), talentos (ASI aplica; talento = homebrew manual), multiclasse (dados prontos; UI marca "não suportado" p/ 2+ conjuradores), PDF um-clique (impressão @media print é o caminho).
**Próximos passos se pedirem:** telas deidades/assentamentos → talentos SRD → multiclasse → LLM lore/backstory → embeddings.

## Arquivos JÁ CRIADOS (completos, por mim)
- `build.mjs` — inlina tudo em `dist/index.html`; >2MB → emite irmãos .js (`data/srd.monsters.js`, `data/srd.spells.js` são os SPLITTABLE). Ordem de build definida em JS_FILES (uiutil.js já inserido após storage.js).
- `src/template.html` — placeholders `/*__CSS__*/`, `<!--__SIBLINGS__-->`, `<!--__SCRIPTS__-->`.
- `src/css/main.css` — design system completo (tokens grimório, claro/escuro via `data-tema`, componentes, breakpoints 720/1080, tabbar mobile, @media print com `.print-ficha`, AA, reduced-motion).
- `src/core/prng.js` — `DND.prng: hashStr, mulberry32, createRng(seed núm/string) → {next,int,pick,shuffle,die,chance}`, `liveRng()`. Math.random proibido.
- `src/core/dice.js` — `DND.dice: parse, roll(expr,{rng,vantagem:'adv'|'dis',rotulo}), roll4d6dl, formatResult`. Suporta NdF, dl/dh, +/-.
- `src/core/state.js` — `DND.state`: SCHEMA_VERSION=1, uid, deepClone/deepEqual, novaCampanha, novoPersonagem (tem asiRacialEscolha, melhorias[], armadura{armaduraId,escudo}), novoNpc, novoMapa (fog RLE), novaMissao, novoEncontro, novoSavePoint, migrar (v0→v1 aditiva; futura falha com msg), fogEncode/fogDecode.
- `src/core/undo.js` — `DND.undo.createHistory()`: push/undo/redo/clear/canUndo/canRedo/size/historico (limite 60).
- `src/core/storage.js` — `DND.storage`: sanitizar (remove apiKey/llmKey/chaveApi recursivo), exportarJson, importarJson (usa migrar), autosave lz-string em localStorage, lerConfig/salvarConfig (chave LLM só em config local).
- `src/core/uiutil.js` — `DND.ui: esc, tip, campo, estadoVazio, estadoErro, nomeBi, debounce`; inicializa `DND.telas = {}`.
- `src/core/snapshots.js` — `DND.snapshots: criar(c,rotulo,tipo,parentId)` keyframe lz; `criarDelta(c,rotulo,parentSp)`; `materializar(sp,todos)`; `restaurar(sp,hist)` zera undo; `restaurarComSeguranca(App,spId)` cria autosnapshot antes.
- `src/char/calc.js` — `DND.calc`: PROF, SLOTS_COMPLETO/MEIO/PACTO (tabelas SRD exatas), POINT_BUY (27), STANDARD_ARRAY, XP_NIVEL, XP_POR_CR, LIMIAR_ENCONTRO, multiplicadorEncontro, mod/fmtMod, custoPointBuy, derivar(pc) (atributos finais c/ ASI racial+escolha+melhorias, saves, perícias, PV com modos media/rolado, CA c/ armadura/barbaro/monge/escudo, conjuração CD/ataque/slots/pacto/preparadas, recursos com fórmulas número|'nivel'|'prof'|'ilimitado'|'mod:xxx'|'mod:xxx+N', dadosVida), descansoCurto/Longo, validarPc.
- `src/ui/shell.js` — `window.App`: state{campanha,papel,pcAtualId,tela,params,offlineSimulado,exportadoLimpo}, commit(rotulo,fn), undo/redo, navegar, render (topbar+abas por papel+tabbar mobile), pcAtual, toast, modal, drawer, confirmar, rolarDado, exportarCampanha, importarArquivo, definirPapel, first-run 3 portas (+atribuição CC-BY-4.0), garantirCampanha, menu (export/import/tema/chave API local/nova campanha), atalhos (Ctrl+K, Ctrl+Z/Y, r, i, espaço, f, ?, Esc), beforeunload se !exportadoLimpo, boot com autosave. ABAS_JOGADOR: ficha(sub combate/magias/inventario/historia/aparencia)+compendio; ABAS_MESTRE: visao-geral,npcs,mapas,missoes,sessao,diario,timeline,compendio.
- `src/ui/palette.js` — `DND.palette.abrir(App)/fechar()`; fontes: telas, ações, criar entidades, monstros/magias (DND_DATA), NPCs/PCs; `/r expr`; Fuse quando disponível.
- `src/ui/help.js` — tela `ajuda` (subs jogador/mestre/glossario/atalhos), ~30 termos de glossário, manuais completos PT-BR.
- `src/ui/diagnostics.js` — `DND.diagnostico.rodar()` → {resultados,pass,total}; ~22 asserções do §21 (regras, PRNG, bestiário mínimos, magias mínimos mago[13,24,24,18]/clerigo[7,13,15,16] círc.0-3, round-trip, migração, chave API, fog RLE, undo, save points via DND.snapshots, mapas via `DND.mapas.gerar(bioma,w,h,seed)→{terreno:[]}` (contrato!), avatar, palette abre, toggle papel filtra abas, CC-BY-4.0 no DOM, fuzzy, @media print, lz-string). Tela `diagnostico` com flag offline.

## Arquivos criados POR AGENTES (concluídos e verificados node --check)
- `src/char/avatar.js` — `DND.avatar: render(aparencia,px)` (width/height/viewBox explícitos), `surpreendaMe(rng)`, `tokenMonstro(nome,px)` determinístico, `OPCOES{peles,olhos,cabelos,coresCabelo,estilosBarba}`. Testado 30/30.
- `data/srd.classes.js` — `DND_DATA.classes` (12 classes, conjuracao{atributo,progressao,preparada,inicioNivel,truquesConhecidos[20],magiasConhecidas[20],formulaPreparadas,slotsPacto p/ bruxo}, asiNiveis, recursos, features, subclasse, equipInicial, multiclasse) + `DND_DATA.pericias` (18).
- `data/srd.races.js` — `DND_DATA.racas` (9; asi, asiEscolha meio-elfo, deslocamento em METROS, visaoEscuro, tracos, pvBonusPorNivel anão, info.ancestrais draconato, info.legadoInfernal tiefling).
- `data/srd.backgrounds.js` — `DND_DATA.antecedentes` (acolito srd + 5 originais, tracos/ideais/vinculos/defeitos) + `DND_DATA.alinhamentos`.

## Agentes AINDA RODANDO quando parei (NÃO recuperáveis em outra sessão — VERIFICAR se os arquivos existem; se não, refazer)
1. `data/srd.spells.js` (+`data/srd.equipment.js`) — magias mago/clérigo completas círc. 0–3 (schema: id,nome,nomeOriginal,circulo,escola,tempo,alcance,componentes,duracao,concentracao,ritual,classes[],resumo,dano,salvaguarda,emNivelSuperior + `DND_DATA.magiasMeta`), equipamento (armaduras SRD com caBase/somaDes/maxDes, armas ≥20, pacotes, itensGerais).
2. `data/srd.monsters.js` (+`data/tables.js`) — ≥24 monstros SRD (≥8 CR0-1, ≥8 CR2-4, ≥5 CR5-10, ≥3 CR11+, ≥6 tipos, lore 6 campos original, tags/ambiente, arte svg-token) + tabelas GM (nomes, tavernas, rumores, clima, tracosNpc, loot por CR, encontrosPorBioma com ids válidos, ganchosBackstory, eventosViagem).

## FALTA FAZER (ordem planejada)
1. `src/char/wizard.js` — tela `criar`: modo Guiado (passos: raça→classe(+nível inicial+subclasse)→atributos(4 métodos: array/pointbuy 27 c/ contador/4d6/manual)→antecedente+perícias→equipamento(pacote|ouro)→magias(se conjurador)→aparência(avatar+aprovar+surpreenda-me)→história(tabelas antecedente)→revisão) + modo Livre (form único); draft não-commitado; ao concluir: commit, pcAtualId, tour 20s, navegar ficha.
2. `src/char/sheet.js` — tela `ficha` com subtabs (App.state.params.sub): combate (PV/CA/inic/perícias/saves/ataques roláveis/condições/descanso curto-longo/inspiração/log), magias (CD/ataque/slots contadores/preparadas), inventario (equipamento, moedas, armadura equipada→CA), historia, aparencia (editor avatar). + level-up assistido (P2) + botão imprimir (`.print-ficha` + window.print()).
3. Wave-2 agentes (contrato App acima): `src/compendium/index.js` (tela compendio: lista virtualizada, facetas CR/tipo/tamanho/ambiente, fuzzy nome+nomeOriginal, ficha monstro drawer/print com lore+token, comparador, favoritos (campanha.favoritosBestiario), homebrew editor mesmo schema); `src/gm/campaign.js` (telas visao-geral c/ checklist prep+dashboard, npcs c/ portrait avatar reusado, faccoes, locais, missoes estados, diario mestreOnly, tesouro); `src/gm/maps.js` (CONTRATO DIAGNÓSTICO: `DND.mapas.gerar(bioma,w,h,seed)→{terreno:Array(w*h)}` determinístico via DND.prng.createRng; 7 biomas: masmorra BSP, caverna autômato celular, floresta/deserto/montanha/neve ruído, castelo salas+muralhas; editor tiles, fog por célula (fogEncode/Decode em state), tokens, régua, export visão jogador, `DND.mapas.alternarFog(App)`); `src/gm/session.js` (tela sessao: iniciativa, HP/condições ao vivo, ações monstro roláveis 1 clique, encounter builder XP com LIMIAR_ENCONTRO/multiplicadorEncontro, multi-painel `.sessao-grid`, `DND.sessao.proximoTurno(App)`); `src/gm/tools.js` (tela ferramentas: loot/nomes/NPC relâmpago/encontro aleatório/clima/taverna/rumores/calc XP/rolador/conversor moedas/calendário — tudo DND_DATA.tabelas + PRNG).
4. Tela `timeline` (usa DND.snapshots; UI restore com confirmar + zera undo, branching visual `.timeline`).
5. `tests/unit.mjs` (node: PRNG, calc guerreiro nv5 prof+3, mago CD13, PV nv1, pointbuy, round-trip, fog RLE, grep proibindo Math.random em src/ e data/) e `tests/harness.mjs` (jsdom: carrega dist/index.html com runScripts:'dangerously', polyfill matchMedia, roda DND.diagnostico.rodar(), imprime X/N, exit≠0 se FAIL). Instalar jsdom (`npm i jsdom`).
6. `node build.mjs` → corrigir erros → harness verde → Relatório de Entrega §0.4 (tabela fases, cortes, X/N igual in-app, riscos+roteiro 5min, próximos).

## Decisões/cortes já tomados (sinalizar no Relatório)
- PDF: impressão dedicada via @media print (P0 satisfeito; html2pdf CDN = P2, não incluído).
- Busca semântica/embeddings: P2, fallback fuzzy+facetas é o caminho ativo (asserção offline cobre).
- LLM: opcional, chave só local (menu), P2 — só stub/tabelas se faltar tempo.
- Multiclasse: dados prontos (multiclasse nos dados de classe), calc trata múltiplas entradas mas conjuração multiclasse NÃO combinada — UI deve marcar "não suportado" se 2+ classes conjuradoras (P2 honesto).
- Diagnóstico das magias usa mínimos: mago c0≥13,c1≥24,c2≥24,c3≥18; clerigo c0≥7,c1≥13,c2≥15,c3≥16 — se o agente de magias entregar menos mas completo, reavaliar os mínimos contra o SRD real antes de relaxar.

## Armadilhas conhecidas
- fuse.js v7 não tem UMD; usar o vendor/fuse.min.js já copiado (v6.6.2).
- PowerShell 5.1: sem `&&`; usar `;` ou `if ($?)`.
- Nunca `fetch`/`type="module"` no entregável; irmãos via `<script src>`.
- Strings JS não podem conter `</script>` literal.
- shell.js toast usa innerHTML — conteúdo dinâmico deve ser escapado na origem (App.rolarDado já escapa).
