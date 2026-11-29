// Why: "is Merlive's drawing better than Mermaid's?" is answered by looking, with the reader's own diagram. This
// draws one block of Mermaid twice in the reader's browser: by Mermaid's own script, with no settings but a
// theme, and by the skill's own scripts, the ones the command decides with, loaded as they are. What is pasted
// is sent nowhere. Mermaid's script is the one thing fetched from another site, and its side says so when it
// cannot be.

import { drawer } from './draw.mjs';
import { compare } from './compare.mjs';
import { parse } from '../lib/parse.mjs';
import { layout } from '../lib/layout.mjs';
import { designFrom, designWith } from '../lib/design.mjs';
import { score } from '../lib/score.mjs';
import { page, picture } from '../lib/render.mjs';
import { layoutSequence, scoreSequence } from '../lib/sequence.mjs';
import { sequencePage, sequencePicture } from '../lib/sequence-render.mjs';
import { designOf, readingOf } from '../lib/site.mjs';
import { sites } from './sites.mjs';

// What the page is held to, named once.
const tried = {
  wait: 300, // ms after the last key before drawing again: a pause in typing, not every letter
  said: 2400, // ms "Copied" stays under the share button
  link: 6000, // characters of Mermaid a link will carry: past this, browsers and chat tools cut an address short
};

const at = (/** @type {string} */ id) => /** @type {any} */ (document.getElementById(id));
const root = at('try'), source = at('source'), sample = at('sample'), theme = at('theme'), designPick = at('design'), view = at('view');
const theirs = at('theirs'), theirsSaid = at('theirs-said'), live = at('live'), still = at('still'), stillImg = at('still-img'), none = at('ours-none'), oursSaid = at('ours-said'), checks = at('checks'), save = at('save');
const dragged = at('dragged'), dragTheirs = at('drag-theirs'), dragOurs = at('drag-ours');
const version = root.dataset.version;
compare(dragged);
const draw = drawer({ parse, layout, designWith, score, page, picture, layoutSequence, scoreSequence, sequencePage, sequencePicture });

/** The designs there are to draw in: Merlive's own, this site's (fetched when first asked for), and the reader's. */
const designs = { own: designFrom(), site: null, yours: null };
/** What was last drawn, for the two save buttons. */
let last = { page: '', picture: '' };

const el = (/** @type {string} */ tag, /** @type {string} */ text, cls = '') => {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};

/** Merlive's side: drawn at once, since everything it needs is on the page. */
async function ours() {
  if (designPick.value === 'site' && !designs.site) designs.site = designFrom(await (await fetch('/merlive.design.json')).json());
  const design = designs[designPick.value] ?? designs.own;
  let d;
  try {
    d = draw(source.value, design, { untitled: 'Your diagram', version });
  } catch (e) {
    d = { left: `it could not be read (${/** @type {Error} */ (e).message})`, facts: '', notes: [], checks: [], pass: false, page: () => '', picture: () => '' };
  }
  checks.replaceChildren();
  live.hidden = still.hidden = none.hidden = save.hidden = dragged.hidden = true;
  theirs.hidden = false;
  if (d.left) {
    none.hidden = false;
    none.textContent = `Left as Mermaid: ${d.left}. The command says the same, and leaves the block exactly as you wrote it.`;
    oursSaid.textContent = '';
    return;
  }
  last = { page: d.page(), picture: d.picture() };
  save.hidden = false;
  if (view.value === 'page') {
    live.hidden = false;
    // The same page is left as it is: put in again, it would start over under a reader who was part-way through it.
    if (live.srcdoc !== last.page) live.srcdoc = last.page;
  } else {
    // Dragged, the two share one box below, so the panes above stand down; else the picture has its own.
    const img = view.value === 'drag' ? dragOurs : stillImg;
    (view.value === 'drag' ? dragged : still).hidden = false;
    theirs.hidden = view.value === 'drag';
    URL.revokeObjectURL(img.src);
    img.src = URL.createObjectURL(new Blob([last.picture], { type: 'image/svg+xml' }));
  }
  const broken = d.checks.filter((c) => !c.ok).length;
  oursSaid.replaceChildren(el('b', broken ? `Breaks ${broken} of its ${d.checks.length} rules. ` : `Passes all ${d.checks.length} of its rules. `), broken ? 'The command would write nothing and say why. It is drawn here anyway, as --force would, so you can see what it objected to. ' : 'The command would write exactly this. ', `${d.facts}.`);
  for (const c of d.checks) {
    const li = document.createElement('li');
    li.dataset.ok = String(c.ok);
    li.append(el('span', c.id, 'id'), el('span', `${c.rule}${c.ok ? '' : ': broken'}`), el('span', c.detail, 'detail'));
    checks.append(li);
  }
  // What the command would say in a line that starts "note,": something read past, or drawn another way.
  for (const note of d.notes) {
    const li = document.createElement('li');
    li.append(el('span', 'note', 'id'), el('span', note));
    checks.append(li);
  }
}

/** Mermaid's own script, fetched once. */
let mermaid = null;
/** Each drawing is numbered, so one that finishes late does not replace a newer one. */
let turn = 0;

