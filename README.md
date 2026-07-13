# ⟡ Grimório

**Uma mesa virtual (VTT) de D&D 5e completa em um único arquivo HTML — offline, sem servidor e sem dependências.**

> Construída como um experimento de **orquestração de múltiplos modelos de IA** — especificada, arquitetada e validada por mim, com o código gerado por diferentes modelos Claude conforme a etapa. Detalhes em [Como foi construído](#-como-foi-construído--orquestração-multi-modelo).

Abra o `dist/index.html` com um duplo-clique e pronto: fichas, compêndio, mapas, combate e a campanha inteira funcionam **100% no navegador**, sem instalar nada e sem conexão. Tudo em **português do Brasil**.

---

## O que é

O Grimório reúne, num só arquivo, o que um mestre e seus jogadores precisam numa campanha de D&D 5e:

- **Personagens** — criação guiada passo a passo (ou modo livre), gerador de personagem aleatório completo, level-up assistido, ficha jogável e impressão em PDF.
- **Compêndio** — **334 monstros** e **152 magias** (SRD 5.1), com busca fuzzy, comparador e homebrew.
- **Mapas** — editor **tático** (geração procedural em 7 biomas, névoa de guerra, tokens, régua) e **político** (marcadores, territórios, rotas).
- **Modo Sessão** — rastreador de iniciativa e combate ao vivo: HP, condições com duração, dano em área, concentração.
- **Roteiro** — editor visual de campanha por **nós** (grafo narrativo) que compila a história em Markdown.
- **Ferramentas do mestre** — NPCs (com grafo de relações), facções, reinos, locais, deidades, missões, calendário e diário — **todos interligados** por um registro de entidades navegável.
- **IA opcional** — geração de prosa (aparência/voz/segredos de NPC, ganchos de missão, recap de sessão), com a chave guardada só localmente e **nunca** incluída nos exports.

Salvamento local automático, save/carregamento em um arquivo JSON (`grimorio-save`), undo/redo e save points.

> **In English:** Grimório is a complete D&D 5e virtual tabletop in a single offline HTML file — character sheets, a 334-monster/152-spell SRD compendium, tactical & political map editors, a live combat tracker, a node-based campaign editor, and interconnected GM tools. Zero dependencies, works entirely offline.

## Números do projeto

| | |
|---|---|
| Classes / Raças / Antecedentes | 12 / 9 / 6 |
| Subclasses | 32 |
| Monstros (SRD) | 334 |
| Magias | 152 |
| Perícias / Biomas de mapa | 18 / 7 |
| Tamanho do app | ~1,3 MB (arquivo único, autocontido) |
| Código-fonte modular | ~17.900 linhas (compiladas em 1 HTML) |
| Testes | 64 asserções de Quality Gate + 7 suítes, todas verdes |

## 🧠 Como foi construído — orquestração multi-modelo

Este projeto é um experimento de **orquestração de agentes de IA**. Não foi digitado do zero no sentido tradicional — foi **especificado, delegado, validado e curado** por mim, usando modelos diferentes para etapas diferentes do processo.

| Etapa | Modelo | Entregou |
|---|---|---|
| **PRD & Arquitetura** | Fable | Fluxo, regras de negócio, schema versionado, ordem de build modular fase-a-fase |
| **Código estrutural** | Opus 4.8 | Matemática 5e (rolagem, atributos, CD), geração procedural de mapas (BSP, autômato celular, ruído), busca fuzzy (Fuse.js), grafo do roteiro |
| **Design & conteúdo** | Sonnet 5 | Design system "Grimório Brutalista" (UI/UX) + redação de lore (monstros, magias, classes SRD, equipamento) |
| **Texto em massa** | Haiku | Lore estendida do bestiário, tabelas de mundo, nomes, tavernas, rumores, clima, loot, ganchos |
| **Refinamento visual** | Claude Design | Consistência dos tokens de design, ajustes de layout e responsividade |

**Minha contribuição:**

- **Arquitetura do sistema** — o que cada módulo faz, como se relacionam e a ordem de construção.
- **Domínio de D&D 5e** — 12 classes, 32 subclasses, tabelas SRD exatas, sistema de rolagem determinístico (PRNG, sem `Math.random`).
- **Direção visual** — o estilo brutalista (pergaminho + tinta sépia, cantos retos, sombras duras) foi decisão estética 100% minha.
- **Quality Assurance** — 64 asserções de Quality Gate + 7 suítes de teste automatizadas; cada módulo testado, quebrado, corrigido e aprovado manualmente.

## Como usar

Basta abrir o arquivo pronto:

```
dist/index.html   →  duplo-clique (qualquer navegador moderno)
```

Nada de servidor, `npm install` ou internet. Os dados ficam no seu navegador (localStorage) e você pode exportar/importar sua campanha a qualquer momento pelo menu **💾 Salvar / Carregar**.

## Desenvolvimento

O `dist/index.html` é **gerado** a partir de fontes modulares — não edite o HTML final à mão.

```bash
npm install        # instala apenas jsdom (para os testes)
node build.mjs     # concatena src/ + data/ + css em dist/index.html
node tests/harness.mjs   # Quality Gate (as mesmas asserções do painel de Diagnóstico)
```

Suíte de testes (todos em Node, sem navegador):

```bash
node tests/unit.mjs           # regras 5e, PRNG, migração de schema
node tests/audit-data.mjs     # integridade dos dados SRD
node tests/smoke-nav.mjs      # renderiza todas as telas nos dois papéis
node tests/smoke-editors.mjs  # abre todos os editores sem exceção
node tests/smoke-features.mjs # fluxos de features (combate, integração, save…)
node tests/smoke-icons.mjs    # ícones resolvem
```

Restrições de arquitetura: **um único arquivo** (< 2 MB), **sem `fetch`**, **sem `type="module"`** e **sem `Math.random`** (PRNG determinístico). Bibliotecas externas (`fuse.js`, `lz-string`) ficam embutidas em `vendor/`.

## Estrutura

```
build.mjs            # monta o dist/index.html
src/core/            # estado, dados, dados-de-jogo (state, dice, prng, storage, entidades…)
src/char/            # criação de personagem, ficha, cálculos 5e
src/gm/              # ferramentas do mestre (campanha, mapas, sessão, roteiro, timeline)
src/compendium/      # compêndio SRD
src/ui/              # shell, navegação, paleta de comandos, diagnóstico
src/css/main.css     # design system (tema claro/escuro)
data/                # conteúdo SRD (classes, raças, magias, monstros, equipamento…)
tests/               # Quality Gate + smokes (jsdom)
dist/index.html      # ← o app (entregável, versionado)
```

## Licença e créditos

- **Código:** [MIT](LICENSE) © 2026 Yvens Yan.
- **Conteúdo de jogo:** baseado no **SRD 5.1** da Wizards of the Coast, sob **[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)**. A atribuição aparece dentro do app.

D&D e Dungeons & Dragons são marcas da Wizards of the Coast. Este é um projeto independente, não afiliado nem endossado pela WotC.
