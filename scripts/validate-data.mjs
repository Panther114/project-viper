import {readdir,readFile} from 'node:fs/promises';

const catalog=JSON.parse(await readFile(new URL('../src/data/aircraft-catalog.json',import.meta.url),'utf8'));
const required=[
  'id','name','fullName','year','category','maker','role','status','summary','crew',
  'speed','range','engine','firstFlight','service','internalSlots',
  'externalSlots','loadout','rcsEstimate','built',
  'operatorCountries','images',
];
const removedFields=['sourceCount','produced','operators','configs'];

if(catalog.schemaVersion!==1)throw new Error(`Unsupported aircraft catalog schema: ${catalog.schemaVersion}`);
if(!Array.isArray(catalog.categories)||!catalog.categories.length)throw new Error('Aircraft catalog categories are missing');
if(!Array.isArray(catalog.aircraft)||!catalog.aircraft.length)throw new Error('Aircraft catalog records are missing');
if(!Array.isArray(catalog.sources))throw new Error('Aircraft catalog sources are missing');
if(!Array.isArray(catalog.claims))throw new Error('Aircraft catalog claims are missing');

const ids=new Set();
for(const [index,record] of catalog.aircraft.entries()){
  const missing=required.filter(key=>!(key in record));
  if(missing.length)throw new Error(`Aircraft record ${index} is missing: ${missing.join(', ')}`);
  const legacy=removedFields.filter(key=>key in record);
  if(legacy.length)throw new Error(`${record.id} contains removed fields: ${legacy.join(', ')}`);
  if(typeof record.id!=='string'||!record.id)throw new Error(`Aircraft record ${index} has an invalid id`);
  if(ids.has(record.id))throw new Error(`Duplicate aircraft id: ${record.id}`);
  ids.add(record.id);
  if(!catalog.categories.includes(record.category))throw new Error(`${record.id} has unknown category: ${record.category}`);
  if(!Number.isInteger(record.year)||record.year<1900)throw new Error(`${record.id}.year must be a valid integer year`);
  if(!Number.isInteger(record.built)||record.built<0)throw new Error(`${record.id}.built must be a non-negative integer`);
  if(!Array.isArray(record.operatorCountries)||!record.operatorCountries.length||record.operatorCountries.some(country=>typeof country!=='string'||!country))throw new Error(`${record.id}.operatorCountries must be a non-empty string array`);
  if(typeof record.crew!=='string'||!record.crew||/pending/i.test(record.crew))throw new Error(`${record.id}.crew is incomplete`);
  if(typeof record.engine!=='string'||!record.engine||/configuration-specific|pending/i.test(record.engine))throw new Error(`${record.id}.engine is incomplete`);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(record.firstFlight)||Number.isNaN(Date.parse(`${record.firstFlight}T00:00:00Z`)))throw new Error(`${record.id}.firstFlight must use YYYY-MM-DD`);
  if(typeof record.images!=='object'||typeof record.images.top!=='string'||typeof record.images.threeQuarter!=='string')throw new Error(`${record.id}.images is invalid`);
}

for(const record of catalog.aircraft){
  if(record.predecessor&&!ids.has(record.predecessor))throw new Error(`${record.id} references unknown predecessor: ${record.predecessor}`);
}

const sourceIds=new Set(catalog.sources.map(source=>source.id));
for(const claim of catalog.claims){
  if(!ids.has(claim.variantId))throw new Error(`${claim.id} references unknown aircraft: ${claim.variantId}`);
  if(!sourceIds.has(claim.sourceId))throw new Error(`${claim.id} references unknown source: ${claim.sourceId}`);
}

const fleetFactsSource=await readFile(new URL('../src/fleet-facts.ts',import.meta.url),'utf8');
const countryIso=new Map(
  [...fleetFactsSource.matchAll(/^\s*(?:'([^']+)'|([A-Za-z ]+)): '([a-z]{2})',$/gm)]
    .map(match=>[(match[1]??match[2]).trim(),match[3]]),
);
const flagFiles=new Set((await readdir(new URL('../public/flags/',import.meta.url))).filter(file=>file.endsWith('.png')).map(file=>file.slice(0,-4)));
for(const country of new Set(catalog.aircraft.flatMap(record=>record.operatorCountries))){
  const iso=countryIso.get(country);
  if(!iso)throw new Error(`Operator country has no ISO mapping: ${country}`);
  if(!flagFiles.has(iso))throw new Error(`Operator country has no local flag asset: ${country} (${iso}.png)`);
}

console.log(`Data validation passed: ${catalog.aircraft.length} unified aircraft records across ${catalog.categories.length} categories.`);
