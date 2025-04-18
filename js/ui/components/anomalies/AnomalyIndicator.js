/**
 * Displays active anomalies on the field
 */

import { getUiState } from '../../UiState.js';
import { getCanvas, getCanvasContext, getSpacing, getDimensions } from '../../../renderer.js';

let anomalyMarkers = [];

/**
 * Initialize the anomaly indicator
 */
export function initializeAnomalyIndicator() {
  console.log('Initializing anomaly indicator');
  
  // Listen for anomaly events
  document.addEventListener('ui:activeAnomalies-changed', updateAnomalyMarkers);
  
  // Set up canvas overlay for anomaly indicators
  setupAnomalyOverlay();
}

/**
 * Set up canvas overlay for anomaly indicators
 */
function setupAnomalyOverlay() {
  const canvas = getCanvas();
  if (!canvas) return;
  
  // Create overlay canvas for anomaly indicators
  const overlayCanvas = document.createElement('canvas');
  overlayCanvas.id = 'anomaly-overlay';
  overlayCanvas.style.position = 'absolute';
  overlayCanvas.style.top = '0';
  overlayCanvas.style.left = '0';
  overlayCanvas.style.pointerEvents = 'none';
  
  // Match size to main canvas
  overlayCanvas.width = canvas.width;
  overlayCanvas.height = canvas.height;
  overlayCanvas.style.width = canvas.style.width;
  overlayCanvas.style.height = canvas.style.height;
  
  // Add to container
  canvas.parentNode.appendChild(overlayCanvas);
  
  // Set up resize handler
  window.addEventListener('resize', () => {
    if (canvas) {
      overlayCanvas.width = canvas.width;
      overlayCanvas.height = canvas.height;
      overlayCanvas.style.width = canvas.style.width;
      overlayCanvas.style.height = canvas.style.height;
      renderAnomalyMarkers();
    }
  });
  
  // Initial render
  renderAnomalyMarkers();
  
  // Set up animation loop
  animateAnomalyMarkers();
}

/**
 * Update anomaly markers based on state changes
 */
function updateAnomalyMarkers(event) {
  const activeAnomalies = event.detail.newValue || [];
  anomalyMarkers = activeAnomalies.map(anomaly => ({
    x: anomaly.x,
    y: anomaly.y,
    type: anomaly.type,
    severity: anomaly.severity,
    timeRemaining: anomaly.timeRemaining,
    pulsePhase: Math.random() * Math.PI * 2 // Random starting phase
  }));
  
  renderAnomalyMarkers();
}

/**
 * Animate anomaly markers with pulsing effect
 */
function animateAnomalyMarkers() {
  renderAnomalyMarkers();
  requestAnimationFrame(animateAnomalyMarkers);
}

/**
 * Render anomaly markers on the overlay canvas
 */
function renderAnomalyMarkers() {
  const overlayCanvas = document.getElementById('anomaly-overlay');
  if (!overlayCanvas) return;
  
  const ctx = overlayCanvas.getContext('2d');
  const { spacingX, spacingY } = getSpacing();
  const pixelRatio = window.devicePixelRatio || 1;
  
  // Clear the canvas
  ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
  
  // Render each anomaly marker
  anomalyMarkers.forEach(marker => {
    // Calculate position
    const x = marker.x * spacingX * pixelRatio;
    const y = marker.y * spacingY * pixelRatio;
    
    // Update pulse phase
    marker.pulsePhase = (marker.pulsePhase + 0.02) % (Math.PI * 2);
    const pulseFactor = 0.5 + 0.5 * Math.sin(marker.pulsePhase);
    
    // Set style based on anomaly type and severity
    let color, lineWidth, radius;
    
    switch (marker.type) {
      case 'surge':
        color = 'rgba(255, 100, 50, 0.8)';
        break;
      case 'void':
        color = 'rgba(100, 50, 255, 0.8)';
        break;
      case 'resonance':
        color = 'rgba(50, 255, 200, 0.8)';
        break;
      default:
        color = 'rgba(255, 255, 255, 0.8)';
    }
    
    switch (marker.severity) {
      case 'high':
        lineWidth = 3 * pixelRatio;
        radius = (12 + 4 * pulseFactor) * pixelRatio;
        break;
      case 'medium':
        lineWidth = 2 * pixelRatio;
        radius = (10 + 3 * pulseFactor) * pixelRatio;
        break;
      default:
        lineWidth = 1.5 * pixelRatio;
        radius = (8 + 2 * pulseFactor) * pixelRatio;
    }
    
    // Draw outer ring
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    
    // Draw warning symbol or countdown
    ctx.font = `${11 * pixelRatio}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    
    // Show countdown if less than 10 seconds
    if (marker.timeRemaining <= 10) {
      ctx.fillText(marker.timeRemaining, x, y);
    } else {
      // Warning symbol
      ctx.fillText('!', x, y);
    }
    
    // Draw additional indicator for severity
    const dotRadius = 2 * pixelRatio;
    const dotDistance = radius + 4 * pixelRatio;
    
    if (marker.severity === 'high') {
      // 3 dots for high severity
      for (let i = 0; i < 3; i++) {
        const angle = Math.PI / 4 + (i * Math.PI / 6);
        const dotX = x + Math.cos(angle) * dotDistance;
        const dotY = y + Math.sin(angle) * dotDistance;
        
        ctx.beginPath();
        ctx.arc(dotX, dotY, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    } else if (marker.severity === 'medium') {
      // 2 dots for medium severity
      for (let i = 0; i < 2; i++) {
        const angle = Math.PI / 4 + (i * Math.PI / 4);
        const dotX = x + Math.cos(angle) * dotDistance;
        const dotY = y + Math.sin(angle) * dotDistance;
        
        ctx.beginPath();
        ctx.arc(dotX, dotY, dotRadius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    }
  });
}