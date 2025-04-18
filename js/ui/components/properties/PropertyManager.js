/**
 * Allows player to spend points to assign circle-properties: pulse color or immunity.
 */
import { getOrCreateElement } from 'ui/manager';
import { getUiState, updateUiState } from 'ui/state';
import { spendResource } from '../../../systems/resources/ResourceManager.js';

// available colors for demonstration
const COLORS = ['red', 'green', 'blue', 'yellow'];

let panel, contentEl, applyBtn, typeInputs, colorSelect;

/**
 * Initialize the property panel UI
 */
export function initializePropertyManager() {
  panel = getOrCreateElement('property-panel', 'ui-overlay');
  panel.className = 'ui-panel property-panel collapsed';
  panel.innerHTML = `
    <div class="panel-header">
      <h3>Circle Properties</h3>
      <button class="toggle-panel-btn">▼</button>
    </div>
    <div class="panel-content">
      <div>
        <label><input type="radio" name="prop-type" value="pulse"> Pulse Color</label>
        <label><input type="radio" name="prop-type" value="immunity"> Immunity</label>
      </div>
      <div style="margin:8px 0;">
        <select id="property-color">
          ${COLORS.map(c => `<option value="${c}">${c.charAt(0).toUpperCase() + c.slice(1)}</option>`).join('')}
        </select>
      </div>
      <button id="apply-property-btn" class="ui-button">Apply to Circle (Cost:1)</button>
      <div id="property-feedback" style="margin-top:6px;font-size:0.85rem;"></div>
    </div>
  `;
  // toggle collapse
  panel.querySelector('.toggle-panel-btn').addEventListener('click', () => {
    panel.classList.toggle('collapsed');
  });
  // cache elements
  contentEl = panel.querySelector('.panel-content');
  applyBtn  = panel.querySelector('#apply-property-btn');
  typeInputs = Array.from(panel.querySelectorAll('input[name="prop-type"]'));
  colorSelect = panel.querySelector('#property-color');
  applyBtn.addEventListener('click', onApplyClicked);
}

/**
 * Called when user clicks "Apply" button
 */
function onApplyClicked() {
  const selectedTypeInput = typeInputs.find(i => i.checked);
  if (!selectedTypeInput) {
    showFeedback('Select a property type first.');
    return;
  }
  const prop = { type: selectedTypeInput.value, color: colorSelect.value };
  // attempt to spend one point
  if (!spendResource('property', 1)) {
    document.dispatchEvent(new CustomEvent('notification:show', {
      detail: { title: 'No Points', message: 'Not enough Property Points.', type: 'info' }
    }));
    return;
  }
  // set as the selected pending property
  updateUiState('properties.selected', prop);
  showFeedback(`Click a circle to assign ${prop.type} (${prop.color}).`);
}

/**
 * Apply the selected property to the circle at grid coords
 */
export function applyProperty(x, y) {
  const prop     = getUiState().properties.selected;
  if (!prop) return;
  const key      = `${x},${y}`;
  // record it
  updateUiState(`properties.circleProperties.${key}`, prop);
  // notify
  document.dispatchEvent(new CustomEvent('notification:show', {
    detail: {
      title: 'Property Applied',
      message: `Circle at (${x},${y}) now has ${prop.type} (${prop.color}).`,
      type: 'info',
      duration: 3000
    }
  }));
  document.dispatchEvent(new CustomEvent('property:applied', { detail: { x, y, property: prop } }));
  // clear selection
  updateUiState('properties.selected', null);
  showFeedback('Property applied. Select another or choose new.');
}

/** small helper to show panel feedback */
function showFeedback(msg) {
  const fb = panel.querySelector('#property-feedback');
  if (fb) fb.textContent = msg;
}