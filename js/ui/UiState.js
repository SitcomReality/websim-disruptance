let uiState = {
  gamePaused: true,
  splashActive: true,
  notificationCount: 0,
  activePanels: [],
  resources: {
    energy: 5,
    stability: 3
  },
  // new state for circle-property system
  properties: {
    selected: null,            // e.g. { type: 'pulse'|'immunity', color: 'red' }
    circleProperties: {}       // keyed by "x,y" => property object
  }
};

// Store for UI element references
let elementCache = {};

/**
 * Initialize the UI state
 */
export function initializeUiState() {
  // Add initial state to document for easy access (optional)
  document.gameState = { ...uiState };
}

/**
 * Get the current UI state
 */
export function getUiState() {
  return document.gameState || uiState;
}

/**
 * Update the UI state with new values
 * Supports dot notation for nested properties
 * Dispatches events for changes
 */
export function updateUiState(key, value) {
  const currentState = getUiState();
  const keys = key.split('.');
  let current = currentState;
  let oldValue;
  
  for (let i = 0; i < keys.length - 1; i++) {
    if (!current[keys[i]] || typeof current[keys[i]] !== 'object') {
      current[keys[i]] = {};
    }
    current = current[keys[i]];
  }
  
  oldValue = current[keys[keys.length - 1]];
  
  // Only update and dispatch event if value changed
  if (oldValue !== value) {
    current[keys[keys.length - 1]] = value;
    
    // Construct event name based on the path
    const eventName = `ui:${key.replace(/\./g, '-')}-changed`;
    
    document.dispatchEvent(new CustomEvent(eventName, {
      detail: {
        key: key,
        newValue: value,
        oldValue: oldValue
      }
    }));
  }
}