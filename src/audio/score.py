"""Original music bed + sound effects for the 60 s film, all synthesised (no samples, no third-party recordings).
Uses Lemo-Opuscar's MIT audio tools (core/audio/pluck.py physical-model strings, core/audio/sfx.py).
Usage:  python score.py <lemo-opuscar repo> <out.wav> [from_s] [dur_s] [voice.wav]   → 48 kHz stereo WAV
With voice.wav the music is ducked about 8 dB under the voice and the voice is mixed in (the final film mix).
Cue times follow story.js (tripT = 23.6, lever snap shown at 24.15)."""
import sys, numpy as np, soundfile as sf
LIB, OUT = sys.argv[1], sys.argv[2]
FROM = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
DUR = float(sys.argv[4]) if len(sys.argv) > 4 else 60.0
VO = sys.argv[5] if len(sys.argv) > 5 else None
sys.path.insert(0, LIB)
from core.audio import pluck as P
from core.audio.sfx import SR, add, limit, click, pop, whoosh, ding, thump, noise, hp, lp, bp, env_exp, t_, norm

N = int(60.5 * SR); mus = np.zeros((N, 2)); fx = np.zeros((N, 2))
BPM = 112; B = 60 / BPM; BAR = 4 * B
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def m(n):  # 'C4' / 'F#3' → midi
    k = NOTE[n[0]] + (1 if '#' in n else -1 if n[1] == 'b' else 0); return 12 * (int(n[-1]) + 1) + k
