import {mkdir,readFile,writeFile} from 'node:fs/promises';
const files=['specs-early.json','specs-coldwar.json','specs-modern.json'];
const records=(await Promise.all(files.map(async file=>JSON.parse(await readFile(new URL(`../research/${file}`,import.meta.url),'utf8'))))).flat().filter(record=>record.id!=='F-59A/B');
const unique=[...new Map(records.map(record=>[record.id,{id:record.id,name:record.designation,title:`${record.companyFullName} ${record.designation}`}])).values()];
const publicDir=new URL('../public/',import.meta.url);await mkdir(publicDir,{recursive:true});await writeFile(new URL('search-index.json',publicDir),JSON.stringify(unique));
console.log(`Search index built: ${unique.length} canonical records.`);
