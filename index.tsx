import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');

if (!rootElement) {
  document.body.innerHTML = '<div style="color: red; padding: 20px;">Critical Error: Could not find root element.</div>';
  throw new Error("Could not find root element to mount to");
}

try {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} catch (error) {
  console.error("Application crashed:", error);
  rootElement.innerHTML = `
    <div style="padding: 20px; font-family: sans-serif; color: #7f1d1d; background: #fef2f2; height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center;">
      <h1 style="font-size: 24px; margin-bottom: 10px;">Ops! Algo deu errado.</h1>
      <p>O aplicativo não conseguiu iniciar.</p>
      <pre style="margin-top: 20px; padding: 10px; background: white; border-radius: 8px; border: 1px solid #fee2e2; max-width: 800px; overflow: auto;">
        ${error instanceof Error ? error.message : String(error)}
      </pre>
    </div>
  `;
}