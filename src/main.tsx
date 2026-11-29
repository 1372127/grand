import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { testFirestoreConnection } from './lib/firebase';

// Register service worker for PWA installability and offline resilience
registerSW({ immediate: true });

// Verify durable Firestore cloud persistence on startup
testFirestoreConnection().catch(console.error);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
