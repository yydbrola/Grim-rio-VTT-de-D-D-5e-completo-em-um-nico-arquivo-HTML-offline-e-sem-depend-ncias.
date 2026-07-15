# ⟡ Grimório — Mesa Virtual de D&D 5e

**Um experimento de orquestração multi-modelo:** 334 monstros, 319 magias e 75 Quality Gates — tudo compilado em **um único arquivo HTML offline, sem servidor e sem dependências.**

<p>
  <img alt="Código-fonte" src="https://img.shields.io/badge/código--fonte-~20.268_linhas-6e675e">
  <img alt="Módulos JS" src="https://img.shields.io/badge/módulos_JS-37-8a5a2b">
  <img alt="Monstros" src="https://img.shields.io/badge/monstros-334-9e2a2b">
  <img alt="Magias" src="https://img.shields.io/badge/magias-319-b3862b">
  <img alt="Quality Gate" src="https://img.shields.io/badge/Quality_Gate-75%2F75-2e7d32">
  <img alt="Schema" src="https://img.shields.io/badge/schema-v6-555555">
  <img alt="Offline" src="https://img.shields.io/badge/offline-100%25-2e7d32">
  <img alt="Licença" src="https://img.shields.io/badge/licença-MIT_+_CC--BY--4.0-informational">
</p>

