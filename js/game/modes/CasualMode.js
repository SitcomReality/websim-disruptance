/**
 * Sets up casual mode game settings
 */

import { enableFieldStability, setStabilityDecayRate } from '../../systems/stability/FieldStabilityManager.js';
import { enableAnomalies, setAnomalyFrequency } from '../../systems/anomalies/AnomalyManager.js';
import { setResourceSetting } from '../../systems/resources/ResourceManager.js';
import { setAutoRecoveryEnabled } from '../../systems/recovery/RecoveryManager.js';

/**
 * Set up gameplay for casual mode
 */
export function setupCasualMode() {
  console.log('Setting up casual mode');
  
  // Disable field stability decay to prevent fail states
  enableFieldStability(false);
  setStabilityDecayRate(0.0);
  
  // Reduce anomaly frequency
  enableAnomalies(true);
  setAnomalyFrequency(0.3); // Lower frequency
  
  // Increase resource regeneration rates
  setResourceSetting('energy', 'baseRegenRate', 0.08);
  setResourceSetting('stability', 'baseRegenRate', 0.04);
  
  // Enable auto recovery
  setAutoRecoveryEnabled(true);
  
  // Log mode setup
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: 'Casual Mode activated - Relaxed difficulty settings applied'
    }
  }));
}