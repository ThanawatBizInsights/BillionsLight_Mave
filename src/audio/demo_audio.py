"""Audio for the 10 s vector/3D demo: voice line 3 (ElevenLabs take) at 0.4 s, an original synthesised bed, and SFX on the demo events
(story_demo.js: product rise 0.0, TEST pressed 5.05, lever trips 5.45, pull-back 7.4). Usage: python demo_audio.py <lemo repo> <ffmpeg> <out.wav>"""
import sys, subprocess, numpy as np, soundfile as sf
LIB, FF, OUT = sys.argv[1:4]; sys.path.insert(0, LIB)
from core.audio import pluck as P
from core.audio.sfx import SR, add, limit, click, pop, whoosh, ding, thump, clack
N = int(10 * SR); mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); vo = np.zeros((N, 2))
B = 60 / 112; BAR = 4 * B
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
m = lambda n: 12 * (int(n[-1]) + 1) + NOTE[n[0]]
PROG = [('C3', ['E4', 'G4', 'C5'], ['E5', 'G5', 'C6', 'G5']), ('G2', ['D4', 'G4', 'B4'], ['D5', 'G5', 'B5', 'G5']),
        ('A2', ['E4', 'A4', 'C5'], ['C5', 'E5', 'A5', 'E5']), ('F2', ['F4', 'A4', 'C5'], ['C5', 'F5', 'A5', 'G5'])]
t, i = 0.0, 0
while t < 10:
    bass, chord, mel = PROG[i % 4]
    add(mus, P.pluck('upright_bass_pizz', m(bass), BAR * .45, vel=.8), t, .5)
    for b in range(4):
        add(mus, P.strum('nylon_guitar', [m(x) for x in chord], B * .9, vel=.5 if b % 2 == 0 else .38), t + b * B + (B / 2 if b % 2 else 0), .3, -.25)
        add(mus, P.pluck('kalimba', m(mel[b]), B * 1.5, vel=.55), t + b * B, .22, .3)
    t += BAR; i += 1
mus[int(4.9 * SR):int(7.4 * SR)] *= 0.55          # quieter under the macro / test moment
add(fx, whoosh(.7), 0.0, .3); add(fx, whoosh(.45), 4.0, .2); add(fx, whoosh(.5), 7.4, .2)
add(fx, click(1.3, 1.0), 5.05, .45); add(fx, click(1.1, .8), 5.75, .3)                  # TEST in / out
add(fx, clack(.9, 1.0), 5.45, .9); add(fx, thump(.8, 95), 5.45, .45)                     # lever snaps to OFF
add(fx, ding(.7), 9.0, .14)
pcm = subprocess.run([FF, '-v', 'error', '-i', sys.argv[4] if len(sys.argv) > 4 else 'src/voice/4OJmcp23ae1P0PNPQzS7.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
v = np.frombuffer(pcm, np.float32); s = int(0.4 * SR); n = min(len(v), N - s); vo[s:s + n] += v[:n, None] * 0.9
from scipy.ndimage import maximum_filter1d, uniform_filter1d
act = uniform_filter1d((maximum_filter1d(np.abs(vo[:, 0]), int(.25 * SR)) > .02).astype(float), int(.3 * SR))
mix = mus * (1 - .55 * act)[:, None] * 1.2 + fx + vo
f = int(.3 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
mix = np.stack([limit(mix[:, c], .88) for c in range(2)], 1)
sf.write(OUT, mix.astype(np.float32), SR, subtype='PCM_24'); print(OUT)
