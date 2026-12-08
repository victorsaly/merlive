# Where the work stands

For whoever picks Merlive up next, a person or an agent, with no memory of the sessions before. It says what is
done, what is half done and how to finish it, what waits on Victor, and what was decided and why.
[ROADMAP.md](ROADMAP.md) is where Merlive is going; this is where it is. Change this page in the same pull
request as the work it describes: a plan nobody keeps is worse than none.

Last brought up to date: 2 December 2026, as 0.6.5 was begun.

## Released

**0.1.0** (25 November 2026). Flowcharts, state diagrams and sequence diagrams: read, placed by rules that are
checked, drawn in a project's own design, with the Mermaid left as the source. What each draws of Mermaid, feature
by feature, is in [COVERAGE.md](COVERAGE.md), which the tests hold to the code.

**0.2.0** (25 November 2026), the pull request from the branch `class-er`. Class diagrams and entity diagrams:
a box that lists rows (`rows`, and `table` for an entity's cells), links that end in "is a", "has" or how many,
two readers (`class.mjs`, `er.mjs`) behind one table (`READERS` in `parse.mjs`). And what Victor found beside
Mermaid's own drawings on the comparison page: a picture's title, a class diagram's notes, entities as ruled
tables, a sequence diagram's people, typed participants, feet, dots and half arrows, a group's title in the
design's colour, bottom to top and right to left, a composite state's regions, bold and italic. Every sample of
the corpus that Merlive draws is read in full: none is partly read, none refused.

What 0.2.0 left, each said by the command when met or named on the comparison page:

- **What is known to be missing**, each said by the command when met: a direction other than top to bottom,
  for either kind (boxes of different heights are only placed top to bottom); attributes written on the line
  that opens an entity.
- **An attribute's comment is not on the picture.** An entity is drawn as a table of type, name and keys. A
  comment (`string number PK "As printed"`) is Mermaid's fourth column; here it is in the note on the entity,
  since one sentence would make every box of the diagram as wide as itself. To draw it, a comment column needs
  to wrap inside its cell and make only its own row taller.
- **Notes in a state diagram are not drawn yet.** A class diagram's notes are (a `note` shape, a box of kind
  `note`, a dotted link with nothing at its ends: `class.mjs`). A state diagram's (`note right of X`) are still
  only what a reader sees on picking the state. Drawing them the same way needs one thing first: a state
  diagram has a main path and steps, and a note's link must not be taken for part of the flow (a note has
  nothing coming in, so it looks like a place to start). A note is drawn in the design's own colours, not
  Mermaid's yellow: the colours are the user's.
- **One thing the class reader changed for flowcharts too**: two groups with one id are now one group
  (`frame()` in `parse.mjs` reopens a group whose id exists). Dotted namespaces need it. Nothing in the corpus
  or in Victor's diagrams has two subgraphs with one id, but it is a change of behaviour, so say so in the pull
  request.

