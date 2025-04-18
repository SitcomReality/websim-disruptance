let uiState = {
  gamePaused: true,
  splashActive: true,
  notificationCount: 0,
  activePanels: [],
  resources: {
    energy: 5,
    stability: 3
  },
+  // new state for circle-property system
+  properties: {
+    selected: null,            // e.g. { type: 'pulse'|'immunity', color: 'red' }
+    circleProperties: {}       // keyed by "x,y" => property object
+  }
};

