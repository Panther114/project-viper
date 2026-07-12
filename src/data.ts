export type Category='Experimental'|'Air superiority'|'Interceptors'|'Multirole'|'Strike'|'Naval strike'|'Naval fighters'|'Naval'|'Recon / EW'|'Electronic warfare';
export type Aircraft={id:string;name:string;fullName:string;year:number;category:Category;maker:string;role:string;status:'Operational'|'Retired'|'Prototype'|'Development';aliases?:string[];summary:string;crew:string;speed:string;range:string;engine:string;firstFlight:string;service:string;sourceCount:number;predecessor?:string;configs?:{name:string;period:string;note:string}[];internalSlots:string;externalSlots:string;loadout:string;rcsEstimate:string;operators:string;produced:string;images:{top:string;threeQuarter:string}};
const d=(id:string,name:string,fullName:string,year:number,category:Category,maker:string,role:string,status:Aircraft['status'],summary:string,predecessor?:string,aliases?:string[],configs?:Aircraft['configs']):Aircraft=>({id,name,fullName,year,category,maker,role,status,summary,predecessor,aliases,configs,crew:'Claim pending',speed:'Claim pending',range:'Claim pending',engine:'Configuration-specific',firstFlight:`${year}`,service:status,sourceCount:0,internalSlots:'Not applicable',externalSlots:'Research pending',loadout:'Research pending',rcsEstimate:'Not publicly available',operators:'United States',produced:'Research pending',images:{top:'',threeQuarter:''}});
const inventory:Aircraft[]=[
d('xp-59a','XP-59A','Bell XP-59A Airacomet',1942,'Experimental','Bell Aircraft','Jet fighter prototype','Prototype','America’s first jet fighter program established the foundations of domestic turbojet operations.'),
d('f-59a','F-59A','Bell F-59A Airacomet',1944,'Air superiority','Bell Aircraft','Fighter','Retired','The first production American jet fighter; limited performance kept it in training and evaluation roles.','xp-59a'),
d('xp-80','XP-80','Lockheed XP-80 Shooting Star',1944,'Experimental','Lockheed','Fighter prototype','Prototype','Kelly Johnson’s compact prototype became the first broadly successful American jet-fighter lineage.'),
d('f-80c','F-80C','Lockheed F-80C Shooting Star',1948,'Air superiority','Lockheed','Day fighter','Retired','A refined Shooting Star variant that saw extensive combat service during the Korean War.','xp-80'),
d('rf-80a','RF-80A','Lockheed RF-80A',1945,'Recon / EW','Lockheed','Photo reconnaissance','Retired','Camera-equipped reconnaissance conversion of the early Shooting Star.','f-80c'),
d('fh-1','FH-1','McDonnell FH-1 Phantom',1945,'Naval','McDonnell','Carrier fighter','Retired','The first all-jet aircraft to operate from a U.S. carrier in representative service conditions.',undefined,['FD-1']),
d('f-84b','F-84B','Republic F-84B Thunderjet',1946,'Strike','Republic Aviation','Fighter-bomber','Retired','The initial production Thunderjet introduced a durable straight-wing strike-fighter family.'),
d('f-86a','F-86A','North American F-86A Sabre',1947,'Air superiority','North American','Day fighter','Retired','The swept-wing Sabre became the defining American air-superiority fighter of the Korean War.'),
d('f9f-2','F9F-2','Grumman F9F-2 Panther',1947,'Naval','Grumman','Carrier fighter','Retired','Grumman’s robust straight-wing Panther became a mainstay of early Navy jet operations.'),
d('f-89d','F-89D','Northrop F-89D Scorpion',1948,'Interceptors','Northrop','All-weather interceptor','Retired','A radar-equipped interceptor built around large wingtip rocket pods.'),
d('f-94c','F-94C','Lockheed F-94C Starfire',1950,'Interceptors','Lockheed','All-weather interceptor','Retired','The definitive Starfire introduced an extensively redesigned airframe and rocket armament.'),
d('f9f-8','F9F-8','Grumman F9F-8 Cougar',1951,'Naval','Grumman','Carrier fighter','Retired','A swept-wing evolution of the Panther optimized for higher transonic performance.','f9f-2',['F-9J']),
d('f-84f','F-84F','Republic F-84F Thunderstreak',1950,'Strike','Republic Aviation','Fighter-bomber','Retired','A swept-wing redesign that substantially increased the Thunderjet family’s performance.','f-84b'),
d('f-86d','F-86D','North American F-86D Sabre',1949,'Interceptors','North American','All-weather interceptor','Retired','A radar-equipped interceptor sharing the Sabre name but built around a substantially new fuselage.','f-86a'),
d('f-100d','F-100D','North American F-100D Super Sabre',1956,'Strike','North American','Fighter-bomber','Retired','The most numerous Super Sabre variant combined supersonic performance with tactical strike capability.','f-86a'),
d('f-101b','F-101B','McDonnell F-101B Voodoo',1957,'Interceptors','McDonnell','All-weather interceptor','Retired','The two-seat interceptor variant guarded North American airspace through the Cold War.'),
d('rf-101c','RF-101C','McDonnell RF-101C Voodoo',1957,'Recon / EW','McDonnell','Tactical reconnaissance','Retired','A fast photo-reconnaissance aircraft that served prominently during the Cuban Missile Crisis and Vietnam.','f-101b'),
d('f-102a','F-102A','Convair F-102A Delta Dagger',1953,'Interceptors','Convair','All-weather interceptor','Retired','America’s first operational supersonic all-weather interceptor and first operational area-ruled aircraft.'),
d('f-104a','F-104A','Lockheed F-104A Starfighter',1954,'Air superiority','Lockheed','Day fighter','Retired','A radical lightweight interceptor built around speed, climb, and a tiny high-loaded wing.'),
d('f-105d','F-105D','Republic F-105D Thunderchief',1959,'Strike','Republic Aviation','Strike fighter','Retired','The definitive all-weather Thunderchief carried the central burden of early air strikes over North Vietnam.'),
d('f-105g','F-105G','Republic F-105G Wild Weasel',1963,'Recon / EW','Republic Aviation','Suppression of enemy air defenses','Retired','A two-seat electronic-warfare conversion specialized for hunting surface-to-air missile sites.','f-105d'),
d('f-106a','F-106A','Convair F-106A Delta Dart',1956,'Interceptors','Convair','All-weather interceptor','Retired','The ultimate Century Series interceptor paired refined delta aerodynamics with the SAGE defense network.','f-102a'),
d('f-4b','F-4B','McDonnell F-4B Phantom II',1958,'Naval','McDonnell','Fleet defense fighter','Retired','The first major production Phantom combined powerful radar, high performance, and heavy missile armament.',undefined,['F4H-1']),
d('f-4c','F-4C','McDonnell F-4C Phantom II',1963,'Multirole','McDonnell','Multirole fighter','Retired','The Air Force’s first Phantom adaptation brought the naval design into land-based tactical service.','f-4b'),
d('rf-4c','RF-4C','McDonnell RF-4C Phantom II',1964,'Recon / EW','McDonnell','Tactical reconnaissance','Retired','An unarmed reconnaissance Phantom with a lengthened camera nose and extensive sensor suite.','f-4c'),
d('f-4e','F-4E','McDonnell Douglas F-4E Phantom II',1965,'Strike','McDonnell Douglas','Multirole fighter','Retired','A gun-equipped Air Force Phantom with improved radar and a long record of weapons integration.','f-4c'),
d('f-4g','F-4G','McDonnell Douglas F-4G Wild Weasel',1975,'Recon / EW','McDonnell Douglas','Suppression of enemy air defenses','Retired','A specialized F-4E conversion carrying sophisticated radar-homing and threat-location equipment.','f-4e'),
d('f-5a','F-5A','Northrop F-5A Freedom Fighter',1959,'Multirole','Northrop','Lightweight fighter','Retired','A compact, economical supersonic fighter designed for allied air forces and austere operations.'),
d('f-5e','F-5E','Northrop F-5E Tiger II',1972,'Multirole','Northrop','Lightweight fighter','Operational','A more powerful and maneuverable F-5 used extensively for adversary training.','f-5a'),
d('f-111a','F-111A','General Dynamics F-111A Aardvark',1964,'Strike','General Dynamics','All-weather strike aircraft','Retired','A pioneering variable-sweep strike aircraft with terrain-following radar and long-range precision capability.'),
d('ef-111a','EF-111A','General Dynamics EF-111A Raven',1977,'Recon / EW','General Dynamics','Electronic warfare','Retired','An unarmed electronic-attack conversion of the F-111A.','f-111a'),
d('yf-12a','YF-12A','Lockheed YF-12A',1963,'Experimental','Lockheed','High-altitude interceptor prototype','Prototype','A Mach 3 interceptor derivative of the A-12 reconnaissance aircraft.'),
d('yf-14a','YF-14A','Grumman YF-14A Tomcat',1970,'Experimental','Grumman','Fleet fighter prototype','Prototype','The Tomcat prototype emerged from Navy experience with fleet defense and variable-sweep designs.'),
d('f-14a','F-14A','Grumman F-14A Tomcat',1970,'Naval','Grumman','Fleet air-defense fighter','Retired','A long-range carrier fighter pairing variable geometry with the AWG-9 radar and Phoenix missile.','yf-14a'),
d('f-14d','F-14D','Grumman F-14D Super Tomcat',1990,'Naval','Grumman','Multirole carrier fighter','Retired','The final Tomcat combined new engines, digital avionics, and improved sensors.','f-14a'),
d('yf-15a','YF-15A','McDonnell Douglas YF-15A',1972,'Experimental','McDonnell Douglas','Air-superiority prototype','Prototype','The winning FX prototype established the Eagle’s uncompromised air-superiority architecture.'),
d('f-15c','F-15C','McDonnell Douglas F-15C Eagle',1979,'Air superiority','McDonnell Douglas','Air-superiority fighter','Operational','The definitive single-seat Eagle combined exceptional radar reach, acceleration, and payload.','yf-15a'),
d('f-15e','F-15E','McDonnell Douglas F-15E Strike Eagle',1986,'Strike','McDonnell Douglas','Dual-role strike fighter','Operational','A two-seat deep-strike Eagle preserving strong air-to-air performance.','f-15c'),
d('f-15ex','F-15EX','Boeing F-15EX Eagle II',2021,'Air superiority','Boeing','Multirole fighter','Operational','A new-build digital Eagle with open mission systems, expanded payload, and modern electronic warfare.','f-15e'),
d('yf-16a','YF-16A','General Dynamics YF-16A',1974,'Experimental','General Dynamics','Lightweight fighter prototype','Prototype','The Lightweight Fighter winner demonstrated relaxed stability and energy-maneuverability principles.'),
d('f-16a','F-16A','General Dynamics F-16A Fighting Falcon',1976,'Multirole','General Dynamics','Multirole fighter','Retired','The initial production F-16 introduced fly-by-wire control and an exceptional bubble canopy.','yf-16a'),
d('f-16c','F-16C','General Dynamics F-16C Fighting Falcon',1984,'Multirole','General Dynamics','Multirole fighter','Operational','The mature single-seat Fighting Falcon expanded beyond visual range, precision strike, and suppression capabilities.','f-16a',undefined,[{name:'Block 25',period:'1984—1996',note:'First F-16C configuration; APG-68 radar and expanded weapons compatibility.'},{name:'Block 40/42',period:'1988—present',note:'Night precision-attack capability with LANTIRN integration.'},{name:'Block 50/52',period:'1991—present',note:'Improved engines, avionics, and HARM Targeting System integration.'}]),
d('f-16xl','F-16XL','General Dynamics F-16XL',1982,'Experimental','General Dynamics','Cranked-arrow demonstrator','Prototype','Two extensively modified F-16 airframes tested a cranked-arrow wing and large internal fuel volume.','f-16a'),
d('yf-17a','YF-17A','Northrop YF-17 Cobra',1974,'Experimental','Northrop','Lightweight fighter prototype','Prototype','The twin-engine YF-17 lost the Air Force competition but became the basis for the naval Hornet.'),
d('fa-18a','F/A-18A','McDonnell Douglas F/A-18A Hornet',1978,'Naval','McDonnell Douglas','Carrier multirole fighter','Retired','The original Hornet unified fighter and attack missions in an agile carrier aircraft.','yf-17a'),
d('fa-18c','F/A-18C','McDonnell Douglas F/A-18C Hornet',1987,'Naval','McDonnell Douglas','Carrier multirole fighter','Retired','A mature legacy Hornet with expanded weapons, sensors, and night-attack capability.','fa-18a'),
d('fa-18e','F/A-18E','Boeing F/A-18E Super Hornet',1995,'Naval','Boeing','Carrier multirole fighter','Operational','A substantially enlarged, longer-range carrier aircraft replacing the legacy Hornet and Tomcat.','fa-18c'),
d('ea-18g','EA-18G','Boeing EA-18G Growler',2006,'Recon / EW','Boeing','Electronic attack','Operational','An F/A-18F-derived electronic-attack aircraft replacing the EA-6B in carrier air wings.','fa-18e'),
d('yf-22a','YF-22A','Lockheed/Boeing/General Dynamics YF-22A',1990,'Experimental','Lockheed team','Advanced tactical fighter prototype','Prototype','The winning ATF demonstrator combined stealth, supercruise, and thrust vectoring.'),
d('yf-23a','YF-23A','Northrop/McDonnell Douglas YF-23A',1990,'Experimental','Northrop team','Advanced tactical fighter prototype','Prototype','A highly stealthy, fast ATF competitor distinguished by its diamond wing and V-tail.',undefined),
d('f-22a','F-22A','Lockheed Martin F-22A Raptor',1997,'Air superiority','Lockheed Martin','Air-dominance fighter','Operational','A fifth-generation fighter combining low observability, supercruise, sensor fusion, and extreme agility.','yf-22a'),
d('x-35a','X-35A','Lockheed Martin X-35A',2000,'Experimental','Lockheed Martin','JSF demonstrator','Prototype','The conventional-takeoff Joint Strike Fighter demonstrator that evolved into the F-35 family.'),
d('x-35b','X-35B','Lockheed Martin X-35B',2001,'Experimental','Lockheed Martin','STOVL JSF demonstrator','Prototype','The lift-fan demonstrator completed the decisive short-takeoff, supersonic, vertical-landing sequence.','x-35a'),
d('f-35a','F-35A','Lockheed Martin F-35A Lightning II',2006,'Multirole','Lockheed Martin','Multirole stealth fighter','Operational','The conventional runway F-35 variant serves as the family’s lightest and most widely adopted configuration.','x-35a'),
d('f-35b','F-35B','Lockheed Martin F-35B Lightning II',2008,'Strike','Lockheed Martin','STOVL stealth fighter','Operational','A short-takeoff and vertical-landing fighter built around a shaft-driven lift fan.','x-35b'),
d('f-35c','F-35C','Lockheed Martin F-35C Lightning II',2010,'Naval','Lockheed Martin','Carrier stealth fighter','Operational','The carrier F-35 has a larger folding wing, strengthened landing gear, and greater internal fuel.','f-35a'),
d('f-47','F-47','Boeing F-47',2025,'Air superiority','Boeing','Next-generation air-dominance fighter','Development','A crewed next-generation air-dominance platform in engineering and manufacturing development. Public technical details remain limited.','f-22a')];

