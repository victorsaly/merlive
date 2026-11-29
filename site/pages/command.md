---
title: The command
description: Every option of Merlive's one command, where it writes, what its messages mean and how it ends, so an agent or a person can act on the number alone.
---

# The command

Merlive is one script, `skills/merlive/scripts/merlive.mjs`, run with Node 22 from the project's folder. Your
agent runs it for you. This page is for when you want to run it yourself, or to know what your agent did.

## Every option

This is what `--help` prints.

::help

## Check first, then draw

```
node skills/merlive/scripts/merlive.mjs docs/orders.md --check   # what would be drawn; writes nothing
node skills/merlive/scripts/merlive.mjs docs/orders.md           # diagrams/orders-1.html beside the file
```

- **One file at a time**: Markdown, a `.mmd` file, or a page or script that keeps a flowchart in a string (an
  `.astro` page, say).
- **Each block becomes** `<file>-<n>.html` in a `diagrams` folder beside the file. `--out` puts them elsewhere,
  and `--only 2` draws just the second block.
- **`--format svg`** writes a still picture instead, for a wiki or anywhere a page cannot be opened.

## What it says

| A line that starts | Means |
|---|---|
| `drew` | A diagram was written, with how many boxes and links it has and the design it is drawn in |
| `would draw` | With `--check`: it passes its rules and would be written |
| `left as Mermaid:` | A block of a kind Merlive does not draw. It is named by its number and line, and left exactly as written |
| `note,` | Something the script could not read or draw as written: a group's own direction, an icon it has no drawing for. The diagram is still drawn |
| `not drawn:` | The block breaks a rule. Each rule broken follows, with the place and what to change |

## When a rule fails

The script ends with 1, writes nothing for that diagram, and names the rule. Each has one usual fix, made in the
Mermaid.

| Rule | Usual fix |
|---|---|
| P6 words do not fit | Shorten the label, and put the detail in a `%% note` |
| P7 a link's words squeezed into a column | Shorten the words on the link |
| P4 too many crossings | Name the main path with `%% main:`, or split the diagram in two |
| P3 a line through a box | Name the main path with `%% main:`, so the box in the way moves aside |
| S7 a name or words too long, in a sequence diagram | Give the participant a shorter name with `as`, or break a message with `<br/>` |
| D1 contrast | Change the colour the message names, in the design file |
| D2 kinds look alike | Make one of the two colours named lighter or darker, in the design file |

`--force` writes the diagram anyway. It is for when you have read the message and still want the picture.

## How it ends

::from skills/merlive/reference.md ## How it ends

## Where the Mermaid is found

Fenced `mermaid` blocks in Markdown (`.md`, `.mdx`); the whole of a `.mmd` file; and, in any other file, a
string between backticks that starts as a flowchart does. A string put together when the page runs cannot be
read.
