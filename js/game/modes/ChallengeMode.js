/**
 * Sets up challenge mode game settings
 */

import { enableFieldStability, setStabilityDecayRate } from '../../systems/stability/FieldStabilityManager.js';
import { enableAnomalies, setAnomalyFrequency } from '../../systems/anomalies/AnomalyManager.js';
import { setResourceSetting } from '../../systems/resources/ResourceManager.js';
import { setAutoRecoveryEnabled } from '../../systems/recovery/RecoveryManager.js';
import { activateChallenge } from '../../systems/challenges/ChallengeManager.js';

/**
 * Set up gameplay for challenge mode
 */
export function setupChallengeMode() {
  console.log('Setting up challenge mode');
  
  // Enable field stability with decay (potential fail state)
  enableFieldStability(true);
  setStabilityDecayRate(0.01);
  
  // Increase anomaly frequency
  enableAnomalies(true);
  setAnomalyFrequency(1.0); // Higher frequency
  
  // Decrease resource regeneration rates
  setResourceSetting('energy', 'baseRegenRate', 0.03);
  setResourceSetting('stability', 'baseRegenRate', 0.01);
  
  // Disable auto recovery
  setAutoRecoveryEnabled(false);
  
  // Activate survival challenge
  activateChallenge('field-survival');
  
  // Log mode setup
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: 'Challenge Mode activated - Prepare for field instabilities!'
    }
  }));
  
  // Show warning notification
  document.dispatchEvent(new CustomEvent('notification:show', {
    detail: {
      title: 'Challenge Mode Active',
      message: 'The field will destabilize over time. Maintain stability to survive!',
      type: 'alert',
      duration: 6000
    }
  }));
}
