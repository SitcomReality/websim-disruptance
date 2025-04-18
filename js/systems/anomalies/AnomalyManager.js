/**
 * Manages field anomalies that require player attention
 */

import { getUiState, updateUiState } from '../../ui/UiState.js';
import { excite } from '../../field.js';
import { gridX, gridY } from '../../config.js';
import { getCurrentMode, isInChallengeMode } from '../../game/GameModeManager.js';

// Anomaly settings
let anomaliesEnabled = true;
let anomalyChance = 0.1; // Base chance per check
let anomalyFrequency = 1.0; // Multiplier for check frequency
let anomalyCheckInterval = null;
let activeAnomalies = [];

// Anomaly types
const ANOMALY_TYPES = {
  SURGE: {
    id: 'surge',
    name: 'Energy Surge',
    description: 'A buildup of energy that will cause a massive disruption if not stabilized',
    severity: 'medium',
    timeToActivate: 10, // seconds
    effect: (x, y) => {
      // Create a powerful disruption at this location
      excite(x, y, 3.0, 3.0);
      
      // Impact stability more significantly in challenge mode
      if (isInChallengeMode()) {
        document.dispatchEvent(new CustomEvent('stability:impact', {
          detail: { change: -8 }
        }));
      }
    }
  },
  
  VOID: {
    id: 'void',
    name: 'Quantum Void',
    description: 'A negative space that will drain surrounding energy if not filled',
    severity: 'high',
    timeToActivate: 15, // seconds
    effect: (x, y) => {
      // Create a powerful negative disruption
      excite(x, y, -2.5, 4.0);
      
      // Drain energy resource in challenge mode
      if (isInChallengeMode()) {
        document.dispatchEvent(new CustomEvent('resource:drain', {
          detail: { resourceId: 'energy', amount: 2 }
        }));
      }
    }
  },
  
  RESONANCE: {
    id: 'resonance',
    name: 'Resonance Cascade',
    description: 'An escalating pattern that will trigger multiple disruptions',
    severity: 'high',
    timeToActivate: 12, // seconds
    effect: (x, y) => {
      // Create multiple disruptions in the area
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          const offsetX = x + Math.floor(Math.random() * 7) - 3;
          const offsetY = y + Math.floor(Math.random() * 7) - 3;
          
          // Ensure within bounds
          const validX = Math.max(0, Math.min(gridX - 1, offsetX));
          const validY = Math.max(0, Math.min(gridY - 1, offsetY));
          
          excite(validX, validY, 1.5, 1.0);
        }, i * 500); // Stagger the disruptions
      }
    }
  }
};

/**
 * Initialize the anomaly system
 */
export function initializeAnomalies() {
  console.log('Initializing field anomaly system');
  
  // Set initial anomaly state in UI
  updateUiState('activeAnomalies', []);
  
  // Start anomaly check interval
  startAnomalyChecks();
  
  // Set up listeners
  document.addEventListener('game:pause', pauseAnomalyChecks);
  document.addEventListener('game:resume', resumeAnomalyChecks);
  document.addEventListener('game:reset', clearAllAnomalies);
  document.addEventListener('anomaly:resolve', handleAnomalyResolution);
  document.addEventListener('disruptor:used', checkForAnomalyResolution);
}

/**
 * Start checking for anomaly generation
 */
function startAnomalyChecks() {
  if (!anomalyCheckInterval) {
    // Check frequency depends on frequency setting
    const checkRate = Math.max(2000, 5000 / anomalyFrequency);
    anomalyCheckInterval = setInterval(checkForNewAnomaly, checkRate);
  }
}

/**
 * Pause anomaly checks
 */
function pauseAnomalyChecks() {
  if (anomalyCheckInterval) {
    clearInterval(anomalyCheckInterval);
    anomalyCheckInterval = null;
  }
}

/**
 * Resume anomaly checks
 */
function resumeAnomalyChecks() {
  startAnomalyChecks();
}

/**
 * Check if a new anomaly should be created
 */