> Especificado, arquitetado, delegado e validado por mim — com o código gerado por **modelos Claude diferentes conforme a etapa**. O detalhamento está em [Como foi construído](#-como-foi-construído--orquestração-multi-modelo), que é o coração deste projeto.

Abra o `dist/index.html` com um duplo-clique e pronto: fichas, compêndio, mapas, combate e a campanha inteira funcionam **100% no navegador**, sem instalar nada e sem conexão. Tudo em **português do Brasil**.

---

## Números do projeto

| | |
|---|---|
| Linhas no app compilado (`dist/index.html`) | **17.733** (1,4 MB, arquivo único) |
| Linhas de código-fonte modular | **~20.268** (`src/` + `data/` + `tests/` + `tools/`) |
| Módulos JS próprios | **37** (28 em `src/` + 9 em `data/`) |
| Classes / Subclasses | **12 / 32** |
| Raças / Antecedentes / Perícias | 9 / 6 / 18 |
| Monstros (SRD) | **334** (60 curados + 274 auto-traduzidos) |
| Magias | **319** (SRD completo, círculos 0–9) |
| Subclasses | **105** |
| Biomas de mapa | **7** |
| Quality Gate | **75 asserções — todas verdes** |
| Testes | **7 suítes** (harness · unit · audit · 4 smokes) |
| Schema versionado | **v6** (6 migrações aditivas, v0 → v6) |
| Dependências em runtime | **zero** (Fuse.js + LZ-String embutidas) |

---

## 🧠 Como foi construído — orquestração multi-modelo

Este é o diferencial do projeto. O Grimório **não foi programado do zero** no sentido tradicional — ele foi **especificado, delegado, validado e curado** por mim, usando **modelos de IA diferentes para etapas diferentes** do processo. Orquestrar cinco modelos, cada um no que faz melhor, e costurar tudo numa arquitetura coerente e testada foi o trabalho de engenharia central aqui.

### O workflow

| Etapa | Modelo | O que entregou |
|---|---|---|
| **PRD & Arquitetura** | **Fable** | Fluxo do produto, regras de negócio, schema versionado e a **ordem de build modular fase-a-fase** para evitar quebras |
| **Código estrutural** | **Opus 4.8 (max)** | Matemática 5e (rolagem, CD, atributos), **geração procedural de mapas** (BSP, autômato celular, ruído), busca fuzzy (Fuse.js), estrutura HTML e o **grafo do roteiro** |
| **Design & conteúdo** | **Sonnet 5** | Design system **"Grimório Brutalista"** + UI/UX + pesquisa e redação de lore (334 monstros, 319 magias, classes SRD, equipamento) |
| **Texto em massa** | **Haiku** | Lore estendida do bestiário auto-traduzido (274 monstros), tabelas de mundo, nomes, tavernas, rumores, clima, loot e ganchos |
| **Refinamento visual** | **Claude Design** | Consistência dos tokens de design, ajustes de layout e responsividade |

### Minha contribuição

- **Arquitetura do sistema** — o que cada um dos 37 módulos faz, como se relacionam e a ordem exata de construção que mantém o build íntegro.
- **Domínio de D&D 5e** — 12 classes, 32 subclasses, tabelas SRD exatas e um sistema de rolagem **determinístico** (PRNG próprio, **sem `Math.random`**).
- **Direção visual** — o estilo brutalista (pergaminho + tinta sépia, cantos retos, sombras duras) foi **decisão estética 100% minha**.
- **Quality Assurance** — **75 asserções de Quality Gate + 7 suítes de teste** automatizadas, todas verdes.
- **Validação** — cada módulo foi testado, quebrado, corrigido e aprovado manualmente antes de entrar no build.

> A habilidade em jogo não é digitar código — é **decompor um sistema complexo, escolher o modelo certo para cada parte, integrar as entregas e garantir que o todo funciona.**

---

## Funcionalidades

- **Personagens** — criação guiada passo a passo (ou modo livre), gerador de personagem aleatório completo, level-up assistido, ficha jogável e impressão em PDF.
- **Bestiário** — **334 monstros** (SRD 5.1) com busca fuzzy, comparador e homebrew.
- **Magias** — **319 magias** (SRD completo, círculos 0–9) organizadas por círculo, com filtros por classe e escola.
- **Mapas** — editor **tático**: geração procedural em 7 biomas, névoa de guerra, tokens e régua.
- **Campanha** — painel em dashboard, NPCs (com grafo de relações), facções, reinos, locais, deidades, missões, calendário e diário — **todos interligados** por um registro de entidades navegável.
- **Roteiro** — editor visual de campanha por **nós** (grafo narrativo) que compila a história em Markdown.
- **Sessão** — rastreador de iniciativa e combate ao vivo: HP, condições com duração, dano em área, testes de concentração roláveis, testes contra a morte.
- **Rolagem** — motor de dados determinístico com rolagem rápida, vantagem/desvantagem e histórico.
- **Persistência** — salvamento local automático, save/carregamento em um arquivo JSON (`grimorio-save`) e undo/redo ilimitado.
- **IA narrativa (opcional)** — geração de prosa (aparência/voz/segredos de NPC, ganchos de missão, recap de sessão) e uma **aventura inicial completa**, com a chave guardada só localmente e **nunca** incluída nos exports.

> **In English:** Grimório is a complete D&D 5e virtual tabletop in a single offline HTML file — character sheets, a 334-monster / 319-spell SRD compendium, a tactical map editor, a live combat tracker, a node-based campaign editor, and interconnected GM tools. Built as a **multi-model AI orchestration experiment**. Zero dependencies, works entirely offline.

---

## Como usar

Basta abrir o arquivo pronto:

```
dist/index.html   →  duplo-clique (qualquer navegador moderno)
```

Nada de servidor, `npm install` ou internet. Os dados ficam no seu navegador (localStorage) e você pode exportar/importar sua campanha a qualquer momento pelo menu **💾 Salvar / Carregar**.

> **Nota de distribuição:** com o conteúdo completo (SRD + sprites + fonte Cinzel embutida), o build passou do teto de 2 MB e o compilador divide automaticamente os blocos de dados em arquivos `.js` irmãos (`sprites.js`, `srd.monsters*.js`, `srd.spells*.js`). Para distribuir, copie a pasta `dist/` inteira — continua 100% offline, sem servidor.

---

## Desenvolvimento

O `dist/index.html` é **gerado** a partir de fontes modulares — não edite o HTML final à mão.

```bash
npm install        # instala apenas jsdom (para os testes)
npm run build      # concatena src/ + data/ + css em dist/index.html
npm test           # roda o Quality Gate + as 7 suítes
```

Ou rodando cada etapa direto:

```bash
node build.mjs                # monta o dist/index.html
node tests/harness.mjs        # Quality Gate (as mesmas asserções do painel de Diagnóstico)
node tests/unit.mjs           # regras 5e, PRNG, migração de schema
node tests/audit-data.mjs     # integridade dos dados SRD
node tests/smoke-nav.mjs      # renderiza todas as telas nos dois papéis
node tests/smoke-editors.mjs  # abre todos os editores sem exceção
node tests/smoke-features.mjs # fluxos de features (combate, integração, save, aventura…)
node tests/smoke-icons.mjs    # ícones resolvem
```

Restrições de arquitetura: **autocontido e offline** (HTML < 2 MB; acima disso o build divide dados em `.js` irmãos carregados por `<script src>` local), **sem `fetch`**, **sem `type="module"`** e **sem `Math.random`** (PRNG determinístico). Bibliotecas externas (`fuse.js`, `lz-string`) ficam embutidas em `vendor/`; a fonte de títulos **Cinzel** (SIL OFL) vai embutida como data URI (`src/css/fonts.css`, gerado por `tools/extrair-fontes.mjs`).

---

## Estrutura

```
build.mjs            # monta o dist/index.html a partir das fontes
src/core/            # estado, dados de jogo, PRNG, storage, registro de entidades
src/char/            # criação de personagem, ficha, cálculos 5e
src/gm/              # ferramentas do mestre (campanha, mapas, sessão, roteiro, aventura)
src/compendium/      # compêndio SRD (monstros + magias)
src/ai/              # camada de IA narrativa opcional
src/ui/              # shell, navegação, paleta de comandos, diagnóstico
src/css/main.css     # design system "Grimório Brutalista" (tema claro/escuro)
data/                # conteúdo SRD (classes, raças, magias, monstros, equipamento, tabelas)
tests/               # Quality Gate + smokes (jsdom, sem navegador)
dist/index.html      # ← o app (entregável, versionado)
```

---

## Licença e créditos

- **Código:** [MIT](LICENSE) © 2026 Yvens Yan.
- **Conteúdo de jogo:** baseado no **SRD 5.1** da Wizards of the Coast, sob **[CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/)**. A atribuição aparece dentro do app.

D&D e Dungeons & Dragons são marcas da Wizards of the Coast. Este é um projeto independente, não afiliado nem endossado pela WotC.
