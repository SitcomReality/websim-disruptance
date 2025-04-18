// Manages the simulation field state and physics updates

import {
  gridX, gridY, damping, tension, restoringFactor,
  endothermiaFactor, spiteThreshold, spiteFactor
} from 'config';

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
      let sumDisplacement = 0;
      let count = 0;
      let spiteForce = 0; // Initialize Spite Diversion force for this point

      // Check neighbors
      const neighbors = [
        { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
        { dx: 0, dy: -1 }, { dx: 0, dy: 1 }
      ];

      for (const { dx, dy } of neighbors) {
        const nx = x + dx;
        const ny = y + dy;

        if (nx >= 0 && nx < gridX && ny >= 0 && ny < gridY) {
          const neighborDisplacement = field[ny][nx];
          sumDisplacement += neighborDisplacement;
          count++;

          // --- Spite Diversion Logic ---
          // If the neighbor has a significantly opposite displacement, push away from it
          if (Math.sign(here) !== Math.sign(neighborDisplacement) &&
              Math.abs(here - neighborDisplacement) > spiteThreshold) {
                // Force is directed away from the spiteful neighbor
                spiteForce += (here - neighborDisplacement) * spiteFactor;
          }
          // --- End Spite Diversion Logic ---
        }
      }

      const average = count > 0 ? sumDisplacement / count : 0;

      // Update velocity based on tension, restoring force, damping, Endothermia, and Spite
      // The tension force tries to equalize with neighbors
      let tensionForce = (average - here) * tension;
      // The restoring force always pulls the displacement back towards zero
      let selfRestoringForce = -here * restoringFactor;
      // Endothermia: small constant positive force (can be adjusted)
      let endothermiaForce = endothermiaFactor * (Math.random() - 0.4); // Add slight randomness

      // Total force includes the new Spite Diversion component
      let totalForce = tensionForce + selfRestoringForce + endothermiaForce + spiteForce;

      velocity[y][x] = (velocity[y][x] + totalForce) * damping;

      // Update field position based on velocity
      nextField[y][x] = here + velocity[y][x];
    }
  }
  field = nextField;
}

/** Applies a disturbance to the field */
export function excite(gx, gy, strength = 1, radius = 1) {
  // Apply disturbance in a small radius around the target grid point
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      let xx = gx + dx;
      let yy = gy + dy;
      // Check bounds
      if (xx >= 0 && xx < gridX && yy >= 0 && yy < gridY) {
        let dist = Math.sqrt(dx*dx + dy*dy); // Euclidean distance for smoother falloff
        let falloff = Math.max(0, 1 - dist * 0.4 / radius); // Adjusted falloff with radius parameter
        let appliedStrength = strength * falloff * falloff; // Squared falloff for sharper peak
        field[yy][xx] += appliedStrength;
        // Optional: Add a bit to velocity for immediate impact
        velocity[yy][xx] += appliedStrength * 0.05;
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