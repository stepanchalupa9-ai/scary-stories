import re, sys  # characters per story as the voice service counts them: python3 len.py stories/batch-7.txt
s = open(sys.argv[1]).read(); r = []
for b in re.split(r'(?m)^# ', s)[1:]:
    h, *L = [x for x in b.strip().split('\n') if x.strip()]; r.append((len('\n\n'.join(x.split(' ~ ')[0].replace('*', '') for x in L)), len(L), h.split('|')[0].strip()))
print(len(r), 'stories,', sum(a for a, *_ in r), 'characters,', sum(a for a, *_ in r) / 2, 'credits'); print(' '.join(f'{n[:3]}:{a}/{k}' for a, k, n in r))
