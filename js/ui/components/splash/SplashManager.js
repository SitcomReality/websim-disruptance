// Manages splash screens (welcome, intro, new game)

import { getOrCreateElement } from 'ui/manager';

let splashContainer;

/**
 * Initialize the splash screen system
 */
export function initializeSplash() {
  console.log('Initializing splash screen system');
  
  // Get or create splash container
  splashContainer = getOrCreateElement('splash-container', 'ui-overlay');
  
  // Set up splash screen events
  document.addEventListener('splash:show', showSplashScreen);
  document.addEventListener('splash:hide', hideSplashScreen);
  
  // Ensure the start button works
  const startButton = document.getElementById('start-game-btn');
  if (startButton) {
    startButton.addEventListener('click', () => {
      hideSplashScreen();
      document.dispatchEvent(new CustomEvent('game:start'));
    });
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