/**
 * Manages game over screen
 */

import { getOrCreateElement } from '../../UiManager.js';

let gameOverContainer;

/**
 * Initialize the game over screen
 */
export function initializeGameOverScreen() {
  console.log('Initializing game over screen');
  
  // Create game over container
  gameOverContainer = getOrCreateElement('game-over-container', 'ui-overlay');
  gameOverContainer.className = 'game-over-container';
  
  // Set up initial structure
  setupGameOverScreen();
  
  // Listen for game over events
  document.addEventListener('game:over', showGameOverScreen);
}

/**
 * Set up game over screen structure
 */
function setupGameOverScreen() {
  gameOverContainer.innerHTML = `
    <div class="game-over-content">
      <h2>Field Collapse</h2>
      <div class="game-over-message"></div>
      <div class="game-over-stats">
        <div class="stat-item">
          <div class="stat-label">Session Duration</div>
          <div class="stat-value" id="session-time">0m 0s</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Patterns Recognized</div>
          <div class="stat-value" id="patterns-count">0</div>
        </div>
        <div class="stat-item">
          <div class="stat-label">Anomalies Resolved</div>
          <div class="stat-value" id="anomalies-count">0</div>
        </div>
      </div>
      <div class="game-over-buttons">
        <button class="restart-btn">Restart</button>
        <button class="main-menu-btn">Main Menu</button>
      </div>
    </div>
  `;
  
  // Add button event listeners
  const restartBtn = gameOverContainer.querySelector('.restart-btn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      hideGameOverScreen();
      document.dispatchEvent(new CustomEvent('game:reset'));
      document.dispatchEvent(new CustomEvent('game:start'));
    });
  }
  
  const mainMenuBtn = gameOverContainer.querySelector('.main-menu-btn');
  if (mainMenuBtn) {
    mainMenuBtn.addEventListener('click', () => {
      hideGameOverScreen();
      document.dispatchEvent(new CustomEvent('game:reset'));
      document.dispatchEvent(new CustomEvent('splash:show'));
    });
  }
}

/**
 * Show game over screen with details
 */
function showGameOverScreen(event) {
  const { reason, message } = event.detail;
  
  // Update title and message
  const titleEl = gameOverContainer.querySelector('h2');
  if (titleEl) {
    titleEl.textContent = reason || 'Game Over';
  }
  
  const messageEl = gameOverContainer.querySelector('.game-over-message');
  if (messageEl) {
    messageEl.textContent = message || 'The field has collapsed.';
  }
  
  // Update stats
  updateGameOverStats();
  
  // Show the container
  gameOverContainer.classList.add('active');
  
  // Notify other systems
  document.dispatchEvent(new CustomEvent('game:pause'));
}

/**
 * Hide game over screen
 */
function hideGameOverScreen() {
  gameOverContainer.classList.remove('active');
}

/**
 * Update game over statistics
 */
function updateGameOverStats() {
  // Session time
  const sessionTimeEl = document.getElementById('session-time');
  const sessionTime = document.gameState?.sessionTime || 0;
  
  if (sessionTimeEl) {
    const minutes = Math.floor(sessionTime / 60);
    const seconds = sessionTime % 60;
    sessionTimeEl.textContent = `${minutes}m ${seconds}s`;
  }
  
  // Patterns recognized
  const patternsEl = document.getElementById('patterns-count');
  if (patternsEl) {
    // Get from game stats or state
    const patternsCount = document.gameState?.stats?.patternsRecognized || 0;
    patternsEl.textContent = patternsCount;
  }
  
  // Anomalies resolved
  const anomaliesEl = document.getElementById('anomalies-count');
  if (anomaliesEl) {
    // Get from game stats or state
    const anomaliesCount = document.gameState?.stats?.anomaliesResolved || 0;
    anomaliesEl.textContent = anomaliesCount;
  }
}