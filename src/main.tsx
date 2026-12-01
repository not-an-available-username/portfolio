import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css';
import './styles/ui.css';
import './styles/effects.css';
import './styles/city.css';
import './styles/character.css';
import './styles/chrome.css';
import './styles/sections.css';
import './styles/navbtn.css';
import './styles/gallery.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
