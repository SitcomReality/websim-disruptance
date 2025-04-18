// Manages the simulation field state and physics updates

import {
  gridX, gridY, damping, tension, restoringFactor,
  endothermiaFactor, spiteThreshold, spiteFactor
} from 'config';
import { WAVE_TYPES, DEFAULT_WAVE_TYPE } from './systems/waves/WaveTypes.js';

let field = []; // 2D array for displacement values
let velocity = []; // 2D array for velocity values
let waveTypes = []; // 2D array of arrays for tracking wave composition

/** Initializes the field and velocity arrays */
export function initializeField() {
  field = [];
  velocity = [];
  waveTypes = [];
  for (let y = 0; y < gridY; y++) {
    field[y] = [];
    velocity[y] = [];
    waveTypes[y] = [];
    for (let x = 0; x < gridX; x++) {
      field[y][x] = 0;
      velocity[y][x] = 0;
      // Initialize an empty object to track wave components
      waveTypes[y][x] = {}; 
    }
  }
}

/** Performs one simulation step */
export function stepField() {
  let nextField = [];
  let nextWaveTypes = [];
  
  // 2D finite difference: neighbors coupling
  for (let y = 0; y < gridY; y++) {
    nextField[y] = [];
    nextWaveTypes[y] = [];
    
    for (let x = 0; x < gridX; x++) {
      let here = field[y][x];
      let sumDisplacement = 0;
      let count = 0;
      let spiteForce = 0; // Initialize Spite Diversion force for this point
      
      // Track wave components from neighbors for propagation
      let neighborWaveComponents = {};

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
          
          // Accumulate wave components from neighbors
          const neighborWaves = waveTypes[ny][nx];
          for (const [waveId, value] of Object.entries(neighborWaves)) {
            if (!neighborWaveComponents[waveId]) {
              neighborWaveComponents[waveId] = { sum: 0, count: 0, properties: WAVE_TYPES[waveId.toUpperCase()] };
            }
            neighborWaveComponents[waveId].sum += value;
            neighborWaveComponents[waveId].count++;
          }
        }
      }

      const average = count > 0 ? sumDisplacement / count : 0;

      // Apply different physics for each wave component
      let totalForce = 0;
      let nextWaveComposition = {};
      
      // First handle the existing wave components at this location
      const currentWaves = waveTypes[y][x] || {};
      
      // If we have displacement but no wave components, assign to default wave type
      if (Math.abs(here) > 0.001 && Object.keys(currentWaves).length === 0) {
        currentWaves[DEFAULT_WAVE_TYPE] = here;
      }
      
      for (const [waveId, value] of Object.entries(currentWaves)) {
        const waveProps = WAVE_TYPES[waveId.toUpperCase()] || WAVE_TYPES.STANDARD;
        
        // Calculate adjusted physics constants for this wave type
        const waveDamping = damping * waveProps.dampingFactor;
        const waveTension = tension * waveProps.tensionFactor;
        const waveRestoringFactor = restoringFactor * waveProps.restoreFactor;
        
        // Calculate force contributions for this wave type
        let waveNeighborAvg = 0;
        let waveNeighborCount = 0;
        
        // Get neighbor values of the same wave type if available
        if (neighborWaveComponents[waveId]) {
          waveNeighborAvg = neighborWaveComponents[waveId].sum / neighborWaveComponents[waveId].count;
          waveNeighborCount = neighborWaveComponents[waveId].count;
          
          // Remove this wave from neighbors so we don't double-count
          delete neighborWaveComponents[waveId];
        }
        
        // Calculate tension force specific to this wave type
        let tensionForce = waveNeighborCount > 0 ? 
            (waveNeighborAvg - value) * waveTension : 
            0;
            
        // Restoring force always pulls the displacement back towards zero
        let selfRestoringForce = -value * waveRestoringFactor;
        
        // Endothermia affects all waves
        let waveEndothermiaForce = endothermiaFactor * (Math.random() - 0.4);
        
        // Spite force is applied proportionally to this wave's contribution
        let waveSpiteForce = Math.abs(here) > 0.001 ? (value / here) * spiteForce : 0;
        
        // Total force for this wave component
        let waveTotalForce = tensionForce + selfRestoringForce + waveEndothermiaForce + waveSpiteForce;
        
        // Initialize velocity for this wave component if needed
        if (!velocity[y][x]) velocity[y][x] = {};
        if (typeof velocity[y][x] === 'number') velocity[y][x] = { [DEFAULT_WAVE_TYPE]: velocity[y][x] };
        if (!velocity[y][x][waveId]) velocity[y][x][waveId] = 0;
        
        // Update velocity for this wave component
        velocity[y][x][waveId] = (velocity[y][x][waveId] + waveTotalForce) * waveDamping;
        
        // Store the next value for this wave type
        let nextValue = value + velocity[y][x][waveId];
        
        // If it's very close to zero, clean it up
        if (Math.abs(nextValue) < 0.001) {
          nextValue = 0;
        } else {
          nextWaveComposition[waveId] = nextValue;
        }
        
        // Add to total force (proportional to this wave's contribution to total displacement)
        if (Math.abs(here) > 0.001) {
          totalForce += waveTotalForce * (value / here);
        }
      }
      
      // Now handle propagation from neighbors with different wave types
      for (const [waveId, data] of Object.entries(neighborWaveComponents)) {
        if (data.count > 0) {
          const waveProps = data.properties || WAVE_TYPES.STANDARD;
          
          // Calculate the propagation effect
          const propagationStrength = 0.2 * waveProps.tensionFactor;
          const neighborAvg = data.sum / data.count;
          
          // Only propagate if there's a significant value
          if (Math.abs(neighborAvg) > 0.01) {
            // Initialize velocity object if needed
            if (!velocity[y][x]) velocity[y][x] = {};
            if (typeof velocity[y][x] === 'number') velocity[y][x] = { [DEFAULT_WAVE_TYPE]: velocity[y][x] };
            if (!velocity[y][x][waveId]) velocity[y][x][waveId] = 0;
            
            // Add a small impulse in the direction of the neighbor wave
            velocity[y][x][waveId] += neighborAvg * propagationStrength;
            
            // Store the wave component
            nextWaveComposition[waveId] = (nextWaveComposition[waveId] || 0) + velocity[y][x][waveId];
          }
        }
      }
      
      // Handle the case where there are no wave components yet and we have displacement
      // This was the source of the bug - trying to set a property on a number
      if (Object.keys(currentWaves).length === 0 && Object.keys(neighborWaveComponents).length === 0) {
        // Update overall velocity if there's no wave-specific velocity
        if (!velocity[y][x] || typeof velocity[y][x] === 'number') {
          // Convert velocity to an object if it's still a number
          if (typeof velocity[y][x] === 'number') {
            const oldVelocity = velocity[y][x];
            velocity[y][x] = {};
            velocity[y][x][DEFAULT_WAVE_TYPE] = oldVelocity;
          } else if (!velocity[y][x]) {
            velocity[y][x] = {};
          }
          
          // The tension force tries to equalize with neighbors
          let tensionForce = (average - here) * tension;
          // The restoring force always pulls the displacement back towards zero
          let selfRestoringForce = -here * restoringFactor;
          // Endothermia: small constant positive force (can be adjusted)
          let endothermiaForce = endothermiaFactor * (Math.random() - 0.4); // Add slight randomness

          // Total force includes the new Spite Diversion component
          totalForce = tensionForce + selfRestoringForce + endothermiaForce + spiteForce;

          // If we have displacement but no wave type, assign it to the default type
          if (Math.abs(here) > 0.001) {
            nextWaveComposition[DEFAULT_WAVE_TYPE] = here;
            // Update velocity for the default wave type
            velocity[y][x][DEFAULT_WAVE_TYPE] = (velocity[y][x][DEFAULT_WAVE_TYPE] || 0) + totalForce;
            velocity[y][x][DEFAULT_WAVE_TYPE] *= damping;
          }
        }
      }
      
      // Calculate the sum of all wave components for the total field value
      let totalDisplacement = 0;
      for (const value of Object.values(nextWaveComposition)) {
        totalDisplacement += value;
      }
      nextField[y][x] = totalDisplacement;
      
      // Store the wave composition for this point
      nextWaveTypes[y][x] = nextWaveComposition;
    }
  }
  
  field = nextField;
  waveTypes = nextWaveTypes;
}

