# Words worth explaining

Some words in a story are heard often and understood vaguely: _fezleke_, _istinaf_, _jurisdiction_. The Write run picks up to four per story and language and writes a short plain note for each (docs/publishing.md, "Words worth explaining"). The reader can open the note on the word itself, without leaving the sentence.

**The cue is not an underline** (the owner's call: an underline reads as a link or a spelling mark). A marked word sits on a faint field in the section's hue, with rounded corners, and a small open ring after it: a station from the day line, the same mark the Stations icons are built from. The field says "this word is different"; the ring says "there is more here". On hover, or while the note is open, the field gets a little stronger and the ring fills, as a station does when it is reached. The text itself keeps the body colour and weight, so the line still reads as one line.

**Once per page.** A word is marked only where the reader first meets it, in page order: the news line, the three summary lines, then the full story. Headlines are never marked. With at most four per story, a screen has at most one or two marks, so the text never turns into a glossary.

**The note** opens right under the word: a small panel on the surface colour with the term in the headline face and one or two sentences in the body face, at most 320 px wide and nudged in from the screen edges (above the word when there is no room below). One note is open at a time.

- With a mouse, resting on the word opens it after a short pause, and moving away closes it; a click keeps it open.
- On touch, a tap opens it, and a tap on the word again or anywhere else closes it.
- From the keyboard the word is a button: Enter opens it, Escape closes it and returns focus to the word. Screen readers hear the word as a collapsed or expanded button with the note after it.

No hint text tells the reader what to do (the Never list: no copy that describes the UI); the field and ring are the invitation, and the first tap teaches it.

Code: `Marked.astro` (the mark and the note), `TermNotes.astro` (opening and closing, once per page), `markTerms` in `packages/core/src/terms.ts`.
