import { Check, Copy, Download, RotateCcw, Shuffle } from 'lucide-react';
import {
  CARD_FORMATS,
  CARD_STYLES,
  SALUTATIONS,
  buildDownloadFilename,
} from '../data/cardConfig';

export function ControlPanel({
  cardData,
  onChange,
  onSelectStyle,
  onShuffleWish,
  onDownload,
  onCopy,
  onReset,
  downloadState,
  copyState,
  canCopy,
}) {
  const filename = buildDownloadFilename(cardData.year, cardData.recipientName);

  return (
    <aside className="control-panel" aria-label="Customize your wish card">
      <div className="panel-intro">
        <div>
          <h1 className="panel-title">Personalize Your Card</h1>
          <p className="panel-desc">
            Enter a name, choose a style, and download a crisp greeting card instantly.
          </p>
        </div>
        <button
          type="button"
          className="icon-reset-btn"
          onClick={onReset}
          title="Reset all fields"
        >
          <RotateCcw size={13} />
          Reset
        </button>
      </div>

      {/* Recipient Name */}
      <div className="field-group">
        <div className="field-row-header">
          <label className="field-label" htmlFor="recipient-name">
            Recipient&apos;s Name
          </label>
          <span className="field-hint">Shown on the card</span>
        </div>
        <input
          id="recipient-name"
          type="text"
          className="text-input text-input-hero"
          placeholder="e.g., Sarah Rahman"
          maxLength={48}
          value={cardData.recipientName}
          onChange={(e) => onChange('recipientName', e.target.value)}
          autoComplete="off"
        />
        <div className="pill-row" role="group" aria-label="Salutation">
          {SALUTATIONS.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`choice-pill ${cardData.salutation === item.id ? 'active' : ''}`}
              onClick={() => onChange('salutation', item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* From Name */}
      <div className="field-group">
        <div className="field-row-header">
          <label className="field-label" htmlFor="sender-name">
            From (Your Name)
          </label>
          <span className="field-hint">Optional</span>
        </div>
        <input
          id="sender-name"
          type="text"
          className="text-input"
          placeholder="Leave blank to omit signature"
          maxLength={40}
          value={cardData.senderName}
          onChange={(e) => onChange('senderName', e.target.value)}
          autoComplete="off"
        />
      </div>

      {/* Wish Message */}
      <div className="field-group">
        <div className="field-row-header">
          <label className="field-label" htmlFor="wish-message">
            New Year Wish
          </label>
          <button
            type="button"
            className="shuffle-btn"
            onClick={onShuffleWish}
          >
            <Shuffle size={12} />
            Shuffle wish
          </button>
        </div>
        <textarea
          id="wish-message"
          className="text-area"
          rows={3}
          maxLength={240}
          value={cardData.message}
          onChange={(e) => onChange('message', e.target.value)}
          placeholder="Write a warm New Year message..."
        />
      </div>

      {/* Card Style */}
      <div className="field-group">
        <div className="field-row-header">
          <span className="field-label">Card Style</span>
          <span className="field-hint">Light &amp; Dark editions</span>
        </div>
        <div className="style-grid" role="group" aria-label="Card style">
          {CARD_STYLES.map((style) => {
            const isActive = cardData.styleId === style.id;
            const gradient = `linear-gradient(135deg, ${style.swatch[0]} 0%, ${style.swatch[1]} 60%, ${style.swatch[2]} 100%)`;
            return (
              <button
                key={style.id}
                type="button"
                className={`style-swatch-btn ${isActive ? 'active' : ''}`}
                onClick={() => onSelectStyle(style.id)}
              >
                <span
                  className="swatch-chip"
                  style={{ background: gradient }}
                  aria-hidden="true"
                />
                <span className="swatch-meta">
                  <span className="swatch-name">{style.name}</span>
                  <span className="swatch-tone">{style.tone} card</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Format */}
      <div className="field-group">
        <span className="field-label">Card Size</span>
        <div className="format-grid" role="group" aria-label="Card format">
          {CARD_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              className={`format-btn ${cardData.formatId === fmt.id ? 'active' : ''}`}
              onClick={() => onChange('formatId', fmt.id)}
            >
              <span className="format-name">{fmt.label}</span>
              <span className="format-ratio">{fmt.ratio}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Download / Copy */}
      <div className="actions-stack">
        <button
          type="button"
          className={`download-btn ${downloadState === 'done' ? 'success' : ''}`}
          onClick={onDownload}
        >
          {downloadState === 'done' ? (
            <>
              <Check size={18} strokeWidth={2.5} />
              Card Downloaded!
            </>
          ) : (
            <>
              <Download size={18} strokeWidth={2.2} />
              Download Card (PNG)
            </>
          )}
        </button>

        {canCopy && (
          <button
            type="button"
            className={`secondary-btn ${copyState === 'done' ? 'success' : ''}`}
            onClick={onCopy}
          >
            {copyState === 'done' ? (
              <>
                <Check size={16} strokeWidth={2.4} />
                Copied to Clipboard
              </>
            ) : (
              <>
                <Copy size={15} />
                {copyState === 'error' ? 'Copy Unavailable — Use Download' : 'Copy Image'}
              </>
            )}
          </button>
        )}

        <p className="action-hint">Saves as {filename}</p>
      </div>
    </aside>
  );
}
