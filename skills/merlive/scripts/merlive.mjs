#!/usr/bin/env node
// Why: the one command an agent runs. It reads a Markdown file's Mermaid flowcharts, state, class, entity, requirement, C4, architecture, block and sequence diagrams, mindmaps, kanban boards, timelines and packets, places each by rule,
// checks the rules, and only then writes a diagram; and, once for a project, it reads the project's own
// colours and writes the design file, so nobody has to. This file is the only one that touches the disk and
// the network; everything it decides with is in the pure files beside it.

import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { blocksOf, parse } from './parse.mjs';
import { layout } from './layout.mjs';
import { colourChecks, designFrom } from './design.mjs';
import { draw } from './draw.mjs';
import { designOf, readingOf, stylesheetsOf } from './site.mjs';
import { sample, setupPage } from './setup.mjs';

export const version = '0.6.10';
export const here = dirname(fileURLToPath(import.meta.url));

// What each way of ending means, so an agent can act on the number alone.
export const exits = { drawn: 0, brokeARule: 1, missing: 2, nothingToDraw: 3 };

// How far setup looks, and how long it waits. A project's own files are small; anything past these is not them.
const looks = {
  deep: 5, // folders down from the project's own
  files: 400, // files looked at before giving up on a folder that is not a project
  bytes: 600_000, // the largest stylesheet or document read
  sheets: 6, // stylesheets followed from one page
  wait: 10_000, // ms for a site to answer
  choosing: 30 * 60_000, // ms the page of choices is served before the command gives up on Done being pressed
  said: 100_000, // the most bytes the page may send to be saved: a design file is two or three thousand
  // Folders that hold what was installed or built, not what the project is.
  skip: new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', 'vendor', 'diagrams', '.next', '.astro', '.cache', '.vercel', '.wrangler']),
  // A homepage on one of these is where the code lives, not the site its diagrams are read on.
  notASite: /(^|\.)(github\.com|gitlab\.com|bitbucket\.org|npmjs\.com)$/,
};

export const help = `Merlive ${version}: Mermaid flowcharts, state, class, entity, requirement, C4, architecture, block and sequence diagrams, mindmaps, kanban boards, timelines and packets, placed by rule and made live.

  node merlive.mjs <file> [options]                   draw a file's flowcharts and sequence diagrams:
                                                      Markdown, a .mmd file, or a page or script that keeps
                                                      a flowchart in a string
  node merlive.mjs --setup [file.md] [--from <site>] [--open]
                                                      once for a project: read its colours, write its design

  --setup             read the project's colours (its own stylesheet, or the site named in package.json) and
                      write merlive.design.json and a page showing a diagram in them. Asks nothing.
  --from <site>       with --setup: the address of the site the diagrams will be read on, or the path of a
                      stylesheet or a folder of them
  --open              with --setup: then open that page in the browser, served from this machine only, where
                      a person picks what is a matter of taste. Each pick is saved to merlive.design.json as
                      it is made; the command ends when they press Done, and says what they chose
  --out <folder>      where the diagrams go (default: a "diagrams" folder beside the file)
  --design <file>     a design file to draw with (default: merlive.design.json in this folder if there is
                      one, else Merlive's own look, in light and dark)
  --format <html|svg|both>  a live page, a still picture for wikis, or both (default: what the design says)
  --only <n>          just the nth Mermaid block of the file
  --check             say what would be drawn and whether it passes its rules; write nothing
  --force             write a diagram even when it breaks a rule; with --setup, replace the design there is
  --help              this

Ends with 0 when every diagram was drawn, 1 when one broke a rule and was not written, 2 when something is
missing (the file, an option's value, the design, a site that does not answer), 3 when the file has nothing
Merlive draws. A state diagram is drawn as a flowchart is. Blocks of any other kind of diagram are left as they
are and named.`;

/**
 * @param {string[]} argv
 * @returns {{file:string,out:string,design:string,format:''|'html'|'svg'|'both',only:number,check:boolean,force:boolean,help:boolean,setup:boolean,from:string,open:boolean}}
 */
