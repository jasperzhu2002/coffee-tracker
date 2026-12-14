import { useState } from 'react';
import { BREW_TYPES, BREW_TYPE_LABELS } from '../constants/brewTypes';
import { coffeeName } from '../utils/format';
import FilterCard from './cards/FilterCard';
import EspressoCard from './cards/EspressoCard';
import SwipeToDelete from './SwipeToDelete';

const CARD_BY_TYPE = {
  [BREW_TYPES.FILTER]: FilterCard,
  [BREW_TYPES.ESPRESSO]: EspressoCard,
};

export default function BrewList({ brews, mode, onSelect, onDelete }) {
  // Only one row can be swiped open at a time.
  const [openId, setOpenId] = useState(null);

  if (brews.length === 0) {
    return (
      <div className="empty">
        <p className="empty-title">No {BREW_TYPE_LABELS[mode].toLowerCase()} brews yet</p>
        <p>Tap “Add” to log your first one.</p>
      </div>
    );
  }

  return (
    <ul className="brew-list">
      {brews.map((brew) => {
        const Card = CARD_BY_TYPE[brew.type];
        return (
          <li key={brew.id}>
            <SwipeToDelete
              open={openId === brew.id}
              onOpenChange={(isOpen) => setOpenId(isOpen ? brew.id : null)}
              onDelete={() => onDelete(brew.id)}
              label={coffeeName(brew)}
            >
              <Card brew={brew} onClick={() => onSelect(brew.id)} />
            </SwipeToDelete>
          </li>
        );
      })}
    </ul>
  );
}
