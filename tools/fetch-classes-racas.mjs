import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://www.dnd5eapi.co/api/2014';

// ── Dicionários ─────────────────────────────────────────────────────────
const CLASSE_NOME = {
  barbarian:'Bárbaro', bard:'Bardo', cleric:'Clérigo', druid:'Druida',
  fighter:'Guerreiro', monk:'Monge', paladin:'Paladino', ranger:'Patrulheiro',
  rogue:'Ladino', sorcerer:'Feiticeiro', warlock:'Bruxo', wizard:'Mago'
};

const SUBCLASSE_NOME = {
  berserker:'Berserker', lore:'Conhecimento', devotion:'Devoção',
  life:'Vida', land:'Terra', moon:'Lua', open_hand:'Mão Aberta',
  thief:'Ladrão', champion:'Campeão', draconic:'Dracônico',
  fiend:'Corrupto', evocation:'Evocação', hunter:'Caçador'
};

const RACA_NOME = {
  dragonborn:'Dragonato', dwarf:'Anão', elf:'Elfo', gnome:'Gnomo',
  'half-elf':'Meio-Elfo', 'half-orc':'Meio-Orc', halfling:'Halfling',
  human:'Humano', tiefling:'Tiefling'
};

const SUBRACA_NOME = {
  'hill-dwarf':'Anão da Colina', 'mountain-dwarf':'Anão da Montanha',
  'high-elf':'Alto Elfo', 'wood-elf':'Elfo da Floresta', 'dark-elf-drow':'Drow (Elfo Negro)',
  'lightfoot-halfling':'Halfling Pés-leves', 'stout-halfling':'Halfling Robusto',
  'forest-gnome':'Gnomo da Floresta', 'rock-gnome':'Gnomo das Rochas'
};

const HIT_DIE_NOME = { 6:'d6', 8:'d8', 10:'d10', 12:'d12' };

const PERICIA_NOME = {
  'skill-acrobatics':'Acrobacia','skill-animal-handling':'Adestramento',
  'skill-arcana':'Arcanismo','skill-athletics':'Atletismo',
  'skill-deception':'Enganação','skill-history':'História',
  'skill-insight':'Intuição','skill-intimidation':'Intimidação',
  'skill-investigation':'Investigação','skill-medicine':'Medicina',
  'skill-nature':'Natureza','skill-perception':'Percepção',
  'skill-performance':'Atuação','skill-persuasion':'Persuasão',
  'skill-religion':'Religião','skill-sleight-of-hand':'Prestidigitação',
  'skill-stealth':'Furtividade','skill-survival':'Sobrevivência'
};

const ATRIB_NOME = { str:'Força', dex:'Destreza', con:'Constituição', int:'Inteligência', wis:'Sabedoria', cha:'Carisma' };

function ft(m) {
  if (!m || typeof m !== 'number') return String(m || 9) + ' m';
  const metros = Math.round(m * 0.3048 / 1.5) * 1.5;
  return String(metros) + ' m';
}

