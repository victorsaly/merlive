#!/usr/bin/env node
// Why: Merlive's own site (merlive.victorsaly.com) should say only what the repository says, so it is made from
// the repository and from nothing else: the docs that are already written, the corpus and both drawings of every
// sample in it, and the skill's own scripts, which the Try it page runs in the reader's browser. Nothing is
// installed to build it and nothing is fetched. A development script: the skill does not need it.
//
//   node scripts/website.mjs           writes site/dist
//   node scripts/website.mjs --serve   writes it, then serves it on this machine to look at

import { createServer } from 'node:http';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, posix, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { coverage, things } from './coverage.mjs';
import { pngSizeOf, sizeOf } from './compare.mjs';
import { blocksOf, parse } from '../skills/merlive/scripts/parse.mjs';
import { layout } from '../skills/merlive/scripts/layout.mjs';
import { designFrom, designWith } from '../skills/merlive/scripts/design.mjs';
import { score } from '../skills/merlive/scripts/score.mjs';
import { page, picture } from '../skills/merlive/scripts/render.mjs';
import { layoutSequence, scoreSequence } from '../skills/merlive/scripts/sequence.mjs';
import { sequencePage, sequencePicture } from '../skills/merlive/scripts/sequence-render.mjs';
import { help, version } from '../skills/merlive/scripts/merlive.mjs';
import { drawer } from '../site/assets/draw.mjs';
import { sites } from '../site/assets/sites.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// What the site is held to, named once.
export const web = {
  origin: 'https://merlive.victorsaly.com',
  repo: 'https://github.com/victorsaly/merlive',
  install: 'npx skills add victorsaly/merlive -g',
  // The release of Mermaid the Try it page draws the other side with: one exact release, so two readers see the
  // same drawing, and the newest there was when this was written, so Mermaid is shown at its best.
  mermaid: '12.4.0',
  // What Try it may ask another site for: Mermaid's own script and its parts, and nothing else. A block of
  // Mermaid can name a picture anywhere (`A@{ img: "https://…" }`), and Mermaid fetches it before it makes its
  // drawing safe; this stops the request itself, so "sent nowhere" stays true of whatever is pasted or shared.
  // Scripts and styles written in a page are let through, because the live page Merlive writes is one file
  // with its own inside it, and it is shown here as it is.
  asks: "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://cdn.jsdelivr.net; worker-src 'self' blob:; frame-src 'self' about:; media-src 'none'; object-src 'none'",
  port: 4173, // where --serve listens: not a port a project's own site is likely to be on
  described: 200, // the most characters a page says of itself to a search engine, which shows about this many
  found: 30, // results the library's search lists: a screenful, and a hint to add a word past it
};

/**
 * The kinds of diagram Merlive draws, in the order they are shown: its list in corpus/index.json, what it is
 * called, how it is declared, and the section of reference.md that says what is read of it. A new kind is a
 * line here, and the tests fail until it has one.
 * @type {{list:string,title:string,one:string,declared:string,section:string,how:string}[]}
 */
export const kinds = [
  { list: 'flowchart', title: 'Flowcharts', one: 'a flowchart', declared: 'flowchart TD', section: 'The Mermaid that is read', how: 'Boxes and links, placed by the eight placement rules: the main path in one straight line, every box one size, lines that turn at right angles and go round boxes.' },
  { list: 'state', title: 'State diagrams', one: 'a state diagram', declared: 'stateDiagram-v2', section: 'A state diagram', how: 'Read into the same boxes and links as a flowchart, so it is placed by the same rules and steps through the same way.' },
  ...things.map(([list, title, how]) => ({ list, title, how: how.replace(/\n/g, ' '), ...{
    class: { one: 'a class diagram', declared: 'classDiagram', section: 'A class diagram' },
    er: { one: 'an entity diagram', declared: 'erDiagram', section: 'An entity diagram' },
    requirement: { one: 'a requirement diagram', declared: 'requirementDiagram', section: 'A requirement diagram' },
    c4: { one: 'a C4 diagram', declared: 'C4Context', section: 'A C4 diagram' },
    architecture: { one: 'an architecture diagram', declared: 'architecture-beta', section: 'An architecture diagram' },
    block: { one: 'a block diagram', declared: 'block-beta', section: 'A block diagram' },
    mindmap: { one: 'a mindmap', declared: 'mindmap', section: 'A mindmap' },
    kanban: { one: 'a kanban board', declared: 'kanban', section: 'A kanban board' },
    timeline: { one: 'a timeline', declared: 'timeline', section: 'A timeline' },
    packet: { one: 'a packet', declared: 'packet-beta', section: 'A packet' },
  }[list] })),
  { list: 'sequence', title: 'Sequence diagrams', one: 'a sequence diagram', declared: 'sequenceDiagram', section: 'A sequence diagram', how: 'Not boxes and links, so it has seven rules of its own: participants in one row an even step apart, one message to a row, and every word clear of every lifeline. Mermaid draws a sequence well, and writes a message that passes a lifeline across it; that, a frame’s name clear of the lines, your site’s colours and a page that goes through the messages one at a time are what Merlive adds.' },
];

/** The docs, in the order they are read: each group, and its pages by address and name. */
const docs = /** @type {[string, [string, string][]][]} */ ([
  ['Start', [['docs', 'Get started'], ['docs/why', 'Why not a theme'], ['docs/kinds', 'What it draws']]],
  ['Diagrams', kinds.map((k) => /** @type {[string, string]} */ ([`docs/${k.list}`, k.title]))],
  ['In your Mermaid', [['docs/lines', 'Notes, steps and the main path']]],
  ['Design', [['docs/design', 'Your own colours']]],
  ['Rules', [['docs/rules', 'The placement rules'], ['docs/sequence-rules', 'A sequence diagram’s rules']]],
  ['Reference', [['docs/command', 'The command'], ['docs/agent', 'What your agent is told'], ['docs/reference', 'The whole reference'], ['docs/coverage', 'Coverage, feature by feature'], ['docs/changelog', 'What changed'], ['docs/roadmap', 'Where it is going']]],
]);

/** A file of the repository, and the page of the site that is written from it: a link to one becomes a link to the other. */
const written = /** @type {Record<string, string>} */ ({
  'site/pages/start.md': 'docs',
  'site/pages/why.md': 'docs/why',
  'site/pages/lines.md': 'docs/lines',
  'site/pages/design.md': 'docs/design',
  'site/pages/command.md': 'docs/command',
  'site/pages/agent.md': 'docs/agent',
  'docs/PLACEMENT.md': 'docs/rules',
  'docs/SEQUENCE.md': 'docs/sequence-rules',
  'docs/COVERAGE.md': 'docs/coverage',
  'docs/ROADMAP.md': 'docs/roadmap',
  'CHANGELOG.md': 'docs/changelog',
  'skills/merlive/reference.md': 'docs/reference',
  'skills/merlive/SKILL.md': 'docs/agent',
  'corpus/compare.html': 'library',
  'README.md': '',
});

