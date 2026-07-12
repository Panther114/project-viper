import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/relationships.ts',import.meta.url),'utf8');
const allowed=['direct_development','variant_of','derived_from','competed_against','technology_influence','mission_successor','operational_replacement','redesignated_as','converted_from'];
const used=[...source.matchAll(/type:'([^']+)'/g)].map(match=>match[1]);
const invalid=used.filter(type=>!allowed.includes(type));
if(invalid.length)throw new Error(`Invalid relationship types: ${invalid.join(',')}`);
console.log(`Relationship validation passed: ${used.length} explicit contextual relationships.`);
