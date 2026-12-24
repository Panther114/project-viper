"""Generate missing aircraft illustrations with the Codex CLI image tool.

    python scripts/generate-aircraft-images.py [aircraft-id ...]

Requires the Codex CLI and Pillow. Aircraft that already have both views are
skipped, so the command can be repeated after a usage limit resets. Review the new
files before committing them.
"""
import json, re, shutil, subprocess, sys, threading, glob, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))).replace('\\', '/')
HERE = f'{REPO}/.cache/images'
os.makedirs(HERE, exist_ok=True)
LIBRARY = f'{REPO}/src/data/aircraft-library.json'
HOME = os.path.expanduser('~')
CODEX = ['node', os.path.join(os.path.dirname(shutil.which('codex')), 'node_modules/@openai/codex/bin/codex.js')]

# id | related existing aircraft used as a geometry reference (or -) | distinguishing features
SPEC = """
harrier-gr1-gr3|-|RAF single seat V/STOL, shoulder anhedral wing, big semicircular side intakes, four vectoring nozzles, outrigger wheels near wingtips, GR.3 pointed laser nose
harrier-ii-gr5-gr7-gr9|-|RAF Harrier II, larger composite wing with leading edge root extensions, raised canopy, outriggers mid-wing, four vectoring nozzles
fa-50|-|Korean light fighter, two-seat tandem, leading edge extensions, single engine, side intakes under the wing root, wingtip missile rails, grey ROKAF
f-51d-rokaf|-|propeller fighter, bubble canopy, four-blade propeller, belly radiator scoop, laminar wing, tail wheel, Republic of Korea Air Force taegeuk roundel
jf-17-block-iii-paf|jf-17|Pakistan JF-17 Block III, single seat, diverterless intakes, larger AESA radome, holographic HUD
a-7|-|A-7 Corsair II, stubby fuselage, chin intake under nose radome, high swept wing, single seat
ea-7l|-|two-seat A-7 Corsair II electronic aggressor, lengthened fuselage with humped tandem canopy, chin intake, high swept wing, US Navy
f-101b|f-101-series|two-seat tandem all-weather interceptor version with infrared sensor before the windscreen, twin engines, high T-tail, USAF
f-104g-rocaf|f-104ac|F-104G, Republic of China Air Force roundel (white sun on blue)
f-14bd|f-14abd|F-14D with larger F110 nozzles and twin chin sensor pod, two seat, variable sweep wings shown spread
f-4e-kurnass-2000|f-4e|Israeli two-seat F-4E, camouflage in grey tones, Israeli Star of David roundel, refuelling receptacle
f-4ej-kai|f-4ej|Japanese F-4EJ Kai, hinomaru roundel
f-7p|j-7e-g|Pakistani F-7P, small delta wing, nose intake with shock cone, single seat, Pakistan roundel
f2h-2p|f2h-series|photo reconnaissance Banshee with lengthened camera nose without cannon, straight wing, tip tanks, US Navy
f3h-2n|f3b|F3H Demon, single seat carrier fighter, swept wing, side intakes beside cockpit, tail exhaust under a boom, US Navy
f7u-3m|f7u-3|F7U-3M Cutlass, tailless swept wing with twin fins mid-wing, very tall nose gear, four Sparrow missiles
f9f-5p|f9f-panther|F9F-5P Panther with longer camera nose, straight wing, tip tanks, US Navy
f9f-6|f9f-8|F9F-6 Cougar, swept wing and tailplane, wing root intakes, no tip tanks, US Navy
f9f-8p|f9f-8|F9F-8P Cougar with long camera nose, swept wing, US Navy
fiat-g91y|fiat-g91r|Fiat G.91Y, twin engine version with two nozzles, single seat, Italian roundel
fj-1|-|FJ-1 Fury, straight unswept wing, nose intake, bubble canopy, short barrel fuselage, US Navy, tip tanks
fj-2|f-86aef|FJ-2 Fury, navalised swept wing F-86, nose intake, 20 mm cannon, US Marines, dark overall
fj-4|af-1e|FJ-4 Fury, single seat, deep spine, thin swept wing, low-set tailplane, US Navy
hal-ajeet|gnat-ajeet|tiny single seat shoulder wing swept fighter, side intakes, Indian Air Force roundel
hunter-fr10|hunter-fighter|Hunter FR.10 with camera nose ports, wing root intakes, single seat RAF camouflage
iai-kfir-c2|iai-nesher|Kfir C.2, delta wing with fixed canards, longer drooped nose, dorsal fin air scoop, Israeli roundel
iai-kfir-c7|iai-kfir|Kfir C.7, delta with canards and extra pylons, Israeli roundel
j-20a-ws15|j-20-a|J-20A stealth canard delta, raised spine behind canopy, serrated nozzles, PLAAF star-bar roundel
j-20s|j-20-a|two-seat tandem J-20S stealth canard delta, long two-seat canopy, PLAAF roundel
j-35a|-|Shenyang J-35A land based twin engine stealth fighter, trapezoidal wing, twin canted fins, single seat, PLAAF roundel
j-5a|j-5|J-5A radar nose lip on the intake (MiG-17PF copy), swept wing with fences, PLAAF roundel
j-6a|j-6|J-6A radar equipped MiG-19 copy with small radome on the intake lip, highly swept wing, twin engines, PLAAF roundel
jz-6|j-6|JZ-6 reconnaissance J-6, a Chinese MiG-19: very sharply swept wings (about 55 degrees) with one tall full-chord wing fence on each side, NO wingtip tanks, one round nose intake with a vertical splitter and no side intakes, twin engine nozzles side by side, large swept tail fin, camera windows under the forward fuselage, no radar, PLAAF roundel
jz-8|j-8-i-family|JZ-8F reconnaissance J-8, large centreline camera pod, delta wing, twin engines, PLAAF roundel
kf-5ef|f-5ef|Korean assembled single-seat F-5E Tiger II with exactly ONE vertical tail fin, small leading edge extensions, twin engines, ROKAF roundel
meteor-fr-pr|meteor-f-family|Meteor FR.9 with camera nose ports, straight wing, two engine nacelles mid-wing, RAF roundel
mig-15rbis|mig-15-bis|photo reconnaissance MiG-15, camera fairing, two drop tanks, Soviet red star
mig-21fl|mig-21-pf-family|MiG-21FL, narrow spine, nose intake with shock cone, delta wing, Indian roundel
mig-21m-mf|mig-21-s-sm|MiG-21MF, broad spine, delta wing, Indian roundel
mig-21r|mig-21-s-sm|MiG-21R reconnaissance with centreline sensor pod, wingtip fairings, Soviet red star
mig-25r|mig-25p|MiG-25R with slim pointed camera nose, side looking windows, squared wingtips without missiles, Soviet red star
mig-27upg|mig-27-md|MiG-27 with flat sloped duck nose, variable sweep wing, Indian roundel
mirage-2000i-ti|mirage-2000h|Israeli-named Indian upgraded Mirage 2000I, delta wing, Indian roundel
mirage-5f-rose-2|mirage-5f|Mirage 5 with chin FLIR fairing, slim nose, delta wing, Pakistan roundel
mirage-5f-rose-3|mirage-5f|Mirage 5 ROSE III with chin sensor turret, delta wing, Pakistan roundel
mirage-5pa2|mirage-5f|Mirage 5 with radar nose radome, delta wing, Pakistan roundel
mirage-5pa3|mirage-5f|Mirage 5 anti-ship version with larger radome and one Exocet missile under the fuselage, Pakistan roundel
mirage-f1cr|mirage-f1c|reconnaissance Mirage F1 with sensor fairing under the nose, high swept wing, French tricolour roundel
mirage-iiio-rose-1|mirage-iii-family|Australian built Mirage IIIO upgraded, delta wing, Pakistan roundel
mirage-iiir|mirage-iiie|Mirage IIIR with flat-sided camera nose with windows, delta wing, French roundel
mirage-iiird|mirage-iiie|Mirage IIIRD with camera nose and Doppler fairing, delta wing, French roundel
mirage-iiirj|mirage-iiic|Mirage IIICJ with camera nose, delta wing, Israeli roundel
mirage-iiirp|mirage-iiie|Mirage IIIRP camera nose, delta wing, Pakistan roundel
rf-101|f-101-series|RF-101 Voodoo single seat with long flat camera nose, twin engines, high T-tail, USAF
rf-104g|f-104ac|RF-104G with ventral camera pod and no cannon, German Luftwaffe iron cross
rf-4c|f-4-series|RF-4C with longer slim pointed camera nose, two seat, USAF
rf-4ej|f-4ej|RF-4EJ with reconnaissance pod on centreline, hinomaru roundel
rf-5a|f-5ae|RF-5A with chisel camera nose, tip tanks, ROKAF roundel
rf-5e|f-5ef|RF-5E Tigereye with chisel camera nose, Republic of China Air Force roundel
rf-8|f8-series|RF-8G Crusader, flat sided forward fuselage with camera windows, high wing, two ventral fins, US Navy
rf-80|f-80abc|RF-80 with camera nose with windows and no guns, straight wing, tip tanks, USAF
rf-84f|f-84f|RF-84F Thunderflash with pointed camera nose and wing root intakes, swept wing, USAF
rf-86f|f-86aef|RF-86F Sabre with camera bulges beside the lower nose, USAF
saab-j21r|-|Saab J 21R, twin tail booms, high horizontal tail joining the fins, central nacelle with jet exhaust, straight wing, Swedish three crowns roundel
saab-j32e|saab-j32b|J 32E Lansen electronic warfare, two seat tandem, swept wing, jamming pods under wings, Swedish roundel
saab-jas39e|saab-jas39-ad|Gripen E, delta with close coupled canards, larger intakes, wingtip missile rails, Swedish roundel
saab-s29c|saab-j29|S 29C Tunnan reconnaissance, barrel fuselage, camera nose below intake, swept high wing, Swedish roundel
saab-s35e|saab-j35|S 35E Draken with camera nose windows, double delta wing, Swedish roundel
su-17m2r-m3r|su-17m-m2|Su-17M3R with centreline reconnaissance pod, variable sweep outer wings shown spread, Soviet red star
su-17m3p|su-17m3-m4|Su-17M3P with anti-radiation missile and targeting pod, variable sweep wings, Soviet red star
super-mystere-saar|super-mystere-b2|re-engined Super Mystere with extended rear fuselage, swept wing, oval nose intake, Israeli roundel
supermarine-attacker|-|Attacker FB.50, tail wheel undercarriage jet, straight laminar wing, side intakes, fat ventral tank, Pakistan roundel
swift-fr5|swift-fighter|Swift FR.5 with camera nose, swept wing, side intakes, ventral tank, RAF roundel
yak-25rv|-|Yak-25RV high altitude, long unswept straight wing, single seat, two engine nacelles under wing, bicycle gear, Soviet red star
yak-27r|yak-28p|Yak-27R two seat reconnaissance, swept wing with engine nacelles, pointed camera nose with windows, Soviet red star
f-89-series|-|F-89 Scorpion: thick thin-chord straight wing with very large wingtip fuel and rocket pods, ONE tall single vertical fin with the tailplane mounted part way up it (no twin booms), two engines low in a deep fuselage with side intakes, solid radar nose without gun barrels, tandem two-seat canopy, USAF
f3b|-|F3H Demon: ONE engine, swept wing and swept low tailplane (not a T-tail), side intakes beside the cockpit, engine exhaust under a long tail boom that carries the single fin, no wingtip tanks, no engine pods, US Navy
mf-3b|-|F3H-2M Demon missile carrier: ONE engine, swept wing, side intakes, exhaust under a tail boom carrying the single fin, four Sparrow missiles, no tip tanks, no engine pods, US Navy
f10b|-|F3D Skyknight: fat deep fuselage with SIDE BY SIDE two-seat canopy, two engines slung low under the fuselage at the wing roots (not nacelles out on the wing), straight mid wing, conventional tail with low-to-mid tailplane (not a T-tail), large black radome, US Marines
ef-10b|-|EF-10B Skyknight electronic warfare: fat deep fuselage with SIDE BY SIDE two-seat canopy, two engines low on the fuselage sides at the wing roots, straight mid wing, conventional tail (not a T-tail), antenna fairings, US Marines
f1c|-|FJ-3 Fury: navalised F-86 Sabre, large oval nose intake, 35 degree swept wing, swept low tailplane, single engine, no nacelles or pods on the fuselage, US Navy
f6a|-|F4D Skyray: tailless rounded bat-shaped delta wing with NO horizontal tailplane, single swept fin, two semicircular intakes at the wing roots, one engine, US Navy
f9f-8|-|F9F-8 Cougar: clearly SWEPT wing and swept tailplane, wing root intakes, no tip tanks, single seat, longer nose, US Navy dark blue rendered in gray
f-84f|-|F-84F Thunderstreak: strongly swept wing (40 degrees) and swept tail, oval nose intake, canopy faired into a dorsal spine, underwing tanks, NO wingtip tanks, USAF
f-86dl|-|F-86D Sabre Dog: large rounded black radar radome ABOVE a chin intake (distinct two-part nose), swept wing, afterburner, no gun ports, single seat, no national insignia
af-1e|-|FJ-4B Fury: nose intake, deep dorsal spine, thin swept wing, swept LOW tailplane (not a T-tail), single seat, underwing Bullpup missiles, US Navy
cf-101|-|F-101B Voodoo: long fuselage, SWEPT short wings, two engines with intakes in the wing roots, exhausts under a rear tail boom, swept T-tail with tailplane high on the fin, tandem two seats, no national insignia
f2h-series|-|F2H Banshee: straight unswept wing, two engines buried INSIDE the thick wing roots with oval intakes in the leading edge (no external nacelles), wingtip tanks, nose cannon, conventional tail, US Navy
p-59|-|P-59 Airacomet: TWIN engines tucked under the wing roots on both sides of the fuselage with two intakes, straight large rounded wing, pointed solid nose (no nose intake), high-set tailplane, tricycle gear, early USAAF star
mig-9|-|MiG-9: single oval nose intake split for two engines that exhaust side by side under the rear fuselage below a tail boom, straight unswept mid wing, NO wing nacelles, nose cannon, Soviet red star
cf-104|-|F-104 Starfighter single seat: very short trapezoid straight wing, T-tail, long pointed nose, side intakes with shock cones, wingtip tanks, no national insignia
cf-188|-|F/A-18A Hornet single seat: leading edge extensions, twin canted fins, two engines, no national insignia
cf-5|-|F-5A Freedom Fighter single seat: slim nose, small thin wing with wingtip tanks, two small engines, single fin, no national insignia
canadair-sabre-mk56|-|F-86 Sabre day fighter: nose intake, 35 degree swept wing, bubble canopy, underwing tanks, no national insignia, no lettering or serial numbers
j-5|-|MiG-17F: round nose intake with splitter, sharply swept wing with three tall wing fences per side, afterburner, mid-set tailplane on a swept fin, no national insignia
j-7-i-ii|-|MiG-21F-13 style: nose intake with shock cone, small clipped delta wing, swept tailplane, single ventral fin, no national insignia
j-7c-d|-|late MiG-21 with broad dorsal spine, nose intake with shock cone, clipped delta wing, single seat, no national insignia
j-11a|-|Su-27 Flanker single seat: blended body, twin vertical fins, two widely spaced engines, tail sting, wingtip missile rails, no national insignia
yak-28pp|-|Yak-28PP electronic warfare: glazed nose, tandem two seats, long engine nacelles under a swept high wing, tall swept fin with high tailplane, bicycle gear, antenna fairings, Soviet red star
su-15|-|Su-15: long pointed radome, two rectangular side intakes, delta wing, twin engines, swept tailplane, single seat, Soviet red star
mig-21-pf-family|-|MiG-21PF: large nose intake with shock cone, small delta wing, single seat, swept fin and tailplane, Soviet red star
javelin|-|Gloster Javelin: very large thick delta wing, huge triangular T-tail with delta tailplane on top of the fin, two engines with side intakes, tandem two seats, long radome, RAF roundel
mig-29smt-ubt-upg|-|MiG-29SMT: enlarged dorsal spine, twin canted fins, two underslung engines, blended wing root extensions, Russian red star, whole aircraft visible including both wingtips
su-34|-|Su-34: broad flattened duckbill nose with SIDE BY SIDE two seats, canards, twin vertical fins, long thick tail sting, tandem main wheels, whole aircraft visible including both wingtips
lightning-f-family|-|English Electric Lightning: two engines STACKED one above the other giving a deep fuselage, sharply swept wing (60 degrees) with squared-off cut tips (not a delta), nose intake with central cone, low swept tailplane, belly tank, RAF roundel
saab-j32b|-|Saab J 32B Lansen: exactly TWO seats in tandem, swept low wing, side intakes, pointed radome, single engine, Swedish three crowns roundel
f-106ab|-|F-106A Delta Dart: large delta wing with NO wingtip pods or tanks, area ruled fuselage, side intakes set far back, squared-top swept fin, single seat, USAF
f-11a|-|F11F-1 Tiger: slim single-engine carrier fighter with a POINTED SOLID nose (no nose intake), two small semicircular SIDE intakes beside and behind the cockpit, area ruled wasp waist, thin swept mid wing, one exhaust, no tip tanks, US Navy
j-6|jz-6|MiG-19S day fighter: same airframe as the second image, very sharply swept wing with fences, NO wingtip tanks, nose cannon in wing roots, no camera windows, no national insignia
mig-19-interceptors|jz-6|MiG-19PM interceptor: same airframe as the second image plus a radar fairing on the upper intake lip and in the centre splitter, missiles under the wings, NO wingtip tanks, no camera windows, Soviet red star
mystere-ii|-|Dassault Mystere IIC: oval nose intake, 30 degree swept wing and tailplane, single engine, single seat, French roundel, keep a very wide empty gap between the two views
fh-1|-|FH-1 Phantom, the small 1945 naval jet (NOT the F-4): short straight unswept wing with NO wingtip tanks, two small turbojets buried in the wing roots, rounded pointed nose, bubble canopy far forward, conventional tail, US Navy
hunter-fighter|hunter-fr10|Hawker Hunter F.6 day fighter: same airframe as the second image with a smooth pointed nose without camera windows, RAF roundel
swift-fighter|swift-fr5|Supermarine Swift F.4: same airframe as the second image with a solid nose without camera windows, RAF roundel
mirage-f1c|mirage-f1cr|Mirage F1C interceptor single seat: same airframe as the second image without the camera fairing, French roundel
jf-17|jf-17-block-iii-paf|JF-17 Thunder: same airframe as the second image, single seat, no national insignia
mirage-2000-5ei|mirage-2000i-ti|Mirage 2000-5 single seat: same airframe as the second image, Taiwan Republic of China Air Force roundel
j-8-i-family|jz-8|J-8I: slim delta wing fighter with a circular NOSE intake and central shock cone, twin engines, one ventral fin, single seat, PLAAF star and bar
j-8ii-family|-|J-8II: long pointed solid radome, two rectangular SIDE intakes, delta wing with swept tailplane, twin engines side by side, large folding ventral fin, single seat, PLAAF star and bar
j-10a-as|-|Chengdu J-10A: single engine, rectangular ventral chin intake, close coupled canards, delta wing, no horizontal tail, two ventral fins, single seat, PLAAF star and bar
meteor-f-family|meteor-fr-pr|Gloster Meteor F.8 day fighter: same airframe as the second image with a solid rounded nose with four cannon, RAF roundel
mistral-se535|-|SNCASE Mistral (licence-built Vampire): short central nacelle, twin tail booms joined by a high tailplane, straight tapered wing with root intakes, single seat, French roundel
venom-fb|-|de Havilland Venom: short central nacelle, twin tail booms, thin wing with swept leading edge, wingtip tanks, single seat, RAF roundel
mystere-iv|-|Dassault Mystere IVA: oval nose intake, thin sharply swept wing, single seat, French roundel
ouragan|-|Dassault Ouragan: nose intake, straight tapered wing, wingtip tanks, tailplane set on the lower fin, single seat, French roundel
super-mystere-b2|-|Super Mystere B2: flattened oval nose intake, 45 degree swept wing, afterburner, single seat, French roundel
q-5-family|-|Nanchang Q-5: long pointed solid nose, two SIDE intakes, sharply swept mid wing with fences, twin engines, single seat, PLAAF star and bar
saab-j29|saab-s29c|J 29 Tunnan day fighter: same airframe as the second image without the camera nose, Swedish three crowns roundel
saab-j35|saab-s35e|J 35F Draken: same airframe as the second image with a smooth radome without camera windows, Swedish roundel
saab-ja37|-|Saab JA 37 Viggen: large canard foreplanes ahead of a delta main wing, two semicircular side intakes, single engine, tall fin, tandem twin main wheels, single seat, Swedish roundel
tornado-f|-|Panavia Tornado ADV F.3: long pointed radome, two seats in tandem, variable sweep wings shown part swept, very tall single fin, two engines, box side intakes, RAF low visibility roundel
vautour-iin|-|Sud-Ouest Vautour IIN: two engines in underwing nacelles, swept mid wing, tandem two seats, long pointed radome, swept tail, bicycle gear with small outriggers, French roundel
rafale-c-b|-|Dassault Rafale C single seat: delta wing with close canards, semicircular intakes under the wing roots, fixed refuelling probe beside the cockpit, twin engines, single fin, French roundel
iai-kfir|iai-kfir-c7|IAI Kfir C.2 single seat: same airframe family as the second image, Israeli roundel
iai-nesher|mirage-5pa2|IAI Nesher: Mirage 5 delta same airframe as the second image, no canards, Israeli roundel
fiat-g91r|fiat-g91y|Fiat G.91R reconnaissance: small SINGLE engine version with one nozzle, chin intake, camera nose, single seat, Italian roundel
gnat-ajeet|hal-ajeet|Folland Gnat F.1: same airframe family as the second image, tiny single seat shoulder wing fighter, Indian Air Force roundel
hf-24-marut|-|HAL HF-24 Marut: slim long nose, two side intakes, thin low swept wing, twin engines with two nozzles, single seat, Indian Air Force roundel
tejas-mk1|-|HAL Tejas Mk1: compound delta wing without tailplane or canards, shoulder mounted side intakes, single engine, single fin, single seat, Indian Air Force roundel
cf-100|-|Avro Canada CF-100 Canuck: two large engine nacelles hugging the fuselage above the wing roots, long straight wing, high-set tailplane on the fin, tandem two seats, Canadian maple leaf roundel
j-20-a|j-20a-ws15|Chengdu J-20A single seat: same airframe as the second image, gear extended in the three-quarter view, PLAAF star and bar
eurofighter-ami|-|Eurofighter Typhoon single seat: canards near the nose, delta wing, rectangular chin intake, twin engines, single fin, Italian roundel
f9f-panther|f9f-5p|F9F-5 Panther fighter: same airframe as the second image, with a short rounded nose with cannon ports instead of the camera nose, tailplane LOW on the fin, US Navy
f-ck-1|-|AIDC F-CK-1 Ching-kuo: blended wing root extensions, small intakes under the roots, twin engines, single fin, single seat, Taiwan roundel. Keep a very wide empty gap between the two views
eurofighter-luftwaffe|eurofighter-ami|Eurofighter Typhoon: same airframe as the second image, German Luftwaffe iron cross
typhoon-f2-fgr4|eurofighter-ami|RAF Typhoon FGR.4: same airframe as the second image, RAF low visibility roundel
f-16i|f-16cd|F-16I Sufa: two seat, conformal fuel tanks on the upper fuselage, large dorsal spine, Israeli roundel
kf-16|f-16cd|KF-16: same airframe as the second image, Republic of Korea Air Force taegeuk roundel
mitsubishi-f2|f-16cd|Mitsubishi F-2: F-16 derived but with a larger wing, longer nose and larger tailplane, single seat, Japanese hinomaru
f-15j|f-15cd|F-15J single seat: same airframe as the second image, Japanese hinomaru
f-15i|f-15e|F-15I Ra'am: same airframe as the second image, two seat, conformal tanks, Israeli roundel, no US lettering
f-15k|f-15e|F-15K Slam Eagle: same airframe as the second image, two seat, Korean taegeuk roundel, no US lettering
f-35i|f-35a|F-35I Adir: same airframe as the second image, Israeli roundel
phantom-fg1|f-4-series|Royal Navy Phantom FG.1: same airframe as the second image, larger deeper intakes and extended nose wheel leg, RAF Fleet Air Arm roundel
phantom-fgr2|f-4-series|RAF Phantom FGR.2: same airframe as the second image, larger intakes, centreline reconnaissance pod, RAF roundel
phantom-f3|f-4-series|RAF Phantom F.3 (F-4J): same airframe as the second image, RAF low visibility roundel
f-4ej|f-4-series|F-4EJ Phantom II: same airframe as the second image, Japanese hinomaru
rf-4e|rf-4c|RF-4E reconnaissance Phantom: same airframe as the second image, German Luftwaffe iron cross
f-4f|f-4-series|F-4F Phantom II: same airframe as the second image, German Luftwaffe iron cross, no slats on the tailplane
f-4d|f-4-series|F-4D Phantom II: same airframe as the second image, Korean taegeuk roundel
f-4e|f-4-series|F-4E Phantom II: same airframe as the second image, with an internal gun fairing under a longer nose, Israeli roundel
mirage-5f|mirage-5pa2|Mirage 5F: same airframe as the second image, French roundel
mirage-iii-family|iai-nesher|Mirage IIIC: same airframe as the second image, radar nose radome, Swiss-style generic scheme with no national insignia
mirage-iiie|iai-nesher|Mirage IIIE: same airframe as the second image, slightly longer fuselage and radar radome, French roundel
j-10b|j-10a-as|J-10B: same airframe as the second image, with a diverterless bump intake replacing the box intake, infrared sensor ahead of canopy, PLAAF star and bar
j-10c|j-10a-as|J-10C: same airframe as the second image, with a diverterless bump intake, grey radome, PLAAF star and bar
meteor-nf|meteor-f-family|Gloster Meteor NF night fighter: long radar nose, two seats in tandem under a long framed canopy, twin engine nacelles mid wing, RAF roundel
mirage-2000-5f|mirage-2000-5ei|Mirage 2000-5F: same airframe as the second image, French roundel
mirage-2000c|mirage-2000-5ei|Mirage 2000C: same airframe as the second image, French roundel
mirage-2000h|mirage-2000-5ei|Mirage 2000H: same airframe as the second image, Indian Air Force roundel
mirage-2000n|mirage-2000-5ei|Mirage 2000N: two seats in tandem, nuclear strike missile on the centreline, French roundel
mirage-2000d|mirage-2000-5ei|Mirage 2000D: two seats in tandem, strike loadout, no nose pitot, French roundel
vampire-f-fb|mistral-se535|de Havilland Vampire FB.5: same airframe as the second image, RAF roundel
vampire-nf10|mistral-se535|Vampire NF.10: twin boom layout with a wider longer nose holding two side by side seats and radar, RAF roundel
venom-nf|venom-fb|Venom NF night fighter: twin boom layout with a longer wider radar nose and two side by side seats, wingtip tanks, RAF roundel
rafale-eh-dh|rafale-c-b|Indian Rafale EH: same airframe as the second image, Indian Air Force roundel
mig-35s-ub|mig-29smt-ubt-upg|MiG-35: twin engines, twin fins, no large dorsal hump, two seats, Russian red star
mig-29m-m2|mig-29smt-ubt-upg|MiG-29M: same airframe as the second image, slim dorsal spine, Russian red star
su-27sm-sm3-skm|su-35s-sk|Su-27SM single seat Flanker with tail sting, Russian red star
su-30m2|su-30-k|Su-30M2 two seat: same airframe as the second image, Russian red star
su-30sm-sme|su-30-k|Su-30SM: two seats, canards and thrust vectoring nozzles, Russian red star
mig-27-md|mig-27upg|MiG-27M: same airframe as the second image, single seat, Soviet red star
mig-27k|mig-27upg|MiG-27K: same airframe as the second image, single seat, Soviet red star
saab-jas39-ad|saab-jas39e|JAS 39C Gripen: same airframe as the second image, slightly smaller intakes, Swedish roundel
mirage-iiic|iai-nesher|Mirage IIIC: same airframe as the second image, radar nose radome, French roundel. Keep a very wide empty gap between the two views
yak-25-m-k|-|Yakovlev Yak-25M: mid swept wing, one engine pod under each wing, pointed radome, two seats in tandem, Soviet red star. Parked on its landing gear like a museum drawing, not flying
yak-28p|-|Yakovlev Yak-28P: high swept shoulder wing, long slim engine nacelles under the wings, long pointed radome, two seats in tandem, bicycle undercarriage with small wingtip outriggers, Soviet red star. Parked on its landing gear like a museum drawing, not flying
yak-28-bli|-|Yakovlev Yak-28 bomber version: glazed navigator nose, high swept wing, engine nacelles under the wings, bicycle undercarriage with wingtip outriggers, Soviet red star. Parked on its landing gear like a museum drawing, not flying
mig-17-interceptors|-|MiG-17PF all weather interceptor: swept wing with three fences per side, nose intake with a small radome in the upper lip and centre splitter, single seat, Soviet red star. Parked on its landing gear like a museum drawing, not flying
mig-25p|-|MiG-25P: huge rectangular intakes, twin vertical fins, two very large engine nozzles, high shoulder wing, single seat, Soviet red star. Parked on its landing gear like a museum drawing, not flying
su-30mkk-mk2|-|Su-30MKK: two seat Flanker without canards, twin tall fins, tail sting, PLAAF star and bar. Parked on its landing gear like a museum drawing, not flying
f-105bdf|-|Republic F-105D Thunderchief: very long slim pinched-waist fuselage, small thin swept wings mid fuselage, air intakes IN THE WING ROOT leading edges with forward-swept lips, one seat, ONE tall swept vertical fin with a ventral fin, one large engine nozzle, pointed dark radome, USAF star and bar. Parked on its landing gear
f-4-series|f-4d|McDonnell Douglas F-4E Phantom II: exactly the airframe of the second image with exactly ONE single vertical fin (never twin fins), two seats, US Air Force star and bar instead of the Korean roundel. Parked on its landing gear
"""

