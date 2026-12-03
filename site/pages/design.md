---
title: Your own colours
description: Merlive has no themes to pick from. Once for a project it reads the colours, typeface and corner of the site your diagrams sit on, makes the rest, and holds it all to two rules.
---

# Your own colours

Merlive has no themes to pick from. Once for a project, it reads the site your diagrams will be read on and
writes the design itself. You never type a colour code. [Why it works this way](/docs/why).

## Setup runs itself

The first time your agent draws a diagram in a project, it runs setup without asking:

```
node skills/merlive/scripts/merlive.mjs --setup
```

It finds the project's own stylesheet, or the site named in `package.json`. To read another site, the one your
diagrams will really be read on, give its address:

```
node skills/merlive/scripts/merlive.mjs --setup --from https://your.site
```

This is what it printed when it read this site's stylesheet:

```
read assets/site.css
  found: page #ffffff, text #000000, accent #ffc400, face 'Atkinson Hyperlegible Next Variable', code in 'Atkinson Hyperlegible Mono Variable', in light and dark
  changed: accent #ffc400 is 1.6 to 1 on the light page, too close to it for a line; using #b38900, the same hue made to stand out
  made by Merlive: a box's fill and edge, lines and quiet text, from your page and text colours
  made by Merlive: the colours for kinds of box (decision, rework and the rest) are Merlive's, held to your page
wrote merlive.design.json
```

Three things happened, and it says each. It **found** what the site sets. It **changed** one colour that would
have broken a rule, and said which and why. It **made** what a diagram needs and a site does not have. Every
diagram on these pages is drawn in that design.

It also writes `diagrams/merlive-setup.html`: one of your own diagrams in those colours, in light and dark, with
every choice there is.

You can see it work without installing anything: [Try it](/try) has "In your own colours", where you paste a
stylesheet and Merlive says what it read.

## What setup reads

::from skills/merlive/reference.md ## What setup reads

## Two rules hold any colours to account

Whether setup read them or you set them by hand, colours pass two rules before a diagram is drawn in them.

- **D1. Words and lines can be read** against what is behind them.
- **D2. Kinds of box can be told apart**, also by the one man in twelve who does not see red and green apart.

A design that fails one is refused, and the message names the colour to change.
[Both rules, with what passes and fails](/docs/rules#d1-words-and-lines-can-be-read-against-what-is-behind-them).

## What is yours to choose

Colours are read, not asked for. What is left is taste, and your agent offers these once, after setup, on a
page in your browser: your own diagram, each choice as a tile that says what it does, and setup's own marked.

```bash
node skills/merlive/scripts/merlive.mjs --setup --open
```

The page is served from your own machine and nowhere else. Each pick is saved to `merlive.design.json` as you
make it, and the diagram changes as you do. Press Done and your agent carries on. Where no browser can be
opened, it asks you the same things in the conversation.

Or say what you want in your own words ("dark only", "no steps", "a
picture for the wiki as well"), and it changes the file.

| You want | It changes |
|---|---|
| Light only, dark only, or both | `modes` |
| Nothing moving, or more | `motion`: `none`, `calm`, `lively` |
| More character, or less: shadows, a dotted ground | `depth`: `flat`, `soft`. `ground`: `plain`, `dots` |
| A still picture as well as, or in place of, the page | `output.format`: `html`, `svg`, `both` |
| No walkthrough, no legend, no Mermaid shown | `output.steps`, `output.legend`, `output.source` |
| Another colour, face or corner | `light`, `dark`, `font`, `mono`, `radius` |

## The design file

::from skills/merlive/reference.md ## The design file