// ── Helpers ─────────────────────────────────────────────────────────────
function featName(nome) {
  const mapa = {
    'Rage':'Fúria','Unarmored Defense':'Defesa sem Armadura',
    'Reckless Attack':'Ataque Imprudente','Danger Sense':'Sentido de Perigo',
    'Primal Path':'Caminho Primal','Ability Score Improvement':'Aumento no Valor de Habilidade',
    'Extra Attack':'Ataque Extra','Fast Movement':'Movimento Rápido',
    'Feral Instinct':'Instinto Feral','Brutal Critical':'Crítico Brutal',
    'Relentless Rage':'Fúria Implacável','Persistent Rage':'Fúria Persistente',
    'Indomitable Might':'Força Indomável','Primal Champion':'Campeão Primal',
    'Spellcasting':'Conjuração','Arcane Recovery':'Recuperação Arcana',
    'Arcane Tradition':'Tradição Arcana','Spell Mastery':'Mestria em Magias',
    'Signature Spell':'Magia Marcante',
    'Cantrip':'Truque','Fighting Style':'Estilo de Luta',
    'Action Surge':'Surto de Ação','Second Wind':'Segundo Fôlego',
    'Sneak Attack':'Ataque Furtivo','Cunning Action':'Ação Esperta',
    'Uncanny Dodge':'Esquiva Sobrenatural','Evasion':'Evasão',
    'Reliable Talent':'Talento Confiável','Blindsense':'Sentido às Cegas',
    'Slippery Mind':'Mente Escorregadia','Elusive':'Indefinível',
    'Stroke of Luck':'Golpe de Sorte','Divine Sense':'Sentido Divino',
    'Lay on Hands':'Imposição de Mãos','Divine Smite':'Ímpeto Divino',
    'Sacred Oath':'Juramento Sagrado','Aura of Protection':'Aura de Proteção',
    'Aura of Courage':'Aura de Coragem','Cleansing Touch':'Toque Purificador',
    'Wild Shape':'Forma Selvagem','Druid Circle':'Círculo Druídico',
    'Timeless Body':'Corpo Atemporal','Beast Spells':'Magias Bestiais',
    'Archdruid':'Arquidruida','Bardic Inspiration':'Inspiração de Bardo',
    'Jack of All Trades':'Pau para Toda Obra','Song of Rest':'Canção de Descanso',
    'Expertise':'Perícia','Font of Inspiration':'Fonte de Inspiração',
    'Countercharm':'Contraencanto','Magical Secrets':'Segredos Mágicos',
    'Superior Inspiration':'Inspiração Superior','Favored Enemy':'Inimigo Favorecido',
    'Natural Explorer':'Explorador Natural','Primeval Awareness':'Consciência Primitiva',
    'Hide in Plain Sight':'Esconder-se em Plena Vista','Vanish':'Desaparecer',
    'Foe Slayer':'Flagelo de Inimigos','Fighting Style (Archery)':'Estilo de Luta (Arquearia)',
    'Fighting Style (Defense)':'Estilo de Luta (Defesa)','Fighting Style (Dueling)':'Estilo de Luta (Duelo)',
    'Fighting Style (Great Weapon Fighting)':'Estilo de Luta (Arma Grande)',
    'Fighting Style (Protection)':'Estilo de Luta (Proteção)','Fighting Style (Two-Weapon Fighting)':'Estilo de Luta (Duas Armas)',
    'Ki':'Ki','Unarmored Movement':'Movimento sem Armadura','Monastic Tradition':'Tradição Monástica',
    'Deflect Missiles':'Desviar Projéteis','Slow Fall':'Queda Suave','Stunning Strike':'Golpe Atordoante',
    'Ki-Empowered Strikes':'Golpes Imbuídos de Ki','Stillness of Mind':'Quietude Mental',
    'Purity of Body':'Pureza Corporal','Diamond Soul':'Alma de Diamante',
    'Empty Body':'Corpo Vazio','Perfect Self':'Eu Perfeito',
    'Step of the Wind':'Passo do Vento','Patient Defense':'Defesa Paciente',
    'Flurry of Blows':'Saraivada de Golpes','Wholeness of Body':'Completude Corporal',
    'Tongue of the Sun and Moon':'Língua do Sol e da Lua','Self-Realization':'Autorrealização',
    'Otherworldly Patron':'Patrono Sobrenatural','Pact Magic':'Magia de Pacto',
    'Eldritch Invocations':'Invocações Místicas','Pact Boon':'Favor do Pacto',
    'Mystic Arcanum':'Arcano Místico','Eldritch Master':'Mestre Místico',
    'Metamagic':'Metamagia','Flexible Casting':'Conjuração Flexível',
    'Sorcerous Origin':'Origem Feérica','Font of Magic':'Fonte de Magia',
    'Sorcerous Restoration':'Restauração Feérica','Martial Arts':'Artes Marciais',
    'Mage Hand':'Mão Mágica','Tiny Hut':'Cabana','Familiar':'Familiar',
    'Path feature':'Característica do Caminho','Arcane Tradition feature':'Característica da Tradição Arcana'
  };
  return mapa[nome] || nome;
}

