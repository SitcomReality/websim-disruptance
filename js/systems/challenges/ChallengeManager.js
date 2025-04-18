/**
 * Manages gameplay challenges and objectives
 */

import { getUiState, updateUiState } from 'ui/state';

// Challenge tracking
let activeChallenges = [];
let completedChallenges = [];

/**
 * Initialize the challenge system
 */
export function initializeChallenges() {
  console.log('Initializing challenge system');
  
  // Create initial challenges
  setupInitialChallenges();
  
  // Listen for events that might trigger challenge progress
  document.addEventListener('disruptor:used', updateChallengeProgress);
  document.addEventListener('pattern:recognized', updateChallengeProgress);
  document.addEventListener('resource:gained', updateChallengeProgress);
  document.addEventListener('stability:changed', updateChallengeProgress);
}

/**
 * Set up initial challenges
 */
function setupInitialChallenges() {
  activeChallenges = [
    {
      id: 'first-steps',
      name: 'First Steps',
      description: 'Create your first disruption in the field',
      type: 'disruptor',
      progress: 0,
      goal: 1,
      reward: {
        resources: { energy: 2 },
        unlocks: []
      }
    },
    {
      id: 'pattern-hunter',
      name: 'Pattern Hunter',
      description: 'Recognize your first field pattern',
      type: 'pattern',
      progress: 0,
      goal: 1,
      reward: {
        resources: { harmony: 1 },
        unlocks: ['wave']
      }
    },
    {
      id: 'disruption-expert',
      name: 'Disruption Expert',
      description: 'Create 10 disruptions in the field',
      type: 'disruptor',
      progress: 0,
      goal: 10,
      reward: {
        resources: { energy: 2, resonance: 1 },
        unlocks: ['burst']
      }
    }
  ];
  
  // Update UI state with active challenges
  updateUiState('activeChallenges', [...activeChallenges]);
}

/**
 * Update challenge progress based on game events
 */
function updateChallengeProgress(event) {
  const eventType = event.type.split(':')[0]; // Extract event category
  let challengesUpdated = false;
  
  // Process each active challenge
  activeChallenges.forEach(challenge => {
    // If this event is relevant to this challenge type
    if (challenge.type === eventType) {
      switch (eventType) {
        case 'disruptor':
          challenge.progress += 1;
          challengesUpdated = true;
          break;
          
        case 'pattern':
          challenge.progress += 1;
          challengesUpdated = true;
          break;
          
        case 'resource':
          // Only count specific resources if defined in challenge
          if (challenge.resourceType && challenge.resourceType === event.detail.resourceId) {
            challenge.progress += event.detail.amount;
            challengesUpdated = true;
          }
          break;
        
        case 'stability': // Handle stability events if challenges require it
          if (challenge.goalType === 'reachStability' && event.detail.value >= challenge.goal) {
            challenge.progress = challenge.goal; // Mark as complete
            challengesUpdated = true;
          }
          break;
      }
      
      // Check if challenge is completed
      if (challenge.progress >= challenge.goal && !challenge.completed) {
        completeChallenge(challenge);
        challengesUpdated = true;
      }
    }
  });
  
  // Update UI if challenges changed
  if (challengesUpdated) {
    updateUiState('activeChallenges', [...activeChallenges]);
  }
}

/**
 * Handle challenge completion
 */
function completeChallenge(challenge) {
  challenge.completed = true;
  
  // Award resources
  if (challenge.reward.resources) {
    for (const [resourceId, amount] of Object.entries(challenge.reward.resources)) {
      document.dispatchEvent(new CustomEvent('resource:add', {
        detail: { resourceId, amount }
      }));
    }
  }
  
  // Handle unlocks
  if (challenge.reward.unlocks) {
    challenge.reward.unlocks.forEach(unlockId => {
      // Unlock disruptors if applicable
      document.dispatchEvent(new CustomEvent('disruptor:unlock', {
        detail: { disruptorId: unlockId }
      }));
    });
  }
  
  // Move to completed list
  completedChallenges.push({...challenge});
  activeChallenges = activeChallenges.filter(c => c.id !== challenge.id);
  
  // Update UI state
  updateUiState('completedChallenges', [...completedChallenges]);
  updateUiState('activeChallenges', [...activeChallenges]);
  
  // Show notification
  document.dispatchEvent(new CustomEvent('notification:show', {
    detail: {
      title: 'Challenge Completed',
      message: `${challenge.name}: ${challenge.description}`,
      type: 'info',
      duration: 5000
    }
  }));
  
  // Add to history log
  document.dispatchEvent(new CustomEvent('history:log', {
    detail: {
      message: `Completed challenge: ${challenge.name}`
    }
  }));
  
  // Add new challenges if needed
  addFollowupChallenges(challenge);
}

/**
 * Activate a specific challenge by ID
 */
export function activateChallenge(challengeId) {
  // Define potential challenges here or load from config
  const availableChallenges = {
    'field-survival': {
      id: 'field-survival',
      name: 'Field Survival',
      description: 'Survive for 2 minutes in challenge mode',
      type: 'time', // Or a more appropriate type
      progress: 0,
      goal: 120, // seconds
      reward: {
        resources: { resonance: 2, stability: 1 },
        unlocks: []
      }
    }
    // ... other specific challenges
  };

  const challengeToAdd = availableChallenges[challengeId];
  
  if (challengeToAdd && !activeChallenges.some(c => c.id === challengeId)) {
    activeChallenges.push(challengeToAdd);
    updateUiState('activeChallenges', [...activeChallenges]);
    
    // Log activation
    document.dispatchEvent(new CustomEvent('history:log', {
      detail: {
        message: `Challenge activated: ${challengeToAdd.name}`
      }
    }));
    
    // TODO: Add time-based challenge progress tracking if needed
    // For now, assuming other systems handle the 'time' type progress
  }
}

/**
 * Add follow-up challenges when appropriate
 */
function addFollowupChallenges(completedChallenge) {
  // Example: Add advanced challenges after basic ones are completed
  if (completedChallenge.id === 'disruption-expert') {
    activeChallenges.push({
      id: 'field-master',
      name: 'Field Master',
      description: 'Create 3 different patterns in a single session',
      type: 'pattern',
      progress: 0,
      goal: 3,
      reward: {
        resources: { harmony: 2, resonance: 2 },
        unlocks: ['stabilizer']
      }
    });
    
    updateUiState('activeChallenges', [...activeChallenges]);
  }
}