"""Synthesises score.wav for the Darkbot film. 120 BPM, D minor. Needs numpy only."""
import wave, sys, os
import numpy as np
SR = 48000; DUR = 44.5; N = int(SR * DUR); rng = np.random.default_rng(3)
dry = np.zeros((N + SR * 3, 2)); wet = np.zeros_like(dry); duck_bus = np.zeros_like(dry)
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(sig, t, g=1.0, pan=0.0, send=0.0, bus=None):
    i = int(round(t * SR)); bus = dry if bus is None else bus
    if i < 0 or i >= N: return
    st = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], 1) * g * 1.3
    n = min(len(st), len(bus) - i); bus[i:i + n] += st[:n]
    if send: wet[i:i + n] += st[:n] * send
def lp(x, fc):  # brick-soft low/high pass in the frequency domain
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def hp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); r = (f / fc) ** 4; return np.fft.irfft(X * r / (1 + r), len(x))
def fade(x, a=0.002, r=0.01):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(r * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x

# --- drums
def kick():
    t = T(.34); f = 46 + 150 * np.exp(-t * 38); return fade(np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)) + .25 * np.exp(-t * 400) * rng.standard_normal(len(t)))
def clap():
    t = T(.22); n = hp(rng.standard_normal(len(t)), 1100); e = sum(np.where(t > d, np.exp(-(t - d) * 90), 0) for d in (0, .011, .022)) * .5 + np.where(t > .03, np.exp(-(t - .03) * 22), 0) * .6; return fade(lp(n, 9000) * e)
def hat(d=.05): t = T(d + .03); return fade(hp(rng.standard_normal(len(t)), 7500) * np.exp(-t / d * 3.2))
def snap(): t = T(.09); return fade(hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 70) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) * .4)
# --- tones
def mallet(m, d=.5, br=1.0): t = T(d); f = hz(m); return fade(np.sin(2 * np.pi * f * t + br * 1.4 * np.exp(-t * 26) * np.sin(2 * np.pi * f * 3.98 * t)) * np.exp(-t * 5.2 / d * .62))
def bass(m, d=.22):
    t = T(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * k * 3.2) for k in range(1, 9)); return fade(np.tanh(1.2 * x) * np.exp(-t * 2.2), .004, .04)
def chord(ms, d, bright=5, a=.004, dec=3.0):
    t = T(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-.05, .06): f = hz(m + det); x += sum(np.sin(2 * np.pi * f * k * t + m * k) / k ** 1.25 * np.exp(-t * k * .7) for k in range(1, bright + 1))
    return fade(x / len(ms) / 2 * np.exp(-t * dec), a, min(.2, d * .3))
# --- effects
def sweep(d, f0, f1, up=True):  # filtered-noise whoosh
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); B = 2048; w = np.hanning(B); f = np.fft.rfftfreq(B, 1 / SR)
    for i in range(0, n - B, B // 2):
        k = i / n; fc = f0 * (f1 / f0) ** k; out[i:i + B] += np.fft.irfft(np.fft.rfft(x[i:i + B] * w) * np.exp(-(np.log((f + 1) / fc) / .45) ** 2))
    k = np.linspace(0, 1, n); e = k ** 2.2 if up else (1 - k) ** 1.6 * np.minimum(1, k * 25); return fade(out * e * 2.2, .005, .02)
def blip(f0, f1, d): t = T(d); f = f0 * (f1 / f0) ** (t / d); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3 / d))
def key(): t = T(.035); return fade(hp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 190) + np.sin(2 * np.pi * (320 + 60 * rng.random()) * t) * np.exp(-t * 130) * .7, .0005)
def thud(f=95): t = T(.3); return fade(np.sin(2 * np.pi * np.cumsum(f * (.6 + .9 * np.exp(-t * 40))) / SR) * np.exp(-t * 13))
def drop(t, m, g=.5): put(mallet(m, .7), t, g, 0, .45); put(thud(), t, .55)
def typing(t, n, step, g=.16):
    for i in range(n): put(key(), t + i * step, g * (.7 + .5 * rng.random()), rng.uniform(-.25, .25), .05)
def pop(t, m=81, g=.22, pan=0): put(blip(hz(m - 9), hz(m), .09), t, g, pan, .25)