def nm(x):
    names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']; return f'{names[x % 12]}{x // 12 - 1}'

def kick(v=1): return thump(v, 58)
def hat(v=1):
    d = .05; return norm(hp(noise(d), 7000) * env_exp(d, .008)) * v
def shaker(v=1):
    d = .09; return norm(bp(noise(d), 4000, 9000) * np.sin(np.pi * t_(d) / d) ** 2) * v

# ---- harmony per bar: happy C–G–Am–F; tension (leak, 20–23.6 s): Am / E pulses; resolution after the trip
HAPPY = [('C3', ['E4', 'G4', 'C5']), ('G2', ['D4', 'G4', 'B4']), ('A2', ['E4', 'A4', 'C5']), ('F2', ['F4', 'A4', 'C5'])]
MEL = [['E5', 'G5', 'C6', 'G5'], ['D5', 'G5', 'B5', 'G5'], ['C5', 'E5', 'A5', 'E5'], ['C5', 'F5', 'A5', 'G5']]

def happy_section(t0, t1, gain=1.0, drums=True, melody=True):
    t, i = t0, 0
    while t < t1 - 0.05:
        bass, chord = HAPPY[i % 4]
        add(mus, P.pluck('upright_bass_pizz', m(bass), BAR * .45, vel=.8), t, .55 * gain)
        add(mus, P.pluck('upright_bass_pizz', m(bass) + 7, BAR * .4, vel=.6), t + 2 * B, .4 * gain)
        for b in range(4):
            if t + b * B >= t1: break
            add(mus, P.strum('nylon_guitar', [m(x) for x in chord], B * .9, vel=.55 if b % 2 == 0 else .4), t + b * B + (B / 2 if b % 2 else 0), .32 * gain, -.25)
            if melody: add(mus, P.pluck('kalimba', m(MEL[i % 4][b]), B * 1.5, vel=.6), t + b * B, .28 * gain, .3)
            if drums:
                if b % 2 == 0: add(mus, kick(.9), t + b * B, .35 * gain)
                add(mus, shaker(.6), t + b * B + B / 2, .12 * gain, .4)
                add(mus, hat(.5), t + b * B, .07 * gain, -.4)
        t += BAR; i += 1

def tension(t0, t1):
    t = t0
    while t < t1 - 0.05:
        add(mus, P.pluck('upright_bass_pizz', m('A1'), B * .6, vel=.9), t, .6)
        add(mus, P.pluck('upright_bass_pizz', m('A1'), B * .4, vel=.6), t + B * .75, .45)
        add(mus, P.pluck('music_box', m('E5') + (1 if int((t - t0) / B) % 2 else 0), B, vel=.45), t, .14, .3)
        add(mus, kick(.8), t, .3); t += B

happy_section(0.0, 20.0, 1.0)
tension(20.0, 23.6)
# resolution chord at the trip, then the bright groove comes back (lineup + amp examples), and the finale
for k, x in enumerate(['C4', 'E4', 'G4', 'C5', 'E5']): add(mus, P.pluck('harp', m(x), 3.0, vel=.7), 24.15 + k * .05, .3, .2)
happy_section(24.15 + B * 2, 51.0, 0.95)
happy_section(51.0, 56.0, 0.8, drums=False)            # calmer under the safety advice
happy_section(56.0, 60.0, 1.05)
add(mus, ding(.9), 59.2, .25)
# fade the music under narration later: overall bed level is kept low on purpose
mus *= 0.55

# ---- sound effects (story.js cue times)
add(fx, whoosh(.6), 12.0, .35)                              # RCBO rises out of the pedestal
for t0 in (14.2, 15.0, 15.8): add(fx, pop(.8), t0, .25, .5)   # shields
add(fx, ding(.6), 16.4, .18, .3)                            # TEST ring
for t0 in (12.6, 20.5): add(fx, whoosh(.3), t0, .15)          # cards
add(fx, click(.5, 1.6), 17.2, .45, .2); add(fx, click(.4, 1.3), 17.75, .3, .2)   # TEST button pressed / released (3D)
add(fx, click(.6, 1.0), 17.45, .6, .3); add(fx, thump(.6, 90), 17.45, .3, .3)    # the test trips the lever
add(fx, whoosh(.4), 23.0, .22)                                                    # cut to the macro of the RCBO
# washing machine hum + leak crackle (electrical buzz, 20–23.6 s)
d = 3.6; tt = t_(d); hum = (np.sin(2 * np.pi * 100 * tt) * .5 + np.sin(2 * np.pi * 50 * tt)) * .3
crack = hp(noise(d), 2500) * (np.random.default_rng(3).random(len(tt)) > .9985) * 4
add(fx, (hum + lp(crack, 9000)) * np.minimum(1, tt / .3), 20.0, .25, .1)
for t0 in (20.6, 21.0, 21.4, 21.8): add(fx, lp(hp(noise(.18), 1500), 8000) * env_exp(.18, .03), t0, .25, .2)
add(fx, click(.6, 1.0), 24.15, .9, .3); add(fx, thump(.8, 90), 24.15, .5, .3)   # trip: lever snaps
for i in range(3): add(fx, pop(.6), 28.0 + i * .25, .2, -.2 + i * .2)          # lineup tags
for t0 in (30.0, 37.0, 44.0): add(fx, whoosh(.5), t0, .25)                      # amp examples
add(fx, whoosh(.6), 56.0, .3)

if VO:
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    v, vsr = sf.read(VO, always_2d=True); assert vsr == SR
    vv = np.zeros((N, 2)); vv[:min(N, len(v))] = v[:N]
    env = maximum_filter1d(np.abs(vv[:, 0]), int(.25 * SR)); act = uniform_filter1d((env > .02).astype(float), int(.3 * SR))
    mus *= (1 - .6 * act)[:, None]; fx *= (1 - .3 * act)[:, None]
    mix = mus * 1.3 + fx + vv * 1.0
else:
    mix = mus + fx
s, e = int(FROM * SR), int((FROM + DUR) * SR); mix = mix[s:e]
fade = int(.25 * SR); mix[:fade] *= np.linspace(0, 1, fade)[:, None]; mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
mix = np.stack([limit(mix[:, c], .85) for c in range(2)], 1)
sf.write(OUT, mix.astype(np.float32), SR, subtype='PCM_24'); print(OUT, mix.shape[0] / SR, 's')
