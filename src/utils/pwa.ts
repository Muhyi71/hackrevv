// Service Worker Registration and PWA Utilities

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;

// Register service worker
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/',
      });

      console.log('[PWA] Service Worker registered successfully:', registration.scope);

      // Check for updates periodically
      setInterval(() => {
        registration.update();
      }, 60000); // Check every minute

      // Handle updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New content is available, notify user
              if (confirm('New version available! Reload to update?')) {
                newWorker.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
              }
            }
          });
        }
      });

      return registration;
    } catch (error) {
      console.error('[PWA] Service Worker registration failed:', error);
      return null;
    }
  } else {
    console.warn('[PWA] Service Workers are not supported');
    return null;
  }
}

// Handle install prompt
export function initializeInstallPrompt(): void {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    // Prevent the mini-infobar from appearing on mobile
    e.preventDefault();
    // Stash the event so it can be triggered later
    deferredPrompt = e as BeforeInstallPromptEvent;
    console.log('[PWA] Install prompt ready');
    
    // Show custom install button/banner
    showInstallPromotion();
  });

  window.addEventListener('appinstalled', () => {
    console.log('[PWA] App was installed');
    deferredPrompt = null;
    hideInstallPromotion();
    
    // Track installation
    trackEvent('pwa_installed');
  });
}

// Show install UI
function showInstallPromotion(): void {
  const installBanner = document.getElementById('install-banner');
  if (installBanner) {
    installBanner.style.display = 'block';
  }
}

// Hide install UI
function hideInstallPromotion(): void {
  const installBanner = document.getElementById('install-banner');
  if (installBanner) {
    installBanner.style.display = 'none';
  }
}

// Trigger install prompt
export async function promptInstall(): Promise<void> {
  if (!deferredPrompt) {
    console.log('[PWA] Install prompt not available');
    return;
  }

  // Show the install prompt
  deferredPrompt.prompt();

  // Wait for the user to respond to the prompt
  const { outcome } = await deferredPrompt.userChoice;
  console.log(`[PWA] User response: ${outcome}`);

  // Track the outcome
  trackEvent('pwa_install_prompt', { outcome });

  // Clear the deferredPrompt
  deferredPrompt = null;
  hideInstallPromotion();
}

// Check if app is installed
export function isInstalled(): boolean {
  // Check if running as PWA
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isIOSStandalone = (window.navigator as any).standalone === true;

  return isStandalone || (isIOS && isIOSStandalone);
}

// Network status monitoring
export function initializeNetworkMonitoring(): void {
  let isOnline = navigator.onLine;

  const updateOnlineStatus = () => {
    const wasOffline = !isOnline;
    isOnline = navigator.onLine;

    if (isOnline && wasOffline) {
      console.log('[PWA] Connection restored');
      showNotification('Back online', 'Your connection has been restored');
      
      // Trigger background sync
      if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then((registration: any) => {
          return registration.sync.register('sync-data');
        });
      }
    } else if (!isOnline) {
      console.log('[PWA] Connection lost');
      showNotification('Offline mode', 'You are currently offline. Some features may be limited.');
    }
  };

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
}

// Request notification permission
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    console.warn('[PWA] Notifications not supported');
    return 'denied';
  }

  if (Notification.permission === 'granted') {
    return 'granted';
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission;
  }

  return Notification.permission;
}

// Show notification
export function showNotification(title: string, body: string, options?: NotificationOptions): void {
  if (Notification.permission === 'granted' && 'serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then((registration) => {
      registration.showNotification(title, {
        body,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
        ...options,
      } as any);
    });
  }
}

// Get connection quality
export interface ConnectionQuality {
  effectiveType: '4g' | '3g' | '2g' | 'slow-2g';
  downlink: number;
  rtt: number;
  saveData: boolean;
}

export function getConnectionQuality(): ConnectionQuality | null {
  const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  
  if (!connection) {
    return null;
  }

  return {
    effectiveType: connection.effectiveType || '4g',
    downlink: connection.downlink || 10,
    rtt: connection.rtt || 50,
    saveData: connection.saveData || false,
  };
}

// Check if low bandwidth mode should be enabled
export function shouldUseLowBandwidthMode(): boolean {
  const quality = getConnectionQuality();
  
  if (!quality) {
    return false;
  }

  // Enable low bandwidth mode for slow connections or data saver
  return quality.saveData || ['slow-2g', '2g'].includes(quality.effectiveType);
}

// Cache important data
export async function cacheImportantData(urls: string[]): Promise<void> {
  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.ready;
    registration.active?.postMessage({
      type: 'CACHE_URLS',
      urls,
    });
  }
}

// Track analytics event
function trackEvent(eventName: string, params?: Record<string, any>): void {
  // Placeholder for analytics integration
  console.log('[Analytics]', eventName, params);
}

// Initialize all PWA features
export async function initializePWA(): Promise<void> {
  console.log('[PWA] Initializing...');

  // Register service worker
  await registerServiceWorker();

  // Initialize install prompt
  initializeInstallPrompt();

  // Initialize network monitoring
  initializeNetworkMonitoring();

  // Request notification permission (only if user hasn't decided)
  if (Notification.permission === 'default') {
    // Don't request immediately, wait for user interaction
    console.log('[PWA] Notification permission not yet requested');
  }

  console.log('[PWA] Initialization complete');
  console.log('[PWA] Installed:', isInstalled());
  console.log('[PWA] Low bandwidth mode:', shouldUseLowBandwidthMode());
}
