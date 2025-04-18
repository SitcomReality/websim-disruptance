// Manages the notification system

import { getOrCreateElement } from 'ui/manager';
import { getUiState, updateUiState } from 'ui/state';

let notificationContainer;
let notificationCount = 0;
// Track active notifications by their content hash
let activeNotifications = {};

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
 * Generate a unique key for a notification to identify duplicates
 */
function getNotificationKey(title, message, type) {
  return `${title}::${message}::${type}`;
}

/**
 * Show a notification
 */
export function showNotification(title, message, type = 'info', duration = 5000, pauseGame = false) {
  // Create a key to identify this notification
  const notificationKey = getNotificationKey(title, message, type);
  
  // Check if this is a duplicate notification
  if (activeNotifications[notificationKey]) {
    // This is a duplicate - update the counter instead of creating a new notification
    const existingNotif = activeNotifications[notificationKey];
    const countEl = existingNotif.element.querySelector('.notification-count');
    
    existingNotif.count++;
    
    // Show or update the counter
    if (countEl) {
      countEl.textContent = `x${existingNotif.count}`;
    } else {
      // First duplicate - add the counter element
      const headerEl = existingNotif.element.querySelector('.notification-header');
      if (headerEl) {
        const countEl = document.createElement('span');
        countEl.className = 'notification-count';
        countEl.textContent = `x${existingNotif.count}`;
        headerEl.insertBefore(countEl, headerEl.querySelector('.notification-close'));
      }
    }
    
    // Reset the auto-dismiss timer if duration is positive
    if (duration > 0) {
      clearTimeout(existingNotif.timer);
      existingNotif.timer = setTimeout(() => {
        dismissNotification(notificationKey);
      }, duration);
    }
    
    return existingNotif.id;
  }
  
  // Create new notification element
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
  
  // Track this notification
  let notifTimer = null;
  if (duration > 0) {
    notifTimer = setTimeout(() => {
      dismissNotification(notificationKey);
    }, duration);
  }
  
  // Store reference to the active notification
  activeNotifications[notificationKey] = {
    id,
    element: notification,
    count: 1,
    timer: notifTimer
  };
  
  // Update state
  updateUiState('notificationCount', getUiState().notificationCount + 1);
  
  // Trigger animation
  setTimeout(() => {
    notification.classList.add('visible');
  }, 10);
  
  // Add click handler for the close button
  const closeBtn = notification.querySelector('.notification-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      dismissNotification(notificationKey);
    });
  }
  
  return id;
}

/**
 * Dismiss a specific notification
 */
function dismissNotification(notificationKey) {
  const notif = activeNotifications[notificationKey];
  if (!notif) return;
  
  // Clear the timer if it exists
  if (notif.timer) {
    clearTimeout(notif.timer);
  }
  
  // Animate the notification out
  notif.element.classList.remove('visible');
  
  // Remove after animation completes
  setTimeout(() => {
    if (notif.element.parentNode) {
      notif.element.parentNode.removeChild(notif.element);
      updateUiState('notificationCount', getUiState().notificationCount - 1);
      delete activeNotifications[notificationKey];
    }
  }, 300);
}

/**
 * Clear all notifications
 */
export function clearAllNotifications() {
  // Clear all timers
  Object.values(activeNotifications).forEach(notif => {
    if (notif.timer) {
      clearTimeout(notif.timer);
    }
  });
  
  // Hide all notifications
  const notifications = notificationContainer.querySelectorAll('.notification');
  notifications.forEach(notification => {
    notification.classList.remove('visible');
  });
  
  // Remove all after animation completes
  setTimeout(() => {
    notificationContainer.innerHTML = '';
    activeNotifications = {};
    updateUiState('notificationCount', 0);
  }, 300);
}