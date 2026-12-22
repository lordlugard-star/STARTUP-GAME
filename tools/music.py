"""Original lo-fi loops for Issa Startup. Every chord, melody and drum pattern is written out below.
Needs: numpy, mido, ffmpeg, fluidsynth and the FluidR3 sound bank (MIT licence, free to use in a game).
Run: python3 tools/music.py public/music [track ...]
It prints the length of each loop; put it in public/tracks.js when it changes.
Each track is a loop: everything that rings past the end is folded back to the start. The file goes on
for 0.4 seconds after the loop, so that the game can jump back without a gap (see public/ui/audio.js)."""
import re, subprocess, sys, tempfile, wave
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import mido, numpy as np

SR = 44100
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
KICK, RIM, SNARE, HAT, OPEN, SHAKER = 36, 37, 38, 42, 46, 70

def midi(n):
    l, a, o = re.fullmatch(r'([A-G])([#b]?)(\d)', n).groups()
    return NAMES[l] + {'#': 1, 'b': -1, '': 0}[a] + 12 * (int(o) + 1)

# A chord is "bass | notes". A tune is one string a bar: "beat note length", parted by commas, beats from 0.
# A drum row is sixteen steps: x is loud, o is soft, . is silent.
TRACKS = {
    'after-midnight': dict(  # sleepy
        bpm=70, swing=.16, dust=1.0, tone=5200, wow=.0011, room=.34, keys=4, lead=0, lead_oct=0, leadvol=.62,
        chords=['Ab2 | C4 Eb4 G4 Bb4', 'G2 | Bb3 D4 F4', 'F2 | Ab3 C4 Eb4 G4', 'Bb2 | Ab3 C4 Eb4 F4',
                'Eb2 | G3 D4 F4 Bb4', 'C3 | Bb3 D4 Eb4 G4', 'F2 | Ab3 C4 Eb4 G4', 'Bb2 | Ab3 D4 G4 C5'],
        comp=[(0, 3.6, 62), (2.5, 1.2, 44)], roll=.035,
        bass=[(0, 0, 2.2), (2.5, 7, 1.2)],
        tune=['', '1.5 F5 .5, 2 D5 1.6', '', '1.5 C5 .5, 2 Bb4 .5, 2.5 F5 1.4',
              '0 G5 1.5, 2 F5 .5, 2.5 D5 1.3', '1 F5 .5, 1.5 G5 1.5', '.5 C5 .5, 1 Eb5 .5, 1.5 F5 .5, 2 G5 1.8', '1 F5 .5, 1.5 D5 2',
              '0 Eb5 1, 1.5 C5 .5, 2 G4 1.8', '1.5 Bb4 .5, 2 D5 .5, 2.5 F5 1.3', '0 C5 1.5, 2 Eb5 .5, 2.5 G5 1.4', '0 F5 1, 1.5 Eb5 .5, 2 C5 1.8',
              '0 Bb4 1.5, 2 F5 1.8', '.5 G5 1, 2 D5 .5, 2.5 C5 1.3', '1 Bb4 .5, 1.5 C5 .5, 2 Eb5 1.8', '1 D5 2.6'],
        drums={KICK: 'x.........o.....', RIM: '....x.......x...', SHAKER: 'o.o.o.o.o.o.o.o.'}, drumvol=.55, quiet=(0, 8)),
    'deep-work': dict(  # focused
        bpm=84, swing=.2, dust=.6, tone=7600, wow=.0006, room=.2, keys=4, lead=11, lead_oct=0, leadvol=.5,
        chords=['D2 | F3 A3 C4 E4', 'G2 | F3 B3 D4 E4', 'D2 | F3 A3 C4 E4', 'G2 | F3 A3 B3 E4',
                'Bb2 | A3 C4 D4 F4', 'A2 | G3 C4 E4', 'D2 | F3 A3 C4 E4', 'C3 | G3 Bb3 D4 E4'],
        comp=[(0, 1.2, 66), (1.75, .5, 50), (2.75, 1, 58)], roll=.012,
        bass=[(0, 0, .9), (1.75, 0, .5), (2.5, 7, .6), (3.5, 12, .4)],
        tune=['0 A4 .5, .75 C5 .5, 1.5 D5 1', '2 B4 .5, 2.75 D5 1', '0 A4 .5, .75 C5 .5, 1.5 E5 1', '2 D5 .5, 2.75 B4 1',
              '0 D5 .5, .75 F5 .5, 1.5 C5 1', '2 E5 .5, 2.75 C5 1', '0 A4 .5, .75 D5 .5, 1.5 A4 1.5', '2 G4 .5, 2.75 D5 1',
              '0 A4 .5, .75 C5 .5, 1.5 D5 1, 3 E5 .5', '1.5 D5 .5, 2 B4 1.4', '0 E5 .5, .75 D5 .5, 1.5 C5 1', '1.5 E5 .5, 2.25 D5 1.5',
              '0 A5 .5, .75 F5 .5, 1.5 D5 1.5', '1 G5 .5, 1.75 E5 .5, 2.5 C5 1', '0 D5 .5, .75 E5 .5, 1.5 A4 1.5', ''],
        drums={KICK: 'x......x.ox.....', SNARE: '....x.......x..o', HAT: 'x.o.x.oox.o.x.oo'}, drumvol=1.05, quiet=(0, 2)),
    'call-home': dict(  # homesick
        bpm=74, swing=.12, dust=1.1, tone=5600, wow=.0014, room=.38, keys=24, lead=0, lead_oct=0, leadvol=.75, pad=48,
        chords=['F2 | A3 C4 E4 G4', 'A2 | G3 C4 E4', 'D2 | F3 A3 C4 E4', 'E2 | G3 B3 D4',
                'Bb2 | A3 D4 F4', 'A2 | G3 C4 E4', 'G2 | F3 Bb3 D4', 'C3 | G3 Bb3 D4 F4'],
        comp='arp', roll=0,
        bass=[(0, 0, 2.6), (3, 7, .9)],
        tune=['', '', '', '3 D5 .5, 3.5 E5 .5',
              '0 F5 1.5, 2 D5 1.5', '0 E5 1, 1.5 C5 2', '.5 Bb4 .5, 1 D5 .5, 1.5 G5 2', '0 F5 1, 1.5 D5 2',
              '0 C5 .5, .5 E5 .5, 1 G5 2', '0 E5 .5, .5 D5 .5, 1 C5 2.5', '.5 A4 .5, 1 C5 .5, 1.5 E5 2', '0 D5 1.5, 2 B4 1.5',
              '0 D5 .5, .5 F5 .5, 1 A5 2', '0 G5 .5, .5 E5 .5, 1 C5 2.5', '0 D5 1, 1.5 Bb4 2', '0 C5 .5, .5 D5 2.8'],
        drums={KICK: 'x.......o.x.....', RIM: '....x.......x...', HAT: 'o...o...o...o...'}, drumvol=.55, quiet=(0, 4)),
    'evening-in-the-quarter': dict(  # warm and proud, with the makossa-style guitar
        bpm=100, swing=.06, dust=.5, tone=8200, wow=.0006, room=.2, keys=4, lead=27, lead_oct=0, leadvol=.62, answer=True,
        chords=['G2 | B3 D4 G4', 'C3 | C4 E4 G4', 'D2 | A3 C4 E4', 'G2 | B3 D4 A4',
                'E2 | B3 D4 G4', 'C3 | G3 B3 E4', 'D2 | C4 E4 A4', 'D2 | A3 C4 F#4'],
        comp=[(.5, .4, 40), (1.5, .4, 46), (2.5, .4, 40), (3.5, .4, 46)], roll=.008,
        bass=[(0, 0, .7), (.75, 7, .3), (1.5, 12, .4), (2.25, 7, .3), (2.5, 0, .5), (3.25, 5, .25), (3.5, 7, .4)],
        tune=['0 B4 .25, .5 D5 .25, .75 B4 .25, 1.25 G5 .5, 2 D5 .25, 2.5 B4 .25, 2.75 D5 .75', '0 E5 .25, .5 G5 .25, .75 E5 .25, 1.25 C5 .5, 2 E5 .25, 2.5 G4 .25, 2.75 E5 .75',
              '0 F#5 .25, .5 A5 .25, .75 F#5 .25, 1.25 D5 .5, 2 E5 .25, 2.5 D5 .25, 2.75 A4 .75', '0 B4 .25, .5 D5 .25, .75 G5 .25, 1.25 D5 1.5',
              '0 B4 .25, .5 E5 .25, .75 G5 .25, 1.25 E5 .5, 2 D5 .25, 2.5 E5 .25, 2.75 B4 .75', '0 E5 .25, .5 G5 .25, .75 B5 .25, 1.25 G5 .5, 2 E5 .25, 2.5 D5 .25, 2.75 E5 .75',
              '0 A5 .25, .5 F#5 .25, .75 E5 .25, 1.25 D5 .5, 2 F#5 .25, 2.5 E5 .25, 2.75 D5 .75', '0 A4 .25, .5 D5 .25, .75 F#5 .25, 1.25 A5 1.5'],
        drums={KICK: 'x...o...x...o...', RIM: '...x..x...x.x...', HAT: '..x...x...x...x.', SHAKER: 'o.o.o.o.o.o.o.o.'}, drumvol=.5, quiet=(0, 2)),
    'boss-walk': dict(  # like a boss
        bpm=88, swing=.18, dust=.7, tone=6800, wow=.0008, room=.18, keys=4, lead=26, lead_oct=0, leadvol=.6,
        chords=['C2 | Eb3 G3 Bb3 F4', 'C2 | Eb3 G3 Bb3 F4', 'Ab2 | G3 C4 Eb4', 'G2 | F3 B3 Eb4',
                'F2 | Ab3 C4 Eb4 G4', 'F2 | Ab3 C4 Eb4 G4', 'Ab2 | G3 C4 Eb4', 'G2 | F3 B3 D4'],
        comp=[(0, .8, 78), (1.5, .3, 58), (2.75, 1, 66)], roll=.006,
        bass=[(0, 0, 1.2), (1.5, 0, .4), (2.5, 12, .3), (2.75, 7, .5), (3.5, 0, .4)],
        tune=['', '2 G4 .25, 2.5 Bb4 .25, 3 C5 .75', '', '2 D5 .25, 2.5 B4 .25, 3 G4 .75',
              '', '2 C5 .25, 2.5 Eb5 .25, 3 F5 .75', '1.5 Eb5 .5, 2.25 C5 1', '1.5 D5 .5, 2.25 B4 1',
              '0 G5 .75, 1 F5 .25, 1.5 Eb5 .5, 2.5 C5 1', '2 Bb4 .25, 2.5 C5 .25, 3 Eb5 .75', '0 G5 .75, 1 Eb5 .25, 1.5 C5 1', '2 D5 .25, 2.5 F5 .25, 3 D5 .75',
              '0 C6 .75, 1 G5 .25, 1.5 F5 .5, 2.5 Eb5 1', '2 F5 .25, 2.5 Eb5 .25, 3 C5 .75', '0 Eb5 .75, 1 C5 .25, 1.5 G4 1.5', '0 B4 .75, 1 D5 .25, 1.5 G4 2'],
        drums={KICK: 'x..x......xo....', SNARE: '....x..o....x...', HAT: 'x.x.x.xxx.x.x.x.', OPEN: '..............o.'}, drumvol=.95, quiet=(0, 0)),
}

