# Entry Jump List

Jump to a headword in Hachidori Search without scrolling through long definitions. Each result gets one row, even when several dictionaries define it. Entries with the same spelling and different readings stay separate.

## Setup

Install **Entry Jump List** from the Script Store or import `script.js` under **Settings → Advanced → User scripts**. Allow user scripts and reload Search. Use the Default renderer with any built-in palette. No custom CSS is required.

The list appears when the active dictionary tab has multiple results. It follows the pinned headword as you scroll and updates when you change tabs or search again.

## Controls

- Click a headword to jump to it. With a row focused, use the arrow keys, Home or End.
- Open **•••** to choose Left, Right, Top or Bottom. Below 640 pixels wide, side layouts move above the results.
- Drag the divider to change the width or the number of rows. You can also focus the divider and use the arrow keys. Double-click it to reset the size.
- **Readings** and **Pitch colors** start on. Turn on **••• → Pitch graphs** to show a graph when a pitch pattern is available.
- **Reset defaults** restores the starting layout and display settings.

Layout and display changes last until Search reloads. For different starting values, edit `defaults` at the top of the script. Use `left`, `right`, `top` or `bottom` for `edge`, a pixel value for `width`, and 1 to 4 for `rows`. Editing a Store package in Hachidori makes it a personal copy.

## Pitch accents

Pitch graphs are off by default. You can toggle them independently of pitch colors and readings. To start every search page with graphs enabled, set `graphs` to `true` in `defaults`.

Each dot represents a mora. A ring marks the drop, and the dashed line leads to the pitch of a following particle. For example, 橋 and 端 both rise on し, but only 橋 drops before the particle.

If Hachidori provides a category without a clear pitch pattern, the headword keeps its color and the graph stays hidden. Entries without pitch data use the normal text color.

These controls only affect the jump list. When Hachidori blurs a definition, the list hides its reading and pitch information until it is revealed.
