// Why: an author who draws a database as a cylinder, or a question as a rhombus, said something with the shape.
// Merlive keeps it. Every shape is drawn inside the one footprint all boxes of a diagram share, so the grid
// holds and no shape is bigger than its neighbours; what changes is the outline, how much room it leaves for
// words, and where a line meets it. Layout and drawing both ask here, so a line always ends on the outline.
// Pure.

/** @typedef {'box'|'pill'|'diamond'|'hexagon'|'cylinder'|'subroutine'|'lean-right'|'lean-left'|'trapezoid'|'trapezoid-alt'|'double-circle'|'flag'|'document'|'documents'|'card'|'lined'|'stacked'|'divided'|'window'|'sloped'|'delay'|'triangle'|'flipped-triangle'|'note'|'point'|'bar'|'bar-upright'|'cell'|'arrow-right'|'arrow-left'|'arrow-up'|'arrow-down'|'arrow-x'|'arrow-y'|'display'|'limit'|'tape'|'store'|'folder'|'bucket'|'cloud'|'bang'|'tagged'|'browser'|'console'|'datastore'|'text'|'brace'|'brace-right'|'braces'} Shape */
/** @typedef {'top'|'bottom'|'left'|'right'} Side */

/** @type {Shape[]} */
export const shapes = ['box', 'pill', 'diamond', 'hexagon', 'cylinder', 'subroutine', 'lean-right', 'lean-left', 'trapezoid', 'trapezoid-alt', 'double-circle', 'flag', 'document', 'documents', 'card', 'lined', 'stacked', 'divided', 'window', 'sloped', 'delay', 'triangle', 'flipped-triangle', 'note', 'point', 'bar', 'bar-upright', 'cell', 'arrow-right', 'arrow-left', 'arrow-up', 'arrow-down', 'arrow-x', 'arrow-y', 'display', 'limit', 'tape', 'store', 'folder', 'bucket', 'cloud', 'bang', 'tagged', 'browser', 'console', 'datastore', 'text', 'brace', 'brace-right', 'braces'];

// The shapes that are words with no box round them: nothing is filled, so nothing throws a shadow.
/** @type {Shape[]} */
export const bare = ['text', 'brace', 'brace-right', 'braces'];

// What is measured, named once.
export const form = {
  pad: 28, // px a plain box keeps clear of its words, left and right together
  cellPad: 8, // the same for a cell: a field of a packet a bit wide is a few letters across, as Mermaid's is, and the cells round it say where it ends
  cut: 0.36, // how much of a hexagon's height its corners are cut by
  hexagonPad: 52, // a hexagon's cut corners leave less room for words
  diamondRoom: 0.5, // the share of a rhombus's width that two lines of words can use: half way up, it is half as wide
  slant: 14, // px a leaning side leans across the height of the box
  cap: 7, // px from the rim of a cylinder to the top of its curve
  rail: 8, // px from the edge of a subroutine to the line inside it
  ring: 4, // px between the two lines of a double circle
  notch: 14, // px a flag is cut in at the middle of its left side
  pillMost: 30, // px a pill's ends are rounded at most: a taller one (it says a sentence, or lists things) keeps flat sides for its words
  point: 7, // px from the middle of a point to its edge: a dot where lines meet and part, a little wider than a line's turn
  bar: 8, // px a fork's or a join's bar is thick: a line and a half of a box's border, so it reads as a bar and not a line
  arrowHead: 16, // px from the back of a block arrow's head to its tip
  arrowBroad: 128, // px a block arrow that points up or down is broad at most: in a wider cell it stays an arrow, in the middle of it
  arrowShaft: 0.6, // the share of a block arrow's breadth its shaft takes: the head is wider, or it is no arrow
  fold: 12, // px of a note's top right corner that is folded over: enough to see, not enough to take a word's room
  wave: 8, // px a document's bottom waves in at most: enough to read as a sheet of paper, not to reach its words
  stack: 5, // px each sheet behind a stack of documents or boxes shows, up and to the right
  triangleRoom: 0.45, // the share of a triangle's width its words can use: they sit low in it, where it is wide
  triangleLow: 8, // px a triangle's words sit below its middle (above, turned over), toward where it is wide
  bow: 10, // px the sides of stored data bow: out on the left, in on the right, as the symbol has it
  tab: 8, // px a folder's tab stands above the rest of it
  tabWide: 0.4, // the share of a folder's width its tab takes
  chrome: 12, // px a browser's bar takes at its top: room for three dots, not for words
  dot: 1.5, // px from the middle of one of those dots to its edge
  prompt: 6, // px a console's prompt is tall, and how far in from the corner it starts
  brace: 10, // px a brace takes beside the words it holds
  tag: 10, // px of a tagged box's bottom right corner that the tag cuts across
  rim: 6, // px below a bucket's top that its rim is drawn
  spike: 7, // px between the tips of a bang and the valleys between them
  spikeEvery: 26, // px from one tip of a bang to the next, about: it has a whole, odd number of them to a side
  bump: 0.4, // the share of a cloud's height one of its bumps is across, at most
  bumpApart: 1.4, // how far apart the middles of two bumps are at most, in their own radius: under 2, or they would not touch
  turn: 12, // the straight steps a quarter of a circle is drawn in: at a box's size, more cannot be seen
};

