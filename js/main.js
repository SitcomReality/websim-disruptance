// Main application entry point

import { initializeCanvas, render, handleResize, getCanvas } from 'renderer';
import { stepField, excite } from 'field';
import { setupInputHandlers } from 'input';
import { spontaneousInterval, spontaneousChance, spontaneousMinIntensity, spontaneousMaxIntensity, gridX, gridY } from 'config';

const container = document.getElementById('viz-container');

// Initialization
const canvasElement = initializeCanvas(container);
if (canvasElement) {
    setupInputHandlers(canvasElement); 
} else {
    console.error("Failed to initialize canvas.");
    // Optionally display an error message to the user
}


// Animation Loop
function animate() {
  // Run multiple simulation steps per frame for smoother ripples
  for (let i = 0; i < 2; i++) {
    stepField();
  }
  render(); 
  requestAnimationFrame(animate);
}

// Start animation only if canvas initialized
if (canvasElement) {
    animate();
}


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