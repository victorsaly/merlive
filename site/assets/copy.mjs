// Why: the install command is the page's one action. Copy puts it on the clipboard, and the line answers by
// turning marigold with a tick in its gutter, then goes back.
const shown = 2400; // ms the line stays marigold: long enough to see, short enough to copy again

for (const line of document.querySelectorAll('[data-install]')) {
  const button = line.querySelector('.copy'), word = line.querySelector('.word'), status = line.querySelector('.status'), code = line.querySelector('.cmd');
  let timer = 0;
  button?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.command ?? '');
    } catch {
      // No clipboard (an old browser, a page not served securely): select the command so the reader can copy it.
      if (code) getSelection()?.selectAllChildren(code);
      if (status) status.textContent = 'Selected. Press Ctrl or Cmd and C to copy.';
      return;
    }
    line.dataset.copied = '';
    if (word) word.textContent = 'Copied';
    if (status) status.textContent = 'Copied to the clipboard.';
    clearTimeout(timer);
    timer = setTimeout(() => {
      delete line.dataset.copied;
      if (word) word.textContent = 'Copy';
      if (status) status.textContent = '';
    }, shown);
  });
}
