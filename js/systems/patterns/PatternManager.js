/**
 * Manages pattern recognition and effects
 */

import { getField } from 'field';
import { gridX, gridY } from 'config';
import { addResource } from '../resources/ResourceManager.js';
import { getUiState, updateUiState } from 'ui/state';

// Tracking state
let patternAnalysisTimer = null;
let recognizedPatterns = [];
let patternPoints = 0;

/**
 * Initialize the pattern system
 */
export function initializePatterns() {
  console.log('Initializing pattern system');
  
  // Start pattern analysis loop
  patternAnalysisTimer = setInterval(analyzeFieldPatterns, 2000);
  
  // Listen for relevant events
  document.addEventListener('disruptor:used', handleDisruptorUsed);
  document.addEventListener('game:pause', pausePatternAnalysis);
  document.addEventListener('game:resume', resumePatternAnalysis);
  document.addEventListener('game:start', resumePatternAnalysis);
}

/**
 * Analyze the field for interesting patterns
 */
function analyzeFieldPatterns() {
  const field = getField();
  if (!field || getUiState().gamePaused) return;
  
  // Reset pattern list each analysis
  recognizedPatterns = [];
  
  // Check for various patterns
  checkForSymmetry(field);
  checkForCalmAreas(field);
  checkForWavePatterns(field);
  
  // Update UI with recognized patterns
  updateUiState('recognizedPatterns', [...recognizedPatterns]);
  
  // If we found any patterns, grant rewards
  if (recognizedPatterns.length > 0) {
    grantPatternRewards();
  }
}

/**
 * Check for symmetrical patterns in the field
 */
function checkForSymmetry(field) {
  // Simplified symmetry check - horizontal mirror-like symmetry
  let symmetryScore = 0;
  
  const midX = Math.floor(gridX / 2);
  
  for (let y = 0; y < gridY; y++) {
    for (let x = 0; x < midX; x++) {
      const leftVal = field[y][x];
      const rightVal = field[y][gridX - 1 - x];
      
      // Check if values are similar in magnitude and sign
      if (Math.abs(Math.abs(leftVal) - Math.abs(rightVal)) < 0.2 &&
          Math.sign(leftVal) === Math.sign(rightVal)) {
        symmetryScore++;
      }
    }
  }
  
  // If symmetry score is high enough, recognize the pattern
  const threshold = gridY * midX * 0.3; // 30% of possible symmetry points
  if (symmetryScore > threshold) {
    recognizedPatterns.push({
      id: 'horizontal-symmetry',
      name: 'Harmonic Balance',
      description: 'Field exhibits horizontal symmetry',
      score: symmetryScore / threshold
    });
  }
}

/**
 * Check for calm areas in the field
 */
function checkForCalmAreas(field) {
  let calmCount = 0;
  
  for (let y = 0; y < gridY; y++) {
    for (let x = 0; x < gridX; x++) {
      if (Math.abs(field[y][x]) < 0.05) {
        calmCount++;
      }
    }
  }
  
  const calmPercent = calmCount / (gridX * gridY);
  
  // Recognize patterns based on calm percentage
  if (calmPercent > 0.8) {
    recognizedPatterns.push({
      id: 'serene-field',
      name: 'Serene Field',
      description: 'Field has reached a state of near-perfect calm',
      score: calmPercent
    });
  } else if (calmPercent > 0.6) {
    recognizedPatterns.push({
      id: 'tranquil-pockets',
      name: 'Tranquil Pockets',
      description: 'Areas of calm have formed within the field',
      score: calmPercent
    });
  }
}

/**
 * Check for wave-like patterns in the field
 */
function checkForWavePatterns(field) {
  // Simple wave detection - look for alternating positive/negative values
  let waveScore = 0;
  
  // Check rows
  for (let y = 0; y < gridY; y++) {
    let alternations = 0;
    let lastSign = Math.sign(field[y][0]);
    
    for (let x = 1; x < gridX; x++) {
      const currentSign = Math.sign(field[y][x]);
      if (currentSign !== 0 && currentSign !== lastSign) {
        alternations++;
        lastSign = currentSign;
      }
    }
    
    waveScore += alternations;
  }
  
  // Check columns
  for (let x = 0; x < gridX; x++) {
    let alternations = 0;
    let lastSign = Math.sign(field[0][x]);
    
    for (let y = 1; y < gridY; y++) {
      const currentSign = Math.sign(field[y][x]);
      if (currentSign !== 0 && currentSign !== lastSign) {
        alternations++;
        lastSign = currentSign;
      }
    }
    
    waveScore += alternations;
  }
  
  const maxPossibleAlternations = (gridX - 1) * gridY + (gridY - 1) * gridX;
  const wavePercent = waveScore / maxPossibleAlternations;
  
  if (wavePercent > 0.4) {
    recognizedPatterns.push({
      id: 'interference-pattern',
      name: 'Interference Pattern',
      description: 'Complex wave interactions detected across the field',
      score: wavePercent
    });
  } else if (wavePercent > 0.25) {
    recognizedPatterns.push({
      id: 'ripple-cascade',
      name: 'Ripple Cascade',
      description: 'Multiple ripple fronts are propagating through the field',
      score: wavePercent
    });
  }
}

/**
 * Grant rewards based on recognized patterns
 */
function grantPatternRewards() {
  // Calculate total pattern score
  let totalScore = recognizedPatterns.reduce((sum, pattern) => sum + pattern.score, 0);
  
  // Award resources based on patterns
  if (totalScore > 0) {
    // Add pattern points (accumulate toward unlocks)
    patternPoints += Math.floor(totalScore * 10);
    updateUiState('patternPoints', patternPoints);
    
    // Grant resonance resource based on patterns
    addResource('resonance', 1);
    
    // Grant harmony for significant patterns
    if (totalScore > 1.5) {
      addResource('harmony', 1);
    }
    
    // Notify about pattern recognition
    const patternNames = recognizedPatterns.map(p => p.name).join(', ');
    document.dispatchEvent(new CustomEvent('notification:show', {
      detail: {
        title: 'Pattern Recognized',
        message: `Detected: ${patternNames}`,
        type: 'info',
        duration: 3000
      }
    }));
    
    // Log the pattern discovery
    document.dispatchEvent(new CustomEvent('history:log', {
      detail: {
        message: `Recognized patterns: ${patternNames}`
      }
    }));
    
    // Emit event for pattern recognition
    document.dispatchEvent(new CustomEvent('pattern:recognized', {
      detail: {
        patterns: [...recognizedPatterns],
        totalScore: totalScore
      }
    }));
  }
}

/**
 * Handle disruptor usage events
 */
function handleDisruptorUsed(event) {
  // We could trigger immediate pattern analysis after significant disruptions
}

/**
 * Pause pattern analysis when game is paused
 */
function pausePatternAnalysis() {
  if (patternAnalysisTimer) {
    clearInterval(patternAnalysisTimer);
    patternAnalysisTimer = null;
  }
}

/**
 * Resume pattern analysis when game is resumed
 */
function resumePatternAnalysis() {
  if (!patternAnalysisTimer) {
    patternAnalysisTimer = setInterval(analyzeFieldPatterns, 2000);
  }
}