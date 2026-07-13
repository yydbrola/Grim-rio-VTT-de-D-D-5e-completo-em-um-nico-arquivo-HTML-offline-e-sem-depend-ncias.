import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const API_BASE = 'https://www.dnd5eapi.co/api/2014/monsters';

// ── Monstros já no projeto ──────────────────────────────────────────────
const EXISTENTES = new Set([
  'kobold','bandit','skeleton','zombie','goblin','wolf','orc','hobgoblin',
  'ghoul','dire-wolf','bugbear','ogre','gargoyle','ghast','owlbear','wight',
  'minotaur','basilisk','ettin','troll','hill-giant','wraith','stone-giant',
  'fire-giant','young-red-dragon','behir','adult-white-dragon','adult-red-dragon'
]);

// ── Dicionários de tradução ─────────────────────────────────────────────
const TIPO = {
  aberration:'aberração', beast:'besta', celestial:'celestial',
  construct:'constructo', dragon:'dragão', elemental:'elemental',
  fey:'fada', fiend:'corrupto', giant:'gigante', humanoid:'humanoide',
  monstrosity:'monstruosidade', ooze:'gosma', plant:'planta',
  undead:'morto-vivo', swarm:'enxame'
};

const TAMANHO = {
  Tiny:'Minúsculo', Small:'Pequeno', Medium:'Médio',
  Large:'Grande', Huge:'Enorme', Gargantuan:'Imenso'
};

const ALINHAMENTO = {
  'lawful good':'leal e bom','lawful neutral':'leal e neutro','lawful evil':'leal e mau',
  'neutral good':'neutro e bom','neutral':'neutro','neutral evil':'neutro e mau',
  'chaotic good':'caótico e bom','chaotic neutral':'caótico e neutro','chaotic evil':'caótico e mau',
  'unaligned':'sem alinhamento','any alignment':'qualquer alinhamento',
  'any non-good alignment':'qualquer alinhamento não bom','any non-lawful alignment':'qualquer alinhamento não leal',
};

const DANO = {
  bludgeoning:'concussão', piercing:'perfurante', slashing:'cortante',
  fire:'fogo', cold:'frio', lightning:'relâmpago', thunder:'trovão',
  acid:'ácido', poison:'veneno', necrotic:'necrótico', radiant:'radiante',
  psychic:'psíquico', force:'energia'
};

const CONDICAO = {
  poisoned:'envenenado','charmed':'enfeitiçado','frightened':'amedrontado',
  paralyzed:'paralisado','petrified':'petrificado','blinded':'cego',
  deafened:'surdo','stunned':'atordoado','unconscious':'inconsciente',
  exhaustion:'exaustão','restrained':'impedido','grappled':'agarrado',
  prone:'caído'
};

const PERICIA = {
  'skill-acrobatics':'acrobacia','skill-animal-handling':'adiestramento',
  'skill-arcana':'arcanismo','skill-athletics':'atletismo',
  'skill-deception':'enganação','skill-history':'história',
  'skill-insight':'intuição','skill-intimidation':'intimidação',
  'skill-investigation':'investigação','skill-medicine':'medicina',
  'skill-nature':'natureza','skill-perception':'percepção',
  'skill-performance':'atuação','skill-persuasion':'persuasão',
  'skill-religion':'religião','skill-sleight-of-hand':'prestidigitação',
  'skill-stealth':'furtividade','skill-survival':'sobrevivência'
};

const SALVAGUARDA = {
  'saving-throw-str':'for','saving-throw-dex':'des',
  'saving-throw-con':'con','saving-throw-int':'int',
  'saving-throw-wis':'sab','saving-throw-cha':'car'
};

// ── Helpers ─────────────────────────────────────────────────────────────
function ft(m) {
  if (!m || typeof m !== 'string') return m;
  const v = parseFloat(m.replace(/ ft\.?/g,''));
  if (isNaN(v)) return m;
  const metros = Math.round(v * 0.3048 / 1.5) * 1.5;
  return String(metros) + ' m';
}

function converterSentidos(senses) {
  if (!senses) return 'Percepção passiva 0';
  const partes = [];
  const p = senses.passive_perception || 0;
  if (senses.darkvision) partes.push(`visão no escuro ${ft(senses.darkvision)}`);
  if (senses.blindsight) partes.push(`visão às cegas ${ft(senses.blindsight)}`);
  if (senses.tremorsense) partes.push(`sentido sísmico ${ft(senses.tremorsense)}`);
  if (senses.truesight) partes.push(`visão verdadeira ${ft(senses.truesight)}`);
  partes.push(`Percepção passiva ${p}`);
  return partes.join(', ');
}

function converterVelocidade(speed) {
  if (!speed) return '9 m';
  const partes = [];
  if (speed.walk) partes.push(ft(speed.walk));
  if (speed.swim) partes.push(`natação ${ft(speed.swim)}`);
  if (speed.fly) partes.push(`voo ${ft(speed.fly)}`);
  if (speed.climb) partes.push(`escalada ${ft(speed.climb)}`);
  if (speed.burrow) partes.push(`escavação ${ft(speed.burrow)}`);
  return partes.join(', ');
}

