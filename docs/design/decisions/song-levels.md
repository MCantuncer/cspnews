# Daily Song levels: Rookie and Pro (first named Easy and Spicy)

The levels were renamed Rookie / Pro (Çaylak / Usta) on 2026-11-28; see games-home.md. The text below keeps the first names where it records history.

Asked for by Can on 2026-11-28: the songs were easier than he expected. Keep today's set as **Easy**, add a harder level that pushes "a bit, not gourmet", with a name that is funny but gives nothing away.

## What changes between the levels

Only the songs. Rules, clips and points are the same, so a score means the same thing on both.

- **Easy** (Kolay): the songs everyone hums within seconds, `data/picks/<genre>.txt`, at `/song`.
- **Spicy** (Acılı): well-known songs by well-known artists that are not the first hit anyone thinks of (Tarkan's "Pare Pare" rather than "Şımarık"), `data/picks/hard/<genre>.txt`, at `/song/spicy`. No song is in both levels (a test checks it).

Each level has its own set number (Spicy set 1 was 2026-11-28), its own day in progress, stats and streak in the browser (Easy keeps its first storage keys, so nobody loses a streak), its own friend link and its own board (Easy keeps the board name it started with).

## The switch

Two quiet words beside the round's title, **Easy** and **Spicy**, the one being played in ink and underlined; a green dot marks a level already finished today, as on the word game's EN / TR. It sits beside the genre and not in the top row, which already holds the Word / Song switch and two icons and would overflow on a 360 px phone. The "1 of 4" it replaces was saying what the progress bar already shows; it stays for screen readers.

After the score, if the other level is still open today, one full-width row leads to it ("Up for more? Today's Spicy songs").

## After a round

The reveal had grown into a long scroll on phones that said things twice (the waveform, "30 s", the list of tries and the cover all at once). It is now one picture that fits a 390 × 844 screen: the cover large with the play button on its corner, the song beside it, the points with a small mark per try, the links, and **Next song**.

## The score screen

The title is the day ("Saturday", "Cumartesi") instead of "Song set 2", which read like a file name. The level, set number and date stay in the share text and for screen readers.

## Its own name, apart from the music

Can, 2026-11-28: the word game and the song game should be told apart, and the song game must not blur into the daily music (15 songs in three genres). "Günün Şarkısı" sat right beside "Günün müziği" in Contents, and Contents had no song game row at all.

- Each row has its own short name (Can chose them from two sets on 2026-11-28): the music is **Mixtape** (Kaset), the word game **Five Letters** (Beş Harf), the song game **What's Playing?** (Ne Çalıyor?). The line under each name says what it is, so the name can have character. Page titles and share texts use the same names; the Word / Song switch at the top of the games keeps its short words, since the full names wrap on a 360 px phone.
- Contents lists the music first, then the two games, each with its own mark: the word game's three tiles, and for the song game a short clip of sound bars with a play arrow (the music keeps its record).
- The song game's row says where today stands in a few plain words, and once a level is started a small mark at the right shows it: the level's name over four short bars, one per song, in the genre's colour when named, dim when missed, open while still to play (Easy, then Spicy). The words before playing: "Name the song from 0.1 s. Easy or Spicy." Then "3 songs left in Easy.", "Easy: 340 points. Spicy next.", and at the end "340 + 180 points today." (Can, 2026-11-28, asked for better lines and design for them.) The icon turns green once both levels are done.
- The page after a bulletin ("You're caught up") offers the song game beside the word game.