**0.3.0** (25 November 2026). Requirement, C4, architecture and block diagrams (`requirement.mjs`, `c4.mjs`,
`architecture.mjs`, `block.mjs`, and `grid.mjs` for a block diagram placed on its author's grid), a box's
sentence (`Node.text`), a junction as a dot, room for words that run into a group or sit by a turn. Most of it went to
`main` with 0.2.0 in one pull request (`class-er`); block grids, the junction and the release itself followed
in a pull request of their own, since they were merged into that branch seconds after it went to `main`. Every sample Merlive reads is drawn with no rule broken.

What 0.3.0 left, in the order worth doing:


1. **A grid its author placed** is drawn (`grid.mjs`, `model.placedBy = 'grid'`). What is weak in it: the room
   between cells holds three lines, and a fourth through one gap is not routed (a warning, and P3 refuses);
   a link to a block that holds others is joined to a block inside it, so two lines can run side by side where
   Mermaid draws one to the frame; a block fills its whole cell, so a circle in a wide column is a wide pill; a
   grid inside a frame stretches its columns to the frame and not its rows; a flow written with `columns 2` is
   still one chain placed by rank.
2. **A junction** is a dot (the `point` shape) in a footprint as big as any box, so the room round it is a
   box's. A box smaller than the one box size would let the diagram close up round it.
3. **Smaller things**: an edge out of a group (`a{group}:R`) is drawn from the service named, not from the frame;
   a group has nowhere to keep an icon or a description (a Deployment_Node's); `disk` is drawn with the database
   icon; `contains` in a requirement diagram ends in a circle where Mermaid has a crossed ring; emphasis inside a
   box's sentence is dropped; the page's side panel does not show a box's sentence.
4. **Look, sample by sample**, at the requirement samples on `corpus/compare.html`: the C4, architecture and
   block samples were looked through on contact sheets, the requirement ones only by their rules passing.
**0.4.0** (26 November 2026), what a real project's documents showed. Found by drawing the diagrams of a business analyst demo (its
`docs/index.md` and `docs/running-the-app.md`, held in `test/fit.test.mjs` and `test/real.test.mjs`) in that
project's own hand-lettered design: the panel above a drawing too wide for the column beside it
(`draw.column` in render.mjs); words beside a line that runs along the flow drawn from the side next to it
(`Words.align`); room for words across a left-to-right rank gap, and a P7 check for words squeezed into a
column; `%% kind name: meaning` (`model.meanings`) and a note for a kind named for its colour; the site's face
for code (`mono`); the choices offered once after setup (SKILL.md, section 5, and the rule in AGENTS.md).

What 0.4.0 left: the setup page shows `mono` in the settings it copies, but has no control for it. (A class with
a hyphen in its name and a main path that took a fallback were fixed in 0.5.1. A state diagram's `%% kind` had been
read all along: the state reader hands its comments to parse.mjs, and a test holds it now.)

**0.5.0** (28 November 2026), more kinds the two placements can draw, the pull request from the branch `kinds-2`:
readers for mindmaps, kanban boards, timelines and packets (`mindmap.mjs`,
`kanban.mjs`, `timeline.mjs`, `packet.mjs`), each with its tests, its list in `corpus/index.json` and its section
in `skills/merlive/reference.md`; a tree placed as a tree (step 5 of `placed()` in layout.mjs); a grid that says
its own least column, its gap, and that its cells are close (`grid.mjs`); a plain box named for what it is in
each kind (the third column of `READERS` in parse.mjs: a card, a class, an entity, an idea, a field, an event),
and a page with no lines that says nothing of a flow (`linked` in the page's data); a packet near Mermaid's width
(a TCP header 1140px, was 2408): a `cell` shape with less room round its words, fields 4px apart with P2 holding a
grid with nothing linked to its cells, and P6 holding the line over a name to its block's own width.
A timeline too wide for a screen runs on in bands (`wraps` on the model, the fewest that fit chosen in
`layout()`; `%% wrap: no` keeps one row), and no line runs along a frame's edge (P5; the grid router takes the gap
outside the frames round a box, `rim` in grid.mjs). A frame's name on a grid wraps to three lines before it
widens a column (`nameAt` in grid.mjs, `Frame.lines`).

What 0.5.0 left:

1. **A mindmap** has Mermaid's meaning and not its look: a tree to the right, not a root in the middle with a
   colour to each branch. A class in a mindmap has no colour, since a mindmap has no `classDef`. Waits on Victor.
2. **A packet of one-bit fields with four-letter names** (`packet-bit`) is still 1396px: a column is as wide as its
   widest one-bit name.
3. ~~A flow's group name does not wrap~~: done in 0.5.1.

Every sample of the four kinds was looked through beside Mermaid's own on 28 November (114: 38 mindmaps, 25
boards, 29 timelines, 22 packets). Fixed from it: a mindmap's hexagon, circle and cloud took a flowchart's kinds
(Decision, Start or end), colour and all; a card's ticket, who has it and its priority were in the face for code.
Left as the reference decides: a known priority in small letters (`priority: high`) and any other as written; a
ticket that is not a link even where `ticketBaseUrl` says where it would go; a timeline theme's colours, which
are the design's. Already known: in `timeline-direction-td-sections` the arrow into a section runs just past the
end of its name (0.5.3 keeps a name a letter from every line). A packet's bits are said over its name ("0–15")
where Mermaid puts the first and last at its corners, and its title is above, as every kind's is. Questions of
taste are under "Waiting on Victor".

**0.5.1** (28 November 2026), what 0.4.0 and 0.5.0 left in flowcharts, pull request 12 from the branch
`fix-0.5.1`:
- a class with a hyphen in its name (`classDef read-only`, `class B read-only`, `A:::read-only`), the hyphen
  counted only between letters so `A:::x-->B` is still a link (parse.mjs, state.mjs, class.mjs);
- the main path takes the usual way: a worded link out of a box that also has a plain one is the exception, and
  is not taken however long its way (`ways` in step 3 of `placedOnce()` in layout.mjs); a tie goes to the way that
  reaches more of the flow. P1 says it and refuses a main path that takes an exception unless `%% main:` named
  it. The business analyst demo's service diagram is A, P, G, ANS, the fallback to OpenAI beside it; one corpus
  picture changed (`class-whole`, whose main path was a note);
- a flow's group name wraps to three lines inside its frame, the flow placed again with room at the top of the
  frame (`placed()` and `placedOnce()` in layout.mjs, `nameAt` from grid.mjs); P8 holds every frame. Four corpus
  pictures changed, each for the better (`state-composite-named`, `c4-boundary-type`, `c4-deployment-described`,
  `c4-deployment-nodes`). From review of pull request 12: room is kept beside a frame as well as above it
  (`aside` in `settle()`), so left to right a name's lines do not run into the next lane, and a word longer than
  its frame makes the frame wider (`Fit.w`); a design file may colour a kind with a hyphen in its name.

**0.5.2** (28 November 2026), pull request 13 from the branch `fix-0.5.2`:
- a group's name that a line would pass behind wraps narrower, to three lines, to sit beside the line instead
  (`clearOf` and the search after it in `placedOnce()`; `placed()` places the flow a third time when the narrower
  name needs more lines than were kept for it). Six corpus pictures changed (`state-composite-named`,
  `c4-deployment`, `c4-deployment-described`, `c4-deployment-nodes`, `c4-boundary-enterprise`,
  `block-nested-label`) and the business analyst demo's 13 steps ("Build the agent"): each name is clear of the
  line into its frame, the frame a line or two taller. A name that fits beside no line in three lines (a single
  long word, a line on each side) is still on a plate.
