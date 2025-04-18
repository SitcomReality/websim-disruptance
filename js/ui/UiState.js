// Manages UI state across components

let uiState = {
  gamePaused: true,
  splashActive: true,
  notificationCount: 0,
  activePanels: [],
  resources: {
    energy: 5,
    stability: 3
  }
};

/**
 * Initialize the UI state
 */
export function initializeUiState() {
  // Initialize with default state
  console.log('Initializing UI state');
  
  // Set up listeners for state changes
  document.addEventListener('ui:state-changed', (e) => {
    console.log('UI state changed:', e.detail);
  });
}

/**
 * Get the current UI state
 */
export function getUiState() {
  return { ...uiState }; // Return a copy to prevent direct mutation
}

/**
 * Update a specific part of the UI state
 */
export function updateUiState(path, value) {
  // Simple path-based setter (e.g., 'resources.energy', 5)
  const pathParts = path.split('.');
  let current = uiState;
  
  // Navigate to the nested property
  for (let i = 0; i < pathParts.length - 1; i++) {
    if (!current[pathParts[i]]) {
      current[pathParts[i]] = {};
    }
    current = current[pathParts[i]];
  }
  
  // Set the value
  const lastPart = pathParts[pathParts.length - 1];
  const oldValue = current[lastPart];
  current[lastPart] = value;
  
  // Dispatch state change event
  const detail = { path, oldValue, newValue: value };
  document.dispatchEvent(new CustomEvent('ui:state-changed', { detail }));
  
  // Dispatch specific event for this property
  document.dispatchEvent(new CustomEvent(`ui:${path.replace(/\./g, '-')}-changed`, { detail }));
  
  return value;
}

/**
 * Toggle a boolean value in the UI state
 */
export function toggleUiState(path) {
  const current = getNestedProperty(uiState, path);
  if (typeof current === 'boolean') {
    return updateUiState(path, !current);
  }
  console.warn(`Cannot toggle non-boolean value at path: ${path}`);
  return current;
}

// Helper function to get a nested property by path
function getNestedProperty(obj, path) {
  const pathParts = path.split('.');
  let current = obj;
  
  for (const part of pathParts) {
    if (current === null || current === undefined) {
      return undefined;
    }
    current = current[part];
  }
  
  return current;
}