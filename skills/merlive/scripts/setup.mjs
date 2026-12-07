// Why: setup is something Merlive does, not something a person fills in. It reads the project's colours and
// writes the design file itself. This page is what it shows afterwards: the project's own diagram in those
// colours, what was read and what was made up, and every choice there is, each already made and each
// changeable. Nothing on it has to be touched. The few choices that are a matter of taste come first, each
// option saying what it does and which one setup made; colours and the rest are folded away under them.
// Served by the command (--setup --open) it saves each choice as it is made and has a Done to press; opened
// as a file it can save nothing, and says how to be served. Pure: a model, a layout and a design in, a
// string out.

import { looksOf } from './design.mjs';
import { draw, inside, kindName, kindsIn, rulesFor, variables } from './render.mjs';

const esc = (/** @type {unknown} */ s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The diagram shown when a project has no flowchart of its own yet. */
export const sample = `flowchart TD
  A([Request comes in]) --> B[Check the details]
  B --> C{All there?}
  C -->|Yes| D[Do the work]
  C -->|No| E[Ask for what is missing]
  E --> B
  D --> F([Done])
  class E rework`;

// ms after a choice before it is sent to be saved: a colour dragged across the picker is one save, not fifty.
const saveAfter = 250;

// The page is Merlive's own, so it wears Merlive's own look whatever the reader's system is set to: paper and
// ink, one marigold, square corners. The same values as the site's, so the two read as one hand. Only the
// diagram on it is in the project's colours.
const own = {
  paper: '#ffffff',
  ink: '#000000',
  quiet: '#525252', // 7.8:1 on paper
  rule: '#cfcfcf',
  wash: '#f4f4f4',
  mark: '#ffc400', // black on it is 13:1; it is never put under white words
  page: 1240, // px the page is wide at most
  beside: 960, // px wide from which the diagram stands beside the choices and stays in view
  top: 68, // px the bar at the top is tall, which is where the diagram stops under it
  // A diagram taller than it is wide has its light and dark looks side by side, so both are seen at once.
};

// Merlive's mark: two boxes, the line between them, and the dot that walks it.
const mark = '<svg class="mark" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="0" width="14" height="7"/><rect x="11" y="7" width="2" height="10"/><rect x="5" y="17" width="14" height="7"/><circle cx="12" cy="12" r="3.5"/></svg>';

// px a second the dot walks the main path at on this page: the live page's own pace, so what is shown is what is made.
const pace = 110;

const colourNames = { bg: 'Page', node: 'Box', stroke: 'Box edge', text: 'Words', muted: 'Quiet words', edge: 'Lines', accent: 'Accent' };

/**
 * Handed to the page as source and run there, after the colour sums of design.mjs, which it uses by name.
 * @param {any} state the design, as the settings file holds it
 * @param {string[]} kinds
 * @param {{save:string,done:string,wait:number}|null} live where to send the settings and that it is done, when the command is serving the page
 * @param {{lines:string[],pace:number}} walk the lines of the main path, in order, and how fast a dot walks them
 */
export function setupRuntime(state, kinds, live, walk) {
  /* global colourChecks, kindFill, mix, onAccent */
  const byId = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
  const ruleNames = { D1: 'Words and lines can be read', D2: 'Kinds of box can be told apart' };
  // Movement is shown, not described: a dot walks the main path of each diagram, round and round, as it would
  // on a live page when a reader presses play. A reader who has asked for less motion sees it stand still.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const walkers = [.../** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.mv-look'))].map((look) => {
    const paths = /** @type {SVGPathElement[]} */ (walk.lines.map((id) => look.querySelector(`[data-edge="${CSS.escape(id)}"] .mv-line`)).filter(Boolean));
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '6');
    dot.setAttribute('class', 'mv-walker');
    look.querySelector('svg')?.appendChild(dot);
    const lengths = paths.map((p) => p.getTotalLength());
    return { paths, dot, lengths, total: lengths.reduce((a, b) => a + b, 0) };
  });
  let gone = 0, last = 0, walking = false;
  const stride = (/** @type {number} */ now) => {
    gone += last ? (Math.min(now - last, 64) / 1000) * walk.pace : 0;
    last = now;
    for (const w of walkers) {
      if (!w.total) continue;
      let left = gone % w.total, i = 0;
      while (left > w.lengths[i]) left -= w.lengths[i++];
      const at = w.paths[i].getPointAtLength(left);
      w.dot.setAttribute('cx', String(at.x));
      w.dot.setAttribute('cy', String(at.y));
    }
    walking = state.motion !== 'none' && state.output.format !== 'svg' && !calm;
    if (walking) requestAnimationFrame(stride);
    else last = 0;
  };
  // What each of the three things made is, said under the diagram as it is chosen.
  const made = {
    html: 'A live page is made: one .html file. A reader picks boxes on it and walks through its steps, as sketched under the diagram.',
    svg: 'A still picture is made: one .svg file. Nothing to press on it, and nothing moves.',
    both: 'Both are made: the live page (.html) and the still picture (.svg), side by side in the folder.',
  };
  const paint = () => {
    // A still picture carries nothing under it and does not move, so neither is shown for one.
    const page = state.output.format !== 'svg';
    document.querySelectorAll('.carries').forEach((c) => {
      /** @type {HTMLElement} */ (c).hidden = !page;
      for (const part of ['steps', 'legend', 'source']) {
        const el = /** @type {HTMLElement|null} */ (c.querySelector(`.c-${part}`));
        if (el) el.hidden = !state.output[part];
      }
      const play = /** @type {HTMLElement|null} */ (c.querySelector('.c-play'));
      if (play) play.hidden = state.motion === 'none';
    });
    byId('made').textContent = made[/** @type {'html'|'svg'|'both'} */ (state.output.format)];
    for (const mode of ['light', 'dark']) {
      const el = /** @type {HTMLElement|null} */ (document.querySelector(`.mv-look[data-look="${mode}"]`)), p = state[mode];
      if (!el || !p) continue;
      for (const k of ['bg', 'node', 'stroke', 'text', 'muted', 'edge', 'accent']) el.style.setProperty(`--mv-${k}`, p[k]);
      for (const k of kinds) {
        el.style.setProperty(`--mv-k-${k}`, p.kinds[k] || p.stroke);
        // @ts-expect-error kindFill comes from the sums written into the page before this
        el.style.setProperty(`--mv-kf-${k}`, kindFill(p, k));
      }
      // What is made from the palette is made again as it changes.
      // @ts-expect-error onAccent comes from the sums written into the page before this
      el.style.setProperty('--mv-on-accent', onAccent(p));
      // @ts-expect-error mix comes from the sums written into the page before this
      el.style.setProperty('--mv-dot', mix(p.text, p.bg, 0.12));
      // @ts-expect-error mix comes from the sums written into the page before this
      el.style.setProperty('--mv-group', mix(p.text, p.bg, 0.035));
      el.classList.toggle('mv-flat', state.depth === 'flat');
      el.classList.toggle('mv-plain', state.ground === 'plain');
      el.classList.toggle('mv-lively', state.motion === 'lively' && page);
      el.hidden = !(state.modes === 'both' || state.modes === mode);
    }
    for (const w of walkers) w.dot.style.display = state.motion === 'none' || !page || !w.total ? 'none' : '';
    if (!walking) requestAnimationFrame(stride);
    document.querySelectorAll('rect.mv-shape:not(.mv-pill)').forEach((r) => r.setAttribute('rx', String(Math.min(state.radius, Number(r.getAttribute('height')) / 2))));
    byId('radius-now').textContent = `${state.radius}px`;

    const rules = byId('rules');
    rules.textContent = '';
    // @ts-expect-error colourChecks comes from the sums written into the page before this
    for (const c of colourChecks(state, kinds)) {
      const li = document.createElement('li');
      li.className = c.broken.length ? 'no' : 'yes';
      li.textContent = `${c.broken.length ? 'Not yet' : 'Passes'}: ${ruleNames[/** @type {'D1'|'D2'} */ (c.id)]}`;
      if (c.broken.length) {
        const why = document.createElement('ul');
        for (const line of c.broken) why.appendChild(document.createElement('li')).textContent = line;
        li.appendChild(why);
      }
      rules.appendChild(li);
    }
    /** @type {HTMLTextAreaElement} */ (byId('settings')).value = JSON.stringify(state, null, 2);
  };
  // Served by the command, a choice is saved a moment after it is made: a colour dragged across is one save.
  let timer = 0;
  const tell = (/** @type {string} */ words, bad = false) => {
    byId('saved').textContent = words;
    byId('saved').classList.toggle('no', bad);
  };
  const send = (/** @type {string} */ to) => fetch(to, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(state) });
  const save = () => {
    if (!live) return;
    clearTimeout(timer);
    tell('Saving…');
    timer = window.setTimeout(() => {
      send(live.save).then(async (res) => (res.ok ? tell('Saved to merlive.design.json') : tell(`Not saved: ${(await res.json()).error}`, true)), () => tell('Not saved: the command that served this page has ended. Run it again to go on choosing.', true));
    }, live.wait);
  };

  document.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', () => {
      const { name, id, type, value, checked, dataset } = input;
      if (type === 'radio' && name === 'format') state.output.format = value;
      else if (type === 'radio') state[name] = value;
      else if (type === 'checkbox') state.output[id] = checked;
      else if (type === 'range') state.radius = Number(value);
      else if (type === 'color' && dataset.kind) state[dataset.look ?? 'light'].kinds[dataset.kind] = value;
      else if (type === 'color') state[dataset.look ?? 'light'][dataset.key ?? 'bg'] = value;
      paint();
      save();
    });
  });
  if (live) {
    byId('done').addEventListener('click', () => {
      clearTimeout(timer);
      // What was last chosen goes with it, in case Done was pressed before it was sent.
      send(live.save).then(() => send(live.done)).then(() => {
        tell('Done. Your agent carries on from here: this tab can be closed.');
        byId('done').hidden = true;
        document.querySelectorAll('input').forEach((i) => (i.disabled = true));
      }, () => tell('The command that served this page has already ended. What you chose before then is saved.', true));
    });
  }
  byId('copy').addEventListener('click', () => {
    const box = /** @type {HTMLTextAreaElement} */ (byId('settings'));
    const done = () => (byId('copy').textContent = 'Copied');
    // Some places a page is opened in will not let it write to the clipboard; the words are then selected.
    navigator.clipboard.writeText(box.value).then(done, () => box.select());
  });
  paint();
}

