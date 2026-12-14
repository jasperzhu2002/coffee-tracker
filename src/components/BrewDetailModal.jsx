import { useEffect, useRef, useState } from 'react';
import Modal from './ui/Modal';
import { BREW_TYPES } from '../constants/brewTypes';
import { useBrews } from '../state/BrewsContext';
import { formatDateTime, formatDuration, formatRatio, formatValue } from '../utils/format';

/** Detail sections mirror the sections of the add-brew form. */
const commonSections = (b) => [
  { title: 'Grinder', rows: [['Grinder', formatValue(b.grinder)]] },
  {
    title: 'Coffee',
    rows: [
      ['Roaster', formatValue(b.roaster)],
      ['Region', formatValue(b.region)],
      ['Dose', formatValue(b.doseGrams, 'g')],
      ['Grind', formatValue(b.grindSetting)],
    ],
  },
];

const TYPE_SECTIONS = {
  [BREW_TYPES.FILTER]: (b) => [
    {
      title: 'Water',
      rows: [
        ['Quantity', formatValue(b.waterGrams, 'g')],
        ['Temperature', formatValue(b.waterTempC, '°C')],
        ['Ratio', formatRatio(b.doseGrams, b.waterGrams)],
      ],
    },
    {
      title: 'Pour',
      rows: [
        ['Blooms', formatValue(b.bloomCount)],
        ...(b.blooms ?? []).map((bloom, i) => [
          `Bloom #${i + 1}`,
          `${formatValue(bloom.waterGrams, 'g')} · ${formatValue(bloom.seconds, 's')}`,
        ]),
        ['Pour type', formatValue(b.pourType)],
        ['Pour motion', formatValue(b.pourMotion)],
        ['Draw down', formatDuration(b.drawdownSeconds)],
      ],
    },
  ],
  [BREW_TYPES.ESPRESSO]: (b) => [
    {
      title: 'Extraction',
      rows: [
        ['Pre-infusion', formatValue(b.preinfusionSeconds, 's')],
        ['Yield', formatValue(b.yieldGrams, 'g')],
        ['Temperature', formatValue(b.waterTempC, '°C')],
        ['Time', formatValue(b.shotTimeSeconds, 's')],
        ['Ratio', formatRatio(b.doseGrams, b.yieldGrams)],
      ],
    },
  ],
};

export default function BrewDetailModal({ brew, onClose }) {
  const { updateNotes } = useBrews();
  const [draft, setDraft] = useState(brew.notes ?? '');
  const [editing, setEditing] = useState(!brew.notes);
  const focusOnEdit = useRef(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (editing && focusOnEdit.current) textareaRef.current?.focus();
  }, [editing]);

  function handleEdit() {
    focusOnEdit.current = true;
    setEditing(true);
  }

  function handleConfirm() {
    if (draft !== (brew.notes ?? '')) updateNotes(brew.id, draft.trim());
    onClose();
  }

  const sections = [...commonSections(brew), ...TYPE_SECTIONS[brew.type](brew)];

  return (
    <Modal
      title="Details"
      subtitle={formatDateTime(brew.createdAt)}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={handleEdit} disabled={editing}>
            Edit
          </button>
          <button type="button" className="btn btn-primary" onClick={handleConfirm}>
            Confirm
          </button>
        </>
      }
    >
      {sections.map((section) => (
        <section key={section.title} className="detail-section">
          <h3 className="detail-heading">{section.title}</h3>
          <dl className="detail-list">
            {section.rows.map(([label, value]) => (
              <div key={label} className="detail-row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section className="detail-section">
        <label className="detail-heading" htmlFor="brew-notes">
          Notes
        </label>
        <textarea
          id="brew-notes"
          ref={textareaRef}
          className="notes-input"
          rows={5}
          value={draft}
          readOnly={!editing}
          placeholder={editing ? 'How did it taste? What would you change?' : ''}
          onChange={(e) => setDraft(e.target.value)}
        />
      </section>
    </Modal>
  );
}
