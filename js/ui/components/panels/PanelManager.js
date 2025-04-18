// Manages expandable/collapsible panels

import { getOrCreateElement } from 'ui/manager';
import { getUiState, updateUiState } from 'ui/state';

let activePanels = [];

/**
 * Initialize the panels system
 */
export function initializePanels() {
  console.log('Initializing panels system');
  
  // Set up history panel
  initializeHistoryPanel();
  
  // Listen for panel events
  document.addEventListener('panel:toggle', handlePanelToggle);
  document.addEventListener('panel:show', handlePanelShow);
  document.addEventListener('panel:hide', handlePanelHide);
  
  // Set up history logging system
  document.addEventListener('history:log', addHistoryLogEntry);
}

/**
 * Initialize the history panel
 */
function initializeHistoryPanel() {
  const historyPanel = document.getElementById('history-panel');
  
  if (historyPanel) {
    // Initialize history graph (using a placeholder for now)
    const graphEl = historyPanel.querySelector('#history-graph');
    if (graphEl) {
      graphEl.innerHTML = '<div class="graph-placeholder">Disruption history will appear here</div>';
    }
    
    // Initialize history log
    const logEl = historyPanel.querySelector('#history-log');
    if (logEl) {
      // Add initial log entry
      logEl.innerHTML = `
        <div class="log-entry">
          <div class="log-time">${new Date().toLocaleTimeString()}</div>
          <div class="log-message">System initialized</div>
        </div>
      `;
    }
  }
}

/**
 * Add an entry to the history log
 */
export function addHistoryLogEntry(event) {
  const { message } = event.detail || {};
  if (!message) return;
  
  const logEl = document.getElementById('history-log');
  if (!logEl) return;
  
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  
  const timeEl = document.createElement('div');
  timeEl.className = 'log-time';
  timeEl.textContent = new Date().toLocaleTimeString();
  
  const messageEl = document.createElement('div');
  messageEl.className = 'log-message';
  messageEl.textContent = message;
  
  entry.appendChild(timeEl);
  entry.appendChild(messageEl);
  
  // Add at the top for newest-first ordering
  logEl.insertBefore(entry, logEl.firstChild);
  
  // Limit number of entries (optional)
  const entries = logEl.querySelectorAll('.log-entry');
  if (entries.length > 50) {
    logEl.removeChild(entries[entries.length - 1]);
  }
}

/**
 * Toggle a panel's expanded/collapsed state
 */
function handlePanelToggle(event) {
  const { panelId } = event.detail || {};
  if (!panelId) return;
  
  const panel = document.getElementById(panelId);
  if (panel) {
    panel.classList.toggle('collapsed');
    
    // Update active panels list
    if (panel.classList.contains('collapsed')) {
      activePanels = activePanels.filter(id => id !== panelId);
    } else if (!activePanels.includes(panelId)) {
      activePanels.push(panelId);
    }
    
    updateUiState('activePanels', [...activePanels]);
  }
}

/**
 * Show a panel
 */
function handlePanelShow(event) {
  const { panelId } = event.detail || {};
  if (!panelId) return;
  
  const panel = document.getElementById(panelId);
  if (panel) {
    panel.classList.remove('collapsed');
    
    if (!activePanels.includes(panelId)) {
      activePanels.push(panelId);
      updateUiState('activePanels', [...activePanels]);
    }
  }
}

/**
 * Hide a panel
 */
function handlePanelHide(event) {
  const { panelId } = event.detail || {};
  if (!panelId) return;
  
  const panel = document.getElementById(panelId);
  if (panel) {
    panel.classList.add('collapsed');
    
    activePanels = activePanels.filter(id => id !== panelId);
    updateUiState('activePanels', [...activePanels]);
  }
}