# --- arrangement: Dm9 | Bbmaj7 | Gm9 | A7sus
CH = [[62, 65, 69, 72, 76], [62, 65, 70, 74, 77], [62, 65, 67, 70, 74], [62, 64, 67, 69, 74]]; RT = [38, 34, 31, 33]
kicks = []
def groove(a, b, k=True, c=True, h=1.0, bs=True, st=True, mel=0.0, seed=1):
    r = np.random.default_rng(seed); t = a
    while t < b - 1e-6:
        s = int(round(t * 8)); st16 = s % 16; bar = (s // 16) % 4; root = RT[bar]
        if k and st16 in (0, 4, 8, 12): put(kick(), t, .62); kicks.append(t)
        if k and st16 == 14 and bar % 2: put(kick(), t, .45)
        if c and st16 in (4, 12): put(clap(), t, .55, 0, .16)
        if h: put(hat(.09 if st16 % 4 == 2 else .035), t + (.012 if s % 2 else 0), h * (.3 if st16 % 4 == 2 else .13 + .08 * r.random()), .25)
        if bs and st16 in (0, 3, 6, 8, 11, 14): put(bass(root + (12 if st16 in (6, 14) else 0), .2 if st16 % 2 else .26), t, .33, bus=duck_bus)
        if st and st16 in (2, 7, 10): put(chord(CH[bar], .3, 6, dec=9), t, .55, -.2, .3, duck_bus)
        if mel and st16 in (0, 3, 6, 9, 11, 14): put(mallet(CH[bar][(st16 * 3 + bar) % 5] + 12, .4), t, mel * 1.7, .3 if s % 2 else -.3, .35, duck_bus)
        t += .125
def pad(t, d, bar, g=.2): put(chord(CH[bar], d, 3, .4, .35), t, g, 0, .5, duck_bus)

# A: the dot
drop(.5, 74, .6); put(sweep(.45, 3000, 500), .05, .12); drop(1.0, 69, .35)
put(sweep(.8, 500, 2600), 1.05, .1); drop(2.0, 81, .3); pad(1.0, 3.2, 0, .16)
put(sweep(.5, 2600, 500), 3.25, .16); drop(3.75, 74, .4)
for i, m in enumerate((74, 77, 81, 86)): put(key(), 4 + i * .125, .3); put(mallet(m, .35), 4 + i * .125, .26, 0, .3)
# B: ping
groove(4, 7.5, k=False, c=False, h=.8, st=False, seed=2); pad(4, 4, 1, .14)
put(sweep(.35, 700, 4000), 4.85, .3); pop(5.15, 86, .25, .4)
for t, m, pan in ((5.5, 86, .7), (6.0, 81, -.7), (6.5, 86, .7)): put(mallet(m, .9, .5), t, .55, pan, .7); put(thud(120), t, .4, pan * .5)
pop(6.52, 90, .25, .4); put(sweep(1.0, 300, 7000), 7.0, .5)
# C, D
put(thud(60), 8, .9); put(chord([50, 57, 62, 65, 69, 76], 2.2, 8, dec=1.4), 8, .5, 0, .6); groove(8, 15.5, mel=.13, seed=3)
for i in range(6): put(snap(), 8 + i * .05, .12, -.6 + i * .24)
put(blip(180, 620, .35), 8.45, .2, 0, .2); put(sweep(.6, 400, 2500), 11.4, .28); drop(12.5, 74, .42)
put(blip(500, 900, .16), 13.42, .25, -.2, .2); put(sweep(.5, 600, 2400), 13.42, .15); put(blip(300, 1300, .22), 14.0, .3, .5, .4); put(sweep(.7, 250, 6000), 15.35, .5)
# E: ytdl
put(thud(60), 16.05, .7); groove(16, 20.5, st=False, seed=4); typing(16.1, 22, .022)
pop(16.5, 79, .28, -.3)
for i in range(4): pop(16.6 + i * .0625, 82 + i * 2, .1, -.4)
pop(17.25, 88, .32, .5); put(snap(), 17.32, .22); put(sweep(.35, 3000, 600), 17.75, .22)
t = T(.85); put(fade(np.sin(2 * np.pi * np.cumsum(220 * 4 ** (t / .85)) / SR) * .5 * np.minimum(1, t * 8)), 18.12, .12, 0, .3)
put(thud(80), 19.18, .8); put(clap(), 19.18, .3, 0, .3); pop(19.52, 81, .25); put(snap(), 20.0, .4, 0, .2); put(sweep(.55, 700, 5000), 20.48, .3)
# F: manga
groove(21, 24.5, bs=True, st=True, h=1.1, seed=5); typing(21.1, 14, .03)
for i in range(6): put(sweep(.12, 5000, 1500, False), 21.5 + i * .125, .4, -.7 + i * .28); put(key(), 21.6 + i * .125, .4, -.7 + i * .28)
put(sweep(.4, 900, 3500), 22.8, .22); put(thud(75), 23.25, 1.0); put(clap(), 23.25, .35, .1, .2); pop(23.33, 86, .2); put(sweep(.6, 300, 5000), 24.4, .4)
# G: scrambled
groove(25, 28, st=False, mel=.22, h=.9, seed=6); typing(25.0, 9, .03)
for i in range(5): put(mallet(62 + i * 3, .25), 25.46 + i * .05, .2, -.5 + i * .25)
for i, tt in enumerate((26, 26.5, 27)): put(blip(400 + i * 90, 900 + i * 160, .17), tt - .2, .22, 0, .2); put(thud(110), tt + .18, .55); put(snap(), tt + .18, .22)
for i, m in enumerate((74, 77, 81, 86, 89)): put(mallet(m, .7), 27.5 + i * .0625, .32, -.4 + i * .2, .6)
put(chord([62, 69, 74, 77, 81], 1.0, 7, dec=3), 27.75, .35, 0, .5)
# H: list (half-time, rolling hats)
for i in range(5): put(thud(70 + i * 12), 28.1 + i * .05, .35, -.6 + i * .3)
groove(28.5, 30.5, k=False, c=False, bs=True, st=False, h=1.2, seed=7); typing(28.55, 4, .05)
for i in range(18): put(mallet([62, 65, 67, 69, 72][i % 5] + 12 * (1 + i // 9), .2), 28.6 + (i % 5) * .06 + (i // 5) * .09, .11, -.6 + (i % 5) * .3, .3)
for i in range(16): put(snap(), 28.5 + i * .125, .07 + .004 * i, .4 * (-1) ** i)
# I: plugins
groove(30.5, 33.5, mel=.1, seed=8); put(sweep(.5, 600, 3000), 30.4, .22); typing(30.6, 32, .02, .13); put(sweep(.35, 3500, 900), 31.0, .2); pop(31.2, 76, .2, .4)
put(sweep(.4, 700, 4000), 31.97, .3); put(thud(85), 32.38, .9); drop(32.38, 81, .4); typing(32.85, 7, .04); drop(33.25, 86, .4); put(sweep(.45, 300, 6500), 33.75, .45)
# J: login
pad(34, 4, 1, .3); put(thud(55), 34.18, .8); r = np.random.default_rng(9)
for i in range(46): put(mallet(74 + [0, 3, 5, 7, 10, 12, 15][r.integers(7)], .18), 34.35 + .85 * r.random() ** .8, .07, r.uniform(-.8, .8), .5)
drop(34.65, 62, .3); 
for i in range(3): put(thud(130), 34.85 + i * .12, .3, .5)
t = T(.6); put(fade(np.sin(2 * np.pi * (900 + 260 * np.sin(np.pi * t / .6)) * t) * np.sin(np.pi * t / .6)), 35.4, .07, .3, .4)
for i, m in enumerate((74, 78, 81, 86)): put(mallet(m, .9), 36.25 + i * .07, .4, 0, .6)
put(chord([50, 57, 62, 66, 69, 74], 1.6, 6, dec=1.8), 36.25, .35, 0, .6)
# K: run
put(sweep(.45, 500, 3500), 37.05, .3); groove(37.5, 40.0, k=True, c=False, st=False, h=1, seed=10); typing(37.79, 19, .02); typing(38.29, 11, .02); typing(38.79, 11, .02)
pop(39.25, 74, .2); drop(39.75, 86, .45); put(sweep(.55, 400, 6000), 40.15, .45)
# L: end card
groove(40.5, 43.0, mel=.16, seed=11); put(thud(58), 40.7, .9); put(chord([50, 57, 62, 65, 69, 76], 2.0, 8, dec=1.4), 40.7, .42, 0, .6); pop(41.05, 81, .15, -.3); pop(41.3, 86, .15, -.3)
put(sweep(.6, 6000, 250), 42.98, .4); drop(43.75, 74, .55); put(blip(900, 160, .13), 44.2, .3, 0, .4)

# --- mix: duck the music bus under each kick, add a plate, soft-limit
env = np.ones(len(dry))
for k in kicks:
    i = int(k * SR); n = int(.24 * SR); env[i:i + n] = np.minimum(env[i:i + n], .35 + .65 * np.linspace(0, 1, n) ** 1.3)
m = dry + duck_bus * env[:, None]
L = int(1.7 * SR); ir = np.stack([hp(rng.standard_normal(L), 350) * np.exp(-np.arange(L) / SR * 4.2) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); F = len(m) + L
rev = np.stack([np.fft.irfft(np.fft.rfft(wet[:, c], F) * np.fft.rfft(ir[:, c], F), F)[:len(m)] for c in (0, 1)], 1)
m = (m + rev * .55)[:N]; m = np.tanh(m * 1.05) * .92
n = int(.12 * SR); m[-n:] *= np.linspace(1, 0, n)[:, None]
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "score.wav")
with wave.open(out, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype("<i2").tobytes())
print(out, "peak", round(float(np.abs(m).max()), 3))