/** How far the corners of a hexagon of this height are cut. */
export const cut = (/** @type {number} */ h) => Math.round(h * form.cut);

/**
 * A block arrow, as which ends have a head and which way it lies: an arrow that points up or down is one that
 * points across, turned a quarter.
 * @param {Shape} shape
 * @returns {{upright:boolean,first:boolean,last:boolean}|null} first: a head at the left or the top; last: at the right or the bottom
 */
const arrowOf = (shape) => {
  switch (shape) {
    case 'arrow-right': return { upright: false, first: false, last: true };
    case 'arrow-left': return { upright: false, first: true, last: false };
    case 'arrow-x': return { upright: false, first: true, last: true };
    case 'arrow-down': return { upright: true, first: false, last: true };
    case 'arrow-up': return { upright: true, first: true, last: false };
    case 'arrow-y': return { upright: true, first: true, last: true };
    default: return null;
  }
};

/**
 * The outline of a block arrow lying across, as corners: `long` px from back to tip and `broad` px across. A
 * head is a triangle as broad as the box; the shaft between is narrower. An end with no head is the flat back
 * of the shaft.
 */
const arrowCorners = (/** @type {number} */ long, /** @type {number} */ broad, /** @type {boolean} */ first, /** @type {boolean} */ last) => {
  const head = Math.min(form.arrowHead, long / 2), shoulder = (broad * (1 - form.arrowShaft)) / 2, mid = broad / 2;
  /** @type {[number, number][]} */
  const top = [], bottom = [];
  if (first) top.push([0, mid], [head, 0], [head, shoulder]);
  else top.push([0, shoulder]);
  if (last) top.push([long - head, shoulder], [long - head, 0], [long, mid]);
  else top.push([long, shoulder]);
  if (last) bottom.push([long - head, broad], [long - head, broad - shoulder]);
  else bottom.push([long, broad - shoulder]);
  if (first) bottom.push([head, broad - shoulder], [head, broad]);
  else bottom.push([0, broad - shoulder]);
  return [...top, ...bottom];
};

/** How far in the outline of a block arrow lying across is: from its tip or back at `a` off the middle (`ends`), or from its long side at `off` along it. */
const arrowInset = (/** @type {number} */ long, /** @type {number} */ broad, /** @type {boolean} */ first, /** @type {boolean} */ last, /** @type {'first'|'last'|'side'} */ where, /** @type {number} */ off) => {
  const head = Math.min(form.arrowHead, long / 2), shoulder = (broad * (1 - form.arrowShaft)) / 2, a = Math.min(Math.abs(off), broad / 2);
  if (where !== 'side') {
    // An end with a head is its tip in the middle and falls back to the head's back at its corners; one with
    // none is flat across the shaft, and outside the shaft there is nothing until the far head, or at all.
    if (where === 'first' ? first : last) return (a / (broad / 2)) * head;
    return a <= broad / 2 - shoulder ? 0 : (where === 'first' ? last : first) ? long - head : long;
  }
  // Along a long side: the shaft is in by its shoulder; a head rises from the middle line at its tip to the edge at its back.
  const fromFirst = off + long / 2, fromLast = long / 2 - off;
  if (first && fromFirst < head) return (broad / 2) * (1 - Math.max(0, fromFirst) / head);
  if (last && fromLast < head) return (broad / 2) * (1 - Math.max(0, fromLast) / head);
  return shoulder;
};

