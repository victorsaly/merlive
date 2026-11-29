// Why: five hundred samples are only a library when one can be found. On the library's front page this finds
// samples by the words of what they cover; on a kind's page it shows only those that came out one way. Both
// work on what the page already holds: nothing is fetched.

// A kind's page: one button for each way a sample came out. The page hides the rest by what the body says.
for (const button of document.querySelectorAll('.filters [data-show]')) {
  button.addEventListener('click', () => {
    document.body.dataset.show = button.dataset.show;
    for (const other of document.querySelectorAll('.filters [data-show]')) other.setAttribute('aria-pressed', String(other === button));
  });
}

// The front page: every sample's name, list, title and result is in the page as data.
const find = document.getElementById('find'), found = document.getElementById('found'), count = document.getElementById('found-count');
const samples = JSON.parse(document.getElementById('samples')?.textContent ?? '[]');
if (find && found && count) {
  const most = Number(found.dataset.most), ask = count.textContent;
  const look = () => {
    const wanted = find.value.toLowerCase().split(/\s+/).filter(Boolean);
    found.replaceChildren();
    if (!wanted.length) {
      count.textContent = ask;
      return;
    }
    // Every word asked for must be in what the sample covers or in the name of its list.
    const hits = samples.filter((s) => wanted.every((w) => `${s.t} ${s.l} ${s.n}`.toLowerCase().includes(w)));
    for (const s of hits.slice(0, most)) {
      const item = document.createElement('li'), link = document.createElement('a'), said = document.createElement('b'), how = document.createElement('span');
      link.href = `/library/${s.l}#${s.n}`;
      said.textContent = s.t;
      how.textContent = `${s.l} · ${s.r}`;
      link.append(said, how);
      item.append(link);
      found.append(item);
    }
    count.textContent = hits.length ? `${hits.length} of ${samples.length} samples${hits.length > most ? `, the first ${most} shown: add a word to narrow it` : ''}.` : `No sample covers that. There are ${samples.length}: try a shape, a keyword or a kind.`;
  };
  find.addEventListener('input', look);
  look();
}
