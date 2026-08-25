MAIE hero films (optional drop-in)
==================================

The site works fully without these files — the hero and editorial sections
fall back to their campaign stills with a slow Ken Burns motion.

To enable the Seedance 2.5 films, download these two generations from the
Higgsfield library (account: the one used to generate the campaign,
created 25 Aug 2026) and place them in this folder:

1. hero-film.mp4   — job a817cb41-9fba-4ad3-998a-0376f56a760a
   "MAIE hero film" — 8 s, 16:9. Re-encode for web:
   ffmpeg -i in.mp4 -vf scale=1280:-2 -c:v libx264 -crf 27 -preset slow -an -movflags +faststart hero-film.mp4

2. satin-loop.mp4  — job cc38d2a3-6a80-4c8b-96bc-f74e042e03e6
   "Rose satin texture loop" — 5 s, 3:4. Re-encode:
   ffmpeg -i in.mp4 -vf scale=720:-2 -c:v libx264 -crf 28 -preset slow -an -movflags +faststart satin-loop.mp4

No other changes are needed — the pages already reference these filenames.