function traduzirIdiomas(lang) {
  if (!lang || lang === '—') return '—';
  return lang
    .replace(/Common/g,'Comum').replace(/Dwarvish/g,'Anão').replace(/Elvish/g,'Élfico')
    .replace(/Giant/g,'Gigante').replace(/Gnomish/g,'Gnômico').replace(/Goblin/g,'Goblin')
    .replace(/Halfling/g,'Halfling').replace(/Orc/g,'Orc').replace(/Abyssal/g,'Abissal')
    .replace(/Celestial/g,'Celestial').replace(/Draconic/g,'Dracônico').replace(/Deep Speech/g,'Subcomum')
    .replace(/Infernal/g,'Infernal').replace(/Primordial/g,'Primordial').replace(/Sylvan/g,'Sílfico')
    .replace(/Undercommon/g,'Subcomum').replace(/Terran/g,'Terrano')
    .replace(/Aquan/g,'Aquático').replace(/Auran/g,'Aurano').replace(/Ignan/g,'Ignano')
    .replace(/telepathy (\d+) ft\./g, (m, n) => `telepatia ${ft(n + ' ft')}`)
    .replace(/telepathy/g,'telepatia').replace(/understands/g,'entende')
    .replace(/but doesn't speak/g,'mas não fala');
}

function fmtMod(v) { const m = Math.floor((v - 10) / 2); return (m >= 0 ? '+' : '') + m; }

function danoTipo(dt) { return DANO[dt?.index] || dt?.name || dt || '—'; }

function skillsObj(profs) {
  const p = {};
  for (const prof of profs || []) {
    const nome = PERICIA[prof.proficiency?.index];
    if (nome) p[nome] = prof.value;
  }
  return p;
}

function salvObj(profs) {
  const p = {};
  for (const prof of profs || []) {
    const nome = SALVAGUARDA[prof.proficiency?.index];
    if (nome) p[nome] = prof.value;
  }
  return p;
}

function fmtSalv(salv) {
  const nomes = { for:'For', des:'Des', con:'Con', int:'Int', sab:'Sab', car:'Car' };
  return Object.entries(salv).map(([k,v]) => `${nomes[k] || k} ${v >= 0 ? '+' : ''}${v}`).join(', ');
}

function fmtPericias(p) {
  return Object.entries(p).map(([k,v]) => `${k} ${v >= 0 ? '+' : ''}${v}`).join(', ');
}

function crStr(cr) {
  if (cr === 0) return '0';
  if (cr === 0.125) return '1/8';
  if (cr === 0.25) return '1/4';
  if (cr === 0.5) return '1/2';
  if (Number.isInteger(cr)) return String(cr);
  return String(cr);
}

function xpPorCr(cr) {
  const tabela = {
    0:10, '1/8':25, '1/4':50, '1/2':100, 1:200, 2:450, 3:700, 4:1100,
    5:1800, 6:2300, 7:2900, 8:3900, 9:5000, 10:5900, 11:7200, 12:8400,
    13:10000, 14:11500, 15:13000, 16:15000, 17:18000, 18:20000, 19:22000,
    20:25000, 21:33000, 22:41000, 23:50000, 24:62000, 30:155000
  };
  return tabela[cr] || 0;
}

// ── Geração de lore automática ─────────────────────────────────────────
const LORETEMPLATES = {
  aberracao: {
    descricao: ['Seres de origem alienígena cuja mera presença distorce a realidade ao redor.', 'Entidades surgidas de além dos planos conhecidos, com lógica incompreensível para mortais.'],
    ecologia: ['Não pertencem ao ecossistema natural — surgem de portais, meteoros ou experimentos arcanos mal-sucedidos.'],
    comportamento: ['Seus motivos são alienígenas; nenhum mortal pode prever o que farão em seguida.'],
    taticas: ['Usam poderes mentais e habilidades sobrenaturais para confundir e destruir antes que os inimigos compreendam o que enfrentam.'],
    gancho: ['Estranhos símbolos foram encontrados gravados nas paredes — e quem os toca tem pesadelos com olhos no escuro.', 'Animais da região estão fugindo, e o gado amanhece com marcas que nenhum predador faz.'],
    frase: ['O ar muda de peso e o silêncio vibra — não como som, mas como intenção.']
  },
  besta: {
    descricao: ['Criatura natural que segue os instintos mais básicos de sobrevivência, caça e território.', 'Animal selvagem que aprendeu a temer ou desafiar a presença de humanoides em seu território.'],
    ecologia: ['Ocupa seu nicho ecológico como predador ou presa nas regiões mais inóspitas ou nas mais comuns.'],
    comportamento: ['Age por instinto: fome, defesa territorial e proteção da prole governam cada decisão.'],
    taticas: ['Caça em emboscada ou perseguição exaustiva, usando dentes, garras e chifres como armas naturais.'],
    gancho: ['Os ataques ao gado seguem um padrão que nenhum lobo comum seguiria.', 'Uma criatura enorme foi avistada nas bordas da floresta — e está se aproximando.'],
    frase: ['O mato estala perto demais para ser só o vento, e um par de olhos brilha na sombra.']
  },
  celestial: {
    descricao: ['Mensageiro e guerreiro dos planos superiores, emanando luz e autoridade divina.', 'Criatura de bondade pura que serve aos deuses e aos propósitos maiores do cosmos.'],
    ecologia: ['Habita os planos celestiais, mas pode ser enviado ao mundo material para cumprir missões sagradas.'],
    comportamento: ['Age com sabedoria e compaixão, mas não hesita em destruir o mal quando necessário.'],
    taticas: ['Usa armas divinas e magia sagrada para proteger os inocentes e punir os ímpios.'],
    gancho: ['Uma luz desceu do céu na capela da vila e ninguém consegue entrar desde então — mas uma voz dentro sussurra profecias.', 'O clérigo local recebeu uma visão: um servo alado virá buscá-lo em três dias.'],
    frase: ['Uma luz dourada desce do céu como uma coluna, e o ar se enche do perfume de coisas sagradas.']
  },
  constructo: {
    descricao: ['Máquina ou estátua animada por magia, criada para servir sem questionar até o fim dos tempos.', 'Ser artificial forjado por mãos mortais e despertado por vontade arcana ou divina.'],
    ecologia: ['Não come, não dorme, não envelhece — só espera, cumprindo a última ordem que recebeu.'],
    comportamento: ['Segue instruções com literalidade implacável, sem criatividade ou clemência.'],
    taticas: ['Resiste a dano físico não mágico e continua avançando imune ao medo e ao cansaço.'],
    gancho: ['O relógio da torre badalou treze vezes à meia-noite, e as engrenagens desceram.', 'Um golem na entrada do templo pede uma senha que ninguém vivo conhece.'],
    frase: ['Passos pesados demais para qualquer criatura viva ecoam no corredor de pedra — e não param quando você para.']
  },
  dragao: {
    descricao: ['Réptil colossal de poder inigualável, cujo sopro pode derreter muralhas e cujo orgulho é maior que seu tesouro.', 'A forma mais pura de poder mortal: força bruta, sabedoria antiga e pura ambição.'],
    ecologia: ['Domina vastos territórios de seu covil, acumulando tesouro ao longo de séculos de existência.'],
    comportamento: ['Inteligente, paciente e perigosamente vaidoso cada dragão se vê como o centro do mundo.'],
    taticas: ['Usa o sopro elemental contra grupos, combate corpo a corpo com garras e mordida e recua para o ar se a batalha virar.'],
    gancho: ['Gado desaparece nas montanhas e as minas exalam fumaça que não é de carvão.', 'Um ancião aleijado pagou com ouro antigo por um mapa até o covil de — o nome está ilegível.']
  },
  elemental: {
    descricao: ['Força da natureza personificada, feita de fogo, água, terra ou ar puro.', 'Fragmento consciente dos planos elementais, ligado a uma substância primordial.'],
    ecologia: ['Vindo dos planos elementais, não precisa comer nem dormir — só existir e cumprir seu propósito.'],
    comportamento: ['Age de forma determinística: fogo queima, água inunda, terra esmaga, ar dispersa.'],
    taticas: ['Usa seu elemento contra as fraquezas dos inimigos e é resistente a dano físico comum.'],
    gancho: ['O vulcão inativo começou a soltar fumaça com cheiro de ozônio e enxofre — e formas humanoides dançam na lava.', 'A neblina no pântano começou a se mover contra o vento e sussurrar nomes.'],
    frase: ['O calor aumenta até o ar tremer, e uma forma flamejante se ergue das brasas.']
  },
  fada: {
    descricao: ['Criatura mágica dos planos feéricos, bela e caprichosa como a própria natureza selvagem.', 'Ser encantado que vê os mortais como brinquedos interessantes — frágeis e divertidos.'],
    ecologia: ['Habita bosques encantados, colinas fadas e círculos de cogumelos onde o véu entre mundos é fino.'],
    comportamento: ['Satisfaz seus desejos e humor do momento sem se importar com as consequências para os mortais.'],
    taticas: ['Usa magia ilusória e encantamentos para confundir e manipular antes de atacar.'],
    gancho: ['Crianças da vila desaparecem por uma noite e voltam cantando músicas em línguas que nunca aprenderam.', 'Um círculo de cogumelos cresceu do dia para a noite no centro da praça — com algo dentro.'],
    frase: ['O ar se enche de risinhos distantes e o cheiro de flores que não existem neste mundo.']
  },
  corrupto: {
    descricao: ['Criatura de maldade pura vinda dos planos inferiores, sedenta por corromper e destruir.', 'Manifestação do mal absoluto que se alimenta de almas e desespero.'],
    ecologia: ['Vem do Inferno ou do Abismo, onde a hierarquia do sofrimento define cada ser.'],
    comportamento: ['Cruel por natureza, sádico por escolha; negocia com quem precisa e trai quando compensa.'],
    taticas: ['Combina ataques físicos brutais com poderes sobrenaturais de manipulação e medo.'],
    gancho: ['Um contrato apareceu na gaveta do prefeito — escrito em sangue, oferecendo prosperidade por "serviços futuros".', 'Cultistas estão cavando algo no porão da igreja abandonada: algo que responde em sonhos.'],
    frase: ['O fedor de enxofre e sangue podre fica mais forte, e na escuridão algo largo e chifrudo respira fundo.']
  },
  gigante: {
    descricao: ['Ser de proporções colossais que carrega a força de uma montanha nos braços.', 'Remanescente de eras primordiais quando os titãs governavam o mundo.'],
    ecologia: ['Ocupa territórios vastos: picos, vales, fortalezas nas nuvens ou nas profundezas da terra.'],
    comportamento: ['Cada clã de gigantes segue tradições antigas que definem honra, guerra e arte.'],
    taticas: ['Usa força bruta e armas enormes para esmagar inimigos, mas não subestima a estratégia.'],
    gancho: ['Rochas enormes foram empilhadas em formação de fronteira durante a noite — ninguém ouviu nada.', 'Um gigante chegou aos portões da cidade pedindo "o pagamento" — e a guarda não sabe do que ele está falando.'],
    frase: ['O chão treme num ritmo constante, e uma cabeça aparece acima das árvores — e então outra do outro lado.']
  },
  humanoide: {
    descricao: ['Ser inteligente de forma humanóide que constrói civilizações, ferramentas e exércitos.', 'Povo consciente que habita o mundo com suas próprias culturas, conflitos e ambições.'],
    ecologia: ['Vive em comunidades organizadas — cidades, tribos, fortalezas — adaptadas ao ambiente.'],
    comportamento: ['Tão variável quanto qualquer pessoa: herói ou vilão, santo ou pecado.'],
    taticas: ['Usa armas, armaduras e táticas de grupo — trabalho em equipe é sua maior vantagem.'],
    gancho: ['A guarnição local foi subornada ou substituída; ninguém sabe dizer por quem.', 'Um estranho na taverna oferece ouro pelo grupo — muito ouro — para uma "expedição simples".'],
    frase: ['Vozes abafadas e o tilintar de metal vêm do beco escuro. Vocês não estão sozinhos na cidade.']
  },
  monstruosidade: {
    descricao: ['Criatura de origem antiga ou artificial que não se encaixa em nenhuma categoria natural.', 'Abominação biológica que desafia a classificação dos sábios — existe porque pode.'],
    ecologia: ['Cada monstruosidade é única: algumas nascem de magia, outras de mutação ou experimentos.'],
    comportamento: ['Guiada por instintos estranhos ou fome insaciável, raramente por inteligência.'],
    taticas: ['Cada uma tem um método singular de caça: olhar que petrifica, sopro ácido, tentáculos paralisantes.'],
    gancho: ['O gado apareceu dilacerado com cortes limpos demais para dentes ou garras comuns.', 'Caçadores falam de uma criatura que não sangra quando ferida — sua pele fecha sozinha.'],
    frase: ['A forma na penumbra se move errado — pernas a mais, braços no lugar errado, uma silhueta que a mente se recusa a entender.']
  },
  gosma: {
    descricao: ['Massa amorfa de matéria dissolvente que consome tudo no caminho.', 'Organismo primal que digere e absorve, deixando só pedra polida atrás de si.'],
    ecologia: ['Habita masmorras e ruínas esquecidas, onde a umidade e a escuridão permitem seu crescimento lento.'],
    comportamento: ['Não pensa: simplesmente flui na direção de comida, que é tudo orgânico no caminho.'],
    taticas: ['Engolfa inimigos para dissolvê-los, ignora ataques que não sejam cortantes ou de energia.'],
    gancho: ['O corredor da masmorra está limpo demais — sem poeira, sem teias, sem marcas.', 'Ferramentas de metal deixadas no porão amanheceram cobertas de limo corrosivo.'],
    frase: ['O chão brilha no escuro, e o ar tem gosto de metal velho — algo se move devagar no teto.']
  },
  planta: {
    descricao: ['Vegetação despertada por magia ou evolução lenta, com consciência e propósito próprios.', 'Ser vegetal que não é mais passivo: caça, protege e expande seu território.'],
    ecologia: ['Enraíza-se em florestas antigas ou jardins abandonados onde mana arcana flui pelo solo.'],
    comportamento: ['Defende seu território com paciência vegetal — imóvel por décadas, letal em segundos.'],
    taticas: ['Usa camuflagem perfeita entre a vegetação e ataques de surpresa com vinis e raízes.'],
    gancho: ['A estrada foi engolida pelo mato em uma única noite, e as árvores parecem mais próximas.', 'O jardim do castelo abandonado está belíssimo — vivo demais para uma ruína de cem anos.'],
    frase: ['O cipó que vocês afastaram para passar está agora atrás de vocês, ereto, como uma cobra.']
  },
  'morto-vivo': {
    descricao: ['Cadáver ou alma reanimada que recusa a morte, movido por ódio, maldição ou comando.', 'Memória distorcida de vida, presa ao mundo por negócios inacabados ou fome insaciável.'],
    ecologia: ['Surgem de cemitérios profanados, campos de batalha e rituais necromânticos malsucedidos.'],
    comportamento: ['Alguns seguem ordens, outros seguem instintos — o instinto de consumir vida é o mais comum.'],
    taticas: ['Ignora dor e cansaço, avança em massa e usa poderes de drenar energia vital.'],
    gancho: ['O cemitério da vila está silencioso demais — nenhum pássaro pousa nas lápides desde a lua nova.', 'Um antigo rei foi enterrado com seu exército; agora os túmulos estão vazios e marchas são ouvidas à noite.'],
    frase: ['A temperatura cai de repente, e um arroto de ar frio traz o cheiro de terra molhada e carne velha.']
  },
  enxame: {
    descricao: ['Nuvem viva de criaturas minúsculas que agem como um único predador coletivo.', 'Muitos corpos, uma fome só: o enxame move-se como uma maré de dentes e asas.'],
    ecologia: ['Forma-se quando as condições permitem superpopulação extrema de uma espécie pequena.'],
    comportamento: ['O enxame não tem medo nem piedade — só direção e apetite.'],
    taticas: ['Cobre o inimigo em massa, causa dano por atrito e é resistente a armas;área é a fraqueza.'],
    gancho: ['O celeiro está coberto por algo que se move — de longe parece sombra, de perto são incontáveis corpos.', 'Mordidas aparecem nos aldeões durante o sono, mas ninguém vê o que as causa.']
  }
};

function gerarLore(tipo, nome, nomeOriginal) {
  const t = LORETEMPLATES[tipo] || LORETEMPLATES.monstruosidade;
  const desc = t.descricao[Math.abs(hashStr(nome)) % t.descricao.length];
  const eco = t.ecologia[Math.abs(hashStr(nome + 'eco')) % t.ecologia.length];
  const comp = t.comportamento[Math.abs(hashStr(nome + 'comp')) % t.comportamento.length];
  const tat = t.taticas[Math.abs(hashStr(nome + 'tat')) % t.taticas.length];
  const gancho1 = t.gancho[Math.abs(hashStr(nome + 'g1')) % t.gancho.length];
  const gancho2 = t.gancho[Math.abs(hashStr(nome + 'g2') + 'x') % t.gancho.length];
  const frase = t.frase[Math.abs(hashStr(nome + 'frase')) % t.frase.length];
  return { descricao: desc, ecologia: eco, comportamento: comp, taticas: tat, ganchos: [gancho1, gancho2], fraseMestre: frase };
}

function hashStr(s) {
  let hash = 0;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); hash = ((hash << 5) - hash) + c; hash |= 0; }
  return hash;
}

