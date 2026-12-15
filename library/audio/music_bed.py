"""Series music bed + final mix for "ลุงช่างเล่าเรื่องไฟ". All synthesised from Lemo-Opuscar's MIT audio tools
(core/audio/pluck.py physical-model strings, core/audio/sfx.py) — no samples, no third-party recordings.
Usage:  python music_bed.py <lemo-opuscar repo> <out.wav> <dur_s> <voice.wav> [cues.json]
cues.json (optional): {"whoosh": [t, ...], "pop": [t, ...], "ding": [t, ...]}  — soft transition sounds.
Soft acoustic loop (C–G–Am–F, 96 BPM, nylon guitar + kalimba + light shaker), ducked about 8 dB under the voice."""
import sys, json, numpy as np, soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
LIB, OUT, DUR, VO = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
CUES = json.load(open(sys.argv[5])) if len(sys.argv) > 5 else {}
sys.path.insert(0, LIB)
from core.audio import pluck as P
from core.audio.sfx import SR, add, limit, pop, whoosh, ding, noise, bp, t_, norm

N = int((DUR + 1) * SR); mus = np.zeros((N, 2)); fx = np.zeros((N, 2))
BPM = 96; B = 60 / BPM; BAR = 4 * B
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(n): return 12 * (int(n[-1]) + 1) + NOTE[n[0]] + (1 if '#' in n else 0)
def shaker(v=1):
    d = .09; return norm(bp(noise(d), 4000, 9000) * np.sin(np.pi * t_(d) / d) ** 2) * v
PROG = [('C3', ['E4', 'G4', 'C5']), ('G2', ['D4', 'G4', 'B4']), ('A2', ['E4', 'A4', 'C5']), ('F2', ['F4', 'A4', 'C5'])]
MEL = [['G5', 'E5', 'C5', 'E5'], ['G5', 'D5', 'B4', 'D5'], ['A5', 'E5', 'C5', 'E5'], ['A5', 'F5', 'C5', 'G5']]
t, i = 0.0, 0
while t < DUR:
    bass, chord = PROG[i % 4]
    add(mus, P.pluck('upright_bass_pizz', m(bass), BAR * .5, vel=.7), t, .45)
    for b in range(4):
        tb = t + b * B
        add(mus, P.strum('nylon_guitar', [m(x) for x in chord], B * 1.6, vel=.45 if b % 2 == 0 else .32), tb, .28, -.25)
        if i % 2 == 1 or b % 2 == 0: add(mus, P.pluck('kalimba', m(MEL[i % 4][b]), B * 1.4, vel=.5), tb + (B / 2 if b % 2 else 0), .2, .3)
        add(mus, shaker(.5), tb + B / 2, .06, .4)
    t += BAR; i += 1
for k, x in enumerate(['C4', 'E4', 'G4', 'C5', 'E5']): add(mus, P.pluck('harp', m(x), 3.0, vel=.6), DUR - 2.6 + k * .06, .22, .2)
mus *= 0.5
for c in CUES.get('whoosh', []): add(fx, whoosh(.4), c, .12)
for c in CUES.get('pop', []): add(fx, pop(.6), c, .14, .3)
for c in CUES.get('ding', []): add(fx, ding(.6), c, .12, .2)

v, vsr = sf.read(VO, always_2d=True); assert vsr == SR, vsr
vv = np.zeros((N, 2)); n = min(N, len(v)); vv[:n] = v[:n, :1]
env = maximum_filter1d(np.abs(vv[:, 0]), int(.25 * SR)); act = uniform_filter1d((env > .02).astype(float), int(.3 * SR))
mus *= (1 - .6 * act)[:, None]; fx *= (1 - .3 * act)[:, None]
mix = (mus * 1.3 + fx + vv)[:int(DUR * SR)]
fi, fo = int(.2 * SR), int(1.2 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]; mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = np.stack([limit(mix[:, c], .85) for c in range(2)], 1)
sf.write(OUT, mix.astype(np.float32), SR, subtype='PCM_24'); print(OUT, mix.shape[0] / SR, 's')
