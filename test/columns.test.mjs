import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { columnsIn, measure } from '../skills/merlive/scripts/layout.mjs';

// Lines down one gap between two boxes and in by their sides: where each one's column is (layout.mjs).
describe('columns down a gap', () => {
  // Coming down the gap, the line whose port is highest turns in first and is nearest its box; coming up it, a
  // line back up the flow, the lowest. The other way round the outer one turns in across the inner one's column.
  it('puts nearest the box the line that turns in first, coming down the gap or up it', () => {
    const gap = { from: 0, to: 100, open: 0 };
    const down = columnsIn(gap, [{ side: 'right', up: false, port: 10 }, { side: 'right', up: false, port: -10 }]).at;
    assert.ok(down[1] < down[0], `down: ${down}`);
    const up = columnsIn(gap, [{ side: 'right', up: true, port: 10 }, { side: 'right', up: true, port: -10 }]).at;
    assert.ok(up[0] < up[1], `up: ${up}`);
    // Into the box after the gap, nearest is to the right.
    const left = columnsIn(gap, [{ side: 'left', up: true, port: 10 }, { side: 'left', up: true, port: -10 }]).at;
    assert.ok(left[0] > left[1], `into the left side: ${left}`);
  });

  // With no box past it, an outer gap is the room it is laid out with: three columns in it put the innermost 4px
  // from its box. They go further out instead, and no box is moved.
  it('takes an outer gap further out for its columns, a track\'s room from its box', () => {
    for (const open of [1, -1]) {
      const gap = open > 0 ? { from: 0, to: 40, open } : { from: -40, to: 0, open };
      const lines = [0, 1, 2].map((i) => ({ side: /** @type {'left'|'right'} */ (open > 0 ? 'right' : 'left'), up: false, port: i * 10 }));
      const { at, more } = columnsIn(gap, lines);
      const nearest = Math.min(...at.map(Math.abs));
      assert.ok(nearest >= measure.trackEdge, `${open}: ${nearest}px from the box`);
      assert.equal(more, 0);
    }
  });

  // Between two boxes, the gap is made wider instead: how much is said.
  it('says how much wider a gap between two boxes must be', () => {
    const lines = [0, 1, 2].map((i) => ({ side: /** @type {'left'|'right'} */ ('right'), up: false, port: i * 10 }));
    assert.equal(columnsIn({ from: 0, to: 40, open: 0 }, lines).more, 2 * measure.crossClear + 2 * measure.trackEdge - 40);
  });
});
