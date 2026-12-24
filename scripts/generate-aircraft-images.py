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
