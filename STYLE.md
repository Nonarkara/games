# Non-Gaming System — deliberate visual choices

The product is a browser arcade, not a generic productivity dashboard.
Preserve the dark cartridge floor, amber action ink, original game artwork,
pixel sprites, Jost reading face and JetBrains Mono score face. These are
established product choices, not permission for illegible text or inflated UI.

## Homepage hierarchy

Named grid: modular, as a bento (owner, 21 December 2026). Balance: of weight and
of composition. Hierarchy: the size of a tile says how much it matters. Function:
every tile does a job. The order comes from the boarding-pass law: answer the
visitor's questions in the order they ask them.

1. Start, the largest tile: what this is, and one amber quick-play action. The
   cabinet portrait fills its right side; on phones the text stands alone.
2. The house game, with its art at a size where the drawing reads.
3. Today's five, a quiet list.
4. A returning player gets one strip above these: where they left off.

Browsing is not a bento. The 108 games are equals, so they stay an even grid:
name, what you do, how long. No internal codes, no zero scores, no "All" ages.
Discovery alternatives and mood choices remain in a named native disclosure. Do
not turn all pickers back into equal-weight primary buttons, hide the
explanation on phones, or let hovering over the list change a tile.

Home tile styles live only in `css/hierarchy.css`.

Keep source order and keyboard order aligned. No idle homepage animation.
Spacing uses 4/8/12/16/24/32px. Buttons fit labels; no decorative logo boxes.
New games and their playfields may use task-specific palettes and geometry.

Rendered homepage budgets live in `scripts/hierarchy-browser.mjs`. A real game
name—not only its card border—must enter the first screen. This gate does not
replace independent screenshot review or the shared geometry/contrast audit.
