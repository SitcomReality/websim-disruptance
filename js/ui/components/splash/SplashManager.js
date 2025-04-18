// Manages splash screens (welcome, intro, new game)

import { getOrCreateElement } from 'ui/manager';

let splashContainer;
let modeSelectionContainer;

/**
 * Initialize the splash screen system
 */
export function initializeSplash() {
  console.log('Initializing splash screen system');
  
  // Get or create splash container
  splashContainer = getOrCreateElement('splash-container', 'ui-overlay');
  
  // Enhance splash with game mode selection
  enhanceSplashWithModeSelection();
  
  // Set up splash screen events
  document.addEventListener('splash:show', showSplashScreen);
  document.addEventListener('splash:hide', hideSplashScreen);
  document.addEventListener('ui:addSplashOption', addSplashOption);
  
  // Ensure the start button works
  const startButton = document.getElementById('start-game-btn');
  if (startButton) {
    startButton.addEventListener('click', () => {
      const selectedMode = document.querySelector('.mode-option.selected')?.dataset.modeId || 'casual';
      
      // Dispatch mode change event
      document.dispatchEvent(new CustomEvent('gameMode:change', {
        detail: { mode: selectedMode }
      }));
      
      // Start the game
      hideSplashScreen();
      document.dispatchEvent(new CustomEvent('game:start'));
    });
  }
}

/**
 * Enhance splash screen with mode selection
 */
function enhanceSplashWithModeSelection() {
  // Get the splash content
  const splashContent = splashContainer.querySelector('.splash-content');
  
  // Create mode selection container
  modeSelectionContainer = document.createElement('div');
  modeSelectionContainer.id = 'game-mode-selection';
  modeSelectionContainer.className = 'mode-selection';
  
  // Add casual mode option
  const casualOption = document.createElement('div');
  casualOption.className = 'mode-option selected';
  casualOption.dataset.modeId = 'casual';
  casualOption.innerHTML = `
    <h3>Casual Mode</h3>
    <p>No fail states, relaxed gameplay</p>
  `;
  
  // Add challenge mode option
  const challengeOption = document.createElement('div');
  challengeOption.className = 'mode-option';
  challengeOption.dataset.modeId = 'challenge';
  challengeOption.innerHTML = `
    <h3>Challenge Mode</h3>
    <p>Manage stability and face challenges</p>
  `;
  
  // Add mode selection handlers
  casualOption.addEventListener('click', () => {
    document.querySelectorAll('.mode-option').forEach(opt => opt.classList.remove('selected'));
    casualOption.classList.add('selected');
  });
  
  challengeOption.addEventListener('click', () => {
    document.querySelectorAll('.mode-option').forEach(opt => opt.classList.remove('selected'));
    challengeOption.classList.add('selected');
  });
  
  // Add options to container
  modeSelectionContainer.appendChild(casualOption);
  modeSelectionContainer.appendChild(challengeOption);
  
  // Insert mode selection before the start button
  const startButton = splashContent.querySelector('#start-game-btn');
  if (startButton) {
    splashContent.insertBefore(modeSelectionContainer, startButton);
  } else {
    splashContent.appendChild(modeSelectionContainer);
  }
}

/**
 * Show a splash screen with custom content
 */
export function showSplashScreen(event) {
  const { title, content, buttonText } = event.detail || {};
  
  if (title || content || buttonText) {
    // Update splash content if provided
    const contentEl = splashContainer.querySelector('.splash-content');
    
    if (contentEl) {
      if (title) {
        const titleEl = contentEl.querySelector('h1');
        if (titleEl) titleEl.textContent = title;
      }
      
      if (content) {
        const paragraphEl = contentEl.querySelector('p');
        if (paragraphEl) paragraphEl.textContent = content;
      }
      
      if (buttonText) {
        const buttonEl = contentEl.querySelector('button');
        if (buttonEl) buttonEl.textContent = buttonText;
      }
    }
  }
  
  // Show the splash
  splashContainer.classList.add('active');
}

/**
 * Hide the splash screen
 */
export function hideSplashScreen() {
  splashContainer.classList.remove('active');
}

/**
 * Add an option group to the splash screen
 */
function addSplashOption(event) {
  const { id, title, options, defaultValue } = event.detail;
  
  // Just log for now - we've already set up mode selection
  console.log('Splash option added:', id);
}