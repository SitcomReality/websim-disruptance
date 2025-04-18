// Configuration settings for the simulation

export const gridX = 64; // Horizontal grid resolution
export const gridY = 28; // Vertical grid resolution

// Physics parameters
export const damping = 0.985; // How quickly ripples fade (Existential Inertia aspect?)
export const tension = 0.15; // How strongly points pull on neighbors
export const restoringFactor = 0.002; // Additional force pulling displacement back to zero

// Rendering parameters
export const baseRadius = 5; // Base radius of dots