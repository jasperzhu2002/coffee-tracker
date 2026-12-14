import { useState } from 'react';
import Window from '../components/ui/Window';
import { login } from '../api/brews';

/** Password screen shown on every page load, before any brews are fetched. */
export default function LoginPage({ onUnlock }) {
  const [password, setPassword] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password) return;
    setChecking(true);
    setError(null);
    try {
      await login(password);
      onUnlock();
    } catch (err) {
      setError(err.message);
      setChecking(false);
    }
  }

  return (
    <form className="page login-page" onSubmit={handleSubmit}>
      <main className="page-body login-body">
        <Window title="Coffee Tracker">
          <div className="stack-sm">
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="text-input"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </Window>
        {error && (
          <p className="status-msg status-msg--error" role="alert">
            {error}
          </p>
        )}
      </main>
      <div className="page-footer">
        <button type="submit" className="btn btn-primary btn-block" disabled={checking || !password}>
          {checking ? 'Checking…' : 'Enter'}
        </button>
      </div>
    </form>
  );
}
