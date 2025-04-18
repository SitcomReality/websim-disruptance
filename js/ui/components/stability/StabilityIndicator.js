/**
 * Displays field stability status
 */

import { getOrCreateElement } from '../../UiManager.js';
import { getUiState } from '../../UiState.js';

let stabilityElement;

/**
 * Initialize the stability indicator
 */
export function initializeStabilityIndicator() {
  console.log('Initializing stability indicator');
  
  // Create stability indicator
  stabilityElement = createStabilityElement();
  
  // Listen for stability updates
  document.addEventListener('ui:fieldStability-changed', updateStabilityDisplay);
  document.addEventListener('ui:stabilityIndicator-changed', updateStabilityState);
  document.addEventListener('stability:updated', handleStabilityUpdate);
}

/**
 * Create the stability indicator element
 */
function createStabilityElement() {
  const container = getOrCreateElement('status-indicators', 'hud-container');
  
  const stabilityContainer = document.createElement('div');
  stabilityContainer.className = 'stability-container';
  
  const label = document.createElement('div');
  label.className = 'stability-label';
  label.textContent = 'Field Stability';
  
  const indicator = document.createElement('div');
  indicator.className = 'stability-indicator';
  
  const meter = document.createElement('div');
  meter.className = 'stability-meter';
  
  const fill = document.createElement('div');
  fill.className = 'stability-fill';
  fill.style.width = '100%';
  
  meter.appendChild(fill);
  indicator.appendChild(meter);
  stabilityContainer.appendChild(label);
  stabilityContainer.appendChild(indicator);
  
  container.appendChild(stabilityContainer);
  
  return {
    container: stabilityContainer,
    fill: fill
  };
}

/**
 * Update stability display based on value
 */
function updateStabilityDisplay(event) {
  const stability = event.detail.newValue;
  if (!stabilityElement) return;
  
  // Update fill percentage
  stabilityElement.fill.style.width = `${stability}%';
  
  // Update color based on stability level
  if (stability < 20) {
    stabilityElement.fill.style.backgroundColor = '#ff3860'; // Critical
  } else if (stability < 50) {
    stabilityElement.fill.style.backgroundColor = '#ffdd57'; // Warning
  } else {
    stabilityElement.fill.style.backgroundColor = '#23d160'; // Normal
  }
}

/**
 * Update stability indicator state class
 */
function updateStabilityState(event) {
  const state = event.detail.newValue;
  if (!stabilityElement) return;
  
  // Remove all state classes
  stabilityElement.container.classList.remove('normal', 'warning', 'critical');
  
  // Add current state class
  stabilityElement.container.classList.add(state);
}

/**
 * Handle stability update events
 */
function handleStabilityUpdate(event) {
  // This could be used for additional visual effects or animations
  const { value, state } = event.detail;
  
  // Add pulse animation for critical states
  if (state === 'critical' && stabilityElement) {
    stabilityElement.container.classList.add('pulse');
    setTimeout(() => {
      stabilityElement.container.classList.remove('pulse');
    }, 1000);
  }
}