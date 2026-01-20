import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { useAppStore } from './store/appStore';

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Set up automated contributions processing
const setupAutomatedContributions = () => {
  // Process automated contributions immediately on app start
  setTimeout(() => {
    useAppStore.getState().processAutomatedContributions();
  }, 1000);

  // Process automated contributions every hour
  setInterval(() => {
    useAppStore.getState().processAutomatedContributions();
  }, 60 * 60 * 1000); // 1 hour
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Initialize automated contributions after app renders
setTimeout(setupAutomatedContributions, 2000);
