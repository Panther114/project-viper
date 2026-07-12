import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/data.ts',import.meta.url),'utf8');
const serviceSection=source.slice(source.indexOf('const serviceAdditions'));
const ids=[...serviceSection.matchAll(/service\('([^']+)'/g)].map(match=>match[1]);
const duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);
const forbidden=[...serviceSection.matchAll(/service\('[^']+','([^']+)'/g)].map(match=>match[1]).filter(name=>/^(X|Y|N)F|^X-/.test(name));
if(duplicates.length||forbidden.length)throw new Error(`Inventory validation failed. duplicates=${duplicates.join(',')} forbidden=${forbidden.join(',')}`);
if(!source.includes("a.category!=='Experimental'"))throw new Error('Experimental exclusion guard missing');
console.log(`Data validation passed: ${ids.length} explicit service additions; prototype exclusion active.`);
