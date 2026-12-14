import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { BrewsProvider } from './state/BrewsContext';
import './styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <BrewsProvider>
        <App />
      </BrewsProvider>
    </BrowserRouter>
  </StrictMode>,
);
