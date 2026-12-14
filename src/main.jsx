import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import LoginPage from './pages/LoginPage';
import { BrewsProvider } from './state/BrewsContext';
import './styles/global.css';

/** Nothing loads until the password is entered; a refresh locks the app again. */
function Root() {
  const [unlocked, setUnlocked] = useState(false);
  if (!unlocked) {
    return (
      <div className="app-shell">
        <LoginPage onUnlock={() => setUnlocked(true)} />
      </div>
    );
  }
  return (
    <BrowserRouter>
      <BrewsProvider>
        <App />
      </BrewsProvider>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
