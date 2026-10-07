# Type ladder

Three steps do the work on a bulletin: the hour, the lead headline, everything else.

- **Section names are labels**, not headlines: 19 px on phones, 21 px from 768 px, in ink.
- **The top story's headline is the largest headline**: 32 px on phones, 40 px on the two-column layout, 34 px in the three-station layout. Other sections' leads sit one step below (27 to 30 px).
- **Colour marks, words stay in ink.** A section's hue lives on its station, its icon and its stretch of the line. Text is never set in a section's colour, so a page has one accent at a time and every word keeps full contrast.

## Widths

- Up to 767 px: one column on the upright day line. The line sits 14 px closer to the edge than before, which gives headlines and photos the room.
- 768 to 1099 px: each section is a lead on the left with the rest stacked beside it.
- From 1100 px: the day line lies flat and each section is a station with its own column.

## Even columns

Where the three sections sit side by side (from 1100 px), every column runs the height of the tallest one.

- **Read stories stay in place.** They turn quieter (title in the meta colour, picture dimmed) instead of folding into "1 read", which used to empty a column. Narrower layouts still fold, where a shorter list is the point.
- **A lead photo grows** into spare height in its column, up to 520 px.
- **A light section says more per story** (`lib/balance.ts`): its rows show their one-line gist, and a lead without a photo shows "why it matters" under "what happened".
- **A section with one story and no photo sets it large**: a 44 px headline, "what happened" at 20 px, then "why it matters" and "what's next". The words are the picture.
