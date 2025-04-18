/**
 * Manages all resources in the game
 */

import { RESOURCE_TYPES } from './ResourceTypes.js';
import { getUiState, updateUiState } from 'ui/state';
import { updateResourceDisplay } from 'ui/hud';

// Internal resource state
let resources = {};

/**
 * Initialize the resource system
 */
export function initializeResources() {
  console.log('Initializing resource system');
  
  // Initialize each resource at its starting value
  Object.values(RESOURCE_TYPES).forEach(resourceType => {
    resources[resourceType.id] = {
      current: resourceType.id === 'energy' ? resourceType.maxValue : Math.ceil(resourceType.maxValue/2),
      max: resourceType.maxValue,
      regenRate: resourceType.baseRegenRate
    };
    
    // Update UI state with initial values
    updateUiState(`resources.${resourceType.id}`, resources[resourceType.id].current);
  });
  
  // Set up regeneration cycle
  setInterval(regenerateResources, 1000);
  
  // Listen for resource events
  document.addEventListener('resource:add', handleResourceAdd);
  document.addEventListener('resource:drain', handleResourceDrain);
}

/**
 * Get the current value of a resource
 */
export function getResource(resourceId) {
  return resources[resourceId]?.current || 0;
}

/**
 * Get full resource data
 */
export function getResourceData(resourceId) {
  return {...resources[resourceId]};
}

/**
 * Attempt to spend a resource, returns true if successful
 */
export function spendResource(resourceId, amount) {
  const resource = resources[resourceId];
  if (!resource || resource.current < amount) return false;
  
  // Deduct the resource
  resource.current -= amount;
  updateUiState(`resources.${resourceId}`, resource.current);
  updateResourceDisplay(resourceId, resource.current);
  
  // Dispatch resource spent event
  document.dispatchEvent(new CustomEvent('resource:spent', {
    detail: { resourceId, amount, newValue: resource.current }
  }));
  
  return true;
}

/**
 * Add to a resource
 */
export function addResource(resourceId, amount) {
  const resource = resources[resourceId];
  if (!resource) return false;
  
  // Add to the resource, capped at max
  resource.current = Math.min(resource.max, resource.current + amount);
  updateUiState(`resources.${resourceId}`, resource.current);
  updateResourceDisplay(resourceId, resource.current);
  
  // Dispatch resource gained event
  document.dispatchEvent(new CustomEvent('resource:gained', {
    detail: { resourceId, amount, newValue: resource.current }
  }));
  
  return true;
}

/**
 * Handle resource add event
 */
function handleResourceAdd(event) {
  const { resourceId, amount } = event.detail;
  addResource(resourceId, amount);
}

/**
 * Handle resource drain event
 */
function handleResourceDrain(event) {
  const { resourceId, amount } = event.detail;
  spendResource(resourceId, amount);
}

/**
 * Modify a resource's max value
 */
export function setResourceMax(resourceId, newMax) {
  const resource = resources[resourceId];
  if (!resource) return false;
  
  resource.max = newMax;
  resource.current = Math.min(resource.current, newMax);
  
  updateUiState(`resources.${resourceId}`, resource.current);
  updateResourceDisplay(resourceId, resource.current);
  
  return true;
}

/**
 * Set a resource setting (max, regenRate, etc.)
 */
export function setResourceSetting(resourceId, setting, value) {
  const resource = resources[resourceId];
  if (!resource) return false;
  
  if (setting === 'baseRegenRate') {
    resource.regenRate = value;
  } else if (setting === 'maxValue') {
    setResourceMax(resourceId, value);
  }
  
  return true;
}

/**
 * Handle resource regeneration
 */
function regenerateResources() {
  const gameState = getUiState().gamePaused;
  if (gameState) return; // Don't regenerate while paused
  
  Object.entries(resources).forEach(([id, data]) => {
    if (data.regenRate > 0 && data.current < data.max) {
      // Calculate amount to regenerate (fractional accumulation)
      data.partialRegen = (data.partialRegen || 0) + data.regenRate;
      
      // When we accumulate >=1, add a pip
      if (data.partialRegen >= 1) {
        const pipsToAdd = Math.floor(data.partialRegen);
        data.current = Math.min(data.max, data.current + pipsToAdd);
        data.partialRegen -= pipsToAdd;
        
        // Update UI
        updateUiState(`resources.${id}`, data.current);
        updateResourceDisplay(id, data.current);
      }
    }
  });
}