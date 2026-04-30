import React from 'react';
import { initializeIcons, loadTheme } from '@fluentui/react';
import AppRouter from './router/AppRouter';
import { CUSTOM_THEME } from './utils/themeConstants';
import './App.css';

// Initialize Fluent UI icons
initializeIcons();

// Optional: Set a custom theme
loadTheme(CUSTOM_THEME);

function App() {
  return (
    <div className="App">
      <AppRouter />
    </div>
  );
}

export default App;