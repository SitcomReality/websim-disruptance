/**
 * Manages field stability and potential fail states
 */

import { getUiState, updateUiState } from '../../ui/UiState.js';
import { getField } from '../../field.js';
import { addResource, spendResource } from '../resources/ResourceManager.js';
import { getCurrentMode, isInChallengeMode } from '../../game/GameModeManager.js';
import { gridX, gridY } from '../../config.js';

// Stability settings
let stabilityEnabled = false;
let fieldStability = 100; // 0-100 percent
let stabilityDecayRate = 0.01; // Base decay per tick
let stabilityUpdateInterval = null;
let instabilityThreshold = 20; // Alert level
let criticalThreshold = 5; // Fail state level

/**
 * Initialize field stability system
 */
export function initializeFieldStability() {
  console.log('Initializing field stability system');
  
  // Set initial state
  updateUiState('fieldStability', fieldStability);
  
  // Start stability monitoring
  startStabilityMonitoring();
  
  // Set up event listeners
  document.addEventListener('game:pause', pauseStabilityUpdates);
  document.addEventListener('game:resume', resumeStabilityUpdates);
  document.addEventListener('game:reset', resetStability);
  document.addEventListener('disruptor:used', handleDisruptorUsed);
  document.addEventListener('pattern:recognized', handlePatternRecognized);
}

/**
 * Start monitoring field stability
 */
function startStabilityMonitoring() {
  if (!stabilityUpdateInterval) {
    stabilityUpdateInterval = setInterval(updateFieldStability, 1000);
  }
}

/**
 * Pause stability updates
 */
function pauseStabilityUpdates() {
  if (stabilityUpdateInterval) {
    clearInterval(stabilityUpdateInterval);
    stabilityUpdateInterval = null;
  }
}

/**
 * Resume stability updates
 */
function resumeStabilityUpdates() {
  startStabilityMonitoring();
}

/**
 * Update field stability status
 */
function updateFieldStability() {
  if (!stabilityEnabled || getUiState().gamePaused) return;
  
  // Analyze current field state to determine stability factors
  const field = getField();
  const fieldVariance = calculateFieldVariance(field);
  
  // Calculate stability change
  let stabilityChange = 0;
  
  // Base decay in challenge mode
  if (isInChallengeMode()) {
    stabilityChange -= stabilityDecayRate;
  }
  
  // Additional decay based on field variance
  stabilityChange -= fieldVariance * 0.02;
  
  // Apply stability change
  fieldStability = Math.max(0, Math.min(100, fieldStability + stabilityChange));
  updateUiState('fieldStability', fieldStability);
  
  // Update stability indicator
  updateStabilityIndicator();
  
  // Check for critical instability
  checkStabilityThresholds();
}

/**
 * Calculate how chaotic the field currently is
 */
function calculateFieldVariance(field) {
  let totalVariance = 0;
  let sampleCount = 0;
  
  // Sample points across the field
  for (let y = 0; y < gridY; y += 2) {
    for (let x = 0; x < gridX; x += 2) {
      if (field[y] && typeof field[y][x] !== 'undefined') {
        // Add absolute displacement to variance
        totalVariance += Math.abs(field[y][x]);
        sampleCount++;
      }
    }
  }
  
  return sampleCount > 0 ? totalVariance / sampleCount : 0;
}

/**
 * Update the stability indicator in the UI
 */
function updateStabilityIndicator() {
  // Map stability to visual indicator state
  let indicatorClass = 'normal';
  
  if (fieldStability < instabilityThreshold) {
    indicatorClass = 'warning';
  }
  
  if (fieldStability < criticalThreshold) {
    indicatorClass = 'critical';
  }
  
  // Update UI state for the indicator
  updateUiState('stabilityIndicator', indicatorClass);
  
  // Dispatch event for status indicator update
  document.dispatchEvent(new CustomEvent('stability:updated', {
    detail: {
      value: fieldStability,
      state: indicatorClass
    }
  }));
}

/**
 * Check stability thresholds for warnings and fail states
 */
function checkStabilityThresholds() {
  // Only apply consequences in challenge mode
  if (!isInChallengeMode()) return;
  
  // Warning threshold
  if (fieldStability < instabilityThreshold && fieldStability >= criticalThreshold) {
    if (fieldStability % 5 === 0) { // Only alert at specific intervals
      document.dispatchEvent(new CustomEvent('notification:show', {
        detail: {
          title: 'Field Instability Warning',
          message: 'Field stability critical. Apply stabilizers immediately!',
          type: 'alert',
          duration: 4000
        }
      }));
    }
  }
  
  // Critical threshold - fail state
  if (fieldStability <= criticalThreshold) {
    // Trigger field collapse event
    document.dispatchEvent(new CustomEvent('field:collapse', {
      detail: {
        stability: fieldStability,
        reason: 'Critical instability threshold reached'
      }
    }));
    
    // Trigger game over
    document.dispatchEvent(new CustomEvent('game:over', {
      detail: {
        reason: 'Field Collapse',
        message: 'The field has collapsed due to critical instability.'
      }
    }));
  }
}

/**
 * Handle disruptor usage impact on stability
 */
function handleDisruptorUsed(event) {
  if (!stabilityEnabled) return;
  
  const { type, strength } = event.detail;
  
  // Different disruptors have different impacts on stability
  // Stabilizers should improve stability
  if (type === 'stabilizer') {
    fieldStability = Math.min(100, fieldStability + 2);
  } else {
    // Other disruptors reduce stability based on strength
    fieldStability = Math.max(0, fieldStability - (strength * 0.5));
  }
  
  updateUiState('fieldStability', fieldStability);
  updateStabilityIndicator();
}

/**
 * Handle pattern recognition impact on stability
 */
function handlePatternRecognized(event) {
  if (!stabilityEnabled) return;
  
  const { patterns, totalScore } = event.detail;
  
  // Certain patterns can improve stability
  if (patterns.some(p => p.id === 'serene-field' || p.id === 'tranquil-pockets')) {
    fieldStability = Math.min(100, fieldStability + (totalScore * 3));
    updateUiState('fieldStability', fieldStability);
    updateStabilityIndicator();
  }
}

/**
 * Reset stability to default
 */
function resetStability() {
  fieldStability = 100;
  updateUiState('fieldStability', fieldStability);
  updateStabilityIndicator();
}

/**
 * Enable or disable the stability system
 */
export function enableFieldStability(enabled) {
  stabilityEnabled = enabled;
  
  if (enabled && !stabilityUpdateInterval) {
    startStabilityMonitoring();
  } else if (!enabled && stabilityUpdateInterval) {
    pauseStabilityUpdates();
  }
}

/**
 * Set the stability decay rate
 */
export function setStabilityDecayRate(rate) {
  stabilityDecayRate = rate;
}

/**
 * Get current field stability level
 */
export function getFieldStability() {
  return fieldStability;
}