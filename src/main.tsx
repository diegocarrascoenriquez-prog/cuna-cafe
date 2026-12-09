import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

// Al tocar un campo numérico se selecciona todo, así no queda "040" al escribir encima
document.addEventListener(
  'focus',
  (e) => {
    if (e.target instanceof HTMLInputElement && e.target.type === 'number') {
      e.target.select();
    }
  },
  true,
);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