/** The px a shape of this width leaves for a line of words. */
export function roomIn(/** @type {Shape} */ shape, /** @type {number} */ w) {
  switch (shape) {
    case 'diamond': return w * form.diamondRoom;
    case 'hexagon': return w - form.hexagonPad;
    case 'subroutine': return w - form.pad - 2 * form.rail;
    case 'lean-right': case 'lean-left': case 'flag': return w - form.pad - form.slant;
    case 'trapezoid': case 'trapezoid-alt': return w - form.pad - 2 * form.slant + 12;
    case 'double-circle': return w - form.pad - 2 * form.ring;
    case 'arrow-right': case 'arrow-left': return w - form.pad - form.arrowHead;
    case 'arrow-x': return w - form.pad - 2 * form.arrowHead;
    // An arrow that points up or down keeps its words in its shaft, which is narrower than its box.
    case 'arrow-up': case 'arrow-down': case 'arrow-y': return Math.min(w, form.arrowBroad) * form.arrowShaft - 12;
    case 'cell': return w - form.cellPad;
    // A rule down the left (a lined box, a window) takes its room; a stack's words are on its front sheet.
    case 'lined': case 'window': return w - form.pad - form.rail;
    case 'documents': case 'stacked': return w - form.pad - 2 * form.stack;
    case 'delay': return w - form.pad - form.slant;
    case 'triangle': case 'flipped-triangle': return w * form.triangleRoom;
    // What is cut, bowed or spiked at the two ends takes its room from the words between them.
    case 'display': case 'bucket': return w - form.pad - form.slant;
    case 'store': return w - form.pad - 2 * form.bow;
    case 'cloud': case 'bang': return w - form.pad - 2 * form.spike;
    case 'brace': case 'brace-right': return w - form.pad - form.brace;
    case 'braces': return w - form.pad - 2 * form.brace;
    default: return w - form.pad;
  }
}

/** Where the middle of a shape's words sits, from the middle of its box: lower in a cylinder, under its rim; further right in a flag, past its notch. */
/**
 * A bar lies across the flow: flat in a flow drawn top to bottom, upright in one drawn left to right. A flow may be
 * turned from how it was written, so a bar is drawn for the way it is laid out, which only layout knows.
 * @param {Shape} shape
 * @param {'TD'|'LR'} direction as it is laid out
 * @returns {Shape}
 */
export const asDrawn = (shape, direction) => (shape === 'bar' && direction === 'LR' ? 'bar-upright' : shape);

export function wordsAt(/** @type {Shape} */ shape, /** @type {number} */ _h) {
  // A block arrow's words are in its shaft, which is off the middle by half of the one head it has.
  const arrow = arrowOf(shape), back = arrow && arrow.first !== arrow.last ? (arrow.last ? -form.arrowHead / 2 : form.arrowHead / 2) : 0;
  if (arrow) return arrow.upright ? { dx: 0, dy: back } : { dx: back, dy: 0 };
  switch (shape) {
    // A stack's words are on its front sheet, which is down and to the left of the middle.
    case 'documents': case 'stacked': return { dx: -form.stack, dy: form.stack };
    // Clear of the rules that mark a lined box, a divided one and a window, and above a document's wave.
    case 'lined': return { dx: form.rail / 2, dy: 0 };
    case 'divided': return { dx: 0, dy: form.rail / 2 };
    case 'window': return { dx: form.rail / 2, dy: form.rail / 2 };
    case 'document': return { dx: 0, dy: -form.wave / 2 };
    // A triangle is wide at its foot: its words sit low in it, and high in one turned over.
    case 'triangle': return { dx: 0, dy: form.triangleLow };
    case 'flipped-triangle': return { dx: 0, dy: -form.triangleLow };
    // Under a folder's tab, a browser's bar, a bucket's rim and a console's prompt; beside a brace.
    case 'folder': return { dx: 0, dy: form.tab / 2 };
    case 'browser': return { dx: 0, dy: form.chrome / 2 };
    case 'bucket': return { dx: 0, dy: form.rim / 2 };
    case 'console': return { dx: 0, dy: form.prompt / 2 };
    case 'brace': return { dx: form.brace / 2, dy: 0 };
    case 'brace-right': return { dx: -form.brace / 2, dy: 0 };
    default: return { dx: shape === 'flag' ? form.notch / 2 : 0, dy: shape === 'cylinder' ? form.cap / 2 : 0 };
  }
}

/** How far up from the bottom of its sheet a document's wave is, `off` px from the middle of a sheet `w` wide. */
const wave = (/** @type {number} */ off, /** @type {number} */ w) => (form.wave * (1 - Math.sin((2 * Math.PI * off) / w))) / 2;

/** The wave along a sheet's bottom, from its right end `from` to its left end `to`, as path steps. */
const waveTo = (/** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ u, /** @type {number} */ w) => {
  const steps = 24, mid = (from + to) / 2;
  return Array.from({ length: steps }, (_, i) => {
    const x = from - ((from - to) * (i + 1)) / steps;
    return `L${n(x)},${n(u - wave(x - mid, w))}`;
  }).join('');
};

/** How far a stack's sheets behind are in, for a line `from` px from the near corner of a side: none past the second sheet. */
const behind = (/** @type {number} */ from) => (from < form.stack ? 2 * form.stack : from < 2 * form.stack ? form.stack : 0);

