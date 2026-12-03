// Why: many boxes linked into one used to have all their lines squeezed onto one short side of it, their
// arrowheads lying on each other, and every rule passed. P9 is the rule, and these hold the placement to it.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parse } from '../skills/merlive/scripts/parse.mjs';
import { layout, measure } from '../skills/merlive/scripts/layout.mjs';
import { score } from '../skills/merlive/scripts/score.mjs';
import { designFrom } from '../skills/merlive/scripts/design.mjs';

const fan = (/** @type {number} */ n, dir = 'TD') => `flowchart ${dir}\n${Array.from({ length: n }, (_, i) => `  S${i}-->Z`).join('\n')}`;
const drawn = (/** @type {string} */ source) => {
  const model = parse(source), lay = layout(model);
  return { model, lay, result: score(model, lay, designFrom()) };
};
const p9 = (/** @type {ReturnType<typeof drawn>} */ d) => d.result.checks.find((c) => c.id === 'P9');
/** Which way the last stretch of a line runs into its box. */
const into = (/** @type {{x:number,y:number}[]} */ pts) => {
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  return Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? 'side' : 'end';
};

describe('lines that meet one side of a box keep apart (P9)', () => {
  it('is a rule of its own, passed by a diagram with nothing crowded', () => {
    const d = drawn('flowchart TD\n  A-->B\n  A-->C\n  B-->D\n  C-->D');
    assert.equal(p9(d)?.ok, true);
    assert.equal(p9(d)?.rule, 'Lines that meet one side of a box keep apart');
    assert.equal(p9(d)?.detail, 'none closer than an arrowhead');
  });

  for (const dir of ['TD', 'LR']) {
    it(`brings seven into one by more than one side of it, ${dir}`, () => {
      const d = drawn(fan(7, dir));
      assert.deepEqual(d.result.checks.filter((c) => !c.ok).map((c) => `${c.id} ${c.detail}`), []);
      const ways = new Set(Object.values(d.lay.edges).map((e) => into(e.points)));
      assert.deepEqual([...ways].sort(), ['end', 'side'], 'some by the side of Z, some by its end');
    });
  }

  it('keeps every two lines on one side as far apart as the rule asks, in a fan of five and of six', () => {
    for (const n of [5, 6]) assert.equal(p9(drawn(fan(n)))?.ok, true, `${n} into one`);
  });

  it('refuses what no side has room for, and says which box, how close, and what to do', () => {
    const d = drawn(fan(20));
    assert.equal(p9(d)?.ok, false);
    assert.match(p9(d)?.detail ?? '', /^\d+ lines meet one side of "Z" \d+(\.\d)?px apart; an arrowhead is 9px wide, so they keep 10px: link some of them to a box of their own first, which links to "Z"/);
    assert.equal(d.result.pass, false);
  });

  it('does not count a junction, where lines meet at a point because that is what it is', () => {
    const d = drawn('architecture-beta\n  service a(server)[A]\n  service b(server)[B]\n  service c(server)[C]\n  junction j\n  a:R -- L:j\n  j:T -- B:b\n  j:B -- T:c');
    assert.equal(p9(d)?.ok, true);
  });

  it('does not count a fork or a join either: a bar is where lines gather', () => {
    const d = drawn('flowchart LR\nA & B --> C & D\nC@{ shape: fork }');
    assert.equal(p9(d)?.ok, true);
  });

  it('names its measure where the others are', () => {
    assert.equal(measure.portClear, 10);
  });
});
