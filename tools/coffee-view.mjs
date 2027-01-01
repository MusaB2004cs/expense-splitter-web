// قطّة / Gatta: what the coffee's two drawings share (round 5.3), so they agree: one viewpoint above the floor (pour-core.js
// keeps it, for pour.js too) for the dallah's picture (tools/dallah.mjs) and the finjans (tools/art.mjs); and the
// picture's box and its window, which the glass over the window (#g-dallah-glass, tools/art.mjs) and pour.js fit.
import { createRequire } from 'node:module';

export const ELEV = createRequire(import.meta.url)('../pour-core.js').ELEV; // degrees
export const DALLAH_VIEW = [-24, 56, 222, 210]; // the picture's box, in the drawing's units: x, y, width, height
export const DALLAH_BASE = [112, 250]; // the middle of the dallah's foot, on the floor; its axis is x = 112
export const DALLAH_WINDOW = { cx: 112, cy: 230, rx: 22.5, ry: 16.6, band: 0.2 }; // the opening, an ellipse on the screen; the brass band round it, a fifth as wide again
