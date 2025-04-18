/**
 * Manages automatic recovery mechanisms (for casual mode)
 */

import { getUiState, updateUiState } from '../../ui/UiState.js';
import { getFieldStability } from '../stability/FieldStabilityManager.js';
import { addResource, getResourceData } from '../resources/ResourceManager.js';
import { RESOURCE_TYPES } from '../resources/ResourceTypes.js';

// Recovery settings
let autoRecoveryEnabled = true;
let recoveryCheckInterval = null;
let recoveryCheckRate = 10000; // Check every 10 seconds

/**
 * Initialize the recovery system
 */
export function initializeRecovery() {
  console.log('Initializing recovery system');
  
  // Start recovery checks
  startRecoveryChecks();
  
  // Set up listeners
  document.addEventListener('game:pause', pauseRecoveryChecks);
  document.addEventListener('game:resume', resumeRecoveryChecks);
}

/**
 * Start automatic recovery checks
 */
function startRecoveryChecks() {
  if (!recoveryCheckInterval) {
    recoveryCheckInterval = setInterval(performRecoveryCheck, recoveryCheckRate);
  }
}

/**
 * Pause recovery checks
 */
function pauseRecoveryChecks() {
  if (recoveryCheckInterval) {
    clearInterval(recoveryCheckInterval);
    recoveryCheckInterval = null;
  }
}

/**
 * Resume recovery checks
 */
function resumeRecoveryChecks() {
  if (autoRecoveryEnabled) {
    startRecoveryChecks();
  }
}

/**
 * Check if recovery actions are needed
 */
function performRecoveryCheck() {
  if (!autoRecoveryEnabled || getUiState().gamePaused) return;
  
  // Check field stability
  const stability = getFieldStability();
  if (stability < 50) {
    // Apply stability boost
    document.dispatchEvent(new CustomEvent('stability:adjust', {
      detail: { change: 10 }
    }));
    
    // Log the recovery
    document.dispatchEvent(new CustomEvent('history:log', {
      detail: {
        message: 'Auto-recovery: Field stability reinforced'
      }
    }));
  }
  
  // Check resources
  Object.values(RESOURCE_TYPES).forEach(resourceType => {
    const resourceData = getResourceData(resourceType.id);
    
    // If resource is below 25% of max and not a premium resource
    if (resourceData && 
        resourceData.current < resourceData.max * 0.25 &&
        ['energy', 'stability'].includes(resourceType.id)) {
      
      // Apply resource boost
      addResource(resourceType.id, 1);
      
      // Log the recovery
      document.dispatchEvent(new CustomEvent('history:log', {
        detail: {
          message: `Auto-recovery: ${resourceType.name} reinforced`
        }
      }));
    }
  });
}

/**
 * Enable or disable automatic recovery
 */
export function setAutoRecoveryEnabled(enabled) {
  autoRecoveryEnabled = enabled;
  
  if (enabled && !recoveryCheckInterval) {
    startRecoveryChecks();
  } else if (!enabled && recoveryCheckInterval) {
    pauseRecoveryChecks();
  }
}

/**
 * Get auto recovery status
 */
export function isAutoRecoveryEnabled() {
  return autoRecoveryEnabled;
}