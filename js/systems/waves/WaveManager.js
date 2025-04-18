/**
 * Manages the wave types system
 */

import { WAVE_TYPES, DEFAULT_WAVE_TYPE } from './WaveTypes.js';
import { updateUiState } from '../../ui/UiState.js';
import { initializeWaveTypeIndicator } from '../../ui/components/waves/WaveTypeIndicator.js';

// Track wave types in the system
let availableWaveTypes = Object.values(WAVE_TYPES);
let activeWaveTypes = new Set();

/**
 * Initialize the wave types system
 */
export function initializeWaveTypes() {
  console.log('Initializing wave types system');
  
  // Add initial wave types to UI
  updateUiState('availableWaveTypes', [...availableWaveTypes]);
  
  // Initialize the wave type indicator
  initializeWaveTypeIndicator();
  
  // Listen for wave-related events
  document.addEventListener('disruptor:used', trackWaveTypeUsage);
  document.addEventListener('pattern:recognized', checkForWaveTypeUnlocks);
}

/**
 * Track which wave types are being used
 */
function trackWaveTypeUsage(event) {
  const { waveType } = event.detail;
  
  if (waveType) {
    activeWaveTypes.add(waveType);
    updateUiState('activeWaveTypes', [...activeWaveTypes]);
    
    // Notify first use of a wave type
    if (activeWaveTypes.size === 1 || !document.waveTypeFirstUse?.[waveType]) {
      // Track first use to avoid repeat notifications
      if (!document.waveTypeFirstUse) document.waveTypeFirstUse = {};
      document.waveTypeFirstUse[waveType] = true;
      
      // Get wave type info
      const waveTypeInfo = WAVE_TYPES[waveType.toUpperCase()];
      
      if (waveTypeInfo && waveType !== DEFAULT_WAVE_TYPE) {
        // Show notification about wave type
        document.dispatchEvent(new CustomEvent('notification:show', {
          detail: {
            title: `${waveTypeInfo.name} Active`,
            message: waveTypeInfo.description,
            type: 'info',
            duration: 4000
          }
        }));
      }
    }
  }
}

/**
 * Check for wave type unlocks based on patterns
 */
function checkForWaveTypeUnlocks(event) {
  const { patterns } = event.detail;
  
  // Example: Unlock quantum waves when harmonic patterns are detected
  if (patterns.some(p => p.id === 'interference-pattern') && 
      !document.waveTypesUnlocked?.quantum) {
    // Track unlocks to avoid repeats
    if (!document.waveTypesUnlocked) document.waveTypesUnlocked = {};
    document.waveTypesUnlocked.quantum = true;
    
    // Show notification about unlock
    document.dispatchEvent(new CustomEvent('notification:show', {
      detail: {
        title: 'Wave Type Unlocked',
        message: 'The interference pattern has revealed quantum wave properties',
        type: 'info',
        duration: 5000
      }
    }));
    
    // Log the unlock
    document.dispatchEvent(new CustomEvent('history:log', {
      detail: {
        message: 'Quantum wave properties unlocked through pattern recognition'
      }
    }));
  }
}

/**
 * Get information about a specific wave type
 */
export function getWaveTypeInfo(waveTypeId) {
  return WAVE_TYPES[waveTypeId.toUpperCase()] || null;
}

/**
 * Get all active wave types
 */
export function getActiveWaveTypes() {
  return [...activeWaveTypes];
}