# Contrato de integração — módulos do Grimório (dnd-vtt)

Todo módulo de tela segue estas regras. Leia antes de escrever qualquer arquivo.

## Formato de arquivo
- JS clássico (NÃO módulo ES; sem import/export/fetch), padrão:
```js
(function (g) {
  'use strict';
  g.DND = g.DND || {};
  // lógica pura (geradores etc.) AQUI — deve funcionar em Node (sem document)
  if (typeof document === 'undefined') return; // telas só abaixo desta linha
  g.DND.telas = g.DND.telas || {};
  g.DND.telas.MINHA_TELA = { titulo: '...', render(el, App) { ... } };
})(typeof window !== 'undefined' ? window : globalThis);
```
- PROIBIDO: `Math.random` (use `g.DND.prng`), a sequência literal `</script>` em strings (use `<\/script>` se precisar), `fetch`, `type="module"`, dependências externas.
- Todo conteúdo dinâmico interpolado em HTML passa por `esc()`.
- PT-BR em toda a UI. Rode `node --check` até zero erros.

## API global disponível (já carregada antes do seu módulo)
### window.App (shell)
- `App.state` → `{ campanha, papel: 'jogador'|'mestre', pcAtualId, tela, params, offlineSimulado }`
- `App.commit(rotulo, fn)` → mutação com undo: `fn(campanha)` muda o estado; o shell registra histórico, autosave e re-renderiza. **TODA mutação da campanha passa por commit.** Nunca mute `App.state.campanha` fora de commit (exceto leituras).
- `App.navegar(tela, params)` — re-renderiza; leia `App.state.params` no render.
- `App.toast(msgHtml, tipo?)` tipo ∈ '', 'ok', 'erro', 'dado'. Escape você mesmo o dinâmico.
- `App.modal(html, onMount?)`, `App.fecharModal()`
- `App.drawer(titulo, html, onMount?)`, `App.fecharDrawer()`
- `App.confirmar(titulo, msg, onOk, rotuloOk?)` — para toda ação destrutiva.
- `App.rolarDado(expr, {vantagem:'adv'|'dis'|null, rotulo})` → toast animado + log.
- `App.pcAtual()` → PC selecionado ou null.

### Utilitários
- `g.DND.ui`: `esc(s)`, `tip(texto)` (tooltip "?"), `campo(rotulo, inputHtml, ajuda?, tooltip?)`, `estadoVazio(icone, titulo, texto, ctaHtml?)`, `estadoErro(msg, retryHtml?)`, `nomeBi(obj)` → "Esqueleto (Skeleton)", `debounce(fn, ms)`.
- `g.DND.prng`: `createRng(seed)` (número OU string) → `{next(), int(min,max), pick(arr), shuffle(arr), die(faces), chance(p), seed}`; `liveRng()` para rolagens ao vivo.
- `g.DND.dice`: `roll(expr, {rng?, vantagem?})` → `{total, detalhes}`; `formatResult(r)`.
- `g.DND.calc`: `XP_POR_CR` (mapa '1/4'→50...), `LIMIAR_ENCONTRO[nivel-1] = [facil,medio,dificil,mortal]`, `multiplicadorEncontro(n)`, `mod(v)`, `fmtMod(m)`, `derivar(pc)` → ficha calculada `{atributos,mods,prof,saves,pericias,pvMax,ca,iniciativa,conjuracao,...}`.
- `g.DND.state`: `uid(prefixo)`, `deepClone(o)`, `novoNpc()`, `novoMapa(nome,bioma,w,h,seed)`, `novaMissao()`, `novoEncontro()`, `fogEncode(arr)→RLE`, `fogDecode(rle,len)→arr` (1=oculto, 0=revelado).
- `g.DND.avatar`: `render(aparencia, px)` → SVG string; `surpreendaMe(rng)` → aparencia; `tokenMonstro(nome, px)` → SVG determinístico; `OPCOES`.
- `g.DND.snapshots`: `criar(campanha, rotulo, tipo, parentId)` → savePoint; `restaurarComSeguranca(App, spId)` → bool (cria backup, restaura, ZERA undo — chame App.render() e toast depois).

