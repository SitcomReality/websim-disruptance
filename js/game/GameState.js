/**
 * Manages overall game state
 */

import { getUiState, updateUiState } from 'ui/state';

// Core game state
let gameState = {
  running: false,
  level: 1,
  score: 0,
  sessionTime: 0,
  sessionStartTime: null
};

// Time tracking
let gameTimer = null;

/**
 * Initialize the game state
 */
export function initializeGameState() {
  console.log('Initializing game state');
  
  // Listen for game state events
  document.addEventListener('game:start', startGame);
  document.addEventListener('game:pause', pauseGame);
  document.addEventListener('game:resume', resumeGame);
  document.addEventListener('game:reset', resetGame);
  
  // Initialize game session time tracker
  resetSessionTimer();
}

/**
 * Start the game
 */
function startGame() {
  gameState.running = true;
  gameState.sessionStartTime = Date.now();
  updateUiState('gamePaused', false);
  
  // Start the session timer
  startSessionTimer();
  
  // Log game start
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: `Game started - Session ${new Date().toLocaleString()}`
    }
  }));
}

/**
 * Pause the game
 */
function pauseGame() {
  gameState.running = false;
  updateUiState('gamePaused', true);
  
  // Pause the session timer
  pauseSessionTimer();
}

/**
 * Resume the game
 */
function resumeGame() {
  gameState.running = true;
  updateUiState('gamePaused', false);
  
  // Resume the session timer
  startSessionTimer();
}

/**
 * Reset the game state
 */
function resetGame() {
  // Reset core state
  gameState = {
    running: false,
    level: 1,
    score: 0,
    sessionTime: 0,
    sessionStartTime: null
  };
  
  updateUiState('gamePaused', true);
  
  // Reset session timer
  resetSessionTimer();
  
  // Log reset
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: 'Game reset'
    }
  }));
}

/**
 * Start the session timer
 */
function startSessionTimer() {
  if (!gameTimer) {
    gameTimer = setInterval(() => {
      if (gameState.running) {
        gameState.sessionTime += 1;
        updateUiState('sessionTime', gameState.sessionTime);
      }
    }, 1000);
  }
}

/**
 * Pause the session timer
 */
function pauseSessionTimer() {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }
}

/**
 * Reset the session timer
 */
function resetSessionTimer() {
  pauseSessionTimer();
  gameState.sessionTime = 0;
  gameState.sessionStartTime = null;
  updateUiState('sessionTime', 0);
}

/**
 * Get the current game state
 */
export function getGameState() {
  return {...gameState};
}