import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initializePWA, promptInstall } from './utils/pwa';

// Initialize PWA features
initializePWA();

// Handle install button click
document.addEventListener('DOMContentLoaded', () => {
  const installButton = document.getElementById('install-button');
  const closeBannerButton = document.getElementById('close-install-banner');
  
  if (installButton) {
    installButton.addEventListener('click', promptInstall);
  }
  
  if (closeBannerButton) {
    closeBannerButton.addEventListener('click', () => {
      const banner = document.getElementById('install-banner');
      if (banner) {
        banner.style.display = 'none';
      }
    });
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
