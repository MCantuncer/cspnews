# House illustrations

Our own drawings for a story that would otherwise show no picture: no photo, no chart, no map and no logo (Can, 2026-11-30: "only when nothing else fits"). They replace the outlets' banner graphics and stock images, which are never shown.

- **The look.** Line drawings in the language of the Stations icons: the day line runs across the frame, the drawing stands on it in `--ink2`, its quiet parts in `--line2` and hairlines in `--line`, and one filled station in the section's colour marks the point of the story (the ball on the centre spot, the pivot of the scales, the speaker's seat). No fills, gradients, people or text.
- **The set.** Earthquake, storm, space, health, election, court, parliament, broadcast, football, diplomacy, energy, transport, markets and chips/AI (`apps/web/src/lib/illustrations.ts`). Each also names the square its 64 px thumbnail crops, and the thumbnail draws its lines thicker.
- **The pick.** Rules only (`apps/web/src/lib/illustration-topic.ts`): the first topic in that order whose words appear in the title, short title or first summary line of either version, so English and Turkish readers see the same drawing. Tech stories try space and chips first. A story that matches nothing shows nothing.
- **Once per list.** In Contents and the one-minute page a drawing shows the first time its topic comes up in the bulletin, and later stories with the same topic show none, so a list never repeats a picture. The story page always shows its drawing.
- **Credit.** The story page's caption says "CSPNews illustration" ("CSPNews çizimi"), so nobody takes it for a photo.
