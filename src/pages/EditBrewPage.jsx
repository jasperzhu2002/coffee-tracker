import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import ModeToggle from '../components/ModeToggle';
import BrewForm from '../components/form/BrewForm';
import { useBrews } from '../state/BrewsContext';
import useNoScroll from '../hooks/useNoScroll';

/** The add screen, filled in with a saved brew; saving replaces its settings (notes are kept). */
export default function EditBrewPage() {
  const { id } = useParams();
  const { brews, loading, updateBrew } = useBrews();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const navigate = useNavigate();
  useNoScroll();

  const brew = brews.find((b) => b.id === id);
  // Back and Save both return to the list with this brew's note open again.
  const backTo = { pathname: '/', search: `?mode=${brew?.type ?? ''}` };
  const backState = { openBrewId: id };

  if (!loading && !brew) return <Navigate to="/" replace />;

  async function handleSubmit(changes) {
    setSaving(true);
    setSaveError(null);
    try {
      await updateBrew(id, changes);
      navigate(backTo, { state: backState });
    } catch (err) {
      setSaveError(`Couldn't save: ${err.message}`);
      setSaving(false);
    }
  }

  return (
    <div className="page page--fixed">
      <ModeToggle
        value={brew?.type}
        locked
        trailing={
          <Link className="back-link" to={backTo} state={backState} aria-label="Back to the brew">
            ← Back
          </Link>
        }
      />
      {!brew ? (
        <main className="page-body">
          <p className="status-msg">Loading…</p>
        </main>
      ) : (
        <BrewForm
          type={brew.type}
          latestByType={{ [brew.type]: brew }}
          onSubmit={handleSubmit}
          saving={saving}
          error={saveError}
          submitLabel="Save changes"
        />
      )}
    </div>
  );
}