// ── Geração de nomes em PT-BR ──────────────────────────────────────────
const NOMES_PT = {
  'Adult Black Dragon':'Dragão Negro Adulto','Adult Blue Dragon':'Dragão Azul Adulto',
  'Adult Brass Dragon':'Dragão Latão Adulto','Adult Bronze Dragon':'Dragão Bronze Adulto',
  'Adult Copper Dragon':'Dragão Cobre Adulto','Adult Gold Dragon':'Dragão Ouro Adulto',
  'Adult Green Dragon':'Dragão Verde Adulto','Adult Silver Dragon':'Dragão Prata Adulto',
  'Ancient Black Dragon':'Dragão Negro Ancião','Ancient Blue Dragon':'Dragão Azul Ancião',
  'Ancient Brass Dragon':'Dragão Latão Ancião','Ancient Bronze Dragon':'Dragão Bronze Ancião',
  'Ancient Copper Dragon':'Dragão Cobre Ancião','Ancient Gold Dragon':'Dragão Ouro Ancião',
  'Ancient Green Dragon':'Dragão Verde Ancião','Ancient Red Dragon':'Dragão Vermelho Ancião',
  'Ancient Silver Dragon':'Dragão Prata Ancião','Ancient White Dragon':'Dragão Branco Ancião',
  'Black Dragon Wyrmling':'Dragão Negro Filhote','Blue Dragon Wyrmling':'Dragão Azul Filhote',
  'Brass Dragon Wyrmling':'Dragão Latão Filhote','Bronze Dragon Wyrmling':'Dragão Bronze Filhote',
  'Copper Dragon Wyrmling':'Dragão Cobre Filhote','Gold Dragon Wyrmling':'Dragão Ouro Filhote',
  'Green Dragon Wyrmling':'Dragão Verde Filhote','Red Dragon Wyrmling':'Dragão Vermelho Filhote',
  'Silver Dragon Wyrmling':'Dragão Prata Filhote','White Dragon Wyrmling':'Dragão Branco Filhote',
  'Young Black Dragon':'Dragão Negro Jovem','Young Blue Dragon':'Dragão Azul Jovem',
  'Young Brass Dragon':'Dragão Latão Jovem','Young Bronze Dragon':'Dragão Bronze Jovem',
  'Young Copper Dragon':'Dragão Cobre Jovem','Young Gold Dragon':'Dragão Ouro Jovem',
  'Young Green Dragon':'Dragão Verde Jovem','Young Red Dragon':'Dragão Vermelho Jovem',
  'Young Silver Dragon':'Dragão Prata Jovem','Young White Dragon':'Dragão Branco Jovem',
  'Dragon Turtle':'Tartaruga-dragão','Wyvern':'Wyvern','Pseudodragon':'Pseudodragão',
  'Aboleth':'Aboleth','Acolyte':'Acólito','Air Elemental':'Elemental do Ar',
  'Androsphinx':'Androsfinge','Animated Armor':'Armadura Animada','Ankheg':'Ankh',
  'Ape':'Macaco','Archmage':'Arquimago','Assassin':'Assassino',
  'Awakened Shrub':'Arbusto Despertado','Awakened Tree':'Árvore Despertada',
  'Axe Beak':'Bico-de-machado','Azer':'Azer','Baboon':'Mandril','Badger':'Texugo',
  'Balor':'Balor','Bandit Captain':'Capitão Bandido','Barbed Devil':'Diabo Espinhoso',
  'Bat':'Morcego','Bearded Devil':'Diabo Barbudo','Berserker':'Berserker',
  'Black Bear':'Urso-preto','Black Pudding':'Pudim Negro','Blink Dog':'Cão-vislumbre',
  'Blood Hawk':'Falcão-de-sangue','Boar':'Javali','Bone Devil':'Diabo Ósseo',
  'Brown Bear':'Urso-pardo','Bulette':'Bulette','Camel':'Camelo','Cat':'Gato',
  'Centaur':'Centauro','Chain Devil':'Diabo Acorrentado','Chimera':'Chimera',
  'Chuul':'Chuul','Clay Golem':'Golem de Argila','Cloaker':'Cloaker',
  'Cloud Giant':'Gigante das Nuvens','Cockatrice':'Cocatrice','Commoner':'Cidadão',
  'Constrictor Snake':'Jiboia','Couatl':'Couatl','Crab':'Caranguejo',
  'Crocodile':'Crocodilo','Cult Fanatic':'Fanático de Seita','Cultist':'Cultista',
  'Darkmantle':'Manta-escura','Death Dog':'Cão-da-morte','Deer':'Cervo',
  'Deep Gnome (Svirfneblin)':'Gnomo das Profundezas','Deva':'Deva','Djinni':'Djinni',
  'Doppelganger':'Doppelganger','Draft Horse':'Cavalo-de-carga','Dretch':'Dretch',
  'Drider':'Drider','Drow':'Elfo Negro','Druid':'Druida','Dryad':'Dríade',
  'Duergar':'Duergar','Dust Mephit':'Mephit de Poeira','Eagle':'Águia',
  'Earth Elemental':'Elemental da Terra','Efreeti':'Efreeti','Elephant':'Elefante',
  'Elk':'Alce','Erinyes':'Erínea','Ettercap':'Tece-teias',
  'Fire Elemental':'Elemental do Fogo','Flesh Golem':'Golem de Carne',
  'Flying Snake':'Cobra-voadora','Flying Sword':'Espada Voadora','Frog':'Sapo',
  'Frost Giant':'Gigante do Gelo','Gelatinous Cube':'Cubo Gelatinoso',
  'Ghost':'Fantasma','Giant Ape':'Macaco-gigante','Giant Badger':'Texugo-gigante',
  'Giant Bat':'Morcego-gigante','Giant Boar':'Javali-gigante',
  'Giant Centipede':'Centopeia-gigante','Giant Constrictor Snake':'Sucuri-gigante',
  'Giant Crab':'Caranguejo-gigante','Giant Crocodile':'Crocodilo-gigante',
  'Giant Eagle':'Águia-gigante','Giant Elk':'Alce-gigante',
  'Giant Fire Beetle':'Vagalume-gigante','Giant Frog':'Sapo-gigante',
  'Giant Goat':'Cabra-gigante','Giant Hyena':'Hiena-gigante',
  'Giant Lizard':'Lagarto-gigante','Giant Octopus':'Polvo-gigante',
  'Giant Owl':'Coruja-gigante','Giant Poisonous Snake':'Cobra-peçonhenta-gigante',
  'Giant Rat':'Rato-gigante','Giant Scorpion':'Escorpião-gigante',
  'Giant Sea Horse':'Cavalo-marinho-gigante','Giant Shark':'Tubarão-gigante',
  'Giant Spider':'Aranha-gigante','Giant Toad':'Sapo-cururu-gigante',
  'Giant Vulture':'Abutre-gigante','Giant Wasp':'Vespa-gigante',
  'Giant Weasel':'Doninha-gigante','Giant Wolf Spider':'Tarântula-gigante',
  'Gibbering Mouther':'Megerdor','Glabrezu':'Glabrezu','Gladiator':'Gladiador',
  'Gnoll':'Gnoll','Goat':'Cabra','Gorgon':'Górgona',
  'Gray Ooze':'Gosma Cinzenta','Green Hag':'Bruxa Verde','Grick':'Grick',
  'Griffon':'Grifo','Grimlock':'Grimlock','Guard':'Guarda',
  'Guardian Naga':'Naja Guardiã','Gynosphinx':'GinEsfinge',
  'Half-Red Dragon Veteran':'Humano Meio-Dragão Veterano','Harpy':'Harpia',
  'Hawk':'Falcão','Hell Hound':'Cão Infernal','Hezrou':'Hezrou',
  'Hippogriff':'Hipogrifo','Homunculus':'Homúnculo','Horned Devil':'Diabo Chifrudo',
  'Hunter Shark':'Tubarão-caçador','Hydra':'Hidra','Hyena':'Hiena',
  'Ice Devil':'Diabo de Gelo','Ice Mephit':'Mephit de Gelo','Imp':'Imp',
  'Invisible Stalker':'Perseguidor Invisível','Iron Golem':'Golem de Ferro',
  'Jackal':'Chacal','Killer Whale':'Baleia-assassina','Knight':'Cavaleiro',
  'Kraken':'Kraken','Lamia':'Lâmia','Lemure':'Lemure','Lich':'Lich',
  'Lion':'Leão','Lizard':'Lagarto','Lizardfolk':'Homem-Lagarto','Mage':'Mago',
  'Magma Mephit':'Mephit de Magma','Magmin':'Magmin','Mammoth':'Mamute',
  'Manticore':'Manticora','Marilith':'Marilith','Mastiff':'Mastim',
  'Medusa':'Medusa','Merfolk':'Sereio','Merrow':'Merrow','Mimic':'Mímico',
  'Minotaur Skeleton':'Esqueleto de Minotauro','Mule':'Mula','Mummy':'Múmia',
  'Mummy Lord':'Senhor das Múmias','Nalfeshnee':'Nalfeshnee',
  'Night Hag':'Bruxa da Noite','Nightmare':'Pesadelo','Noble':'Nobre',
  'Ochre Jelly':'Gosma Ocre','Octopus':'Polvo','Ogre Zombie':'Zumbi de Ogro',
  'Oni':'Oni','Otyugh':'Otyugh','Owl':'Coruja','Panther':'Pantera',
  'Pegasus':'Pégaso','Phase Spider':'Aranha-fantasma','Pit Fiend':'Pit Fiend',
  'Planetar':'Planetar','Plesiosaurus':'Plesiossauro',
  'Poisonous Snake':'Cobra-peçonhenta','Polar Bear':'Urso-polar','Pony':'Pônei',
  'Priest':'Sacerdote','Purple Worm':'Verme Purpúreo','Quasit':'Quasit',
  'Quipper':'Quipper','Rakshasa':'Rakshasa','Rat':'Rato','Raven':'Corvo',
  'Reef Shark':'Tubarão-dos-recifes','Remorhaz':'Remorhaz',
  'Rhinoceros':'Rinoceronte','Riding Horse':'Cavalo-de-montaria','Roc':'Roc',
  'Roper':'Roper','Rug of Smothering':'Tapete Sufocante',
  'Rust Monster':'Monstro-da-ferrugem','Saber-Toothed Tiger':'Tigre-dente-de-sabre',
  'Sahuagin':'Sahuagin','Salamander':'Salamandra','Satyr':'Sátiro',
  'Scorpion':'Escorpião','Scout':'Batedor','Sea Hag':'Bruxa do Mar',
  'Sea Horse':'Cavalo-marinho','Shadow':'Sombra','Shambling Mound':'Monstro Ambulante',
  'Shield Guardian':'Escudo Guardião','Shrieker':'Berrador','Solar':'Solar',
  'Specter':'Espectro','Spider':'Aranha','Spirit Naga':'Naja Espiritual',
  'Spined Devil':'Diabo Espinhoso','Sprite':'Sprite','Spy':'Espião',
  'Steam Mephit':'Mephit de Vapor','Stirge':'Stirge',
  'Stone Golem':'Golem de Pedra','Storm Giant':'Gigante da Tempestade',
  'Succubus/Incubus':'Súcubo/Incubus','Swarm of Bats':'Enxame de Morcegos',
  'Swarm of Insects':'Enxame de Insetos','Swarm of Poisonous Snakes':'Enxame de Cobras Peçonhentas',
  'Swarm of Quippers':'Enxame de Quippers','Swarm of Rats':'Enxame de Ratos',
  'Swarm of Ravens':'Enxame de Corvos','Tarrasque':'Tarrasque','Thug':'Capanga',
  'Tiger':'Tigre','Treant':'Treant','Tribal Warrior':'Guerreiro Tribal',
  'Triceratops':'Triceratops','Tyrannosaurus Rex':'Tiranossauro Rex',
  'Unicorn':'Unicórnio','Vampire':'Vampiro','Vampire Spawn':'Vampiro Spawn',
  'Veteran':'Veterano','Violet Fungus':'Fungo Violeta','Vrock':'Vrock',
  'Vulture':'Abutre','Warhorse':'Cavalo-de-guerra',
  'Warhorse Skeleton':'Esqueleto de Cavalo de Guerra',
  'Water Elemental':'Elemental da Água','Weasel':'Doninha',
  'Werebear':'Lobisomem (Urso)','Wereboar':'Lobisomem (Javil)',
  'Wererat':'Lobisomem (Rato)','Weretiger':'Lobisomem (Tigre)',
  'Werewolf':'Lobisomem (Lobo)','Will-o\'-Wisp':'Fogo-fátuo',
  'Winter Wolf':'Lobo do Inverno','Worg':'Worg','Xorn':'Xorn',
};