export function optionsFrom(argv) {
  const o = { file: '', out: '', design: '', format: /** @type {''|'html'|'svg'|'both'} */ (''), only: 0, check: false, force: false, help: false, setup: false, from: '', open: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new Error(`${a} needs a value. Run with --help to see the options.`);
      return v;
    };
    if (a === '--help' || a === '-h') o.help = true;
    else if (a === '--check') o.check = true;
    else if (a === '--force') o.force = true;
    else if (a === '--setup') o.setup = true;
    else if (a === '--open') o.open = true;
    else if (a === '--from') o.from = value();
    else if (a === '--out') o.out = value();
    else if (a === '--design') o.design = value();
    else if (a === '--only') {
      o.only = Number(value());
      if (!Number.isInteger(o.only) || o.only < 1) throw new Error('--only takes the number of a block, counting from 1.');
    } else if (a === '--format') {
      const f = value();
      if (f !== 'html' && f !== 'svg' && f !== 'both') throw new Error('--format is html, svg or both.');
      o.format = f;
    } else if (a.startsWith('--')) throw new Error(`There is no option ${a}. Run with --help to see the options.`);
    else if (o.file) throw new Error(`One file at a time: got "${o.file}" and "${a}".`);
    else o.file = a;
  }
  if (o.open && !o.setup) throw new Error('--open goes with --setup: node merlive.mjs --setup --open.');
  return o;
}

/** How a file keeps its Mermaid: fenced in Markdown, as the whole of a .mmd file, or in a string in code. */
const kindOf = (/** @type {string} */ path) => (extname(path) === '.mmd' ? 'mmd' : ['.md', '.mdx', '.markdown'].includes(extname(path)) ? 'md' : 'code');

/** The design to draw with: the file named, the folder's own, or Merlive's. */
function designFor(/** @type {string} */ asked, /** @type {string} */ cwd) {
  const own = join(cwd, 'merlive.design.json');
  const path = asked ? resolve(cwd, asked) : existsSync(own) ? own : '';
  if (!path) return designFrom();
  if (!existsSync(path)) throw new Error(`No design file at ${path}. Leave --design out to draw in Merlive's own look.`);
  let json;
  try {
    json = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    throw new Error(`${path} is not valid JSON: ${/** @type {Error} */ (e).message}`, { cause: e });
  }
  return designFrom(json);
}

/** The project's own files with one of these endings, nearest first, leaving out what was installed or built. */
function filesOf(/** @type {string} */ cwd, /** @type {string[]} */ endings) {
  /** @type {string[]} */
  const found = [];
  let seen = 0;
  const walk = (/** @type {string} */ dir, /** @type {number} */ depth) => {
    /** @type {string[]} */
    const folders = [];
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (seen++ > looks.files) return;
      const path = join(dir, entry.name);
      if (entry.isDirectory() && !looks.skip.has(entry.name) && depth < looks.deep) folders.push(path);
      else if (entry.isFile() && endings.includes(extname(entry.name)) && statSync(path).size <= looks.bytes) found.push(path);
    }
    for (const f of folders) walk(f, depth + 1);
  };
  walk(cwd, 0);
  return found;
}

/** One address read as text, or an error that says what to do. */
async function fetched(/** @type {string} */ url) {
  const tell = (/** @type {string} */ why) => new Error(`Could not read ${url}: ${why}. Save the site's stylesheet to a file and name it with --from, or leave --from out to use this project's own.`);
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(looks.wait), redirect: 'follow' });
  } catch (e) {
    throw tell(/** @type {Error} */ (e).name === 'TimeoutError' ? 'it did not answer in time' : 'it could not be reached from here');
  }
  if (!res.ok) throw tell(`it answered ${res.status}`);
  return { text: (await res.text()).slice(0, looks.bytes), css: /\bcss\b/.test(res.headers.get('content-type') ?? '') };
}

