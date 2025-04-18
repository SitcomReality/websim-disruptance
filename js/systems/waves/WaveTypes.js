/**
 * Defines different wave types with unique properties
 */

export const WAVE_TYPES = {
  // Standard wave type (original blue/pink)
  STANDARD: {
    id: 'standard',
    name: 'Standard Wave',
    description: 'Regular wave pattern with balanced properties',
    color: {
      positive: { r: 81, g: 225, b: 255 },  // Blue/cyan
      negative: { r: 255, g: 101, b: 141 }  // Pink/magenta
    },
    speedFactor: 1.0,
    dampingFactor: 1.0,
    tensionFactor: 1.0,
    restoreFactor: 1.0,
    strengthFactor: 1.0
  },
  
  // Harmonic wave type (green/yellow)
  HARMONIC: {
    id: 'harmonic',
    name: 'Harmonic Wave',
    description: 'Fast propagating waves with less damping',
    color: {
      positive: { r: 100, g: 255, b: 150 },  // Green
      negative: { r: 255, g: 220, b: 100 }   // Yellow/gold
    },
    speedFactor: 1.3,
    dampingFactor: 0.9,  // Less damping (persists longer)
    tensionFactor: 1.2,  // Spreads more aggressively
    restoreFactor: 0.8,  // Slower restoration
    strengthFactor: 0.9
  },
  
  // Quantum wave type (purple/orange)
  QUANTUM: {
    id: 'quantum',
    name: 'Quantum Wave',
    description: 'Strange waves that exhibit unique propagation patterns',
    color: {
      positive: { r: 180, g: 120, b: 255 },  // Purple
      negative: { r: 255, g: 150, b: 50 }    // Orange
    },
    speedFactor: 0.8,    // Slower
    dampingFactor: 1.1,  // More damping (fades faster)
    tensionFactor: 0.9,  // Spreads less aggressively
    restoreFactor: 1.2,  // Faster restoration
    strengthFactor: 1.4  // Stronger initial impact
  },
  
  // Void wave type (dark blue/red)
  VOID: {
    id: 'void',
    name: 'Void Wave',
    description: 'Intense wave that creates deep troughs and crests',
    color: {
      positive: { r: 40, g: 80, b: 200 },    // Dark blue
      negative: { r: 200, g: 40, b: 40 }     // Dark red
    },
    speedFactor: 0.7,    // Slower
    dampingFactor: 0.95, // Slightly less damping
    tensionFactor: 0.7,  // Stays more localized
    restoreFactor: 0.5,  // Much slower restoration
    strengthFactor: 1.7  // Much stronger
  }
};

// Default wave type ID
export const DEFAULT_WAVE_TYPE = 'standard';

/**
 * Get a wave type by ID
 */
export function getWaveType(id) {
  return WAVE_TYPES[id.toUpperCase()] || WAVE_TYPES.STANDARD;
}

/**
 * Get all available wave types
 */
export function getAllWaveTypes() {
  return Object.values(WAVE_TYPES);
}