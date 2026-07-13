# Mundo: Religião, Guildas e Governos — Referência

> Dados de referência para construção de mundo (homebrew).
> Fontes: SRD 5.1 (Domínios Divinos), DMG (tipos de governo), D&D 5e API.

---

## Sumário

1. [Religião e Deidades](#religi%C3%A3o-e-deidades)
2. [Facções e Guildas](#fac%C3%A7%C3%B5es-e-guildas)
3. [Governos e Assentamentos](#governos-e-assentamentos)
4. [Estruturas de Dados (campanha)](#estruturas-de-dados-campanha)

---

## Religião e Deidades

### Domínios Divinos (SRD 5.1)

Os domínios abaixo são os disponíveis no SRD para Clérigos. Cada divindade pode conceder um ou mais domínios.

| Domínio | Descrição | Habilidade Concedida |
|---|---|---|
| **Vida** | Cura e preservação | Conjurador de cura aprimorada |
| **Luz** | Fogo, luz, revelação | Truque de luz adicional |
| **Guerra** | Combate, conquista | Proficiência em armas marciais + CA |
| **Natureza** | Animais, plantas, elementos | Truque de druida + proficiência |
| **Tempestade** | Clima, trovão, raio | Prof. em armas marciais + dano elemental |
| **Enganação** | Ilusão, engano | Vantagem em Furtividade |
| **Conhecimento** | Sabedoria, erudição | Duas proficiências em idiomas/perícias |
| **Forja** | Artesanato, metalurgia | Bônus em armaduras/armas |

### Tipos de Divindade

| Tipo | Descrição |
|---|---|
| **Deus Maior** | Divindade de amplo poder, adorada em múltiplas regiões. Possui clero organizado, templos e dogmas estabelecidos. |
| **Deus Menor** | Divindade de poder limitado a um aspecto ou região específica. Pode ser um deus local ou de um único domínio. |
| **Semideus** | Entidade com poderes divinos limitados, geralmente filha de um deus maior e um mortal. |
| **Herói Divino** | Mortal elevado à divindade após feitos lendários. Culto local, sem clero formal. |

### Atributos de uma Divindade

- **Nome** — Como é conhecida
- **Títulos** — Epítetos ("Senhor da Guerra", "Mãe dos Mares")
- **Alinhamento** — Br, Nm, LB, etc.
- **Domínios** — Um ou mais da lista SRD acima
- **Símbolo Sagrado** — Objeto ou ícone que a representa
- **Áreas de Influência** — Guerra, justiça, amor, conhecimento, etc.
- **Dogmas** — O que seus seguidores acreditam e praticam
- **Clero** — Como é adorado, rituais, vestimentas, hierarquia religiosa

---

## Facções e Guildas

### Tipos de Facção

| Tipo | Descrição | Exemplo |
|---|---|---|
| **Guilda** | Associação profissional que regula um ofício | Guildas de ferreiros, mercadores, ladrões |
| **Culto** | Grupo religioso secreto ou marginalizado | Culto a um deus proibido, seita apocalíptica |
| **Casa Nobre** | Família aristocrática com poder político e econômico | Casa real, linhagem nobre |
| **Templo** | Organização religiosa estabelecida | Templo de Kiri-Jolith, Igreja da Luz |
| **Ordem** | Irmandade com propósito específico | Ordem dos Cavaleiros, Ordem Arcanista |
| **Exército** | Força militar organizada | Guarda da cidade, Legião Imperial |
| **Governo** | Entidade política administradora | Senado, Conselho dos Anciões |
| **Seita** | Facção dissidente dentro de outra maior | Seita herege dentro de um templo |

### Poder e Influência

| Métrica | Valores |
|---|---|
| **Influência** | 0–100 (0 = irrelevante, 100 = onipresente) |
| **Recursos** | Pobre, Modesto, Rico, Imenso |
| **Alcance** | Local, Regional, Continental, Planetário |

### Hierarquia

Postos dentro da facção, do mais baixo ao mais alto. Cada facção define seus próprios títulos.

---

## Governos e Assentamentos

### Tipos de Governo

| Tipo | Descrição |
|---|---|
| **Monarquia** | Governo por um monarca hereditário (rei/rainha). |
| **Oligarquia** | Governo por um pequeno grupo de elite (mercadores, nobres). |
| **Teocracia** | Governo religioso — líderes do clero governam. |
| **Democracia** | Governo pelo povo ou seus representantes eleitos. |
| **Ditadura** | Governo por um único líder sem restrições legais. |
| **Anarquia** | Ausência de governo organizado. |
| **Conselho** | Governo por um grupo de representantes (conselho de anciões, senado). |
| **Feudalismo** | Sistema hierárquico de suseranos e vassalos. |
| **Magocracia** | Governo por magos ou usuários de magia. |
| **Tribal** | Governo por chefe tribal ou conselho de clãs. |

### Tipos de Assentamento

| Tipo | População (típica) | Descrição |
|---|---|---|
| **Acampamento** | 10–100 | Grupo nômade ou temporário |
| **Aldeia** | 50–500 | Pequena comunidade agrícola |
| **Vila** | 200–2.000 | Mercado local, alguns ofícios |
| **Cidade** | 2.000–20.000 | Comércio, guildas, governo organizado |
| **Metrópole** | 20.000+ | Grande centro populacional e político |
| **Fortaleza** | 200–2.000 | Assentamento fortificado, guarnição |
| **Templo-Cidade** | 500–5.000 | Cidade governada por uma ordem religiosa |

### Demografia

Composição racial típica de um assentamento (exemplo):

| Raça | % Típica | Notas |
|---|---|---|
| Humanos | 50–80% | Maioria na maioria dos assentamentos |
| Anões | 5–15% | Comum em cidades com mineração |
| Elfos | 5–15% | Comum em florestas ou cidades grandes |
| Halflings | 5–10% | Assentamentos agrícolas |
| Gnomos | 2–8% | Cidades com ofícios/tinker |
| Meio-Elfos | 1–5% | Assentamentos cosmopolitas |
| Meio-Orcs | 1–5% | Fronteiras, portos |
| Outros | 1–10% | Dragonatos, tieflings, etc. |

---

## Estruturas de Dados (campanha)

As entidades abaixo foram implementadas no modelo de campanha (`state.js`, schema v2) e na UI (`campaign.js`).

### Deidade

```javascript
{
  id: 'dea_xxx',
  nome: 'Kiri-Jolith',
  titulos: 'Deus da Guerra, Senhor das Batalhas',
  alinhamento: 'LB',
  dominios: ['Guerra', 'Vida'],
  tipo: 'deus maior',        // deus maior | deus menor | semideus | heroi divino
  simbolo: 'Caveira de lobo com chamas',
  descricao: '...',
  areas: 'Guerra, justiça, honra',
  dogmas: '...',
  clero: '...',
  aliados: ['dea_yyy'],
  rivais: ['dea_zzz'],
  mestreOnly: true,
}
```

### Facção (expandida)

```javascript
{
  id: 'fac_xxx',
  nome: 'Guilda das Sombras',
  objetivo: 'Controlar o contrabando do porto',
  atitude: 'neutra',          // aliada | neutra | hostil
  tipo: 'guilda',             // guilda | culto | casa nobre | templo | ordem | exercito | governo | seita
  poder: {
    influencia: 50,           // 0-100
    recursos: 'modesto',      // pobre | modesto | rico | imenso
    alcance: 'local',         // local | regional | continental | planetario
  },
  hierarquia: [
    { nome: 'Mestre da Sombra' },
    { nome: 'Mão da Sombra' },
  ],
  reputacao: { 'pc_xxx': 15 },
  deidadeId: null,            // referência a deidade patrona
  localBaseId: 'loc_xxx',     // referência a local (QG)
  notas: '',
}
```

### Assentamento

```javascript
{
  id: 'set_xxx',
  nome: 'Vila de Pedravau',
  tipo: 'vila',               // acampamento | aldeia | vila | cidade | metropole | fortaleza | templo-cidade
  localId: 'loc_xxx',         // referência a local (mapa)
  descricao: '...',
  governo: {
    tipo: 'monarquia',        // monarquia | oligarquia | teocracia | democracia | ditadura | anarquia | conselho | feudalismo | magocracia | tribal
    liderId: 'npc_xxx',       // referência a NPC/PC líder
    corpoGovernante: [],      // IDs de NPCs no conselho
  },
  demografia: {
    populacao: '1500',
    racas: { humanos: 60, anoes: 15, elfos: 10, halflings: 10 },
  },
  economia: {
    moeda: 'PO',
    recursos: ['minério', 'madeira'],
    guildas: ['fac_xxx'],     // IDs de facções
  },
  religiao: {
    deidadePrincipal: 'dea_xxx',
    templos: ['dea_xxx'],
  },
  defesa: {
    guarda: '50 guardas',
    milicia: '200 em guerra',
    muralhas: false,
  },
  locaisImportantes: ['Taverna do Veado', 'Templo da Luz'],
  ganchos: ['Conflito entre mineradores e a guilda local'],
  notas: '',
  mestreOnly: true,
}
```

---

## Mudanças no Schema

| Versão | Mudanças |
|---|---|
| v1 (original) | Estrutura inicial do projeto |
| v2 | `deidades[]`, `assentamentos[]` adicionados; `npc.deidadeId`; facção expandida com `tipo`, `poder`, `hierarquia`, `reputacao`, `deidadeId`, `localBaseId` |

Migração de v1→v2 é automática e aditiva (preenche arrays vazios para campos ausentes).