function featDesc(nome) {
  const mapa = {
    'Rage':'Entra em fúria: vantagem em testes de Força e dano bônus, resistência a dano físico, não pode conjurar.',
    'Unarmored Defense':'CA = 10 + Des + Con quando sem armadura.',
    'Reckless Attack':'Vantagem nos ataques corpo a corpo; ataques contra você têm vantagem.',
    'Danger Sense':'Vantagem em testes de resistência de Destreza contra efeitos visíveis.',
    'Primal Path':'Escolha um caminho primal (ex: Berserker) que concede características especiais.',
    'Ability Score Improvement':'Aumente um atributo em +2 ou dois atributos em +1 (máx. 20).',
    'Extra Attack':'Pode atacar duas vezes sempre que realiza a ação de Ataque no seu turno.',
    'Fast Movement':'Deslocamento aumenta em 3 m enquanto sem armadura pesada.',
    'Feral Instinct':'Vantagem em iniciativa. Se surpreendido, pode agir normalmente se entrar em fúria.',
    'Brutal Critical':'Rola um dado de dano extra nos acertos críticos com armas corpo a corpo.',
    'Relentless Rage':'Se cair a 0 PV enquanto em fúria, teste CD 10 para ficar com 1 PV.',
    'Persistent Rage':'Fúria só termina se cair inconsciente ou escolher encerrá-la.',
    'Indomitable Might':'Testes de Força: mínimo 20 no resultado.',
    'Primal Champion':'Força e Constituição aumentam em +4 (máx. 24).',
    'Spellcasting: Wizard':'Pode lançar magias de sua grimório usando Inteligência.',
    'Arcane Recovery':'Uma vez por dia, recupera slots de magia gastos (total até metade do nível).',
    'Arcane Tradition':'Escolha uma escola de magia (ex: Evocação) que concede benefícios.',
    'Spell Mastery':'Escolha uma magia de 1º e uma de 2º nível para conjurar sem gastar slot.',
    'Signature Spell':'Escolha duas magias de 3º nível para conjurar uma vez sem gastar slot.',
    'Divine Sense':'Sentir presença de forças celestiais, infernais ou mortos-vivos a 18 m.',
    'Lay on Hands':'Toque cura PV igual a 5 × nível de paladino. Gasta 5 PV para curar uma doença ou veneno.',
    'Divine Smite':'Gasta um slot de magia para causar dano radiante extra no acerto corpo a corpo.',
    'Sacred Oath':'Juramento que define seu propósito e concede magias e características.',
    'Aura of Protection':'Você e aliados a 3 m somam seu modificador de Carisma nos testes de resistência.',
    'Aura of Courage':'Você e aliados a 3 m não podem ser amedrontados.',
    'Cleansing Touch':'Usa a ação para encerrar uma magia que afeta uma criatura ou objeto.',
    'Wild Shape':'Transforma-se em animal (CR máximo definido pelo nível).',
    'Druid Circle':'Escolha um círculo druídico (ex: Terra, Lua) que concede habilidades.',
    'Timeless Body':'Envelhecimento reduzido a 1/10. Não sofre fragilidade da velhice.',
    'Beast Spells':'Pode conjurar magias enquanto em Forma Selvagem.',
    'Archdruid':'Forma Selvagem ilimitada. Ignora componentes verbais e somáticos.',
    'Bardic Inspiration':'Bônus de 1d6 em testes, ataques ou resistências (cresce com nível).',
    'Jack of All Trades':'Metade do bônus de proficiência (arredondado para baixo) em testes não treinados.',
    'Song of Rest':'Aliados que gastam Dados de Vida durante descanso curto recuperam +1d6 PV.',
    'Expertise':'Duplica o bônus de proficiência em duas perícias.',
    'Font of Inspiration':'Recupera Inspiração de Bardo após descanso curto.',
    'Countercharm':'Até 6 aliados a 9 m têm vantagem contra encantamento e medo.',
    'Magical Secrets':'Aprende magias de qualquer classe.',
    'Superior Inspiration':'Inspiração de Bardo infinita se estiver sem nenhuma no início do combate.',
    'Favored Enemy':'Vantagem em testes para rastrear e lembrar informação sobre um tipo de inimigo.',
    'Natural Explorer':'Terreno difícil não reduz deslocamento. Furtividade em movimento normal.',
    'Primeval Awareness':'Ação para sentir inimigos favoritos a 1,6 km (6 km em seus ambientes naturais).',
    'Hide in Plain Sight':'Gasta 1 minuto criando camuflagem: +10 em Furtividade.',
    'Vanish':'Ação bônus para Esconder-se ou Desengajar.',
    'Foe Slayer':'+2 no dano contra inimigo favorito; pode trocar vantagem por um acerto crítico.',
    'Cunning Action':'Ação bônus para Desengajar, Esconder-se ou Correr.',
    'Uncanny Dodge':'Reação para reduzir dano à metade de um ataque que você vê.',
    'Evasion':'Teste de Destreza bem-sucedido dano zero; falha só metade.',
    'Reliable Talent':'Pode tratar 9 ou menos como 10 em perícias treinadas.',
    'Blindsense':'Percebe criatura invisível ou escondida a 3 m se puder ouvi-la.',
    'Slippery Mind':'Proficiência em testes de resistência de Sabedoria.',
    'Elusive':'Ataques contra você nunca têm vantagem.',
    'Stroke of Luck':'Falha em teste vira sucesso; erro em ataque vira acerto. 1/descanso curto.',
    'Metamagic':'Gasta Pontos de Feitiçaria para modificar magias (ex: Acelerada, Sutil).',
    'Flexible Casting':'Converte slots de magia em Pontos de Feitiçaria e vice-versa.',
    'Sorcerous Origin':'Escolha uma origem (ex: Dracônica) que concede características.',
    'Font of Magic':'Pontos de Feitiçaria = nível do feiticeiro.',
    'Sorcerous Restoration':'Recupera 4 Pontos de Feitiçaria após descanso curto (a partir do nível 20).',
    'Martial Arts':'Pode usar Des para ataques desarmados e armas de monge. Dano cresce com nível.',
    'Unarmored Movement':'Deslocamento aumenta sem armadura. Cresce com nível.',
    'Deflect Missiles':'Reação para reduzir dano de projétil e possivelmente arremessá-lo de volta.',
    'Slow Fall':'Reação para reduzir dano de queda em 5 × nível de monge.',
    'Stunning Strike':'Golpe atordoante: alvo teste CON ou fica atordoado até fim do próximo turno.',
    'Ki-Empowered Strikes':'Ataques desarmados contam como mágicos para superar resistências.',
    'Stillness of Mind':'Ação para encerrar encantamento ou medo.',
    'Purity of Body':'Imune a doenças e veneno.',
    'Diamond Soul':'Proficiência em todos os testes de resistência. Gasta 1 Ki para repetir.',
    'Empty Body':'Invisibilidade e resistência a dano. Gasta 4 Ki por minuto.',
    'Perfect Self':'Recupera 4 Ki no início do combate se tiver 0.',
    'Monastic Tradition':'Escolha uma tradição monástica (ex: Mão Aberta).',
    'Otherworldly Patron':'Vínculo com um ser poderoso (ex: Corrupto) que concede habilidades.',
    'Pact Magic':'Slots de pacto recuperados após descanso curto.',
    'Eldritch Invocations':'Habilidades místicas concedidas pelo patrono. Aprende novas com níveis.',
    'Pact Boon':'Benefício especial do patrono: grimório, lâmina, corrente ou talismã.',
    'Mystic Arcanum':'Magia de 6º ao 9º nível uma vez por descanso longo.',
    'Eldritch Master':'Recupera todos os slots de pacto em 1 minuto, 1 vez por descanso longo.',
    'Fighting Style':'Estilo de combate que concede bônus (ex: -2 para acertar, +10 de dano).',
    'Second Wind':'Ação bônus para recuperar 1d10 + nível de guerreiro PV. 1/descanso.',
    'Action Surge':'Ação adicional extra no seu turno. 1/descanso (2 a partir do 17).',
    'Ki':'Manipula energia ki. Pontos = nível do monge. Recupera após descanso curto.',
    'Fighting Style (Archery)':'+2 em ataques à distância.',
    'Fighting Style (Defense)':'+1 na CA enquanto usa armadura.',
    'Fighting Style (Dueling)':'+2 no dano corpo a corpo com uma mão se a outra estiver livre.',
    'Fighting Style (Great Weapon Fighting)':'Rola novamente 1 ou 2 no dano com arma de duas mãos.',
    'Fighting Style (Protection)':'Reação para impor desvantagem num ataque a um aliado adjacente (usa escudo).',
    'Fighting Style (Two-Weapon Fighting)':'Soma mod de atributo ao dano do ataque com arma secundária.',
    'Pact Magic (Warlock)':'Slots de pacto de nível crescente, recuperados em descanso curto.',
  };
  return mapa[nome] || '';
}

