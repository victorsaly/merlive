// Why: two drawings side by side are compared by looking from one to the other. Laid one over the other and cut
// at a handle, they are compared by dragging: the same place on the page, first as Mermaid drew it, then as
// Merlive did. Built as Cloisto's compare is: drag the handle, use the slider, or press one of three buttons.
// The two are not the same size and nothing in them lines up, which is the point of Merlive; so this is a way
// of looking a reader chooses, beside "side by side", and the choice is kept for the next page.

const kept = 'merlive-view'; // where the choice is kept, in this browser only
const room = 26; // px a pane keeps round its picture: its padding and its edge, both sides
const ways = { side: 'Side by side', drag: 'Drag between' };

const el = (/** @type {string} */ tag, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** How this reader last chose to look, or what the page asks for, or side by side. */
const chosen = (/** @type {HTMLElement} */ pair) => {
  try {
    return localStorage.getItem(kept) ?? pair.dataset.first ?? 'side';
  } catch {
    return pair.dataset.first ?? 'side';
  }
};

/**
 * Give one pair of drawings its handle, its slider and its three buttons. They show only when it is dragged.
 * @param {HTMLElement} pair a .pair holding two figures: Mermaid's, then Merlive's
 */
export function compare(pair) {
  if (pair.querySelector('.handle')) return;
  const handle = el('div', 'handle'), grip = el('div', 'grip', '↔');
  grip.setAttribute('aria-hidden', 'true');
  handle.append(grip);
  const bar = el('div', 'cmp'), seg = el('div', 'seg'), range = /** @type {HTMLInputElement} */ (el('input'));
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', 'Show');
  Object.assign(range, { type: 'range', min: '0', max: '100', step: '1', value: '50' });
  range.setAttribute('aria-label', 'Compare Mermaid’s drawing with Merlive’s');
  // The handle's place is how much of the width is Mermaid's: all of it, half, or none.
  const stops = /** @type {[string, number][]} */ ([['Mermaid', 100], ['Both', 50], ['Merlive', 0]]);
  const set = (/** @type {number} */ to) => {
    const v = Math.max(0, Math.min(100, Math.round(to)));
    range.value = String(v);
    pair.style.setProperty('--pos', `${v}%`);
    range.setAttribute('aria-valuetext', v === 100 ? 'All Mermaid' : v === 0 ? 'All Merlive' : `${v}% Mermaid, ${100 - v}% Merlive`);
    stops.forEach(([, at], i) => seg.children[i].setAttribute('aria-pressed', String(at === v)));
  };
  for (const [said, at] of stops) {
    const b = /** @type {HTMLButtonElement} */ (el('button', 'button', said));
    b.type = 'button';
    b.addEventListener('click', () => set(at));
    seg.append(b);
  }
  range.addEventListener('input', () => set(Number(range.value)));
  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    const move = (/** @type {PointerEvent} */ ev) => {
      const r = pair.getBoundingClientRect();
      set(((ev.clientX - r.left) / r.width) * 100);
    };
    const up = () => {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', up);
      grip.removeEventListener('pointercancel', up);
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
    grip.addEventListener('pointercancel', up);
  });
  bar.append(seg, range);
  pair.append(handle);
  pair.after(bar);
  set(50);
}

/** Every pair on the page looked at one way, and the buttons that say which. */
function look(/** @type {string} */ way, keep = false) {
  for (const pair of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.pair:not([data-fixed])'))) {
    pair.dataset.view = way;
    // Dragged, the box is as wide as the wider drawing and no wider, so the handle crosses pictures, not page.
    const widest = Math.max(0, ...[...pair.querySelectorAll('img')].map((i) => Number(i.getAttribute('width'))));
    pair.style.maxWidth = way === 'drag' && widest ? `${widest + room}px` : '';
  }
  for (const b of document.querySelectorAll('[data-way]')) b.setAttribute('aria-pressed', String(/** @type {HTMLElement} */ (b).dataset.way === way));
  if (!keep) return;
  try {
    localStorage.setItem(kept, way);
  } catch {
    // A browser that keeps nothing: the choice holds for this page.
  }
}

const pairs = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('.pair:not([data-fixed])')]);
if (pairs.length) {
  for (const pair of pairs) compare(pair);
  // One pair of buttons for the page: in the library's bar where there is one, else above the first pair.
  const views = el('div', 'views');
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', 'How to compare');
  for (const [way, said] of Object.entries(ways)) {
    const b = /** @type {HTMLButtonElement} */ (el('button', 'button', said));
    b.type = 'button';
    b.dataset.way = way;
    b.addEventListener('click', () => look(way, true));
    views.append(b);
  }
  const bar = document.querySelector('.filters');
  if (bar) bar.append(views);
  else pairs[0].before(views);
  look(chosen(pairs[0]));
}