def parse(bar):
    return [(float(b), midi(n), float(d)) for b, n, d in (e.split() for e in bar.split(',') if e.strip())]

def chord(c):
    b, ns = c.split('|')
    return midi(b.strip()), [midi(n) for n in ns.split()]

def score(tr, rng):
    """The notes of each instrument as (beat, note, length, loudness)."""
    st = {k: [] for k in ('keys', 'lead', 'bass', 'drums', 'pad')}
    bars = 16
    for b in range(bars):
        root, notes = chord(tr['chords'][b % 8]); at = b * 4
        if tr['comp'] == 'arp':
            up = [notes[0], notes[1], notes[2], notes[-1] if len(notes) > 3 else notes[0] + 12]
            for i, k in enumerate((0, 1, 2, 3, 2, 1, 3, 2)):
                st['keys'].append((at + i / 2, up[k], 1.6, 60 - 10 * (i % 2)))
        else:
            for beat, d, v in tr['comp']:
                for j, n in enumerate(notes):
                    st['keys'].append((at + beat + j * tr['roll'], n, d, v - 3 * j))
        for beat, iv, d in tr['bass']:
            if iv == 5 or iv == 7:  # step up to the fifth, or down to it when it would sit too high
                n = root + iv - (12 if root + iv > 50 else 0)
            else: n = root + iv
            st['bass'].append((at + beat, n, d, 84))
        if tr.get('pad'):
            for n in notes: st['pad'].append((at, n, 3.9, 44))
        for beat, n, d in parse(tr['tune'][b % len(tr['tune'])]):
            st['lead'].append((at + beat, n, d, 74 + (6 if beat == 0 else 0)))
            if tr.get('answer') and b >= 8:  # second guitar joins in harmony: the nearest chord note below
                pool = [p + o for p in notes for o in (0, 12) if 3 <= n - p - o <= 9]
                if pool: st['lead'].append((at + beat + .01, max(pool), d, 58))
        if tr['quiet'][0] <= b < tr['quiet'][1] and tr['quiet'][1]: rows = {k: v for k, v in tr['drums'].items() if k in (HAT, SHAKER)}
        else: rows = tr['drums']
        for inst, row in rows.items():
            for i, ch in enumerate(row):
                if ch == '.' or (b % 8 == 7 and i > 12 and inst == KICK): continue
                v = 100 if ch == 'x' else 58
                st['drums'].append((at + i / 4, inst, .2, v))
        if b % 8 == 7: st['drums'] += [(at + 3.5, RIM, .2, 60), (at + 3.75, RIM, .2, 78)]
    out = {}
    for k, notes in st.items():
        out[k] = []
        for beat, n, d, v in notes:
            if round(beat * 4) % 2: beat += tr['swing'] / 4 * 1.6
            beat += rng.normal(0, .007 if k == 'drums' else .012)
            out[k].append((max(0, beat), n, d, int(np.clip(v + rng.normal(0, 5), 20, 120))))
    return out

