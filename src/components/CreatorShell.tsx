import { useState, useEffect } from 'react';
import { VALENTINE_DAYS } from '../data/days';
import { extractInitials } from '../data/sample';
import type { DayId, ExperienceData, JourneyMode } from '../types/experience';

interface CreatorShellProps {
  value: ExperienceData;
  onApply: (next: ExperienceData) => void;
  onClose: () => void;
}

/**
 * Creator Form Shell — preview only.
 * Does NOT generate a real link, upload photos, or persist to any backend.
 */
export function CreatorShell({ value, onApply, onClose }: CreatorShellProps) {
  const [giverName, setGiverName] = useState(value.giverName);
  const [receiverName, setReceiverName] = useState(value.receiverName);
  const [message, setMessage] = useState(value.message);
  const [mode, setMode] = useState<JourneyMode>(value.mode);
  const [selectedDayId, setSelectedDayId] = useState<DayId>(value.selectedDayId);
  const [includePhotoFrame, setIncludePhotoFrame] = useState(value.includePhotoFrame);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const initials = extractInitials(giverName, receiverName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply({
      giverName: giverName.trim() || 'Julian',
      receiverName: receiverName.trim() || 'Elena',
      message:
        message.trim() ||
        'Every quiet hour with you feels worth keeping.',
      mode,
      selectedDayId,
      includePhotoFrame,
      photoUrl: null,
    });
    onClose();
  };

  return (
    <div
      className="creator-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="creator-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="creator-panel">
        <div className="creator-header">
          <div>
            <span className="micro-label">AquiraCraft &middot; Studio Preview</span>
            <h2 id="creator-title" className="creator-header__title">
              Personalise <span className="serif-italic">preview</span>
            </h2>
          </div>
          <button type="button" className="chrome-trigger" onClick={onClose}>
            Close
          </button>
        </div>

        <form className="creator-form" onSubmit={handleSubmit}>
          <div className="creator-field">
            <label htmlFor="giver-name" className="micro-label">
              From (Giver)
            </label>
            <input
              id="giver-name"
              type="text"
              className="creator-input"
              value={giverName}
              onChange={(e) => setGiverName(e.target.value)}
              placeholder="Julian"
              maxLength={40}
            />
          </div>

          <div className="creator-field">
            <label htmlFor="receiver-name" className="micro-label">
              For (Receiver)
            </label>
            <input
              id="receiver-name"
              type="text"
              className="creator-input"
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="Elena"
              maxLength={40}
            />
          </div>

          <div className="creator-field">
            <label htmlFor="love-message" className="micro-label">
              Message
            </label>
            <textarea
              id="love-message"
              className="creator-textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write something quiet and true..."
              maxLength={360}
            />
          </div>

          <div className="creator-field">
            <span className="micro-label">Format</span>
            <div className="creator-mode-toggle" role="group" aria-label="Journey format">
              <button
                type="button"
                className={`creator-mode-btn ${
                  mode === 'journey' ? 'creator-mode-btn--active' : ''
                }`}
                onClick={() => setMode('journey')}
              >
                Full Journey
              </button>
              <button
                type="button"
                className={`creator-mode-btn ${
                  mode === 'single' ? 'creator-mode-btn--active' : ''
                }`}
                onClick={() => setMode('single')}
              >
                Single Day
              </button>
            </div>
          </div>

          {mode === 'single' && (
            <div className="creator-field">
              <label htmlFor="day-select" className="micro-label">
                Chapter
              </label>
              <select
                id="day-select"
                className="creator-select"
                value={selectedDayId}
                onChange={(e) => setSelectedDayId(e.target.value as DayId)}
              >
                {VALENTINE_DAYS.map((day) => (
                  <option key={day.id} value={day.id}>
                    {day.numeral} &mdash; {day.name} Day
                    {day.implemented ? '' : ' (Preview sealed)'}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="creator-field">
            <span className="micro-label">Optional Keepsake Frame</span>
            <div className="creator-photo-slot">
              <div className="creator-photo-slot__initials">{initials}</div>
              <p className="creator-photo-slot__note">
                Reserved gold portrait frame. Displays your serif initials in candlelight
                when no photograph is attached.
              </p>
              <div className="creator-toggle-row">
                <span className="micro-label micro-label--ivory">Show in Rose Day</span>
                <button
                  type="button"
                  className="chrome-trigger"
                  onClick={() => setIncludePhotoFrame((prev) => !prev)}
                >
                  {includePhotoFrame ? 'Included' : 'Hidden'}
                </button>
              </div>
            </div>
          </div>

          <p className="creator-note">
            This form updates the live experience for preview only. Private link
            creation and optional photo attachment are handled outside this stage.
          </p>

          <div className="creator-actions">
            <button type="button" className="chrome-trigger" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="creator-apply-btn">
              Apply Preview
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
