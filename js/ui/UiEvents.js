// Handles all UI events and interactions

/**
 * Initialize UI event handling
 */
export function initializeUiEvents() {
  console.log('Initializing UI events system');
  
  // Capture event delegation for UI elements
  document.addEventListener('click', handleUiClick);
  
  // Set up global key handlers
  document.addEventListener('keydown', handleKeyDown);
  
  // Set up start game button
  const startGameBtn = document.getElementById('start-game-btn');
  if (startGameBtn) {
    startGameBtn.addEventListener('click', startGame);
  }
  
  // Set up panel toggles
  setupPanelToggles();
}

/**
 * Handle UI click events through event delegation
 */
function handleUiClick(event) {
  // Notification close buttons
  if (event.target.classList.contains('notification-close')) {
    const notification = event.target.closest('.notification');
    if (notification) {
      notification.classList.remove('visible');
      setTimeout(() => {
        notification.parentNode.removeChild(notification);
      }, 300);
    }
  }
}

/**
 * Handle global keydown events
 */
function handleKeyDown(event) {
  // ESC key - toggle pause
  if (event.key === 'Escape') {
    const customEvent = new CustomEvent(document.gameState?.paused ? 'game:resume' : 'game:pause');
    document.dispatchEvent(customEvent);
  }
  
  // H key - toggle history panel
  if (event.key === 'h') {
    const historyPanel = document.getElementById('history-panel');
    if (historyPanel) {
      historyPanel.classList.toggle('collapsed');
    }
  }
}

/**
 * Start the game (hide splash, trigger game:start event)
 */
function startGame() {
  const splashContainer = document.getElementById('splash-container');
  if (splashContainer) {
    splashContainer.classList.remove('active');
  }
  
  // Dispatch game start event
  document.dispatchEvent(new CustomEvent('game:start'));
  
  // Show a welcome notification
  document.dispatchEvent(new CustomEvent('notification:show', { 
    detail: {
      title: 'Welcome to Disruptance',
      message: 'Click or drag to create ripples in the field.',
      type: 'info',
      duration: 5000
    }
  }));
}

/**
 * Set up click handlers for panel headers to toggle them
 */
function setupPanelToggles() {
  const panelHeaders = document.querySelectorAll('.panel-header');
  panelHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const panel = header.closest('.ui-panel');
      if (panel) {
        panel.classList.toggle('collapsed');
      }
    });
  });
}