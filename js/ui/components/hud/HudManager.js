// Manages HUD (Heads-Up Display) elements

import { getOrCreateElement } from 'ui/manager';
import { getUiState, updateUiState } from 'ui/state';
import { RESOURCE_TYPES } from '../../../systems/resources/ResourceTypes.js';

let hudContainer;
let resourceDisplay;
let statusIndicators;

/**
 * Initialize the HUD system
 */
export function initializeHud() {
  console.log('Initializing HUD system');
  
  // Get or create HUD elements
  hudContainer = getOrCreateElement('hud-container', 'ui-overlay');
  resourceDisplay = getOrCreateElement('resource-display', 'hud-container');
  statusIndicators = getOrCreateElement('status-indicators', 'hud-container');
  
  // Create initial resources
  createResourceDisplay('energy', 'Energy', 5);
  createResourceDisplay('stability', 'Stability', 3);
  // Create property-points display
  const propType = RESOURCE_TYPES.PROPERTY;
  createResourceDisplay(propType.id, propType.name, propType.maxValue);
  
  // Listen for resource updates
  document.addEventListener('ui:resources-energy-changed', updateEnergyDisplay);
  document.addEventListener('ui:resources-stability-changed', updateStabilityDisplay);
  document.addEventListener('ui:resources-property-changed', updatePropertyDisplay);
}

/**
 * Create a resource display with pips/notches
 */
function createResourceDisplay(id, label, maxValue) {
  const resourceEl = document.createElement('div');
  resourceEl.className = 'resource';
  resourceEl.id = `resource-${id}`;
  
  const labelEl = document.createElement('div');
  labelEl.className = 'resource-label';
  labelEl.textContent = label;
  
  const pipsEl = document.createElement('div');
  pipsEl.className = 'resource-pips';
  
  // Create the pips/notches
  for (let i = 0; i < maxValue; i++) {
    const pip = document.createElement('div');
    pip.className = 'pip';
    pip.dataset.index = i;
    pipsEl.appendChild(pip);
  }
  
  resourceEl.appendChild(labelEl);
  resourceEl.appendChild(pipsEl);
  resourceDisplay.appendChild(resourceEl);
  
  // Set initial state
  updateResourceDisplay(id, getUiState().resources[id] || 0);
}

/**
 * Update a resource display
 */
export function updateResourceDisplay(resourceId, value) {
  const resourceEl = document.getElementById(`resource-${resourceId}`);
  if (!resourceEl) return;
  
  const pips = resourceEl.querySelectorAll('.pip');
  pips.forEach((pip, index) => {
    if (index < value) {
      pip.classList.add('active');
    } else {
      pip.classList.remove('active');
    }
  });
}

/**
 * Update energy display (event handler)
 */
function updateEnergyDisplay(event) {
  updateResourceDisplay('energy', event.detail.newValue);
}

/**
 * Update stability display (event handler)
 */
function updateStabilityDisplay(event) {
  updateResourceDisplay('stability', event.detail.newValue);
}

/**
 * Update property-points display
 */
function updatePropertyDisplay(event) {
  updateResourceDisplay('property', event.detail.newValue);
}

/**
 * Set resource value and update display
 */
export function setResource(resourceId, value) {
  updateUiState(`resources.${resourceId}`, value);
  updateResourceDisplay(resourceId, value);
}