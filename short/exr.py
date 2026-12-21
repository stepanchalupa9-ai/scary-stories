import OpenEXR, numpy as np
def load(p):
    rgb = z = None
    for part in OpenEXR.File(str(p), separate_channels=True).parts:
        ch = {k: np.asarray(v.pixels, np.float32) for k, v in part.channels.items()}
        for k in ch:
            if 'Combined' in k and k.endswith('.R'): rgb = np.stack([ch[k[:-1] + c] for c in 'RGB'], -1)
            if 'Depth' in k: z = ch[k]
        n = str(part.header.get('name', ''))
        if rgb is None and 'Combined' in n: rgb = np.stack([ch[c] for c in 'RGB'], -1)
        if z is None and 'Depth' in n: z = next(iter(ch.values()))
    return rgb, z
def tone(x, ex=1.0):  # filmic (ACES fit) + gamma
    x = np.maximum(x * ex, 0); x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return np.clip(x, 0, 1) ** (1 / 2.2)
