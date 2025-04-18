// Manages the notification system

import { getOrCreateElement } from 'ui/manager';
import { getUiState, updateUiState } from 'ui/state';

let notificationContainer;
let notificationCount = 0;

/**
 * Initialize the notification system
 */
export function initializeNotifications() {
  console.log('Initializing notification system');
  
  // Get or create the notification container
  notificationContainer = getOrCreateElement('notification-container', 'ui-overlay');
  
  // Listen for notification events
  document.addEventListener('notification:show', handleNotificationEvent);
  document.addEventListener('notification:clear', clearAllNotifications);
}

/**
 * Handle notification events
 */
function handleNotificationEvent(event) {
  const { title, message, type = 'info', duration = 5000, pauseGame = false } = event.detail;
  
  // If this is an alert that should pause the game
  if (pauseGame) {
    document.dispatchEvent(new CustomEvent('game:pause'));
  }
  
  showNotification(title, message, type, duration, pauseGame);
}

/**
 * Show a notification
 */
export function showNotification(title, message, type = 'info', duration = 5000, pauseGame = false) {
  // Create notification element
  const id = `notification-${Date.now()}-${notificationCount++}`;
  const notification = document.createElement('div');
  notification.id = id;
  notification.className = `notification ${type}`;
  
  // Create notification content
  notification.innerHTML = `
    <div class="notification-header">
      <strong>${title}</strong>
      <button class="notification-close">×</button>
    </div>
    <div class="notification-body">
      ${message}
    </div>
  `;
  
  // Add to container
  notificationContainer.appendChild(notification);
  
  // Update state
  updateUiState('notificationCount', getUiState().notificationCount + 1);
  
  // Trigger animation
  setTimeout(() => {
    notification.classList.add('visible');
  }, 10);
  
  // Set auto-dismiss timeout if duration is positive
  if (duration > 0) {
    setTimeout(() => {
      notification.classList.remove('visible');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
          updateUiState('notificationCount', getUiState().notificationCount - 1);
        }
      }, 300);
    }, duration);
  }
  
  return id;
}

/**
 * Clear all notifications
 */
export function clearAllNotifications() {
  const notifications = notificationContainer.querySelectorAll('.notification');
  
  notifications.forEach(notification => {
    notification.classList.remove('visible');
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  });
  
  updateUiState('notificationCount', 0);
}