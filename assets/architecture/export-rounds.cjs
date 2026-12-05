"use strict";

const { mkdtemp, rm } = require("node:fs/promises");
const { tmpdir } = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { execFileSync } = require("node:child_process");
const puppeteer = require("puppeteer-core");

const pack = `
from pathlib import Path
from PIL import Image
import json
import sys

frames_dir, destination = (Path(value) for value in sys.argv[1:3])
background = sys.argv[3]
paths = sorted(frames_dir.glob('frame-*.png'))
images = [Image.open(item).convert('RGB') for item in paths]
size = (max(image.width for image in images), max(image.height for image in images))
frames = []
for image in images:
    frame = Image.new('RGB', size, background)
    frame.paste(image, (0, 0))
    frames.append(frame)
durations = json.loads(sys.argv[4])
assert len(durations) == len(frames)
sample_frames = frames[::4]
sample = Image.new('RGB', (size[0], size[1] * len(sample_frames)))
for index, frame in enumerate(sample_frames):
    sample.paste(frame, (0, index * size[1]))
palette = sample.quantize(colors=160)
indexed = [frame.quantize(palette=palette, dither=Image.Dither.NONE) for frame in frames]
indexed[0].save(destination, save_all=True, append_images=indexed[1:], duration=durations, loop=0, optimize=True)
`;

async function main() {
  if (!process.env.CHROME_PATH) throw new Error("Set CHROME_PATH to the local Chrome executable.");
  const staging = await mkdtemp(path.join(tmpdir(), "architecture-rounds-"));
  let browser;
  try {
    browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH, headless: true });
    const page = await browser.newPage();
    await page.setViewport({ width: 760, height: 700 });
    const url = pathToFileURL(path.join(__dirname, "rounds.html"));
    for (const [theme, background] of [["light", "#ffffff"], ["dark", "#0d1117"]]) {
      url.search = new URLSearchParams({ theme, preview: "1" });
      await page.goto(url.href);
      await page.waitForFunction(() => window.architectureRounds);
      const image = await page.$("figure");
      let frame = 0;
      const durations = [];
      for (const scene of ["coordination", "debate"]) {
        const length = await page.evaluate(name => window.architectureRounds.length(name), scene);
        for (let step = 0; step <= length; step++) {
          const moving = await page.evaluate((name, position) => window.architectureRounds.hasHandoff(name, position), scene, step);
          for (const progress of moving ? [0.08, 0.25, 0.42, 0.59, 0.76, 0.92] : [1]) {
            await page.evaluate((name, position, fraction) => window.architectureRounds.showAt(name, position, fraction), scene, step, progress);
            await image.screenshot({ path: path.join(staging, `frame-${String(frame++).padStart(2, "0")}.png`) });
            durations.push(moving ? progress === 0.92 ? 400 : 90 : step === length ? 1800 : step === 0 ? 1000 : 760);
          }
        }
      }
      execFileSync("python3", ["-c", pack, staging, path.join(__dirname, `architecture-open-${theme}.gif`), background, JSON.stringify(durations)]);
      url.search = new URLSearchParams({ theme, preview: "1", still: "1" });
      await page.goto(url.href);
      await page.waitForFunction(() => window.architectureRounds);
      await page.evaluate(() => window.architectureRounds.showAt("coordination", 5, 0.55));
      await (await page.$("figure")).screenshot({ path: path.join(__dirname, `architecture-open-${theme}.png`) });
    }
  } finally {
    if (browser) await browser.close();
    await rm(staging, { recursive: true, force: true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
