import {mkdir,readFile,writeFile} from 'node:fs/promises';

const catalog=JSON.parse(await readFile(new URL('../src/data/aircraft-catalog.json',import.meta.url),'utf8'));
const records=catalog.aircraft.map(record=>({id:record.id,name:record.name,title:record.fullName}));
const publicDir=new URL('../public/',import.meta.url);
await mkdir(publicDir,{recursive:true});
await writeFile(new URL('search-index.json',publicDir),JSON.stringify(records));
console.log(`Search index built: ${records.length} canonical records.`);
