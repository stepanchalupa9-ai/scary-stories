"""Usage: render.py story.json out.mp4 [--voice voice.onnx]  (no voice = silent timing test)"""
import argparse, json, random, subprocess, tempfile, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H, R = 1920, 1080, 22050

def art(kind, seed):
    rnd = random.Random(seed); g = np.linspace(0, 1, H)[:, None, None]
    im = Image.fromarray((np.array([10, 14, 24]) * (1 - g) + np.array([38, 46, 58]) * g).repeat(W, 1).astype('uint8'))
    glow = Image.new('RGB', (W, H)); gd = ImageDraw.Draw(glow); d = ImageDraw.Draw(im)
    dark = (5, 6, 10)
    if kind == 'house':
        gd.ellipse((1380, 110, 1560, 290), fill=(190, 195, 200))
        d.polygon([(700, 520), (960, 330), (1220, 520)], fill=dark); d.rectangle((740, 520, 1180, 900), fill=dark)
        gd.rectangle((1010, 590, 1080, 690), fill=(210, 140, 50))
        d.rectangle((0, 880, W, H), fill=dark)
        for _ in range(26):
            x = rnd.choice([rnd.randint(-50, 620), rnd.randint(1290, W)]); h = rnd.randint(350, 760); w = h // 5
            for k in range(5):
                y = 920 - h + k * h // 6; s = w * (k + 2) // 6
                d.polygon([(x, y), (x - s, y + h // 3), (x + s, y + h // 3)], fill=dark)
            d.rectangle((x - 6, 700, x + 6, 930), fill=dark)
    elif kind == 'window':
        d.rectangle((0, 0, W, H), fill=(9, 10, 15)); gd.rectangle((660, 180, 1260, 800), fill=(62, 78, 100))
    else:
        d.rectangle((0, 0, W, H), fill=(12, 13, 18))
        for a, b in [((0, 0), (740, 300)), ((W, 0), (1180, 300)), ((0, H), (740, 830)), ((W, H), (1180, 830))]:
            d.line([a, b], fill=(34, 36, 44), width=5)
        d.polygon([(0, H), (740, 830), (1180, 830), (W, H)], fill=(20, 18, 20))
        d.rectangle((740, 300, 1180, 830), fill=(22, 24, 30)); d.rectangle((840, 400, 1080, 830), fill=dark)
        if kind == 'door': gd.rectangle((840, 822, 1080, 834), fill=(220, 60, 40))
        else: gd.rectangle((1068, 400, 1080, 830), fill=(200, 135, 55))
    soft = glow.filter(ImageFilter.GaussianBlur(50))
    a = np.asarray(im, float) + np.asarray(glow, float) + np.asarray(soft, float) * 1.1
    if kind == 'window':
        o = Image.new('L', (W, H), 255); q = ImageDraw.Draw(o)
        q.rectangle((948, 180, 972, 800), fill=15); q.rectangle((660, 478, 1260, 502), fill=15)
        q.ellipse((1050, 500, 1150, 630), fill=25); q.polygon([(1000, 800), (1070, 620), (1130, 620), (1200, 800)], fill=25)
        a *= np.asarray(o.filter(ImageFilter.GaussianBlur(3)), float)[..., None] / 255
    n = np.random.default_rng(seed)
    fog = Image.fromarray((n.random((7, 12)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC)
    a += np.asarray(fog, float)[..., None] / 255 * np.linspace(0, 32, H)[:, None, None]
    a += n.normal(0, 2.5, (H, W, 1))  # static grain, hides banding cheaply
    return Image.fromarray(a.clip(0, 255).astype('uint8'))

def ts(t): return f"{int(t//3600)}:{int(t%3600//60):02}:{t%60:05.2f}"

def main():
    p = argparse.ArgumentParser(); p.add_argument('story'); p.add_argument('out'); p.add_argument('--voice')
    a = p.parse_args(); story = json.loads(Path(a.story).read_text())
    rate, say = R, None
    if a.voice:
        from piper_tts import PiperVoice, SynthesisConfig
        v = PiperVoice.load(a.voice); rate = v.config.sample_rate; cfg = SynthesisConfig(length_scale=1.18)
        say = lambda s: np.concatenate([c.audio_int16_array for c in v.synthesize(s, cfg)]).astype(float)
    audio, events, durs, t = [np.zeros(rate * 2)], [], [], 2.0
    for i, sc in enumerate(story['scenes']):
        start = 0 if i == 0 else t
        for line in sc['lines']:
            x = say(line) if say else np.zeros(int(rate * (0.6 + len(line) / 15)))
            events.append((t, t + len(x) / rate + .25, line)); gap = np.zeros(int(rate * .75))
            audio += [x, gap]; t += (len(x) + len(gap)) / rate
        extra = 3.0 if i == len(story['scenes']) - 1 else .9
        audio.append(np.zeros(int(rate * extra))); t += int(rate * extra) / rate; durs.append(t - start)
    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        with wave.open(str(td / 'v.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
            w.writeframes(np.concatenate(audio).clip(-32768, 32767).astype('<i2').tobytes())
        ass = ("[Script Info]\nPlayResX: 1920\nPlayResY: 1080\nWrapStyle: 0\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Outline,Shadow,Alignment,MarginL,MarginR,MarginV\n"
               "Style: D,Liberation Serif,62,&H00E6EAEC,&H00101010,&H80000000,0,3,2,2,240,240,90\n[Events]\nFormat: Layer,Start,End,Style,Text\n")
        ass += ''.join(f"Dialogue: 0,{ts(s)},{ts(e)},D,{{\\fad(200,200)}}{l}\n" for s, e, l in events)
        (td / 'c.ass').write_text(ass)
        def clip(job):
            i, (sc, dur) = job
            art(sc['art'], i + 1).resize((2880, 1620)).save(td / f'{i}.png'); n = round(dur * 24)
            z = f"1+0.12*on/{n}" if i % 2 == 0 else f"1.12-0.12*on/{n}"
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', td / f'{i}.png', '-vf',
                f"zoompan=z='{z}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={n}:s={W}x{H}:fps=24,vignette=PI/4,fade=in:0:14,fade=out:{n-14}:14",
                '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', td / f'{i}.mp4'], check=True)
            return f"file '{td}/{i}.mp4'"
        with ThreadPoolExecutor(3) as ex:
            clips = list(ex.map(clip, enumerate(zip(story['scenes'], durs))))
        (td / 'l.txt').write_text('\n'.join(clips))
        drone = f"aevalsrc='0.10*sin(2*PI*55*t)*(0.6+0.4*sin(0.5*t))+0.07*sin(2*PI*58.3*t)+0.04*sin(2*PI*110.7*t)*(0.5+0.5*sin(0.23*t))':s=44100:d={t}"
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', td / 'l.txt', '-i', td / 'v.wav',
            '-f', 'lavfi', '-i', drone, '-f', 'lavfi', '-i', f'anoisesrc=c=brown:a=0.05:d={t}:r=44100', '-filter_complex',
            f"[0:v]ass={td}/c.ass[v];[1:a]aresample=44100,aecho=0.9:0.6:60:0.12[n];[2:a]volume=0.3[dr];[3:a]volume=0.4[ns];[n][dr][ns]amix=inputs=3:normalize=0,afade=out:st={t-3}:d=3,alimiter=limit=0.9[a]",
            '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', a.out], check=True)
    print(f'{a.out}: {t:.1f}s')
main()
