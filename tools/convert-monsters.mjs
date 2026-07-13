/*
 * convert-monsters.mjs — Pipeline de ingestão do bestiário SRD.
 * Lê docs/monstros-pendentes-completo.md (306 fichas, números da D&D 5e API,
 * texto meio-traduzido) e emite data/srd.monsters.extra.js no schema exato do
 * projeto, com limpeza de dano/unidades/prosa e lore por categoria (§13/§23).
 *
 * NÃO altera data/srd.monsters.js (os 28 artesanais permanecem intactos).
 * Uso: node tools/convert-monsters.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'docs', 'monstros-pendentes-completo.md');
const OUT = path.join(ROOT, 'data', 'srd.monsters.extra.js');

// ---------- utilidades ----------
function slug(s) {
  return String(s).toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
const ATRIB_MAP = { forca: 'for', 'for': 'for', destreza: 'des', des: 'des', constituicao: 'con', con: 'con', inteligencia: 'int', int: 'int', sabedoria: 'sab', sab: 'sab', carisma: 'car', car: 'car' };
// nomes de perícia (slug) → id usado no projeto
const PERICIA_MAP = {
  acrobacia: 'acrobacia', 'adestrar-animais': 'adestrar-animais', adestramento: 'adestrar-animais',
  'lidar-com-animais': 'adestrar-animais', arcanismo: 'arcanismo', atletismo: 'atletismo',
  atuacao: 'atuacao', enganacao: 'enganacao', furtividade: 'furtividade', historia: 'historia',
  intimidacao: 'intimidacao', intuicao: 'intuicao', investigacao: 'investigacao', medicina: 'medicina',
  natureza: 'natureza', percepcao: 'percepcao', persuasao: 'persuasao', prestidigitacao: 'prestidigitacao',
  religiao: 'religiao', sobrevivencia: 'sobrevivencia',
};
const TIPOS_VALIDOS = new Set(['aberracao', 'humanoide', 'dragao', 'elemental', 'monstruosidade', 'constructo', 'besta', 'planta', 'corrupto', 'gosma', 'fada', 'gigante', 'celestial', 'morto-vivo', 'enxame']);
function normalizaTipo(t) {
  const s = slug(t);
  if (s.startsWith('swarm') || s.includes('enxame')) return 'enxame';
  if (TIPOS_VALIDOS.has(s)) return s;
  // acentos: aberração→aberracao, dragão→dragao já cobertos por slug
  return s || 'monstruosidade';
}

// ---------- conversão de unidades (pés → metros) ----------
const FEET_M = { 5: '1,5', 10: '3', 15: '4,5', 20: '6', 25: '7,5', 30: '9', 40: '12', 50: '15', 60: '18', 90: '27', 100: '30', 120: '36', 150: '45', 200: '60', 300: '90' };
function pesParaMetros(txt) {
  if (!txt) return txt;
  let out = String(txt);
  // "60-foot", "60 foot", "60 feet", "60 pés"
  out = out.replace(/(\d+)[ -]?(?:foot|feet|ft|pés|pes|pé|pe)\b/gi, (m, n) => {
    const v = FEET_M[+n] != null ? FEET_M[+n] : String(Math.round(+n * 0.3 * 2) / 2).replace('.', ',');
    return v + ' m';
  });
  out = out.replace(/\b1 mile\b/gi, '1,5 km').replace(/\bmiles\b/gi, 'km');
  return out;
}

// ---------- limpeza de prosa meio-inglês ----------
const DICIONARIO = [
  [/\bO monstro pode\b/g, 'O monstro pode'],
  [/\bbreathe air and water\b/gi, 'respirar ar e água'],
  [/\bIf the (\w+) fails a teste de resistência, ele can choose to succeed instead\.?/gi, 'Se $1 falhar num teste de resistência, pode optar por passar.'],
  [/\bIf the dragon fails a teste de resistência, ele can choose to succeed instead\.?/gi, 'Se o dragão falhar num teste de resistência, pode optar por passar.'],
  [/\bLegendary Resistance\b/gi, 'Resistência Lendária'],
  [/\bMagic Resistance\b/gi, 'Resistência à Magia'],
  [/\bO monstro faz\b/g, 'O monstro faz'],
  [/\bEle then makes\b/gi, 'Em seguida faz'],
  [/\bele then makes\b/gi, 'em seguida faz'],
  [/\bthree attacks\b/gi, 'três ataques'],
  [/\btwo attacks\b/gi, 'dois ataques'],
  [/\bone with its bite and two with its claws\b/gi, 'uma de mordida e duas de garra'],
  [/\bmakes (\w+) (\w+) attacks?\b/gi, 'faz $1 ataques de $2'],
  [/\buse its Frightful Presence\b/gi, 'usar sua Presença Amedrontadora'],
  [/\bFrightful Presence\b/gi, 'Presença Amedrontadora'],
  [/\bThe (\w+) exhales\b/gi, 'O $1 expele'],
  [/\bin a (\d[\d,.]* m) line that is ([\d,.]+ m) wide\b/gi, 'numa linha de $1 de comprimento e $2 de largura'],
  [/\bEach creature in that line must make a\b/gi, 'Cada criatura na linha deve fazer um'],
  [/\bEach creature\b/gi, 'Cada criatura'],
  [/\btaking (\d+) \(([^)]+)\) (\w+) damage on a failed save, or half as much damage on a sucessoful one\.?/gi, 'sofrendo $1 ($2) de dano de $3 se falhar, ou metade se passar.'],
  [/\bon a failed save\b/gi, 'se falhar'],
  [/\bon a sucessoful one\b/gi, 'se passar'],
  [/\bon a sucesso\b/gi, 'se passar'],
  [/\bmust make a\b/gi, 'deve fazer um'],
  [/\bmust succeed on a\b/gi, 'deve passar num'],
  [/\bWisdom teste de resistência\b/gi, 'teste de resistência de Sabedoria'],
  [/\bDexterity teste de resistência\b/gi, 'teste de resistência de Destreza'],
  [/\bConstitution teste de resistência\b/gi, 'teste de resistência de Constituição'],
  [/\bStrength teste de resistência\b/gi, 'teste de resistência de Força'],
  [/\bCharisma teste de resistência\b/gi, 'teste de resistência de Carisma'],
  [/\bIntelligence teste de resistência\b/gi, 'teste de resistência de Inteligência'],
  [/\bWisdom \(Perception\) check\b/gi, 'teste de Sabedoria (Percepção)'],
  [/\bmakes a (\w+) \((\w+)\) check\b/gi, 'faz um teste de $1 ($2)'],
  [/\bThe (\w+) beats its wings\b/gi, 'O $1 bate as asas'],
  [/\bbe knocked prone\b/gi, 'cair no chão (caído)'],
  [/\band be knocked prone\b/gi, 'e cair no chão (caído)'],
  [/\bfly up to half its flying speed\b/gi, 'voar até metade do seu deslocamento de voo'],
  [/\bCosts 2 Actions\b/gi, 'Custa 2 Ações'],
  [/\bCosts 3 Actions\b/gi, 'Custa 3 Ações'],
  [/\bWing Attack\b/gi, 'Ataque de Asa'],
  [/\bTail Swipe\b/gi, 'Golpe de Cauda'],
  [/\bTail Attack\b/gi, 'Ataque de Cauda'],
  [/\bPsychic Drain\b/gi, 'Dreno Psíquico'],
  [/\bat the end of each of its turns\b/gi, 'no fim de cada turno dela'],
  [/\bending the effect on itself on a\b/gi, 'encerrando o efeito nela mesma com um'],
  [/\buntil the end of its next turn\b/gi, 'até o fim do próximo turno dela'],
  [/\bA creature can repeat the teste de resistência\b/gi, 'A criatura pode repetir o teste de resistência'],
  [/\bregains (\d+) \(([^)]+)\) pontos de vida\b/gi, 'recupera $1 ($2) pontos de vida'],
  [/\bregains pontos de vida equal to\b/gi, 'recupera pontos de vida iguais a'],
  [/\bwhile within ([\d,.]+ m) of ele\b/gi, 'a até $1 dele'],
  [/\bwithin ([\d,.]+ m) of (?:ele|the \w+)\b/gi, 'a até $1'],
  [/\bpara acertar\b/g, 'para acertar'],
  [/\bO alvo\b/g, 'O alvo'], [/\bo alvo\b/g, 'o alvo'], [/\ba criatura\b/g, 'a criatura'],
  [/\bhas advantage\b/gi, 'tem vantagem'], [/\bhas disadvantage\b/gi, 'tem desvantagem'],
  [/\bis diseased\b/gi, 'fica doente'], [/\bfor 1 minute\b/gi, 'por 1 minuto'],
  [/\bfor 1 hour\b/gi, 'por 1 hora'], [/\bhours\b/gi, 'horas'],
  // substantivos/adjetivos frequentes (aplicados como palavra inteira)
  [/\bdragon's\b/gi, 'do dragão'], [/\bdragon\b/gi, 'dragão'],
  [/\bacid\b/gi, 'ácido'], [/\bfire\b/gi, 'fogo'], [/\bcold\b/gi, 'frio'],
  [/\blightning\b/gi, 'relâmpago'], [/\bpoison\b/gi, 'veneno'], [/\bthunder\b/gi, 'trovão'],
  [/\bnecrotic\b/gi, 'necrótico'], [/\bradiant\b/gi, 'radiante'], [/\bpsychic\b/gi, 'psíquico'],
  [/\bbludgeoning\b/gi, 'concussão'], [/\bpiercing\b/gi, 'perfurante'], [/\bslashing\b/gi, 'cortante'],
  [/\bforce damage\b/gi, 'dano de força'], [/\bdamage\b/gi, 'dano'],
  [/\bcreature\b/gi, 'criatura'], [/\bcreatures\b/gi, 'criaturas'],
  [/\btarget\b/gi, 'alvo'], [/\bthe target\b/gi, 'o alvo'],
  [/\bhit points?\b/gi, 'pontos de vida'], [/\bspeed\b/gi, 'deslocamento'],
  [/\bprone\b/gi, 'caído'], [/\bgrappled\b/gi, 'agarrado'], [/\brestrained\b/gi, 'impedido'],
  [/\bstunned\b/gi, 'atordoado'], [/\bpoisoned\b/gi, 'envenenado'], [/\bblinded\b/gi, 'cego'],
  [/\bcharmed\b/gi, 'enfeitiçado'], [/\bfrightened\b/gi, 'amedrontado'], [/\bparalyzed\b/gi, 'paralisado'],
  [/\bunconscious\b/gi, 'inconsciente'], [/\binvisible\b/gi, 'invisível'],
  [/\bmagically\b/gi, 'magicamente'], [/\buntil\b/gi, 'até'], [/\bthen\b/gi, 'então'],
  [/\bhalf\b/gi, 'metade'], [/\bhalf as much\b/gi, 'metade'],
  [/\bwithin\b/gi, 'a até'], [/\bmust\b/gi, 'deve'], [/\beach\b/gi, 'cada'],
  [/\bAt the start of\b/gi, 'No início de'], [/\bAt the end of\b/gi, 'No fim de'],
  [/\bthe (\w+) can\b/gi, 'o $1 pode'], [/\bIf the\b/gi, 'Se o'],
  [/\bcan't take reactions\b/gi, 'não pode reagir'],
];
// marcadores de que ainda sobrou inglês (heurística)
const CHEIRO_INGLES = /\b(the|and|with|must|creature|damage|attack|target|each|turn|takes|make|save|within|choose|instead|its|feet|foot|half|line|wide|of|on|or|be|can|until|that|this)\b/i;

function limpaProsa(txt) {
  if (!txt) return '';
  let out = pesParaMetros(String(txt).trim());
  out = out.replace(/\bDC (\d+)\b/g, 'CD $1');
  for (const [re, rep] of DICIONARIO) out = out.replace(re, rep);
  out = out.replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
  return out;
}
function temResiduoIngles(txt) {
  return !!(txt && CHEIRO_INGLES.test(txt));
}

// ---------- extração de dano/tipo ----------
const TIPOS_DANO = ['concussão', 'perfurante', 'cortante', 'ácido', 'fogo', 'frio', 'relâmpago', 'trovejante', 'veneno', 'necrótico', 'radiante', 'psíquico', 'força'];
function extraiDano(txt) {
  const m = String(txt || '').match(/\d+d\d+(?:[+-]\d+)?/);
  return m ? m[0] : null;
}
function extraiTiposDano(txt) {
  const achados = [];
  const low = String(txt || '').toLowerCase();
  for (const t of TIPOS_DANO) if (low.includes(t)) achados.push(t);
  return achados;
}
function extraiSalvaguarda(txt) {
  // "(DEX CD 18)" ou "(WIS CD 16)" — abreviações EN → PT
  const m = String(txt || '').match(/\(([A-Z]{3}) CD (\d+)\)/);
  if (!m) {
    const m2 = String(txt || '').match(/\b(FOR|DES|CON|INT|SAB|CAR) CD (\d+)\b/);
    if (m2) return `${m2[1]} CD ${m2[2]}`;
    return undefined;
  }
  const map = { STR: 'FOR', DEX: 'DES', CON: 'CON', INT: 'INT', WIS: 'SAB', CHA: 'CAR' };
  return `${map[m[1]] || m[1]} CD ${m[2]}`;
}

// ---------- lore por categoria (texto original PT-BR) ----------
const LORE = {
  aberracao: { descricao: 'Uma aberração alienígena cuja anatomia e propósitos desafiam a lógica mortal.', ecologia: 'Vem de lugares além do mundo — as profundezas, o subterrâneo distante ou planos estranhos.', comportamento: 'Age por uma inteligência fria e incompreensível, indiferente à moral mortal.', taticas: 'Domina a mente e os sentidos antes de atacar o corpo; luta em terreno que a favorece.', ganchos: ['Sonhos compartilhados atormentam uma vila inteira, todos sonhando com o mesmo olho submerso.', 'Objetos e pessoas desaparecem perto de um poço antigo que "sussurra".'], fraseMestre: 'Algo observa das profundezas — e você sente que já está dentro dos seus pensamentos.' },
  humanoide: { descricao: 'Um povo consciente, com cultura, ambições e conflitos próprios.', ecologia: 'Vive em comunidades organizadas adaptadas ao seu ambiente.', comportamento: 'Tão variável quanto qualquer pessoa: herói ou vilão, conforme a história pede.', taticas: 'Usa armas, armadura e trabalho em equipe — números e coordenação são sua força.', ganchos: ['Um bando cobra pedágio numa estrada que nunca teve dono.', 'Um mensageiro procura o grupo com uma oferta boa demais para ser honesta.'], fraseMestre: 'Vozes e passos se aproximam — e nem toda lâmina na estrada quer sua bolsa.' },
  dragao: { descricao: 'Um dragão — orgulho, ganância e poder ancestral em forma de escamas.', ecologia: 'Reina sobre um território amplo a partir de um covil repleto de tesouro.', comportamento: 'Vaidoso e calculista; exige tributo, respeito e memória de suas ofensas.', taticas: 'Abre com o sopro à distância, alterna voo e investidas, e guarda a Resistência Lendária para o momento decisivo.', ganchos: ['Aldeias vizinhas pagam "tributo" a uma sombra alada que ninguém viu de perto e sobreviveu.', 'Um caçador de tesouros oferece um mapa do covil — e o preço é você entrar primeiro.'], fraseMestre: 'O ar esquenta, o chão treme, e duas brasas do tamanho de escudos se abrem na escuridão.' },
  elemental: { descricao: 'Fúria elemental encarnada — fogo, água, terra ou ar com vontade própria.', ecologia: 'Manifesta-se onde o véu entre os planos elementais se afina, ou quando invocada.', comportamento: 'Movida por um único impulso elementar, sem sutileza nem piedade.', taticas: 'Explora seu elemento: cerca, esmaga ou queima, e ignora danos que a maioria teme.', ganchos: ['Uma forja antiga voltou a arder sozinha, e algo se move nas chamas.', 'Um redemoinho persegue caravanas por um trecho amaldiçoado do deserto.'], fraseMestre: 'A matéria ao redor ganha vontade — e essa vontade quer você longe, ou morto.' },
  monstruosidade: { descricao: 'Uma criatura de origem antiga ou artificial que não se encaixa na natureza.', ecologia: 'Cada monstruosidade é única: nasce de magia, mutação ou experimento.', comportamento: 'Guiada por instinto estranho ou fome insaciável, raramente por razão.', taticas: 'Tem um método singular de caça — olhar, sopro, veneno ou emboscada.', ganchos: ['O gado apareceu dilacerado com cortes limpos demais para dentes comuns.', 'Caçadores falam de uma fera que não sangra quando ferida.'], fraseMestre: 'A forma na penumbra se move errado — membros a mais, no lugar errado.' },
  constructo: { descricao: 'Um constructo — matéria animada por magia ou engenho, sem alma nem hesitação.', ecologia: 'Não vive nem morre: foi feito e recebeu uma função a cumprir.', comportamento: 'Executa a ordem gravada com literalidade absoluta, sem medo ou cansaço.', taticas: 'Avança sem se importar com o próprio dano; imune a truques que afetam mentes.', ganchos: ['Uma sala antiga só se abre para quem "provar valor" a um guardião de pedra.', 'Servos de metal continuam patrulhando uma ruína cujo mestre morreu há séculos.'], fraseMestre: 'Olhos sem vida se acendem, e a coisa de metal se ergue com um zumbido grave.' },
  besta: { descricao: 'Uma criatura natural do mundo, movida por instinto e necessidade.', ecologia: 'Ocupa seu nicho no ecossistema, caçando, forrageando e defendendo território.', comportamento: 'Age por fome, medo ou proteção da prole — não por malícia.', taticas: 'Confia em sentidos aguçados, força física e nos números do bando.', ganchos: ['Um predador grande demais desceu das montanhas e ronda os rebanhos.', 'Uma trilha some num matagal de onde vêm rosnados à noite.'], fraseMestre: 'Um rosnado baixo vem do mato, e olhos refletem a luz da tocha.' },
  planta: { descricao: 'Vida vegetal desperta — enraizada em magia, fome ou pura estranheza.', ecologia: 'Prospera em locais úmidos, sombrios ou saturados de magia.', comportamento: 'Paciente e imóvel até a presa chegar perto demais.', taticas: 'Emboscada: agarra, envolve e drena quem se aproxima, camuflada no cenário.', ganchos: ['Viajantes somem num trecho de floresta "bonito demais".', 'Um jardim abandonado ainda se alimenta de quem entra.'], fraseMestre: 'O que parecia mato se desdobra — e agora tem braços, e fome.' },
  corrupto: { descricao: 'Um ser dos planos inferiores, feito de crueldade e propósito profano.', ecologia: 'Só piso o mundo por invocação, pacto rompido ou fenda planar.', comportamento: 'Barganha, tenta e trai; cada palavra esconde uma armadilha.', taticas: 'Ataca a alma tanto quanto o corpo, explorando medos e promessas.', ganchos: ['Um pacto antigo venceu, e o cobrador finalmente chegou.', 'Cultistas abriram uma fenda que agora se recusa a fechar.'], fraseMestre: 'O cheiro de enxofre chega antes da forma — e ela está sorrindo para você.' },
  gosma: { descricao: 'Uma gosma sem forma que corrói tudo o que toca.', ecologia: 'Habita esgotos, cavernas e masmorras, limpando a carniça que encontra.', comportamento: 'Sem mente: apenas escorre em direção ao calor e à comida.', taticas: 'Espera no teto ou disfarçada de superfície comum, e dissolve quem encosta.', ganchos: ['Ferramentas de metal somem num túnel, deixando só poças ácidas.', 'Um cofre foi encontrado vazio, com as bordas derretidas.'], fraseMestre: 'A parede escorre — e só então você percebe que ela sempre esteve viva.' },
  fada: { descricao: 'Uma criatura feérica, encantadora e perigosa em igual medida.', ecologia: 'Vem do Reino das Fadas, atraída por bosques antigos e emoções fortes.', comportamento: 'Regida por regras estranhas de cortesia, troca e travessura.', taticas: 'Confunde, encanta e some; luta com ilusão e magia antes do aço.', ganchos: ['Um círculo de cogumelos aparece de noite, e crianças somem perto dele.', 'Um pacto foi feito com "o povo gentil" — e a conta chegou.'], fraseMestre: 'Uma risada cristalina soa por toda parte e por nenhuma; as sombras dançam sem vento.' },
  gigante: { descricao: 'Um gigante — força colossal e um senso de superioridade sobre os pequenos.', ecologia: 'Vive em terras altas, ruínas ciclópicas ou fortalezas isoladas.', comportamento: 'Orgulhoso e territorial, respeita apenas força maior que a sua.', taticas: 'Arremessa rochas à distância e esmaga o que se aproxima; usa o alcance a favor.', ganchos: ['Pedras do tamanho de carroças começaram a cair sobre uma estrada.', 'Um gigante exige "tributo" de toda vila ao pé da montanha.'], fraseMestre: 'O chão treme a cada passo, e uma sombra imensa cobre o sol.' },
  celestial: { descricao: 'Um ser dos planos superiores, radiante de propósito e justiça.', ecologia: 'Desce ao mundo apenas em missão sagrada ou convocação legítima.', comportamento: 'Firme em seus preceitos, compassivo com os justos, implacável com o mal.', taticas: 'Cura aliados, revela mentiras e fere o mal com poder radiante.', ganchos: ['Uma luz caiu do céu sobre um templo em ruínas, e algo espera lá.', 'Um mensageiro alado procura um herói para uma tarefa que não pode falhar.'], fraseMestre: 'A luz não vem de tocha alguma — vem dela, e pesa sobre a sua consciência.' },
  'morto-vivo': { descricao: 'Um morto-vivo — o que a morte devolveu, animado por magia profana ou vontade insepulta.', ecologia: 'Não surge naturalmente: alguém ou algo o ergueu e o deixou.', comportamento: 'Cumpre um único impulso — fome, ódio ou ordem — sem descanso.', taticas: 'Não teme dor nem morte; avança sem recuar e drena a vida dos vivos.', ganchos: ['Os mortos de um cemitério antigo não estão mais onde foram enterrados.', 'Uma cripta selada começou a bater por dentro.'], fraseMestre: 'Um frio sem vento toma o corredor, e o que deveria estar morto se levanta.' },
  enxame: { descricao: 'Um enxame de criaturas pequenas que, juntas, viram uma ameaça só.', ecologia: 'Prolifera onde há comida e abrigo — ruínas, esgotos, matas fechadas.', comportamento: 'Sem plano: reage em massa a calor, sangue e movimento.', taticas: 'Envolve o alvo por todos os lados; espada corta o ar, não o enxame.', ganchos: ['Um som de mil asas ou patas cresce no escuro à frente.', 'Um porão foi tomado por algo que se move como uma maré viva.'], fraseMestre: 'O chão parece ferver e se derrama na sua direção — mil corpos como um só.' },
};
function loreDe(tipo, nome) {
  const base = LORE[tipo] || LORE.monstruosidade;
  // clona (ganchos por referência não é problema — serializamos depois)
  return { descricao: base.descricao, ecologia: base.ecologia, comportamento: base.comportamento, taticas: base.taticas, ganchos: base.ganchos.slice(), fraseMestre: base.fraseMestre };
}

// ---------- parse de um bloco de monstro ----------
function parseBloco(bloco) {
  const linhas = bloco.split('\n');
  const nome = linhas[0].replace(/^##\s*/, '').trim();
  if (!nome) return null;

  const m = { id: '', nome, nomeOriginal: '', tipo: '', tamanho: '', alinhamento: '',
    ca: 10, caTexto: '', pv: 1, pvFormula: '', deslocamento: '9 m',
    atributos: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
    salvaguardas: {}, pericias: {}, vulnerabilidades: [], resistencias: [], imunidadesDano: [],
    imunidadesCondicao: [], sentidos: '', idiomas: '—', cr: '0', xp: 10,
    habilidades: [], acoes: [], acoesLendarias: [], lore: null, tags: [], ambiente: [],
    arte: { tipoImagem: 'svg-token', seed: null } };

  const texto = bloco;
  let flagRevisar = false;
  const limpar = (t) => { const c = limpaProsa(t); if (temResiduoIngles(c)) flagRevisar = true; return c; };

  // quote: > *Original* — Tamanho, tipo, alinhamento
  let mm = texto.match(/^>\s*\*(.+?)\*\s*—\s*(.+)$/m);
  if (mm) {
    m.nomeOriginal = mm[1].trim();
    const partes = mm[2].split(',').map((s) => s.trim());
    m.tamanho = partes[0] || '';
    m.alinhamento = partes.slice(2).join(', ') || partes[1] || '';
  }
  // CR row
  mm = texto.match(/^\|\s*CR\s*(.+?)\s*\|\s*XP\s*([\d.]+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/m);
  if (mm) {
    m.cr = mm[1].trim();
    m.xp = parseInt(mm[2].replace(/\./g, ''), 10) || 0;
    m.tamanho = mm[3].trim() || m.tamanho;
    m.tipo = normalizaTipo(mm[4].trim());
  } else {
    m.tipo = normalizaTipo(m.tipo || 'monstruosidade');
  }
  // CA / PV / Deslocamento
  mm = texto.match(/\*\*CA\*\*\s*(\d+)\s*(?:\(([^)]*)\))?\s*\|\s*\*\*PV\*\*\s*(\d+)\s*(?:\(([^)]*)\))?\s*\|\s*\*\*Deslocamento\*\*\s*([^|]+)\|/);
  if (mm) {
    m.ca = parseInt(mm[1], 10);
    m.caTexto = (mm[2] || '').trim();
    m.pv = parseInt(mm[3], 10);
    m.pvFormula = (mm[4] || '').trim();
    m.deslocamento = pesParaMetros(mm[5].trim());
  }
  // atributos
  const atbRe = /^\|\s*(Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)\s*\|\s*(\d+)\s*\|\s*[+-]?\d+\s*\|/gm;
  let a;
  while ((a = atbRe.exec(texto))) {
    const id = ATRIB_MAP[slug(a[1])];
    if (id) m.atributos[id] = parseInt(a[2], 10);
  }
  // linhas meta em negrito
  const meta = (rot) => {
    const r = new RegExp('\\*\\*' + rot + ':?\\*\\*\\s*([^\\n]+)');
    const x = texto.match(r);
    return x ? x[1].trim() : '';
  };
  const salv = meta('Testes de Resistência');
  if (salv) {
    const re = /(For|Des|Con|Int|Sab|Car)\s*([+-]\d+)/g; let s;
    while ((s = re.exec(salv))) { const id = ATRIB_MAP[slug(s[1])]; if (id) m.salvaguardas[id] = parseInt(s[2], 10); }
  }
  const per = meta('Perícias');
  if (per) {
    const re = /([A-Za-zÀ-ÿ\- ]+?)\s*([+-]\d+)/g; let s;
    while ((s = re.exec(per))) {
      const id = PERICIA_MAP[slug(s[1])];
      if (id) m.pericias[id] = parseInt(s[2], 10);
    }
  }
  m.sentidos = pesParaMetros(meta('Sentidos')) || 'Percepção passiva 10';
  m.idiomas = meta('Idiomas') || '—';
  const listaDe = (rot) => {
    const v = meta(rot);
    return v ? v.split(/[,;]/).map((x) => x.trim()).filter(Boolean) : [];
  };
  m.imunidadesDano = listaDe('Imunidades a Dano');
  m.resistencias = listaDe('Resistências a Dano');
  m.vulnerabilidades = listaDe('Vulnerabilidades a Dano');
  m.imunidadesCondicao = listaDe('Imunidades a Condição');

  // seções ###
  const seccoes = {};
  const secRe = /^###\s*(.+)$/gm;
  let sm; const marcas = [];
  while ((sm = secRe.exec(texto))) marcas.push({ nome: sm[1].trim(), idx: sm.index + sm[0].length });
  for (let i = 0; i < marcas.length; i++) {
    const fim = i + 1 < marcas.length ? texto.indexOf('###', marcas[i].idx) : texto.length;
    seccoes[slug(marcas[i].nome)] = texto.slice(marcas[i].idx, fim === -1 ? texto.length : fim).trim();
  }

  // bullets "- **Nome:** resto" (resto pode ter continuação em linhas seguintes sem "- ")
  function bullets(sec) {
    if (!sec) return [];
    const out = [];
    const ls = sec.split('\n');
    let cur = null;
    for (const ln of ls) {
      const bm = ln.match(/^-\s*\*\*(.+?):?\*\*\s*(.*)$/);
      if (bm) { if (cur) out.push(cur); cur = { nome: bm[1].trim(), texto: bm[2].trim() }; }
      else if (cur && ln.trim()) cur.texto += ' ' + ln.trim();
    }
    if (cur) out.push(cur);
    return out;
  }

  // habilidades
  for (const b of bullets(seccoes['habilidades-especiais'])) {
    m.habilidades.push({ nome: b.nome, nomeOriginal: '', resumo: limpar(b.texto) });
  }

  function parseAcao(b) {
    const ehAtaque = /\*Ataque de Arma:\*/i.test(b.texto);
    if (/^Ataques M[úu]ltiplos|^Multiattack/i.test(b.nome)) {
      return { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: limpar(b.texto.replace(/^Multiattack\.?\s*/i, '')) };
    }
    if (ehAtaque) {
      const bonusM = b.texto.match(/([+-]\d+)\s*para acertar/);
      const bonus = bonusM ? parseInt(bonusM[1], 10) : 0;
      const alcM = b.texto.match(/para acertar,\s*(.+?)\.\s*Acerto:/i);
      const alcance = alcM ? pesParaMetros(alcM[1].trim()) : '';
      const acertoM = b.texto.match(/Acerto:\s*(.+)$/i);
      const acertoRaw = acertoM ? acertoM[1].trim() : '';
      const dano = extraiDano(acertoRaw);
      const tipos = extraiTiposDano(acertoRaw);
      const tipoDano = tipos[0] || '';
      // reconstrói acerto limpo: dano primário + tipo(s), descartando bônus espúrio
      let acerto = '';
      if (dano) {
        acerto = dano + (tipoDano ? ' ' + tipoDano : '');
        const seg = acertoRaw.match(/mais\s+(\d+d\d+)/i);
        if (seg && tipos[1]) acerto += ' + ' + seg[1] + ' ' + tipos[1];
      } else {
        acerto = pesParaMetros(acertoRaw);
      }
      return { nome: b.nome, nomeOriginal: '', tipo: 'ataque', bonus, alcance, acerto, dano: dano || undefined, tipoDano: tipoDano || undefined };
    }
    // especial
    const sav = extraiSalvaguarda(b.texto);
    const dano = extraiDano(b.texto);
    const o = { nome: b.nome, nomeOriginal: '', tipo: 'especial', resumo: limpar(b.texto) };
    if (sav) o.salvaguarda = sav;
    if (dano) o.dano = dano;
    return o;
  }

  for (const b of bullets(seccoes['acoes'])) m.acoes.push(parseAcao(b));
  for (const b of bullets(seccoes['acoes-lendarias'])) m.acoesLendarias.push(parseAcao(b));

  // ambientes
  const ambM = texto.match(/\*Ambientes:\*\s*(.+)/);
  if (ambM) m.ambiente = ambM[1].split(',').map((x) => slug(x.trim())).filter(Boolean);
  if (!m.ambiente.length) m.ambiente = ['masmorra'];

  // lore por categoria
  m.lore = loreDe(m.tipo, m.nome);

  // tags
  m.tags = [m.tipo, m.tamanho ? slug(m.tamanho) : 'medio'];
  const crNum = m.cr === '1/8' ? 0.125 : m.cr === '1/4' ? 0.25 : m.cr === '1/2' ? 0.5 : parseFloat(m.cr);
  m.tags.push(crNum <= 1 ? 'fraco' : crNum <= 4 ? 'medio' : crNum <= 10 ? 'perigoso' : 'lendario');

  m.id = slug(m.nome);
  if (flagRevisar) m.autoTraduzido = true; // prosa com resíduo de tradução automática (§23)
  return m;
}

