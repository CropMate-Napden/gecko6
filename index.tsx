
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
