export type Confidence='official_claim'|'archival_record'|'confirmed'|'incomplete'|'unknown';
export type Source={id:string;title:string;publisher:string;url:string;kind:'designation-authority'|'service-history'|'program-office'|'model-platform';retrieved:string};
export type Claim<T=string|number>={id:string;field:string;value:T;unit?:string;originalUnit?:string;conditions?:Record<string,string>;variantId:string;configuration?:string;effectiveFrom?:number;effectiveTo?:number|null;sourceId:string;sourceLocation?:string;confidence:Confidence;conflictNotes?:string};

export const sources:Source[]=[
 {id:'src-dod-mds',title:'Mission Design Series designation system',publisher:'U.S. Department of Defense',url:'https://www.esd.whs.mil/Directives/issuances/dodi/',kind:'designation-authority',retrieved:'2026-07-12'},
 {id:'src-usaf-museum',title:'Aircraft fact sheets',publisher:'National Museum of the United States Air Force',url:'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/',kind:'service-history',retrieved:'2026-07-12'},
 {id:'src-nhhc',title:'Aircraft histories and designation records',publisher:'Naval History and Heritage Command',url:'https://www.history.navy.mil/',kind:'service-history',retrieved:'2026-07-12'},
 {id:'src-navair',title:'Aircraft and weapons program files',publisher:'Naval Air Systems Command',url:'https://www.navair.navy.mil/product/Aircraft-Weapons',kind:'program-office',retrieved:'2026-07-12'},
 {id:'src-usaf-facts',title:'United States Air Force fact sheets',publisher:'U.S. Air Force',url:'https://www.af.mil/About-Us/Fact-Sheets/',kind:'program-office',retrieved:'2026-07-12'}
];

export const claims:Claim[]=[
 {id:'claim-f16c-config-01',field:'radar',value:'AN/APG-68 family',variantId:'f-16c',configuration:'Block-dependent',sourceId:'src-usaf-facts',confidence:'incomplete',conflictNotes:'Specific radar subvariants require block and date-level source confirmation.'}
];
