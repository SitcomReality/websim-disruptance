/**
 * Manages disruptors for affecting the field
 */

import { DISRUPTOR_TYPES } from './DisruptorTypes.js';
import { spendResource } from '../resources/ResourceManager.js';
import { excite } from 'field';
import { getUiState, updateUiState } from 'ui/state';

// Track active disruptors and cooldowns
let activeDisruptor = 'basic';
let disruptorCooldowns = {};
let disruptorsUnlocked = ['basic'];

/**
 * Initialize the disruptor system
 */
export function initializeDisruptors() {
  console.log('Initializing disruptor system');
  
  // Initialize cooldowns
  Object.keys(DISRUPTOR_TYPES).forEach(id => {
    disruptorCooldowns[DISRUPTOR_TYPES[id].id] = 0;
  });
  
  // Update UI state
  updateUiState('activeDisruptor', activeDisruptor);
  updateUiState('disruptorsUnlocked', [...disruptorsUnlocked]);
  
  // Set up cooldown ticker
  setInterval(tickCooldowns, 1000);
  
  // Listen for disruptor selection events
  document.addEventListener('disruptor:select', handleDisruptorSelection);
  
  // Add event to notify about disruptor usage
  document.addEventListener('history:log', handleHistoryLog);
}

/**
 * Use the current disruptor at the specified coordinates
 */
export function useDisruptor(x, y) {
  const disruptor = DISRUPTOR_TYPES[activeDisruptor.toUpperCase()];
  if (!disruptor) return false;
  
  // Check cooldown
  if (disruptorCooldowns[disruptor.id] > 0) {
    document.dispatchEvent(new CustomEvent('notification:show', {
      detail: {
        title: 'Cooldown Active',
        message: `${disruptor.name} is cooling down for ${disruptorCooldowns[disruptor.id]}s.`,
        type: 'info',
        duration: 2000
      }
    }));
    return false;
  }
  
  // Check costs
  for (const [resourceId, amount] of Object.entries(disruptor.cost)) {
    if (!spendResource(resourceId, amount)) {
      document.dispatchEvent(new CustomEvent('notification:show', {
        detail: {
          title: 'Insufficient Resources',
          message: `Not enough ${resourceId} to use ${disruptor.name}.`,
          type: 'info',
          duration: 2000
        }
      }));
      return false;
    }
  }
  
  // Apply disruptor effect to field with specific wave type
  excite(x, y, disruptor.strength, disruptor.radius, disruptor.waveType);
  
  // Start cooldown
  if (disruptor.cooldown > 0) {
    disruptorCooldowns[disruptor.id] = disruptor.cooldown;
  }
  
  // Dispatch event about disruptor use
  document.dispatchEvent(new CustomEvent('disruptor:used', {
    detail: {
      type: disruptor.id,
      x: x,
      y: y,
      strength: disruptor.strength,
      radius: disruptor.radius,
      waveType: disruptor.waveType
    }
  }));
  
  // Log disruptor usage
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: `Used ${disruptor.name} at (${x}, ${y})`
    }
  }));
  
  return true;
}

/**
 * Handle disruptor selection
 */
function handleDisruptorSelection(event) {
  const { disruptorId } = event.detail;
  if (!disruptorId || !disruptorsUnlocked.includes(disruptorId)) return;
  
  activeDisruptor = disruptorId;
  updateUiState('activeDisruptor', activeDisruptor);
}

/**
 * Ticker for disruptor cooldowns
 */
function tickCooldowns() {
  const gameState = getUiState().gamePaused;
  if (gameState) return; // Don't tick while paused
  
  let updated = false;
  
  Object.keys(disruptorCooldowns).forEach(id => {
    if (disruptorCooldowns[id] > 0) {
      disruptorCooldowns[id]--;
      updated = true;
    }
  });
  
  if (updated) {
    updateUiState('disruptorCooldowns', {...disruptorCooldowns});
  }
}

/**
 * Unlock a new disruptor type
 */
export function unlockDisruptor(disruptorId) {
  if (!DISRUPTOR_TYPES[disruptorId.toUpperCase()]) return false;
  if (disruptorsUnlocked.includes(disruptorId)) return true;
  
  disruptorsUnlocked.push(disruptorId);
  updateUiState('disruptorsUnlocked', [...disruptorsUnlocked]);
  
  document.dispatchEvent(new CustomEvent('disruptor:unlocked', {
    detail: { disruptorId }
  }));
  
  return true;
}

/**
 * Process history log event
 */
function handleHistoryLog(event) {
  // This could be used to record disruptor usage statistics
}

/**
 * Get all available disruptors
 */
export function getAvailableDisruptors() {
  return disruptorsUnlocked.map(id => DISRUPTOR_TYPES[id.toUpperCase()]);
}