/** A quarter or more of an ellipse as corners: round (cx, cy), from one angle to another, in degrees. */
const arc = (/** @type {number} */ cx, /** @type {number} */ cy, /** @type {number} */ rx, /** @type {number} */ ry, /** @type {number} */ from, /** @type {number} */ to) => {
  const steps = Math.max(1, Math.round((Math.abs(to - from) / 90) * form.turn));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return /** @type {[number, number]} */ ([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  });
};

/** A whole, odd number of things along a side this long, about `every` px apart: odd, so one is at the middle. */
const odd = (/** @type {number} */ long, /** @type {number} */ every) => 2 * Math.max(1, Math.round((long / every - 1) / 2)) + 1;

/** The circles a cloud is made of: a row along its top, the same along its bottom, and one at each end. */
const bumps = (/** @type {number} */ w, /** @type {number} */ h) => {
  // A bump is as big as the height allows, and no bigger than a narrow box can hold three of.
  const r = Math.min(h * form.bump, w * 0.3), end = Math.min(h * 0.34, w * 0.3);
  // The rows stop short of the ends, so the bump at each end stands out past them; and each bump reaches well
  // into the next, so the rows have no gap however long the cloud is. An odd number: one is at the middle.
  const first = r + end / 2, span = Math.max(0, w - 2 * first);
  const even = Math.ceil(span / (r * form.bumpApart)) + 1, count = even % 2 ? even : even + 1;
  const across = Array.from({ length: count }, (_, i) => first + (span * i) / (count - 1 || 1));
  return { r, end, across };
};

/**
 * The outline of a shape that is neither a box nor one of the older shapes, as its corners in a box w by h
 * whose top left corner is (0, 0). A curve is short straight steps. Drawing and meeting a line both use these,
 * so a line ends on what is drawn.
 * @param {Shape} shape
 * @param {number} w
 * @param {number} h
 * @returns {[number, number][]|null}
 */
function cornersOf(shape, w, h) {
  switch (shape) {
    // A display: a point on the left, as a hexagon has, and a round end on the right, as a pill has.
    case 'display': {
      const c = cut(h), r = Math.min(h / 2, form.pillMost);
      return [[0, h / 2], [c, 0], ...arc(w - r, r, r, r, -90, 0), ...arc(w - r, h - r, r, r, 0, 90), [c, h]];
    }
    // A loop's limit: a box with its two top corners cut.
    case 'limit': return [[form.notch, 0], [w - form.notch, 0], [w, form.notch], [w, h], [0, h], [0, form.notch]];
    // Paper tape: a document's wave along the bottom, and the same wave along the top.
    case 'tape': {
      const steps = 24, at = (/** @type {number} */ i) => (w * i) / steps;
      const top = Array.from({ length: steps + 1 }, (_, i) => /** @type {[number, number]} */ ([at(i), form.wave - wave(at(i) - w / 2, w)]));
      const bottom = Array.from({ length: steps + 1 }, (_, i) => /** @type {[number, number]} */ ([at(steps - i), h - wave(at(steps - i) - w / 2, w)]));
      return [...top, ...bottom];
    }
    // Stored data: its left side bows out and its right side bows in, by the same curve.
    case 'store': {
      const b = form.bow;
      return [...arc(w, h / 2, -b, h / 2, -90, 90), ...arc(b, h / 2, -b, h / 2, 90, -90)];
    }
    case 'folder': {
      const k = form.tab, tab = w * form.tabWide;
      return [[0, 0], [tab, 0], [tab + k, k], [w, k], [w, h], [0, h]];
    }
    // A bucket is wide at its mouth: an upside-down trapezoid, with its rim drawn on it.
    case 'bucket': return [[0, 0], [w, 0], [w - form.slant, h], [form.slant, h]];
    // A cloud is the outside of its bumps: of each circle, the part that is in no other.
    case 'cloud': {
      const { r, end, across } = bumps(w, h);
      // Each bump with the part of its circle that faces out, in the order a walk round the cloud passes them:
      // up the left end, along the top, down the right end, back along the bottom.
      /** @type {[number, number, number, number][]} */
      const round = [[end, h / 2, end, 90], ...across.map((cx) => /** @type {[number, number, number, number]} */ ([cx, r, r, 180])), [w - end, h / 2, end, 270], ...across.toReversed().map((cx) => /** @type {[number, number, number, number]} */ ([cx, h - r, r, 0]))];
      return round.flatMap(([cx, cy, cr, from], me) => arc(cx, cy, cr, cr, from, from + 180).filter(([x, y]) => !round.some(([ox, oy, or], other) => other !== me && Math.hypot(x - ox, y - oy) < or - 1e-6)));
    }
    // A bang is a burst: tips at the edge of its box and valleys between them, a tip at the middle of each side.
    case 'bang': {
      const d = form.spike, across = odd(w, form.spikeEvery), down = odd(h, form.spikeEvery);
      /** @type {[number, number][]} */
      const pts = [];
      for (let i = 0; i < across; i++) pts.push([i ? (w * i) / across : d, d], [(w * (i + 0.5)) / across, 0]);
      for (let i = 0; i < down; i++) pts.push([w - d, i ? (h * i) / down : d], [w, (h * (i + 0.5)) / down]);
      for (let i = 0; i < across; i++) pts.push([i ? w - (w * i) / across : w - d, h - d], [w - (w * (i + 0.5)) / across, h]);
      for (let i = 0; i < down; i++) pts.push([d, i ? h - (h * i) / down : h - d], [0, h - (h * (i + 0.5)) / down]);
      return pts;
    }
    default: return null;
  }
}

