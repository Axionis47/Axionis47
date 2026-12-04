"""Render the shared topology scenes to GIFs. Requires Node.js, rsvg-convert, and Pillow."""

from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from pathlib import Path
import subprocess

from PIL import Image, ImageColor


ROOT = Path(__file__).resolve().parent
FPS = 12.5
FRAME_MS = 80
SCENE_DATA = """
const { scenes, ids, palette, render, totalDuration } = require('./topologies.js');
const fps = Number(process.argv[1]);
const animations = ids.map(id => {
  const length = totalDuration(scenes[id]);
  return {
    id,
    frames: Array.from({length: Math.ceil(length * fps)}, (_, i) => render(id, i / fps)),
  };
});
console.log(JSON.stringify({ animations, colors: [palette.cyan, palette.peer, palette.bright, palette.quiet] }));
"""


def rasterize(svg):
    png = subprocess.run(
        ["rsvg-convert", "--format", "png", "--background-color", "#0e1522"],
        input=svg.encode(),
        stdout=subprocess.PIPE,
        check=True,
    ).stdout
    with Image.open(BytesIO(png)) as image:
        return image.convert("RGB")


def encode(path, images, duration):
    images[0].save(
        path,
        save_all=True,
        append_images=images[1:],
        duration=duration,
        loop=0,
        optimize=True,
        disposal=1,
    )


def main():
    description = subprocess.check_output(["node", "-e", SCENE_DATA, str(FPS)], cwd=ROOT)
    data = json.loads(description)
    scenes = data["animations"]

    with ThreadPoolExecutor(max_workers=5) as executor:
        batches = [list(executor.map(rasterize, scene["frames"])) for scene in scenes]

    width, height = batches[0][0].size
    color_samples = Image.new("RGB", (width, height * len(batches) * 2))
    for i, batch in enumerate(batches):
        color_samples.paste(batch[0], (0, height * i * 2))
        color_samples.paste(batch[len(batch) // 2], (0, height * (i * 2 + 1)))
    palette = color_samples.quantize(colors=76, method=Image.Quantize.MEDIANCUT)
    colors = palette.getpalette()[:76 * 3]
    for color in data["colors"]:
        colors.extend(ImageColor.getrgb(color))
    palette.putpalette(colors)

    overview = []
    for scene, batch in zip(scenes, batches):
        indexed = [image.quantize(palette=palette, dither=Image.Dither.NONE) for image in batch]
        encode(ROOT / (scene["id"] + ".gif"), indexed, FRAME_MS)
        overview.extend(indexed)
    encode(ROOT / "architecture-taxonomy.gif", overview, FRAME_MS)
    batches[0][0].save(ROOT / "architecture-taxonomy.png", optimize=True)


if __name__ == "__main__":
    main()
