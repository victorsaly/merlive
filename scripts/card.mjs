#!/usr/bin/env node
// Why: a link to merlive.victorsaly.com passed round (LinkedIn, Slack, a chat) shows a picture only when the page
// names one, and a link with no picture is passed over. This draws that picture: the site's own claim, and the
// example both ways, Mermaid's drawing beside Merlive's, in the site's own look. It needs Chrome, so it is run by
// hand (`npm run site:card`) when the example or the look changes, and the picture is kept in site/assets/ for
// the build, which needs no browser.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromeAt } from './compare.mjs';
import { blocksOf } from '../skills/merlive/scripts/parse.mjs';
import { designFrom } from '../skills/merlive/scripts/design.mjs';
import { draw } from '../skills/merlive/scripts/draw.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

// What the card is held to: the size every place that shows one asks for, and how long Chrome is given to set it.
export const card = {
  width: 1200,
  height: 630,
  file: 'site/assets/card.png',
  at: 'assets/card.png', // where the site serves it
  alt: 'Merlive: the same flowchart drawn by Mermaid and by Merlive, side by side.',
  wait: 2000, // ms for the faces to be set before the picture is taken; they are on the page itself, so this is ample
};

const read = (/** @type {string} */ path) => readFileSync(join(root, path));
const held = (/** @type {string} */ path, /** @type {string} */ type) => `data:${type};base64,${read(path).toString('base64')}`;

/** The card as a page: what is said on the left, the example drawn both ways on the right. */
export function cardPage() {
  const example = blocksOf(read('examples/order-approval.md').toString())[0];
  // In the light look alone: a card is one picture for everybody, whatever the machine that draws it is set to.
  const design = designFrom({ ...JSON.parse(read('site/merlive.design.json').toString()), modes: 'light' });
  const ours = `data:image/svg+xml;base64,${Buffer.from(draw(example.source, design, { title: example.title }).picture()).toString('base64')}`;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Next; src: url(${held('site/assets/fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2', 'font/woff2')}) format('woff2'); font-weight: 200 800; }
@font-face { font-family: Mono; src: url(${held('site/assets/fonts/atkinson-hyperlegible-mono-latin-wght-normal.woff2', 'font/woff2')}) format('woff2'); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
body { width: ${card.width}px; height: ${card.height}px; overflow: hidden; background: #fff; color: #000; font-family: Next, sans-serif; display: grid; grid-template-columns: 500px 1fr; border-top: 14px solid #000; }
.said { padding: 52px 0 46px 60px; display: flex; flex-direction: column; gap: 22px; }
.name { display: flex; align-items: center; gap: 18px; font-size: 62px; font-weight: 800; letter-spacing: -0.02em; }
h1 { font-size: 43px; line-height: 1.12; font-weight: 800; letter-spacing: -0.02em; }
p { font-size: 25px; line-height: 1.4; color: #333; }
.at { margin-top: auto; font-family: Mono, monospace; font-size: 24px; color: #525252; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; padding: 38px 52px 0 30px; }
.side { display: flex; flex-direction: column; min-height: 0; }
.label { font-size: 18px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; padding-bottom: 6px; border-bottom: 3px solid #000; margin-bottom: 14px; }
.ours .label { box-shadow: inset 0 -10px 0 #ffc400; }
img { display: block; width: 100%; height: 500px; object-fit: contain; object-position: top center; }
</style>
<div class="said">
  <div class="name"><svg width="58" height="58" viewBox="0 0 24 24"><rect x="5" y="0" width="14" height="7"/><rect x="11" y="7" width="2" height="10"/><rect x="5" y="17" width="14" height="7"/><circle cx="12" cy="12" r="3.5" fill="#ffc400"/></svg>Merlive</div>
  <h1>The Mermaid you wrote, placed by rules that are checked.</h1>
  <p>Live diagrams in your own site’s colours. For Claude Code, Codex, Cursor and any coding agent.</p>
  <span class="at">merlive.victorsaly.com</span>
</div>
<div class="pair">
  <div class="side"><span class="label">Mermaid</span><img src="${held('examples/diagrams/order-approval-1.mermaid.png', 'image/png')}" alt=""></div>
  <div class="side ours"><span class="label">Merlive</span><img src="${ours}" alt=""></div>
</div>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const chrome = chromeAt();
  if (!chrome) {
    console.log('The card is drawn with Chrome, and none was found. Install Chrome, or set PUPPETEER_EXECUTABLE_PATH to where it is, then run this again.');
    process.exit(2);
  }
  const page = join(mkdtempSync(join(tmpdir(), 'merlive-card-')), 'card.html');
  writeFileSync(page, cardPage());
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--virtual-time-budget=${card.wait}`, `--window-size=${card.width},${card.height}`, `--screenshot=${join(root, card.file)}`, pathToFileURL(page).href], { stdio: 'ignore' });
  console.log(`wrote ${card.file}`);
}