def render(notes, prog, bpm, n, drums=False):
    """Plays one instrument and folds the tail back to the start."""
    f = mido.MidiFile(ticks_per_beat=960); t = mido.MidiTrack(); f.tracks.append(t); ch = 9 if drums else 0
    t.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(bpm)))
    t.append(mido.Message('program_change', program=prog, channel=ch))
    ev = []
    for b, p, d, v in notes: ev += [(int(b * 960), 1, p, v), (int((b + d) * 960), 0, p, 0)]
    now = 0
    for at, on, p, v in sorted(ev):
        t.append(mido.Message('note_on' if on else 'note_off', note=p, velocity=v, channel=ch, time=at - now)); now = at
    with tempfile.TemporaryDirectory() as d:
        f.save(f'{d}/a.mid')
        subprocess.run(['fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', '.7', '-r', str(SR), '-F', f'{d}/a.wav', SF2, f'{d}/a.mid'], check=True, capture_output=True)
        with wave.open(f'{d}/a.wav') as w: x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2) / 32768
    y = np.zeros((n, 2))
    for i in range(0, len(x), n): y[:len(x[i:i + n])] += x[i:i + n]
    return y

# All filters work on the loop as a circle, so the join cannot click.
def filt(x, lo=0, hi=0):
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR)[:, None]
    if hi: X = X / np.sqrt(1 + (f / hi) ** 6)
    if lo: X = X * np.sqrt((f / lo) ** 4 / (1 + (f / lo) ** 4))
    return np.fft.irfft(X, len(x), axis=0)

