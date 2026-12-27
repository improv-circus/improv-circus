#!/usr/bin/env python3
"""Render the approved date-first layouts using existing artwork and fonts."""
import argparse
import base64
import os
import subprocess
import tempfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path.cwd()
MARKETING = ROOT / "marketing"
ASSETS = MARKETING / "Assets"
BRAND = ASSETS / "00_brand_logos/improv-circus-logo.png"
CORBEL = Path("/mnt/c/Windows/Fonts/corbelb.ttf")
BOOGALOO = ASSETS / "15_fonts/Boogaloo/Boogaloo-Regular.ttf"
YELLOW = "#FFF700"
WHITE = "#FFFFFF"

# The approved feed composition uses this reference rectangle.
REFERENCE = (90, 225, 1260, 1350)
PLACEMENTS = {
    "facebook-post": (1440, 1800, 90, 225, 1260, 1350),
    "instagram-post": (1440, 1800, 90, 225, 1260, 1350),
    "facebook-reel": (1440, 2560, 100, 360, 1240, 1176),
    "instagram-reel": (1440, 2560, 100, 360, 1240, 1304),
    "tiktok-reel": (1080, 1920, 120, 300, 720, 850),
}


def magick(*args):
    subprocess.run(["magick", *map(str, args)], check=True,
                   env={**os.environ, "MAGICK_THREAD_LIMIT": "2"})


def dimensions(path):
    result = subprocess.check_output(["magick", "identify", "-format", "%w %h", str(path)])
    return tuple(map(int, result.split()))