const words = { drawn: 'Drawn', less: 'Drawn, less something', partly: 'Partly read', refused: 'Refused', left: 'Left as Mermaid' };
const esc = (/** @type {unknown} */ s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nameOf = (/** @type {string} */ file) => basename(file, '.mmd');
const listOf = (/** @type {string} */ file) => file.split('/')[0];
const plural = (/** @type {number} */ n, /** @type {string} */ one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A heading's words as the end of an address: "P1. The main path" is p1-the-main-path. */
export const slugOf = (/** @type {string} */ text) => text.toLowerCase().replace(/[`*]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

/**
 * Markdown to HTML: the part of Markdown this repository's own pages are written in, and no more. Everything a
 * page says is made safe, so a `<br/>` written in a table is shown as written and never read as a tag.
 * @param {string} text
 * @param {{link?:(href:string)=>string, picture?:(source:string)=>string, used?:Set<string>}} [with_]
 *   link: where a link goes on the site; picture: what a Mermaid block becomes; used: ids already taken on the page
 * @returns {{html:string, headings:{level:number,id:string,text:string}[]}}
 */
export function markdown(text, with_ = {}) {
  const link = with_.link ?? ((href) => href);
  const used = with_.used ?? new Set();
  /** @type {{level:number,id:string,text:string}[]} */
  const headings = [];

  const inline = (/** @type {string} */ raw) => {
    /** @type {string[]} */
    const kept = [];
    const keep = (/** @type {string} */ html) => `\u0000${kept.push(html) - 1}\u0000`;
    // Code first, so nothing inside it is taken for a star or a link.
    let s = raw.replace(/(`+)([^]+?)\1(?!`)/g, (_, _ticks, code) => keep(`<code>${esc(code.trim())}</code>`));
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, said, href) => `<a href="${esc(link(href.replace(/&amp;/g, '&')))}">${said}</a>`);
    s = s.replace(/\*\*([^]+?)\*\*/g, '<strong>$1</strong>').replace(/(?<![\w*])\*(?!\s)([^*]+?)(?<!\s)\*(?![\w*])/g, '<em>$1</em>');
    return s.replace(/\u0000(\d+)\u0000/g, (_, n) => kept[Number(n)]);
  };

  // What begins a block, so a paragraph knows where it ends.
  const fenceAt = (/** @type {string} */ l) => /^\s*(`{3,}|~{3,})\s*([\w-]*)\s*$/.exec(l);
  const headingAt = (/** @type {string} */ l) => /^(#{1,6})\s+(.*?)\s*$/.exec(l);
  const itemAt = (/** @type {string} */ l) => /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(l);
  const ruleAt = (/** @type {string} */ l) => /^\s*(-{3,}|\*{3,})\s*$/.test(l);
  const tableAt = (/** @type {string[]} */ ls, /** @type {number} */ i) => ls[i].trim().startsWith('|') && /^\s*\|?\s*:?-{3,}/.test(ls[i + 1] ?? '');
  const cellsOf = (/** @type {string} */ row) => row.trim().replace(/^\|/, '').replace(/(?<!\\)\|\s*$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

  /** @returns {string} */
  const blocks = (/** @type {string[]} */ lines) => {
    /** @type {string[]} */
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        i++;
        continue;
      }
      const fence = fenceAt(line);
      if (fence) {
        const body = [];
        for (i++; i < lines.length && !lines[i].trim().startsWith(fence[1]); i++) body.push(lines[i]);
        i++;
        const source = body.join('\n');
        out.push(fence[2] === 'mermaid' && with_.picture ? with_.picture(source) : `<pre><code>${esc(source)}</code></pre>`);
        continue;
      }
      const heading = headingAt(line);
      if (heading) {
        const level = heading[1].length, said = heading[2];
        let id = slugOf(said);
        for (let n = 2; used.has(id); n++) id = `${slugOf(said)}-${n}`;
        used.add(id);
        headings.push({ level, id, text: said.replace(/[`*]/g, '') });
        // A heading below the page's own is its own link, so a reader can pass on the place they are at.
        out.push(level === 1 ? `<h1 id="${id}">${inline(said)}</h1>` : `<h${level} id="${id}"><a href="#${id}">${inline(said)}</a></h${level}>`);
        i++;
        continue;
      }
      if (ruleAt(line)) {
        out.push('<hr>');
        i++;
        continue;
      }
      if (tableAt(lines, i)) {
        const head = cellsOf(line);
        const rows = [];
        for (i += 2; i < lines.length && lines[i].trim().startsWith('|'); i++) rows.push(cellsOf(lines[i]));
        out.push(`<div class="scroll"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
        continue;
      }
      if (/^\s*>/.test(line)) {
        const quoted = [];
        for (; i < lines.length && /^\s*>/.test(lines[i]); i++) quoted.push(lines[i].replace(/^\s*>\s?/, ''));
        out.push(`<blockquote>${blocks(quoted)}</blockquote>`);
        continue;
      }
      const first = itemAt(line);
      if (first) {
        const indent = first[1].length, ordered = /\d/.test(first[2]);
        /** @type {{lines:string[],loose:boolean}[]} */
        const items = [];
        while (i < lines.length) {
          const at = itemAt(lines[i]);
          if (!at || at[1].length !== indent) break;
          const item = { lines: [at[3]], loose: false };
          const inset = indent + at[2].length + 1;
          for (i++; i < lines.length; i++) {
            const l = lines[i];
            if (!l.trim()) {
              // A blank line stays in the item only when what follows it is still written under the item.
              const next = lines.slice(i + 1).find((x) => x.trim());
              if (next === undefined || next.search(/\S/) <= indent) break;
              item.loose = true;
              item.lines.push('');
              continue;
            }
            const sibling = itemAt(l);
            if (l.search(/\S/) <= indent && (sibling || !lines[i - 1].trim())) break;
            item.lines.push(l.slice(Math.min(l.search(/\S/), inset)));
          }
          items.push(item);
          while (i < lines.length && !lines[i].trim()) i++;
        }
        // An item written in one go is its words, not a paragraph of them.
        const said = (/** @type {{lines:string[],loose:boolean}} */ item) => (item.loose ? blocks(item.lines) : blocks(item.lines).replace(/^<p>([^]*?)<\/p>/, '$1'));
        out.push(`<${ordered ? 'ol' : 'ul'}>${items.map((item) => `<li>${said(item)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
        continue;
      }
      const para = [];
      for (; i < lines.length && lines[i].trim() && !fenceAt(lines[i]) && !headingAt(lines[i]) && !itemAt(lines[i]) && !ruleAt(lines[i]) && !/^\s*>/.test(lines[i]) && !(lines[i].trim().startsWith('|') && tableAt(lines, i)); i++) para.push(lines[i].trim());
      out.push(`<p>${inline(para.join(' '))}</p>`);
    }
    return out.join('\n');
  };

  return { html: blocks(text.replace(/\r\n/g, '\n').split('\n')), headings };
}

/** A page written for the site: what it says of itself between the `---` at its top, and the rest. */
export function fronted(/** @type {string} */ text) {
  const [, front = '', body = text] = /^---\n([^]*?)\n---\n([^]*)$/.exec(text) ?? [];
  const field = (/** @type {string} */ key) => new RegExp(`^${key}: (.*)$`, 'm').exec(front)?.[1].trim() ?? '';
  return { title: field('title'), description: field('description'), body };
}

/** The part of a Markdown file under one of its headings, up to the next heading as high. */
export function sectionOf(/** @type {string} */ text, /** @type {string} */ heading) {
  const lines = text.split('\n'), from = lines.findIndex((l) => l.trim() === heading);
  if (from < 0) throw new Error(`No heading "${heading}" to take a section from. It was renamed or removed: name the heading there is now in scripts/website.mjs or in the page that asks for it.`);
  const level = /^#+/.exec(heading)?.[0].length ?? 1;
  const to = lines.findIndex((l, i) => i > from && new RegExp(`^#{1,${level}}\\s`).test(l));
  return lines.slice(from + 1, to < 0 ? undefined : to).join('\n').trim();
}

/**
 * Where a link written in one of the repository's files goes on the site: to the page written from the file it
 * names, to a sample's place in the library, or, for anything the site does not carry, to the file on GitHub.
 * @param {string} file the file the link is written in, from the repository's own folder
 * @param {Map<string,string>} samples every sample's name and the list it is in
 */
export function linkFrom(file, samples) {
  return (/** @type {string} */ href) => {
    if (/^(#|\/|mailto:)/.test(href)) return href;
    const own = `${web.repo}/blob/main/`;
    if (/^[a-z]+:/i.test(href) && !href.startsWith(own)) return href;
    const [to, hash = ''] = (href.startsWith(own) ? href.slice(own.length) : posix.join(dirname(file), href)).split('#');
    const path = posix.normalize(to).replace(/\/$/, ''), mark = hash ? `#${hash}` : '';
    if (path in written) return `/${written[path]}${mark}`;
    const sample = /^corpus\/(?:drawn\/([\w-]+)\.svg|[\w-]+\/([\w-]+)\.mmd)$/.exec(path);
    const name = sample?.[1] ?? sample?.[2] ?? '';
    if (samples.has(name)) return `/library/${samples.get(name)}#${name}`;
    return `${own}${path}${mark}`;
  };
}

const mark = (/** @type {number} */ size) => `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="0" width="14" height="7" class="box"/><rect x="11" y="7" width="2" height="10" class="box"/><rect x="5" y="17" width="14" height="7" class="box"/><circle cx="12" cy="12" r="3.5" class="dot"/></svg>`;
const wordmark = '<span class="wordmark">Mer<span class="live">live</span></span>';
const installLine = `<div class="install" data-install role="group" aria-label="Install Merlive"><span class="gutter" aria-hidden="true"><span class="plus">+</span><svg class="tick" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg></span><code class="cmd">${esc(web.install)}</code><button type="button" class="copy" data-command="${esc(web.install)}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="1"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg><span class="word">Copy</span></button><span class="status visually-hidden" aria-live="polite"></span></div>`;

/**
 * One page of the site, whole: the frame every page shares round what this one says.
 * @param {{path:string,title:string,description:string,body:string,at?:string,scripts?:string[],index?:boolean,asks?:string}} p
 *   path: its address, without the first slash; at: which of the three places it is in; scripts: what it runs;
 *   asks: what the page may ask other sites for, as a Content-Security-Policy, when it must be held to one
 */
export function shell({ path, title, description, body, at = '', scripts = [], index = true, asks = '' }) {
  const address = `${web.origin}/${path}`.replace(/\/$/, '') || web.origin;
  const place = (/** @type {string} */ to, /** @type {string} */ said) => `<li><a href="/${to}"${at === to ? ' aria-current="true"' : ''}>${said}</a></li>`;
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${asks ? `<meta http-equiv="Content-Security-Policy" content="${esc(asks)}">\n` : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(address)}">
${index ? '' : '<meta name="robots" content="noindex">\n'}<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(address)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Merlive">
<meta property="og:locale" content="en_GB">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#1c1c1c" media="(prefers-color-scheme: dark)">
<link rel="stylesheet" href="/assets/site.css">
${['copy', 'compare', ...scripts].map((s) => `<script type="module" src="/assets/${s}.mjs"></script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="bar"><div class="wrap bar-row">
<a class="brand" href="/" aria-label="Merlive, home">${mark(22)}${wordmark}</a>
<nav aria-label="Merlive"><ul class="places">${place('try', 'Try it')}${place('library', 'Library')}${place('docs', 'Docs')}<li><a href="${web.repo}">Source</a></li></ul></nav>
</div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap foot-row">
<p><b>Merlive ${esc(version)}.</b> A skill for any coding agent, by <a href="https://victorsaly.com" rel="me">Victor Saly</a>. MIT licence. Not affiliated with Mermaid.</p>
<ul class="family" aria-label="Elsewhere"><li><a href="https://skills.victorsaly.com">All of Victor’s skills</a></li><li><a href="https://blog.victorsaly.com" rel="me">Writing on the blog</a></li><li><a href="${web.repo}">GitHub</a></li></ul>
</div></footer>
</body>
</html>
`;
}

/** A docs page: the list of every page down one side, with this one marked, and the page beside it. */
function docsPage(/** @type {{path:string,title:string,description:string,html:string,from:string}} */ p) {
  const flat = docs.flatMap(([, pages]) => pages), here = flat.findIndex(([to]) => to === p.path);
  const list = docs.map(([group, pages]) => `<h2>${group}</h2><ul>${pages.map(([to, said]) => `<li><a href="/${to}"${to === p.path ? ' aria-current="page"' : ''}>${esc(said)}</a></li>`).join('')}</ul>`).join('');
  const step = (/** @type {number} */ by, /** @type {string} */ said) => (flat[here + by] ? `<a href="/${flat[here + by][0]}">${said}${esc(flat[here + by][1])}</a>` : '<span></span>');
  const source = p.from ? `<p class="edit">Written from <a href="${web.repo}/blob/main/${p.from}"><code>${esc(p.from)}</code></a> in the repository, so the two cannot disagree.</p>` : '';
  // On a phone the list folds away above the page. It is written open, so it is there with no script at all,
  // and it opens again when the page is made wide: there its summary is not shown, so nothing else could open it.
  const body = `<div class="wrap docs">
<aside class="side"><details open><summary>Docs: every page</summary><nav aria-label="The docs">${list}</nav></details></aside>
<script>{ const narrow = matchMedia('(max-width: 860px)'), fold = () => (document.querySelector('.side details').open = !narrow.matches); narrow.addEventListener('change', fold); fold(); }</script>
<article class="prose">
${p.html}
${source}
<p class="next">${step(-1, 'Before: ')}${step(1, 'Next: ')}</p>
</article>
</div>`;
  return shell({ path: p.path, title: `${p.title} · Merlive docs`, description: p.description, body, at: 'docs' });
}

/**
 * The whole site, as what is to be written: every page and file as text, and every file to carry over as it is.
 * Pure but for reading the repository: nothing is written here.
 * @param {string} [from] the repository's own folder
 * @returns {{files:Record<string,string>, copies:[string,string][], rows:ReturnType<typeof coverage>['rows']}}
 */
export function built(from = root) {
  const read = (/** @type {string} */ path) => readFileSync(join(from, path), 'utf8');
  const { rows, pictures } = coverage(join(from, 'corpus'));
  /** @type {{by:string,samples:Record<string,{ok:true,width:number,height:number}|{ok:false,error:string}>}} */
  const mermaid = JSON.parse(read('corpus/mermaid/index.json'));
  const samples = new Map(rows.map((r) => [nameOf(r.sample.file), listOf(r.sample.file)]));
  const design = designFrom(JSON.parse(read('site/merlive.design.json')));
  const draw = drawer({ parse, layout, designWith, score, page, picture, layoutSequence, scoreSequence, sequencePage, sequencePicture });

  /** @type {Record<string,string>} */
  const files = {};
  /** @type {[string,string][]} */
  const copies = [];
  const tally = (/** @type {typeof rows} */ of, /** @type {string} */ r) => of.filter((x) => x.result === r).length;
  const inList = (/** @type {string} */ list) => rows.filter((r) => listOf(r.sample.file) === list);
  const short = (/** @type {typeof rows} */ of) => [[tally(of, 'drawn'), 'drawn as written'], [tally(of, 'less'), 'drawn less something'], [tally(of, 'partly'), 'partly read'], [tally(of, 'refused'), 'refused'], [tally(of, 'left'), 'left as Mermaid']].filter(([n]) => n).map(([n, said]) => `${n} ${said}`).join(', ');
  const img = (/** @type {string} */ src, /** @type {{width:number,height:number}} */ size, /** @type {string} */ alt, eager = false) => `<img${eager ? '' : ' loading="lazy"'} src="${esc(src)}" width="${size.width}" height="${size.height}" style="--w:${size.width}" alt="${esc(alt)}">`;

  /** The two drawings of one sample, side by side: Mermaid's own, and Merlive's. */
  const pairOf = (/** @type {typeof rows[number]} */ r, eager = false) => {
    const { file, covers } = r.sample, name = nameOf(file), m = mermaid.samples[file];
    const theirs = !m ? '<p class="none">Mermaid’s drawing of this one is not kept yet.</p>'
      : m.ok ? `<div class="pane theirs">${img(`/library/mermaid/${name}.png`, m, `${covers}, as Mermaid draws it`, eager)}</div>`
        : `<p class="none">Mermaid could not draw this: ${esc(m.error)}</p>`;
    const mine = pictures[`corpus/drawn/${name}.svg`], size = mine ? sizeOf(mine) : null;
    const ours = mine && size ? `<div class="pane">${img(`/library/merlive/${name}.svg`, size, `${covers}, as Merlive draws it`, eager)}</div>`
      : `<p class="none">${r.result === 'left' ? 'Left as Mermaid' : 'Not drawn'}: ${esc(r.why.join('; ') || words[r.result].toLowerCase())}.</p>`;
    return `<div class="pair"><figure><figcaption>Mermaid</figcaption>${theirs}</figure><figure class="ours"><figcaption>Merlive</figcaption>${ours}</figure></div>`;
  };
  /** One sample as the library shows it: what it covers, how it came out, both drawings, and its Mermaid. */
  const card = (/** @type {typeof rows[number]} */ r) => {
    const { file, covers } = r.sample, name = nameOf(file);
    const missing = r.why.length && r.result !== 'left' ? ` <span>${esc(r.why.join('; '))}</span>` : '';
    return `<article class="card" id="${name}" data-result="${r.result}">
<h3><a href="#${name}">${esc(covers)}</a></h3>
<p class="result"><b>${words[r.result]}</b>${missing}</p>
${pairOf(r)}
<div class="foot-line"><details><summary>The Mermaid</summary><pre><code>${esc(read(`corpus/${file}`))}</code></pre></details><a href="/try#sample=${file.replace(/\.mmd$/, '')}">Draw it yourself</a></div>
</article>`;
  };

  // Every sample's two drawings and its source go with the site, at an address made from its name.
  for (const r of rows) {
    const name = nameOf(r.sample.file);
    if (mermaid.samples[r.sample.file]?.ok) copies.push([`corpus/mermaid/${name}.png`, `library/mermaid/${name}.png`]);
    if (pictures[`corpus/drawn/${name}.svg`]) files[`library/merlive/${name}.svg`] = pictures[`corpus/drawn/${name}.svg`];
    files[`library/source/${r.sample.file}`] = read(`corpus/${r.sample.file}`);
  }

  // The example the README opens on, drawn here in the site's own colours: a still picture, and the live page.
  const example = blocksOf(read('examples/order-approval.md'))[0];
  const drawnExample = draw(example.source, design, { title: example.title, version });
  files['library/source/example/order-approval.mmd'] = example.source;
  files['example/order-approval.svg'] = drawnExample.picture();
  files['example/order-approval.html'] = drawnExample.page();
  copies.push(['examples/diagrams/order-approval-1.mermaid.png', 'example/order-approval.mermaid.png']);
  const theirSize = pngSizeOf(readFileSync(join(from, 'examples/diagrams/order-approval-1.mermaid.png'))) ?? { width: 415, height: 921 };
  const ourSize = sizeOf(files['example/order-approval.svg']) ?? { width: 376, height: 764 };
  const examplePair = `<div class="pair" data-first="drag"><figure><figcaption>Mermaid <span>as it comes</span></figcaption><div class="pane theirs">${img('/example/order-approval.mermaid.png', theirSize, 'A purchase order approval flow as Mermaid draws it: diamonds twice the size of the boxes, a main path that wanders from side to side, and a line from Revise order that climbs the whole height of the diagram', true)}</div></figure><figure class="ours"><figcaption>Merlive <span>in this site’s colours, which it read itself</span></figcaption><div class="pane">${img('/example/order-approval.svg', ourSize, 'The same flow drawn by Merlive: the main path in one straight line, boxes of one size, and the way back to Revise order going round to one side', true)}</div></figure></div>`;

  // A page written for the site may ask for more than Markdown has, each on a line of its own:
  //   ::from <file> [## heading]   that file, or the part of it under that heading, so it is written once
  //   ::pair <sample>              both drawings of a sample of the corpus
  //   ::example                    the example pair      ::install   the install line      ::help   the command's own help
  // A Mermaid block in it is drawn by Merlive, in the site's colours, as a picture and as a live page.
  const pageFrom = (/** @type {string} */ file, /** @type {string} */ path) => {
    const { title, description, body } = fronted(read(file));
    const used = new Set(), slug = path.replace(/\//g, '-');
    let drawn = 0;
    const pictured = (/** @type {string} */ source) => {
      const d = draw(source, design, { version });
      if (d.left || !d.pass) throw new Error(`${file} has a Mermaid block that ${d.left ? `is left as Mermaid (${d.left})` : `breaks a rule (${d.checks.filter((c) => !c.ok).map((c) => `${c.id}: ${c.detail}`).join('; ')})`}. A page of the site shows only what Merlive draws: change the block.`);
      const at = `drawn/${slug}-${++drawn}`;
      files[`${at}.svg`] = d.picture();
      files[`${at}.html`] = d.page();
      const size = sizeOf(files[`${at}.svg`]) ?? { width: 400, height: 300 };
      return `<figure class="drawn"><div class="pane">${img(`/${at}.svg`, size, 'The Mermaid above, as Merlive draws it')}</div><figcaption>Drawn by Merlive from the block above, in this site’s colours. <a href="/${at}">Open it as the live page</a>.</figcaption></figure>`;
    };
    const part = (/** @type {string} */ text, /** @type {string} */ of) => markdown(text, { link: linkFrom(of, samples), used, picture: pictured }).html;
    /** @type {string[]} */
    const html = [];
    let run = [];
    const flush = () => {
      if (run.length) html.push(part(run.join('\n'), file));
      run = [];
    };
    let fenced = false;
    for (const line of body.split('\n')) {
      if (/^\s*(`{3,}|~{3,})/.test(line)) fenced = !fenced;
      const asked = fenced ? null : /^::(\w+)\s*(.*)$/.exec(line);
      if (!asked) {
        run.push(line);
        continue;
      }
      flush();
      const [, what, rest] = asked;
      if (what === 'from') {
        const [, of, heading = ''] = /^(\S+)\s*(#.*)?$/.exec(rest) ?? [];
        // A whole file comes without what it says of itself at its top, and without its own first heading.
        html.push(part(heading ? sectionOf(read(of), heading.trim()) : fronted(read(of)).body.replace(/^\s*# .*\n/, ''), of));
      } else if (what === 'pair') {
        const row = rows.find((r) => nameOf(r.sample.file) === rest.trim());
        if (!row) throw new Error(`${file} asks for both drawings of "${rest.trim()}", and the corpus has no sample of that name. Name one of corpus/index.json's.`);
        html.push(`${pairOf(row)}<p class="edit"><a href="/library/${listOf(row.sample.file)}#${nameOf(row.sample.file)}">${esc(row.sample.covers)}</a>, from the library.</p>`);
      } else if (what === 'example') html.push(examplePair);
      else if (what === 'install') html.push(installLine);
      else if (what === 'help') html.push(`<pre><code>${esc(help)}</code></pre>`);
      else throw new Error(`${file} asks for "::${what}", which the site does not have. It has ::from, ::pair, ::example, ::install and ::help.`);
    }
    flush();
    return { path, title, description, html: html.join('\n'), from: file };
  };

  /** A page that is one of the repository's own files, shown whole. */
  const pageOf = (/** @type {string} */ file, /** @type {string} */ path, /** @type {string} */ title, /** @type {string} */ description) =>
    ({ path, title, description, html: markdown(fronted(read(file)).body, { link: linkFrom(file, samples) }).html, from: file });

  const reference = read('skills/merlive/reference.md');
  // The sample a kind is shown by. For most it is the one in the list of every kind; a sequence diagram is shown
  // by a fuller one, since four messages between three participants give no line a lifeline to pass.
  const shown = /** @type {Record<string,string>} */ ({ sequence: 'sequence/seq-whole.mmd' });
  const whole = (/** @type {string} */ list) => rows.find((r) => r.sample.file === (shown[list] ?? `kinds/${list}.mmd`));
  const tryAt = (/** @type {string} */ list) => whole(list)?.sample.file.replace(/\.mmd$/, '') ?? 'example/order-approval';
  /** A kind of diagram: what is read of it, from the reference, and every feature of it with how it came out. */
  const kindPage = (/** @type {typeof kinds[number]} */ k) => {
    const of = inList(k.list), top = whole(k.list);
    const table = `<div class="scroll"><table><thead><tr><th>Feature</th><th>Result</th><th>What is missing</th></tr></thead><tbody>${of.map((r) => `<tr><td><a href="/library/${k.list}#${nameOf(r.sample.file)}">${esc(r.sample.covers)}</a></td><td>${words[r.result]}</td><td>${esc(r.why.join('; '))}</td></tr>`).join('')}</tbody></table></div>`;
    const html = `<h1>${k.title}</h1>
<p>${esc(k.how)}</p>
<p>Declared with <code>${esc(k.declared)}</code>. Of ${plural(of.length, 'feature')} Mermaid documents for ${k.one}, ${short(of)}. <a href="/library/${k.list}">See all ${of.length} drawn both ways</a>, or <a href="/try#sample=${tryAt(k.list)}">draw one yourself</a>.</p>
${top ? pairOf(top, true) : examplePair}
<h2 id="what-is-read"><a href="#what-is-read">What is read</a></h2>
${markdown(sectionOf(reference, `## ${k.section}`), { link: linkFrom('skills/merlive/reference.md', samples), used: new Set(['what-is-read', 'feature-by-feature']) }).html}
<h2 id="feature-by-feature"><a href="#feature-by-feature">Feature by feature</a></h2>
<p>Every feature Mermaid’s own pages set out for ${k.one}, each with a sample of it in the corpus. A sample is <strong>drawn</strong> when every box, link and word it has is read and every rule passes. <strong>Drawn, less something</strong> is the same with one thing known to be missing, named beside it.</p>
${table}`;
    return { path: `docs/${k.list}`, title: k.title, description: `What Merlive reads of ${k.one} written in Mermaid, and each of its ${of.length} features drawn both ways.`, html, from: 'skills/merlive/reference.md' };
  };

  const everyKind = inList('kinds');
  const kindsPage = () => {
    const pageFor = (/** @type {string} */ file) => kinds.find((k) => `kinds/${k.list}.mmd` === file);
    const row = (/** @type {string} */ name, /** @type {string} */ family, /** @type {string} */ result, /** @type {string} */ to) => `<tr><td>${to ? `<a href="${to}">${esc(name)}</a>` : esc(name)}</td><td>${esc(family)}</td><td>${result}</td></tr>`;
    const html = `<h1>What it draws</h1>
<p>Mermaid documents ${everyKind.length + 1} kinds of diagram. Merlive draws ${kinds.length} of them. The rest it leaves exactly as you wrote them, and names each one it leaves, so nothing in your document goes missing.</p>
<div class="scroll"><table><thead><tr><th>Kind</th><th>What it is</th><th>Merlive</th></tr></thead><tbody>
${row('Flowchart', 'boxes and links', `Drawn: ${short(inList('flowchart'))}`, '/docs/flowchart')}
${everyKind.map((r) => {
    const k = pageFor(r.sample.file);
    return row(r.sample.covers, r.sample.family ?? '', k ? `Drawn: ${short(inList(k.list))}` : 'Left as Mermaid, and named', k ? `/docs/${k.list}` : `/library/kinds#${nameOf(r.sample.file)}`);
  }).join('\n')}
</tbody></table></div>
<p>The counts are of the features Mermaid’s own pages set out for each kind, one sample of each in the corpus. They are written again whenever the code changes, and the tests fail while they say something the code no longer does. <a href="/docs/coverage">Every feature, in one table</a>.</p>
<h2 id="left-as-mermaid"><a href="#left-as-mermaid">What “left as Mermaid” means</a></h2>
<p>Merlive never changes your Mermaid, so a kind it does not draw is still there, and still renders wherever Mermaid does. The command says which blocks it left, by number and line, and your agent passes that on.</p>
<p>The kinds that are boxes and links come first, because the placement rules there are can draw them. A chart or a tree needs a way of drawing of its own, with its rules written down first, as a sequence diagram has. <a href="/docs/roadmap">Where it is going</a>.</p>`;
    return { path: 'docs/kinds', title: 'What it draws', description: `The ${kinds.length} kinds of Mermaid diagram Merlive draws, the ${everyKind.length + 1 - kinds.length} it leaves as Mermaid, and how much of each is read.`, html, from: 'docs/COVERAGE.md' };
  };

  const pages = [
    pageFrom('site/pages/start.md', 'docs'),
    pageFrom('site/pages/why.md', 'docs/why'),
    kindsPage(),
    ...kinds.map(kindPage),
    pageFrom('site/pages/lines.md', 'docs/lines'),
    pageFrom('site/pages/design.md', 'docs/design'),
    pageOf('docs/PLACEMENT.md', 'docs/rules', 'The placement rules', 'The eight rules Merlive places a diagram by and the two it holds colours to, each with what passes, what fails and why.'),
    pageOf('docs/SEQUENCE.md', 'docs/sequence-rules', 'The rules for a sequence diagram', 'The seven rules a sequence diagram is placed by: participants a step apart, one message to a row, words off every lifeline.'),
    pageFrom('site/pages/command.md', 'docs/command'),
    pageFrom('site/pages/agent.md', 'docs/agent'),
    pageOf('skills/merlive/reference.md', 'docs/reference', 'Merlive reference', 'Everything Merlive reads of Mermaid, kind by kind, its own lines, the design file, and what setup reads, on one page.'),
    pageOf('docs/COVERAGE.md', 'docs/coverage', 'What Merlive draws of Mermaid', 'Every feature Mermaid documents, with whether Merlive draws it and what is missing, held to the code by its tests.'),
    pageOf('CHANGELOG.md', 'docs/changelog', 'What changed', 'Every release of Merlive and what it changed.'),
    pageOf('docs/ROADMAP.md', 'docs/roadmap', 'Where Merlive is going', 'What comes next for Merlive, what it borrowed and from where, and what it will not become.'),
  ];
  for (const p of pages) {
    if (!p.title || !p.description) throw new Error(`${p.from} has no title or no description at its top. Give it both, between two lines of ---.`);
    files[`${p.path}.html`] = docsPage(p);
  }

  // The library: a page for each kind, every sample on it drawn twice, and one page to find any of them from.
  const shelves = [...kinds.map((k) => ({ list: k.list, title: k.title, said: k.how })), { list: 'kinds', title: 'Every kind of diagram', said: `One sample of each of the ${everyKind.length} kinds Mermaid documents beside flowcharts: both drawings where Merlive draws the kind, and Mermaid’s alone where it is left.` }];
  const button = (/** @type {string} */ id, /** @type {string} */ said, /** @type {number} */ n) => `<button type="button" class="button" data-show="${id}" aria-pressed="${id === 'all'}">${said} ${n}</button>`;
  for (const shelf of shelves) {
    const of = inList(shelf.list);
    const body = `<div class="wrap section">
<p class="edit"><a href="/library">The library</a> / ${esc(shelf.title)}</p>
<div class="prose"><h1>${esc(shelf.title)}, drawn twice</h1>
<p>${esc(shelf.said)}</p>
<p>${plural(of.length, 'sample')}: ${short(of)}. Mermaid’s side is ${esc(mermaid.by)} as it comes, on white. Merlive’s is ${esc(version)} in its own look.${shelf.list === 'kinds' ? '' : ` <a href="/docs/${shelf.list}">What is read of ${kinds.find((k) => k.list === shelf.list)?.one}</a>.`}</p></div>
<div class="filters" role="group" aria-label="Show">${button('all', 'All', of.length)}${Object.entries(words).filter(([r]) => tally(of, r)).map(([r, said]) => button(r, said, tally(of, r))).join('')}</div>
<div class="cards">
${of.map(card).join('\n')}
</div>
</div>`;
    files[`library/${shelf.list}.html`] = shell({ path: `library/${shelf.list}`, title: `${shelf.title}: Mermaid and Merlive, side by side`, description: `${plural(of.length, 'sample')} of ${shelf.title.toLowerCase()} in Mermaid, each drawn twice: by Mermaid itself and by Merlive.`, body, at: 'library', scripts: ['library'] });
  }
  const finder = rows.map((r) => ({ n: nameOf(r.sample.file), l: listOf(r.sample.file), t: r.sample.covers, r: words[r.result] }));
  files['library.html'] = shell({
    path: 'library',
    title: 'The library: every Mermaid sample, drawn by Mermaid and by Merlive',
    description: `${rows.length} samples of Mermaid, one for every feature of ${kinds.length} kinds of diagram, each drawn twice: by Mermaid itself and by Merlive.`,
    at: 'library',
    scripts: ['library'],
    body: `<div class="wrap section">
<div class="prose"><h1>Every sample, drawn twice</h1>
<p>${rows.length} blocks of Mermaid: one for every feature Mermaid’s own pages set out for the ${kinds.length} kinds of diagram Merlive draws, and one of every other kind. Each is drawn by Mermaid itself and by Merlive, from the same text, with nothing edited. Of them, Merlive draws ${tally(rows, 'drawn') + tally(rows, 'less')} whole and leaves ${tally(rows, 'left')} as Mermaid.</p></div>
<div class="find"><label for="find">Find a sample</label><input id="find" type="search" autocomplete="off" placeholder="rhombus, subgraph, composite state, loop…" aria-describedby="found-count"><p class="works" id="found-count" aria-live="polite">Type what you want to see drawn: a shape, a keyword, a kind.</p></div>
<ul class="found" id="found" data-most="${web.found}"></ul>
<script type="application/json" id="samples">${JSON.stringify(finder).replace(/</g, '\\u003c')}</script>
<ul class="tiles">
${shelves.map((s) => `<li><a href="/library/${s.list}"><b>${esc(s.title)}</b><span>${plural(inList(s.list).length, 'sample')}: ${short(inList(s.list))}</span></a></li>`).join('\n')}
</ul>
<p class="works">Mermaid’s drawings are by ${esc(mermaid.by)}, with no settings, kept in the repository. Merlive’s are drawn again from the code whenever it changes. <a href="/docs/coverage">The same list as one table</a>.</p>
</div>`,
  });

  // Try it: the reader's own Mermaid, drawn by Mermaid's own script and by the skill's, both in their browser.
  const pick = (/** @type {string} */ value, /** @type {string} */ said) => `<option value="${value}">${esc(said)}</option>`;
  const leftOnes = everyKind.filter((r) => r.result === 'left').slice(0, 3);
  files['try.html'] = shell({
    path: 'try',
    title: 'Try it: your Mermaid, drawn by Mermaid and by Merlive',
    description: 'Paste a block of Mermaid and see it drawn twice, side by side: by Mermaid itself and by Merlive, which places it by rule. Nothing you paste leaves your browser.',
    at: 'try',
    scripts: ['try'],
    asks: web.asks,
    body: `<div class="wrap section">
<div class="prose"><h1>Draw it both ways</h1>
<p>Paste a block of Mermaid. Mermaid ${esc(web.mermaid)} draws it as it comes. Merlive ${esc(version)} places it by rule, with the same scripts the skill runs, and says which rules it checked. Your Mermaid is drawn in your browser and sent nowhere.</p></div>
<div class="try" id="try" data-mermaid="${esc(web.mermaid)}" data-version="${esc(version)}">
<div class="try-source">
<div class="try-row"><label for="sample">Start from</label><select id="sample">${pick('example/order-approval', 'Purchase order approval, a flowchart')}${kinds.filter((k) => whole(k.list)).map((k) => pick(tryAt(k.list), k.title.replace(/s$/, '').replace(/^(.)/, (c) => `A${/^[AEIOU]/.test(c) ? 'n' : ''} ${c.toLowerCase()}`).replace(/^A c4/, 'A C4'))).join('')}<optgroup label="Kinds Merlive leaves as Mermaid">${leftOnes.map((r) => pick(r.sample.file.replace(/\.mmd$/, ''), r.sample.covers)).join('')}</optgroup></select></div>
<label for="source">Your Mermaid</label>
<textarea id="source" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(example.source)}</textarea>
<div class="try-row"><button type="button" class="button" id="share">Copy a link to this diagram</button><span class="said" id="shared" aria-live="polite"></span></div>
<details class="more" id="colours"><summary>In your own colours</summary>
<p class="said">Merlive has no themes to pick from. It reads the colours of the site your diagrams sit on. Paste that site’s stylesheet, or only the part that sets its colours, and it will say what it found, what it had to change, and what it made. The five example sites in the Colours list are read the same way: pick one and its stylesheet is put here, to change and read again.</p>
<label for="sheet" class="visually-hidden">Your site’s stylesheet</label>
<textarea id="sheet" spellcheck="false" placeholder=":root { --bg: #fdfcf8; --text: #1b1b1f; --accent: #0a5cc2; }&#10;body { background: var(--bg); color: var(--text); font-family: Inter, sans-serif; }"></textarea>
<div class="try-row"><button type="button" class="button" id="read">Read these colours</button></div>
<div class="said" id="reading" aria-live="polite"></div>
</details>
</div>
<div class="try-out">
<div class="pair" data-fixed>
<figure><figcaption>Mermaid <span>${esc(web.mermaid)}</span><label>Theme <select id="theme"><option value="">as it comes</option><option>default</option><option>neutral</option><option>dark</option><option>forest</option><option>base</option><option>neo</option><option>redux</option></select></label></figcaption>
<div class="pane theirs" id="theirs" aria-live="polite"></div>
<p class="said" id="theirs-said">A theme changes the colours. Change it, and see that every box stays where it was.</p></figure>
<figure class="ours"><figcaption>Merlive <span>${esc(version)}</span><label>Colours <select id="design"><option value="own">Merlive’s own</option><option value="site">This site’s</option><optgroup label="Read from an example site">${sites.map((s) => pick(s.id, s.name)).join('')}</optgroup><option value="yours" disabled>Yours</option></select></label><label>As <select id="view"><option value="page">a live page</option><option value="picture">a still picture</option><option value="drag">a drag between the two</option></select></label></figcaption>
<iframe id="live" title="Your diagram, as the live page Merlive writes" sandbox="allow-scripts"></iframe>
<div class="pane" id="still" hidden><img id="still-img" alt="Your diagram, as the still picture Merlive writes"></div>
<p class="none" id="ours-none" hidden></p>
<div><p class="said" id="ours-said" aria-live="polite"></p>
<div class="said" id="design-said" aria-live="polite"></div>
<div class="try-row" id="save" style="margin-top:10px"><button type="button" class="button" id="save-page">Save the page</button><button type="button" class="button" id="save-picture">Save the picture</button></div>
</div></figure>
</div>
<div class="pair" id="dragged" data-view="drag" data-fixed hidden><figure><figcaption>Mermaid</figcaption><div class="pane theirs" id="drag-theirs"></div></figure><figure class="ours"><figcaption>Merlive</figcaption><div class="pane"><img id="drag-ours" alt="Your diagram, as the still picture Merlive writes"></div></figure></div>
<ul class="checks" id="checks" aria-label="The rules it was checked against"></ul>
</div>
</div>
<noscript><p class="none">This page draws in your browser, so it needs scripts turned on. <a href="/library">The library</a> shows ${rows.length} samples drawn both ways without any.</p></noscript>
<div class="prose">
<h2>What you are looking at</h2>
<ul>
<li><strong>Mermaid’s side</strong> is Mermaid’s own script, fetched from jsDelivr when this page opens, with no settings but the theme you pick.</li>
<li><strong>Merlive’s side</strong> is the skill’s own scripts, the ones <code>${esc(web.install)}</code> puts on your machine, loaded by this page as they are. The live page is the one file the command would write.</li>
<li><strong>The rules</strong> under it are checked before anything is drawn. Where one is broken, the command would write nothing and say why. Here it is drawn anyway, so you can see what it objected to. <a href="/docs/rules">Read the rules</a>.</li>
<li><strong>With your agent</strong>, there is nothing to paste: say <q>Merlive docs/orders.md</q> and it draws every block in the file, in your site’s colours. <a href="/docs">Get started</a>.</li>
</ul>
</div>
</div>`,
  });

  // The front page.
  const drawnKinds = `<ul class="tiles">${kinds.map((k) => `<li><a href="/docs/${k.list}"><b>${esc(k.title)}</b><span>${plural(inList(k.list).length, 'feature')}: ${short(inList(k.list))}</span></a></li>`).join('')}</ul>`;
  const lede = 'Merlive keeps your Mermaid as the source, places every box by rule, and writes a page readers can step through, in your own colours. It is a skill for your coding agent.';
  files['index.html'] = shell({
    path: '',
    title: 'Merlive: your Mermaid diagrams, placed by rule and made live',
    description: 'Mermaid is easy to write and odd to look at. Merlive keeps your Mermaid as the source, places every box by rule, and writes a page readers can step through, in your own colours.',
    body: `<section class="head wrap" aria-labelledby="title">
<h1 id="title">Your Mermaid diagrams, placed by rule and made live.</h1>
<p class="lede"><b>Mermaid is the easy way to write a diagram and an odd way to look at one.</b> ${lede} You say <q>Merlive this document</q>.</p>
<div class="cta">${installLine}<p class="works">For any agent that reads Agent Skills: Claude Code, Codex, Cursor, OpenCode. Needs Node 22 and nothing else. <a href="/docs">Get started</a></p></div>
</section>
<section class="section wrap" aria-labelledby="twice">
<h2 id="twice">One block of Mermaid, drawn twice</h2>
${examplePair}
<p>Nobody edited the Mermaid and nobody placed a box. The main path runs in one straight line, every box is one size, and the ways back go round the side at right angles. <a href="/example/order-approval">Open Merlive’s as the live page it wrote</a>: pick a box to see only what it connects to, and walk the five steps its author wrote into the Mermaid.</p>
</section>
<section class="section wrap" aria-labelledby="go">
<h2 id="go">See for yourself</h2>
<ul class="doors">
<li><h3><a href="/try">Try it with your own</a></h3><p>Paste a block of Mermaid. See Mermaid’s drawing and Merlive’s side by side, with the rules it was checked against. Nothing you paste leaves your browser.</p></li>
<li><h3><a href="/library">Look through the library</a></h3><p>${rows.length} samples, one for every feature of ${kinds.length} kinds of diagram, each drawn twice. Find a shape or a keyword and see both drawings of it.</p></li>
<li><h3><a href="/docs">Read the docs</a></h3><p>What is read of each kind of diagram, the lines you can add to your Mermaid, how it finds your colours, and every rule it places by.</p></li>
</ul>
</section>
<section class="section wrap" aria-labelledby="why">
<h2 id="why">Why not a theme</h2>
<p>A theme changes what a diagram is coloured with. What is wrong with most Mermaid diagrams is where things are: a decision twice the size of the boxes round it, a main path that wanders, boxes of every size. No theme moves a box.</p>
<p>So Merlive places, by rules it checks before it writes anything. And it has no themes of its own to pick from either: it reads the colours of the site your diagrams will sit on, and holds them to two rules, so words can be read and kinds of box told apart. <a href="/docs/why">Why not a theme, and how it differs from the other ways to a better diagram</a>.</p>
</section>
<section class="section wrap" aria-labelledby="draws">
<h2 id="draws">What it draws</h2>
<p>${kinds.length} kinds of diagram, feature by feature. Every other kind in the same file is left exactly as you wrote it, and named.</p>
${drawnKinds}
</section>
<section class="section wrap" aria-labelledby="merge">
<h2 id="merge">Add ${wordmark} to your agent</h2>
${installLine}
<p>Then ask: <q>Merlive docs/orders.md.</q> The first time, it reads your site’s colours and sets itself up. MIT licence.</p>
</section>`,
  });

  files['404.html'] = shell({ path: '404', title: 'Not here · Merlive', description: 'There is no page at this address. Start from the front page, the library or the docs.', index: false, body: '<div class="wrap section"><div class="prose"><h1>There is no page here</h1><p>The address may have changed. <a href="/">Start from the front page</a>, <a href="/library">look through the library</a>, or <a href="/docs">read the docs</a>.</p></div></div>' });

  // What goes with the pages: the styles and scripts, the site's own design, and the skill's scripts as they are.
  for (const name of readdirSync(join(from, 'site/assets'))) {
    if (extname(name)) copies.push([`site/assets/${name}`, `assets/${name}`]);
    else for (const inner of readdirSync(join(from, 'site/assets', name))) copies.push([`site/assets/${name}/${inner}`, `assets/${name}/${inner}`]);
  }
  copies.push(['site/merlive.design.json', 'merlive.design.json']);
  // Every script of the skill but the command, which reads the disk: the rest are pure, so a browser runs them.
  for (const name of readdirSync(join(from, 'skills/merlive/scripts'))) if (name !== 'merlive.mjs') copies.push([`skills/merlive/scripts/${name}`, `lib/${name}`]);

  const listed = Object.keys(files).filter((f) => f.endsWith('.html') && f !== '404.html' && !/^(drawn|example)\//.test(f)).map((f) => f.replace(/(^|\/)index\.html$|\.html$/, ''));
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((p) => `<url><loc>${web.origin}${p ? `/${p}` : ''}</loc></url>`).join('\n')}\n</urlset>\n`;
  files['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${web.origin}/sitemap.xml\n`;
  // A page Merlive wrote is carried as it is, for people to try: its title says nothing of where it came from, so
  // it is not for a search to list. Nor are the scripts.
  files._headers = `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/drawn/*\n  X-Robots-Tag: noindex\n/example/*\n  X-Robots-Tag: noindex\n/lib/*\n  X-Robots-Tag: noindex\n`;

  return { files, copies, rows };
}

/** What kind of thing a file is, said to the browser that asked for it. */
const types = /** @type {Record<string,string>} */ ({ '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.mmd': 'text/plain; charset=utf-8' });

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const out = join(root, 'site/dist');
  const { files, copies } = built();
  rmSync(out, { recursive: true, force: true });
  for (const [to, text] of Object.entries(files)) {
    mkdirSync(dirname(join(out, to)), { recursive: true });
    writeFileSync(join(out, to), text);
  }
  for (const [from, to] of copies) {
    mkdirSync(dirname(join(out, to)), { recursive: true });
    copyFileSync(join(root, from), join(out, to));
  }
  console.log(`wrote site/dist: ${Object.keys(files).filter((f) => f.endsWith('.html')).length} pages, ${Object.keys(files).length + copies.length} files`);

  if (process.argv.includes('--serve')) {
    // As the site's host serves it: /docs/why is docs/why.html, and an address with nothing at it is the 404 page.
    createServer((req, res) => {
      let path;
      try {
        path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname).replace(/\/$/, '');
      } catch {
        // An address that cannot be read ("/bad%") is that request's mistake, not a reason to stop serving.
        res.writeHead(400, { 'content-type': types['.txt'] });
        return res.end('That address cannot be read.');
      }
      const file = [path, `${path}.html`, `${path}/index.html`].map((p) => join(out, p)).find((p) => p.startsWith(out) && existsSync(p) && extname(p));
      // Nothing is kept by the browser: after a build, a page must not meet a script from the build before.
      res.writeHead(file ? 200 : 404, { 'content-type': types[file ? extname(file) : '.html'] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(readFileSync(file ?? join(out, '404.html')));
    }).listen(web.port, () => console.log(`serving it at http://localhost:${web.port} (Ctrl and C to stop)`));
  }
}
