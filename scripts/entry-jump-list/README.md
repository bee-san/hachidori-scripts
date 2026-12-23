# Entry Jump List

Jump to a headword in Hachidori Search without scrolling through long definitions. Each result gets one row, even when several dictionaries define it. Entries with the same spelling and different readings stay separate.

## Setup

Install **Entry Jump List** from the Script Store or import `script.js` under **Settings → Advanced → User scripts**. Allow user scripts and reload Search. Use the Default renderer with any built-in palette. No custom CSS is required.

The list appears when the active dictionary tab has multiple results. It follows the pinned headword as you scroll and updates when you change tabs or search again.

## Controls

- Click a headword to jump to it. With a row focused, use the arrow keys, Home or End.
- Open **•••** to choose Left, Right, Top or Bottom. Below 640 pixels wide, side layouts move above the results.
- Drag the divider to change the width or the number of rows. You can also focus the divider and use the arrow keys. Double-click it to reset the size.
- Toggle **Readings** and **Pitch accents** independently. Hover over an accented entry to see its pitch category.
- **Reset defaults** restores the starting layout and display settings.

Layout and display changes last until Search reloads. For different starting values, edit `defaults` at the top of the script. Use `left`, `right`, `top` or `bottom` for `edge`, a pixel value for `width`, and 1 to 4 for `rows`. Editing a Store package in Hachidori makes it a personal copy.

## Pitch accents

The list uses the category Hachidori selected for each headword and its palette color. A number in brackets marks the downstep. For example, 橋 [2], 箸 [1] and 端 [0] share the reading はし. If the exact position is unavailable or ambiguous, the list shows the category instead. Entries without pitch data keep the normal text color.

The list has its own pitch toggle. It never changes the popup's settings. When Hachidori blurs a definition, the list hides its reading and pitch information until it is revealed.