- the lanes off the main path in the service diagram were looked into and left: see "Waiting on Victor".

**0.5.3** (28 November 2026), pull request 14 from the branch `fix-0.5.3`:
- a group's name keeps 8px from every line (`measure.nameClear`), where it kept the 4 a box keeps
  (`measure.clear`): "Web shop" and "The firm" (`c4-boundary-container`, `c4-boundary`) ended against the arrow
  into their frames. Looked into as "a grid's name is not wrapped narrower", the timeline in
  `timeline-direction-td-sections` had no line through its name at all: the arrow ran 4px past its end.
- a name is placed by `nameAlong` and `nameBeside` in layout.mjs, which a flow, a grid (step 6 of grid.mjs, and
  `placeGrid` placing again where a narrower name needs more lines than its row keeps) and P8 all use. P8 refuses
  a line within 8px of a name, and a plate where the top of the frame has a clear place, on a grid as in a flow.
  Three corpus pictures changed. In the timeline, "Delivery" is now at the right of its frame and "Buying"
  above it at the left: see "Waiting on Victor".

**0.5.4** (28 November 2026), pull request 15 from the branch `fix-0.5.4`:
- a state diagram's fork and join are bars across the flow, as Mermaid draws them (`bar` and `bar-upright` in
  shapes.mjs, `asDrawn` choosing between them by the way the flow is laid out, which a turned flow changes), of
  the kinds Fork and Join, with no words on them: their names are in the side panel and said to a reader
  (`linesOf` gives a bar none). The bar keeps every box's footprint (P2), so left to right the arrows either side
  of it are longer than Mermaid's. One corpus picture changed (`state-fork-join`).

**0.5.5** (28 November 2026), pull request 16 from the branch `fix-0.5.5`:
- eleven more of the newer shapes drawn as themselves (shapes.mjs): a document and a stack of them (a waved foot,
  `form.wave`, sheets `form.stack` apart), a card, a lined box, a stack of boxes, a divided box, a window pane, a
  sloped box, a delay, a triangle and one turned over; Mermaid's `fork` and `join` are the bar a state diagram's
  are. 32 of the 53 names in `shape-at-every` are drawn as themselves, where 18 were.
- on a sequence diagram's page a participant's foot is hidden from a screen reader (`aria-hidden`): it is the head
  again, and the head is what the keyboard reaches.
- three sequence items in "Next" were looked into and closed, as Merlive's choice, not a lack: a destroyed
  participant ends in a cross on its lifeline, UML's mark, where Mermaid draws its box again; a figure (a person,
  a database) is as tall as a name's box with its name under it (`across.mark`), so the row of participants keeps
  one height, where Mermaid's boxes are taller and its figures bigger; and the legend names the kinds of colour
  there are, three for six types, each drawing saying its own type.

**0.5.6** (28 November 2026), pull request 17 from the branch `fix-0.5.6`:
- a flowchart group's own direction is followed when it runs across the flow (`direction LR` in a flow drawn top
  to bottom, `TB` in one drawn left to right): its boxes are a row, one rank in the order they are linked, a lane
  each (`rowOf` in `placedOnce()`). The main path keeps one box of a row, where the flow comes in, and goes on from
  wherever the row is left; a row is ranked as one, so a link into its middle moves it all on; `RL` and `BT` lay
  it the other way, as does `%% side: left` turned over. The lane moves leave a row in its order. With a branch
  inside, a row would have a line run through a box, so the group runs as the flow does and a warning says so.
- between a frame that ends and one that begins, a line from one lane to another runs across in the middle of the
  band between their edges, and the band is made wide enough for that (`between` and `forTrack`): the 13 steps'
  "Get ready" row to "Build the agent" ran along a frame's edge (P5) without it.
- the business analyst demo's "13 steps" and "What lives where" are drawn as their author wrote them: "Get ready",
  "Build the agent" and "Demo app, on your laptop" are rows. Two corpus pictures changed
  (`subgraph-direction`, `er-subgraph-direction`).

**0.5.7** (28 November 2026), pull request 18 from the branch `fix-0.5.7`:
- a composite state's own direction, or a region's after `--`, is read onto its group (state.mjs), and layout runs
  one across the flow as a row, as it does a flowchart's group since 0.5.6. One corpus picture changed
  (`state-direction-composite`), now as Mermaid draws it: Credit above Stock in a flow that runs left to right.
- from review: a direction said before the first `--` moves to the first region when the `--` makes it; and the
  first box of a row takes a lane from which every box of the row is free (layout.mjs `free`), since a region
  that fed in from one side and ran toward the other had put a box on the main path.

**0.5.8** (28 November 2026), pull request 19 from the branch `fix-0.5.8`:
- a note over a participant at work lies on its bars, as Mermaid's does, and covers them wholly: with bars
  stacked, it reaches past the outermost as far as past one (`more` in `layoutSequence`), and S5 refuses a note
  whose edge falls on a bar. Three bars deep, a note over two had ended 1px inside the outermost. No corpus sample
  has a note over a participant at work, so no corpus picture changed. Checked first whether a note over two
  participants sits on a bar wrongly at all: beside a bar every note already starts past the outermost, and over
  one it covers it, as Mermaid's does; only the stacked case was wrong.
