/**
 * Manages disruptor selection UI
 */

import { getOrCreateElement } from 'ui/manager';
import { getUiState } from 'ui/state';
import { DISRUPTOR_TYPES } from '../../../systems/disruptors/DisruptorTypes.js';

let disruptorContainer;

/**
 * Initialize the disruptor HUD
 */
export function initializeDisruptorHud() {
  console.log('Initializing disruptor HUD');
  
  // Create disruptor selector container
  disruptorContainer = getOrCreateElement('disruptor-selector', 'hud-container');
  disruptorContainer.className = 'disruptor-selector';
  
  // Create disruptor buttons
  createDisruptorButtons();
  
  // Listen for disruptor events
  document.addEventListener('disruptor:unlocked', updateDisruptorButtons);
  document.addEventListener('ui:activeDisruptor-changed', updateActiveDisruptor);
  document.addEventListener('ui:disruptorsUnlocked-changed', updateDisruptorButtons);
  document.addEventListener('ui:disruptorCooldowns-changed', updateDisruptorCooldowns);
}

/**
 * Create disruptor selection buttons
 */
function createDisruptorButtons() {
  disruptorContainer.innerHTML = '<div class="disruptor-title">Disruptors</div>';
  
  // Get available disruptors
  const unlockedDisruptors = getUiState().disruptorsUnlocked || ['basic'];
  const activeDisruptor = getUiState().activeDisruptor || 'basic';
  
  // Create a button for each available disruptor
  for (const disruptorId of unlockedDisruptors) {
    const disruptor = DISRUPTOR_TYPES[disruptorId.toUpperCase()];
    if (!disruptor) continue;
    
    const button = document.createElement('div');
    button.className = `disruptor-button ${disruptorId === activeDisruptor ? 'active' : ''}`;
    button.dataset.disruptorId = disruptorId;
    
    // Create disruptor color indicator
    const indicator = document.createElement('div');
    indicator.className = 'disruptor-color';
    indicator.style.backgroundColor = disruptor.color;
    
    // Create disruptor name and cost
    const info = document.createElement('div');
    info.className = 'disruptor-info';
    
    const name = document.createElement('div');
    name.className = 'disruptor-name';
    name.textContent = disruptor.name;
    
    const cost = document.createElement('div');
    cost.className = 'disruptor-cost';
    
    // Format cost text
    const costTexts = [];
    for (const [resourceId, amount] of Object.entries(disruptor.cost)) {
      costTexts.push(`${amount} ${resourceId}`);
    }
    cost.textContent = costTexts.join(', ');
    
    // Add cooldown indicator if needed
    const cooldown = document.createElement('div');
    cooldown.className = 'disruptor-cooldown';
    cooldown.style.display = 'none';
    
    info.appendChild(name);
    info.appendChild(cost);
    
    button.appendChild(indicator);
    button.appendChild(info);
    button.appendChild(cooldown);
    
    // Add click handler
    button.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('disruptor:select', {
        detail: { disruptorId }
      }));
    });
    
    disruptorContainer.appendChild(button);
  }
}

/**
 * Update disruptor buttons when unlocks change
 */
function updateDisruptorButtons() {
  // Rebuild the buttons
  createDisruptorButtons();
}

/**
 * Update active disruptor indicator
 */
function updateActiveDisruptor(event) {
  const activeDisruptor = event.detail.newValue;
  
  // Update button states
  const buttons = disruptorContainer.querySelectorAll('.disruptor-button');
  buttons.forEach(button => {
    if (button.dataset.disruptorId === activeDisruptor) {
      button.classList.add('active');
    } else {
      button.classList.remove('active');
    }
  });
}

/**
 * Update disruptor cooldown indicators
 */
function updateDisruptorCooldowns(event) {
  const cooldowns = event.detail.newValue;
  
  // Update each button's cooldown display
  const buttons = disruptorContainer.querySelectorAll('.disruptor-button');
  buttons.forEach(button => {
    const disruptorId = button.dataset.disruptorId;
    const cooldownEl = button.querySelector('.disruptor-cooldown');
    
    if (cooldowns[disruptorId] > 0) {
      cooldownEl.textContent = cooldowns[disruptorId];
      cooldownEl.style.display = 'block';
    } else {
      cooldownEl.style.display = 'none';
    }
  });
}