/** How far in from a side an outline given as corners is first met, `off` px along that side from its middle. */
function reach(/** @type {[number, number][]} */ pts, /** @type {Side} */ side, /** @type {number} */ off, /** @type {number} */ w, /** @type {number} */ h) {
  const flat = side === 'top' || side === 'bottom';
  // The line comes in along one axis: where it crosses each edge of the outline, and the first of those it meets.
  const at = flat ? w / 2 + off : h / 2 + off, far = side === 'bottom' || side === 'right';
  let best = Infinity;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const [pa, pd] = flat ? p : [p[1], p[0]], [qa, qd] = flat ? q : [q[1], q[0]];
    if ((pa - at) * (qa - at) > 0) return;
    const depths = pa === qa ? [pd, qd] : [pd + ((qd - pd) * (at - pa)) / (qa - pa)];
    for (const d of depths) best = Math.min(best, far ? (flat ? h : w) - d : d);
  });
  return best;
}

/**
 * How far in from the edge of its box a shape's outline is, where a line meets it: `off` px along the side
 * from its middle (down or to the right is more). A line that stopped at the box would stop short of a
 * rhombus; this is how much further it has to go.
 * @param {Shape} shape
 * @param {Side} side
 * @param {number} off
 * @param {number} w
 * @param {number} h
 */
