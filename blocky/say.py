"""Prints what to record, one JSON per video: python3 blocky/say.py NAME...   (no names: every planned video that has no recording yet, in posting order)
Mike reads the odd numbers and Dan the even ones, so they alternate in posting order. Give the text to creative_generate_speech exactly as printed."""
import json, os, sys
from plan import plan
H = os.path.dirname(os.path.abspath(__file__)); V = [('Dan', 'XA3P1cj7XJexe6Zq0ATX'), ('Mike', 'cBTYF7NiJbR8Bvmdeuse')]; total = 0
for n in sys.argv[1:] or [n for n in plan if int(n[:3]) > 56 and not os.path.exists(f'{H}/voices/{n}.json')]:
    t = '\n\n'.join(l['t'] for l in json.load(open(f'{H}/episodes/{n}.json'))['lines']); who, i = V[int(n[:3]) % 2]; total += len(t)
    print(json.dumps({'name': n, 'voice': who, 'voice_id': i, 'credits': len(t) / 2, 'text': t}, ensure_ascii=False))
print(total / 2, 'credits together (model eleven_flash_v2_5, 0.5 per character)', file=sys.stderr)
