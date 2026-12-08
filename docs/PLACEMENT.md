# The placement rules

Merlive exists because Mermaid's own layout makes diagrams that look odd: boxes of every size, lines that wander,
a main path that zigzags. These are the rules Merlive places by. Each one is a check in
`skills/merlive/scripts/score.mjs`; a diagram that breaks one is not written.

There are three layers, and it matters which one a thing belongs to.

| Layer | Who decides | What is in it |
|---|---|---|
| **Rules** | Merlive | Where boxes go, their size, how lines run. This file. A design cannot switch them off. |
| **Design** | Your site, read once by `--setup`; then you, if you want | Colours, face, corner, light and dark, how much may move, what is written. `merlive.design.json`. Merlive checks it (D1, D2) but does not choose it. |
| **Hints** | The author, per diagram | Which path is the main one, which side loops go. `%%` comments in the Mermaid. |

A hint says what the author means. It never says where a box goes: no coordinates, anywhere.

## P1. The main path is one straight line

The path named by `%% main:`, or else the longest path through the flow, runs straight down (or straight across,
in a left-to-right flow). Everything else sits to one side of it.

The longest path takes no exception. A link with words out of a box that also has a link without words says when
the flow goes another way ("daily limit gone"): the plain link is the usual case, and the main path takes it, even
where the exception's way is longer. Where every link out of a box has words, as a question's yes and no do, the
longest way is the main path. Of two ways as long, the main path takes the one that reaches more of the flow.

- **Pass:** Submit, Validate, Budget?, Approve, Send, Placed all share one centre line.
- **Fail:** the third box of the main path is pushed sideways to make room for a branch.
- **Fail:** Groq, then OpenAI "when the daily limit is gone", then the answer, drawn as the main path, where Groq
  answers by a plain link: the fallback is on the straight line and the usual case beside it.
- **Why:** a reader finds the normal case first, then the exceptions.

The main path is also drawn heavier than what branches off it, so the eye takes it first.

Off the main path, a box has a side. What leaves the main path (a branch, a loop) goes to one side of it; what
feeds it (a box nothing leads to, that comes in part-way) comes in from the other, one step before what it feeds.
So a line coming in never has to cross a line going out. A box takes another free place only when that costs less
in crossings, and the lanes it leaves empty are closed up. A lane more than the fullest row needs costs more than a
crossing: rows whose boxes stand apart, or shifted one against the next, read as no grid at all, so three over three
is drawn in three lanes with one more crossing than it forces, which nine links allow.

## P2. Boxes are one size, on a grid, with room between them

A diagram uses one box width (128, 160, 192 or 224 px: the narrowest that fits every label in two lines) and one
height. A shape is what its author drew (a rhombus, a hexagon, a cylinder, a subroutine, a side that leans, a
double circle, a flag), in the same footprint as every other box: a rhombus is as wide and as tall as the boxes
round it, not a diamond twice their size. Each line runs on to the outline of the shape it meets. No two boxes
come closer than 16 px. Three boxes are taller than the rest: one that lists rows under its name, one that says a sentence about
itself, and a note, each by what it holds. The short line over a name is never wrapped: the box is as wide as
it needs. An entity's rows are a table: every column is as wide as its widest cell, what the box has to
spare goes to the names, and the whole table has to fit the widest box there is (384 px).

A class and an entity list rows under their name, so their boxes cannot all be one height. They keep one width
(up to 384 px, wide enough for the longest row, which is never broken), and each is as tall as what it lists. A
rank is as tall as its tallest box, its boxes sit on its middle line, and the room to the next rank is the same
whatever the heights. Such a diagram is drawn top to bottom.

- **Pass:** eight boxes, all 128 by 60.
- **Fail:** a diamond 180 px wide beside a 90 px rectangle.
- **Why:** unequal boxes are the first thing that makes a Mermaid diagram look unplanned.

## P3. No line passes through a box

A line goes round any box it does not start or end at.

A branch turns in the room between two ranks, never across a row of boxes, and two lines that share that room
each have a track of their own.

- **Fail:** a loop back to the second box is drawn straight up through the third.
- **What to do:** usually nothing, Merlive routes round. If it cannot, name the main path with `%% main:` so the
  box in the way moves aside.

## P4. Lines cross as little as the graph allows

