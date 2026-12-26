import type { DayDefinition } from '../types/experience';
import { WaxSeal } from './WaxSeal';

interface SealedDayModalProps {
  day: DayDefinition;
  onClose: () => void;
}

/**
 * Shows how a sealed future day (02–08) appears without implementing date-unlock logic.
 */
export function SealedDayModal({ day, onClose }: SealedDayModalProps) {
  return (
    <div
      className="sealed-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sealed-day-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sealed-modal">
        <span className="micro-label">Chapter {day.numeral} &middot; Sealed</span>
        <div className="sealed-modal__numeral">{day.numeral}</div>
        <h2 id="sealed-day-heading" className="sealed-modal__title">
          {day.name} Day
        </h2>
        <span className="hairline-rule hairline-rule--short" aria-hidden="true" />
        <p className="sealed-modal__teaser">{day.teaser}</p>
        <WaxSeal size={54} subdued />
        <span className="micro-label sealed-modal__date">{day.dateLabel}</span>
        <button
          type="button"
          className="editorial-action sealed-modal__close"
          onClick={onClose}
        >
          Return to Rose Day
        </button>
      </div>
    </div>
  );
}
