// Why: Mermaid has 53 names for the shape of a box. An author who wrote one said something with it, and 21 of
// them were read here as a plain box. These hold each name to its drawing, from the text to the picture.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parse } from '../skills/merlive/scripts/parse.mjs';
import { layout } from '../skills/merlive/scripts/layout.mjs';
import { score } from '../skills/merlive/scripts/score.mjs';
import { builtIn } from '../skills/merlive/scripts/design.mjs';
import { picture } from '../skills/merlive/scripts/render.mjs';
import { iconFor } from '../skills/merlive/scripts/icons.mjs';

const one = (/** @type {string} */ name) => parse(`flowchart TD\nA@{ shape: ${name}, label: "Words" } --> B[Next]`).nodes[0];

describe('the newer shapes: every name Mermaid gives one', () => {
  const names = {
    display: ['curv-trap', 'curved-trapezoid', 'display'],
    limit: ['notch-pent', 'loop-limit', 'notched-pentagon'],
    tape: ['flag', 'paper-tape'],
    store: ['bow-rect', 'bow-tie-rectangle', 'stored-data'],
    datastore: ['datastore', 'data-store'],
    folder: ['folder'],
    bucket: ['bucket'],
    cloud: ['cloud'],
    bang: ['bang'],
    tagged: ['tag-rect', 'tag-proc', 'tagged-process', 'tagged-rectangle'],
    browser: ['browser'],
    console: ['console'],
    text: ['text'],
    brace: ['brace', 'brace-l', 'comment'],
    'brace-right': ['brace-r'],
    braces: ['braces'],
  };
  it('is read as the shape it names', () => {
    for (const [shape, written] of Object.entries(names)) for (const name of written) assert.equal(one(name).shape, shape, name);
  });

  it('keeps a store of either kind among the data, as a cylinder is', () => {
    assert.equal(one('bow-rect').kind, 'data');
    assert.equal(one('datastore').kind, 'data');
  });

  it('reads a bolt, an hourglass and a person as a box that carries a drawing of what it is', () => {
    for (const [name, icon] of [['bolt', 'bolt'], ['com-link', 'bolt'], ['lightning-bolt', 'bolt'], ['hourglass', 'hourglass'], ['collate', 'hourglass'], ['person', 'user']]) {
      const n = one(name);
      assert.deepEqual([n.shape, n.icon], ['box', icon], name);
    }
    assert.equal(iconFor('hourglass')?.name, 'hourglass');
  });

  it('leaves an icon the author chose for such a box as it is', () => {
    assert.equal(parse('flowchart TD\nA@{ shape: bolt, icon: "fa:fa-truck", label: "Sent" }').nodes[0].icon, iconFor('truck')?.name);
  });
});

describe('the newer shapes: drawn', () => {
  const every = ['curv-trap', 'notch-pent', 'flag', 'bow-rect', 'datastore', 'folder', 'bucket', 'cloud', 'bang', 'tag-rect', 'browser', 'console', 'text', 'brace', 'brace-r', 'braces', 'bolt', 'hourglass', 'person'];
  const model = parse(`flowchart TD\n${every.map((name, i) => `n${i}@{ shape: ${name}, label: "${name}" }`).join('\n')}\n${every.slice(1).map((_, i) => `n${i} --> n${i + 1}`).join('\n')}`);
  const lay = layout(model);

  it('passes every placement rule with all of them in one flow', () => {
    assert.deepEqual(score(model, lay, builtIn).checks.filter((c) => !c.ok).map((c) => `${c.id} ${c.detail}`), []);
  });

  it('marks a box with no outline, so no shadow is thrown by words alone', () => {
    const svg = picture(model, lay, builtIn, { title: 't' });
    assert.equal(svg.split('data-bare').length - 1, 4 + 1, 'four boxes, and the rule that names them');
    assert.match(svg, /\.mv-node \.mv-unboxed\{fill:transparent;stroke:none\}/);
    assert.match(svg, /\.mv-node \.mv-open\{stroke:none\}/);
    assert.match(svg, /\.mv-node\[data-bare\]\{filter:none\}/);
  });
});

describe('a mindmap', () => {
  it('draws a bang as a burst and a cloud as a cloud, now that there is a drawing for each', () => {
    const m = parse('mindmap\n  root((Centre))\n    a))Loud((\n    b)Soft(');
    assert.deepEqual(m.nodes.slice(1).map((n) => n.shape), ['bang', 'cloud']);
    assert.ok(!m.nodes.some((n) => n.heavy || n.dashed));
  });
});