function getClassSpecific(classData, levelData) {
  const cs = levelData.class_specific || {};
  if (classData.index === 'barbarian') {
    return `Fúrias: ${cs.rage_count || 0}, Dano de Fúria: +${cs.rage_damage_bonus || 0}`;
  }
  if (classData.index === 'wizard') {
    return `Recuperação Arcana: níveis ${cs.arcane_recovery_levels || 0}`;
  }
  if (classData.index === 'fighter') {
    if (levelData.level >= 17) return `Surto de Ação: 2 usos`;
    if (levelData.level >= 2) return `Surto de Ação: 1 uso`;
    return '—';
  }
  return '';
}

// ── Fetch helper ────────────────────────────────────────────────────────
async function fetchAPI(path) {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${path}`);
  return res.json();
}

// ── Main ────────────────────────────────────────────────────────────────
async function main() {
  const saida = [
    '# Classes, Subclasses e Raças — SRD 5.1',
    '',
    '> Dados extraídos da [D&D 5e API](https://www.dnd5eapi.co) (SRD 5.1, CC-BY-4.0).',
    '> Referência completa para as 12 classes básicas e 9 raças do SRD 5.1.',
    '',
    '---',
    '',
    '## Sumário',
    '',
    '### Classes',
    '1. [Bárbaro](#b%C3%A1rbaro)',
    '2. [Bardo](#bardo)',
    '3. [Clérigo](#cl%C3%A9rigo)',
    '4. [Druida](#druida)',
    '5. [Guerreiro](#guerreiro)',
    '6. [Ladino](#ladino)',
    '7. [Mago](#mago)',
    '8. [Monge](#monge)',
    '9. [Paladino](#paladino)',
    '10. [Patrulheiro](#patrulheiro)',
    '11. [Bruxo](#bruxo)',
    '12. [Feiticeiro](#feiticeiro)',
    '',
    '### Raças',
    '1. [Anão](#an%C3%A3o)',
    '2. [Dragonato](#dragonato)',
    '3. [Elfo](#elfo)',
    '4. [Gnomo](#gnomo)',
    '5. [Halfling](#halfling)',
    '6. [Humano](#humano)',
    '7. [Meio-Elfo](#meio-elfo)',
    '8. [Meio-Orc](#meio-orc)',
    '9. [Tiefling](#tiefling)',
    '',
    '---',
    ''
  ];

  // ── CLASSES ───────────────────────────────────────────────────────────
  saida.push('# Classes\n');
  const classesList = await fetchAPI('/classes');
  for (const clsRef of classesList.results) {
    const idx = clsRef.index;
    const nomePt = CLASSE_NOME[idx] || clsRef.name;
    console.log(`Buscando classe: ${clsRef.name}...`);

    const data = await fetchAPI(`/classes/${idx}`);
    const levels = await fetchAPI(`/classes/${idx}/levels`);
    const subList = await fetchAPI(`/classes/${idx}/subclasses`);

    const hitDie = data.hit_die || 8;
    const saves = (data.saving_throws || []).map(s => ATRIB_NOME[s.index] || s.name).join(', ');
    const profs = (data.proficiencies || []).map(p => {
      const n = p.name.replace(/^Skill: /,'').replace(/^Saving Throw: /,'').replace(/^Light Armor$/,'Armadura Leve').replace(/^Medium Armor$/,'Armadura Média').replace(/^Heavy Armor$/,'Armadura Pesada').replace(/^Shields$/,'Escudos').replace(/^Simple Weapons$/,'Armas Simples').replace(/^Martial Weapons$/,'Armas Marciais');
      return n;
    });
    const periciasDisponiveis = (data.proficiency_choices || []).flatMap(pc =>
      (pc.from?.options || []).map(o => o.item ? (PERICIA_NOME[o.item.index] || o.item.name) : '')
    ).filter(Boolean);

    // Subclasses
    const subclasses = (subList.results || []).map(s => s.name);

    saida.push(`## ${nomePt}\n`);
    saida.push(`> *${clsRef.name}*\n`);
    saida.push(`**Dado de Vida:** d${hitDie}  `);
    saida.push(`**Testes de Resistência:** ${saves}  `);
    saida.push(`**Proficiências:** ${profs.join(', ')}`);
    if (periciasDisponiveis.length) saida.push(`  \n**Perícias Disponíveis:** Escolha ${data.proficiency_choices?.[0]?.choose || 2} entre: ${periciasDisponiveis.join(', ')}`);
    if (subclasses.length) saida.push(`  \n**Subclasses:** ${subclasses.join(', ')}`);
    saida.push('\n');

    // Tabela de progressão
    saida.push('### Progressão (Nível 1–20)\n');
    saida.push('| Nv | Bônus Prof | Características | PV (acum.) |');
    if (data.index === 'wizard') saida.push(' Truques | Slots por Nível de Magia |');
    saida.push('|---|---|---|---|');

    let pvAcum = 0;
    for (const lv of levels) {
      const nv = lv.level;
      const pb = lv.prof_bonus;
      if (nv === 1) pvAcum = hitDie + Math.floor((hitDie / 2) + 1); // aproximação
      else pvAcum += Math.floor((hitDie / 2) + 1);

      const feats = (lv.features || []).map(f => featName(f.name)).filter(Boolean).join(', ');
      const espec = getClassSpecific(data, lv);
      const extra = espec ? ` (${espec})` : '';

      if (data.index === 'wizard') {
        const sc = lv.spellcasting || {};
        const truques = sc.cantrips_known || 0;
        const slots = [1,2,3,4,5,6,7,8,9].map(i => sc[`spell_slots_level_${i}`] || 0).join('/');
        saida.push(`| ${nv} | +${pb} | ${feats}${extra} | ${pvAcum} | ${truques} | ${slots} |`);
      } else {
        saida.push(`| ${nv} | +${pb} | ${feats}${extra} | ${pvAcum} |`);
      }
    }
    saida.push('');

    // Descrição das características principais
    const hasFeatures = levels.some(l => (l.features || []).length > 0);
    if (hasFeatures) {
      saida.push('### Características Notáveis\n');
      const visto = new Set();
      for (const lv of levels) {
        for (const feat of lv.features || []) {
          if (visto.has(feat.index)) continue;
          visto.add(feat.index);
          const nomeFeat = featName(feat.name);
          const descFeat = featDesc(feat.name);
          if (descFeat) {
            saida.push(`- **${nomeFeat}:** ${descFeat}`);
          }
        }
      }
      saida.push('');
    }

    saida.push('---\n');
    await new Promise(r => setTimeout(r, 100));
  }

  // ── RAÇAS ─────────────────────────────────────────────────────────────
  saida.push('# Raças\n');
  const racesList = await fetchAPI('/races');
  for (const racRef of racesList.results) {
    const idx = racRef.index;
    const nomePt = RACA_NOME[idx] || racRef.name;
    console.log(`Buscando raça: ${racRef.name}...`);

    const data = await fetchAPI(`/races/${idx}`);
    const bonus = (data.ability_bonuses || []).map(b =>
      `${ATRIB_NOME[b.ability_score.index] || b.ability_score.name} +${b.bonus}`
    ).join(', ');
    const langs = (data.languages || []).map(l =>
      l.name === 'Common' ? 'Comum' : l.name === 'Dwarvish' ? 'Anão' : l.name === 'Elvish' ? 'Élfico' : l.name === 'Gnomish' ? 'Gnômico' : l.name === 'Halfling' ? 'Halfling' : l.name === 'Giant' ? 'Gigante' : l.name === 'Draconic' ? 'Dracônico' : l.name === 'Infernal' ? 'Infernal' : l.name === 'Orc' ? 'Orc' : l.name === 'Abyssal' ? 'Abissal' : l.name === 'Celestial' ? 'Celestial' : l.name === 'Deep Speech' ? 'Subcomum' : l.name === 'Primordial' ? 'Primordial' : l.name === 'Sylvan' ? 'Sílfico' : l.name === 'Undercommon' ? 'Subcomum' : l.name === 'Terran' ? 'Terrano' : l.name
    ).join(', ');
    const tam = data.size === 'Medium' ? 'Médio' : data.size === 'Small' ? 'Pequeno' : data.size;
    const desloc = ft(data.speed);
    const idade = data.age || '';
    const alinhamento = data.alignment || '';

    saida.push(`## ${nomePt}\n`);
    saida.push(`> *${racRef.name}*\n`);
    saida.push(`**Tamanho:** ${tam}  `);
    saida.push(`**Deslocamento:** ${desloc}  `);
    saida.push(`**Bônus de Atributos:** ${bonus}  `);
    saida.push(`**Idiomas:** ${langs}  `);
    if (idade) saida.push(`  \n**Idade:** ${idade}  `);
    if (alinhamento) saida.push(`  \n**Tendência:** ${alinhamento}  `);
    saida.push('\n');

    // Traços raciais
    const traitsList = (data.traits || []).map(t => t.index);
    if (traitsList.length) {
      saida.push('### Traços Raciais\n');
      for (const tIdx of traitsList) {
        let tData;
        try {
          tData = await fetchAPI(`/traits/${tIdx}`);
        } catch { continue; }
        const tNome = tData.name === 'Darkvision' ? 'Visão no Escuro' :
          tData.name === 'Dwarven Resilience' ? 'Resiliência Anã' :
          tData.name === 'Stonecunning' ? 'Intuição Rochosa' :
          tData.name === 'Dwarven Combat Training' ? 'Treino de Combate Anão' :
          tData.name === 'Tool Proficiency' ? 'Proficiência em Ferramentas' :
          tData.name === 'Dwarven Toughness' ? 'Resistência Anã' :
          tData.name === 'Draconic Ancestry' ? 'Ancestralidade Dracônica' :
          tData.name === 'Breath Weapon' ? 'Arma de Sopro' :
          tData.name === 'Damage Resistance' ? 'Resistência a Dano' :
          tData.name === 'Draconic Language' ? 'Idioma Dracônico' :
          tData.name === 'Fey Ancestry' ? 'Ancestralidade Feérica' :
          tData.name === 'Trance' ? 'Transe' :
          tData.name === 'Elf Weapon Training' ? 'Treino com Armas Élficas' :
          tData.name === 'Fleet of Foot' ? 'Pés Ligeiros' :
          tData.name === 'Mask of the Wild' ? 'Máscara da Natureza' :
          tData.name === 'Keen Senses' ? 'Sentidos Aguçados' :
          tData.name === 'Lucky' ? 'Sortudo' :
          tData.name === 'Brave' ? 'Corajoso' :
          tData.name === 'Halfling Nimbleness' ? 'Agilidade Halfling' :
          tData.name === 'Gnome Cunning' ? 'Esperteza Gnômica' :
          tData.name === 'Artificer\'s Lore' ? 'Conhecimento de Artífice' :
          tData.name === 'Tinker' ? 'Consertar' :
          tData.name === 'Natural Illusionist' ? 'Ilusionista Natural' :
          tData.name === 'Speak with Small Beasts' ? 'Falar com Animais Pequenos' :
          tData.name === 'Draconic Ancestry (Black)' ? 'Ancestralidade Dracônica (Negro)' :
          tData.name === 'Hellish Resistance' ? 'Resistência Infernal' :
          tData.name === 'Infernal Legacy' ? 'Legado Infernal' :
          tData.name === 'Menacing' ? 'Ameaçador' :
          tData.name === 'Relentless Endurance' ? 'Resistência Implacável' :
          tData.name === 'Savage Attacks' ? 'Ataques Selvagens' :
          tData.name === 'Skill Versatility' ? 'Versatilidade em Perícias' :
          tData.name;
        const tDesc = (tData.desc || []).join(' ');
        saida.push(`- **${tNome}:** ${tDesc}`);
        await new Promise(r => setTimeout(r, 50));
      }
      saida.push('');
    }

    // Sub-raças
    if (data.subraces && data.subraces.length) {
      saida.push('### Sub-raças\n');
      for (const sub of data.subraces) {
        let subData;
        try {
          subData = await fetchAPI(`/subraces/${sub.index}`);
        } catch { continue; }
        const subNome = SUBRACA_NOME[sub.index] || sub.name;
        const subBonus = (subData.ability_bonuses || []).map(b =>
          `${ATRIB_NOME[b.ability_score.index]} +${b.bonus}`
        ).join(', ');
        const subDesc = subData.desc || '';
        const subTraits = (subData.racial_traits || []).map(t => {
          if (t.index === 'dwarven-toughness') return 'Resistência Anã (+1 PV por nível)';
          if (t.index === 'elf-weapon-training') return 'Treino com Armas Élficas';
          if (t.index === 'fleet-of-foot') return 'Pés Ligeiros (deslocamento 10,5 m)';
          if (t.index === 'mask-of-the-wild') return 'Máscara da Natureza (furtividade em terreno natural)';
          if (t.index === 'gnome-cunning') return 'Esperteza Gnômica (vantagem em testes de Int, Sab e Car contra magia)';
          if (t.index === 'artificers-lore') return 'Conhecimento de Artífice (Int dobrada em itens mágicos)';
          if (t.index === 'tinker') return 'Consertar (proficiência em ferramentas de artífice)';
          if (t.index === 'natural-illusionist') return 'Ilusionista Natural (truque prestidigitação)';
          if (t.index === 'speak-with-small-beasts') return 'Falar com Animais Pequenos';
          if (t.index === 'dwarven-combat-training') return 'Treino de Combate Anão (proficiência em armas anãs)';
          if (t.index === 'tool-proficiency') return 'Proficiência em Ferramentas';
          if (t.index === 'stout-resilience') return 'Resiliência Robusta (vantagem contra veneno)';
          if (t.index === 'sunlight-sensitivity') return 'Sensibilidade à Luz do Sol';
          if (t.index === 'superior-darkvision') return 'Visão no Escuro Superior (36 m)';
          if (t.index === 'drow-magic') return 'Magia Drow (truque luz dançante, 1/dia fogo-fátuo e escuridão)';
          if (t.index === 'drow-weapon-training') return 'Treino com Armas Drow';
          return t.name || t.index;
        }).join(', ');
        saida.push(`**${subNome}** ${subBonus ? `(${subBonus})` : ''}  `);
        if (subDesc) saida.push(`  \n${subDesc}  `);
        if (subTraits) saida.push(`  \nTraços: ${subTraits}  `);
        saida.push('\n');
        await new Promise(r => setTimeout(r, 50));
      }
    }

    saida.push('---\n');
    await new Promise(r => setTimeout(r, 100));
  }

  // Salvar
  const saidaPath = path.join(ROOT, 'dist', 'classes-racas-completo.md');
  fs.writeFileSync(saidaPath, saida.join('\n'), 'utf8');
  console.log(`\n✓ Arquivo gerado: ${saidaPath}`);
  console.log(`  Tamanho: ${(fs.statSync(saidaPath).size / 1024).toFixed(0)} KB`);
}

main().catch(e => { console.error('ERRO:', e); process.exit(1); });
