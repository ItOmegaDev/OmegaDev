# Growth log

Short, reusable lessons from work on this project. One entry per non-trivial change:
root cause, transferable rule, and the signal that should trigger the rule next time.

## 2026-12-03 - a fixed WebGL layer needs a lifecycle

**Root cause:** the scene canvas was `position: fixed` but the render loop stopped when the hero
left the viewport. The last hero frame stayed on screen behind the work, engineering and about
sections, so the monolith sat under body copy. On mobile it made the EdgeProxy summary unreadable.

**Rule:** any fixed background layer must have an explicit visibility lifecycle tied to the sections
it serves. If it cannot be fully occluded by content, fade or pause it - do not let a stale frame
become the background of unrelated text.

**Signal:** a screenshot where a decorative object crosses body copy, or text contrast that changes
as the page scrolls. Check the layer's computed opacity at each section, not only at the top.

## 2026-12-03 - diagram coordinates belong to one system

**Root cause:** the infrastructure nodes were positioned in CSS percentages while the wires were
drawn in a 900x620 SVG viewBox with a different effective aspect ratio. The lines looked plausible
until a selected path lit up and visibly stopped short of its node.

**Rule:** when nodes and links share a canvas, both must use the same coordinate space. Prefer
percentage space with `preserveAspectRatio="none"` and `vector-effect="non-scaling-stroke"` for
links, so the geometry survives every breakpoint.

**Signal:** an interactive highlight exposes a gap that static decoration hides. If a polygon only
looks right at one width, it is wrong at the others.
