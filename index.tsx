
import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { supportedLanguages } from './App';
import './index.css';
import { LanguageProvider } from './contexts/LanguageContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <LanguageProvider supportedLanguages={supportedLanguages}>
      <App />
    </LanguageProvider>
  </React.StrictMode>,
);

// Register service worker
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}
