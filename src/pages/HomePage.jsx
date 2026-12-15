import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import ModeToggle from '../components/ModeToggle';
import BrewList from '../components/BrewList';
import BrewDetailModal from '../components/BrewDetailModal';
import { BREW_TYPES, isBrewType } from '../constants/brewTypes';
import { useBrews } from '../state/BrewsContext';

export default function HomePage() {
  const { brews, loading, error, clearError, deleteBrew } = useBrews();
  const [params, setParams] = useSearchParams();
  const mode = isBrewType(params.get('mode')) ? params.get('mode') : BREW_TYPES.FILTER;
  // Coming back from editing a brew reopens its note.
  const location = useLocation();
  const [selectedId, setSelectedId] = useState(location.state?.openBrewId ?? null);

  const visibleBrews = useMemo(
    () =>
      brews
        .filter((b) => b.type === mode)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [brews, mode],
  );

  const selectedBrew = brews.find((b) => b.id === selectedId);

  // With no Dismiss button, errors from saving notes or deleting (brews still shown) fade on their own.
  useEffect(() => {
    if (!error || brews.length === 0) return undefined;
    const timer = setTimeout(clearError, 5000);
    return () => clearTimeout(timer);
  }, [error, brews.length, clearError]);

  return (
    <div className="page">
      <ModeToggle value={mode} onChange={(m) => setParams({ mode: m }, { replace: true })} />

      <main className="page-body">
        {error && (
          <p className="status-msg status-msg--error" role="alert">
            {error}
          </p>
        )}
        {loading && brews.length === 0 ? (
          <p className="status-msg">Loading brews…</p>
        ) : (
          !(error && brews.length === 0) && (
            <BrewList brews={visibleBrews} mode={mode} onSelect={setSelectedId} onDelete={deleteBrew} />
          )
        )}
      </main>

      <div className="page-footer">
        <Link className="btn btn-primary btn-block" to={`/new?mode=${mode}`}>
          Add
        </Link>
      </div>

      {selectedBrew && (
        <BrewDetailModal key={selectedBrew.id} brew={selectedBrew} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}
