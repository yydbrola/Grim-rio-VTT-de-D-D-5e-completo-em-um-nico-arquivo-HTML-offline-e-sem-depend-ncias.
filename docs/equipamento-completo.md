# Equipamento — SRD 5.1

> Dados extraídos da [D&D 5e API](https://www.dnd5eapi.co) (SRD 5.1, CC-BY-4.0).
> Fonte local: `data/srd.equipment.js` — 80 itens implementados.

---

## Sumário

1. [Armaduras](#armaduras)
2. [Armas](#armas)
3. [Pacotes de Equipamento](#pacotes-de-equipamento)
4. [Itens Gerais](#itens-gerais)
5. [Equipamento Inicial por Classe](#equipamento-inicial-por-classe)
6. [Equipamento por Background](#equipamento-por-background)
7. [Itens Faltando (API vs Dataset)](#itens-faltando-api-vs-dataset)
8. [Lacunas de UI](#lacunas-de-ui)

---

# Armaduras

13 armaduras SRD implementadas (100% de cobertura).

| Nome | Nome Original | Tipo | CA Base | Força Min | Furtiv. | Preço | Peso |
|---|---|---|---|---|---|---|---|
| Acolchoada | Padded | Leve | 11 | — | Desvantagem | 5 po | 4 kg |
| Couro | Leather | Leve | 11 | — | — | 10 po | 5 kg |
| Couro Batido | Studded Leather | Leve | 12 | — | — | 45 po | 6,5 kg |
| Gibão de Peles | Hide | Média | 12 | — | — | 10 po | 6 kg |
| Camisão de Malha | Chain Shirt | Média | 13 | — | — | 50 po | 10 kg |
| Brunea | Scale Mail | Média | 14 | — | Desvantagem | 50 po | 22,5 kg |
| Peitoral | Breastplate | Média | 14 | — | — | 400 po | 10 kg |
| Meia-Armadura | Half Plate | Média | 15 | — | Desvantagem | 750 po | 20 kg |
| Cota de Aneis | Ring Mail | Pesada | 14 | — | Desvantagem | 30 po | 20 kg |
| Cota de Malha | Chain Mail | Pesada | 16 | For 13 | Desvantagem | 75 po | 27,5 kg |
| Cota de Talas | Splint | Pesada | 17 | For 15 | Desvantagem | 200 po | 30 kg |
| Placas | Plate | Pesada | 18 | For 15 | Desvantagem | 1.500 po | 32,5 kg |
| Escudo | Shield | Escudo | +2 | — | — | 10 po | 3 kg |

**Regras implementadas em `calc.js`:**
- Armadura leve: CA = 10 + Des + caBase
- Armadura média: CA = 10 + Des (máx 2) + caBase
- Armadura pesada: CA = 10 + caBase (ignora Des)
- Escudo: +2 na CA
- Sem armadura: 10 + Des (ou Defesa sem Armadura se bárbaro/monge)

---

# Armas

37 armas SRD implementadas (~95% de cobertura). **Faltam:** zarabatana (blowgun), rede (net).

## Simples Corpo a Corpo (10)

| Nome | Dano | Tipo Dano | Peso | Preço | Propriedades |
|---|---|---|---|---|---|
| Clava | 1d4 | Concussão | 1 kg | 1 pp | Leve |
| Adaga | 1d4 | Perfuração | 0,5 kg | 2 po | Leve, Arremesso (6 m/18 m) |
| Clava Grande | 1d8 | Concussão | 5 kg | 2 pp | Duas Mãos |
| Machadinha | 1d6 | Cortante | 1 kg | 5 po | Leve, Arremesso (6 m/18 m) |
| Azagaia | 1d6 | Perfuração | 1 kg | 5 pp | Arremesso (9 m/36 m) |
| Martelo Leve | 1d4 | Concussão | 1 kg | 2 po | Leve, Arremesso (6 m/18 m) |
| Maça | 1d6 | Concussão | 2 kg | 5 po | — |
| Bordão | 1d6/1d8 | Concussão | 2 kg | 2 pp | Versátil (1d8) |
| Foice | 1d4 | Cortante | 1 kg | 1 po | Leve |
| Lança | 1d6 | Perfuração | 1,5 kg | 1 po | Arremesso (6 m/18 m), Versátil (1d8) |

## Simples à Distância (4)

| Nome | Dano | Tipo Dano | Peso | Preço | Propriedades |
|---|---|---|---|---|---|
| Besta Leve | 1d8 | Perfuração | 2,5 kg | 25 po | Munição (24 m/96 m), Recarga, Duas Mãos |
| Dardo | 1d4 | Perfuração | 0,125 kg | 5 pc | Arremesso (6 m/18 m) |
| Arco Curto | 1d6 | Perfuração | 1 kg | 25 po | Munição (24 m/96 m), Duas Mãos |
| Funda | 1d4 | Concussão | 0 kg | 1 pc | Munição (9 m/36 m) |

## Marciais Corpo a Corpo (18)

| Nome | Dano | Tipo Dano | Peso | Preço | Propriedades |
|---|---|---|---|---|---|
| Machado de Batalha | 1d8 | Cortante | 2 kg | 10 po | Versátil (1d10) |
| Mangual | 1d8 | Concussão | 1 kg | 10 po | — |
| Glaive | 1d10 | Cortante | 3 kg | 20 po | Duas Mãos, Alcance |
| Machado Grande | 1d12 | Cortante | 3,5 kg | 30 po | Duas Mãos, Pesada |
| Espada Grande | 2d6 | Cortante | 3 kg | 50 po | Duas Mãos, Pesada |
| Alabarda | 1d10 | Cortante | 3 kg | 20 po | Duas Mãos, Alcance, Pesada |
| Lança de Cavalaria | 1d12 | Perfuração | 3 kg | 10 po | Alcance, Especial |
| Espada Longa | 1d8 | Cortante | 1,5 kg | 15 po | Versátil (1d10) |
| Malho | 2d6 | Concussão | 5 kg | 10 po | Duas Mãos, Pesada |
| Maça Estrela | 1d7 | Perfuração | 2 kg | 15 po | — |
| Pique | 1d10 | Perfuração | 9 kg | 5 po | Duas Mãos, Alcance, Pesada |
| Rapieira | 1d8 | Perfuração | 1 kg | 25 po | Finesse |
| Cimitarra | 1d6 | Cortante | 1,5 kg | 25 po | Finesse, Leve |
| Espada Curta | 1d6 | Perfuração | 1 kg | 10 po | Finesse, Leve |
| Tridente | 1d6 | Perfuração | 2 kg | 5 po | Arremesso (6 m/18 m), Versátil (1d8) |
| Picareta de Guerra | 1d8 | Perfuração | 1 kg | 5 po | Versátil (1d10) |
| Martelo de Guerra | 1d8 | Concussão | 1 kg | 15 po | Versátil (1d10) |
| Chicote | 1d4 | Cortante | 1,5 kg | 2 po | Finesse, Alcance |

## Marciais à Distância (4)

| Nome | Dano | Tipo Dano | Peso | Preço | Propriedades |
|---|---|---|---|---|---|
| Besta de Mão | 1d6 | Perfuração | 1,5 kg | 75 po | Munição (9 m/36 m), Leve, Recarga |
| Besta Pesada | 1d10 | Perfuração | 9 kg | 50 po | Munição (30 m/120 m), Pesada, Recarga, Duas Mãos |
| Arco Longo | 1d8 | Perfuração | 1 kg | 50 po | Munição (45 m/180 m), Duas Mãos, Pesada |

---

# Pacotes de Equipamento

7 pacotes SRD implementados (100% de cobertura).

| Nome | Nome Original | Preço | Conteúdo |
|---|---|---|---|
| Pacote de Aventureiro | Explorer's Pack | 10 po | Mochila, saco de dormir, corda de cânhamo (15 m), rações (5 dias), cantil, caixa de fogo, tocha (10), mapa |
| Pacote de Explorador de Masmorras | Dungeoneer's Pack | 12 po | Mochila, pé de cabra, martelo, piton (10), tocha (10), caixa de fogo, rações (10 dias), cantil, corda de cânhamo (15 m) |
| Pacote de Sacerdote | Priest's Pack | 19 po | Mochila, cobertor, vela (10), caixa de fogo, almofada de esmolas, incenso, água benta, rações (2 dias), cantil |
| Pacote de Estudioso | Scholar's Pack | 40 po | Mochila, livro de conhecimento, tinta, pena de tinta, pergaminho (10), saco de areia, faca pequena |
| Pacote de Assaltante | Burglar's Pack | 16 po | Mochila, saco de componentes, corda de seda (15 m), sino (5), ferramentas de ladrão, martelo, piton (10), lamparina, caixa de fogo, rações (2 dias), cantil |
| Pacote de Diplomata | Diplomat's Pack | 39 po | Estojo de mapas/pergaminhos, vela (5), tinta, pena de tinta, papel (5), perfume (frasco), selo de lacre, sabão |
| Pacote de Artista | Entertainer's Pack | 40 po | Mochila, cobertor, fantasia (2), vela (5), cantil, kit de maquiagem, caixa de fogo, instrumento musical |

---

# Itens Gerais

23 itens gerais implementados (~20% do total SRD).

| Nome | Preço | Peso | Descrição |
|---|---|---|---|
| Tocha | 1 pc | 0,5 kg | Queima 1 hora, luz 6 m |
| Corda de Cânhamo (15 m) | 1 po | 5 kg | PV 2, CD 17 para romper |
| Corda de Seda (15 m) | 10 po | 2,5 kg | PV 2, CD 17 para romper |
| Poção de Cura | 50 po | 0,25 kg | Recupera 2d4+2 PV |
| Símbolo Sagrado (amuleto) | 5 po | 0,5 kg | Foco divino |
| Foco Arcano (cristal) | 10 po | 0,5 kg | Foco arcano |
| Ferramentas de Ladrão | 25 po | 0,5 kg | Lima, gazuas, etc. |
| Mochila | 2 po | 2,5 kg | 15 kg / 0,03 m³ |
| Saco de Dormir | 1 po | 3,5 kg | — |
| Rações de Viagem (1 dia) | 5 pp | 1 kg | Carne seca, frutas secas |
| Cantil | 2 pp | 2,5 kg | ~2L de água |
| Lanterna Coberta | 5 po | 1 kg | Óleo 6 h, luz 9 m |
| Óleo (frasco) | 1 pp | 0,5 kg | +5 dano fogo |
| Caixa de Fogo | 5 pp | 0,5 kg | Pederneira, aço, isca |
| Pé de Cabra | 2 po | 2,5 kg | Vantagem em Força |
| Martelo | 1 po | 1,5 kg | — |
| Piton | 5 pc | 0,125 kg | Ancorar corda |
| Kit de Curandeiro | 5 po | 1,5 kg | 10 usos |
| Água Benta (frasco) | 25 po | 0,5 kg | 2d6 radiante |
| Grilhões | 2 po | 3 kg | CD 20 Destreza/Força |
| Espelho de Aço | 5 po | 0,25 kg | — |
| Vela | 1 pc | 0 kg | 1 h, luz 1,5 m |
| Flechas (20) | 1 po | 0,5 kg | Munição para arco |
| Virotes (20) | 1 po | 0,75 kg | Munição para besta |

---

# Equipamento Inicial por Classe

## Bárbaro
- (a) Machado grande ou (b) arma marcial corpo a corpo
- (a) 2 machadinhas ou (b) arma simples
- Pacote de aventureiro + 4 azagaias
- **Ouro alternativo:** 2d4 × 10 po

## Bardo
- (a) Rapieira, espada longa ou (b) arma simples
- (a) Pacote de diplomata ou (b) pacote de artista
- (a) Alaude ou (b) qualquer instrumento musical
- Armadura de couro + adaga
- **Ouro alternativo:** 5d4 × 10 po

## Bruxo
- (a) Besta leve + 20 virotes ou (b) arma simples
- (a) Bolsa de componentes ou (b) foco arcano
- (a) Pacote de aventureiro ou (b) pacote de estudioso
- Armadura de couro + arma simples + 2 adagas
- **Ouro alternativo:** 4d4 × 10 po

## Clérigo
- (a) Maça ou (b) martelo de guerra
- (a) Brunea, (b) couro ou (c) cota de malha
- (a) Besta leve + 20 virotes ou (b) arma simples
- (a) Pacote de sacerdote ou (b) pacote de aventureiro
- Escudo + símbolo sagrado
- **Ouro alternativo:** 5d4 × 10 po

## Druida
- (a) Escudo de madeira ou (b) arma simples
- (a) Cimitarra ou (b) arma simples corpo a corpo
- Armadura de couro + pacote de aventureiro + foco druídico
- **Ouro alternativo:** 2d4 × 10 po

## Feiticeiro
- (a) Besta leve + 20 virotes ou (b) arma simples
- (a) Bolsa de componentes ou (b) foco arcano
- (a) Pacote de aventureiro ou (b) pacote de explorador de masmorras
- 2 adagas
- **Ouro alternativo:** 3d4 × 10 po

## Guerreiro
- (a) Cota de malha ou (b) couro + arco longo + 20 flechas
- (a) Arma marcial + escudo ou (b) 2 armas marciais
- (a) Besta leve + 20 virotes ou (b) 2 machadinhas
- (a) Pacote de aventureiro ou (b) pacote de explorador de masmorras
- **Ouro alternativo:** 5d4 × 10 po

## Ladino
- (a) Rapieira ou (b) espada curta
- (a) Arco curto + 20 flechas ou (b) espada curta
- (a) Pacote de assaltante, (b) pacote de aventureiro ou (c) pacote de explorador de masmorras
- Armadura de couro + 2 adagas + ferramentas de ladrão
- **Ouro alternativo:** 4d4 × 10 po

## Mago
- (a) Bordão ou (b) adaga
- (a) Bolsa de componentes ou (b) foco arcano
- (a) Pacote de estudioso ou (b) pacote de aventureiro
- Grimório
- **Ouro alternativo:** 4d4 × 10 po

## Monge
- (a) Espada curta ou (b) arma simples
- (a) Pacote de aventureiro ou (b) pacote de explorador de masmorras
- 10 dardos
- **Ouro alternativo:** 5d4 po

## Paladino
- (a) Arma marcial + escudo ou (b) 2 armas marciais
- (a) 5 azagaias ou (b) arma simples corpo a corpo
- (a) Pacote de sacerdote ou (b) pacote de aventureiro
- Cota de malha + símbolo sagrado
- **Ouro alternativo:** 5d4 × 10 po

## Patrulheiro
- (a) Brunes ou (b) armadura de couro
- (a) 2 espadas curtas ou (b) 2 armas simples corpo a corpo
- (a) Pacote de aventureiro ou (b) pacote de explorador de masmorras
- Arco longo + aljava + 20 flechas
- **Ouro alternativo:** 5d4 × 10 po

---

# Equipamento por Background

## Acolito
- Símbolo sagrado, livro de orações/roda de orações, 5 varetas de incenso, vestes religiosas, roupas comuns, 15 po

## Soldado
- Insígnia da unidade, troféu de batalha, baralho/dados, roupas comuns, 10 po

## Criminoso
- Pé de cabra, roupas escuras com capuz, 15 po

## Sábio
- Frasco de tinta e pena, faca pequena, carta de colega, roupas comuns, 10 po

## Artesão
- Ferramentas de artesão, amostra de trabalho, carta de recomendação, roupas de viajante, 15 po

## Forasteiro
- Cajado de viagem, armadilha de caça, lembrança, roupas de viajante, 10 po

---

# Itens Faltando (API vs Dataset)

## Armas (2)

| Item | Categoria | Preço | Dano |
|---|---|---|---|
| Zarabatana (Blowgun) | Marcial à distância | 10 po | 1 perfuração |
| Rede (Net) | Marcial à distância | 1 po | Especial (imobilizar) |

## Equipamento de Aventura (~80 itens faltando)

### Focos e Símbolos
| Item | Preço | Peso |
|---|---|---|
| Bolsa de Componentes (Component Pouch) | 25 po | 1 kg |
| Orbe (Foco Arcano) | 20 po | 1,5 kg |
| Bastão (Foco Arcano) | 5 po | 2 kg |
| Cajado (Foco Arcano) | 5 po | 2 kg |
| Varinha (Foco Arcano) | 10 po | 0,5 kg |
| Emblema (Símbolo Sagrado) | 5 po | — |
| Relicário (Símbolo Sagrado) | 5 po | 1 kg |
| Visgo (Foco Druídico) | 1 po | — |
| Totem (Foco Druídico) | 1 po | — |
| Cajado de Madeira (Foco Druídico) | 5 po | 2 kg |
| Varinha de Teixo (Foco Druídico) | 10 po | 0,5 kg |

### Vestimentas
| Item | Preço | Peso |
|---|---|---|
| Roupas Comuns | 5 pp | 1,5 kg |
| Traje de Fantasia | 5 po | 2 kg |
| Traje Fino | 15 po | 3 kg |
| Roupas de Viajante | 2 po | 2 kg |
| Vestes | 1 po | 2 kg |

### Kit de Sobrevivência/Aventura
| Item | Preço | Peso |
|---|---|---|
| Kit de Alpinista | 25 po | 5 kg |
| Kit de Disfarce | 25 po | 1,5 kg |
| Kit de Falsificação | 15 po | 2,5 kg |
| Kit de Herbalismo | 5 po | 1,5 kg |
| Kit de Cozinha (Mess Kit) | 2 pp | 0,5 kg |
| Kit de Venenos | 50 po | 1 kg |
| Kit de Maquiagem | 5 po | 0,5 kg |
| Lupa | 100 po | — |
| Luneta | 1.000 po | 0,5 kg |
| Ampulheta | 25 po | 0,5 kg |
| Balança de Mercador | 5 po | 1,5 kg |

### Ferramentas
| Item | Preço | Peso |
|---|---|---|
| Ferramentas de Ferreiro | 20 po | 4 kg |
| Ferramentas de Cuteleiro | 10 po | 2,5 kg |
| Ferramentas de Carpinteiro | 8 po | 3 kg |
| Ferramentas de Cartógrafo | 15 po | 3 kg |
| Ferramentas de Sapateiro | 5 po | 2,5 kg |
| Ferramentas de Cozinheiro | 1 po | 4 kg |
| Ferramentas de Vidreiro | 30 po | 2,5 kg |
| Ferramentas de Joalheiro | 25 po | 1 kg |
| Ferramentas de Coureiro | 5 po | 2,5 kg |
| Ferramentas de Pedreiro | 10 po | 4 kg |
| Ferramentas de Navegação | 25 po | 1 kg |
| Ferramentas de Pintor | 10 po | 2,5 kg |
| Ferramentas de Oleiro | 10 po | 1,5 kg |
| Ferramentas de Funileiro | 50 po | 5 kg |
| Ferramentas de Tecelão | 1 po | 2,5 kg |
| Ferramentas de Entalhador | 1 po | 2,5 kg |
| Ferramentas de Veneno | 50 po | 1 kg |

### Instrumentos Musicais
| Item | Preço | Peso |
|---|---|---|
| Gaita de Foles | 30 po | 3 kg |
| Tambor | 6 po | 1,5 kg |
| Dulcimer | 25 po | 5 kg |
| Flauta | 2 po | 0,5 kg |
| Corno | 3 po | 1 kg |
| Alaude | 35 po | 1 kg |
| Lira | 30 po | 1 kg |
| Flauta de Pã | 12 po | 1 kg |
| Charamela | 2 po | 0,5 kg |
| Viola | 30 po | 0,5 kg |
| Flauta de Bisel | 1 po | 0,5 kg |

### Conjuntos de Jogo
| Item | Preço | Peso |
|---|---|---|
| Conjunto de Dados | 1 pp | — |
| Conjunto de Cartas | 5 pp | — |

### Montarias e Animais
| Item | Preço | Velocidade |
|---|---|---|
| Camelo | 50 po | 15 m |
| Elefante | 200 po | 12 m |
| Cavalo de Montaria | 75 po | 18 m |
| Cavalo de Carga | 50 po | 12 m |
| Burro/Mula | 8 po | 12 m |
| Pônei | 30 po | 12 m |
| Mastim | 25 po | 12 m |

### Veículos Terrestres
| Item | Preço |
|---|---|
| Biga | 250 po |
| Carroça | 15 po |
| Carruagem | 100 po |
| Carrão | 35 po |
| Treno | 20 po |

### Veículos Aquáticos
| Item | Preço |
|---|---|
| Galera | 30.000 po |
| Drakkar | 10.000 po |
| Baleeira | 50 po |
| Navio à Vela | 10.000 po |
| Navio de Guerra | 25.000 po |

### Selas e Arreios
| Item | Preço | Peso |
|---|---|---|
| Sela Exótica | 60 po | 20 kg |
| Sela Militar | 20 po | 15 kg |
| Sela de Carga | 5 po | 7,5 kg |
| Sela de Montaria | 10 po | 12,5 kg |
| Alforge | 4 po | 4 kg |
| Freio e Bridão | 2 po | 0,5 kg |
| Estábulo (1 dia) | 5 pp | — |
| Forragem (1 dia) | 5 pc | 5 kg |

### Diversos
| Item | Preço | Peso |
|---|---|---|
| Ácido (frasco) | 25 po | 0,5 kg |
| Fogo de Alquimista (frasco) | 50 po | 0,5 kg |
| Antitoxina (frasco) | 50 po | — |
| Balde | 5 pc | 1 kg |
| Bacia | 1 pp | 1,5 kg |
| Barri | 2 po | 35 kg |
| Cobertor | 5 pp | 1,5 kg |
| Corrente (3 m) | 5 po | 5 kg |
| Escalda | 1 pp | 1 kg |
| Esferas de Metal (1000) | 1 po | 1 kg |
| Estojo de Mapas | 1 po | 0,5 kg |
| Estojo de Pergaminhos | 1 po | 0,5 kg |
| Estojo de Virotes | 1 po | 0,5 kg |
| Fecho | 10 po | 0,5 kg |
| Frasco/Caneca | 2 pc | 0,5 kg |
| Giz (1 peça) | 1 pc | — |
| Lanterna (comum) | 5 pp | 0,5 kg |
| Livro | 25 po | 2,5 kg |
| Marreta | 2 po | 5 kg |
| Mao de Ferro (Grappling Hook) | 2 po | 2 kg |
| Pa | 2 po | 2,5 kg |
| Papel (1 folha) | 2 pp | — |
| Pedra de Amolar | 1 pc | 0,5 kg |
| Pergaminho (1 folha) | 1 pp | — |
| Picareta de Minerador | 2 po | 5 kg |
| Píton | 5 pc | 0,125 kg |
| Rede de Caça (Hunting Trap) | 5 po | 12,5 kg |
| Saco | 1 pc | 0,25 kg |
| Sabão | 2 pc | — |
| Sino | 1 po | — |
| Tenda para 2 pessoas | 2 po | 10 kg |
| Tinteiro | 2 pp | — |
| Vara (3 m) | 5 pc | 3,5 kg |
| Apito | 5 pc | — |

---

# Lacunas de UI

1. **❌ Sem compêndio de equipamento** — O compêndio atual (`src/compendium/index.js`) só cobre monstros e magias. Não há busca, listagem ou ficha de itens.

2. **❌ Sem loja integrada** — O wizard de personagem oferece "comprar com ouro", mas não há interface de loja/mercador para gastar o ouro. O usuário adiciona itens manualmente via campo de texto.

3. **❌ Sem cálculo de carga** — Pesos dos itens são armazenados mas não utilizados para calcular encumbramento (carga máxima).

4. **⚠️ Modelo de estado genérico** — `pc.equipamento` armazena `[{nome, qtd, peso?, notas?}]` sem referência a IDs do SRD, dificultando validação e integração com futuras features.

5. **⚠️ Backgrounds usam texto livre** — Itens de background são strings descritivas, não referências a IDs do `srd.equipment.js`.

---

# Resumo de Cobertura

| Categoria | Implementado | API SRD | % Coberto |
|---|---|---|---|
| Armaduras | 13 | 13 | **100%** |
| Armas | 37 | 39 | **95%** |
| Pacotes | 7 | 7 | **100%** |
| Itens Gerais | 23 | ~101+ | **~23%** |
| Ferramentas | 0 | 17 | **0%** |
| Instrumentos | 0 | 11 | **0%** |
| Montarias | 0 | 8 | **0%** |
| Veículos | 0 | 10 | **0%** |
| Selas/Arreios | 0 | 7 | **0%** |
| **Total** | **80** | **~213+** | **~38%** |
