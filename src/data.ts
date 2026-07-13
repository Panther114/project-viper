import catalogJson from './data/aircraft-catalog.json';

export type Category=
  | 'Experimental'
  | 'Air superiority'
  | 'Interceptors'
  | 'Multirole'
  | 'Strike'
  | 'Naval strike'
  | 'Naval fighters'
  | 'Naval'
  | 'Recon / EW'
  | 'Electronic warfare';

export type Aircraft={
  id:string;
  name:string;
  fullName:string;
  year:number;
  category:Category;
  maker:string;
  role:string;
  status:'Operational'|'Retired'|'Prototype'|'Development';
  aliases?:string[];
  summary:string;
  crew:string;
  speed:string;
  range:string;
  engine:string;
  firstFlight:string;
  service:string;
  predecessor?:string;
  internalSlots:string;
  externalSlots:string;
  loadout:string;
  rcsEstimate:string;
  built:number;
  operatorCountries:string[];
  images:{top:string;threeQuarter:string};
};

type AircraftCatalog={
  schemaVersion:1;
  categories:Category[];
  aircraft:Aircraft[];
};

const catalog=catalogJson as AircraftCatalog;

export const categories:Category[]=catalog.categories;
export const aircraft:Aircraft[]=catalog.aircraft;
