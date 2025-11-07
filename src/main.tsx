import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initializeDatabase } from './services/dbService';

// Initialize database before rendering
try {
  initializeDatabase();
  console.log('✓ Database initialized successfully');

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} catch (error) {
  console.error('Failed to initialize database:', error);

  // Show error UI
  document.body.innerHTML = `
    <div style="padding: 40px; font-family: system-ui; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #d32f2f;">Database Initialization Failed</h1>
      <p style="color: #666; line-height: 1.6;">
        The application could not initialize the database. This might be due to:
      </p>
      <ul style="color: #666; line-height: 1.8;">
        <li>Missing database directory</li>
        <li>Insufficient file permissions</li>
        <li>Corrupted database file</li>
      </ul>
      <p style="color: #666; line-height: 1.6;">
        <strong>Error details:</strong><br/>
        <code style="background: #f5f5f5; padding: 10px; display: block; margin-top: 10px; border-radius: 4px;">
          ${error instanceof Error ? error.message : String(error)}
        </code>
      </p>
      <p style="color: #666; line-height: 1.6;">
        Try refreshing the page or check the console for more details.
      </p>
    </div>
  `;
}