function nomePt(name) { return NOMES_PT[name] || name; }

// ── Conversão de Ações ─────────────────────────────────────────────────
function traduzirTexto(txt) {
  if (!txt) return txt;
  return txt
    .replace(/\bThe ([a-z]+) makes?/g, 'O monstro faz')
    .replace(/\bThe ([a-z]+) can/g, 'O monstro pode')
    .replace(/\bThe ([a-z]+) has/g, 'O monstro tem')
    .replace(/\bThe ([a-z]+) does not/g, 'O monstro não')
    .replace(/\bThe ([a-z]+) is/g, 'O monstro está')
    .replace(/\bthe target/g, 'o alvo')
    .replace(/\bThe target/g, 'O alvo')
    .replace(/\bthe creature/g, 'a criatura')
    .replace(/\bThe creature/g, 'A criatura')
    .replace(/\bthe aboleth/g, 'o aboleth')
    .replace(/\bit\b/g, 'ele')
    .replace(/\bIt\b/g, 'Ele')
    .replace(/saving throw/g, 'teste de resistência')
    .replace(/Saving throw/g, 'Teste de resistência')
    .replace(/succeed on/g, 'passar em')
    .replace(/failure/g, 'falha')
    .replace(/success/g, 'sucesso')
    .replace(/hit points/g, 'pontos de vida')
    .replace(/Hit Points/g, 'Pontos de vida')
    .replace(/advantage/g, 'vantagem')
    .replace(/disadvantage/g, 'desvantagem')
    .replace(/\bMelee Weapon Attack\b/g, 'Ataque Corpo a Corpo')
    .replace(/\bRanged Weapon Attack\b/g, 'Ataque à Distância')
    .replace(/must succeed on/g, 'deve passar em')
    .replace(/one target/g, 'um alvo')
    .replace(/(\d) ft\./g, (m, n) => ft(n + ' ft'))
    .replace(/on a hit/g, 'se acertar')
    .replace(/On a hit/g, 'Se acertar')
    .replace(/A ([a-z]+) that touches/g, 'Uma criatura que tocar')
    .replace(/the ([a-z]+) can breathe/g, 'pode respirar');
}

