#!/usr/bin/env python3
"""Cut fonts/*-ro-*.woff2 (the ten Romanian letters outside the latin files) from the latin-ext files.
Renamed inside, as the OFL's reserved names ask. Run: uv run --with fonttools,brotli scripts/subset_ro_fonts.py"""
from pathlib import Path

from fontTools import subset

FONTS = Path(__file__).parent.parent / 'fonts'
LETTERS = 'ĂăȘșȚțŞşŢţ'
for src, dst, name in [
    ('plus-jakarta-sans-latin-ext-variable', 'sans-ro-variable', 'Alberyt Sans RO'),
    ('ibm-plex-mono-latin-ext-400-normal', 'mono-ro-400', 'Alberyt Mono RO'),
    ('ibm-plex-mono-latin-ext-500-normal', 'mono-ro-500', 'Alberyt Mono RO'),
]:
    options = subset.Options(flavor='woff2', layout_features=['*'], name_IDs=[0, 1, 2, 3, 4, 5, 6, 13, 14])
    font = subset.load_font(str(FONTS / f'{src}.woff2'), options)
    cut = subset.Subsetter(options)
    cut.populate(text=LETTERS)
    cut.subset(font)
    for record in font['name'].names:
        if record.nameID in (1, 3, 4):
            record.string = name
        elif record.nameID == 6:
            record.string = name.replace(' ', '')
    subset.save_font(font, str(FONTS / f'{dst}.woff2'), options)
    print(dst, (FONTS / f'{dst}.woff2').stat().st_size, 'bytes', ''.join(map(chr, sorted(font.getBestCmap()))))
