// Why: "it reads your site's colours" is easier to believe seen than said. These are five made-up sites, each
// only the part of a stylesheet that sets its look, as a real one would. They are not themes: Try it hands each
// to the script setup reads a site with, and shows what it found, what it had to change and what it made, as
// it would for a reader's own. None is a real company's.

/** @type {{id:string,name:string,css:string}[]} */
export const sites = [
  {
    id: 'docs',
    name: 'A docs site',
    css: `:root { --bg: #ffffff; --text: #1a2233; --accent: #1f5fd1; --radius: 6px; }
@media (prefers-color-scheme: dark) { :root { --bg: #0f1420; --text: #e7ebf3; --accent: #7aa8ff; } }
body { background: var(--bg); color: var(--text); font-family: Inter, system-ui, sans-serif; }
a { color: var(--accent); }
code { font-family: "JetBrains Mono", ui-monospace, monospace; }
.card { border-radius: var(--radius); box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12); }`,
  },
  {
    id: 'blog',
    name: 'A dark blog',
    css: `:root { --background: #14110f; --foreground: #f1e9df; --primary: #ff8a3d; }
body { background: var(--background); color: var(--foreground); font-family: Georgia, "Times New Roman", serif; }
a { color: var(--primary); }
pre, code { font-family: "Courier Prime", ui-monospace, monospace; }
.post { border-radius: 2px; }`,
  },
  {
    id: 'bank',
    name: 'A bank',
    css: `:root { --paper: #f6f3ec; --ink: #10243a; --brand: #0b6b4f; }
body { background: var(--paper); color: var(--ink); font-family: "Source Sans 3", Arial, sans-serif; }
a { color: var(--brand); }
button { border-radius: 4px; }
.panel { border-radius: 4px; }`,
  },
  {
    id: 'shop',
    name: 'A pastel shop',
    css: `:root { --bg: #fff5f7; --text: #4a3340; --accent: #ffd1dc; }
body { background: var(--bg); color: var(--text); font-family: Nunito, "Trebuchet MS", sans-serif; }
a { color: var(--accent); }
.tile { border-radius: 18px; box-shadow: 0 6px 18px rgba(74, 51, 64, 0.15); }
.badge { border-radius: 18px; }`,
  },
  {
    id: 'terminal',
    name: 'A terminal',
    css: `:root { --bg: #0b0f0c; --text: #b6f2c0; --accent: #39d353; }
body { background: var(--bg); color: var(--text); font-family: "IBM Plex Mono", ui-monospace, monospace; }
a { color: var(--accent); }
code { font-family: "IBM Plex Mono", ui-monospace, monospace; }
.box { border-radius: 0; }`,
  },
];