One crossing is allowed for every eight links; with fewer than eight links, none. The order in which lines leave
each side of a box is chosen to keep crossings down.

A crossing the diagram forces is allowed on top of that, and counted exactly. Two boxes of one rank that are each
linked to the same two boxes of another (`A & B --> C & D`) have two lines that swap sides, and they cross once
however the boxes are ordered. One crossing is allowed for each such four, and no more: `A & B & C --> D & E`
holds three. The check says so: "1 crossing, which this diagram cannot be drawn without".

Where two lines cross, each runs straight for 16px either side of the crossing (`measure.crossClear`): a turn's
round takes 8, and as much again of straight line lets the two be seen to pass. Beside a turn, a crossing reads as
one line turning into the other. Two lines that swap sides cross at the foot of one where the other turns off its
track, as far from that turn as their places on the box are apart: a box and the one under it share their places
(P5), which puts them far enough apart. Where they cannot be, as on the short side of a box left to right, the line
that would cross there runs down the gap beside the box it goes to and into its side instead, and the two cross
in the middle of that gap. Tracks whose lines cross are 16px apart, not 12, and a room with more of them than it
holds so far apart is made wider for them.

- **Fail:** in `A & B --> C & D`, Bill's line comes down 2px past the turn of Pick's: "A-D and B-C cross 10px
  from where a line turns".
- **What to do when it fails:** the flow is too tangled for one picture. Split it into two diagrams, or name a
  different main path.

## P5. No two lines share a path

Each line has a port of its own on the side of a box it leaves or enters, and lines that go round the outside
each have a channel of their own, on whichever side crosses less. A straight line keeps the middle of its side.

A box and the box under it have their ports at the same places. Where lines leave the one and enter the other on
the same half, they share that half's places, each its own, in the order that crosses least, so none lies on
another and none crosses another beside its turn. Anywhere else a line entering that would lie on one leaving
steps aside by half a port.

A group's frame is a line too. A link may cross it, going in or out, but never run along it: a link that ran
along the top of a frame would read as part of the frame. Where a link runs along the gap beside a box in a
frame, the gap is the one outside that frame, unless the frame holds the other end as well.

- **Fail:** two links into the same box arrive on top of each other, so a reader cannot tell them apart.
- **Fail:** a link runs two pixels inside the top of a frame, along it, to the box it goes into.

## P6. Words fit their box

A plain label is wrapped to two lines. Where the author broke a label with `<br/>`, their lines are kept as
written, up to four, in a box wide enough for each (there are six widths, 128 to 288 px). No word is wider than
the box. A note is the one box whose words may run on, since saying more than a name is what it is for: it
keeps the lines its author broke it into when a width allows, wraps when none does, and is as tall as its lines.

- **What to do when it fails:** shorten the label and put the detail in a `%% note`.

## P7. A link's words sit clear of boxes and of each other

Where a link runs into a group from outside, the room between the two ranks is taller by the words, so they have
a row of their own above the group's name. Where a link with two lines of words or more turns between two ranks,
the room is tall enough for the words above or below the turn.

A link's words ("Yes", "No") are tried beside each run of its line, near where it leaves first: the first place
that sits on no box and no other words wins, and of those, one no line passes through. Long words are wrapped,
and wrapped again to fit a short run between two boxes, but never into a column: past two lines, and past the
lines they wrap to anyway, the rule fails. Left to right, the room between two ranks is made as wide as the words
on a link straight across it, so they keep their lines. Beside a line that runs along the flow, words are drawn
from the side next to the line, so a face narrower than the one they were measured in does not leave them adrift. Words beside a line that goes round the outside stay
inside the picture: everything moves over to give them the margin the boxes have. The few words at an end of a
link ("1", "0..*") sit beside the line just out from its box, the two ends on one side and the link's own words
on the other, and are held to the same.

- **Fail:** the words of a line round the left side are cut off by the edge of the picture.
- **Fail:** "every run is saved for Replay" squeezed between two boxes into a column of one or two words a line.

## Groups

A group the author made (`subgraph`) gets a frame round its boxes, with what it is called along the top (P8). A
link to a group is a link from the end of one to the start of the next. A group inside a group has a frame of its
own inside the outer one, and where such frames begin or end at the same rank, the gap before that rank is wider,
so each frame and its name has room. A frame that would take in a box that is not in the group, or run into a
frame it is neither inside nor round, would say something untrue: it is left out, and the script says so.