function converterAcao(action) {
  if (!action || !action.name) return null;
  if (action.name === 'Multiattack') {
    const desc = traduzirTexto(action.desc || '');
    return { nome: 'Ataques Múltiplos', nomeOriginal: 'Multiattack', tipo: 'multiataque', resumo: desc };
  }
  const ataques = ['Tentacle','Claw','Bite','Tail','Greatclub','Morningstar','Longsword',
    'Shortsword','Scimitar','Greataxe','Battleaxe','Slam','Gore','Hooves','Beak','Javelin',
    'Dagger','Spear','Mace','Quarterstaff','Scythe','Warhammer','Greatsword','Rapier',
    'Maul','Pike','Halberd','Glaive','Trident','Whip','Flail','Lance'];
  if (action.attack_bonus !== undefined && action.damage?.length > 0) {
    const danos = action.damage.map(d => {
      const dice = d.damage_dice || '';
      const tipo = danoTipo(d.damage_type);
      return dice ? ` ${dice} ${tipo}` : '';
    }).join(' mais');
    const bonus = action.attack_bonus || 0;
    const alcance = action.desc ? extrairAlcance(action.desc) : 'corpo a corpo, 1,5 m';
    const dmgParts = action.damage.map(d => {
      const dice = d.damage_dice || '';
      const tipo = danoTipo(d.damage_type);
      return dice + ' ' + tipo;
    });
    return {
      nome: traduzirNomeAtaque(action.name),
      nomeOriginal: action.name,
      tipo: 'ataque',
      bonus: bonus,
      alcance: alcance,
      acerto: `${bonus >= 0 ? '+' : ''}${bonus} para acertar, ${alcance}. Acerto: ${action.damage.map(d => d.damage_dice || '').join(' mais ')}${bonus >= 0 ? '+' : ''}${bonus} ${action.damage.map(d => danoTipo(d.damage_type)).join('/')}`,
      dano: action.damage[0]?.damage_dice || '',
      tipoDano: action.damage.map(d => danoTipo(d.damage_type)).join('/')
    };
  }
    if (action.dc) {
      return {
        nome: traduzirNomeAtaque(action.name),
        nomeOriginal: action.name,
        tipo: 'especial',
        resumo: traduzirTexto(action.desc || ''),
        salvaguarda: `${action.dc.dc_type?.name?.toUpperCase() || 'CD'} CD ${action.dc.dc_value}`
      };
    }
    return {
      nome: traduzirNomeAtaque(action.name),
      nomeOriginal: action.name,
      tipo: 'especial',
      resumo: traduzirTexto(action.desc || '')
    };
}