- from review: the new S5 refused Merlive's own layouts, since the step between participants was sized by a
  note's words alone. Five bars on Alice put a note left of Bob 24px into the fifth. The step now makes room for
  the bars a note faces either side of it (`stacked`, `toRight`, `toLeft`), beside, over one and over two.

**0.5.9** (29 November 2026), pull request 20 from the branch `fix-0.5.9`:
- a sequence's `rect` and `box` keep the colour their author gave them, drawn in the design's own: the reader keeps
  it as hex (`colourOf`, any CSS colour, its names from a browser's own values), `huesFor` in design.mjs gives
  each the design's kind nearest in CIELAB hue, a different one for each while there are kinds to spare, and none
  to a grey; the page fills it with that kind's colour thinned into the page at `draw.hue` (0.08), whole, as
  Mermaid's is (`--mv-h-<kind>`). Matched by hue, not by distance, since such colours are pale: by distance a pale
  blue was as near a pale anything. Two corpus pictures changed (`seq-rect`, `seq-box-groups`), and neither says
  it loses its colour any more.
- from review: a kind only one look of a design colours is not taken (it threw in dark); a hue in turns, grads,
  radians or below 0 is read; and D1 reads what lies on a highlight against everything under it, the group behind
  it and every highlight it is inside, plain or not. Working that out showed the words are drawn on a halo of the
  page's colour, so it is the lines that lie bare on a highlight: D1 holds them to 3 to 1 there. Laid thinly one
  over another, the built-in's lines fell to 2.3 to 1 three deep, so a coloured fill is whole, not added up, and
  0.1 became 0.08: one inside another, a plain inside a coloured, still passes; three deep over the darkest kinds
  does not, and is said.

**0.5.10** (29 November 2026), pull request 21 from the branch `fix-0.5.10`:
- a crossing is clear of every turn (P4, `measure.crossClear`, 16px from a turn of either line, measured by
  `crossingsOf` in layout.mjs). In `A & B --> C & D` the forced crossing had sat 2px past one line's turn and 4px
  past the other's. Across the flow, the two lines' columns are a box's own ports apart, which a 60px side left to
  right cannot make 16, so moving the port further aside was not the fix: the line that crosses beside a turn
  tries a route of its own (`VHVH`): along, across in its room, down the gap beside the box it goes to and into
  its side, kept when it costs less and lays no line along another. The two then cross in the middle of the gap,
  as Mermaid's do. A room whose lines cross has its tracks 16px apart, not 12, and a crossing beside a turn costs
  6 in placement, less than a crossing, so none is added to move another. One corpus picture changed
  (`link-and-both`); left to right, the line that stepped aside had entered Bill at its corner, and no longer does.
  Three to three is still refused: it now finds ten crossings, which it is allowed, but one beside a turn.
- from review: the gap route went into a fork's or a join's bar at its end, which only its broad face may be met
  on. A bar is not a way in for it now; the other line of the two takes the gap, and with both ends bars the
  lines already cross clear, a bar being thin.

**0.5.11** (29 November 2026), pull request 23 from the branch `fix-0.5.11`:
- three to three (`A & B & C --> D & E & F`) is drawn, top to bottom as three over three. Victor chose this over
  keeping it refused or drawing it spread out. What it took, each a general change:
  - a room is made wider where its tracks' lines cross and it cannot hold them 16px apart (`grown`, `short` in
    layout.mjs), and every placement tried is costed so (`settle` settles again once grown): costed squeezed, a
    compact placement lost for crossings beside turns that only the squeezing made;
  - a box and the box under it share the places on a half where lines leave the one and enter the other, each
    its own (`regroup`), where they had stepped aside half a port, 10px, onto the turn of a line leaving;
  - once the boxes are placed, each order of a side's lines is costed with every room's tracks in their cheapest
    order (`cheapest`, exact over sets of tracks: two lines of a room cross or not by which track is above), up
    to ten tracks; more than four lines on a side, or ten tracks, try each two side by side swapped;
  - a crossing beside a turn costs 12 in placement, more than a crossing: it breaks P4 as surely as one too
    many, and a diagram has one in eight links to spare (0.5.10 had it at 6, so none was ever added);
  - in the lane search a lane past the fullest row costs 12 (`weights.lane`), so rows line up: three over three
    is three lanes with ten crossings, not four or five with nine. `class-relations` and `architecture-whole`
    keep a lane more, for a side and for a line: those cost more than a lane.
- found by an exhaustive search before building it: placed C B A over F E D, with each order of ports and its
  best tracks, there are 96 drawings with ten crossings and none beside a turn, and none with nine.
- the cheapest track order is not used while boxes are moved: `requirement-relationships` then put five lines on
  one half of a box's top, 8px apart, which nothing prices yet (see Next).
- four corpus pictures changed: `link-and-both` (both lines into tops again: shared places keep the crossing
  clear without the gap route, which is kept for left to right), `requirement-relationships` (two boxes of the
  top row swap), `class-relations` and its reversed twin (ports a few pixels over).
- three to three takes about 2 seconds to place (it took 1.5 on main, and was refused).

