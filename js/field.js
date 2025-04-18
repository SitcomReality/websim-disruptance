// Manages the simulation field state and physics updates

import { gridX, gridY, damping, tension, restoringFactor } from 'config';

let field = []; // 2D array for displacement values
let velocity = []; // 2D array for velocity values

/** Initializes the field and velocity arrays */
export function initializeField() {
  field = [];
  velocity = [];
  for (let y = 0; y < gridY; y++) {
    field[y] = [];
    velocity[y] = [];
    for (let x = 0; x < gridX; x++) {
      field[y][x] = 0;
      velocity[y][x] = 0;
    }
  }
}

/** Performs one simulation step */
export function stepField() {
  let nextField = [];
  // 2D finite difference: neighbors coupling
  for (let y = 0; y < gridY; y++) {
    nextField[y] = [];
    for (let x = 0; x < gridX; x++) {
      let here = field[y][x];
      let sum = 0;
      let count = 0;
      // Accumulate displacement from 4 neighbors
      if (x > 0)        { sum += field[y][x - 1]; count++; }
      if (x < gridX - 1) { sum += field[y][x + 1]; count++; }
      if (y > 0)        { sum += field[y - 1][x]; count++; }
      if (y < gridY - 1) { sum += field[y + 1][x]; count++; }

      const average = count > 0 ? sum / count : 0;

      // Update velocity based on tension, restoring force, and damping
      // The tension force tries to equalize with neighbors
      let tensionForce = (average - here) * tension;
      // The restoring force always pulls the displacement back towards zero
      let selfRestoringForce = -here * restoringFactor;

      let totalForce = tensionForce + selfRestoringForce;

      velocity[y][x] = (velocity[y][x] + totalForce) * damping;

      // Update field position based on velocity
      nextField[y][x] = here + velocity[y][x];
    }
  }
  field = nextField;
}

/** Applies a disturbance to the field */
export function excite(gx, gy, strength = 1) {
  // Apply disturbance in a small radius around the target grid point
  // (Could "Hypercondria" influence the spread or intensity here?)
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      let xx = gx + dx;
      let yy = gy + dy;
      // Check bounds
      if (xx >= 0 && xx < gridX && yy >= 0 && yy < gridY) {
        let dist = Math.abs(dx) + Math.abs(dy); // Manhattan distance
        let falloff = Math.max(0, 1 - dist * 0.37); // Simple linear falloff
        let appliedStrength = strength * falloff;
        field[yy][xx] += appliedStrength;
        // Optional: Directly add to velocity for a sharper impact
        // velocity[yy][xx] += appliedStrength * 0.1;
      }
    }
  }
}

/** Returns the current field state */
export function getField() {
  return field;
}

// Initialize on load
initializeField();