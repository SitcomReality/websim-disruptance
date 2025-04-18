/**
 * Manages different game modes (casual vs. challenge)
 */

import { updateUiState } from '../ui/UiState.js';
import { setupCasualMode } from './modes/CasualMode.js';
import { setupChallengeMode } from './modes/ChallengeMode.js';

// Track current game mode
let currentMode = 'casual'; // 'casual' or 'challenge'

/**
 * Initialize the game mode system
 */
export function initializeGameModes() {
  console.log('Initializing game mode system');
  
  // Set up mode selection UI
  setupModeSelectionUI();
  
  // Listen for mode change events
  document.addEventListener('gameMode:change', handleModeChange);
  
  // Set initial mode state
  updateUiState('gameMode', currentMode);
}

/**
 * Set up mode selection UI elements
 */
function setupModeSelectionUI() {
  document.dispatchEvent(new CustomEvent('ui:addSplashOption', {
    detail: {
      id: 'game-mode-selection',
      title: 'Game Mode',
      options: [
        { id: 'casual', label: 'Casual Mode', description: 'No fail states, relaxed gameplay' },
        { id: 'challenge', label: 'Challenge Mode', description: 'Manage stability and face challenges' }
      ],
      defaultValue: 'casual'
    }
  }));
}

/**
 * Handle game mode change
 */
function handleModeChange(event) {
  const { mode } = event.detail;
  if (mode === currentMode) return;
  
  currentMode = mode;
  updateUiState('gameMode', mode);
  
  // Apply mode-specific setup
  if (mode === 'casual') {
    setupCasualMode();
  } else if (mode === 'challenge') {
    setupChallengeMode();
  }
  
  // Notify other systems of mode change
  document.dispatchEvent(new CustomEvent('gameMode:changed', {
    detail: { mode }
  }));
  
  // Show notification about mode change
  document.dispatchEvent(new CustomEvent('notification:show', {
    detail: {
      title: 'Game Mode Changed',
      message: `Switched to ${mode === 'casual' ? 'Casual' : 'Challenge'} Mode`,
      type: 'info',
      duration: 3000
    }
  }));
}

/**
 * Get the current game mode
 */
export function getCurrentMode() {
  return currentMode;
}

/**
 * Check if the game is in challenge mode
 */
export function isInChallengeMode() {
  return currentMode === 'challenge';
}