/**
 * @param {object} about
 * @param {import('./parse.mjs').Model} about.model the diagram shown: the project's own, or the sample
 * @param {import('./layout.mjs').Layout} about.lay
 * @param {import('./design.mjs').Design} about.design
 * @param {{found:string[],changed:string[],made:string[]}} about.said what setup read, put right and made up
 * @param {string} about.sums the source of design.mjs, so the page checks colours with the command's own sums
 * @param {boolean} about.wrote whether setup has just written the design file
 * @param {{save:string,done:string}} [about.live] the command is serving the page: where it saves, and where it says it is done
 */
export function setupPage({ model, lay, design, said, sums, wrote, live }) {
  const kinds = [...new Set([...kindsIn(model), ...Object.keys(design.light.kinds)])];
  const palettes = /** @type {['light'|'dark', import('./design.mjs').Palette][]} */ ([['light', design.light], ['dark', design.dark]]).filter(([, p]) => p);
  const shown = new Set(looksOf(design).map(([mode]) => mode));
  /** @type {Record<string, unknown>} */
  const state = { name: design.name, modes: design.modes, motion: design.motion, depth: design.depth, ground: design.ground, radius: design.radius, font: design.font, mono: design.mono, weight: design.weight, output: design.output, light: design.light };
  if (design.from) state.from = design.from;
  if (design.dark) state.dark = design.dark;

  // One option of a choice: what it is called, what it does, and whether it is the one setup made.
  // Depth and the ground change little on a diagram at this size, so their tiles carry a picture of what they do.
  const radio = (/** @type {string} */ name, /** @type {string} */ value, /** @type {string} */ words, /** @type {string} */ now, see = '') => {
    const [title, does = ''] = words.split(': ');
    return `<label class="tile"><input type="radio" name="${name}" value="${value}"${value === now ? ' checked' : ''}><span><strong>${esc(title)}</strong>${does ? `<small>${esc(does[0].toUpperCase() + does.slice(1))}</small>` : ''}${value === now ? '<em class="was">Setup’s choice</em>' : ''}</span>${see ? `<i class="see see-${see}" aria-hidden="true"><b></b></i>` : ''}</label>`;
  };
  // Where the colours came from, in words: "." is this folder, which says nothing to a person.
  const readFrom = !design.from ? '' : /^https?:/.test(design.from) ? ` from ${esc(design.from)}` : design.from === '.' ? ' from this project’s own stylesheets' : ` from ${esc(design.from)}, in this project`;
  const tick = (/** @type {'steps'|'legend'|'source'} */ id, /** @type {string} */ words) => `<label><input type="checkbox" id="${id}"${design.output[id] ? ' checked' : ''}> ${esc(words)}</label>`;
  const list = (/** @type {string} */ title, /** @type {string[]} */ lines) => (lines.length ? `<li><strong>${title}</strong><ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></li>` : '');
  const read = [list('Found on your site', said.found), list('Put right, so it can be read', said.changed), list('Made by Merlive, because a site has no such thing', said.made)].join('');
  // Nothing read is said too, with why, where an empty list said nothing.
  const reading = read
    ? `<ul>\n${read}\n</ul>`
    : design.from
      ? '<p>Nothing was read this time: this project already had its settings, so they were left as they are. To read the colours again and start over, run <code>node merlive.mjs --setup --force</code>.</p>'
      : '<p>No stylesheet with colours was found in this project, so its diagrams are in Merlive’s own look. To use a site’s colours, run <code>node merlive.mjs --setup --from https://your.site</code>.</p>';
  // The lines of the main path, in the order a reader walks them.
  const walk = { lines: lay.spine.slice(1).flatMap((to, i) => model.edges.filter((e) => e.from === lay.spine[i] && e.to === to).slice(0, 1).map((e) => e.id)), pace };
  const swatches = palettes.map(([mode, p]) => `<fieldset><legend>${mode === 'light' && palettes.length === 1 ? 'Colours' : `${mode === 'light' ? 'Light' : 'Dark'} colours`}</legend><div class="grid">
${Object.entries(colourNames).map(([key, words]) => `<label><input type="color" data-look="${mode}" data-key="${key}" value="${/** @type {Record<string,string>} */ (/** @type {unknown} */ (p))[key]}"> ${words}</label>`).join('\n')}
${Object.entries(p.kinds).map(([k, c]) => `<label><input type="color" data-look="${mode}" data-kind="${esc(k)}" value="${c}"> ${esc(kindName(k))}</label>`).join('\n')}
</div></fieldset>`).join('\n');
  // Drawn with its shadow, so that it can be switched off and on as the page is used. The dots are laid behind
  // the whole frame at their real size, as a live page lays them: drawn in the diagram they shrink with it,
  // and at half size a faint dot is not seen at all.
  const whole = { ...design, depth: /** @type {const} */ ('soft'), ground: /** @type {const} */ ('plain') };
  // What a live page carries under its diagram, sketched: it is there to be seen come and go, not pressed.
  const legend = kindsIn(model).map((k) => `<span><i style="border-color:var(--mv-k-${esc(k)})"></i>${esc(kindName(k))}</span>`).join('');
  const carries = `<div class="carries" aria-hidden="true"><div class="c-steps"><span>Step 1 of 3</span><b>Previous</b><b class="c-play">Play this path</b><b class="on">Next</b></div>${legend ? `<div class="c-legend">${legend}</div>` : ''}<div class="c-source">▸ The Mermaid it was drawn from</div></div>`;
  const looks = palettes.map(([mode, p]) => `<figure class="mv-look" data-look="${mode}" style="${variables(p, kinds)}"${shown.has(mode) ? '' : ' hidden'}>
<figcaption>${mode === 'light' && palettes.length === 1 ? 'Your diagram' : mode === 'light' ? 'Light' : 'Dark'}</figcaption>
<svg class="mv-svg" viewBox="0 0 ${lay.width} ${lay.height}" style="width:${lay.width}px" role="img" aria-label="The diagram in ${mode}">${inside(model, lay, whole, false, `-${mode}`)}</svg>
${carries}
</figure>`).join('\n');
  const lead = wrote
    ? 'Merlive read your site, made these settings from it and saved them as <code>merlive.design.json</code>. Every diagram in this project is now drawn this way. Nothing on this page needs doing.'
    : 'These are the settings every diagram in this project is drawn with. Nothing on this page needs doing.';
  const how = live
    ? 'If you would like something different, choose it below: the diagram changes as you do, and each choice is saved at once. Press Done when it looks right.'
    : 'This page was opened as a file, so it can show a choice but not save it. To choose here and have it saved, ask your agent to open setup in the browser, or run <code>node merlive.mjs --setup --open</code>. Or say what you want to your agent in your own words ("dark only", "no steps", "make the accent our blue").';
  const bar = `<header class="top"><div><span class="brand">${mark}<span>Mer<span class="live">live</span></span><small>setup</small></span>${live ? '<span id="saved" role="status">Saved to merlive.design.json</span><button type="button" id="done">Done</button>' : '<span id="saved" hidden></span>'}</div></header>`;
  const settings = `<p>This is <code>merlive.design.json</code> as the choices above make it.${live ? '' : ' Copy it and give it to your agent to save, only if you changed something.'}</p>
<textarea id="settings" readonly aria-label="The settings file"></textarea>
<button type="button" id="copy">Copy settings</button>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Merlive setup</title>
<style>
:root{color-scheme:light;--paper:${own.paper};--ink:${own.ink};--quiet:${own.quiet};--rule:${own.rule};--wash:${own.wash};--mark:${own.mark}}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 "Atkinson Hyperlegible Next","Atkinson Hyperlegible",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.top{position:sticky;top:0;z-index:2;background:var(--paper);border-bottom:3px solid var(--ink)}
.top>div{max-width:${own.page}px;margin:0 auto;padding:0 24px;min-height:${own.top - 3}px;display:flex;align-items:center;gap:16px}
.brand{display:inline-flex;align-items:center;gap:10px;font-size:20px;font-weight:800;letter-spacing:-.02em}
.mark{flex:none;fill:var(--ink)}
.mark circle{fill:var(--mark)}
.brand .live{text-decoration:underline;text-decoration-color:var(--mark);text-decoration-thickness:.17em;text-underline-offset:.06em;text-decoration-skip-ink:none}
.brand small{font-size:15px;font-weight:400;letter-spacing:0;color:var(--quiet);border-left:1px solid var(--rule);padding-left:12px;margin-left:2px}
#saved{margin-left:auto;font-size:14px;color:var(--quiet);text-align:right}
#saved.no{color:var(--ink);font-weight:700}
main{max-width:${own.page}px;margin:0 auto;padding:40px 24px 72px;display:grid;gap:32px}
.intro{display:grid;gap:10px}
h1{font-size:clamp(28px,4vw,40px);line-height:1.1;font-weight:800;letter-spacing:-.01em;margin:0;text-wrap:balance}
h2{font-size:22px;line-height:1.2;font-weight:800;letter-spacing:-.01em;margin:0}
p{margin:0;max-width:68ch}
.intro p+p,.about{color:var(--quiet)}
ul{margin:0;padding-left:20px}
code{font-family:"Atkinson Hyperlegible Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9em;background:var(--wash);padding:1px 5px}
.looks{display:grid;gap:12px}
.mv-look{margin:0;padding:16px;background:var(--mv-bg);color:var(--mv-text);overflow-x:auto;border:1px solid var(--rule)}
.mv-look[hidden]{display:none}
.mv-look:not(.mv-plain){background-image:radial-gradient(var(--mv-dot) 1px,transparent 1.3px);background-size:${draw.dots}px ${draw.dots}px}
.carries{display:grid;gap:8px;margin-top:12px;padding-top:10px;border-top:1px solid var(--mv-stroke);font-size:12px;color:var(--mv-muted)}
.carries[hidden],.carries [hidden]{display:none}
.c-steps{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.c-steps span{margin-right:auto;color:var(--mv-text);font-weight:600}
.c-steps b{font-weight:600;padding:3px 8px;border:1px solid var(--mv-stroke);border-radius:6px;background:var(--mv-node);color:var(--mv-text)}
.c-steps b.on{background:var(--mv-accent);border-color:var(--mv-accent);color:var(--mv-on-accent)}
.c-legend{display:flex;flex-wrap:wrap;gap:4px 12px}
.c-legend span{display:inline-flex;align-items:center;gap:6px}
.c-legend i{width:14px;height:10px;border:2px solid;border-radius:3px}
.made{font-size:14px;color:var(--quiet);margin-top:12px}
.mv-look figcaption{color:var(--mv-muted);font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px}
.mv-svg{display:block;max-width:100%;height:auto;margin:0 auto}
.side,form,details>.inner{display:grid;gap:28px;min-width:0}
#taste>div{display:grid;gap:6px}
fieldset{border:0;padding:0;margin:0;min-width:0}
legend{display:block;width:100%;padding:12px 0 0;border-top:1px solid var(--ink);font-weight:700;font-size:17px}
.about{font-size:15px;margin-top:2px}
.row{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px 14px;margin-top:8px}
label{display:inline-flex;align-items:center;gap:8px;min-height:32px}
input{accent-color:var(--ink)}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px}
.tile{align-items:flex-start;gap:10px;padding:12px 14px;border:1px solid var(--rule);cursor:pointer}
.tile:hover{border-color:var(--ink)}
.tile:has(input:checked){border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.tile:has(input:focus-visible){outline:3px solid var(--ink);outline-offset:2px}
.tile input{margin:4px 0 0;flex:none}
.tile span{display:grid;gap:2px}
.tile small{color:var(--quiet);font-size:14px;line-height:1.4}
.see{flex:none;margin-left:auto;width:64px;height:48px;display:grid;place-items:center;border:1px solid var(--rule);background:var(--paper)}
.see b{width:34px;height:22px;border:1px solid var(--quiet);background:var(--paper)}
.see-soft b{box-shadow:0 4px 7px rgba(0,0,0,.28)}
.see-dots{background-image:radial-gradient(var(--quiet) 1px,transparent 1.4px);background-size:8px 8px;background-position:3px 3px}
.was{justify-self:start;margin-top:6px;padding:1px 6px;background:var(--mark);color:#000;font-style:normal;font-weight:700;font-size:11px;letter-spacing:.05em;text-transform:uppercase}
details{border-top:1px solid var(--ink)}
details>summary{padding:12px 0;font-weight:700;font-size:17px;cursor:pointer}
details[open]>summary{margin-bottom:8px}
details>ul,details>p,details>form,details>.inner{padding-bottom:16px}
details>.inner{margin-top:28px}
input[type=color]{width:34px;height:28px;padding:0;border:1px solid var(--ink);background:none}
#rules{list-style:none;padding:0;display:grid;gap:6px;margin-top:10px}
#rules>li.yes::before{content:"✓ "}
#rules>li.no::before{content:"✗ "}
#rules>li.no{font-weight:700}
#rules ul{font-weight:400}
section{display:grid;gap:10px}
section h2{font-size:17px;letter-spacing:0;padding-top:12px;border-top:1px solid var(--ink)}
textarea{width:100%;height:180px;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;border:1px solid var(--rule);padding:10px;background:var(--wash);color:var(--ink)}
button{font:inherit;font-weight:700;padding:8px 18px;border:2px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer;min-height:40px;justify-self:start}
button:hover{background:var(--ink);color:var(--paper)}
#done{background:var(--mark);min-width:96px}
#done:hover{background:var(--ink)}
:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
@media (min-width:${own.beside}px){
main{grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:40px 48px;align-items:start}
.intro{grid-column:1/-1}
.stage{position:sticky;top:${own.top + 24}px;max-height:calc(100vh - ${own.top + 48}px);overflow:auto}
.looks.tall{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.stage .mv-svg{max-height:calc(100vh - ${own.top + 260}px)}
}
@media (max-width:520px){.brand small{display:none}.top>div,main{padding-left:16px;padding-right:16px}}
${rulesFor(whole, kinds)}
.mv-walker{fill:var(--mv-accent);stroke:var(--mv-bg);stroke-width:2;pointer-events:none}
@keyframes mv-flow{to{stroke-dashoffset:-13}}
.mv-lively .mv-main .mv-line{stroke-dasharray:7 6;animation:mv-flow .9s linear infinite}
@media (prefers-reduced-motion:reduce){.mv-lively .mv-main .mv-line{animation:none}}
.mv-flat .mv-node{filter:none}
.mv-plain .mv-ground{display:none}
</style>
</head>
<body>
${bar}
<main>
<div class="intro">
<h1>Your diagrams, in your colours</h1>
<p>${lead}</p>
<p>${how}</p>
</div>
<div class="stage">
<div class="looks${lay.height > lay.width ? ' tall' : ''}">
${looks}
</div>
<p class="made" id="made"></p>
</div>
<div class="side">
<form id="taste" onsubmit="return false">
<div><h2>What is yours to choose</h2>
<p class="about">Colours are read from your site. These are taste: each is already chosen, and the diagram shows what a change does.</p></div>
<fieldset><legend>Light and dark</legend><div class="tiles">
${design.dark ? [radio('modes', 'both', 'Both: follow the reader\'s system', design.modes), radio('modes', 'light', 'Light only: whatever the reader\'s system is set to', design.modes), radio('modes', 'dark', 'Dark only: whatever the reader\'s system is set to', design.modes)].join('\n') : `${radio('modes', 'light', 'One look, as your site has', 'light')}<span>Your site has one look, so its diagrams have one too.</span>`}
</div></fieldset>
<fieldset><legend>Movement</legend><p class="about">What moves on a live page when a reader presses play. The diagram here plays it round and round, so you can see.</p><div class="tiles">
${radio('motion', 'none', 'None: nothing moves', design.motion)}
${radio('motion', 'calm', 'Calm: one dot follows a path, when the reader presses play', design.motion)}
${radio('motion', 'lively', 'Lively: the path flows too', design.motion)}
</div></fieldset>
<fieldset><legend>What is made for each diagram</legend><p class="about">A live page carries steps, a legend and its source under the diagram; a still picture is the diagram alone.</p><div class="tiles">
${radio('format', 'html', 'A live page: one file a reader can pick boxes on and walk through', design.output.format)}
${radio('format', 'svg', 'A still picture: for wikis and anywhere a page cannot go', design.output.format)}
${radio('format', 'both', 'Both: the page and the picture, side by side in the folder', design.output.format)}
</div></fieldset>
<fieldset><legend>Depth</legend><div class="tiles">
${radio('depth', 'flat', 'Flat: boxes lie on the page', design.depth, 'flat')}
${radio('depth', 'soft', 'Soft: a shadow lifts them off it', design.depth, 'soft')}
</div></fieldset>
<fieldset><legend>Behind the boxes</legend><p class="about">What the space around a diagram’s boxes is filled with.</p><div class="tiles">
${radio('ground', 'plain', 'Plain: nothing, only the page’s own colour', design.ground, 'plain')}
${radio('ground', 'dots', 'Dotted: a faint grid of dots, like squared paper', design.ground, 'dots')}
</div></fieldset>
</form>
<div>
<details id="read"><summary>What Merlive read${read ? readFrom : ''}</summary>
${reading}
</details>
<details id="finer"><summary>Finer things: what a page carries, the corner of a box, each colour, and the settings file</summary>
<form id="choices" onsubmit="return false">
<fieldset><legend>What a live page carries</legend><div class="row">
${tick('steps', 'Steps to walk through, when the diagram has them')}
${tick('legend', 'A legend of the kinds of box')}
${tick('source', 'The Mermaid it was drawn from')}
</div></fieldset>
<fieldset><legend>Corner of a box</legend><div class="row">
<label><input type="range" id="radius" min="0" max="24" step="1" value="${Math.min(24, design.radius)}"> <span id="radius-now"></span></label>
</div></fieldset>
${swatches}
</form>
<div class="inner">
<section><h2>The two colour rules</h2><ul id="rules"></ul></section>
<section><h2>Settings</h2>
${settings}
</section>
</div>
</details>
</div>
</div>
</main>
<script>
${sums.replace(/^export /gm, '')}
(${setupRuntime.toString()})(${JSON.stringify(state).replace(/</g, '\\u003c')}, ${JSON.stringify(kinds)}, ${live ? JSON.stringify({ ...live, wait: saveAfter }) : 'null'}, ${JSON.stringify(walk).replace(/</g, '\\u003c')});
</script>
</body>
</html>
`;
}