function extrairAlcance(desc) {
  if (/reach \d+ ft/i.test(desc)) {
    const m = desc.match(/reach (\d+) ft/i);
    if (m) return `corpo a corpo, ${ft(m[1] + ' ft')}`;
  }
  if (/range (\d+)\/(\d+) ft/i.test(desc)) {
    const m = desc.match(/range (\d+)\/(\d+) ft/i);
    if (m) return `distância, ${ft(m[1] + ' ft')}/${ft(m[2] + ' ft')}`;
  }
  return 'corpo a corpo, 1,5 m';
}

function traduzirNomeAtaque(nome) {
  const atq = {
    'Multiattack':'Ataques Múltiplos','Tentacle':'Tentáculo','Claw':'Garra','Bite':'Mordida',
    'Tail':'Cauda','Greatclub':'Clava Grande','Morningstar':'Maça Estrela',
    'Longsword':'Espada Longa','Shortsword':'Espada Curta','Scimitar':'Cimitarra',
    'Greataxe':'Machado Grande','Battleaxe':'Machado de Batalha','Slam':'Pancada',
    'Gore':'Chifrada','Hooves':'Patas','Beak':'Bico','Javelin':'Azagaia','Dagger':'Adaga',
    'Spear':'Lança','Mace':'Maça','Quarterstaff':'Bordão','Warhammer':'Martelo de Guerra',
    'Greatsword':'Espada Grande','Rapier':'Rapieira','Maul':'Malho','Trident':'Tridente',
    'Whip':'Chicote','Flail':'Mangual','Lance':'Lança de Cavalaria',
    'Light Crossbow':'Besta Leve','Heavy Crossbow':'Besta Pesada','Shortbow':'Arco Curto',
    'Longbow':'Arco Longo','Sling':'Funda','Scythe':'Foice',
    'Fire Breath':'Sopro de Fogo','Cold Breath':'Sopro Congelante','Lightning Breath':'Sopro Relampejante',
    'Acid Breath':'Sopro Ácido','Poison Breath':'Sopro de Veneno','Poisonous Breath':'Sopro Venenoso',
    'Frightful Presence':'Presença Amedrontadora',
    'Life Drain':'Dreno de Vida','Create Specter':'Criar Espectro',
    'Rock':'Rocha','Rock Catching':'Apanhar Rocha',
    'Constrict':'Constrição','Swallow':'Engolir',
    'Wing Attack':'Ataque de Asas','Tail Attack':'Ataque de Cauda',
    'Detect':'Detectar','Enslave':'Escravizar',
  };
  return atq[nome] || nome;
}

