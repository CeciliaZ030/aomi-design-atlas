# Aomi — Design Atlas, Vol. 01

Open Aomi-Design-Atlas.html in a modern browser. The publication is self-contained. No network connection, sign-in or wallet is needed. The swap demo runs entirely in memory, uses illustrative rates and never sends transactions.

Drag the orbit on the cover. Use the index, the chapter strip or the left and right arrow keys to navigate. Pause controls apply to all studies. The initial playback setting respects reduced motion. The Resources menu exports the palette, typography and timing tokens, the logo and the current orbital canvas.

## Build

From the source directory run `python3 build.py` with Python 3.10 or newer. This creates atlas.html using the standard library. The page file is the HTML shell. The style file contains CSS. The app file contains the chapter content, tokens and behavior. art.js draws the procedural canvas artwork. checks.py optionally exercises the build using Python Playwright and Chromium at /usr/bin/chromium.

## Assets

The Aomi mark, hero photograph-style artwork and PT Serif, Geist and Geist Mono font files come from Aomi's landing assets. See the three included font licenses. The Observatory, Pool and Cathedral are stills from After Sleep PHASE v1. This atlas is a design proposal for review.
