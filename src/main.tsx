import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './config/firebase';
import './styles/tokens.css';
import './styles/surfaces.css';
import './styles/layout.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