**0.6.0** (29 November 2026), pull request 22 from the branch `site`, published the same day at
merlive.victorsaly.com (and skills.victorsaly.com/merlive, which had never been deployed): a site of Merlive's own, for
merlive.victorsaly.com, made from the repository by `scripts/website.mjs` with nothing installed. Victor asked for
a page that draws Mermaid both ways, a library of every before and after, docs as full as Mermaid's own, and a
drag between the two drawings as Cloisto has.
- **Try it** (`site/assets/try.mjs`) loads the skill's scripts as they are (all but the command are pure, so a
  browser runs them) and Mermaid's own from jsDelivr, at the one release named in `web.mermaid`.
  It decides with `draw.mjs`, the script the command decides with (one since 0.6.3; before, the site kept a
  copy), and `test/website.test.mjs` holds its page and picture to the command's, byte for byte.
- **The docs** are the Markdown already here, shown, with six pages written for the site in `site/pages/`. Those
  may ask for a section of another file (`::from`), so nothing is written twice. A kind's page is its section of
  `reference.md` and its rows of the corpus.
- **The library** is the corpus, both drawings of each sample. `corpus/compare.html` is still written, for working
  on Merlive; the library is the same thing for readers.
- **Mermaid's side was 11.16 and is now 12.4** (`npm run compare`, with mermaid-cli 12.2.0). Mermaid 12 draws
  lines at right angles and boxes with a shadow, so "long curved lines" is no longer true of it and is no longer
  said. A rhombus twice the size of the boxes, a main path that wanders and boxes of every size still are.
- What it does not have yet: a search over the docs; Mermaid's
  other layout engine on Try it, to show what ELK changes and does not.

**0.6.1** (29 November 2026), pull request 24 from the branch `site-drag`, from Victor looking at the site: the
drag between two drawings is the whole width of the page and starts down the middle; and Try it reads five
example sites (`site/assets/sites.mjs`). He asked for "themes, five types"; asked which, he chose example sites
read as setup reads one, so the rule holds that Merlive has no palettes to pick from. They are on the site only:
the skill has none.

