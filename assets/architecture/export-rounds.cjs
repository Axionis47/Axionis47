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
durations = [740] * len(frames)
durations[0] = 1200
durations[9] = 1800
durations[10] = 1200
durations[-1] = 1800
frames[0].save(destination, save_all=True, append_images=frames[1:], duration=durations, loop=0, optimize=True)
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
      for (const scene of ["coordination", "debate"]) {
        const length = await page.evaluate(name => window.architectureRounds.length(name), scene);
        for (let step = 0; step <= length; step++) {
          await page.evaluate((name, position) => window.architectureRounds.showAt(name, position), scene, step);
          await image.screenshot({ path: path.join(staging, `frame-${String(frame++).padStart(2, "0")}.png`) });
        }
      }
      execFileSync("python3", ["-c", pack, staging, path.join(__dirname, `architecture-steps-${theme}.gif`), background]);
      url.search = new URLSearchParams({ theme, preview: "1", still: "1" });
      await page.goto(url.href);
      await page.waitForFunction(() => window.architectureRounds);
      await (await page.$("figure")).screenshot({ path: path.join(__dirname, `architecture-steps-${theme}.png`) });
    }
  } finally {
    if (browser) await browser.close();
    await rm(staging, { recursive: true, force: true });
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