/** The stylesheets of a site by its address, or of a file by its path. */
async function sheetsFrom(/** @type {string} */ from, /** @type {string} */ cwd) {
  if (/^https?:\/\//i.test(from)) {
    const first = await fetched(from);
    if (first.css) return [first.text];
    const { links, inline } = stylesheetsOf(first.text, from);
    // A stylesheet that does not answer is left out; the page's others may still say enough.
    const linked = await Promise.all(links.slice(0, looks.sheets).map((l) => fetched(l).then((r) => r.text, () => '')));
    return [...linked, ...inline];
  }
  const path = resolve(cwd, from);
  if (!existsSync(path)) throw new Error(`No file at ${path}. --from takes a site's address, or the path of a stylesheet or of a folder of them.`);
  if (statSync(path).isDirectory()) return readdirSync(path).filter((f) => extname(f) === '.css').sort().map((f) => readFileSync(join(path, f), 'utf8').slice(0, looks.bytes));
  const text = readFileSync(path, 'utf8');
  return extname(path) === '.css' ? [text] : stylesheetsOf(text, pathToFileURL(path).href).inline;
}

/** Where a project's colours are, found without asking: its own best stylesheet, or the site it names. */
function sourceIn(/** @type {string} */ cwd) {
  const weigh = (/** @type {string} */ path) => {
    const r = readingOf([readFileSync(path, 'utf8')]);
    return (r.light?.bg ? 2 : 0) + (r.light?.text ? 2 : 0) + (r.light?.accent ? 1 : 0) + (r.dark ? 1 : 0);
  };
  // The folder of the stylesheet with the most to say, nearest the project's own folder as filesOf lists them.
  // The whole folder, because a site keeps its colours in one sheet and says what body uses them for in another.
  const best = filesOf(cwd, ['.css']).map((path) => ({ path, weight: weigh(path) })).filter((s) => s.weight > 0).sort((a, b) => b.weight - a.weight)[0];
  if (best) return relative(cwd, dirname(best.path)).split('\\').join('/') || '.';
  try {
    const home = new URL(JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8')).homepage);
    if (/^https?:$/.test(home.protocol) && !looks.notASite.test(home.hostname)) return home.href;
  } catch {
    // No package.json, or no homepage in it that is an address: nothing to go by.
  }
  return '';
}

/** The first flowchart there is to show: in the file named, else anywhere in the project, else Merlive's sample. */
function flowchartFor(/** @type {string} */ file, /** @type {string} */ cwd) {
  const paths = file ? [resolve(cwd, file)] : filesOf(cwd, ['.md', '.mdx', '.mmd', '.astro']);
  for (const path of paths) {
    for (const block of blocksOf(readFileSync(path, 'utf8'), kindOf(path))) {
      const model = parse(block.source);
      if (model.type === 'flowchart' && model.nodes.length) return model;
    }
  }
  return parse(sample);
}

/** Once for a project: read its colours, write its design, and a page to look at. Asks nothing. */
async function setup(/** @type {ReturnType<typeof optionsFrom>} */ o, /** @type {string} */ cwd, /** @type {(line:string)=>void} */ say, /** @type {Io} */ io = {}) {
  const own = join(cwd, 'merlive.design.json');
  let said = { found: /** @type {string[]} */ ([]), changed: /** @type {string[]} */ ([]), made: /** @type {string[]} */ ([]) };
  let wrote = false;
  if (existsSync(own) && !o.force) {
    say('This project already has merlive.design.json, so it was left as it is. Add --force to make it again from the site\'s colours.');
  } else {
    const from = o.from || sourceIn(cwd);
    if (!from) {
      say('Found no stylesheet with colours in this folder, and no site named in package.json, so diagrams are drawn in Merlive\'s own look. To use a site\'s colours, name it: --setup --from https://your.site');
    } else {
      const made = designOf(readingOf(await sheetsFrom(from, cwd)), { name: basename(cwd), from });
      said = made.said;
      say(`read ${from}`);
      for (const [label, lines] of /** @type {[string, string[]][]} */ ([['found', said.found], ['changed', said.changed], ['made by Merlive', said.made]])) for (const line of lines) say(`  ${label}: ${line}`);
      if (made.file.light) {
        writeFileSync(own, `${JSON.stringify(made.file, null, 2)}\n`);
        wrote = true;
        say('wrote merlive.design.json');
      }
    }
  }
  const design = designFor('', cwd);
  const model = flowchartFor(o.file, cwd);
  const outDir = o.out ? resolve(cwd, o.out) : join(cwd, 'diagrams');
  mkdirSync(outDir, { recursive: true });
  const about = { model, lay: layout(model), design, said, sums: readFileSync(join(here, 'design.mjs'), 'utf8'), wrote };
  writeFileSync(join(outDir, 'merlive-setup.html'), setupPage(about));
  say(`wrote ${join(outDir, 'merlive-setup.html')}: a diagram in these colours, and every choice there is, already made`);
  if (o.open) await choosing(about, own, say, io);
  return exits.drawn;
}

/** The browser this machine opens an address in, started and left to itself. */
const browser = (/** @type {string} */ url) => new Promise((done, failed) => {
  const [command, ...args] = process.platform === 'darwin' ? ['open', url] : process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : ['xdg-open', url];
  const child = spawn(command, args, { stdio: 'ignore', detached: true });
  child.once('error', failed);
  child.once('spawn', () => {
    child.unref();
    done(undefined);
  });
});

/** What a page may set, and so all that is taken from what it sends: a name, a face and where the colours were read are not its to say. */
const choosable = /** @type {const} */ (['modes', 'motion', 'depth', 'ground', 'radius', 'output', 'light', 'dark']);

/**
 * The setup page served to this machine alone, for a person to choose on: each choice is checked as a design
 * file is and written as it is made, and the command goes on when they press Done. The address carries a key
 * made for this one run, so nothing else on the machine that does not have the address can write the file.
 * @param {Parameters<typeof setupPage>[0]} about
 * @param {string} own the project's design file
 * @param {(line:string)=>void} say
 * @param {Io} io
 */
async function choosing(about, own, say, io) {
  const key = randomBytes(16).toString('hex');
  const kept = () => (existsSync(own) ? JSON.parse(readFileSync(own, 'utf8')) : {});
  const before = { ...about.design, ...kept() };
  /** @type {(why:string)=>void} */
  let finish = () => {};
  const ended = new Promise((done) => (finish = done));
  const server = createServer((req, res) => {
    const answer = (/** @type {number} */ status, /** @type {string} */ type, /** @type {string} */ body) => res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store' }).end(body);
    const json = (/** @type {number} */ status, /** @type {object} */ body) => answer(status, 'application/json', JSON.stringify(body));
    if (req.method === 'GET' && req.url === `/${key}/`) return answer(200, 'text/html; charset=utf-8', setupPage({ ...about, design: designFrom(kept()), live: { save: 'save', done: 'done' } }));
    if (req.method !== 'POST' || (req.url !== `/${key}/save` && req.url !== `/${key}/done`)) return answer(404, 'text/plain', 'Nothing here.');
    let body = '', tooMuch = false;
    // More than a design file holds is answered and then read past, not kept.
    req.on('data', (chunk) => {
      if (tooMuch) return;
      body += chunk;
      if (body.length <= looks.said) return;
      [tooMuch, body] = [true, ''];
      json(400, { error: 'That is more than a design file holds.' });
    });
    req.on('end', () => {
      if (tooMuch) return;
      if (req.url === `/${key}/done`) return json(200, { ok: true }), finish('done');
      try {
        const sent = JSON.parse(body), file = kept();
        if (typeof sent !== 'object' || sent === null) throw new Error('A design file holds one JSON object.');
        // The page sends every colour it shows, those Merlive made from the site's among them. What it sends as
        // it was given is not a choice: the file keeps saying only what was read or chosen.
        const given = /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (designFrom(file)));
        for (const k of choosable) if (sent[k] !== undefined && JSON.stringify(sent[k]) !== JSON.stringify(given[k])) file[k] = sent[k];
        // Read as any design file is: what is not a colour, a number or one of the words it may be is refused.
        designFrom(file);
        writeFileSync(own, `${JSON.stringify(file, null, 2)}\n`);
        json(200, { ok: true });
      } catch (e) {
        json(400, { error: /** @type {Error} */ (e).message });
      }
    });
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', () => done(undefined)));
  const url = `http://127.0.0.1:${/** @type {import('node:net').AddressInfo} */ (server.address()).port}/${key}/`;
  const timer = setTimeout(() => finish('late'), io.patience ?? looks.choosing);
  try {
    await (io.open ?? browser)(url);
    say(`opened ${url} in the browser: the choices are there, and Done ends this`);
  } catch {
    say(`No browser could be opened from here. Open ${url} yourself, on this machine, to choose; Done ends this.`);
  }
  const why = await ended;
  clearTimeout(timer);
  server.close();
  server.closeAllConnections();

  const after = { ...about.design, ...kept() };
  const words = (/** @type {string} */ k) => (k === 'output' ? ['format', 'steps', 'legend', 'source'].filter((f) => before.output[f] !== after.output[f]).map((f) => `${f === 'format' ? 'output' : f} ${after.output[f]}`).join(', ') : k === 'light' || k === 'dark' ? `${k} colours` : `${k} ${after[k]}`);
  const changed = choosable.filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k])).map(words);
  say(`${why === 'late' ? 'Nobody pressed Done in time, so the page is closed. ' : ''}chosen on the page: ${changed.length ? changed.join(', ') : "nothing changed, so setup's own choices stand"}`);
  // A colour changed there may break a colour rule: said here, so it can be put right before a diagram is refused for it.
  const design = designFrom(kept());
  for (const c of colourChecks(design, [...new Set([...Object.keys(design.light.kinds)])])) for (const line of c.broken) say(`  ${c.id} ${c.id === 'D1' ? 'Words and lines can be read against what is behind them' : 'Kinds of box can be told apart'}: ${line}`);
}