const service=(id:string,name:string,fullName:string,year:number,category:Category,maker:string,role:string,predecessor?:string,aliases?:string[],operational=false)=>d(id,name,fullName,year,category,maker,role,operational?'Operational':'Retired',`${fullName} was a built, flown U.S. military ${role.toLowerCase()} configuration that entered operational service.`,predecessor,aliases);
const serviceAdditions:Aircraft[]=[
 service('f-59b','F-59B','Bell F-59B Airacomet',1944,'Air superiority','Bell Aircraft','fighter','f-59a'),
 service('f-80a','F-80A','Lockheed F-80A Shooting Star',1945,'Air superiority','Lockheed','day fighter','f-80c',['P-80A']),
 service('f-80b','F-80B','Lockheed F-80B Shooting Star',1947,'Air superiority','Lockheed','day fighter','f-80a',['P-80B']),
 service('rf-80c','RF-80C','Lockheed RF-80C',1950,'Recon / EW','Lockheed','photo-reconnaissance fighter derivative','rf-80a'),
 service('f-84c','F-84C','Republic F-84C Thunderjet',1947,'Strike','Republic Aviation','fighter-bomber','f-84b'),
 service('f-84d','F-84D','Republic F-84D Thunderjet',1948,'Strike','Republic Aviation','fighter-bomber','f-84c'),
 service('f-84e','F-84E','Republic F-84E Thunderjet',1949,'Strike','Republic Aviation','fighter-bomber','f-84d'),
 service('f-84g','F-84G','Republic F-84G Thunderjet',1951,'Strike','Republic Aviation','fighter-bomber','f-84e'),
 service('rf-84f','RF-84F','Republic RF-84F Thunderflash',1952,'Recon / EW','Republic Aviation','tactical reconnaissance fighter derivative','f-84f'),
 service('rf-84k','RF-84K','Republic RF-84K Thunderflash',1955,'Recon / EW','Republic Aviation','air-launched reconnaissance fighter derivative','rf-84f'),
 service('f-86e','F-86E','North American F-86E Sabre',1950,'Air superiority','North American','day fighter','f-86a'),
 service('f-86f','F-86F','North American F-86F Sabre',1952,'Air superiority','North American','day fighter','f-86e'),
 service('f-86h','F-86H','North American F-86H Sabre',1953,'Strike','North American','fighter-bomber','f-86f'),
 service('f-86l','F-86L','North American F-86L Sabre',1956,'Interceptors','North American','all-weather interceptor','f-86d'),
 service('rf-86a','RF-86A','North American RF-86A Sabre',1951,'Recon / EW','North American','photo-reconnaissance fighter derivative','f-86a'),
 service('rf-86f','RF-86F','North American RF-86F Sabre',1952,'Recon / EW','North American','photo-reconnaissance fighter derivative','f-86f'),
 service('f-89a','F-89A','Northrop F-89A Scorpion',1950,'Interceptors','Northrop','all-weather interceptor','f-89d'),
 service('f-89b','F-89B','Northrop F-89B Scorpion',1951,'Interceptors','Northrop','all-weather interceptor','f-89a'),
 service('f-89c','F-89C','Northrop F-89C Scorpion',1951,'Interceptors','Northrop','all-weather interceptor','f-89b'),
 service('f-89h','F-89H','Northrop F-89H Scorpion',1952,'Interceptors','Northrop','all-weather interceptor','f-89d'),
 service('f-89j','F-89J','Northrop F-89J Scorpion',1955,'Interceptors','Northrop','nuclear-capable interceptor','f-89d'),
 service('f-94a','F-94A','Lockheed F-94A Starfire',1949,'Interceptors','Lockheed','all-weather interceptor','f-94c'),
 service('f-94b','F-94B','Lockheed F-94B Starfire',1951,'Interceptors','Lockheed','all-weather interceptor','f-94a'),
 service('f2h-1','F2H-1','McDonnell F2H-1 Banshee',1947,'Naval','McDonnell','carrier fighter'),
 service('f2h-2','F2H-2','McDonnell F2H-2 Banshee',1949,'Naval','McDonnell','carrier fighter','f2h-1'),
 service('f2h-2p','F2H-2P','McDonnell F2H-2P Banshee',1950,'Recon / EW','McDonnell','carrier photo-reconnaissance fighter derivative','f2h-2'),
 service('f2h-3','F-2C','McDonnell F2H-3 Banshee',1951,'Naval','McDonnell','all-weather carrier fighter','f2h-2',['F2H-3']),
 service('f2h-4','F-2D','McDonnell F2H-4 Banshee',1952,'Naval','McDonnell','all-weather carrier fighter','f2h-3',['F2H-4']),
 service('f9f-4','F9F-4','Grumman F9F-4 Panther',1950,'Naval','Grumman','carrier fighter','f9f-2'),
 service('f9f-5','F9F-5','Grumman F9F-5 Panther',1951,'Naval','Grumman','carrier fighter','f9f-4'),
 service('rf-9j','RF-9J','Grumman F9F-8P Cougar',1955,'Recon / EW','Grumman','carrier photo-reconnaissance fighter derivative','f9f-8',['F9F-8P']),
 service('f7u-3','F7U-3','Vought F7U-3 Cutlass',1951,'Naval','Vought','carrier fighter'),
 service('f10b','F-10B','Douglas F3D-2 Skyknight',1951,'Naval','Douglas','all-weather carrier fighter',undefined,['F3D-2']),
 service('ef-10b','EF-10B','Douglas F3D-2Q Skyknight',1951,'Recon / EW','Douglas','electronic-warfare fighter derivative','f10b',['F3D-2Q']),
 service('f3b','F-3B','McDonnell F3H-2 Demon',1955,'Naval','McDonnell','carrier fighter',undefined,['F3H-2']),
 service('mf-3b','MF-3B','McDonnell F3H-2M Demon',1955,'Naval','McDonnell','missile-armed carrier fighter','f3b',['F3H-2M']),
 service('f1c','F-1C','North American FJ-3 Fury',1953,'Naval','North American','carrier fighter',undefined,['FJ-3']),
 service('af-1e','AF-1E','North American FJ-4B Fury',1956,'Strike','North American','carrier fighter-bomber','f1c',['FJ-4B']),
 service('f6a','F-6A','Douglas F4D-1 Skyray',1951,'Naval','Douglas','carrier interceptor',undefined,['F4D-1']),
 service('f-8a','F-8A','Vought F8U-1 Crusader',1955,'Naval','Vought','carrier fighter',undefined,['F8U-1']),
 service('f-8b','F-8B','Vought F8U-1E Crusader',1958,'Naval','Vought','all-weather carrier fighter','f-8a',['F8U-1E']),
 service('f-8c','F-8C','Vought F8U-2 Crusader',1957,'Naval','Vought','carrier fighter','f-8a',['F8U-2']),
 service('f-8d','F-8D','Vought F8U-2N Crusader',1960,'Naval','Vought','all-weather carrier fighter','f-8c',['F8U-2N']),
 service('f-8e','F-8E','Vought F8U-2NE Crusader',1961,'Naval','Vought','multirole carrier fighter','f-8d',['F8U-2NE']),
 service('rf-8a','RF-8A','Vought F8U-1P Crusader',1957,'Recon / EW','Vought','carrier photo-reconnaissance fighter derivative','f-8a',['F8U-1P']),
 service('rf-8g','RF-8G','Vought RF-8G Crusader',1965,'Recon / EW','Vought','carrier photo-reconnaissance fighter derivative','rf-8a'),
 service('f-11a','F-11A','Grumman F11F-1 Tiger',1954,'Naval','Grumman','carrier fighter',undefined,['F11F-1']),
 service('f-100a','F-100A','North American F-100A Super Sabre',1953,'Air superiority','North American','day fighter','f-100d'),
 service('f-100c','F-100C','North American F-100C Super Sabre',1954,'Strike','North American','fighter-bomber','f-100a'),
 service('f-100f','F-100F','North American F-100F Super Sabre',1957,'Strike','North American','two-seat fighter-bomber','f-100d'),
 service('f-101a','F-101A','McDonnell F-101A Voodoo',1954,'Strike','McDonnell','fighter-bomber','f-101b'),
 service('f-101c','F-101C','McDonnell F-101C Voodoo',1955,'Strike','McDonnell','fighter-bomber','f-101a'),
 service('rf-101a','RF-101A','McDonnell RF-101A Voodoo',1954,'Recon / EW','McDonnell','tactical reconnaissance fighter derivative','f-101a'),
 service('f-104c','F-104C','Lockheed F-104C Starfighter',1958,'Strike','Lockheed','tactical fighter','f-104a'),
 service('f-105b','F-105B','Republic F-105B Thunderchief',1955,'Strike','Republic Aviation','fighter-bomber','f-105d'),
 service('f-105f','F-105F','Republic F-105F Thunderchief',1963,'Strike','Republic Aviation','two-seat strike fighter','f-105d'),
 service('f-106b','F-106B','Convair F-106B Delta Dart',1957,'Interceptors','Convair','two-seat interceptor','f-106a'),
 service('f-111d','F-111D','General Dynamics F-111D',1968,'Strike','General Dynamics','all-weather strike fighter','f-111a'),
 service('f-111e','F-111E','General Dynamics F-111E',1969,'Strike','General Dynamics','all-weather strike fighter','f-111a'),
 service('f-111f','F-111F','General Dynamics F-111F',1971,'Strike','General Dynamics','precision strike fighter','f-111a'),
 service('fb-111a','FB-111A','General Dynamics FB-111A',1968,'Strike','General Dynamics','strategic strike fighter derivative','f-111a'),
 service('rf-4b','RF-4B','McDonnell RF-4B Phantom II',1965,'Recon / EW','McDonnell','carrier reconnaissance fighter derivative','f-4b'),
 service('f-4d','F-4D','McDonnell Douglas F-4D Phantom II',1965,'Strike','McDonnell Douglas','multirole fighter','f-4c'),
 service('f-4j','F-4J','McDonnell Douglas F-4J Phantom II',1966,'Naval','McDonnell Douglas','fleet-defense fighter','f-4b'),
 service('f-4n','F-4N','McDonnell Douglas F-4N Phantom II',1972,'Naval','McDonnell Douglas','fleet-defense fighter','f-4b'),
 service('f-4s','F-4S','McDonnell Douglas F-4S Phantom II',1977,'Naval','McDonnell Douglas','fleet-defense fighter','f-4j'),
 service('f-14b','F-14B','Grumman F-14B Tomcat',1987,'Naval','Grumman','fleet-defense fighter','f-14a',['F-14A+']),
 service('f-15a','F-15A','McDonnell Douglas F-15A Eagle',1972,'Air superiority','McDonnell Douglas','air-superiority fighter','f-15c'),
 service('f-15b','F-15B','McDonnell Douglas F-15B Eagle',1973,'Air superiority','McDonnell Douglas','two-seat air-superiority fighter','f-15a'),
 service('f-15d','F-15D','McDonnell Douglas F-15D Eagle',1979,'Air superiority','McDonnell Douglas','two-seat air-superiority fighter','f-15c'),
 service('f-16b','F-16B','General Dynamics F-16B Fighting Falcon',1977,'Multirole','General Dynamics','two-seat multirole fighter','f-16a'),
 service('f-16d','F-16D','General Dynamics F-16D Fighting Falcon',1984,'Multirole','General Dynamics','two-seat multirole fighter','f-16c'),
 service('fa-18b','F/A-18B','McDonnell Douglas F/A-18B Hornet',1978,'Naval','McDonnell Douglas','two-seat carrier multirole fighter','fa-18a',['TF-18A']),
 service('fa-18d','F/A-18D','McDonnell Douglas F/A-18D Hornet',1988,'Naval','McDonnell Douglas','two-seat carrier multirole fighter','fa-18c'),
 service('fa-18f','F/A-18F','Boeing F/A-18F Super Hornet',1995,'Naval','Boeing','two-seat carrier multirole fighter','fa-18e'),
 service('f-117a','F-117A','Lockheed F-117A Nighthawk',1981,'Strike','Lockheed','low-observable strike fighter',undefined,undefined,false)
];
/** V2 museum scope: aircraft that entered U.S. combat-unit service only. */
const ewIds=new Set(['ef-10b','mf-3b','f-105g','ef-111a','f-4g','ea-18g']);
const serviceAircraft:Aircraft[]=Array.from(new Map([...inventory,...serviceAdditions].filter(a=>
  (a.status==='Operational'||a.status==='Retired') &&
  a.category!=='Experimental' &&
  (a.category!=='Recon / EW'||ewIds.has(a.id)) &&
  !/^(X|Y|N)F|^X-/.test(a.name)
).map(a=>[a.id,ewIds.has(a.id)?{...a,category:'Electronic warfare' as Category}:a])).values());

