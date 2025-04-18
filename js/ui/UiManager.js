// Main UI orchestrator

import { initializeNotifications } from 'ui/notifications';
import { initializeHud } from 'ui/hud';
import { initializeSplash } from 'ui/splash';
import { initializePanels } from 'ui/panels';
import { initializeUiState } from 'ui/state';
import { initializeUiEvents } from 'ui/events';
import { initializeDisruptorHud } from './components/disruptors/DisruptorHud.js';
import { initializeChallengeDisplay } from './components/challenges/ChallengeDisplay.js';
import { initializePatternDisplay } from './components/patterns/PatternDisplay.js';
import { initializeStabilityIndicator } from './components/stability/StabilityIndicator.js';
import { initializeAnomalyIndicator } from './components/anomalies/AnomalyIndicator.js';
import { initializeAnomalyPanel } from './components/anomalies/AnomalyPanel.js';
import { initializeGameOverScreen } from './components/gameover/GameOverScreen.js';
import { initializeWaveTypeIndicator } from './components/waves/WaveTypeIndicator.js';
import { initializePropertyManager } from './components/properties/PropertyManager.js';

let initialized = false;

/**
 * Initialize the entire UI system
 */
export function initializeUi() {
  if (initialized) return;
  
  console.log('Initializing UI system...');
  
  // Initialize core UI state and events first
  initializeUiState();
  initializeUiEvents();
  
  // Then initialize components
  initializeNotifications();
  initializeHud();
  initializeSplash();
  initializePanels();
  
  // Initialize gameplay UI components
  initializeDisruptorHud();
  initializeChallengeDisplay();
  initializePatternDisplay();
  
  // Initialize circle-property UI
  initializePropertyManager();
  
  // Initialize challenge mode UI components
  initializeStabilityIndicator();
  initializeAnomalyIndicator();
  initializeAnomalyPanel();
  initializeGameOverScreen();
  
  initialized = true;
  
  // Dispatch UI ready event
  document.dispatchEvent(new CustomEvent('ui:ready'));
}

/**
 * Get the element with the given ID, or create it if it doesn't exist
 */
export function getOrCreateElement(id, parentId, tagName = 'div') {
  let element = document.getElementById(id);
  if (!element) {
    element = document.createElement(tagName);
    element.id = id;
    const parent = parentId ? document.getElementById(parentId) : document.body;
    if (parent) {
      parent.appendChild(element);
    } else {
      console.warn(`Parent element with ID "${parentId}" not found, appending to body instead`);
      document.body.appendChild(element);
    }
  }
  return element;
}

/**
 * Check if the UI system is initialized
 */
export function isUiInitialized() {
  return initialized;
}