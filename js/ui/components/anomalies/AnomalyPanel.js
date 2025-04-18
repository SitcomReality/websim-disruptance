/**
 * Displays active anomalies in a panel
 */

import { getOrCreateElement } from '../../UiManager.js';
import { getUiState } from '../../UiState.js';

let anomalyPanel;

/**
 * Initialize the anomaly panel
 */
export function initializeAnomalyPanel() {
  console.log('Initializing anomaly panel');
  
  // Create anomaly panel
  anomalyPanel = getOrCreateElement('anomaly-panel', 'ui-overlay');
  anomalyPanel.className = 'ui-panel anomaly-panel collapsed';
  
  // Set up panel structure
  setupPanelStructure();
  
  // Listen for anomaly updates
  document.addEventListener('ui:activeAnomalies-changed', updateAnomalyPanel);
  document.addEventListener('anomaly:created', showAnomalyPanel);
}

/**
 * Set up panel structure
 */
function setupPanelStructure() {
  anomalyPanel.innerHTML = `
    <div class="panel-header">
      <h3>Field Anomalies</h3>
      <button class="toggle-panel-btn">▼</button>
    </div>
    <div class="panel-content">
      <div id="anomaly-list"></div>
    </div>
  `;
  
  // Set up toggle handler
  const toggleBtn = anomalyPanel.querySelector('.toggle-panel-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      anomalyPanel.classList.toggle('collapsed');
    });
  }
}

/**
 * Update anomaly panel with current anomalies
 */
function updateAnomalyPanel(event) {
  const activeAnomalies = event.detail.newValue || [];
  const anomalyList = document.getElementById('anomaly-list');
  
  if (!anomalyList) return;
  
  // Clear existing content
  anomalyList.innerHTML = '';
  
  // Add each active anomaly
  activeAnomalies.forEach(anomaly => {
    const anomalyEl = document.createElement('div');
    anomalyEl.className = `anomaly-item ${anomaly.severity}`;
    anomalyEl.dataset.anomalyId = anomaly.id;
    
    // Generate urgency class based on time remaining
    let urgencyClass = 'normal';
    if (anomaly.timeRemaining <= 5) {
      urgencyClass = 'critical';
    } else if (anomaly.timeRemaining <= 10) {
      urgencyClass = 'urgent';
    }
    
    anomalyEl.innerHTML = `
      <div class="anomaly-header">
        <div class="anomaly-name">${anomaly.name}</div>
        <div class="anomaly-timer ${urgencyClass}">${anomaly.timeRemaining}s</div>
      </div>
      <div class="anomaly-location">Location: (${anomaly.x}, ${anomaly.y})</div>
      <div class="anomaly-description">${anomaly.description}</div>
      <div class="anomaly-controls">
        <button class="highlight-btn">Highlight</button>
        <button class="focus-btn">Focus</button>
      </div>
    `;
    
    // Add event listeners
    const highlightBtn = anomalyEl.querySelector('.highlight-btn');
    if (highlightBtn) {
      highlightBtn.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('anomaly:highlight', {
          detail: { anomalyId: anomaly.id }
        }));
      });
    }
    
    const focusBtn = anomalyEl.querySelector('.focus-btn');
    if (focusBtn) {
      focusBtn.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('field:focus', {
          detail: { x: anomaly.x, y: anomaly.y }
        }));
      });
    }
    
    anomalyList.appendChild(anomalyEl);
  });
  
  // Show empty state if no anomalies
  if (activeAnomalies.length === 0) {
    anomalyList.innerHTML = '<div class="no-anomalies">No active anomalies detected</div>';
  }
}

/**
 * Show anomaly panel when a new anomaly is created
 */
function showAnomalyPanel() {
  anomalyPanel.classList.remove('collapsed');
}