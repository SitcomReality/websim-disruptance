// Handles user input (pointer events)

import { excite } from 'field';
import { getSpacing, getCanvas, getDimensions } from 'renderer';
import { clickStrength, dragStrength, gridX, gridY } from 'config';

let dragging = false;

/** Maps pointer coordinates to grid coordinates */
function getGridCoordinates(event) {
  const canvas = getCanvas();
  if (!canvas) return null;

  const { spacingX, spacingY } = getSpacing();
  const { width, height } = getDimensions(); 
  const rect = canvas.getBoundingClientRect();

  // Calculate click position relative to the canvas's logical top-left corner
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  // Check if click is within logical bounds
  if (x < 0 || x > width || y < 0 || y > height) {
      return null; // Click is outside the canvas area
  }

  // Calculate grid coordinates based on logical position and spacing
  let gx = Math.round(x / spacingX);
  let gy = Math.round(y / spacingY);

  // Clamp coordinates to grid bounds
  gx = Math.max(0, Math.min(gridX - 1, gx));
  gy = Math.max(0, Math.min(gridY - 1, gy));

  // Return grid coordinates and original logical canvas coordinates
  return { gx, gy, canvasX: x, canvasY: y };
}

/** Sets up event listeners for pointer interactions */
export function setupInputHandlers(targetElement) { 
    if (!targetElement) {
        console.error("Target element not provided for input handlers.");
        return;
    }

    targetElement.addEventListener('pointerdown', e => {
        const coords = getGridCoordinates(e);
        if (coords) {
            dragging = true;
            excite(coords.gx, coords.gy, clickStrength);
            targetElement.setPointerCapture(e.pointerId); 
        }
    });

    targetElement.addEventListener('pointermove', e => {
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
            // Check if the element still has capture before releasing
            if (targetElement.hasPointerCapture(e.pointerId)) {
                targetElement.releasePointerCapture(e.pointerId);
            }
        }
    };

    targetElement.addEventListener('pointerup', stopDragging);
    targetElement.addEventListener('pointerleave', stopDragging); 
    targetElement.addEventListener('pointercancel', stopDragging); 
}