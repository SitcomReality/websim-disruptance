/**
 * Manages challenge display UI
 */

import { getOrCreateElement } from 'ui/manager';
import { getUiState } from 'ui/state';

let challengeContainer;

/**
 * Initialize the challenge display
 */
export function initializeChallengeDisplay() {
  console.log('Initializing challenge display');
  
  // Create challenge container
  challengeContainer = getOrCreateElement('challenge-container', 'ui-overlay');
  challengeContainer.className = 'challenge-container';
  
  // Set up initial content
  updateChallengeDisplay();
  
  // Listen for challenge updates
  document.addEventListener('ui:activeChallenges-changed', updateChallengeDisplay);
  document.addEventListener('ui:completedChallenges-changed', updateChallengeDisplay);
  
  // Add toggle button
  const toggleBtn = document.createElement('button');
  toggleBtn.className = 'challenge-toggle-btn';
  toggleBtn.innerHTML = '◉';
  toggleBtn.addEventListener('click', () => {
    challengeContainer.classList.toggle('collapsed');
  });
  
  challengeContainer.prepend(toggleBtn);
}

/**
 * Update the challenge display
 */
function updateChallengeDisplay() {
  const activeChallenges = getUiState().activeChallenges || [];
  const completedChallenges = getUiState().completedChallenges || [];
  
  // Create content container if it doesn't exist
  let contentContainer = challengeContainer.querySelector('.challenge-content');
  if (!contentContainer) {
    contentContainer = document.createElement('div');
    contentContainer.className = 'challenge-content';
    challengeContainer.appendChild(contentContainer);
  }
  
  // Clear existing challenges
  contentContainer.innerHTML = '';
  
  // Add header
  const header = document.createElement('h3');
  header.textContent = 'Challenges';
  contentContainer.appendChild(header);
  
  // Add active challenges
  if (activeChallenges.length > 0) {
    activeChallenges.forEach(challenge => {
      const challengeEl = createChallengeElement(challenge);
      contentContainer.appendChild(challengeEl);
    });
  } else {
    const noActiveEl = document.createElement('div');
    noActiveEl.className = 'no-challenges';
    noActiveEl.textContent = completedChallenges.length > 0 ? 
      'All current challenges completed!' : 'No active challenges';
    contentContainer.appendChild(noActiveEl);
  }
  
  // Add recently completed challenges
  if (completedChallenges.length > 0) {
    const recentlyCompleted = document.createElement('div');
    recentlyCompleted.className = 'completed-challenges';
    recentlyCompleted.innerHTML = '<h4>Recently Completed</h4>';
    
    // Show only the 3 most recent completed challenges
    const recentChallenges = completedChallenges.slice(-3);
    recentChallenges.forEach(challenge => {
      const challengeEl = document.createElement('div');
      challengeEl.className = 'challenge completed';
      challengeEl.innerHTML = `
        <div class="challenge-name">${challenge.name}</div>
        <div class="challenge-progress">
          <div class="progress-bar">
            <div class="progress-fill" style="width: 100%"></div>
          </div>
        </div>
      `;
      recentlyCompleted.appendChild(challengeEl);
    });
    
    contentContainer.appendChild(recentlyCompleted);
  }
}

/**
 * Create a challenge element
 */
function createChallengeElement(challenge) {
  const challengeEl = document.createElement('div');
  challengeEl.className = 'challenge';
  challengeEl.dataset.challengeId = challenge.id;
  
  const name = document.createElement('div');
  name.className = 'challenge-name';
  name.textContent = challenge.name;
  
  const desc = document.createElement('div');
  desc.className = 'challenge-description';
  desc.textContent = challenge.description;
  
  const progress = document.createElement('div');
  progress.className = 'challenge-progress';
  
  // Calculate progress percentage
  const percent = Math.min(100, (challenge.progress / challenge.goal) * 100);
  
  progress.innerHTML = `
    <div class="progress-text">${challenge.progress}/${challenge.goal}</div>
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${percent}%"></div>
    </div>
  `;
  
  challengeEl.appendChild(name);
  challengeEl.appendChild(desc);
  challengeEl.appendChild(progress);
  
  return challengeEl;
}