/**
 * @typedef {{cwd?:string,say?:(line:string)=>void,open?:(url:string)=>Promise<unknown>,patience?:number}} Io
 *   open: what opens an address in a browser, when it is not this machine's own; patience: ms the page of choices is waited on
 * @param {string[]} argv
 * @param {Io} [io]
 * @returns {Promise<number>} how it ended: one of `exits`
 */
export async function run(argv, io = {}) {
  const cwd = io.cwd ?? process.cwd();
  const say = io.say ?? ((line) => console.log(line));
  let o, design;
  try {
    o = optionsFrom(argv);
    if (o.help) return say(help), exits.drawn;
    if (o.file && !existsSync(resolve(cwd, o.file))) throw new Error(`No file at ${resolve(cwd, o.file)}.`);
    if (o.setup) return await setup(o, cwd, say, io);
    if (!o.file) throw new Error('Which file? node merlive.mjs <file>. Run with --help to see the options.');
    design = designFor(o.design, cwd);
  } catch (e) {
    return say(/** @type {Error} */ (e).message), exits.missing;
  }

  const file = resolve(cwd, o.file);
  const stem = basename(file, extname(file));
  const outDir = o.out ? resolve(cwd, o.out) : join(dirname(file), 'diagrams');
  const asked = o.format || design.output.format;
  const formats = /** @type {('html'|'svg')[]} */ (asked === 'both' ? ['html', 'svg'] : [asked]);
  const blocks = blocksOf(readFileSync(file, 'utf8'), kindOf(file));
  let drawn = 0, broke = 0;

  blocks.forEach((block, i) => {
    const number = i + 1;
    if (o.only && o.only !== number) return;
    const d = draw(block.source, design, { title: block.title, untitled: stem, version });
    if (d.left) return say(`left as Mermaid: block ${number} (line ${block.line})${d.after}`);
    for (const w of d.notes) say(`  note, block ${number}: ${w}`);

    if (!d.pass) {
      broke++;
      const broken = d.checks.filter((c) => !c.ok);
      say(`${o.force && !o.check ? 'drawn anyway' : 'not drawn'}: block ${number} (line ${block.line}) breaks ${broken.length} of its rules`);
      for (const c of broken) say(`  ${c.id} ${c.rule}: ${c.detail}`);
      if (!o.force || o.check) return;
    }
    for (const format of formats) {
      const name = `${stem}-${number}.${format}`;
      if (o.check) {
        say(`would draw ${name} (${d.facts})`);
        continue;
      }
      mkdirSync(outDir, { recursive: true });
      writeFileSync(join(outDir, name), format === 'svg' ? d.picture() : d.page());
      say(`drew ${join(outDir, name)} (${d.facts})`);
    }
    drawn++;
  });

  if (broke && !o.force) return exits.brokeARule;
  if (!drawn) return say(`Nothing to draw: ${o.file} has no Mermaid diagram of a kind Merlive draws${o.only ? ` at block ${o.only}` : ''}.`), exits.nothingToDraw;
  return exits.drawn;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = await run(process.argv.slice(2));