def room(x, rng, secs=1.6):
    m = int(secs * SR); t = np.arange(m)[:, None] / SR
    ir = np.zeros_like(x); ir[:m] = rng.standard_normal((m, 2)) * np.exp(-t * 4.2) * np.minimum(1, t * 120)
    ir = filt(ir, 250, 3800); ir /= np.sqrt((ir ** 2).sum(0))
    return np.fft.irfft(np.fft.rfft(x, axis=0) * np.fft.rfft(ir, axis=0), len(x), axis=0)

def level(x, rms): return x * rms / max(1e-9, np.sqrt((x ** 2).mean()))

def make(name, out):
    tr = TRACKS[name]; rng = np.random.default_rng(sum(map(ord, name)))
    n = round(64 * 60 / tr['bpm'] * SR / 2048) * 2048;  # a round size keeps the filters fast
    s = score(tr, rng); bpm = tr['bpm']
    keys = filt(render(s['keys'], tr['keys'], bpm, n), 130, 3600)
    trem = np.arange(n) / n * 2 * np.pi * round(n / SR * .9)
    if tr['keys'] == 4: keys *= np.stack([1 + .16 * np.sin(trem), 1 - .16 * np.sin(trem)], 1)
    lead = filt(render(s['lead'], tr['lead'], bpm, n), 220, 4600)
    bass = filt(render(s['bass'], 32 if tr['bpm'] < 80 else 33, bpm, n), 34, 900)
    drums = render(s['drums'], 0, bpm, n, True)
    thump = np.zeros(n); t = np.arange(int(.3 * SR)) / SR; duck = np.ones(n)
    one = np.sin(2 * np.pi * np.cumsum(47 + 70 * np.exp(-t * 32)) / SR) * np.exp(-t * 11)
    dip = np.exp(-t * 11) * np.minimum(1, t * 200)
    for b, p, _, v in s['drums']:
        if p == KICK:
            ix = (int(b * 60 / bpm * SR) + np.arange(len(t))) % n
            thump[ix] += one * v / 100; duck[ix] *= 1 - .32 * dip * v / 100
    drums = level(filt(drums, 60, 5800), .05) + level(thump[:, None].repeat(2, 1), .055)
    drums = np.round(np.tanh(drums * 1.8) / 1.8 * 900) / 900  # an old sampler's rough edge
    music = level(keys, .058) + level(lead, .05 * tr['leadvol'] / .6) 
    if tr.get('pad'): music += level(filt(render(s['pad'], tr['pad'], bpm, n), 200, 1800), .02)
    music += room(music, rng) * tr['room']
    mix = music * duck[:, None] + level(bass, .062) * duck[:, None] + drums * tr['drumvol']
    # slow tape wobble, a whole number of turns in the loop
    ph = np.arange(n) / n * 2 * np.pi
    a, b = round(n / SR * .55), round(n / SR * 4.7)
    pos = np.arange(n) + SR * tr['wow'] * (np.sin(ph * a) + .12 * np.sin(ph * b))
    i = np.floor(pos).astype(int); fr = (pos - i)[:, None]; mix = mix[i % n] * (1 - fr) + mix[(i + 1) % n] * fr
    mix = filt(np.tanh(mix * 1.5) / 1.5, 30, tr['tone'])
    pops = np.zeros((n, 2)); k = int(n / SR * 9 * tr['dust']); at = rng.integers(0, n, k)
    pops[at] = (rng.lognormal(-1.2, .8, k) * rng.choice([-1, 1], k))[:, None] * rng.uniform(.4, 1, (k, 2))
    mix += filt(pops, 900, 5200) * .10 + level(filt(rng.standard_normal((n, 2)), 500, 5000), .0011 * tr['dust'])
    mix = level(mix, .12); mix = np.tanh(mix * 1.1) / 1.1; mix *= min(1, .89 / abs(mix).max())
    sound = (np.concatenate([mix, mix[:int(.4 * SR)]]) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '128k',
                    str(Path(out) / f'{name}.mp3')], input=sound, check=True)
    # report: clashes between tune and chord, and the balance of the mix
    clash = [(b + 1, beat, note) for b in range(16) for beat, note, d in parse(tr['tune'][b % len(tr['tune'])]) if d >= .5
             for c in [chord(tr['chords'][b % 8])] if any((note - p) % 12 == 1 for p in c[1] + [c[0]])]
    P = (abs(np.fft.rfft(mix.mean(1))) ** 2); f = np.fft.rfftfreq(n, 1 / SR)
    bands = [round(float(10 * np.log10(P[(f >= l) & (f < h)].sum() / P.sum())), 1) for l, h in ((30, 120), (120, 400), (400, 1500), (1500, 5000), (5000, 16000))]
    seam = abs(mix[0] - mix[-1]).max() / np.percentile(abs(np.diff(mix, axis=0)), 99.9)
    q = mix[:n // 16 * 16].reshape(16, -1); lv = [round(float(20 * np.log10(np.sqrt((r ** 2).mean()))), 1) for r in q]
    return f'{name}: {n/SR:.6f}s peak {abs(mix).max():.2f} bands {bands} seam {seam:.2f} clashes {clash}\n  bar levels {lv}'

if __name__ == '__main__':
    out = sys.argv[1]; Path(out).mkdir(exist_ok=True, parents=True)
    with ProcessPoolExecutor(3) as ex:
        for r in ex.map(make, sys.argv[2:] or TRACKS, [out] * len(TRACKS)): print(r)