**0.6.2** (2 December 2026), pull request 25 from the branch `mermaid-12-claims`: what is said of Mermaid, read
again against Mermaid 12.
- Looked at beside Mermaid 12's pictures: the state choice, class classifiers, the requirement's crossed ring, C4
  boundaries, an architecture service with no title, a nested block, kanban priorities, a mindmap's class, and
  eight sequence samples. Every claim in the corpus, PLACEMENT.md and SEQUENCE.md holds but one ("Mermaid 11
  draws none" of a nested block's name: 12 draws none either).
- Sequence diagrams are where Mermaid 12 is closest. What is still true: it writes a message across the lifelines
  it passes and a frame's name over the lines (S3 is the rule it breaks), and nested frames nearly touch (S4).
  What it has and Merlive has not: a colour for each participant, and a destroyed participant drawn again where
  it ends. `seq-whole` was added to the corpus to show the first two, since `kinds/sequence.mmd` shows neither;
  `shown` in website.mjs names it as the sample a sequence is shown by. Its Mermaid picture was drawn alone, with
  the same command `npm run compare` runs.
- Not looked at one by one: the other four hundred pairs. `corpus/compare.html` is where to.

**0.6.3** (2 December 2026), pull request 26 from the branch `small-fixes-0.6.3`: four small things left over.
- Setup read a line for a shadow. `lifts` in site.mjs now counts a `box-shadow` only when a layer of it is
  outside the box and moved or blurred, so an underline drawn with `inset` and a focus ring are passed by. The
  site's own design file, set to `flat` by hand, is now what setup writes. skills.victorsaly.com's was read the
  same way and has not been made again.
- The command's deciding was written twice, in merlive.mjs and in `site/assets/draw.mjs`. It is once now, in
  `skills/merlive/scripts/draw.mjs`, which both ask. `after` is what it says of a block it leaves in the
  command's words, and `left` the same as a sentence of its own, for the page.
- The site has a share card: `scripts/card.mjs` draws `site/assets/card.png` with Chrome, in the light look
  whatever the machine is set to, and every page names it. It shows the example, so draw it again when the
  example or the look changes.
- The About box of the repository on GitHub was filled in on 2 December 2026 (description, the site's address
  and topics). It is not in the repository, so nothing here checks it.

**0.6.4** (not released yet), the pull request from the branch `crowded-lines`: the second of the three things
under "where Mermaid still reads better". Victor chose, of three ways, lines going to more sides over a shared
trunk (which P5 would need an exception for) and over a check alone.
- P9 is in PLACEMENT.md and `score()`. It holds only ends with a mark (an arrowhead, a circle): two bare ends
  6.8 px apart, as a mindmap's branches are and as two lines leaving a box left to right can be, are left.
  The comb of a mindmap's branches is still the open question it was.
- More about it: Its measure is `portClear` (10) in layout.mjs; the arrowhead's width is
  `limits.head` in score.mjs, which says what render.mjs draws and is not read from it.
- Placement: `setOffsets` lets a crowded side's lines out to `cornerClear` from its corners, and a pass at the
  end of `settleOnce` (only on the last settling, `fine`) moves a line off a crowded side to another of the
  ways it could have gone (`ways` on a route), nearest first, kept only when crowding falls and cost and shared
  paths do not rise.
- Not held to it: a junction, and a bar. A fork with a straight line and two more on one half of a 44 px face
  has them 6.8 px apart, because a line that steps aside from one leaving the box above moves half a port
  (`stepAside`). Holding bars to P9 means making that step a whole one, or the bar longer.
- Left: twenty into one is refused (four lines 9.1 px apart on the side). A box could take more by its far end
  or by the side away from where they come, round it; not tried.
- Slow before and still: thirty boxes into one takes about ten seconds, most of it in `reorder`, and breaks P5.

**0.6.5** (not released yet), the pull request from the branch `setup-in-browser`, which is on top of
`crowded-lines` (0.6.4, pull request 27, not merged when this was written). Victor asked for setup to open a
browser with the options to pick, as Impeccable's live mode does, and to be clearer.
- `--setup --open`: `choosing()` in merlive.mjs serves `setupPage({ live })` on 127.0.0.1 at an address with a
  key, takes `save` and `done`, and waits `looks.choosing` (thirty minutes) at most. `io.open` and `io.patience`
  are how the tests stand in for a browser and for waiting.
- "Never a question from the script" still holds: `--setup` alone asks nothing and waits for nobody. `--open` is
  the agent offering the choices, on a page in place of in the conversation (SKILL.md, section 5).
- The page wears Merlive's own look (its mark, paper and ink, one marigold, square corners), light whatever the
  reader's system is set to: Victor asked for the logo and for it not to be dark. Its values are in `own` in
  setup.mjs, the site's value for value. The diagram stands beside the choices on a wide screen and stays put.
  On a phone it is still above them. A preview in each tile (a still of flat beside soft) was thought of and
  left: the diagram itself shows it.
- Not looked at in a real browser by a person: the page was rendered headless, and the saving was exercised by
  the tests, not by clicking.

**0.6.6** (7 December 2026), pull request 29 from the branch `accent-words-and-shapes`. Victor asked for the
Next button's contrast first, then the newer shapes.
- Words on the accent: `onAccent()` in design.mjs gives the page's colour or the words' colour, whichever reads
  better on the accent, and black or white when neither reaches 4.5 to 1. It is the variable `--mv-on-accent`,
  used by the Next button and a step's number on both kinds of live page, and it is part of D1. D1 cannot fail
  on it (black or white always reaches 4.58), so no design that passed is now refused.
- The newer shapes: sixteen new shapes in shapes.mjs. Eight have an outline of their own (display, limit, tape,
  store, folder, bucket, cloud, bang), each given as corners by `cornersOf()`: the drawing is that polygon and
  a line is met by casting it at those corners (`reach()`), so the two cannot disagree. A new shape with an
  outline is a case in `cornersOf` and nothing else. Eight are a box with something on it or no box at all
  (tagged, browser, console, datastore, text, brace, brace-right, braces). A bolt, an hourglass and a person
  are a box with an icon: the thing alone has no room for words, and Mermaid's own drawing of each leaves the
  words out or under it.
- A mindmap's bang and cloud use the same two drawings, so nothing is said of them any more.
- Not done: `rect` and `rounded` are the design's own box, on purpose. A box with no outline still ends its
  lines where its edge would be, so an arrow stops a little short of the words; Mermaid's does the same.
  A browser's dots and a console's prompt are in the outline's colour and are faint on a pale design.

**0.6.7** (7 December 2026), pull request 30 from the branch `three-to-three`: the last of the three things
under "where Mermaid still reads better". Victor asked for it after the newer shapes.
- Why it was five lanes: left to right the end of a box is 44px. With every line into an end, each lane has
  three levels for six line ends, and the lines leaving a box and those entering the one beside it need levels
  apart or they run on each other; worked through, every way of sharing three levels has two lines on one. The
  note here before said "60px, four places 16px apart": the same thing, less exactly.
- What it took, each a general change in layout.mjs:
  - the gap route (`VHVH`: along, across in its room, down the gap beside the box and into its side) is one of
    the ways a crowded side may give a line up (`waysOf`), where it was only tried for a crossing beside a turn;
  - lines down one gap each have a column (`setColumns`), 16px apart, the one that turns in first nearest its
    box; they all had the middle of the gap, so a second was refused for lying on the first;
  - a gap too narrow for its columns to stay 12px from the boxes is made wider (`tight`, `opened`), as a room
    is for its tracks (`short`, `grown`), and everything is settled again;
  - two lines that meet one side of one box are moved off it together when no one move is free: one alone
    crosses the other.
- No corpus picture changed, and no example. The corpus has no three to three: it is in the tests.
- Found while checking against main: two to three and four to three left to right were refused and are now
  drawn; three to two left to right and four to three top to bottom are still refused, as they were.
- Three to three takes about 2.5 seconds to place either way.
- From review (Copilot, two comments): the columns of a gap are `columnsIn()`, pure and tested on its own
  (`test/columns.test.mjs`). A line coming up the gap puts nearest the box the one whose port is lowest, where
  it had been ordered as if it came down; and an outer gap, with no box past it, reaches further out for its
  columns instead of keeping 40px. Neither happens in any diagram tried yet (the corpus and the neighbouring
  cases above), so no picture changed. Lines that tie keep the order they came in: before their ports are
  known every port is 0, and reversing ties there made four to three refused.

**0.6.8** (7 December 2026), pull request 31 from the branch `refused-two`: the two diagrams 0.6.7 found
still refused. Victor asked for them next.
- Four to three top to bottom: a box's places shared with the box under it (`regroup`) were 10px apart, so a line
  leaving the upper box and one entering the lower crossed 10px from the turn of one. `setOffsets` now puts a
  line of one box and a line of the other, side by side in a shared group, 16px apart, as far as the side has
  room past the rest; the cheapest order then puts each box's lines together, one gap of 16 between them.
- Three to two left to right: D's end shares its places with A's, three lines in 13.6px a half, so C's line
  came in 6.8px from A's. The crowded-side loop (P9), when no line can be moved, now tries each order of a
  crowded side's shared places, moving no line, kept only where it adds no cost and lays no line on another. It
  is last on purpose: tried first, it took the place a line needed to move, and three to three was refused.
- No corpus picture changed, and no example. Checked against 0.6.7 on nineteen diagrams of two to five boxes
  each side, both ways: three were refused and are drawn (three to two left to right, four to three top to
  bottom, with and without a start box), three to three top to bottom went from ten crossings to nine, and the
  rest are as they were. Four to two left to right is still refused.

**0.6.9** (8 December 2026), pull request 32 from the branch `crowded-orders`: Copilot's review of 0.6.8,
left open when it was merged. Victor asked for it to be fixed before deploying.
- The last resort for a crowded side (0.6.8) kept the first order of one side's places that took a pair apart,
  and went round again. The next turn placed the lines again to try moving one (`again()`), which sorts every
  side afresh and keeps only what is cheaper, so the order was lost, and the same side was put right again
  until the turns ran out. Two three-to-two stages in a row, left to right, were refused for the second.
- Now every crowded side is tried in the one pass.
- Holding a kept order across rebuilds was tried too, as Copilot suggested, and taken out from review: no
  diagram found needs it. Three to five stages of three to two and back, left to right, draw the same with and
  without it, one of them using a held order sixteen times to no effect. It would matter where one side is put
  right by its order and a later turn moves a line for another; when a diagram shows that, it is the test for it.
- No corpus picture changed, and no example.

**0.6.10** (not released yet), the pull request from the branch `four-to-two`: the last diagram on the list where
Mermaid read better. Victor asked for it next.
- Four to two left to right was refused for two things at once. Moving boxes one lane at a time moved C out one
  lane past the rest; the lane it left empty gave the lines room, so that cost less, and closing the lane after
  took the room away: nine crossings where six are forced. And F's side had three lines 4.5px apart, which only
  the fine placing finds, after the boxes are placed.
- Now, when a side is still crowded once the lines are placed finely, and four lines or fewer are crowded
  (`weights.crowdedMost`), each box at an end of a crowded line is tried in every lane, the empty lanes closed
  up and the lines placed finely, and the cheapest lane that holds them apart with no more crossings is kept.
  Four to two puts D on the other side of the main path, six crossings.
- Costing every lane move closed up was tried first, and gives four to two too. It also moved three to three
  left to right off three beside three (0.6.7) to four shifted lanes, which the cheap placing costs less: three
  beside three was found the same way, with a lane left empty and then closed. So the moves are as they were,
  and only the last resort is costed closed up. Costing them so for good would need the cheap placing to agree
  with the fine one about three to three.
- Limited to four crowded lines because each try is a fine placing: twenty lines into one (refused, by design)
  took minutes when every box was tried.
- No corpus picture changed, and no example.

## Waiting on Victor

- **Publishing the site** is done for 0.6.0; after a change, it is the same command. `npm run site:deploy` builds it and deploys it with wrangler, which claims
  merlive.victorsaly.com and makes its DNS record (`site/wrangler.jsonc`, as skills.victorsaly.com's does). It is
  by hand, as that site's is. Look first: `npm run site:serve`.
- **What the site says of other tools** (`site/pages/why.md`, "Beside the other ways to a better diagram") is
  written from what the roadmap already said was borrowed, and from what each is known for. Victor should read it
  before it is public: it names beautiful-mermaid, D2, Structurizr, Ilograph, Excalidraw and draw.io.

- **Bands, and how much past a screen.** `timeline-whole` was 1108px in one row, 8px past the 1,100 a flow is
  turned at, and is now two bands with a long arrow between them. Should a timeline have some slack before it
  wraps, or is one limit for every kind right?
- **How a tree's lines leave a box** (from looking through the mindmaps). A box's lines to its children each leave
  by a port of their own, so four children make a comb of four lines a few pixels apart (`mindmap-bushy`). A tree
  is usually drawn with one trunk the branches leave from, but that is lines sharing a path, which P5 refuses. Is a
  shared trunk wanted, for a tree's lines that have nothing at their ends? And in `mindmap-tree` one parent's line
  to its second child leaves its bottom and the other's its right side: both clear, not alike.

- **Section names that do not line up.** In `timeline-direction-td-sections` the arrow from Tuesday into
  Friday comes in under the start of "Delivery", so the name went to the right end of its frame, as a flow's
  name does when the left is taken; "Buying" above is at the left. Should frames stacked in one column keep their
  names at one end (on a plate where a line comes in under one), or is the name clear of the line worth it?
- **Lanes off the main path, short lines or no crossing.** In the business analyst demo's service diagram OpenAI
  (linked to the question, Groq and the answer) is in the far lane and "Live AI stops" (linked to Groq only) in
  the near one, so two lines run long. Swapped, the "yes" line into OpenAI crosses Groq's line to "Live AI
  stops", which P4 refuses (checked: one crossing where none is forced). The one way with short lines and no
  crossing puts "Live AI stops" on the other side of the main path, where what feeds it goes, not what leaves it
  (P1). Is a box leaving to the other side worth shorter lines, or is the picture right as it is?
- **The site.** [skills pull request 11](https://github.com/victorsaly/skills/pull/11), which took "not released
  yet" off Merlive's page, was merged on 25 November. Whether the site was then built and deployed is not known
  here. If not, in the skills repository: `npm install`,
  `npm run build` (the Merlive page has never been built: it could not be, where it was written),
  `npm run cards` (the share card `public/og/merlive.png` is missing and the hub's card shows two skills), and
  `npm run deploy` (the site deploys by hand, so skills.victorsaly.com does not show Merlive until then).
- **His own diagrams turn.** A flow written left to right and wider than 1,100 px is now drawn top to bottom. Nine
  of the fifteen diagrams in his blog and the business-analyst demo do. He has not said whether the blog's should
  (`%% turn: no` keeps one as written).
- **Open questions on the site page**: the mark and the wordmark are proposals; whether Merlive wants a film as
  SideShot has.

## Next, in this order

1. **Where Mermaid still reads better**, from the comparison page:
   - (done in 0.6.7: three to three left to right is three beside three;)
   - (done in 0.6.8: three to two left to right and four to three top to bottom are drawn;)
   - (done in 0.6.10: four to two left to right is drawn;)
   - (done in 0.6.4: lines crowded on one side of a box are held apart by P9;)
   - (done in 0.6.6: all 53 newer `@{ shape }` names have a drawing.)
2. **The other kinds**, picked by what Victor's own repositories use, not by Mermaid's list. Twenty are left
   as Mermaid (the `kinds` list of `corpus/index.json`): gantt and journey, the charts (pie, xychart, quadrant,
   sankey, radar, treemap), gitgraph, zenuml and the rest. Each needs a way of drawing of its own.
   A kind of boxes and links (requirement, C4, block, architecture) can use the placement there is; a chart or a
   tree needs a way of drawing of its own, as a sequence diagram did (`sequence.mjs` is the pattern: read, place,
   check, with its rules written down first).
3. **What 0.1 left for later**: setup that reads colours from a Tailwind config; pan, zoom and search for big
   diagrams; a build step for docs sites; evals for the skill.

## What was decided, and why

Each of these was a choice somebody could reopen. The reason is here so that nobody reopens one by accident.

- **Mermaid stays the source, and no script changes it.** Merlive's own instructions are `%%` comments.
- **Placement is by rules that are checked, and a diagram that breaks one is not written.** A picture that passes
  and still looks wrong gets a new rule and its check.
- **Colours are the project's, read from its site, never chosen from palettes.** An author's own colour
  (`style B stroke:#c00`) is drawn in the design's nearest colour and named for its hue, so the contrast and
  colour-blind checks stay true. Victor was told and did not ask for the exact hex.
- **A shape is what its author drew, in the one footprint every box shares.** Victor asked for this after seeing
  rhombuses drawn as cut-corner boxes; a rhombus is as wide and as tall as its neighbours, not twice their size.
- **A crossing the diagram forces is allowed, and counted exactly** (P4): one for every two boxes of a rank that
  are each linked to the same two of another. Victor agreed; any other crossing in a small diagram is refused.
- **A flow too wide for a screen is turned top to bottom.** Victor agreed; the alternative was narrower boxes,
  which wrap labels onto more lines.
- **Icons are Merlive's own drawings**, found by Font Awesome's names. Nothing is fetched, and Font Awesome's art
  has its own licence. Brand marks are never drawn.
- **A class or entity box has one width for the diagram and its own height** (P2 keeps its columns, not its
  rows). Victor chose this over refusing such diagrams.
- **The main path is the usual case, not the longest way.** A fallback written as a worded link beside a plain
  one ("daily limit gone") was on the straight line in the business analyst demo; `%% main:` could fix it by hand,
  and 0.4.0's plan asked for it by rule. Where every link out of a box has words (a question's yes and no), there
  is no usual case to tell from them, and the longest way still is the main path.
- **A fork and a join are bare bars, with no words on them**, in a flowchart (`@{ shape: fork }`) as in a state
  diagram, as Mermaid draws them. Their label is kept for the side panel and a screen reader. Victor chose this
  over writing an author's label beside the bar, after the corpus sample that names every shape lost its "fork".
- **After 0.1.0, one pull request is one release**, and nothing goes straight to `main`.

## How to pick it up

```bash
npm run check      # every test, with coverage: must pass before and after
npm run examples   # draw the examples again
npm run coverage   # what is drawn of Mermaid, and the comparison page's Merlive side
npm run compare    # Mermaid's side of the comparison (needs mermaid-cli and Chrome), about three minutes
```

[AGENTS.md](../AGENTS.md) says how the code is laid out and written. Read it first. Then open
`corpus/compare.html` in a browser: it is the quickest way to see what Merlive does and where it falls short.