class Layout:
    def __init__(self, work):
        self.work = work
        self.layers = []

    def file(self, suffix):
        return self.work / f"{len(self.layers):02}-{suffix}.png"

    def text_image(self, content, size, fill, font, maxwidth):
        outline = self.file("outline")
        foreground = self.file("foreground")
        output = self.file("shadow")
        common = ["-background", "none", "-font", font, "-pointsize", size, "-fill", fill]
        magick(*common, "-stroke", "black", "-strokewidth", max(5, round(size * .055)),
               "label:" + content, "-trim", "+repage", outline)
        magick(*common, "-stroke", "none", "label:" + content, "-trim", "+repage", foreground)
        magick(outline, foreground, "-gravity", "center", "-composite", outline)
        if dimensions(outline)[0] > maxwidth:
            magick(outline, "-resize", f"{maxwidth}x", outline)
        magick(outline, "(", "+clone", "-background", "black", "-shadow", "85x5+5+8", ")",
               "+swap", "-background", "none", "-layers", "merge", "+repage", output)
        return output

    def center(self, asset, y, x=720):
        w, h = dimensions(asset)
        left, top = int(x - w / 2), int(y)
        if left < 90 or top < 225 or left + w > 1350 or top + h > 1575:
            raise ValueError(f"Asset outside reference safe area: {asset.name} at {left},{top}, {w}x{h}")
        self.layers.append((asset, left, top))

    def line(self, content, size, y, fill=YELLOW, font=CORBEL, maxwidth=1210, x=720):
        self.center(self.text_image(content, size, fill, font, maxwidth), y, x)

    def graphic(self, source, width, y, height=None):
        resized = self.file("graphic")
        magick(source, "-resize", f"{width}x{height or ''}", resized)
        self.center(resized, y)

    def guest(self, name, source):
        rounded = self.file("rounded")
        angled = self.file("angled")
        card = self.file("card")
        magick(source, "-resize", "300x300", "+repage", rounded)
        w, h = dimensions(rounded)
        radius = round(min(w, h) * .10)
        magick(rounded, "-alpha", "set", "(", "-size", f"{w}x{h}", "xc:none", "-fill", "white",
               "-draw", f"roundrectangle 0,0 {w-1},{h-1} {radius},{radius}", ")",
               "-compose", "DstIn", "-composite", rounded)
        # Approved option 11: the right edge is nearer, with a subtle upward tilt.
        # Scale the reference quadrilateral to the original aspect ratio.
        def point(x, y):
            return f"{round(x * w / 300)},{round(y * h / 300)}"
        corners = " ".join(f"{sx},{sy} {point(tx, ty)}" for sx, sy, tx, ty in [
            (0, 0, 18, 58), (w-1, 0, 307, 5), (w-1, h-1, 307, 325), (0, h-1, 18, 287)])
        magick(rounded, "-background", "none", "-virtual-pixel", "transparent",
               "-define", f"distort:viewport={round(w*1.1)}x{round(h*1.1)}+0+0",
               "-distort", "Perspective", corners, "-trim", "+repage", angled)
        magick(angled, "(", "+clone", "-background", "black", "-shadow", "85x9+6+12", ")",
               "+swap", "-background", "none", "-layers", "merge", "+repage", card)

        # Render name first to measure the combined row before placing either item.
        name_image = self.text_image(name, 94, YELLOW, BOOGALOO, 590)
        name_w, name_h = dimensions(name_image)
        card_w, card_h = dimensions(card)
        gap = 44
        left = (1440 - name_w - gap - card_w) // 2
        text_x = left + name_w // 2
        card_x = left + name_w + gap + card_w // 2
        self.center(name_image, 1175, text_x)
        self.line("Featuring", 76, 1085, WHITE, BOOGALOO, 490, text_x)
        self.center(card, 1190 - card_h // 2, card_x)

    def overlay(self):
        canvas = self.work / "overlay.png"
        args = ["-size", "1440x1800", "xc:none"]
        for path, x, y in self.layers:
            args.extend([path, "-geometry", f"+{x}+{y}", "-compose", "Over", "-composite"])
        magick(*args, canvas)
        reference = self.work / "reference.png"
        x, y, w, h = REFERENCE
        magick(canvas, "-crop", f"{w}x{h}+{x}+{y}", "+repage", reference)
        return reference


def extract_stage(work):
    root = ET.parse(MARKETING / "improv_circus_aot_sat1.svg").getroot()
    stage = next(element for element in root.iter() if element.get("id") == "image1-1")
    href = stage.get("{http://www.w3.org/1999/xlink}href")
    source = work / "stage.png"
    source.write_bytes(base64.b64decode(href.split(",", 1)[1]))
    curtain = work / "curtain.png"
    # Exact curtain-only crop approved in the January and February review.
    magick(source, "-gravity", "northwest", "-crop", "5000x2550+0+0", "+repage", curtain)
    return curtain


def export(overlay, curtain, output, placement, dimensions_, work, preview_dir):
    width, height, left, top, safe_w, safe_h = dimensions_
    foreground = work / "foreground.png"
    background = work / "background.png"
    magick(overlay, "-resize", f"{safe_w}x{safe_h}", foreground)
    fg_w, fg_h = dimensions(foreground)
    x = left + (safe_w - fg_w) // 2
    y = top + (safe_h - fg_h) // 2
    magick(curtain, "-gravity", "center", "-resize", f"{width}x{height}^",
           "-extent", f"{width}x{height}", "+repage", background)
    clean = output / f"{placement}.png"
    magick(background, foreground, "-gravity", "northwest", "-geometry", f"+{x}+{y}",
           "-compose", "Over", "-composite", "-colorspace", "sRGB", clean)
    if preview_dir is not None:
        # Create guides only in the separate review directory.
        review = preview_dir / f"{placement}.png"
        magick(clean, "-fill", "none", "-stroke", "#00FFFF", "-strokewidth", "4", "-draw",
               f"rectangle {left},{top} {left+safe_w-1},{top+safe_h-1}", review)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--date", required=True, help="Saturday, January 2")
    parser.add_argument("--time", required=True, help="6:30pm")
    parser.add_argument("--theater", required=True, type=Path)
    parser.add_argument("--guest", nargs=2, metavar=("NAME", "IMAGE"))
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--preview-dir", type=Path, help="Separate temporary safe-zone review directory")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    if args.preview_dir is not None:
        if args.preview_dir.resolve() == args.output.resolve():
            parser.error("--preview-dir must differ from --output")
        args.preview_dir.mkdir(parents=True, exist_ok=True)
    for path in (BRAND, CORBEL, BOOGALOO, args.theater):
        if not path.is_file():
            raise FileNotFoundError(path)
    with tempfile.TemporaryDirectory(prefix="show-promo-") as temp:
        work = Path(temp)
        layout = Layout(work)
        if args.guest:
            layout.line(args.date, 126, 225)
            layout.line(args.time, 143, 378, WHITE)
            layout.graphic(BRAND, 730, 530, 388)
            layout.line("Head-to-Head Improv Comedy for All Ages!", 72, 934, YELLOW, BOOGALOO, 1170)
            layout.guest(args.guest[0], Path(args.guest[1]))
        else:
            layout.line(args.date, 132, 228)
            layout.line(args.time, 155, 380, WHITE)
            layout.graphic(BRAND, 1150, 573, 610)
            layout.line("Head-to-Head Improv Comedy for All Ages!", 76, 1210, YELLOW, BOOGALOO, 1200)
        layout.line("improv-circus.com/tickets", 65, 1355, WHITE, CORBEL, 1100)
        layout.graphic(args.theater, 115, 1460, 115)
        foreground = layout.overlay()
        curtain = extract_stage(work)
        for placement, size in PLACEMENTS.items():
            export(foreground, curtain, args.output, placement, size, work, args.preview_dir)


if __name__ == "__main__":
    main()
