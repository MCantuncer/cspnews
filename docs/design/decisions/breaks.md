# Breaks

A small circle in the header, just left of the reader corner, reminds the reader to move after a long stretch of reading and shows how. Code: `components/breaks/BreakCorner.astro`, `lib/breaks.ts` (routines, reminder state, words), `lib/break-figure.ts` (the figure) and `lib/break-ui.ts` (the browser side).

## The circle

- A ring fills with reading time: seconds count only while the page is open and in view. The default is every 45 minutes; the reader can pick 30, 45, 60 or Off.
- Inside the ring is the guide's head in miniature (a globe with its face dot), so it never reads as the account avatar.
- When the ring is full, the ring and the face dot take the hour's colour and stay still. No badge, popup, sound, blinking or pulsing. Ignoring it costs nothing.
- Off keeps the circle, empty, so the routines stay one tap away.

## The routines

Four routines of about a minute: Neck (look down, turn to each side, ear towards each shoulder, half circles in front), Shoulders (shrug, roll back, squeeze), Eyes (a far point for 20 seconds, then eyes closed) and Breathe (in for four, out for six). Neck is offered first; after that, the routine done longest ago.

Safety: moves are slow and eased, with holds; the head never tips back (pitch stays at or above level) and half circles stay in front. One line asks the reader to move only as far as is comfortable and to stop if anything hurts. `breaks.test.ts` checks the limits.

## The figure

Shoulders, a neck and a head drawn as a globe, seen from slightly above. A meridian and an equator cross at the face, marked by one dot in the hour's colour, so a turn, nod or tilt reads at a glance without drawing a face. The back halves of the two lines show faintly dashed through the head. The routine runs as stations on a line, like the day line, with a large count for each hold.

The figure animates only while a routine plays and stops at its end. Under reduced motion it moves between still poses.

## Encouraging, never pushing

When a routine ends: "Done", today's count in words ("Your second break today."), Back to reading as the main button and one more routine offered. No streaks and nothing about missed breaks.

## Storage

Everything lives in this browser under `cspnews:breaks`. Nothing is sent to a server.
