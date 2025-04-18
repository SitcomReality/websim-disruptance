/**
 * Displays the currently selected wave type and its properties
 */

import { getOrCreateElement } from 'ui/manager';
import { getUiState } from 'ui/state';
import { WAVE_TYPES } from '../../../systems/waves/WaveTypes.js';
import { getAvailableDisruptors } from '../../../systems/disruptors/DisruptorManager.js';

let waveIndicatorContainer;

/**
 * Initialize the wave type indicator
 */
export function initializeWaveTypeIndicator() {
  console.log('Initializing wave type indicator');
  
  // Create wave indicator container
  waveIndicatorContainer = getOrCreateElement('wave-type-indicator', 'status-indicators');
  waveIndicatorContainer.className = 'wave-type-indicator';
  
  // Create initial display
  updateWaveTypeDisplay();
  
  // Listen for disruptor changes
  document.addEventListener('ui:activeDisruptor-changed', updateWaveTypeDisplay);
  document.addEventListener('disruptor:used', showWaveEffect);
}

/**
 * Update the wave type display
 */
function updateWaveTypeDisplay(event) {
  const activeDisruptorId = getUiState().activeDisruptor;
  
  // Get the active disruptor's wave type
  const disruptors = getAvailableDisruptors();
  const activeDisruptor = disruptors.find(d => d.id === activeDisruptorId);
  
  if (!activeDisruptor) return;
  
  const waveTypeId = activeDisruptor.waveType;
  const waveType = WAVE_TYPES[waveTypeId.toUpperCase()];
  
  if (!waveType) return;
  
  // Create wave type display
  waveIndicatorContainer.innerHTML = `
    <div class="wave-label">Wave Type:</div>
    <div class="wave-type-name">${waveType.name}</div>
    <div class="wave-type-color">
      <div class="wave-color positive" style="background: rgb(${waveType.color.positive.r}, ${waveType.color.positive.g}, ${waveType.color.positive.b})"></div>
      <div class="wave-color negative" style="background: rgb(${waveType.color.negative.r}, ${waveType.color.negative.g}, ${waveType.color.negative.b})"></div>
    </div>
  `;
}

/**
 * Show a visual effect when a wave is created
 */
function showWaveEffect(event) {
  const { waveType } = event.detail;
  const waveTypeObj = WAVE_TYPES[waveType.toUpperCase()];
  
  if (!waveTypeObj) return;
  
  // Create a visual pulse effect
  const pulseEl = document.createElement('div');
  pulseEl.className = 'wave-pulse';
  
  // Set color based on wave type
  const positiveColor = waveTypeObj.color.positive;
  pulseEl.style.boxShadow = `0 0 10px rgb(${positiveColor.r}, ${positiveColor.g}, ${positiveColor.b})`;
  
  // Add to container and animate
  waveIndicatorContainer.appendChild(pulseEl);
  
  // Remove after animation
  setTimeout(() => {
    pulseEl.remove();
  }, 1000);
}
