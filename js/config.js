// Configuration settings for the simulation

export const gridX = 64; // Horizontal grid resolution
export const gridY = 28; // Vertical grid resolution

// Physics parameters
export const damping = 0.985; // How quickly ripples fade
export const tension = 0.15; // How strongly points pull on neighbors
export const restoringFactor = 0.002; // Additional force pulling displacement back to zero
export const endothermiaFactor = 0.00005; // Slow constant energy gain (Endothermia)
export const spiteThreshold = 0.8; // Displacement magnitude difference to trigger Spite Diversion
export const spiteFactor = 0.03; // Strength of the repulsive force in Spite Diversion

// Rendering parameters
export const baseRadius = 5; // Base radius of dots
export const radiusScale = 7; // How much displacement affects radius
export const baseOpacity = 0.7; // Base opacity of dots
export const opacityScale = 0.3; // How much displacement affects opacity

// New cap for circle rendering
export const maxCircleRadius = 20; // Maximum circle radius in logical pixels

// Input parameters
export const clickStrength = 1.5; // Initial impact strength on click
export const dragStrength = 0.2; // Impact strength while dragging

// Spontaneous disruption parameters
export const spontaneousInterval = 250; // ms between checks for spontaneous disruption
export const spontaneousChance = 0.03; // Probability of spontaneous disruption per interval
export const spontaneousMinIntensity = 0.3; // Minimum strength of spontaneous disruption
export const spontaneousMaxIntensity = 0.8; // Maximum strength of spontaneous disruption