library = json.load(open(LIBRARY, encoding='utf-8'))
by_id = {a['id']: a for a in library['aircraft']}
specs = [line.split('|', 2) for line in SPEC.strip().splitlines()]
lock = threading.Lock()
failures = 0
MODEL = os.environ.get('CODEX_IMAGE_MODEL', 'gpt-6-luna')

def views(aircraft_id, view='top'):
    """A PNG (or WebP) view of an existing aircraft."""
    path = by_id[aircraft_id]['images'][view]
    png = f'{REPO}/public{path}'.replace('.webp', '.png')
    return png if os.path.exists(png) else f'{REPO}/public{path}'


def usage(session):
    """Codex quota use (5-hour %, weekly %) recorded in a session log."""
    for path in glob.glob(f'{HOME}/.codex/sessions/**/rollout-*{session}.jsonl', recursive=True):
        found = re.findall(r'"used_percent":([0-9.]+),"window_minutes":(\d+)', open(path, encoding='utf-8', errors='replace').read())
        latest = {int(minutes): float(percent) for percent, minutes in found}
        return latest.get(300), latest.get(10080)
    return None, None


def reference(name, top, quarter):
    """One image showing both views in the layout the output must follow."""
    sheet = Image.new('RGBA', (1536, 768), (0, 0, 0, 0))
    for path, left, width in ((top, 0, 512), (quarter, 512, 1024)):
        view = Image.open(path).convert('RGBA')
        view.thumbnail((width - 24, 744))
        sheet.paste(view, (left + (width - view.width) // 2, (768 - view.height) // 2), view)
    target = f'{HERE}/ref-{name}.png'
    sheet.save(target)
    return target


def split(source, out):
    """Cut a composite at the emptiest column near the boundary between views."""
    image = Image.open(source).convert('RGBA')
    mask = image.getchannel('A').point(lambda a: 255 if a > 24 else 0)
    weight = {x: mask.crop((x, 0, x + 1, image.height)).histogram()[255]
              for x in range(int(image.width * 0.22), int(image.width * 0.55))}
    empty = min(weight.values())
    if empty > 2:
        return False  # the views overlap, so the composite cannot be used
    runs, run_ = [], []
    for x, value in weight.items():
        if value <= 2:
            run_.append(x)
        elif run_:
            runs, run_ = runs + [run_], []
    widest = max(runs + [run_], key=len)
    cut = widest[len(widest) // 2]
    image.crop((0, 0, cut, image.height)).save(f'{out}_top.png')
    image.crop((cut, 0, image.width, image.height)).save(f'{out}_3q.png')
    return True


def run(spec):
    global failures
    aid, ref, features = spec
    out = f'{HERE}/{aid}'
    if os.path.exists(f'{out}_3q.png') or by_id[aid]['images']['top'] or failures >= 4:
        return
    images = [STYLE]
    if ref != '-':
        with lock:
            images.append(reference(ref, views(ref), views(ref, 'threeQuarter')))
    note = ('The second image is a closely related airframe: keep the shared geometry consistent with it and change what the '
            'subject requires. ' if ref != '-' else '')
    prompt = ('Call the built-in image_gen tool exactly once, then reply DONE. Run no commands. '
              'Make ONE wide 2:1 image with a fully transparent background, laid out like the first reference: '
              'LEFT third, exact top-down plan view, nose up, gear retracted; RIGHT two thirds, front-left three-quarter view, '
              'gear extended, nose pointing left. A wide empty gap separates the two views; neither may cross it. '
              'Style as the first reference: detailed grayscale technical illustration with fine panel lines. '
              'No text, captions, frame, ground or shadow. The first reference shows a different aircraft. ' + note +
              f"Subject: {by_id[aid]['fullName']}. {features}."
              + (' This is a SINGLE-SEAT aircraft: one short canopy with exactly one ejection seat in both views.'
                 if by_id[aid]['crew'].startswith('1') and 'KF-5' not in by_id[aid]['fullName'] else ''))
    args = CODEX + ['exec', '--skip-git-repo-check', '-s', 'read-only', '-m', MODEL, '-c', 'model_reasoning_effort="low"']
    for image in images:
        args += ['-i', image]
    try:
        result = subprocess.run(args + ['--', prompt], cwd=HERE, stdin=subprocess.DEVNULL, capture_output=True,
                                text=True, encoding='utf-8', errors='replace', timeout=900)
        log = result.stdout + result.stderr
    except subprocess.TimeoutExpired:
        log = 'timeout'
    session = re.search(r'session id: (\S+)', log)
    made = sorted(glob.glob(f'{HOME}/.codex/generated_images/{session[1]}/*.png'), key=os.path.getmtime) if session else []
    with lock:
        if made and split(made[-1], out):
            failures = 0
            print('ok', aid, 'usage(5h%, week%)', usage(session[1]), flush=True)
        elif 'usage limit' in log:
            failures = 99
            print('LIMIT', aid, log[-250:].replace('\n', ' '), flush=True)
        else:
            failures += 1
            print('FAIL', aid, made[-1] if made else log[-400:].replace('\n', ' '), flush=True)


STYLE = reference('style', f'{REPO}/public/aircraft/009_F-86A-E-F_Sabre_Top_View.png',
                  f'{REPO}/public/aircraft/010_F-86A-E-F_Sabre_Front_View.png')
wanted = sys.argv[1:]
with ThreadPoolExecutor(4) as pool:
    list(pool.map(run, [s for s in specs if not wanted or s[0] in wanted]))


def convert(source, target):
    image = Image.open(source).convert('RGBA')
    alpha = image.getchannel('A')
    # A background that was not removed would show as an opaque corner.
    assert alpha.getpixel((2, 2)) < 16, f'{source}: background is not transparent'
    gray = image.convert('L')
    out = Image.merge('RGBA', (gray, gray, gray, alpha))
    box = alpha.point(lambda a: 255 if a > 24 else 0).getbbox()
    pad = round(0.03 * max(out.size))
    out = out.crop((max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, out.width), min(box[3] + pad, out.height)))
    out.thumbnail((1600, 1600))
    out.save(target, 'WEBP', quality=86, method=6)

added, pending = 0, []
for aircraft in library['aircraft']:
    images, aid = aircraft['images'], aircraft['id']
    if images['top'] and images['threeQuarter']:
        continue
    top, quarter = f'{HERE}/{aid}_top.png', f'{HERE}/{aid}_3q.png'
    if not (os.path.exists(top) and os.path.exists(quarter)):
        pending.append(aid)
        continue
    names = {'top': f'/aircraft/{aid}_Top_View.webp', 'threeQuarter': f'/aircraft/{aid}_Front_View.webp'}
    convert(top, f'{REPO}/public{names["top"]}')
    convert(quarter, f'{REPO}/public{names["threeQuarter"]}')
    images.update(names)
    images['status'] = 'available'
    added += 1
with open(LIBRARY, 'w', encoding='utf-8', newline='\n') as handle:
    handle.write(json.dumps(library, indent=2, ensure_ascii=False) + '\n')
print(f'added {added}; still pending {len(pending)}')
