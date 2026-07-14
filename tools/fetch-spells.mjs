// tools/fetch-spells.mjs — DEV-TIME: baixa todas as magias do SRD 5.1 (dnd5eapi.co,
// CC-BY) e grava tools/_spells-dump.json + imprime a tabela mecânica das que FALTAM
// em data/srd.spells.js (comparação por nomeOriginal). O app nunca usa rede.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://www.dnd5eapi.co';
const DUMP = path.join(ROOT, 'tools', '_spells-dump.json');

async function jget(u) { const r = await fetch(API + u); if (!r.ok) throw new Error(r.status + ' ' + u); return r.json(); }

// nomes já presentes no projeto
const g = {}; g.window = g;
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', 'srd.spells.js'), 'utf8'), vm.createContext(g));
const temos = new Set(g.DND_DATA.magias.map((m) => (m.nomeOriginal || m.nome).toLowerCase()));
console.log(`existentes no projeto: ${temos.size}`);

let dump;
if (fs.existsSync(DUMP) && !process.argv.includes('--force')) {
  dump = JSON.parse(fs.readFileSync(DUMP, 'utf8'));
  console.log(`dump em cache: ${dump.length} magias (use --force p/ rebaixar)`);
} else {
  const lista = await jget('/api/2014/spells');
  console.log(`SRD: ${lista.count} magias — baixando detalhes…`);
  dump = [];
  for (const it of lista.results) {
    const d = await jget(it.url);
    dump.push({
      name: d.name, level: d.level, school: d.school && d.school.name,
      time: d.casting_time, range: d.range, components: (d.components || []).join(', '),
      material: d.material || null, duration: d.duration, concentration: !!d.concentration, ritual: !!d.ritual,
      classes: (d.classes || []).map((c) => c.name),
      dice: d.damage && d.damage.damage_at_slot_level ? Object.values(d.damage.damage_at_slot_level)[0]
        : d.damage && d.damage.damage_at_character_level ? Object.values(d.damage.damage_at_character_level)[0] : null,
      dmgType: d.damage && d.damage.damage_type ? d.damage.damage_type.name : null,
      dc: d.dc ? d.dc.dc_type.name + (d.dc.dc_success ? ' ' + d.dc.dc_success : '') : null,
      higher: !!d.higher_level && d.higher_level.length > 0,
      desc1: (d.desc && d.desc[0] || '').slice(0, 220),
    });
    process.stdout.write('.');
  }
  console.log('');
  fs.writeFileSync(DUMP, JSON.stringify(dump, null, 1), 'utf8');
  console.log(`dump salvo: ${DUMP}`);
}

const faltam = dump.filter((d) => !temos.has(d.name.toLowerCase()));
console.log(`\nFALTAM ${faltam.length}:`);
for (const d of faltam.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))) {
  console.log(`${d.level}|${d.name}|${d.school}|${d.time}|${d.range}|${d.components}${d.material ? '(M:' + d.material.slice(0, 40) + ')' : ''}|${d.duration}|${d.concentration ? 'CONC' : ''}${d.ritual ? 'RIT' : ''}|${d.classes.join(',')}|${d.dice || ''} ${d.dmgType || ''}|${d.dc || ''}|${d.higher ? 'HL' : ''}`);
}
