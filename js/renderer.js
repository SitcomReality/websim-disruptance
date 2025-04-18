// Handles SVG creation and rendering updates

import { gridX, gridY, baseRadius, radiusScale, baseOpacity, opacityScale } from './config';
import { getField } from './field';

const svgNS = "http://www.w3.org/2000/svg";
let svg;
let points = []; // Array to store references to SVG circle elements and their grid coords
let width, height;
let spacingX, spacingY;

/** Creates the SVG element and initial dot grid */
export function initializeSVG(container) {
  width = container.clientWidth;
  height = container.clientHeight;
  spacingX = width / (gridX - 1);
  spacingY = height / (gridY - 1);

  svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  container.appendChild(svg);

  // Define the gradient for dots
  const defs = document.createElementNS(svgNS, 'defs');
  const rg = document.createElementNS(svgNS, 'radialGradient');
  rg.setAttribute('id', 'dot-gradient');
  rg.innerHTML = `
    <stop offset="0%" stop-color="#fff" />
    <stop offset="60%" stop-color="#86fff3" />
    <stop offset="95%" stop-color="#0ebea3"/>
    <stop offset="100%" stop-color="#092943" />
  `;
  defs.appendChild(rg);
  svg.appendChild(defs);

  // Build grid of circles
  points = [];
  for (let y = 0; y < gridY; y++) {
    for (let x = 0; x < gridX; x++) {
      const cx = x * spacingX;
      const cy = y * spacingY;
      const circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx', cx);
      circle.setAttribute('cy', cy);
      circle.setAttribute('r', baseRadius);
      circle.setAttribute('fill', 'url(#dot-gradient)');
      circle.setAttribute('opacity', baseOpacity);
      svg.appendChild(circle);
      points.push({ x, y, cx, cy, circle });
    }
  }
  return svg;
}

/** Updates the visual properties of the dots based on field state */
export function render() {
  if (!points.length) return;

  const field = getField();

  for (let p = 0; p < points.length; p++) {
    let pt = points[p];
    if (!field[pt.y] || typeof field[pt.y][pt.x] === 'undefined') continue;

    let z = field[pt.y][pt.x];

    let r = baseRadius + radiusScale * Math.abs(z);
    pt.circle.setAttribute('r', r);

    let col;
    if (z > 0) {
      col = `rgb(${Math.min(255, 81 + z * 200) | 0}, ${Math.max(0, 255 - 50 * z) | 0}, ${Math.max(0, 225 - 130 * z) | 0})`;
    } else {
      col = `rgb(${Math.min(255, 133 - z * 80) | 0}, ${Math.min(255, 167 + z * 190) | 0}, ${Math.min(255, 243 + z * 70) | 0})`;
    }
    pt.circle.setAttribute('fill', col);

    let opacity = baseOpacity + opacityScale * Math.max(0, 1 - Math.abs(z) * 3);
    pt.circle.setAttribute('opacity', opacity.toFixed(3));
  }
}

/** Recalculates spacing on resize */
export function handleResize(container) {
  width = container.clientWidth;
  height = container.clientHeight;
  spacingX = width / (gridX - 1);
  spacingY = height / (gridY - 1);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);

  for(let pt of points) {
    pt.cx = pt.x * spacingX;
    pt.cy = pt.y * spacingY;
    pt.circle.setAttribute('cx', pt.cx);
    pt.circle.setAttribute('cy', pt.cy);
  }
}

/** Getters for layout calculation needed by input module */
export function getSpacing() {
  return { spacingX, spacingY };
}
export function getSVG() {
  return svg;
}