export function inset(shape, side, off, w, h) {
  const flat = side === 'top' || side === 'bottom';
  const along = flat ? w : h, across = flat ? h : w;
  const a = Math.min(Math.abs(off), along / 2), s = form.slant;
  /** How far a side that leans is in, at this height: nothing at the end it leans away from. */
  const lean = (/** @type {boolean} */ inAtTop) => s * (inAtTop ? 0.5 - off / h : 0.5 + off / h);
  const within = (/** @type {number} */ v) => Math.max(0, Math.min(across / 2, v));
  const corners = cornersOf(shape, w, h);
  // Past the end of an outline there is nothing to meet: the line runs on to the middle, as for a point.
  if (corners) return within(reach(corners, side, flat ? Math.sign(off) * a : Math.sign(off) * a, w, h));
  const arrow = arrowOf(shape);
  if (arrow) {
    // The sides an arrow points along are its ends; the other two are its long sides.
    // An upright arrow in a cell wider than an arrow is drawn in the middle of it: its long sides are that much further in.
    const end = arrow.upright ? flat : !flat, long = arrow.upright ? h : w, broad = arrow.upright ? Math.min(w, form.arrowBroad) : h, aside = arrow.upright ? (w - broad) / 2 : 0;
    const where = !end ? 'side' : side === 'left' || side === 'top' ? 'first' : 'last';
    return within(arrowInset(long, broad, arrow.first, arrow.last, where, off) + (end ? 0 : aside));
  }
  switch (shape) {
    case 'diamond': return within((a / (along / 2)) * (across / 2));
    // A point is a dot in the middle of its box: a line runs on to it, or, past its edge, to the line through its middle.
    case 'point': return across / 2 - (a < form.point ? Math.sqrt(form.point ** 2 - a ** 2) : 0);
    // A bar fills its box along the flow's breadth: a line from the side it faces runs on to it, and one at its
    // end meets it there.
    case 'bar': return flat ? across / 2 - form.bar / 2 : 0;
    case 'bar-upright': return flat ? 0 : across / 2 - form.bar / 2;
    case 'pill': case 'double-circle': {
      // The ends are half circles: a side port meets one; a top port only past where the flat part ends.
      const r = Math.min(h / 2, form.pillMost), past = Math.max(0, a - ((flat ? w : h) / 2 - r));
      return within(r - Math.sqrt(Math.max(0, r * r - past * past)));
    }
    case 'hexagon': {
      const c = cut(h);
      return within(flat ? (Math.max(0, a - (w / 2 - c)) / c) * (h / 2) : (a / (h / 2)) * c);
    }
    case 'lean-right': return flat ? 0 : within(Math.max(0, lean(side === 'left')));
    case 'lean-left': return flat ? 0 : within(Math.max(0, lean(side === 'right')));
    case 'trapezoid': return flat ? 0 : within(Math.max(0, lean(true)));
    case 'trapezoid-alt': return flat ? 0 : within(Math.max(0, lean(false)));
    case 'flag': return side === 'left' ? within(form.notch * (1 - a / (h / 2))) : 0;
    case 'document': return side === 'bottom' ? within(wave(Math.sign(off) * a, w)) : 0;
    // A stack: its back sheet reaches the top and the right, its front sheet the left and the bottom.
    case 'stacked': case 'documents': {
      const fromNear = Math.sign(off) * a + along / 2, fromFar = along - fromNear;
      if (side === 'top' || side === 'left') return within(behind(fromNear));
      if (fromFar < 2 * form.stack) return within(behind(fromFar));
      return within(shape === 'documents' && side === 'bottom' ? wave(fromNear - (w - 2 * form.stack) / 2, w - 2 * form.stack) : 0);
    }
    case 'card': return side === 'top' || side === 'left' ? within(form.notch - (Math.sign(off) * a + along / 2)) : 0;
    case 'sloped': return side === 'top' ? within(form.slant * (0.5 - (Math.sign(off) * a) / w)) : 0;
    // A delay's right end is half a circle as tall as the box.
    case 'delay': {
      const r = h / 2;
      if (side === 'right') return within(r - Math.sqrt(Math.max(0, r ** 2 - a ** 2)));
      const past = Math.sign(off) * a - (w / 2 - r);
      return flat && past > 0 ? within(r - Math.sqrt(Math.max(0, r ** 2 - past ** 2))) : 0;
    }
    // A triangle's point is at the middle of its top, its foot along the bottom; turned over, the other way.
    case 'triangle': case 'flipped-triangle': {
      const pointSide = shape === 'triangle' ? 'top' : 'bottom';
      if (side === pointSide) return within((h * a) / (w / 2));
      if (flat) return 0;
      const down = shape === 'triangle' ? Math.sign(off) * a + h / 2 : h / 2 - Math.sign(off) * a;
      return within((w / 2) * (1 - down / h));
    }
    // Only the folded corner is in from the box: the last few px of the top, and the first few of the right side.
    case 'note': return side === 'top' ? within(Math.max(0, off - (w / 2 - form.fold))) : side === 'right' ? within(Math.max(0, -off - (h / 2 - form.fold))) : 0;
    case 'cylinder': return flat ? within(form.cap * (1 - Math.sqrt(Math.max(0, 1 - (a / (w / 2)) ** 2)))) : 0;
    default: return 0;
  }
}

const n = (/** @type {number} */ v) => String(Math.round(v * 10) / 10);

/**
 * A shape's outline as SVG, in a box whose top left corner is (l, t). `main` is filled; `more` are the lines
 * that only some shapes have (a cylinder's rim, a subroutine's rails, a double circle's second line).
 * @param {Shape} shape
 * @param {number} l
 * @param {number} t
 * @param {number} w
 * @param {number} h
 * @param {number} radius the corner the design gives a plain box
 * @returns {{main:string,more:string[]}}
 */
