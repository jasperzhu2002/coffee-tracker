import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ModeToggle from '../components/ModeToggle';
import BrewList from '../components/BrewList';
import BrewDetailModal from '../components/BrewDetailModal';
import { BREW_TYPES, isBrewType } from '../constants/brewTypes';
import { useBrews } from '../state/BrewsContext';

export default function HomePage() {
  const { brews, loading, error, clearError, reload, deleteBrew } = useBrews();
  const [params, setParams] = useSearchParams();
  const mode = isBrewType(params.get('mode')) ? params.get('mode') : BREW_TYPES.FILTER;
  const [selectedId, setSelectedId] = useState(null);

  const visibleBrews = useMemo(
    () =>
      brews
        .filter((b) => b.type === mode)
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [brews, mode],
  );

  const selectedBrew = brews.find((b) => b.id === selectedId);

  return (
    <div className="page">
      <ModeToggle value={mode} onChange={(m) => setParams({ mode: m }, { replace: true })} />

      <main className="page-body">
        {error && (
          <div className="status-msg status-msg--error" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="status-action"
              onClick={() => (brews.length === 0 ? reload() : clearError())}
            >
              {brews.length === 0 ? 'Retry' : 'Dismiss'}
            </button>
          </div>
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
