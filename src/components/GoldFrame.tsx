interface GoldFrameProps {
  initials: string;
  giverName: string;
  receiverName: string;
  photoUrl?: string | null;
}

/**
 * Optional portrait keepsake frame.
 * Looks complete, warm, and intentional with no photo:
 * serif gold initials suspended in warm candlelight and subtle corner filigree.
 */
export function GoldFrame({ initials, giverName, receiverName, photoUrl }: GoldFrameProps) {
  return (
    <figure className="gold-frame">
      <div className="gold-frame__inner">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={`Keepsake portrait for ${receiverName} and ${giverName}`}
            className="gold-frame__photo"
            loading="lazy"
          />
        ) : (
          <div className="gold-frame__placeholder">
            <div className="gold-frame__glow" aria-hidden="true" />
            <span className="micro-label micro-label--ivory">Chapter 01 &middot; Keepsake</span>
            <div className="gold-frame__initials">{initials}</div>
            <span className="hairline-rule hairline-rule--short" aria-hidden="true" />
            <span className="gold-frame__caption">
              Held in candlelight
            </span>
          </div>
        )}
      </div>
      <figcaption className="micro-label micro-label--ivory gold-frame__meta">
        {receiverName} &amp; {giverName} &middot; 07 February
      </figcaption>
    </figure>
  );
}
