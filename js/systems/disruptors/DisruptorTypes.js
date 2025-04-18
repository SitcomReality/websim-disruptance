/**
 * Defines all disruptor types available in the game
 */

export const DISRUPTOR_TYPES = {
  // Standard disruptor
  BASIC: {
    id: 'basic',
    name: 'Basic Disruptor',
    description: 'Creates a simple ripple in the field',
    strength: 1.0,
    radius: 1,
    cost: { energy: 1 },
    color: '#05f3ff',
    cooldown: 0,
    waveType: 'standard'
  },
  
  // Strong disruptor with high energy cost
  BURST: {
    id: 'burst',
    name: 'Resonant Burst',
    description: 'Creates a powerful concentrated ripple',
    strength: 2.5,
    radius: 0.7,
    cost: { energy: 2 },
    color: '#fd658d',
    cooldown: 2,
    waveType: 'standard'
  },
  
  // Wide-area gentle disruptor
  WAVE: {
    id: 'wave',
    name: 'Harmonic Wave',
    description: 'Creates a gentle wide-area ripple',
    strength: 0.7,
    radius: 2.5,
    cost: { energy: 1, harmony: 1 },
    color: '#77f5e2',
    cooldown: 1,
    waveType: 'harmonic'
  },
  
  // Stabilizing disruptor
  STABILIZER: {
    id: 'stabilizer',
    name: 'Field Stabilizer',
    description: 'Reduces field chaos in a small area',
    strength: -1.0,
    radius: 1.2,
    cost: { energy: 1, stability: 1 },
    color: '#ffb84d',
    cooldown: 3,
    waveType: 'standard'
  },
  
  // Quantum disruptor
  QUANTUM: {
    id: 'quantum',
    name: 'Quantum Pulse',
    description: 'Emits strange waves with unique propagation patterns',
    strength: 1.8,
    radius: 1.5,
    cost: { energy: 1, resonance: 1 },
    color: '#b878ff',
    cooldown: 2,
    waveType: 'quantum'
  },
  
  // Void disruptor
  VOID: {
    id: 'void',
    name: 'Void Collapse',
    description: 'Creates intense deep troughs and crests',
    strength: 2.2,
    radius: 1.0,
    cost: { energy: 2, stability: 1 },
    color: '#2850c8',
    cooldown: 4,
    waveType: 'void'
  }
};