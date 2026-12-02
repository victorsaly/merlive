// Why: the site is a claim about Merlive made in public: what it draws, what the command does, how it differs
// from a theme. It is built from the repository so that it cannot drift from it, and these tests hold the
// building: no link that leads nowhere, no sample left out of the library, nothing fetched that is not said,
// and a Try it page that draws what the command draws.

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, posix } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { built, fronted, kinds, linkFrom, markdown, sectionOf, shell, slugOf, web } from '../scripts/website.mjs';
import { lists } from '../scripts/coverage.mjs';
import { card, cardPage } from '../scripts/card.mjs';
import { draw, kinds as drawn } from '../skills/merlive/scripts/draw.mjs';
import { sites } from '../site/assets/sites.mjs';
import { designOf, readingOf } from '../skills/merlive/scripts/site.mjs';
import { blocksOf } from '../skills/merlive/scripts/parse.mjs';
import { designFrom } from '../skills/merlive/scripts/design.mjs';
import { run, version } from '../skills/merlive/scripts/merlive.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (/** @type {string} */ path) => readFileSync(join(root, path), 'utf8');
const md = (/** @type {string} */ text, with_ = {}) => markdown(text, with_).html;

describe('Markdown, as the repository writes it', () => {
  it('gives a heading an address made from its words, and a second one of the same words another', () => {
    const { html, headings } = markdown('# The rules\n\n## P1. The main path is one straight line\n\n## P1. The main path is one straight line');
    assert.equal(slugOf('P1. The main path is one straight line'), 'p1-the-main-path-is-one-straight-line');
    assert.ok(html.includes('<h1 id="the-rules">The rules</h1>'));
    assert.ok(html.includes('<h2 id="p1-the-main-path-is-one-straight-line"><a href="#p1-the-main-path-is-one-straight-line">P1. The main path is one straight line</a></h2>'));
    assert.deepEqual(headings.map((h) => h.id), ['the-rules', 'p1-the-main-path-is-one-straight-line', 'p1-the-main-path-is-one-straight-line-2']);
  });

  it('joins the lines of a paragraph, and reads bold, italic, code and a link', () => {
    assert.equal(md('The **main path**\nruns *straight* in `flowchart TD`,\nby [the rules](PLACEMENT.md).', { link: (/** @type {string} */ h) => `/to/${h}` }),
      '<p>The <strong>main path</strong> runs <em>straight</em> in <code>flowchart TD</code>, by <a href="/to/PLACEMENT.md">the rules</a>.</p>');
  });

  it('shows what is written as written: a tag is words, and nothing inside code is read', () => {
    assert.equal(md('A line broken with <br/> and `A["`**Bold**`"]` and ``A["`*x*`"]``'),
      '<p>A line broken with &lt;br/&gt; and <code>A[&quot;</code><strong>Bold</strong><code>&quot;]</code> and <code>A[&quot;`*x*`&quot;]</code></p>');
    assert.equal(md('```\n<script>alert(1)</script>\n**not bold**\n```'), '<pre><code>&lt;script&gt;alert(1)&lt;/script&gt;\n**not bold**</code></pre>');
  });

  it('reads a table, with a bar written inside a cell', () => {
    const html = md('| Written | Read as |\n|---|---|\n| `A -->\\|Yes\\| B` | A link with words |\n| `%% step: T \\| A>B \\| words` | A step |\n\nAfter.');
    assert.ok(html.startsWith('<div class="scroll"><table><thead><tr><th>Written</th><th>Read as</th></tr></thead>'));
    assert.ok(html.includes('<td><code>A --&gt;|Yes| B</code></td><td>A link with words</td>'));
    assert.ok(html.includes('<td><code>%% step: T | A&gt;B | words</code></td>'));
    assert.ok(html.endsWith('<p>After.</p>'));
  });

  it('reads a list whose items run on to the next line, one inside another, and a numbered one', () => {
    assert.equal(md('- **Draw** a flowchart\n  that has a path.\n- **Then offer**:\n  - Steps\n  - Motion\n\nAfter.'),
      '<ul><li><strong>Draw</strong> a flowchart that has a path.</li><li><strong>Then offer</strong>:\n<ul><li>Steps</li><li>Motion</li></ul></li></ul>\n<p>After.</p>');
    assert.equal(md('1. One\n2. Two\n   and more'), '<ol><li>One</li><li>Two and more</li></ol>');
    assert.equal(md('- One\n\n  Still one.\n- Two'), '<ul><li><p>One</p>\n<p>Still one.</p></li><li>Two</li></ul>');
  });

  it('reads a quotation and a rule, and hands a Mermaid block to whoever draws it', () => {
    assert.equal(md('> **0.5.0.** It draws\n> flowcharts.\n\n---'), '<blockquote><p><strong>0.5.0.</strong> It draws flowcharts.</p></blockquote>\n<hr>');
    assert.equal(md('```mermaid\nflowchart TD\nA --> B\n```', { picture: (/** @type {string} */ s) => `<drawn ${s.split('\n').length}>` }), '<drawn 2>');
  });

  it('takes what a page says of itself from its top, and one section from a file', () => {
    assert.deepEqual(fronted('---\ntitle: Why not a theme\ndescription: A theme changes colours.\n---\n\n# Why\n'), { title: 'Why not a theme', description: 'A theme changes colours.', body: '\n# Why\n' });
    assert.equal(sectionOf('# A\n\n## One\n\nfirst\n\n### Inside\n\nstill one\n\n## Two\n\nsecond', '## One'), 'first\n\n### Inside\n\nstill one');
    assert.throws(() => sectionOf('# A', '## Gone'), /No heading "## Gone"/);
  });
});

