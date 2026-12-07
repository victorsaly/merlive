// Why: the accent is a colour picked to stand out on the page, and words were then set on it in the page's own
// colour, whatever that came to. A site's marigold under white words is 3.2 to 1. What is written on the accent
// is now worked out from it, and held to the same 4.5 as any other words.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { builtIn, colourChecks, colourLimits, contrast, designFrom, onAccent } from '../skills/merlive/scripts/design.mjs';
import { parse } from '../skills/merlive/scripts/parse.mjs';
import { layout } from '../skills/merlive/scripts/layout.mjs';
import { page, variables } from '../skills/merlive/scripts/render.mjs';
import { layoutSequence, parseSequence } from '../skills/merlive/scripts/sequence.mjs';
import { sequencePage } from '../skills/merlive/scripts/sequence-render.mjs';

const marigold = designFrom({ light: { bg: '#ffffff', text: '#000000', accent: '#b38900' } });

describe('words on the accent', () => {
  it('are the page’s colour or the words’ colour, whichever reads better on it', () => {
    assert.equal(onAccent(marigold.light), '#000000', 'white on this marigold is 3.2 to 1, black is 6.6');
    assert.equal(onAccent({ ...marigold.light, accent: '#0a3d91' }), '#ffffff');
  });

  it('are black or white when neither of the page’s two can be read on it', () => {
    // A soft page and soft words, with an accent half-way between them.
    const soft = { ...builtIn.light, bg: '#d9d9d9', text: '#4a4a4a', accent: '#8c8c8c' };
    const on = onAccent(soft);
    assert.ok(['#000000', '#ffffff'].includes(on));
    assert.ok(contrast(on, soft.accent) >= colourLimits.text);
  });

  it('can always be read: 4.5 to 1 or more, for any accent on any page', () => {
    for (const accent of ['#000000', '#ffffff', '#777777', '#ff0000', '#00ff00', '#0000ff', '#ffc400', '#b38900', '#808080'])
      for (const [bg, text] of [['#ffffff', '#000000'], ['#1c1c1c', '#e6e6e6'], ['#eff6f5', '#0f2f2d'], ['#777777', '#888888']])
        assert.ok(contrast(onAccent({ ...builtIn.light, bg, text, accent }), accent) >= colourLimits.text, `${accent} on ${bg}`);
  });

  it('is a variable every drawing carries, and what the Next button and a step’s number are written in', () => {
    assert.match(variables(marigold.light, []), /--mv-on-accent:#000000/);
    const model = parse('flowchart TD\nA --> B\n%% step: One | A>B');
    const flow = page(model, layout(model), marigold, { title: 't', source: '', version: '0' });
    assert.match(flow, /button\.mv-main\{[^}]*color:var\(--mv-on-accent\)/);
    assert.match(flow, /\.mv-seq text\{[^}]*fill:var\(--mv-on-accent\)/);
    const calls = parseSequence('sequenceDiagram\nA->>B: hello');
    const seq = sequencePage(calls, layoutSequence(calls), marigold, { title: 't', source: '', version: '0' });
    assert.match(seq, /button\.mv-main\{[^}]*color:var\(--mv-on-accent\)/);
    assert.match(seq, /\.mv-on \.mv-num text,\.mv-sel \.mv-num text\{fill:var\(--mv-on-accent\)\}/);
  });

  it('is part of rule D1, so a design that broke it would be said', () => {
    assert.deepEqual(colourChecks(marigold, []).find((c) => c.id === 'D1')?.broken, []);
  });
});