// ---------- carrega os 28 existentes p/ de-dup ----------
function idsExistentes() {
  const ctx = vm.createContext({ globalThis: {} });
  vm.runInContext('var window=undefined;', ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', 'srd.monsters.js'), 'utf8'), ctx);
  const arr = vm.runInContext('globalThis.DND_DATA && globalThis.DND_DATA.monstros || []', ctx);
  const ids = new Set(), origs = new Set();
  for (const x of arr) { ids.add(x.id); if (x.nomeOriginal) origs.add(x.nomeOriginal.toLowerCase()); }
  return { ids, origs, count: arr.length };
}

// ---------- main ----------
function main() {
  const md = fs.readFileSync(SRC, 'utf8');
  const blocos = md.split(/^##\s+/m).slice(1); // primeiro pedaço é o cabeçalho
  const { ids, origs, count } = idsExistentes();
  const usados = new Set(ids);
  const monstros = [];
  let revisar = 0, pulados = 0;
  void origs;

  for (const raw of blocos) {
    const bloco = '## ' + raw;
    if (/^##\s*(Sum[aá]rio|Monstros)/i.test(bloco)) continue;
    const m = parseBloco(bloco);
    if (!m || !m.nome) continue;
    if (origs.has((m.nomeOriginal || '').toLowerCase())) { pulados++; continue; }
    // id único
    let id = m.id, n = 2;
    while (usados.has(id)) id = m.id + '-' + n++;
    usados.add(id); m.id = id;
    if (m.autoTraduzido) revisar++;
    monstros.push(m);
  }

  // gera arquivo
  const head = `/*
 * srd.monsters.extra.js — GERADO por tools/convert-monsters.mjs.
 * Bestiário SRD 5.1 estendido (${monstros.length} fichas) a partir da D&D 5e API.
 * Stats mecânicos conforme SRD; lore original por categoria; prosa de habilidades/
 * ações limpa por dicionário — monstros com "autoTraduzido:true" ainda têm resíduo
 * de tradução automática na prosa (não nos números) e são sinalizados na UI (§13/§23).
 * NÃO editar à mão: regenere com o pipeline. Os 28 monstros artesanais ficam em
 * srd.monsters.js e têm prioridade.
 */
(function (g) {
  'use strict';
  g.DND_DATA = g.DND_DATA || {};
  g.DND_DATA.monstros = (g.DND_DATA.monstros || []).concat(`;
  const body = JSON.stringify(monstros, null, 1);
  const tail = `);
})(typeof window !== 'undefined' ? window : globalThis);
`;
  fs.writeFileSync(OUT, head + body + tail);

  console.log(`[convert] base existente: ${count} monstros`);
  console.log(`[convert] convertidos: ${monstros.length} | pulados (duplicados): ${pulados}`);
  console.log(`[convert] total após merge: ${count + monstros.length}`);
  console.log(`[convert] monstros com prosa autoTraduzido (badge na UI): ${revisar}`);
  console.log(`[convert] escrito: ${path.relative(ROOT, OUT)}`);
}
main();