describe('a link written in the repository', () => {
  const to = (/** @type {string} */ file, /** @type {string} */ href) => linkFrom(file, new Map([['shape-rhombus', 'flowchart']]))(href);

  it('goes to the page of the site written from the file it names', () => {
    assert.equal(to('docs/PLAN.md', 'ROADMAP.md'), '/docs/roadmap');
    assert.equal(to('docs/ROADMAP.md', 'SEQUENCE.md#s1-participants'), '/docs/sequence-rules#s1-participants');
    assert.equal(to('skills/merlive/SKILL.md', 'reference.md'), '/docs/reference');
    assert.equal(to('skills/merlive/reference.md', 'https://github.com/victorsaly/merlive/blob/main/docs/COVERAGE.md'), '/docs/coverage');
  });

  it('goes to a sample in the library, by its source or its picture', () => {
    assert.equal(to('docs/COVERAGE.md', '../corpus/flowchart/shape-rhombus.mmd'), '/library/flowchart#shape-rhombus');
    assert.equal(to('docs/COVERAGE.md', '../corpus/drawn/shape-rhombus.svg'), '/library/flowchart#shape-rhombus');
  });

  it('goes to GitHub for what the site does not carry, and is left alone when it leads elsewhere', () => {
    assert.equal(to('docs/ROADMAP.md', 'PLAN.md'), 'https://github.com/victorsaly/merlive/blob/main/docs/PLAN.md');
    assert.equal(to('docs/PLACEMENT.md', '../skills/merlive/scripts/score.mjs'), 'https://github.com/victorsaly/merlive/blob/main/skills/merlive/scripts/score.mjs');
    for (const href of ['https://skills.sh', '#start', '/try', 'mailto:someone@example.com']) assert.equal(to('docs/PLAN.md', href), href);
  });
});

