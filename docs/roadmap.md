# Roadmap de Funcionalidades — Mundo, Facções e Campanha

## Ideias para expansão do dnd-vtt

> Prioridades baseadas no que já existe, relevância para o mestre e
> esforço de implementação.

---

## Alta Prioridade

### 1. Compêndio "Mundo"

Nova aba no compêndio (ao lado de Monstros e Magias) com dados de
referência de construção de mundo:
- Tipos de governo (monarquia, teocracia, magocracia, etc.)
- Domínios divinos (Vida, Guerra, Conhecimento...)
- Tipos de assentamento com população típica
- Tipos de facção/guilda
- Tabelas de demografia racial

**Por que:** Os dados existem em `dist/world-ref.md` mas não na UI.
O padrão de abas já existe em `compendium/index.js`.

**Arquivos:** `src/compendium/index.js` (+1 aba), `data/srd.world.js`
(opcional, dados de referência)

---

### 2. Visualizar Membros da Facção

Na seção de facções da Visão Geral, mostrar NPCs vinculados a cada
facção (similar como locais mostram NPCs).

**Por que:** Hoje só dá pra ver a badge `🏳️ NomeDaFacção` no card do
NPC, mas não o inverso — quem pertence a cada facção.

**Arquivos:** `src/gm/campaign.js` (seção faccoesHtml, adicionar coluna
de NPCs vinculados)

---

### 3. Reputação com Facções na Ficha do PC

Mostrar o campo `reputacao['pc_xxx']` na aba de inventário ou história
do personagem.

**Por que:** O campo já existe no modelo de facção desde a schema v2,
mas não há UI para visualizá-lo ou editá-lo.

**Arquivos:** `src/char/sheet.js`, `src/gm/campaign.js`
(editorFaccao — slider de reputação por PC)

---

## Média Prioridade

### 4. Gerador de Panteão

Ferramenta na aba Ferramentas ( `tools.js` ) que gera N divindades
aleatórias com:
- Nome e títulos (das tabelas de nomes)
- Domínios sorteados (1-3)
- Alinhamento
- Relações (aliados/rivais com outras deidades geradas)
- Símbolo sagrado descritivo

**Por que:** Segue o padrão dos geradores existentes (nomes, tavernas,
clima). Útil para mestres começando uma campanha sem panteão definido.

**Arquivos:** `src/gm/tools.js`, `data/tables.js` (novas tabelas de
símbolos, títulos divinos)

---

### 5. Exportar Mundo

Função que compila deidades, facções, assentamentos e NPCs-chave em
um documento markdown ou HTML imprimível para compartilhar com
jogadores.

**Por que:** Mestre cria o mundo na ferramenta, mas não tem como
entregar uma versão limpa pros jogadores sem copiar manualmente.

**Arquivos:** `src/gm/campaign.js` (novo botão "Exportar mundo"),
`src/ui/palette.js` (atalho na paleta de comandos)

---

### 6. Mapa Político (Overland)

Novo tipo de mapa no sistema de mapas (`mapas.js`) para mundo aberto,
com:
- Marcadores de assentamentos (posições x,y)
- Territórios de facções (polígonos)
- Rotas entre assentamentos
- Diferente do mapa procedural de masmorras (grid de tiles)

**Por que:** O sistema atual é ótimo para masmorras, mas não para
campanhas sandbox com exploração de mundo.

**Arquivos:** `src/gm/maps.js`, `src/core/state.js` (novo bioma
'mundo' ou novo tipo de mapa)

---

### 7. Calendário com Eventos Religiosos

Expandir o calendário da campanha para suportar:
- Feriados e festivais religiosos vinculados a deidades
- Eventos recorrentes (colheita, equinócio)
- Alertas na sessão sobre eventos próximos

**Por que:** O calendário já existe na Visão Geral, mas sem eventos.
Dá profundidade ao panteão criado pelo mestre.

**Arquivos:** `src/gm/campaign.js` (calendário expandido),
`src/core/state.js` (campanha.meta.calendario.eventos)

---

## Baixa Prioridade (P3)

### 8. Loja / Mercador

Interface de compra e venda vinculada a assentamentos:
- Catálogo de itens disponíveis (baseado no tipo e economia do
assentamento)
- Preços modificados por oferta/demanda
- Integração com o wizard de personagem (comprar com ouro inicial)
- Integração com moedas do inventário

**Por que:** Completaria o ciclo de economia, mas exige integração
com `wizard.js`, `sheet.js` e `srd.equipment.js`.

**Arquivos:** `src/ui/loja.js` (nova tela), `src/char/wizard.js`,
`src/char/sheet.js`

---

### 9. Sistema de Clima

Gerador de clima diário por bioma/assentamento:
- Temperatura, precipitação, vento
- Efeitos mecânicos (desvantagem em Percepção com chuva forte, etc.)
- Baseado nas tabelas de clima em `tables.js`

**Por que:** As tabelas já existem (`data/tables.js`), mas não há
UI para gerar clima na sessão.

**Arquivos:** `src/gm/tools.js` (novo gerador), `src/gm/session.js`
(indicador de clima na sessão)

---

### 10. Compêndio de Equipamento

Aba no compêndio para listar e buscar armas, armaduras e itens
gerais (similar ao que já existe para monstros e magias).

**Por que:** Os dados existem em `srd.equipment.js` (80 itens),
mas não há UI de busca — o jogador só vê equipamento no wizard
e no inventário.

**Arquivos:** `src/compendium/index.js` (+1 aba, +1 função
renderEquipamento)

---

## Resumo de Esforço

| # | Ideia | Esforço | Impacto |
|---|---|---|---|
| 1 | Compêndio Mundo | ⭐⭐ | Alto |
| 2 | Membros da Facção | ⭐ | Médio |
| 3 | Reputação na Ficha | ⭐⭐ | Médio |
| 4 | Gerador de Panteão | ⭐⭐ | Alto |
| 5 | Exportar Mundo | ⭐⭐⭐ | Alto |
| 6 | Mapa Político | ⭐⭐⭐⭐ | Muito Alto |
| 7 | Calendário com Eventos | ⭐⭐ | Médio |
| 8 | Loja/Mercador | ⭐⭐⭐⭐ | Alto |
| 9 | Sistema de Clima | ⭐⭐ | Baixo |
| 10 | Compêndio Equipamento | ⭐⭐⭐ | Médio |