/** Mermaid's side: its own script, as it comes, in the theme picked. */
async function theirOwn() {
  // Into the dragged box only when it is shown: a kind Merlive leaves has no drag, and Mermaid's own pane is up.
  const mine = ++turn, text = source.value, pane = dragged.hidden ? theirs : dragTheirs;
  try {
    mermaid ??= (await import(`https://cdn.jsdelivr.net/npm/mermaid@${root.dataset.mermaid}/dist/mermaid.esm.min.mjs`)).default;
  } catch {
    pane.replaceChildren(el('p', 'Mermaid’s own script could not be fetched from jsDelivr, so its side is not drawn. Merlive’s side needs nothing from anywhere else.'));
    return;
  }
  try {
    // As it comes: no theme is named, so the drawing is the one Mermaid's own command makes for the library.
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', ...(theme.value ? { theme: theme.value } : {}) });
    await mermaid.parse(text);
    const { svg } = await mermaid.render(`theirs-${mine}`, text);
    if (mine !== turn) return;
    // Mermaid's own output, which it has made safe for a page (its "strict" level), put in as it is.
    pane.innerHTML = svg;
  } catch (e) {
    if (mine !== turn) return;
    // Mermaid leaves a picture of its error at the foot of the page; its words are shown here instead.
    document.getElementById(`dtheirs-${mine}`)?.remove();
    pane.replaceChildren(el('p', `Mermaid could not draw this: ${String(/** @type {Error} */ (e).message ?? e).split('\n')[0]}`));
  }
}

let timer = 0;
// Merlive's first: it settles which box Mermaid's side is shown in.
const both = async () => {
  await ours();
  theirOwn();
};
source.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(both, tried.wait);
});
theme.addEventListener('change', theirOwn);

// Only the drag moves Mermaid's drawing to another box: between a page and a picture it is left alone, so
// Mermaid is not asked to draw the same thing again.
let shown = view.value;
view.addEventListener('change', () => {
  const moved = shown === 'drag' || view.value === 'drag';
  shown = view.value;
  if (moved) both();
  else ours();
});

/** A sample of the library, by its list and name, put in the box and drawn. */
let asking = 0;
async function take(/** @type {string} */ name) {
  if (!/^[\w-]+\/[\w-]+$/.test(name)) return;
  // Each asking is numbered: of two picked quickly, the one that answers late is dropped.
  const mine = ++asking;
  const res = await fetch(`/library/source/${name}.mmd`);
  const text = res.ok ? await res.text() : null;
  if (text === null || mine !== asking) return;
  source.value = text;
  if ([...sample.options].some((o) => o.value === name)) sample.value = name;
  both();
}
sample.addEventListener('change', () => {
  history.replaceState(null, '', `#sample=${sample.value}`);
  take(sample.value);
});

// A link carries the diagram itself, in the part of the address a server is never sent.
const packed = (/** @type {string} */ text) => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unpacked = (/** @type {string} */ code) => new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)));
at('share').addEventListener('click', async () => {
  const shared = at('shared');
  if (source.value.length > tried.link) {
    shared.textContent = 'This diagram is too long for a link to carry. Save the page instead.';
    return;
  }
  history.replaceState(null, '', `#m=${packed(source.value)}`);
  try {
    await navigator.clipboard.writeText(location.href);
    shared.textContent = 'Copied. The link holds the Mermaid itself.';
  } catch {
    shared.textContent = 'The link is in the address bar now: copy it from there.';
  }
  setTimeout(() => (shared.textContent = ''), tried.said);
});

const saved = (/** @type {string} */ text, /** @type {string} */ type, /** @type {string} */ name) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
};
at('save-page').addEventListener('click', () => saved(last.page, 'text/html', 'diagram.html'));
at('save-picture').addEventListener('click', () => saved(last.picture, 'image/svg+xml', 'diagram.svg'));

// In your own colours: the stylesheet pasted is read by the script setup reads a site with, and what it says is shown.
/** A stylesheet read as setup reads a site: the design made from it, and what was found, changed and made, said in `into`. */
function read(/** @type {string} */ css, /** @type {string} */ name, /** @type {string} */ from, /** @type {HTMLElement} */ into) {
  into.replaceChildren();
  try {
    const made = designOf(readingOf([css]), { name, from });
    into.append(el('p', `read ${from}`));
    for (const [label, lines] of [['found', made.said.found], ['changed', made.said.changed], ['made by Merlive', made.said.made]]) for (const line of lines) into.append(el('p', `${label}: ${line}`));
    return made.file.light ? designFrom(made.file) : null;
  } catch (e) {
    into.append(el('p', `Those colours could not be used: ${/** @type {Error} */ (e).message}`));
    return null;
  }
}
at('read').addEventListener('click', () => {
  designs.yours = read(at('sheet').value, 'your', 'the stylesheet you pasted', at('reading'));
  if (!designs.yours) return;
  designPick.querySelector('[value="yours"]').disabled = false;
  designPick.value = 'yours';
  at('design-said').replaceChildren();
  ours();
});
// An example site is read when it is picked, and its stylesheet put where a reader can change it and read it again.
designPick.addEventListener('change', () => {
  const site = sites.find((s) => s.id === designPick.value), said = at('design-said');
  said.replaceChildren();
  if (!site) return;
  designs[site.id] = read(site.css, site.id, `${site.name.toLowerCase()}’s stylesheet`, said);
  at('sheet').value = site.css;
});
designPick.addEventListener('change', both);

// What the address asks for: a sample of the library, or a diagram somebody shared. Else the example in the box.
const asked = new URLSearchParams(location.hash.slice(1));
if (asked.get('m')) {
  try {
    source.value = unpacked(asked.get('m') ?? '');
  } catch {
    // A link cut short in passing: the example already in the box is drawn instead.
  }
  both();
} else if (asked.get('sample')) take(asked.get('sample') ?? '');
else both();