/** Applies a disturbance to the field */
export function excite(gx, gy, strength = 1, radius = 1, waveType = DEFAULT_WAVE_TYPE) {
  // Get wave properties
  const waveProps = WAVE_TYPES[waveType.toUpperCase()] || WAVE_TYPES.STANDARD;
  
  // Apply the wave type's strength factor
  const adjustedStrength = strength * waveProps.strengthFactor;
  
  // Apply disturbance in a small radius around the target grid point
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      let xx = gx + dx;
      let yy = gy + dy;
      // Check bounds
      if (xx >= 0 && xx < gridX && yy >= 0 && yy < gridY) {
        let dist = Math.sqrt(dx*dx + dy*dy); // Euclidean distance for smoother falloff
        let falloff = Math.max(0, 1 - dist * 0.4 / radius); // Adjusted falloff with radius parameter
        let appliedStrength = adjustedStrength * falloff * falloff; // Squared falloff for sharper peak
        
        // Add to the field's total displacement
        field[yy][xx] += appliedStrength;
        
        // Add to the specific wave type component
        if (!waveTypes[yy][xx]) waveTypes[yy][xx] = {};
        if (!waveTypes[yy][xx][waveType]) {
          waveTypes[yy][xx][waveType] = 0;
        }
        waveTypes[yy][xx][waveType] += appliedStrength;
        
        // Initialize velocity for this wave type if needed
        if (!velocity[yy][xx]) velocity[yy][xx] = {};
        if (typeof velocity[yy][xx] === 'number') {
          const oldVelocity = velocity[yy][xx];
          velocity[yy][xx] = { [DEFAULT_WAVE_TYPE]: oldVelocity };
        }
        if (!velocity[yy][xx][waveType]) {
          velocity[yy][xx][waveType] = 0;
        }
        
        // Add to velocity for immediate impact
        velocity[yy][xx][waveType] += appliedStrength * 0.05;
      }
    }
  }
}

/** Returns the current field state */
export function getField() {
  return field;
}

/** Returns the current wave composition data */
export function getWaveComposition() {
  return waveTypes;
}

// Initialize on load
initializeField();