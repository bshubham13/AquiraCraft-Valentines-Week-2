import { VALENTINE_DAYS } from '../data/days';
import type { DayDefinition, DayId, JourneyMode } from '../types/experience';

interface ChromeProps {
  activeDay: DayDefinition;
  mode: JourneyMode;
  progressRef: React.RefObject<HTMLDivElement>;
  onSelectDay: (day: DayDefinition) => void;
  onOpenCreator: () => void;
  showRail: boolean;
}

export function Chrome({
  activeDay,
  mode,
  progressRef,
  onSelectDay,
  onOpenCreator,
  showRail,
}: ChromeProps) {
  const daysToShow: readonly DayDefinition[] =
    mode === 'single' ? [activeDay] : VALENTINE_DAYS;

  const isSelected = (id: DayId) => id === activeDay.id;

  return (
    <>
      <div className="chrome-progress" aria-hidden="true">
        <div ref={progressRef} className="chrome-progress__bar" />
      </div>

      <header className="chrome-topbar">
        <div className="chrome-topbar__brand">
          <span className="micro-label">AquiraCraft</span>
          <span className="micro-label micro-label--ivory">
            VALENTINE WEEK &mdash; {activeDay.numeral}/08
          </span>
        </div>

        <div className="chrome-topbar__actions">
          <button
            type="button"
            className="chrome-trigger"
            onClick={onOpenCreator}
            aria-label="Open preview customizer"
          >
            Preview
          </button>
        </div>
      </header>

      {showRail && mode === 'journey' && (
        <nav className="day-rail" aria-label="Valentine Week chapters">
          {daysToShow.map((day) => {
            const active = isSelected(day.id);
            const sealed = !day.implemented;
            return (
              <button
                key={day.id}
                type="button"
                className={`day-rail__item ${active ? 'day-rail__item--active' : ''} ${
                  sealed ? 'day-rail__item--sealed' : ''
                }`}
                onClick={() => onSelectDay(day)}
                aria-current={active ? 'page' : undefined}
                aria-label={`${day.numeral} ${day.name}${sealed ? ' (sealed)' : ''}`}
              >
                <span>{day.numeral}</span>
                <span className="day-rail__dot" aria-hidden="true" />
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
