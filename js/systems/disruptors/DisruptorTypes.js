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
    cooldown: 0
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
    cooldown: 2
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
    cooldown: 1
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
    cooldown: 3
  }
};