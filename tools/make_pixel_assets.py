# Generate 16-bit "Streets of Rage" pixel sprites and rig atlases for all 52 bosses.
# Uses 128x128 virtual pixel grid (4px blocks on 512x512) with 16-bit palette quantization
# and a crisp 1px #09070d arcade outline. Preserves exact RIGS[id] atlas coordinates.
import json, os, sys
import cv2, numpy as np
from PIL import Image, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOCK = 4  # 512 / 4 = 128 virtual arcade pixels
OUTLINE = (9, 7, 13, 255)  # #09070d


def pixelate_rgba(im: Image.Image, block: int = BLOCK, colors: int = 28, add_outline: bool = True) -> Image.Image:
    im = im.convert('RGBA')
    w, h = im.size
    sw, sh = max(1, w // block), max(1, h // block)

    # Slight saturation & contrast boost for punchy 16-bit Sega Genesis colors
    rgb = im.convert('RGB')
    rgb = ImageEnhance.Color(rgb).enhance(1.18)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.12)
    alpha = im.split()[3]

    # Downscale with area/box filter for clean color averaging, hard alpha cutoff
    rgb_s = rgb.resize((sw, sh), Image.BOX)
    a_s = alpha.resize((sw, sh), Image.BOX)
    a_arr = np.array(a_s)
    opaque = a_arr >= 110

    # Quantize opaque RGB pixels using median cut (fast, crisp 16-bit ramps)
    q_rgb = rgb_s.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = np.zeros((sh, sw, 4), dtype=np.uint8)
    out[opaque, :3] = np.array(q_rgb)[opaque]
    out[opaque, 3] = 255

    # Crisp 1-pixel dark arcade outline around opaque silhouette
    if add_outline and opaque.any():
        k = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], dtype=np.uint8)
        dil = cv2.dilate(opaque.astype(np.uint8), k) > 0
        border = dil & (~opaque)
        out[border] = OUTLINE

    return Image.fromarray(out, 'RGBA').resize((w, h), Image.NEAREST)


def build_pixel_boss(mid: str, rig_meta: dict, overwrite: bool = False):
    cut_p = f'{ROOT}/art/cut/{mid}.png'
    out_spr = f'{ROOT}/game/a/{mid}_px.webp'
    rig_p = f'{ROOT}/game/a/rig_{mid}.webp'
    out_rig = f'{ROOT}/game/a/rig_{mid}_px.webp'

    if os.path.exists(cut_p) and (overwrite or not os.path.exists(out_spr)):
        src = Image.open(cut_p).convert('RGBA').resize((512, 512), Image.LANCZOS)
        px_spr = pixelate_rgba(src, BLOCK, colors=28, add_outline=True)
        px_spr.save(out_spr, lossless=False, quality=92, method=6)

    if os.path.exists(rig_p) and (overwrite or not os.path.exists(out_rig)):
        atlas = Image.open(rig_p).convert('RGBA')
        W, H = atlas.size
        px_atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        S = rig_meta['s'] if rig_meta else 512

        # 1. Pixelate body tile (0, 0, S, S)
        body = atlas.crop((0, 0, S, S))
        px_atlas.paste(pixelate_rgba(body, BLOCK, colors=28, add_outline=True), (0, 0))

        # 2. Pixelate each packed part independently so outlines never bleed across neighbors
        if rig_meta:
            for p in rig_meta.get('parts', []):
                sx, sy, pw, ph = p['sx'], p['sy'], p['w'], p['h']
                if pw <= 0 or ph <= 0:
                    continue
                crop = atlas.crop((sx, sy, sx + pw, sy + ph))
                # Pad slightly before pixelating so outline has room, then crop back to exact box
                px_part = pixelate_rgba(crop, BLOCK, colors=24, add_outline=(p['t'] not in ('jaw', 'maw')))
                px_atlas.paste(px_part, (sx, sy))

        px_atlas.save(out_rig, lossless=False, quality=92, method=6)


def main():
    rigs = json.load(open(f'{ROOT}/rig/built.json'))
    ids = sys.argv[1:] if len(sys.argv) > 1 else sorted(rigs.keys())
    overwrite = '--force' in ids
    ids = [i for i in ids if i != '--force']
    if not ids:
        ids = sorted(rigs.keys())

    done = 0
    for mid in ids:
        # Preserve hand-tuned m27 prototype unless explicitly requested
        if mid == 'm27' and not overwrite and len(sys.argv) == 1:
            continue
        build_pixel_boss(mid, rigs.get(mid), overwrite=overwrite or (mid in sys.argv[1:]))
        done += 1
    print(f'Generated 16-bit pixel assets for {done} bosses')


if __name__ == '__main__':
    main()
