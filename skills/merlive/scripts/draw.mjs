// Why: what Merlive does with one block of Mermaid (read it, place it, check it, draw it) is decided here once.
// The command asks it and writes files; the website's Try it page asks it in a reader's browser and shows the
// answer. Were the two to decide for themselves they would drift, and the page would compare Mermaid with
// something nobody can install. It reads no disk and goes nowhere, so a browser loads it as it is. Pure.

import { parse } from './parse.mjs';
import { layout } from './layout.mjs';
import { designWith } from './design.mjs';
import { score } from './score.mjs';
import { page, picture } from './render.mjs';
import { layoutSequence, scoreSequence } from './sequence.mjs';
import { sequencePage, sequencePicture } from './sequence-render.mjs';

/**
 * @typedef {{id:string,rule:string,ok:boolean,detail:string}} Check
 * @typedef {{left:string,after:string,facts:string,notes:string[],checks:Check[],pass:boolean,page:()=>string,picture:()=>string}} Drawn
 *   left: why the block is left as Mermaid, as a sentence of its own, or '' when it is drawn;
 *   after: the same, as it follows the block's number and line in the command's words
 */

/** The kinds Merlive draws, as it names them when it leaves a block of another kind. */
export const kinds = 'flowcharts, state, class, entity, requirement, C4, architecture, block and sequence diagrams, mindmaps, kanban boards, timelines and packets';

const nothing = (/** @type {string} */ left, /** @type {string} */ after) => ({ left, after, facts: '', notes: [], checks: [], pass: false, page: () => '', picture: () => '' });

/**
 * One block of Mermaid, read, placed and checked, with its page and its picture to be made when asked for.
 * @param {string} source the Mermaid, as written
 * @param {any} design a design from designFrom()
 * @param {{title?:string,untitled?:string,version?:string}} [about]
 *   title: the heading over the block, which comes before the diagram's own; untitled: what to call one with neither
 * @returns {Drawn}
 */
export function draw(source, design, about = {}) {
  const model = /** @type {any} */ (parse(source));
  // A sequence diagram is read, placed, checked and drawn by its own scripts; from there it goes the same way.
  const seq = model.type === 'sequence' ? model : null;
  // A diagram whose reader left it says why itself: a block diagram whose meaning is in its grid, say.
  if (!seq && model.left) return nothing(model.left, `: ${model.left}`);
  if (!seq && model.type !== 'flowchart') {
    const what = `a ${model.kindOfDiagram || 'blank block'}, and Merlive draws ${kinds} for now`;
    return nothing(`this is ${what}`, ` is ${what}`);
  }
  if (seq ? !seq.participants.length : !model.nodes.length) {
    const what = `no ${seq ? 'participants' : 'boxes'}`;
    return nothing(`it has ${what}`, ` has ${what}`);
  }

  const lay = seq ? layoutSequence(seq) : layout(model);
  // The design, and the nearest of its colours for any class this diagram's author made up.
  const drawnIn = seq ? design : designWith(design, model);
  const result = seq ? scoreSequence(seq, lay, drawnIn) : score(model, lay, drawnIn);
  const crossings = result.checks.find((/** @type {Check} */ c) => c.id === 'P4')?.detail ?? '';
  const facts = seq
    ? `${seq.participants.length} participants, ${seq.items.filter((/** @type {{type:string}} */ i) => i.type === 'message').length} messages, ${design.name} design`
    : `${model.nodes.length} boxes, ${model.edges.length} links, ${crossings}, ${design.name} design`;
  const info = { title: about.title || model.title || about.untitled || 'Diagram', source, version: about.version };
  return {
    left: '',
    after: '',
    facts,
    notes: [...model.warnings, ...lay.warnings],
    checks: result.checks,
    pass: result.pass,
    // Made when asked for: a reader who wants the picture does not wait for the page.
    page: () => (seq ? sequencePage(seq, lay, drawnIn, info) : page(model, lay, drawnIn, info)),
    picture: () => (seq ? sequencePicture(seq, lay, drawnIn, info) : picture(model, lay, drawnIn, info)),
  };
}
