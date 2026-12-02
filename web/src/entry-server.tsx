import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';

/**
 * Build-time render for static export.
 *
 * The output is injected into index.html, so crawlers get the full page
 * without executing JS, and the client hydrates the same markup.
 */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
