"""Build docs/media/demo.gif: the plan, then the seven waypoints in patrol order, from the English
screenshots scripts/verify.sh writes to verify-out/ (real pages in headless Chrome at 1280 px).
Run verify.sh first. Needs Pillow. Same screenshots give the same GIF."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FRAMES = ["plan", "0-loop", "1-decide", "2-nodes", "3-tflab", "grid-7", "goal", "ep-bfs"]
CROP = (0, 0, 1280, 900)  # header, title, figure and readouts
WIDTH = 800
HOLD_MS = {"plan": 2000}  # every chapter frame: 1100 ms


def main() -> None:
    frames = []
    for name in FRAMES:
        im = Image.open(ROOT / "verify-out" / f"{name}-en.png").convert("RGB").crop(CROP)
        im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
        # Median cut (method 0, no dither) picks colours by area and turned small strong ones grey (warning icon, legend
        # squares). So 64 colours picked by spread (method 1) get a strip of their own below the page, cut off again.
        few = im.quantize(colors=64, method=1).getpalette()[:192]
        strip = Image.new("RGB", (64, 1))
        strip.putdata([tuple(few[i:i + 3]) for i in range(0, 192, 3)])
        big = Image.new("RGB", (im.width, im.height + 120))
        big.paste(im)
        big.paste(strip.resize((im.width, 120), Image.NEAREST), (0, im.height))
        frames.append(big.quantize(colors=256, method=0, dither=0).crop((0, 0, im.width, im.height)))
    out = ROOT / "docs" / "media" / "demo.gif"
    frames[0].save(out, save_all=True, append_images=frames[1:],
                   duration=[HOLD_MS.get(n, 1100) for n in FRAMES], loop=0, optimize=True)
    print(f"{out.relative_to(ROOT)}: {len(frames)} frames, {out.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