## P8. A group's name can be read

A group's name goes along the top of its frame, in the first stretch no line comes within 8 px of (about a
letter, so a line is not read as one of its strokes): at the left, then at the right, then anywhere between. A link's words keep off it. Where every stretch has a line in it (a narrow
frame, a long name, a line coming in at the middle), the name wraps narrower, to three lines, to sit beside the
line, and the frame keeps room above its boxes for those lines. Where no wrapping of it fits beside the lines (a
single long word, a line each side of it), the name stays at the left on a plate of the frame's own colour, and
the line passes behind it.

- **Fail:** a line is drawn through the letters of a group's name, or passes within 8 px of them.
- **Fail:** a name on a plate, with a line behind its letters, where it would have fitted beside the line in
  three lines.

A grid places its frames' names the same way.

## P9. Lines that meet one side of a box keep apart

Two lines that end on one side of a box, either of them with an arrowhead or another mark at that end, are at
least 10 px apart: an arrowhead is 9 px wide, so nearer than that it lies on the other line and the two read as
one thick line. Two bare ends side by side are two thin lines and are told apart as they are (P5 keeps them off
one path). A side shares its middle among its lines first
(P5's ports), and when that is not room enough lets them out toward its corners, to 10 px from each. When a side
is still too full, some of its lines go to another: a line that came along the flow and in by the side comes
across in the room before the box and in by its end, the nearest first, so none has to cross another. A line is
only moved where that puts no line through a box, adds no crossing and lays no line on another.

A line that turns in the room before its box has one more way: down the gap beside the box and in by its side.
Left to right that is the long side of a box, whose end is 44 px and holds three lines at most, so three boxes
that each lead to the same three stay three beside three. Two lines into one end from the same way each cross
the other if only one of them goes, so the two are moved together. Lines down one gap each have a column of
their own there, 16 px from the next (a line of the gap crosses another where that one turns in, and a crossing
keeps that far from a turn), the one that turns in first nearest its box; the gap is made as wide as its columns
need to stay 12 px from the boxes either side.

A box and the box under it share the places on the half of a side between them (P5): a line leaving the one
and a line entering the other, side by side there, are 16 px apart where the side has room, since if they cross
they cross that far from the turn of one (P4). When a side is still too full and no line can be moved, its shared
places are tried in another order: the line with an arrowhead may take the place further from the middle, and a
bare end, which this rule does not hold, the nearer. When that is not enough either, and four lines or fewer are
crowded, a box at an end of one of them moves to the lane that holds them apart with no more crossings, each lane
tried with the lanes left empty closed up, as it will be drawn: four to two left to right puts its last box on the
other side of the main path, and the four lines into each box have room on two of its sides.

A junction is a point and a fork or a join is a bar. Lines gather on them because that is what they say, so
they are not held to this.

- **Pass:** seven boxes linked into one: three of the lines come in by its side, three by its end beside the
  main path's, each 13 px from the next. Three to three left to right: one line into the end of each box and
  two into its long sides.
  Four to two left to right: three boxes on one side of the main path and one on the other.
- **Fail:** twenty boxes linked into one, four lines 9 px apart on one side.
- **What to do when it fails:** link some of the boxes to a box of their own first, and that box to the one
  they all went to; or put them in a group and link the group's last box.

## On a grid its author placed

A block diagram is the one kind whose author says where each box goes: a grid of columns, filled row by row. Where
what it says is where each block is (a block joined to nothing, one that spans columns, a space that holds a cell
open, an arrow drawn as a block), Merlive keeps the grid, and the rules above are held like this:

- **P1** has nothing to hold: a grid has no main path, and no line is drawn heavier.
- **P2**, one size, is one size of cell. Every column of a grid is as wide as every other (128 to 288 px: the
  narrowest in which every block's words fit as they must in any box), every row as tall as its tallest block,
  and gaps of 48 px between, wider where a link's words need it. **A block is exactly its cells**: as wide as the
  columns it spans and the gaps between them, as tall as its row. A block that holds others is a frame that is
  exactly its cells too, round a grid of its own that shares the frame's width. The check works this out again
  from the grid and compares it with every block and frame. A grid with nothing linked on it may say its own
  gap (a packet's fields are 4 px apart, as Mermaid's all but touch): its blocks are then held to their cells and
  to not lying on one another, in place of the 16 px two boxes of a flow keep.
- **P3** and **P5** are unchanged. Links are routed at right angles in the gaps: straight where two blocks face
  each other across a gap, else round one corner, or along the gap beside one block and into the other, each
  line of a gap a track step from the next. A space is free room. A link with no clear way is said, and P3
  stops the diagram being written with a line through a block.
- **P4** counts every crossing against the same one in eight. None is forgiven as forced: the author chose where
  the blocks are, so a crossing is theirs to remove by moving one.
- **P8**: a frame's name on a grid wraps, as a box's words do, to the width its frame's contents give it, up to
  three lines, each starting at the left; its columns are widened only for a word, or a name, that will not go in
  three. Every frame of a row keeps room for the most lines, so what they hold starts on one line. The check holds
  a name on a grid to that: no more than three lines, inside its frame, and no box on it.
- **P6** and **P7** are unchanged, and P8 is held as above; a block that spans columns has the room of its own width, and the short
  line over its name is held to that width too, not to one column's.

A timeline is a grid of its author's that may run on in bands (see the timeline section of the skill's
reference): the same grid cut after as many periods as fit a screen, every band starting at the left edge, and
the rules above held by every band as they are by one.

- **What to do when it fails:** give a link room with a `space`, or move a block to another cell. To have the
  diagram placed by rule instead, join every block to another with a link and take out the spans.

## D1. Words and lines can be read against what is behind them

Text against its box is at least 4.5 to 1 (WCAG AA), in every kind of box the diagram uses. Lines, box edges and
the accent are at least 3 to 1 against the page. Checked in light and in dark when the design has both.

- **What to do when it fails:** change the colour named in the message, in the design file.

## D2. Kinds of box can be told apart

Every two kinds of box a diagram uses (decision, rework, your own) have colours at least 12 apart in CIELAB, as
most people see them and as someone with either common form of red-green colour blindness does, about one man in
twelve. Checked in light and in dark. Only kinds the design gives a colour are compared.

- **Pass:** Merlive's own colours: the closest two are 24 apart in light and 18 in dark.
- **Fail:** a red "rework" and a green "done" of the same lightness. Plain to most readers, one colour to some.
- **Why 12:** the sets made for colour-blind readers (Okabe-Ito, Paul Tol's bright) keep their closest pair at 16
  to 17. Twelve lets those through with room and stops what is clearly too close.
- **What to do when it fails:** change one of the two colours the message names, in the design file. Making one
  lighter or darker helps more than changing its hue.
- **And never colour alone:** a decision and a start or end also differ in shape, the legend names every kind,
  and a picked box says its kind in words.

## What a diagram looks like says something

Nothing is there for decoration. Each difference a reader can see means one thing:

| What is seen | What it means |
|---|---|
| A heavier line | The main path |
| A stripe of colour down a box's edge, and its tint | A box of a kind that means something (rework, risk, your own) |
| Cut corners, a pill | A decision, a start or end |
| A dashed frame with a faint fill and a title | A group the author made |
| A dotted line | A link the author drew dotted |
| A ground of dots (`ground: dots`) | The grid every box is placed on |
| A soft shadow (`depth: soft`) | A box, lifted off the ground it sits on |

The last two are the design's to switch off. A design read from a site keeps the site's manners: a shadow only
where the site has shadows, and the page behind the diagram left plain.

## Motion is not a placement rule, but it has one of its own

Nothing moves until the reader asks. With the design's `motion` at `calm` (the default), pressing play sends one
dot along the path of the step being shown; a loop repeats until paused. `lively` also makes that path's line
flow. `none` shows no play button at all. A reader who has asked their system for less motion gets no flowing
lines whatever the design says.

## What is not here yet

- A group inside a group: it is drawn as part of the outer one.
- A long chain is one long column or row. A group's own direction (a row inside a column) is not followed.
- Tracks in the room between two lanes: two loops up the same side of a box can still lie on each other.
- A box with more than four lines on one side: the order of its ports is not tried exhaustively.
