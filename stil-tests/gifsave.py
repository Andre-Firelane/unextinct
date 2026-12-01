# Gemeinsame Palette für alle Bilder eines GIFs, ohne Dithering -> kein Flackern
from PIL import Image

def save_gif(frames, path, ms):
    frames = [f.convert('RGB') for f in frames]
    n = len(frames)
    pick = [frames[i * n // 8] for i in range(min(8, n))]
    w, h = pick[0].size
    mosaic = Image.new('RGB', (w, h * len(pick)))
    for i, f in enumerate(pick):
        mosaic.paste(f, (0, i * h))
    pal = mosaic.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    q[0].save(path, save_all=True, append_images=q[1:], duration=ms, loop=0, optimize=False, disposal=1)