export function outlineOf(shape, l, t, w, h, radius) {
  const r = l + w, u = t + h, x = l + w / 2, y = t + h / 2, s = form.slant;
  const polygon = (/** @type {[number,number][]} */ pts) => `<polygon class="mv-shape" points="${pts.map(([a, b]) => `${n(a)},${n(b)}`).join(' ')}"/>`;
  const rect = (/** @type {string} */ cls, /** @type {number} */ by, /** @type {number} */ rx) => `<rect class="${cls}" x="${n(l + by)}" y="${n(t + by)}" width="${n(w - 2 * by)}" height="${n(h - 2 * by)}" rx="${n(rx)}"/>`;
  const corner = Math.min(radius, h / 2);
  const detail = (/** @type {string} */ d) => `<path class="mv-shape mv-detail" d="${d}"/>`;
  const drawn = cornersOf(shape, w, h);
  if (drawn) {
    // A bucket's rim runs from one leaning side to the other, a little below its mouth.
    const rim = shape === 'bucket' ? [detail(`M${n(l + (s * form.rim) / h)},${n(t + form.rim)}H${n(r - (s * form.rim) / h)}`)] : [];
    return { main: polygon(drawn.map(([a, b]) => /** @type {[number, number]} */ ([l + a, t + b]))), more: rim };
  }
  // A brace down one side of the words it holds: two curves that meet in a point at the middle.
  const brace = (/** @type {number} */ edge, /** @type {1|-1} */ way) => {
    const b = form.brace, mid = edge + (way * b) / 2, tip = edge, back = edge + way * b, q = Math.min(6, h / 4);
    return detail(`M${n(back)},${n(t)}Q${n(mid)},${n(t)} ${n(mid)},${n(t + q)}V${n(y - q)}Q${n(mid)},${n(y)} ${n(tip)},${n(y)}Q${n(mid)},${n(y)} ${n(mid)},${n(y + q)}V${n(u - q)}Q${n(mid)},${n(u)} ${n(back)},${n(u)}`);
  };
  const arrow = arrowOf(shape);
  if (arrow) {
    const broad = Math.min(w, form.arrowBroad), aside = (w - broad) / 2;
    const corners = arrow.upright ? arrowCorners(h, broad, arrow.first, arrow.last).map(([a, b]) => /** @type {[number, number]} */ ([l + aside + b, t + a])) : arrowCorners(w, h, arrow.first, arrow.last).map(([a, b]) => /** @type {[number, number]} */ ([l + a, t + b]));
    return { main: polygon(corners), more: [] };
  }
  switch (shape) {
    case 'pill': return { main: rect('mv-shape mv-pill', 0, Math.min(h / 2, form.pillMost)), more: [] };
    // A bar is solid, in the colour of the lines it parts or gathers: a rule render.mjs adds where there is a bar.
    case 'bar': return { main: `<rect class="mv-shape mv-bar" x="${n(l)}" y="${n(y - form.bar / 2)}" width="${n(w)}" height="${n(form.bar)}" rx="2"/>`, more: [] };
    case 'bar-upright': return { main: `<rect class="mv-shape mv-bar" x="${n(x - form.bar / 2)}" y="${n(t)}" width="${n(form.bar)}" height="${n(h)}" rx="2"/>`, more: [] };
    case 'point': return { main: `<rect class="mv-shape mv-point" x="${n(x - form.point)}" y="${n(y - form.point)}" width="${n(2 * form.point)}" height="${n(2 * form.point)}" rx="${n(form.point)}"/>`, more: [] };
    case 'double-circle': return { main: rect('mv-shape mv-pill', 0, h / 2), more: [rect('mv-shape mv-detail mv-pill', form.ring, h / 2 - form.ring)] };
    case 'diamond': return { main: polygon([[x, t], [r, y], [x, u], [l, y]]), more: [] };
    case 'hexagon': {
      const c = cut(h);
      return { main: polygon([[l + c, t], [r - c, t], [r, y], [r - c, u], [l + c, u], [l, y]]), more: [] };
    }
    case 'lean-right': return { main: polygon([[l + s, t], [r, t], [r - s, u], [l, u]]), more: [] };
    case 'lean-left': return { main: polygon([[l, t], [r - s, t], [r, u], [l + s, u]]), more: [] };
    case 'trapezoid': return { main: polygon([[l + s, t], [r - s, t], [r, u], [l, u]]), more: [] };
    case 'trapezoid-alt': return { main: polygon([[l, t], [r, t], [r - s, u], [l + s, u]]), more: [] };
    case 'flag': return { main: polygon([[l, t], [r, t], [r, u], [l, u], [l + form.notch, y]]), more: [] };
    case 'card': return { main: polygon([[l + form.notch, t], [r, t], [r, u], [l, u], [l, t + form.notch]]), more: [] };
    case 'sloped': return { main: polygon([[l, t + s], [r, t], [r, u], [l, u]]), more: [] };
    case 'triangle': return { main: polygon([[x, t], [r, u], [l, u]]), more: [] };
    case 'flipped-triangle': return { main: polygon([[l, t], [r, t], [x, u]]), more: [] };
    case 'delay': {
      const rr = h / 2;
      return { main: `<path class="mv-shape" d="M${n(l)},${n(t)}H${n(r - rr)}A${n(rr)},${n(rr)} 0 0 1 ${n(r - rr)},${n(u)}H${n(l)}Z"/>`, more: [] };
    }
    case 'lined': return { main: rect('mv-shape', 0, 0), more: [`<path class="mv-shape mv-detail" d="M${n(l + form.rail)},${n(t)}V${n(u)}"/>`] };
    case 'divided': return { main: rect('mv-shape', 0, 0), more: [`<path class="mv-shape mv-detail" d="M${n(l)},${n(t + form.rail)}H${n(r)}"/>`] };
    case 'window': return { main: rect('mv-shape', 0, 0), more: [`<path class="mv-shape mv-detail" d="M${n(l + form.rail)},${n(t)}V${n(u)}M${n(l)},${n(t + form.rail)}H${n(r)}"/>`] };
    // A document's bottom is a wave, drawn as short straight steps so where a line meets it is the same sum.
    case 'document': return { main: `<path class="mv-shape" d="M${n(l)},${n(t)}H${n(r)}V${n(u - wave(w / 2, w))}${waveTo(r, l, u, w)}Z"/>`, more: [] };
    // A stack is the outline of its three sheets together, and the edges of the two in front drawn on it.
    case 'stacked': case 'documents': {
      const k = form.stack, fw = w - 2 * k, fr = l + fw;
      const front = shape === 'documents' ? `V${n(u - wave(fw / 2, fw))}${waveTo(fr, l, u, fw)}` : `V${n(u)}H${n(l)}`;
      return {
        main: `<path class="mv-shape" d="M${n(l)},${n(t + 2 * k)}H${n(l + k)}V${n(t + k)}H${n(l + 2 * k)}V${n(t)}H${n(r)}V${n(u - 2 * k)}H${n(r - k)}V${n(u - k)}H${n(fr)}${front}Z"/>`,
        more: [`<path class="mv-shape mv-detail" d="M${n(l)},${n(t + 2 * k)}H${n(fr)}V${n(u - (shape === 'documents' ? wave(fw / 2, fw) : 0))}M${n(l + k)},${n(t + k)}H${n(r - k)}V${n(u - k)}"/>`],
      };
    }
    case 'note': {
      const f = Math.min(form.fold, h / 2);
      return { main: polygon([[l, t], [r - f, t], [r, t + f], [r, u], [l, u]]), more: [`<path class="mv-shape mv-detail" d="M${n(r - f)},${n(t)}V${n(t + f)}H${n(r)}"/>`] };
    }
    case 'cylinder': {
      const c = form.cap, rx = n(w / 2);
      return {
        main: `<path class="mv-shape" d="M${n(l)},${n(t + c)}A${rx},${c} 0 0 1 ${n(r)},${n(t + c)}V${n(u - c)}A${rx},${c} 0 0 1 ${n(l)},${n(u - c)}Z"/>`,
        more: [`<path class="mv-shape mv-detail" d="M${n(l)},${n(t + c)}A${rx},${c} 0 0 0 ${n(r)},${n(t + c)}"/>`],
      };
    }
    // Words alone, and words in braces: the box is there to be picked and to end a line on, and is not drawn.
    case 'text': return { main: rect('mv-shape mv-unboxed', 0, 0), more: [] };
    case 'brace': return { main: rect('mv-shape mv-unboxed', 0, 0), more: [brace(l, 1)] };
    case 'brace-right': return { main: rect('mv-shape mv-unboxed', 0, 0), more: [brace(r, -1)] };
    case 'braces': return { main: rect('mv-shape mv-unboxed', 0, 0), more: [brace(l, 1), brace(r, -1)] };
    // A data store, as a data flow diagram has it: a line above and a line below, and open at both ends.
    case 'datastore': return { main: rect('mv-shape mv-open', 0, 0), more: [detail(`M${n(l)},${n(t)}H${n(r)}M${n(l)},${n(u)}H${n(r)}`)] };
    // A tagged box: its bottom right corner is crossed, as if a tag were folded there.
    case 'tagged': return { main: rect('mv-shape', 0, 0), more: [detail(`M${n(r - form.tag)},${n(u)}L${n(r)},${n(u - form.tag)}`)] };
    // A browser: a bar across its top, and the three dots a window has at the left of it.
    case 'browser': {
      const cy = t + form.chrome / 2, d = form.dot;
      const dots = [0, 1, 2].map((i) => `M${n(l + 8 + i * 6 - d)},${n(cy)}a${d},${d} 0 1 0 ${2 * d},0a${d},${d} 0 1 0 ${-2 * d},0`).join('');
      return { main: rect('mv-shape', 0, corner), more: [detail(`M${n(l)},${n(t + form.chrome)}H${n(r)}${dots}`)] };
    }
    // A console: the prompt it waits at, in its top left corner.
    case 'console': {
      const p = form.prompt;
      return { main: rect('mv-shape', 0, corner), more: [detail(`M${n(l + p)},${n(t + p)}l${n(p / 2)},${n(p / 2)}l${n(-p / 2)},${n(p / 2)}M${n(l + 2 * p)},${n(t + 2 * p)}h${n(p)}`)] };
    }
    case 'subroutine': return {
      main: rect('mv-shape', 0, corner),
      more: [`<path class="mv-shape mv-detail" d="M${n(l + form.rail)},${n(t)}V${n(u)}M${n(r - form.rail)},${n(t)}V${n(u)}"/>`],
    };
    default: return { main: rect('mv-shape', 0, corner), more: [] };
  }
}
