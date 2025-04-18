// Configuration settings for the simulation

export const gridX = 64; // Horizontal grid resolution
export const gridY = 28; // Vertical grid resolution

// Physics parameters
export const damping = 0.985; // How quickly ripples fade (Existential Inertia aspect?)
export const tension = 0.15; // How strongly points pull on neighbors

// Rendering parameters
export const baseRadius = 5; // Base radius of dots
export const radiusScale = 17; // Scaling factor for radius based on displacement
export const baseOpacity = 0.70; // Base opacity of dots
export const opacityScale = 0.30; // How much opacity changes with displacement

// Input parameters
export const clickStrength = 0.7; // Initial strength of a click/pointerdown
export const dragStrength = 0.17; // Strength applied during drag/pointermove

// Spontaneous disruption parameters
export const spontaneousInterval = 1400; // ms between potential disruptions
export const spontaneousChance = 0.12; // Probability of disruption each interval
export const spontaneousMinIntensity = 0.19; // Min strength of spontaneous disruption
export const spontaneousMaxIntensity = 0.54; // Max strength (min + (max-min)*rand)