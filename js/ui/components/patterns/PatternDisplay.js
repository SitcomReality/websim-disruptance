/**
 * Manages pattern display UI
 */

import { getOrCreateElement } from 'ui/manager';
import { getUiState } from 'ui/state';

let patternContainer;

/**
 * Initialize the pattern display
 */
export function initializePatternDisplay() {
  console.log('Initializing pattern display');
  
  // Create pattern container
  patternContainer = getOrCreateElement('pattern-container', 'ui-overlay');
  patternContainer.className = 'pattern-container';
  
  // Set up initial content
  updatePatternDisplay();
  
  // Listen for pattern updates
  document.addEventListener('ui:recognizedPatterns-changed', updatePatternDisplay);
  document.addEventListener('pattern:recognized', handlePatternRecognition);
}

/**
 * Update the pattern display
 */
function updatePatternDisplay() {
  const recognizedPatterns = getUiState().recognizedPatterns || [];
  
  // Clear existing patterns
  patternContainer.innerHTML = '';
  
  // Skip display if no patterns
  if (recognizedPatterns.length === 0) {
    patternContainer.style.display = 'none';
    return;
  }
  
  // Show container
  patternContainer.style.display = 'block';
  
  // Add header
  const header = document.createElement('div');
  header.className = 'pattern-header';
  header.textContent = 'Active Patterns';
  patternContainer.appendChild(header);
  
  // Add each recognized pattern
  recognizedPatterns.forEach(pattern => {
    const patternEl = document.createElement('div');
    patternEl.className = 'pattern';
    
    const name = document.createElement('div');
    name.className = 'pattern-name';
    name.textContent = pattern.name;
    
    const desc = document.createElement('div');
    desc.className = 'pattern-description';
    desc.textContent = pattern.description;
    
    // Calculate intensity based on score
    const intensity = Math.min(100, pattern.score * 100);
    const intensityClass = 
      intensity > 80 ? 'high' : 
      intensity > 50 ? 'medium' : 'low';
    
    const intensityEl = document.createElement('div');
    intensityEl.className = `pattern-intensity ${intensityClass}`;
    intensityEl.innerHTML = `
      <div class="intensity-label">Intensity:</div>
      <div class="intensity-pips">
        ${createIntensityPips(intensity)}
      </div>
    `;
    
    patternEl.appendChild(name);
    patternEl.appendChild(desc);
    patternEl.appendChild(intensityEl);
    
    patternContainer.appendChild(patternEl);
  });
  
  // Add dismiss button
  const dismissBtn = document.createElement('button');
  dismissBtn.className = 'dismiss-patterns-btn';
  dismissBtn.textContent = 'Dismiss';
  dismissBtn.addEventListener('click', () => {
    patternContainer.style.display = 'none';
  });
  
  patternContainer.appendChild(dismissBtn);
}

/**
 * Create intensity pips based on percentage
 */
function createIntensityPips(percent) {
  const pipCount = 5;
  const filledPips = Math.round((percent / 100) * pipCount);
  
  let pipsHtml = '';
  for (let i = 0; i < pipCount; i++) {
    if (i < filledPips) {
      pipsHtml += '<div class="pip active"></div>';
    } else {
      pipsHtml += '<div class="pip"></div>';
    }
  }
  
  return pipsHtml;
}

/**
 * Handle pattern recognition events
 */
function handlePatternRecognition(event) {
  updatePatternDisplay();
  
  // Show container with animation
  patternContainer.classList.add('highlight');
  setTimeout(() => {
    patternContainer.classList.remove('highlight');
  }, 2000);
}