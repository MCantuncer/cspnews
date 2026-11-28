# Games home, and each game its own section

Can, 2026-11-28: the Word / Song switch made the two games look like one page with two tabs. Contents also had two rows that led to the same place, and there was no starting page for Games. He also found the Easy / Spicy words "this much simple" and asked for marks that explain themselves.

## Games is a place with a home

- The header's **Games** (Oyunlar) now opens `/games` (`/tr/games`) instead of the word game.
- The page has the title, one line ("Two short games, new every day at midnight, Istanbul time."), then one section per game, split by hairlines. Each section has:
  - **Its own mark:** a played row of tiles for Five Letters (KAHVE in Turkish, LIGHT in English, in the game's green, yellow and grey), and a short burst of sound bars in the four genre colours for What's Playing?.
  - **Its name, large, with what it is in one sentence.**
  - **Five Letters:** where today stands once started (the badge and six try marks, as in Contents), and "Play in Türkçe · English".
  - **What's Playing?:** one row per level, each with its chilli mark, its line ("The songs everyone knows." / "Known songs, not the first hit you think of."), and today's four bars and points.
- Contents keeps its two rows. Each goes straight into its game.

## Each game page stands alone

The Word / Song switch is gone. It replaces the "one bar for both games" rule in `games.md`. The top of each game now has a back chevron to Games and the game's own name ("Ne Çalıyor?", "Beş Harf"), with the help and stats icons at the right as before.

## Level marks: a volume knob

Each level has a small volume knob, and its dial shows the level: Easy is turned a quarter of the way, Spicy all the way up. The knob is drawn in ink and the unlit part of the dial is faint. It is music's own way of saying "more", and it is calm enough to sit beside a headline. Can found the first try, chillies (one green for Easy, three red for Spicy), cringe, then asked for a mark that is "professional, with some swag".

- The marks sit on the level switch beside the round title and on the Games page, drawn by `levelMark()` (lib/song.ts) with `styles/song-levels.css`.
- On narrow phones the switch drops under the round title instead of running off the edge.
