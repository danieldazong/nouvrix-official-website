import {createRoot, hydrateRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router';
import App from './App.tsx';
import './index.css';

const container = document.getElementById('root')!;
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

// Pages prerendered at build time (see scripts/prerender.tsx) are hydrated in place;
// every other route is rendered client-side exactly as before.
if (container.hasAttribute('data-prerendered')) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