describe('Try it draws what the command draws', () => {
  const example = blocksOf(read('examples/order-approval.md'));
  /** What the command writes for one block of the example, in a folder of its own. */
  const written = async (/** @type {number} */ block, /** @type {string} */ format) => {
    const out = mkdtempSync(join(tmpdir(), 'merlive-site-'));
    await run(['examples/order-approval.md', '--out', out, '--only', String(block), '--format', format], { cwd: root, say: () => {} });
    return readFileSync(join(out, `order-approval-${block}.${format}`), 'utf8');
  };

  it('writes the same page and the same picture, for a flowchart and for a sequence diagram', async () => {
    for (const [i, block] of example.entries()) {
      const d = draw(block.source, designFrom(), { title: block.title, version });
      assert.equal(d.left, '');
      assert.equal(d.page(), await written(i + 1, 'html'), `the page of block ${i + 1}`);
      assert.equal(d.picture(), await written(i + 1, 'svg'), `the picture of block ${i + 1}`);
    }
  });

  it('says what the command says of a diagram: its boxes and links, each rule, and what it leaves', () => {
    const d = draw(example[0].source, designFrom(), {});
    assert.match(d.facts, /^8 boxes, 9 links, .*, merlive design$/);
    assert.ok(d.pass && d.checks.length >= 10 && d.checks.every((c) => c.ok && c.id && c.rule));
    assert.match(draw('pie title Orders\n  "UK" : 46', designFrom()).left, /^this is a pie, and Merlive draws flowcharts, state, class, .* timelines and packets for now$/);
    assert.equal(draw('flowchart TD', designFrom()).left, 'it has no boxes');
    const long = draw('sequenceDiagram\n  participant A as Pneumonoultramicroscopicsilicovolcanoconiosis\n  A->>B: hi', designFrom());
    assert.equal(long.pass, false);
    assert.deepEqual(long.checks.filter((c) => !c.ok).map((c) => c.id), ['S7']);
  });

  it('offers five example sites, each read as setup reads a site, and one whose accent it has to change', () => {
    assert.equal(sites.length, 5);
    const example = blocksOf(read('examples/order-approval.md'))[0];
    const changed = [];
    for (const site of sites) {
      const made = designOf(readingOf([site.css]), { name: site.id, from: site.name });
      assert.ok(made.file.light, `${site.name}: its colours are found`);
      assert.match(made.said.found[0], /^page #[0-9a-f]{6}, text #[0-9a-f]{6}, accent #[0-9a-f]{6}, face /, site.name);
      assert.ok(draw(example.source, designFrom(made.file), {}).pass, `${site.name}: a diagram in it passes every rule`);
      assert.doesNotMatch(site.css, /https?:|@import|url\(/, `${site.name} asks for nothing`);
      if (made.said.changed.length) changed.push(site.id);
    }
    assert.deepEqual(changed, ['shop'], 'the pastel accent is too faint for a line, and setup says so');
  });

  it('is asked by the command and by the page alike, so neither decides for itself', () => {
    assert.match(read('skills/merlive/scripts/merlive.mjs'), /import \{ draw \} from '\.\/draw\.mjs'/);
    assert.match(read('site/assets/try.mjs'), /import \{ draw \} from '\.\.\/lib\/draw\.mjs'/);
    assert.equal(existsSync(join(root, 'site/assets/draw.mjs')), false, 'the page has no deciding of its own');
    // The command's words are the page's, but for how they join the block's number and line.
    const pie = draw('pie title Orders\n  "UK" : 46', designFrom());
    assert.equal(pie.after, ` is a pie, and Merlive draws ${drawn} for now`);
    assert.equal(draw('flowchart TD', designFrom()).after, ' has no boxes');
    assert.equal(draw('sequenceDiagram', designFrom()).left, 'it has no participants');
  });
});

describe('the site, built', () => {
  const { files, copies, rows } = built();
  const pages = Object.keys(files).filter((f) => f.endsWith('.html'));
  const carried = new Set([...Object.keys(files), ...copies.map(([, to]) => to)]);
  /** The file an address of the site is served from, as its host serves it. */
  const fileAt = (/** @type {string} */ path) => [path, `${path}.html`, path ? `${path}/index.html` : 'index.html'].find((f) => carried.has(f));

  it('has a front page, Try it, the library and the docs, and a page for every kind it draws', () => {
    for (const f of ['index.html', 'try.html', 'library.html', 'docs.html', 'docs/why.html', 'docs/kinds.html', 'docs/lines.html', 'docs/design.html', 'docs/rules.html', 'docs/command.html', '404.html', 'sitemap.xml', 'robots.txt', '_headers']) assert.ok(f in files, f);
    // Every list of the corpus is a kind with its page in the docs and its shelf in the library.
    assert.deepEqual(kinds.map((k) => k.list).sort(), lists.filter((l) => l !== 'kinds').sort());
    for (const { list } of kinds) for (const f of [`docs/${list}.html`, `library/${list}.html`]) assert.ok(f in files, f);
    assert.ok('library/kinds.html' in files);
  });

  it('has every sample of the corpus in the library once, with its source and each drawing there is', () => {
    const shelves = pages.filter((f) => f.startsWith('library/'));
    // The corpus's own list says what there is: a sample the builder dropped, or took twice, shows here.
    const index = JSON.parse(read('corpus/index.json'));
    assert.deepEqual(rows.map((r) => r.sample.file).sort(), lists.flatMap((l) => index[l].map((/** @type {{file:string}} */ s) => s.file)).sort());
    assert.equal(new Set(rows.map((r) => r.sample.file.split('/')[1])).size, rows.length, 'no two samples share a name, so each has an address of its own');
    for (const r of rows) {
      const name = r.sample.file.split('/')[1].replace('.mmd', ''), list = r.sample.file.split('/')[0];
      const cards = shelves.filter((f) => files[f].includes(`<article class="card" id="${name}"`));
      assert.deepEqual(cards, [`library/${list}.html`], name);
      assert.ok(carried.has(`library/source/${r.sample.file}`), `${name}: its Mermaid`);
      if (r.svg && r.result !== 'refused') assert.ok(carried.has(`library/merlive/${name}.svg`), `${name}: Merlive's drawing`);
    }
    for (const [from] of copies) assert.ok(existsSync(join(root, from)), `${from} is there to carry`);
  });

  it('has no link, picture or script that leads nowhere, and no place on a page that is not there', () => {
    for (const f of pages) {
      const here = f.replace(/\.html$/, '');
      for (const [, to] of files[f].matchAll(/\s(?:href|src)="([^"]+)"/g)) {
        if (/^(https?:|mailto:|data:)/.test(to)) continue;
        const [path, hash] = to.split('#');
        const target = path === '' ? f : fileAt(path.startsWith('/') ? path.slice(1) : posix.join(dirname(here), path));
        assert.ok(target, `${f} links to ${to}, which is not on the site`);
        // A place on a page of words must be there. Try it reads its own (#sample=, #m=), and a page Merlive wrote keeps its own.
        if (hash && target.endsWith('.html') && target !== 'try.html' && target in files) assert.ok(files[target].includes(`id="${hash}"`), `${f} links to ${to}, and ${target} has no such place`);
      }
    }
  });

  it('gives every page one heading, a name, what it is about and its own address', () => {
    for (const f of pages.filter((p) => !/^(drawn|example)\//.test(p))) {
      const html = files[f];
      assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${f}: one h1`);
      assert.match(html, /<title>[^<]{10,}<\/title>/, f);
      const said = /<meta name="description" content="([^"]*)">/.exec(html)?.[1] ?? '';
      assert.ok(said.length > 40 && said.length <= web.described, `${f}: says ${said.length} characters of itself`);
      assert.ok(html.includes(`<link rel="canonical" href="${web.origin}${f === 'index.html' ? '' : `/${f.replace(/\.html$/, '')}`}">`), `${f}: its address`);
    }
  });

  it('fetches nothing from anywhere else, but Mermaid for its own side of Try it, at one named release', () => {
    for (const f of pages.filter((p) => !/^(drawn|example)\//.test(p))) {
      assert.doesNotMatch(files[f], /<(script|link|img|iframe)\b[^>]*\s(src|href)="https?:\/\/(?!merlive\.victorsaly\.com)/, f);
    }
    for (const name of readdirSync(join(root, 'site/assets')).filter((n) => /\.(mjs|css)$/.test(n))) {
      const text = read(`site/assets/${name}`), elsewhere = [...text.matchAll(/https?:\/\/[^\s'"`)]+/g)].map((m) => m[0]);
      assert.deepEqual(elsewhere, name === 'try.mjs' ? ['https://cdn.jsdelivr.net/npm/mermaid@${root.dataset.mermaid}/dist/mermaid.esm.min.mjs'] : [], name);
    }
    assert.match(web.mermaid, /^\d+\.\d+\.\d+$/);
    // Try it is held to asking for Mermaid's script and nothing else: no picture a pasted diagram names is fetched.
    const asks = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(files['try.html'])?.[1] ?? '';
    assert.ok(asks.includes("img-src 'self' data: blob:;"), asks);
    for (const [, to] of asks.matchAll(/(https?:\/\/[^\s;]+)/g)) assert.equal(to, 'https://cdn.jsdelivr.net');
    assert.doesNotMatch(files['docs.html'], /Content-Security-Policy/);
    assert.match(files['docs.html'], /narrow\.addEventListener\('change', fold\)/);
    assert.ok(files['try.html'].includes(`data-mermaid="${web.mermaid}"`));
  });

  it('carries every script Try it runs: the skill’s own, as they are, and none that needs Node', () => {
    const lib = copies.filter(([, to]) => to.startsWith('lib/'));
    assert.ok(lib.length > 20 && !lib.some(([, to]) => to === 'lib/merlive.mjs'));
    const asks = (/** @type {string} */ text) => [...text.matchAll(/^import [^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    for (const to of asks(read('site/assets/try.mjs'))) assert.ok(carried.has(posix.join('assets', to)), `try.mjs asks for ${to}`);
    for (const [from, to] of lib) for (const asked of asks(read(from))) {
      assert.doesNotMatch(asked, /^node:/, `${from} needs Node`);
      assert.ok(carried.has(posix.join('lib', asked)), `${to} asks for ${asked}`);
    }
  });

  it('says the version the skill is at, and lists its pages for a search', () => {
    for (const f of ['index.html', 'try.html', 'docs.html']) assert.ok(files[f].includes(`Merlive ${version}.`), f);
    assert.ok(files['try.html'].includes(`data-version="${version}"`));
    const listed = [...files['sitemap.xml'].matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.ok(listed.includes(web.origin) && listed.includes(`${web.origin}/docs/why`) && listed.includes(`${web.origin}/library/flowchart`));
    assert.ok(!listed.some((l) => /\/(404|drawn|example)(\/|$)/.test(l)));
    for (const l of listed) assert.ok(fileAt(l.slice(web.origin.length + 1)), l);
  });

  it('draws its own diagrams in its own colours, which setup read from its stylesheet', () => {
    const design = JSON.parse(read('site/merlive.design.json'));
    assert.equal(design.from, 'assets/site.css');
    const css = read('site/assets/site.css');
    assert.ok(css.includes(`--paper: ${design.light.bg}`) && css.includes(`--ink: ${design.light.text}`));
    assert.ok(files['example/order-approval.svg'].includes(design.light.accent), 'the accent setup settled on');
    assert.match(files['docs.html'], /<img loading="lazy" src="\/drawn\/docs-1\.svg"/);
    assert.ok('drawn/docs-1.html' in files && 'drawn/docs-lines-1.svg' in files);
  });

  it('shows a sequence by the sample with messages that pass a lifeline, and every other kind by its own', () => {
    const page = files['docs/sequence.html'], pick = files['try.html'];
    assert.ok(page.includes('src="/library/mermaid/seq-whole.png"') && page.includes('src="/library/merlive/seq-whole.svg"'), 'both drawings of seq-whole head the page');
    assert.ok(page.includes('href="/try#sample=sequence/seq-whole"'), 'and "draw one yourself" starts from it');
    assert.ok(pick.includes('<option value="sequence/seq-whole">A sequence diagram</option>'));
    assert.doesNotMatch(pick, /<option value="kinds\/sequence">/);
    for (const { list } of kinds.filter((k) => !['flowchart', 'sequence'].includes(k.list))) {
      assert.ok(files[`docs/${list}.html`].includes(`href="/try#sample=kinds/${list}"`), `${list} is drawn from its own sample`);
      assert.ok(pick.includes(`<option value="kinds/${list}">`), `${list} is in the list to start from`);
    }
    assert.ok(files['docs/flowchart.html'].includes('href="/try#sample=example/order-approval"'));
    // Whatever a page sends Try it to start from is a sample the site carries.
    for (const f of pages) for (const [, sample] of files[f].matchAll(/\/try#sample=([\w/-]+)/g)) assert.ok(carried.has(`library/source/${sample}.mmd`), `${f} starts Try it from ${sample}`);
    for (const [, sample] of pick.matchAll(/<option value="([\w-]+\/[\w-]+)">/g)) assert.ok(carried.has(`library/source/${sample}.mmd`), `the list offers ${sample}`);
  });

  it('marks where a reader is, and refuses a page that asks for what is not there', () => {
    assert.match(files['docs/why.html'], /<a href="\/docs\/why" aria-current="page">Why not a theme<\/a>/);
    assert.match(files['library/state.html'], /<a href="\/library" aria-current="true">Library<\/a>/);
    assert.match(shell({ path: 'x', title: 'X', description: 'x', body: '', index: false }), /<meta name="robots" content="noindex">/);
  });

  it('names one picture for a link passed round, of the size such places ask for, and carries it', () => {
    // The site's own pages, not the diagrams it carries: a live page Merlive wrote is as the command writes it.
    const own = pages.filter((f) => files[f].includes('property="og:title"'));
    assert.ok(own.length > 20 && own.includes('index.html') && own.includes('try.html'));
    for (const f of own) assert.ok(files[f].includes(`<meta property="og:image" content="${web.origin}/${card.at}">`), `${f} names the card`);
    assert.match(files['index.html'], /<meta name="twitter:card" content="summary_large_image">/);
    assert.ok(copies.some(([from, to]) => from === card.file && to === card.at), 'the card is copied with the site');
    // A PNG says its own size in its first bytes: the card is that many pixels, not a sharper picture shown smaller.
    const png = readFileSync(join(root, card.file));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [card.width, card.height]);
    // The page it is drawn from asks no other site for anything: the faces and both drawings are in it.
    const drawnFrom = cardPage();
    assert.doesNotMatch(drawnFrom, /(?:src|href)="https?:|url\(https?:/);
    assert.ok(drawnFrom.includes('>Mermaid<') && drawnFrom.includes('>Merlive<') && drawnFrom.includes(new URL(web.origin).host));
  });
});