### Dados (g.DND_DATA)
- `monstros[]`: `{id, nome, nomeOriginal, tipo, tamanho, alinhamento, ca, caTexto, pv, pvFormula, deslocamento, atributos{for..car}, salvaguardas{}, pericias{}, vulnerabilidades[], resistencias[], imunidadesDano[], imunidadesCondicao[], sentidos, idiomas, cr:'1/4', xp, habilidades[{nome,resumo}], acoes[{nome, tipo:'ataque'|'especial', bonus?, alcance?, acerto?, dano?, tipoDano?, recarga?, resumo?, salvaguarda?}], acoesLendarias[], lore{descricao, ecologia, comportamento, taticas, ganchos[], fraseMestre}, tags[], ambiente[], arte{tipoImagem,seed}}`
- `magias[]`, `equipamento{armaduras,armas,pacotes,itensGerais}`, `tabelas{nomes{cultura:{masc,fem,familia}}, tavernas{nomes,pratos,bebidas,clientela}, rumores[], clima{temperado,deserto,neve,costa}, tracosNpc[], manias[], objetivos[], segredos[], loot{'0-4':{moedas,itens},...}, encontrosPorBioma{bioma:{'1-4':[ids],...}}, ganchosBackstory[], eventosViagem[]}`
- `pericias[]`, `classes{}`, `racas[]`, `antecedentes[]`, `alinhamentos[]`.

### Modelo de campanha (mutar via App.commit)
`campanha = { schemaVersion, id, meta{nome, premissa, sessaoAtual, calendario{dia,mes,ano,notas}}, personagens[], npcs[], deidades[], faccoes[], assentamentos[], locais[], mapas[], missoes[], encontros[], bestiarioHomebrew[], tesouro[], diario[], savePoints[], favoritosBestiario[], prepChecklist{pcs,npcs,local,missao,encontro} }`
- `deidade` (state.novaDeidade): `{id, nome, titulos, alinhamento, dominios[], tipo:'deus maior'|'deus menor'|'semideus'|'heroi divino', simbolo, descricao, areas, dogmas, clero, aliados[], rivais[], mestreOnly}`
- `assentamento` (state.novoAssentamento): `{id, nome, tipo:'vila'|'cidade'|..., localId, descricao, governo{tipo, liderId, corpoGovernante[]}, demografia{populacao, racas{}}, economia{moeda, recursos[], guildas[]}, religiao{deidadePrincipal, templos[]}, defesa{guarda, milicia, muralhas}, locaisImportantes[], ganchos[], notas, mestreOnly}`
- `npc` (state.novoNpc): `{id, nome, papel, faccaoId, deidadeId, localId, aparencia (schema do PC.aparencia ou null), statBlock{ca,pv,deslocamento,ataque}, relacoes[], segredos, notasVoz, notas, mestreOnly}`
- Facção expandida: `{id, nome, objetivo, atitude, tipo:'guilda'|'culto'|..., poder{influencia(0-100), recursos:'pobre'|'modesto'|'rico'|'imenso', alcance:'local'|'regional'|'continental'|'planetario'}, hierarquia[{nome,ordem}], reputacao{'pcId':valor}, deidadeId, localBaseId, notas}`
- `mapa` (state.novoMapa): `{id, nome, bioma, grid{largura,altura,tamanhoCelula}, seed, camadas{terreno (array w*h de códigos ou null), objetos[{x,y,tipo}], tokens[{id,x,y,refTipo:'pc'|'npc'|'monstro',refId,rotulo,cor}], fog (RLE ou null), desenhos[{pontos,cor}]}, reveladoParaJogador}`
- `missao`: `{id, titulo, descricao, estado:'disponivel'|'ativa'|'concluida'|'falha', objetivos[{texto,feito}], pistas[], ramificacoes, recompensa, localId, mestreOnly}`
- `encontro` (state.novoEncontro): `{id, nome, mapaId, round, ativo, turnoIdx, combatentes[{id, nome, tipo:'pc'|'npc'|'monstro', refId, iniciativa, pv, pvMax, pvTemp, ca, condicoes[], concentracao, notas}], log[]}`

## Papel Jogador vs Mestre (§2)
Telas de mestre: se `App.state.papel === 'jogador'`, renderize `estadoVazio` com aviso "visão do mestre" — sem dados sensíveis. Campos `mestreOnly` NUNCA aparecem para o jogador nem em handouts/exports de visão do jogador.

## Design
Classes CSS prontas: `.card .card-titulo .btn .btn-primary .btn-sm .btn-danger .btn-ghost .badge .badge-acento .badge-cond .grid-2/3/4 .linha .coluna .estado-vazio .estado-erro .tabela .statblock .subtipo .linha-stat .pv-barra .drawer .modal .atributo-caixa .iniciativa-item(.ativo) .sessao-grid .sessao-mapa .mapa-wrap .mapa-canvas-wrap .mapa-toolbar .paleta-tiles .timeline .timeline-item(.branch) .opcao-cartao .tabbar-mobile .so-imprimir .nao-imprimir .print-rodape`. Alvos ≥44px já garantidos pelos componentes. Estados vazio/erro SEMPRE tratados.
