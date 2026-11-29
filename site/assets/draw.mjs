// Why: the page that draws Mermaid both ways must draw what the command draws, or the comparison is with
// something nobody can install. The command's own file reads the disk, so a browser cannot load it; this is the
// part of it that decides (read, place, check, draw), given the skill's pure scripts to decide with. The tests
// hold what it makes to what the command writes. It names no file of its own: the site's builder gives it the
// scripts in Node, and the page gives it the same scripts as the browser loaded them.

/**
 * @typedef {{id:string,rule:string,ok:boolean,detail:string}} Check
 * @typedef {{left:string,facts:string,notes:string[],checks:Check[],pass:boolean,page:()=>string,picture:()=>string}} Drawn
 * @typedef {Record<'parse'|'layout'|'designWith'|'score'|'page'|'picture'|'layoutSequence'|'scoreSequence'|'sequencePage'|'sequencePicture', Function>} Scripts
 */

/** What is said of a block Merlive leaves, in the command's own words, less the block's number. */
const kinds = 'flowcharts, state, class, entity, requirement, C4, architecture, block and sequence diagrams, mindmaps, kanban boards, timelines and packets';

/**
 * One block of Mermaid, drawn as the command would draw it.
 * @param {Scripts} scripts the skill's own: parse.mjs, layout.mjs, design.mjs, score.mjs, render.mjs, sequence.mjs, sequence-render.mjs
 * @returns {(source:string, design:any, about?:{title?:string,untitled?:string,version?:string}) => Drawn}
 *   title: the heading over the block, which comes before the diagram's own; untitled: what to call one with neither
 */
export function drawer(scripts) {
  const { parse, layout, designWith, score, page, picture, layoutSequence, scoreSequence, sequencePage, sequencePicture } = scripts;
  const nothing = (/** @type {string} */ left) => ({ left, facts: '', notes: [], checks: [], pass: false, page: () => '', picture: () => '' });

  return function draw(source, design, about = {}) {
    const model = parse(source);
    // A sequence diagram is read, placed, checked and drawn by its own scripts; from there it goes the same way.
    const seq = model.type === 'sequence' ? model : null;
    if (!seq && model.left) return nothing(model.left);
    if (!seq && model.type !== 'flowchart') return nothing(`this is a ${model.kindOfDiagram || 'blank block'}, and Merlive draws ${kinds} for now`);
    if (seq ? !seq.participants.length : !model.nodes.length) return nothing(`it has no ${seq ? 'participants' : 'boxes'}`);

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
      facts,
      notes: [...model.warnings, ...lay.warnings],
      checks: result.checks,
      pass: result.pass,
      // Made when asked for: a reader who wants the picture does not wait for the page.
      page: () => (seq ? sequencePage(seq, lay, drawnIn, info) : page(model, lay, drawnIn, info)),
      picture: () => (seq ? sequencePicture(seq, lay, drawnIn, info) : picture(model, lay, drawnIn, info)),
    };
  };
}
