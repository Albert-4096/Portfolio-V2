#!/usr/bin/env python3
"""Draw assets/retezat-profile.svg, the strip under the hero: elevation profiles of the Retezat, seen from the north
(east on the left), hidden lines removed. Heights come from assets/retezat-heightmap.png (scripts/bake_terrain.py).
The page colours it (a CSS mask). Run: uv run --with numpy,pillow scripts/draw_profile.py"""
from pathlib import Path

import numpy as np
from PIL import Image

ASSETS = Path(__file__).parent.parent / 'assets'
W, H = 1040, 220
NEAR, FAR = 330, 790       # heightmap rows: the first and the last profile
MID, HALF = 660, 255       # heightmap columns: the middle of the view, and half its width at the near edge
SPREAD = 0.42              # how much wider the far edge is
LINES, DEPTH, RISE = 52, 112, 128  # profiles, px between the near and far edge, px from the lowest to the highest point

rgb = np.asarray(Image.open(ASSETS / 'retezat-heightmap.png').convert('RGB')).astype(float)
height = (rgb[..., 0] * 256 + rgb[..., 1]) / 65535


def project(t, col, z):
    """Screen point of depth t (0 near, 1 far), heightmap column and height (0..1)."""
    x = W / 2 - (col - MID) / (2 * HALF * (1 + SPREAD * t)) * W
    return x, H + 10 - DEPTH * t ** 0.8 - (z - 0.1) * RISE * (1 - 0.2 * t)


STEP = 3
xs = np.arange(0, W + STEP, STEP)
num = lambda v: f'{v:.1f}'.removesuffix('.0').replace('0.', '.', 1) if abs(v) < 1 else f'{v:.1f}'.removesuffix('.0')
horizon, path = np.full(len(xs), 1e9), []
for i in range(LINES):
    t = i / (LINES - 1)
    row = NEAR + (FAR - NEAR) * t
    k = int(row)
    line = height[k] * (1 - row + k) + height[k + 1] * (row - k)
    line = np.convolve(np.pad(line, 2, 'edge'), np.ones(5) / 5, 'valid')
    cols = MID - (xs / W - 0.5) * 2 * HALF * (1 + SPREAD * t)
    assert cols.min() >= 0 and cols.max() <= 1023, 'the view leaves the data'
    ys = project(t, cols, np.interp(cols, np.arange(1024), line))[1]
    seen = ys < horizon - 0.2
    horizon = np.minimum(horizon, ys)
    ys = ys.round(1)
    for run in np.split(np.arange(len(xs)), np.flatnonzero(np.diff(seen)) + 1):
        if seen[run[0]] and len(run) > 2:
            path.append(f'M{xs[run[0]]} {num(ys[run[0]])}l' + ' '.join(f'{STEP} {num(d)}' for d in np.diff(ys[run])))

(ASSETS / 'retezat-profile.svg').write_text(
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
    f'<path d="{"".join(path)}" fill="none" stroke="#000" stroke-linejoin="round"/></svg>\n')
peak = np.unravel_index(height.argmax(), height.shape)
print('highest line at', horizon.min().round(1), '· Peleaga at',
      [round(v, 1) for v in project((peak[0] - NEAR) / (FAR - NEAR), peak[1], height[peak])])