const mergeGroups:{id:string;name:string;members:string[]}[]=[
 {id:'f-59ab',name:'F-59A/B',members:['f-59a','f-59b']},{id:'f-80abc',name:'F-80A/B/C',members:['f-80a','f-80b','f-80c']},
 {id:'f-84bcdeg',name:'F-84B/C/D/E/G',members:['f-84b','f-84c','f-84d','f-84e','f-84g']},{id:'f-86aef',name:'F-86A/E/F',members:['f-86a','f-86e','f-86f']},{id:'f-86dl',name:'F-86D/L',members:['f-86d','f-86l']},
 {id:'f-89-series',name:'F-89A/B/C/D/H/J',members:['f-89a','f-89b','f-89c','f-89d','f-89h','f-89j']},{id:'f-94-series',name:'F-94A/B/C',members:['f-94a','f-94b','f-94c']},
 {id:'f2h-series',name:'F2H-1/2/3/4',members:['f2h-1','f2h-2','f2h-3','f2h-4']},{id:'f9f-panther',name:'F9F-2/4/5',members:['f9f-2','f9f-4','f9f-5']},
 {id:'f8-series',name:'F-8A/B/C/D/E/H/J/K/L',members:['f-8a','f-8b','f-8c','f-8d','f-8e']},{id:'f-100-series',name:'F-100A/C/D/F',members:['f-100a','f-100c','f-100d','f-100f']},
 {id:'f-101-series',name:'F-101A/B/C',members:['f-101a','f-101b','f-101c']},{id:'f-104ac',name:'F-104A/C',members:['f-104a','f-104c']},
 {id:'f-105bdf',name:'F-105B/D/F',members:['f-105b','f-105d','f-105f']},{id:'f-106ab',name:'F-106A/B',members:['f-106a','f-106b']},
 {id:'f-5ae',name:'F-5A/E',members:['f-5a','f-5e']},{id:'f-111adef',name:'F-111A/D/E/F',members:['f-111a','f-111d','f-111e','f-111f']},
 {id:'f-4-series',name:'F-4B/C/D/E/J/N/S',members:['f-4b','f-4c','f-4d','f-4e','f-4j','f-4n','f-4s']},
 {id:'f-14abd',name:'F-14A/B/D',members:['f-14a','f-14b','f-14d']},
 {id:'f-15ab',name:'F-15A/B',members:['f-15a','f-15b']},{id:'f-15cd',name:'F-15C/D',members:['f-15c','f-15d']},
 {id:'f-16ab',name:'F-16A/B',members:['f-16a','f-16b']},{id:'f-16cd',name:'F-16C/D',members:['f-16c','f-16d']},
 {id:'fa-18ab',name:'F/A-18A/B',members:['fa-18a','fa-18b']},{id:'fa-18cd',name:'F/A-18C/D',members:['fa-18c','fa-18d']},{id:'fa-18ef',name:'F/A-18E/F',members:['fa-18e','fa-18f']}
];
const mergedIds=new Set(mergeGroups.flatMap(group=>group.members));
const mergedAircraft=mergeGroups.map(group=>{const members=group.members.map(id=>serviceAircraft.find(a=>a.id===id)).filter(Boolean) as Aircraft[];const base=members.sort((a,b)=>a.year-b.year)[0];return {...base,id:group.id,name:group.name,fullName:`${base.maker} ${group.name} ${base.fullName.split(' ').slice(-2).join(' ')}`,aliases:[...new Set(members.flatMap(item=>[item.name,...(item.aliases??[])]))],year:Math.min(...members.map(item=>item.year))};}).filter(Boolean);
type ResearchedSpec={id:string;designation:string;companyFullName:string;description:string;role:string;firstFlight:string;maxSpeed:string;range:string;internalSlots:string;externalSlots:string;loadout:string;rcsEstimate:string;operators:string|string[];produced:string};
const researchedSpecs=[...earlySpecsJson,...coldWarSpecsJson,...modernSpecsJson] as ResearchedSpec[];
const normalized=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
const specFor=(item:Aircraft)=>researchedSpecs.find(spec=>normalized(spec.id)===normalized(item.name))??(item.id==='f-105bdf'||item.id==='f-105g'?researchedSpecs.find(spec=>spec.id==='f-105b-d-f-g'):undefined)??(item.id==='f-4-series'||item.id==='f-4g'?researchedSpecs.find(spec=>spec.id==='f-4b-c-d-e-g-j-n-s'):undefined);
const researchedFullName=(item:Aircraft,spec:ResearchedSpec)=>{const makerless=item.fullName.replace(item.maker,'').trim();const nickname=makerless.replace(/\b(?:F\/A-|EF-|FB-|AF-|MF-|F-?|F2H-|F7U-|F9F-)[0-9]+[A-Z0-9/-]*\b/gi,'').trim();return `${spec.companyFullName} ${spec.designation}${nickname&& !normalized(spec.designation).includes(normalized(nickname))?` ${nickname}`:''}`.trim()};
const canonicalAircraft=[...serviceAircraft.filter(item=>!mergedIds.has(item.id)),...mergedAircraft].filter(item=>item.id!=='f-59ab');
const imageKeys:Record<string,string>={
 'f-80abc':'003_F-80A-B-C_Shooting_Star','fh-1':'019_FH-1_Phantom','f-84bcdeg':'005_F-84B-C-D-E-G_Thunderjet','f-86aef':'009_F-86A-E-F_Sabre','f2h-series':'021_F2H-1-2-3-4_Banshee','f9f-panther':'023_F9F-2-4-5_Panther','f-89-series':'015_F-89A-B-C-D-H-J_Scorpion','f-86dl':'011_F-86D-L_Sabre_Dog','f-94-series':'017_F-94A-B-C_Starfire','f-84f':'007_F-84F_Thunderstreak','ef-10b':'031_EF-10B_Skyknight','f10b':'029_F-10B_Skyknight','f6a':'041_F-6A_Skyray','f7u-3':'027_F7U-3_Cutlass','f9f-8':'025_F9F-8_Cougar','f-100-series':'047_F-100A-C-D-F_Super_Sabre','f-102a':'051_F-102A_Delta_Dagger','f1c':'037_F-1C_Fury','f-86h':'013_F-86H_Sabre','f-101-series':'049_F-101A-B-C_Voodoo','f-104ac':'053_F-104A-C_Starfighter','f-11a':'045_F-11A_Tiger','f-105bdf':'055_F-105B-D-F-G_Thunderchief','f-105g':'055_F-105B-D-F-G_Thunderchief','f3b':'033_F-3B_Demon','f8-series':'043_F-8A-B-C-D-E-H-J-K-L_Crusader','mf-3b':'035_MF-3B_Demon','af-1e':'039_AF-1E_Fury','f-106ab':'057_F-106A-B_Delta_Dart','f-5ae':'059_F-5A-E_Freedom_Fighter-Tiger_II','f-111adef':'061_F-111A-D-E-F_Aardvark','fb-111a':'063_FB-111A_Aardvark','ef-111a':'065_EF-111A_Raven','f-4-series':'067_F-4B-C-D-E-G-J-N-S_Phantom_II','f-4g':'067_F-4B-C-D-E-G-J-N-S_Phantom_II','f-14abd':'069_F-14A-B-D_Tomcat','f-15ab':'071_F-15A-B_Eagle','f-15cd':'073_F-15C-D_Eagle','f-15e':'075_F-15E_Strike_Eagle','f-15ex':'077_F-15EX_Eagle_II','f-16ab':'079_F-16A-B_Fighting_Falcon','f-16cd':'081_F-16C-D_Fighting_Falcon','fa-18ab':'083_F-A-18A-B_Hornet','fa-18cd':'085_F-A-18C-D_Hornet','fa-18ef':'087_F-A-18E-F_Super_Hornet','ea-18g':'089_EA-18G_Growler','f-117a':'091_F-117A_Nighthawk','f-22a':'093_F-22A_Raptor','f-35a':'095_F-35A_Lightning_II','f-35b':'097_F-35B_Lightning_II','f-35c':'099_F-35C_Lightning_II'
};
const imageUrls=(key:string)=>{if(!key)return {top:'',threeQuarter:''};const match=key.match(/^(\d+)_/);const frontKey=match?`${String(Number(match[1])+1).padStart(3,'0')}${key.slice(match[1].length)}`:key;return {top:`/aircraft/${key}_Top_View.png`,threeQuarter:`/aircraft/${frontKey}_Front_View.png`};};
/** Explicit tree placement (column → aircraft ids). Order of columns is categories. */
export const categories:Category[]=['Air superiority','Interceptors','Multirole','Strike','Electronic warfare','Naval fighters','Naval strike'];
const treePlacement:Record<string,Category>={
  // Air superiority
  'f-80abc':'Air superiority','f-86aef':'Air superiority','f-15ab':'Air superiority','f-15cd':'Air superiority','f-22a':'Air superiority',
  // Interceptors
  'f-89-series':'Interceptors','f-86dl':'Interceptors','f-94-series':'Interceptors','f-102a':'Interceptors','f-106ab':'Interceptors',
  // Multirole
  'f-100-series':'Multirole','f-104ac':'Multirole','f-5ae':'Multirole','f-101-series':'Multirole','f-16ab':'Multirole','f-16cd':'Multirole','f-35a':'Multirole','f-15ex':'Multirole',
  // Strike
  'f-84bcdeg':'Strike','f-84f':'Strike','f-86h':'Strike','f-105bdf':'Strike','f-111adef':'Strike','fb-111a':'Strike','f-15e':'Strike','f-117a':'Strike',
  // Electronic warfare
  'ef-10b':'Electronic warfare','f-105g':'Electronic warfare','f-4g':'Electronic warfare','ef-111a':'Electronic warfare','ea-18g':'Electronic warfare',
  // Naval fighters
  'fh-1':'Naval fighters','f2h-series':'Naval fighters','f9f-panther':'Naval fighters','f10b':'Naval fighters','f6a':'Naval fighters','f7u-3':'Naval fighters','f9f-8':'Naval fighters','f1c':'Naval fighters','f-11a':'Naval fighters','f3b':'Naval fighters','mf-3b':'Naval fighters','f8-series':'Naval fighters','f-14abd':'Naval fighters',
  // Naval strike
  'af-1e':'Naval strike','f-4-series':'Naval strike','fa-18ab':'Naval strike','fa-18cd':'Naval strike','fa-18ef':'Naval strike','f-35b':'Naval strike','f-35c':'Naval strike',
};
export const aircraft:Aircraft[]=canonicalAircraft.map(item=>{const spec=specFor(item);const researched=spec?{...item,fullName:researchedFullName(item,spec),summary:spec.description,role:spec.role,firstFlight:spec.firstFlight,speed:spec.maxSpeed,range:spec.range,internalSlots:spec.internalSlots,externalSlots:spec.externalSlots,loadout:spec.loadout,rcsEstimate:spec.rcsEstimate,operators:Array.isArray(spec.operators)?spec.operators.join('; '):spec.operators,produced:spec.produced}:item;const category=treePlacement[item.id];return category?{...researched,category,images:imageUrls(imageKeys[item.id]??'')}:null}).filter(Boolean).sort((a,b)=>a!.year-b!.year||a!.name.localeCompare(b!.name)) as Aircraft[];
import earlySpecsJson from '../research/specs-early.json';
import coldWarSpecsJson from '../research/specs-coldwar.json';
import modernSpecsJson from '../research/specs-modern.json';
