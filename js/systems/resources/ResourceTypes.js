/**
 * Defines all resource types in the game
 */

export const RESOURCE_TYPES = {
  // Energy for performing actions
  ENERGY: {
    id: 'energy',
    name: 'Energy',
    description: 'Used to perform disruptive actions',
    maxValue: 5,
    baseRegenRate: 0.05,
    color: '#05f3ff'
  },
  
  // Stability of the field
  STABILITY: {
    id: 'stability',
    name: 'Stability',
    description: 'Represents the coherence of the field',
    maxValue: 3,
    baseRegenRate: 0.025,
    color: '#fd658d'
  },
  
  // Resonance with the field
  RESONANCE: {
    id: 'resonance',
    name: 'Resonance', 
    description: 'Attunement to field patterns',
    maxValue: 4,
    baseRegenRate: 0,
    color: '#77f5e2'
  },
  
  // Harmony for special pattern effects
  HARMONY: {
    id: 'harmony',
    name: 'Harmony',
    description: 'Enables pattern recognition',
    maxValue: 3,
    baseRegenRate: 0.01,
    color: '#ffb84d'
  },

  // Property points for assigning circle properties
  PROPERTY: {
    id: 'property',
    name: 'Property Points',
    description: 'Points used to assign special circle properties',
    maxValue: 3,
    baseRegenRate: 0,
    color: '#a0ff57'
  }
};