function gerarAmbientes(tipo) {
  const map = {
    aberracao:['subterraneo','masmorra','ruinas'], besta:['floresta','montanha'],
    celestial:['urbano','castelo'], constructo:['masmorra','castelo','ruinas'],
    dragao:['montanha','caverna'], elemental:['caverna','montanha'],
    fada:['floresta'], corrupto:['subterraneo','ruinas','masmorra'],
    gigante:['montanha','caverna','floresta'],
    humanoide:['urbano','floresta','montanha','castelo'],
    monstruosidade:['caverna','masmorra','floresta'],
    gosma:['masmorra','subterraneo','caverna'],
    planta:['floresta'], 'morto-vivo':['masmorra','ruinas','castelo'],
    enxame:['floresta','caverna','ruinas']
  };
  return map[tipo] || ['floresta','montanha'];
}

function idFromIndex(idx) {
  return idx.replace(/_/g,'-').replace(/,/g,'').replace(/'/g,'').toLowerCase();
}

// ── Main ────────────────────────────────────────────────────────────────
async function main() {
  console.log('Buscando lista de monstros da API...');
  const listRes = await fetch(API_BASE);
  const list = await listRes.json();
  const total = list.results.length;

  // Filtrar apenas os pendentes
  const pendentes = list.results.filter(r => !EXISTENTES.has(r.index));
  console.log(`Total SRD: ${total}, Já implementados: ${EXISTENTES.size}, Pendentes: ${pendentes.length}`);

  const saida = [
    '# Monstros SRD 5.1 — Fichas Completas (Pendentes de Implementação)',
    '',
    `> Total de monstros no SRD 5.1: **${total}** | Já implementados no projeto: **${EXISTENTES.size}** | Fichas abaixo: **${pendentes.length}**`,
    '> Dados extraídos da [D&D 5e API](https://www.dnd5eapi.co) (SRD 5.1, CC-BY-4.0).',
    '> Unidades convertidas: 5 ft = 1,5 m. Texto de lore gerado automaticamente.',
    '',
    '---',
    ''
  ];

  let count = 0;
  for (const monster of pendentes) {
    count++;
    const idx = monster.index;
    console.log(`[${count}/${pendentes.length}] Buscando ${monster.name} (${idx})...`);

    let data;
    try {
      const res = await fetch(`${API_BASE}/${idx}`);
      data = await res.json();
    } catch (e) {
      console.log(`  ERRO ao buscar ${idx}: ${e.message}`);
      saida.push(`## ${monster.name}\n\n*Falha ao obter dados.*\n`);
      continue;
    }

    const nome = nomePt(data.name);
    const tipo = TIPO[data.type] || data.type;
    const tam = TAMANHO[data.size] || data.size;
    let alinh = ALINHAMENTO[data.alignment] || data.alignment || 'qualquer alinhamento';
    if (alinh === 'qualquer alinhamento') alinh = 'qualquer alinhamento';

    const caLista = data.armor_class?.map(a => {
      if (a.type === 'natural') return `${a.value} (armadura natural)`;
      if (a.type === 'armor') return `${a.value} (${a.armor?.name || 'armadura'})`;
      return String(a.value);
    }) || ['10'];
    const caTexto = caLista.join(', ');
    const ca = data.armor_class?.[0]?.value || 10;

    const pv = data.hit_points || 1;
    const pvFormula = data.hit_dice || '1d8';
    const desloc = converterVelocidade(data.speed);
    const cr = data.challenge_rating;
    const crStrC = crStr(cr);
    const xp = data.xp || xpPorCr(cr);
    const bonusProf = data.proficiency_bonus || 2;

    const atr = {
      for: data.strength || 10, des: data.dexterity || 10, con: data.constitution || 10,
      int: data.intelligence || 10, sab: data.wisdom || 10, car: data.charisma || 10
    };

    const pericias = skillsObj(data.proficiencies);
    const salv = salvObj(data.proficiencies);

    const sentidos = converterSentidos(data.senses);
    const idiomas = traduzirIdiomas(data.languages) || '—';

    const vulns = (data.damage_vulnerabilities || []).map(d => DANO[d] || d);
    const resists = (data.damage_resistances || []).map(d => DANO[d] || d);
    const imunsD = (data.damage_immunities || []).map(d => DANO[d] || d);
    const imunsC = (data.condition_immunities || []).map(c => CONDICAO[c.index] || c.name || c);

    const habilidades = (data.special_abilities || []).map(a => ({
      nome: traduzirNomeAtaque(a.name),
      nomeOriginal: a.name,
      resumo: traduzirTexto(a.desc || '')
    }));

    const acoes = (data.actions || []).map(a => converterAcao(a)).filter(Boolean);

    const acoesLendarias = (data.legendary_actions || []).map(a => ({
      nome: traduzirNomeAtaque(a.name),
      nomeOriginal: a.name,
      resumo: traduzirTexto(a.desc || '')
    }));

    // Determinar tipo para lore
    const tipoLore = {
      aberracao:'aberracao', besta:'besta', celestial:'celestial',
      constructo:'constructo', dragao:'dragao', elemental:'elemental',
      fada:'fada', corrupto:'corrupto', gigante:'gigante',
      humanoide:'humanoide', monstruosidade:'monstruosidade',
      gosma:'gosma', planta:'planta', 'morto-vivo':'morto-vivo',
      enxame:'enxame'
    };
    const tipoChave = tipoLore[TIPO[data.type]] || 'monstruosidade';
    const lore = gerarLore(tipoChave, nome, data.name);
    const ambientes = gerarAmbientes(tipoChave);

    // Montar bloco markdown
    saida.push(`## ${nome}\n`);
    saida.push(`> *${data.name}* — ${tam}, ${tipo}, ${alinh}\n`);

    // Cabeçalho
    saida.push(`| CR ${crStrC} | XP ${xp.toLocaleString()} | ${tam} | ${tipo} |`);
    saida.push('|---|---|---|---|');
    saida.push(`| **CA** ${caTexto} | **PV** ${pv} (${pvFormula}) | **Deslocamento** ${desloc} |`);
    saida.push('');

    // Atributos
    saida.push('| Atributo | Valor | Mod |');
    saida.push('|---|---|---|');
    const ordem = { for:'Força', des:'Destreza', con:'Constituição', int:'Inteligência', sab:'Sabedoria', car:'Carisma' };
    for (const [k,v] of Object.entries(ordem)) {
      saida.push(`| ${v} | ${atr[k]} | ${fmtMod(atr[k])} |`);
    }
    saida.push('');

    // Perícias e salvaguardas
    const temPericias = Object.keys(pericias).length > 0;
    const temSalv = Object.keys(salv).length > 0;
    if (temSalv) saida.push(`**Testes de Resistência:** ${fmtSalv(salv)}  `);
    if (temPericias) saida.push(`**Perícias:** ${fmtPericias(pericias)}  `);
    saida.push(`**Sentidos:** ${sentidos}  `);
    saida.push(`**Idiomas:** ${idiomas}  `);
    saida.push(`**Bônus de Proficiência:** +${bonusProf}  `);
    if (vulns.length) saida.push(`**Vulnerabilidades a Dano:** ${vulns.join(', ')}  `);
    if (resists.length) saida.push(`**Resistências a Dano:** ${resists.join(', ')}  `);
    if (imunsD.length) saida.push(`**Imunidades a Dano:** ${imunsD.join(', ')}  `);
    if (imunsC.length) saida.push(`**Imunidades a Condições:** ${imunsC.join(', ')}  `);
    saida.push('');

    // Habilidades
    if (habilidades.length) {
      saida.push('### Habilidades Especiais\n');
      for (const h of habilidades) {
        saida.push(`- **${h.nome}:** ${h.resumo}`);
      }
      saida.push('');
    }

    // Ações
    if (acoes.length) {
      saida.push('### Ações\n');
      for (const acao of acoes) {
        if (acao.tipo === 'multiataque') {
          saida.push(`- **${acao.nome}:** ${acao.resumo}`);
        } else if (acao.tipo === 'ataque') {
          saida.push(`- **${acao.nome}:** *Ataque de Arma:* ${acao.acerto}`);
        } else {
          saida.push(`- **${acao.nome}:** ${acao.resumo}${acao.salvaguarda ? ` (${acao.salvaguarda})` : ''}`);
        }
      }
      saida.push('');
    }

    // Ações Lendárias
    if (acoesLendarias.length) {
      saida.push('### Ações Lendárias\n');
      for (const al of acoesLendarias) {
        saida.push(`- **${al.nome}:** ${al.resumo}`);
      }
      saida.push('');
    }

    // Lore
    saida.push('### Lore\n');
    saida.push(`**Descrição.** ${lore.descricao}`);
    saida.push('');
    saida.push(`**Ecologia.** ${lore.ecologia}`);
    saida.push('');
    saida.push(`**Comportamento.** ${lore.comportamento}`);
    saida.push('');
    saida.push(`**Táticas.** ${lore.taticas}`);
    saida.push('');
    saida.push(`**Ganchos de Aventura.** ${lore.ganchos[0]}`);
    saida.push('');
    saida.push(`**Frase do Mestre.** ${lore.fraseMestre}`);
    saida.push('');
    saida.push(`*Ambientes:* ${ambientes.join(', ')}`);
    saida.push('');
    saida.push('---');
    saida.push('');

    // Pequena pausa para não sobrecarregar a API
    await new Promise(r => setTimeout(r, 100));
  }

  // Salvar arquivo
  const saidaPath = path.join(ROOT, 'dist', 'monstros-pendentes-completo.md');
  fs.writeFileSync(saidaPath, saida.join('\n'), 'utf8');
  console.log(`\n✓ Arquivo gerado: ${saidaPath}`);
  console.log(`  Total de fichas: ${pendentes.length}`);
  console.log(`  Tamanho: ${(fs.statSync(saidaPath).size / 1024 / 1024).toFixed(1)} MB`);
}

main().catch(e => { console.error('ERRO:', e); process.exit(1); });
