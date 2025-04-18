// Handles Canvas creation and rendering updates

import { gridX, gridY, baseRadius, radiusScale, baseOpacity, opacityScale, maxCircleRadius } from 'config';
import { getField, getWaveComposition } from 'field';
import { WAVE_TYPES, DEFAULT_WAVE_TYPE } from './systems/waves/WaveTypes.js';

let canvas;
let ctx;
let width, height;
let pixelRatio = window.devicePixelRatio || 1; // For sharper rendering on high-DPI screens
let spacingX, spacingY;

/** Creates the Canvas element and gets its 2D context */
export function initializeCanvas(container) {
  canvas = container.querySelector('#viz-canvas');
  if (!canvas) {
      console.error("Canvas element not found!");
      return null;
  }
  ctx = canvas.getContext('2d');

  // Set initial canvas size based on container, considering device pixel ratio
  handleResize(container);

  return canvas;
}

/** Updates the visual properties of the dots based on field state */
export function render() {
  if (!ctx || !canvas) return;

  const field = getField();
  const waveComposition = getWaveComposition();

  // Clear canvas (adjusting for pixel ratio)
  ctx.clearRect(0, 0, width * pixelRatio, height * pixelRatio);

  // Could optimize by only clearing/drawing changed areas, but full redraw is simpler for now
  for (let y = 0; y < gridY; y++) {
    for (let x = 0; x < gridX; x++) {
      if (!field[y] || typeof field[y][x] === 'undefined') continue;

      let z = field[y][x];

      // Calculate position (adjusting for pixel ratio)
      const cx = x * spacingX * pixelRatio;
      const cy = y * spacingY * pixelRatio;

      // Calculate radius (adjusting for pixel ratio)
      let r = (baseRadius + radiusScale * Math.abs(z)) * pixelRatio;
      r = Math.max(0.5 * pixelRatio, r);                 // Ensure minimum radius
      r = Math.min(r, maxCircleRadius * pixelRatio);     // Cap maximum radius

      // Calculate color based on wave composition
      const comp = waveComposition[y][x];
      
      // Calculate alpha
      let alpha = baseOpacity + opacityScale * Math.max(0, 1 - Math.abs(z) * 3);
      alpha = Math.max(0, Math.min(1, alpha)); // Clamp alpha

      // If we have wave composition, blend the colors
      let rComp, gComp, bComp;
      
      if (Object.keys(comp).length > 0) {
        // Get the total magnitude for normalization
        let totalMagnitude = 0;
        for (const value of Object.values(comp)) {
          totalMagnitude += Math.abs(value);
        }
        
        // Color components start at 0
        rComp = 0;
        gComp = 0;
        bComp = 0;
        
        // Blend colors from each wave type based on relative strength
        for (const [waveId, value] of Object.entries(comp)) {
          // Get wave color
          const waveType = WAVE_TYPES[waveId.toUpperCase()] || WAVE_TYPES.STANDARD;
          const waveColor = value > 0 ? waveType.color.positive : waveType.color.negative;
          
          // Calculate weighted contribution
          const weight = Math.abs(value) / totalMagnitude;
          
          // Add weighted color components
          rComp += waveColor.r * weight;
          gComp += waveColor.g * weight;
          bComp += waveColor.b * weight;
        }
        
        // Ensure values are in valid range
        rComp = Math.min(255, Math.max(0, Math.round(rComp)));
        gComp = Math.min(255, Math.max(0, Math.round(gComp)));
        bComp = Math.min(255, Math.max(0, Math.round(bComp)));
      } else {
        // Fall back to the default coloring if no composition exists
        if (z > 0) {
          // Positive displacement: Brighter, reddish/pinkish hues
          rComp = Math.min(255, 81 + z * 200) | 0;
          gComp = Math.max(0, 255 - 50 * z) | 0;
          bComp = Math.max(0, 225 - 130 * z) | 0;
        } else {
          // Negative displacement: Brighter, bluish/teal hues
          rComp = Math.min(255, 133 - z * 80) | 0;
          gComp = Math.min(255, 167 + z * 190) | 0;
          bComp = Math.min(255, 243 + z * 70) | 0;
        }
      }
      
      // Create the final color
      const col = `rgba(${rComp}, ${gComp}, ${bComp}, ${alpha.toFixed(3)})`;

      // Draw the circle
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, 2 * Math.PI);
      ctx.fillStyle = col;
      ctx.fill();
    }
  }
}

/** Recalculates spacing and canvas dimensions on resize */
export function handleResize(container) {
  if (!canvas || !ctx) return;

  pixelRatio = window.devicePixelRatio || 1;
  width = container.clientWidth;
  height = container.clientHeight;

  // Set logical size
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  // Set actual drawing buffer size (scaled for high-DPI)
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;

  // Recalculate spacing based on logical size
  spacingX = width / (gridX - 1);
  spacingY = height / (gridY - 1);

  // Optional: Redraw immediately after resize for responsiveness
  // render(); // Be careful, might cause performance issues if resize events fire rapidly
}

/** Getters for layout calculation needed by input module */
export function getSpacing() {
  // Return spacing based on logical size
  return { spacingX, spacingY };
}

export function getCanvas() {
  return canvas;
}

export function getCanvasContext() {
    return ctx;
}

export function getDimensions() {
    // Return logical dimensions
    return { width, height };
}