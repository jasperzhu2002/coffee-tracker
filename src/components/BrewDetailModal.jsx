import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from './ui/Modal';
import { BREW_TYPES } from '../constants/brewTypes';
import { useBrews } from '../state/BrewsContext';
import { formatDateTime, formatFlowRate, formatRatio, formatSeconds, formatValue } from '../utils/format';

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

/** Worked-out numbers, shown first. */
const SUMMARY_ROWS = {
  [BREW_TYPES.FILTER]: (b) => [
    ['Ratio', formatRatio(b.doseGrams, b.waterGrams)],
    ['Avg flow rate', formatFlowRate(b)],
  ],
  [BREW_TYPES.ESPRESSO]: (b) => [['Ratio', formatRatio(b.doseGrams, b.yieldGrams)]],
};

const TYPE_SECTIONS = {
  [BREW_TYPES.FILTER]: (b) => [
    {
      title: 'Water',
      rows: [
        ['Quantity', formatValue(b.waterGrams, 'g')],
        ['Temperature', formatValue(b.waterTempC, '°C')],
      ],
    },
    {
      title: 'Pour',
      rows: [
        ['Blooms', formatValue(b.bloomCount)],
        ...(b.blooms ?? []).map((bloom, i) => [
          `Bloom #${i + 1}`,
          `${formatValue(bloom.waterGrams, 'g')} · ${formatSeconds(bloom.seconds)}`,
        ]),
        ['Pour time', formatSeconds(b.pourSeconds)],
        ['Pour type', formatValue(b.pourType)],
        ['Pour motion', formatValue(b.pourMotion)],
        ['Draw down', formatSeconds(b.drawdownSeconds)],
      ],
    },
  ],
  [BREW_TYPES.ESPRESSO]: (b) => [
    {
      title: 'Extraction',
      rows: [
        ['Pre-infusion', formatSeconds(b.preinfusionSeconds)],
        ['Yield', formatValue(b.yieldGrams, 'g')],
        ['Temperature', formatValue(b.waterTempC, '°C')],
        ['Time', formatSeconds(b.shotTimeSeconds)],
      ],
    },
  ],
};

export default function BrewDetailModal({ brew, onClose }) {
  const { updateNotes } = useBrews();
  const navigate = useNavigate();
  const [draft, setDraft] = useState(brew.notes ?? '');

  function saveNotes() {
    if (draft.trim() !== (brew.notes ?? '')) updateNotes(brew.id, draft.trim());
  }

  function handleEdit() {
    saveNotes();
    navigate(`/edit/${brew.id}`);
  }

  function handleConfirm() {
    saveNotes();
    onClose();
  }

  const sections = [
    { title: 'Brew', rows: SUMMARY_ROWS[brew.type](brew) },
    ...commonSections(brew),
    ...TYPE_SECTIONS[brew.type](brew),
  ];

  return (
    <Modal
      title="Details"
      subtitle={formatDateTime(brew.createdAt)}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={handleEdit}>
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
          className="notes-input"
          rows={5}
          value={draft}
          placeholder="How did it taste? What would you change?"
          onChange={(e) => setDraft(e.target.value)}
        />
      </section>
    </Modal>
  );
}
