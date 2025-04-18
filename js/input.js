// Handles user input (pointer events)

import { excite } from './field';
import { getSpacing, getSVG, gridX, gridY } from './renderer';
import { clickStrength, dragStrength } from './config';

let dragging = false;

/** Maps pointer coordinates to grid coordinates */
function getGridCoordinates(event) {
  const svg = getSVG();
  if (!svg) return null;

  const { spacingX, spacingY } = getSpacing();
  const rect = svg.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // Clamp coordinates to grid bounds before rounding
  const gx = Math.max(0, Math.min(gridX - 1, Math.round(x / spacingX)));
  const gy = Math.max(0, Math.min(gridY - 1, Math.round(y / spacingY)));

  // Also return original SVG coordinates for potential future use
  return { gx, gy, svgX: x, svgY: y };
}


/** Sets up event listeners for pointer interactions */
export function setupInputHandlers() {
    const svg = getSVG();
    if (!svg) {
        console.error("SVG element not found for input handlers.");
        return;
    }

    svg.addEventListener('pointerdown', e => {
        dragging = true;
        const coords = getGridCoordinates(e);
        if (coords) {
            excite(coords.gx, coords.gy, clickStrength);
        }
        svg.setPointerCapture(e.pointerId); // Capture pointer for consistent move/up events
    });

    svg.addEventListener('pointermove', e => {
        if (!dragging) return;
        const coords = getGridCoordinates(e);
        if (coords) {
            // Apply weaker excitation during drag
            excite(coords.gx, coords.gy, dragStrength);
        }
    });

    const stopDragging = (e) => {
        if (dragging) {
            dragging = false;
            svg.releasePointerCapture(e.pointerId);
        }
    };

    svg.addEventListener('pointerup', stopDragging);
    svg.addEventListener('pointerleave', stopDragging); // Stop dragging if pointer leaves SVG
    svg.addEventListener('pointercancel', stopDragging); // Handle unexpected cancellations
}