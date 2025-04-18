// Main application entry point

import { initializeCanvas, render, handleResize, getCanvas } from 'renderer';
import { stepField, excite } from 'field';
import { setupInputHandlers } from 'input';
import { spontaneousInterval, spontaneousChance, spontaneousMinIntensity, spontaneousMaxIntensity, gridX, gridY } from 'config';
import { initializeUi } from 'ui/manager';
import { initializeResources } from './systems/resources/ResourceManager.js';
import { initializeDisruptors, useDisruptor } from './systems/disruptors/DisruptorManager.js';
import { initializePatterns } from './systems/patterns/PatternManager.js';
import { initializeChallenges } from './systems/challenges/ChallengeManager.js';
import { initializeGameState } from './game/GameState.js';
import { initializeGameModes } from './game/GameModeManager.js';
import { initializeFieldStability } from './systems/stability/FieldStabilityManager.js';
import { initializeAnomalies } from './systems/anomalies/AnomalyManager.js';
import { initializeRecovery } from './systems/recovery/RecoveryManager.js';
import { initializeWaveTypes } from './systems/waves/WaveManager.js';

const container = document.getElementById('viz-container');

// Initialize core systems
initializeUi();
initializeGameState();
initializeGameModes();
initializeResources();
initializeDisruptors();
initializePatterns();
initializeChallenges();
initializeFieldStability();
initializeAnomalies();
initializeRecovery();
initializeWaveTypes();

// Canvas initialization
const canvasElement = initializeCanvas(container);
if (canvasElement) {
    // Modified input handler to use disruptors
    setupInputHandlers(canvasElement, (x, y) => {
      useDisruptor(x, y);
    }); 
} else {
    console.error("Failed to initialize canvas.");
}

// Game state
let gamePaused = true;

// Animation Loop
function animate() {
  if (!gamePaused) {
    // Run multiple simulation steps per frame for smoother ripples
    for (let i = 0; i < 2; i++) {
      stepField();
    }
  }
  render(); 
  requestAnimationFrame(animate);
}

// Start animation only if canvas initialized
if (canvasElement) {
    animate();
}

// Listen for game state changes
document.addEventListener('game:start', () => {
  gamePaused = false;
});

document.addEventListener('game:pause', () => {
  gamePaused = true;
});

document.addEventListener('game:resume', () => {
  gamePaused = false;
});

document.addEventListener('game:over', () => {
  gamePaused = true;
});

// Spontaneous Disruptions
setInterval(() => {
  if (!gamePaused && Math.random() < spontaneousChance) {
    // Excite a random grid point
    const rx = Math.floor(Math.random() * gridX);
    const ry = Math.floor(Math.random() * gridY);
    const strength = spontaneousMinIntensity + (spontaneousMaxIntensity - spontaneousMinIntensity) * Math.random();
    
    // Use random wave type for spontaneous disruptions
    const waveTypes = ['standard', 'harmonic', 'quantum', 'void'];
    const randomWaveType = waveTypes[Math.floor(Math.random() * waveTypes.length)];
    
    excite(rx, ry, strength, 1, randomWaveType);
  }
}, spontaneousInterval);

// Handle window resize
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        handleResize(container);
    }, 100); // Debounce resize event
});