function checkForNewAnomaly() {
  if (!anomaliesEnabled || getUiState().gamePaused) return;
  
  // Limit total active anomalies
  if (activeAnomalies.length >= 3) return;
  
  // Calculate chance based on current game state
  let finalChance = anomalyChance * anomalyFrequency;
  
  // Increase chance in challenge mode
  if (isInChallengeMode()) {
    finalChance *= 1.5;
  }
  
  // Check if an anomaly should spawn
  if (Math.random() < finalChance) {
    createRandomAnomaly();
  }
}

/**
 * Create a random anomaly
 */
function createRandomAnomaly() {
  // Select random anomaly type
  const anomalyTypes = Object.values(ANOMALY_TYPES);
  const selectedType = anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)];
  
  // Select random position
  const x = Math.floor(Math.random() * gridX);
  const y = Math.floor(Math.random() * gridY);
  
  // Create the anomaly
  const anomalyId = `anomaly-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const anomaly = {
    id: anomalyId,
    type: selectedType.id,
    name: selectedType.name,
    description: selectedType.description,
    severity: selectedType.severity,
    x: x,
    y: y,
    timeToActivate: selectedType.timeToActivate,
    timeRemaining: selectedType.timeToActivate,
    effect: () => selectedType.effect(x, y)
  };
  
  // Add to active anomalies
  activeAnomalies.push(anomaly);
  updateUiState('activeAnomalies', [...activeAnomalies]);
  
  // Start countdown timer
  startAnomalyCountdown(anomaly);
  
  // Notify the player
  document.dispatchEvent(new CustomEvent('notification:show', {
    detail: {
      title: 'Field Anomaly Detected',
      message: `${anomaly.name} forming at coordinates (${x}, ${y})`,
      type: 'alert',
      duration: 5000
    }
  }));
  
  // Add to history log
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: `Anomaly detected: ${anomaly.name} at (${x}, ${y})`
    }
  }));
  
  // Dispatch anomaly event
  document.dispatchEvent(new CustomEvent('anomaly:created', {
    detail: { anomaly }
  }));
}

/**
 * Start countdown for anomaly activation
 */
function startAnomalyCountdown(anomaly) {
  const countdownInterval = setInterval(() => {
    if (getUiState().gamePaused) return;
    
    // Decrease time remaining
    anomaly.timeRemaining--;
    
    // Update UI
    updateAnomalyInState(anomaly);
    
    // Check if time has expired
    if (anomaly.timeRemaining <= 0) {
      clearInterval(countdownInterval);
      triggerAnomaly(anomaly);
    }
  }, 1000);
  
  // Store the interval ID with the anomaly for cleanup
  anomaly.countdownInterval = countdownInterval;
}

/**
 * Update a specific anomaly in the UI state
 */
function updateAnomalyInState(anomaly) {
  const updatedAnomalies = activeAnomalies.map(a => 
    a.id === anomaly.id ? {...anomaly} : a
  );
  updateUiState('activeAnomalies', updatedAnomalies);
}

/**
 * Trigger an anomaly's effect when its timer expires
 */
function triggerAnomaly(anomaly) {
  // Apply the effect
  anomaly.effect();
  
  // Remove from active anomalies
  removeAnomaly(anomaly);
  
  // Notify player
  document.dispatchEvent(new CustomEvent('notification:show', {
    detail: {
      title: 'Anomaly Activated',
      message: `${anomaly.name} has destabilized the field!`,
      type: 'alert',
      duration: 4000
    }
  }));
  
  // Add to history log
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: `Anomaly activated: ${anomaly.name} at (${anomaly.x}, ${anomaly.y})`
    }
  }));
  
  // Dispatch event
  document.dispatchEvent(new CustomEvent('anomaly:triggered', {
    detail: { anomaly }
  }));
}

/**
 * Remove an anomaly from the active list
 */
function removeAnomaly(anomaly) {
  // Clear countdown interval if it exists
  if (anomaly.countdownInterval) {
    clearInterval(anomaly.countdownInterval);
  }
  
  // Remove from active list
  activeAnomalies = activeAnomalies.filter(a => a.id !== anomaly.id);
  updateUiState('activeAnomalies', [...activeAnomalies]);
}

/**
 * Check if a disruptor use resolves a nearby anomaly
 */
function checkForAnomalyResolution(event) {
  const { x, y, type, strength } = event.detail;
  
  // Check each active anomaly
  activeAnomalies.forEach(anomaly => {
    // Calculate distance to anomaly
    const distance = Math.sqrt(
      Math.pow(anomaly.x - x, 2) + Math.pow(anomaly.y - y, 2)
    );
    
    // Only resolve if close enough
    if (distance <= 3) {
      // Different disruptors have different effectiveness
      let resolutionChance = 0;
      
      // Stabilizer is most effective
      if (type === 'stabilizer') {
        resolutionChance = 0.8;
      } 
      // Regular disruptors have type-specific effectiveness
      else if (type === 'basic') {
        resolutionChance = 0.3;
      }
      else if (type === 'burst') {
        resolutionChance = 0.5;
      }
      else if (type === 'wave') {
        resolutionChance = 0.4;
      }
      
      // Attempt resolution
      if (Math.random() < resolutionChance) {
        resolveAnomaly(anomaly);
      }
    }
  });
}

/**
 * Handle explicit anomaly resolution
 */
function handleAnomalyResolution(event) {
  const { anomalyId } = event.detail;
  const anomaly = activeAnomalies.find(a => a.id === anomalyId);
  
  if (anomaly) {
    resolveAnomaly(anomaly);
  }
}

/**
 * Resolve an anomaly successfully
 */
function resolveAnomaly(anomaly) {
  // Notify the player
  document.dispatchEvent(new CustomEvent('notification:show', {
    detail: {
      title: 'Anomaly Resolved',
      message: `${anomaly.name} has been successfully contained.`,
      type: 'info',
      duration: 3000
    }
  }));
  
  // Add to history log
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: `Anomaly resolved: ${anomaly.name} at (${anomaly.x}, ${anomaly.y})`
    }
  }));
  
  // Grant rewards based on severity
  let energyReward = 1;
  let stabilityReward = 0;
  
  if (anomaly.severity === 'medium') {
    energyReward = 2;
  } else if (anomaly.severity === 'high') {
    energyReward = 2;
    stabilityReward = 1;
  }
  
  // Award resources
  document.dispatchEvent(new CustomEvent('resource:add', {
    detail: { resourceId: 'energy', amount: energyReward }
  }));
  
  if (stabilityReward > 0) {
    document.dispatchEvent(new CustomEvent('resource:add', {
      detail: { resourceId: 'stability', amount: stabilityReward }
    }));
  }
  
  // Dispatch resolved event
  document.dispatchEvent(new CustomEvent('anomaly:resolved', {
    detail: { anomaly }
  }));
  
  // Remove the anomaly
  removeAnomaly(anomaly);
}

/**
 * Clear all active anomalies
 */
function clearAllAnomalies() {
  // Clear all countdown intervals
  activeAnomalies.forEach(anomaly => {
    if (anomaly.countdownInterval) {
      clearInterval(anomaly.countdownInterval);
    }
  });
  
  // Clear the list
  activeAnomalies = [];
  updateUiState('activeAnomalies', []);
}

/**
 * Enable or disable the anomaly system
 */
export function enableAnomalies(enabled) {
  anomaliesEnabled = enabled;
  
  if (enabled && !anomalyCheckInterval) {
    startAnomalyChecks();
  } else if (!enabled && anomalyCheckInterval) {
    pauseAnomalyChecks();
  }
}

/**
 * Set the frequency of anomaly occurrence
 */
export function setAnomalyFrequency(frequency) {
  anomalyFrequency = frequency;
  
  // Restart checks with new frequency
  if (anomalyCheckInterval) {
    pauseAnomalyChecks();
    startAnomalyChecks();
  }
}

/**
 * Get active anomalies
 */
export function getActiveAnomalies() {
  return [...activeAnomalies];
}