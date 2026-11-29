---
title: Notes, steps and the main path
description: The lines Merlive reads in your Mermaid beyond Mermaid's own. All are comments, so every other renderer ignores them. They say what you mean, never where a box goes.
---

# Notes, steps and the main path

Merlive reads a handful of lines of its own in your Mermaid. Every one is a Mermaid comment, starting `%%`, so
every other renderer ignores it and your file still renders anywhere Mermaid does.

They say what you mean: what a box is for, which way through is the normal one, what a reader should be walked
through. They never say where a box goes. There are no coordinates, anywhere.

## A note, a step and a main path

```mermaid
flowchart TD
  A([Order raised]) --> B{In stock?}
  B -->|Yes| C[Pick and pack]
  B -->|No| D[Order from supplier]
  D --> E[Goods received]
  E --> C
  C --> F([Dispatched])

  %% note B: Checked against the warehouse count, not the catalogue.
  %% note D: The buyer is told the new delivery date.
  %% main: A>B>C>F
  %% step: Straight from the shelf | A>B>C>F | In stock, so it is picked, packed and sent.
  %% step: Waiting on a supplier | B>D>E>C | Not in stock. It is ordered, and picked when it arrives.
```

- `%% note B:` is what box `B` means. A reader sees it on picking the box, and it prints as an appendix.
- `%% main:` names the path that gets the straight line. Here it says that "in stock" is the normal case, so
  the supplier's detour sits to one side. Without it, Merlive takes the longest path that takes no exception.
- `%% step:` is one stop of a walkthrough: its title, the links it lights, and what to say there. Readers go
  through them one at a time.

Open the live page under the picture, pick a box, and press through the steps.

## Every line

::from skills/merlive/reference.md ## Merlive's own lines

## Your agent can draft them

When a flowchart has no steps, the skill tells your agent to offer some: three to six, the normal path first and
then each loop, drafted from the words of your own document. It shows you the lines it would add, and adds them
only when you agree. It never invents what a box does: a note says only what the document says.

A sequence diagram needs none of this. Its page goes through the messages in order without being told.
