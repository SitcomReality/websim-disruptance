// Main application entry point

import { initializeSVG, render, handleResize, getSVG } from './renderer.js';
import { stepField, excite } from './field.js';
import { setupInputHandlers } from './input.js';
import { spontaneousInterval, spontaneousChance, spontaneousMinIntensity, spontaneousMaxIntensity, gridX, gridY } from './config.js';

const container = document.getElementById('viz-container');

// Initialization
const svgElement = initializeSVG(container);
setupInputHandlers(svgElement); // Pass svg element if needed by input module later

// Animation Loop
function animate() {
  // Run multiple simulation steps per frame for smoother ripples
  for (let i = 0; i < 2; i++) {
    stepField();
  }
  render();
  requestAnimationFrame(animate);
}

// Start animation
animate();

// Spontaneous Disruptions
setInterval(() => {
  if (Math.random() < spontaneousChance) {
    // Excite a random grid point
    const rx = Math.floor(Math.random() * gridX);
    const ry = Math.floor(Math.random() * gridY);
    const strength = spontaneousMinIntensity + (spontaneousMaxIntensity - spontaneousMinIntensity) * Math.random();
    // Use grid coordinates directly now
    excite(rx, ry, strength);
  }
}, spontaneousInterval);


// Handle window resize
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        handleResize(container);
        // Potentially reset field or adjust simulation if needed on resize
    }, 100); // Debounce resize event
});