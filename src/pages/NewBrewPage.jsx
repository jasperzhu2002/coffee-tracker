import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ModeToggle from '../components/ModeToggle';
import BrewForm from '../components/form/BrewForm';
import { BREW_TYPES, isBrewType } from '../constants/brewTypes';
import { useBrews } from '../state/BrewsContext';

export default function NewBrewPage() {
  const { brews, loading, addBrew } = useBrews();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Most recent brew of each type, used to pre-fill the form.
  const latestByType = useMemo(() => {
    const latest = {};
    for (const brew of brews) {
      const current = latest[brew.type];
      if (!current || Date.parse(brew.createdAt) > Date.parse(current.createdAt)) latest[brew.type] = brew;
    }
    return latest;
  }, [brews]);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const mode = isBrewType(params.get('mode')) ? params.get('mode') : BREW_TYPES.FILTER;

  // The add screen never scrolls: lock the document while it's open.
  useEffect(() => {
    document.documentElement.classList.add('no-scroll');
    return () => document.documentElement.classList.remove('no-scroll');
  }, []);

  async function handleSubmit(brew) {
    setSaving(true);
    setSaveError(null);
    try {
      await addBrew(brew);
      navigate(`/?mode=${brew.type}`);
    } catch (err) {
      setSaveError(`Couldn't save: ${err.message}`);
      setSaving(false);
    }
  }

  return (
    <div className="page page--fixed">
      <ModeToggle
        value={mode}
        onChange={(m) => setParams({ mode: m }, { replace: true })}
        trailing={
          <Link className="back-link" to={`/?mode=${mode}`} aria-label="Back to brews">
            ← Back
          </Link>
        }
      />
      {/* Wait for brews so the form can pre-fill from the latest one. */}
      {loading ? (
        <main className="page-body">
          <p className="status-msg">Loading…</p>
        </main>
      ) : (
        <BrewForm
          type={mode}
          latestByType={latestByType}
          onSubmit={handleSubmit}
          saving={saving}
          error={saveError}
        />
      )}
    </div>
  );
}
