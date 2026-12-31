import { useEffect, useMemo } from 'react';
import { getCardFormatById, getCardStyleById } from '../data/cardConfig';
import { renderWishCard } from '../utils/renderCard';

const BURST_COUNT = 16;

export function CardPreview({ canvasRef, cardData, fontsReady, burstKey }) {
  const format = getCardFormatById(cardData.formatId);
  const style = getCardStyleById(cardData.styleId);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderWishCard(canvas, cardData);
  }, [canvasRef, cardData, fontsReady]);

  const particles = useMemo(() => {
    if (!burstKey) return [];
    const palette = style.palette.confetti;
    return Array.from({ length: BURST_COUNT }, (_, idx) => {
      const angle = (idx / BURST_COUNT) * Math.PI * 2 + (idx % 2 === 0 ? 0.1 : -0.1);
      const distance = 110 + (idx % 4) * 38;
      return {
        id: `${burstKey}-${idx}`,
        tx: `${Math.round(Math.cos(angle) * distance)}px`,
        ty: `${Math.round(Math.sin(angle) * distance)}px`,
        rot: `${idx % 2 === 0 ? 220 : -220}deg`,
        color: palette[idx % palette.length],
        delay: `${(idx % 5) * 20}ms`,
      };
    });
  }, [burstKey, style.palette.confetti]);

  return (
    <section className="preview-column" aria-label="Live card preview">
      <div className="stage-frame">
        <div className={`canvas-shell ${format.id}`}>
          <canvas
            ref={canvasRef}
            className="card-canvas"
            aria-label={`Happy New Year ${cardData.year} card for ${cardData.recipientName || 'Friend'}`}
          />
        </div>

        {burstKey > 0 && (
          <div className="burst-layer" aria-hidden="true" key={burstKey}>
            {particles.map((pt) => (
              <span
                key={pt.id}
                className="burst-particle"
                style={{
                  '--tx': pt.tx,
                  '--ty': pt.ty,
                  '--rot': pt.rot,
                  backgroundColor: pt.color,
                  animationDelay: pt.delay,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="preview-meta">
        <span className="meta-pill">
          <span className="meta-dot" aria-hidden="true" />
          {style.name}
        </span>
        <span className="meta-pill">
          {format.width} × {format.height} px · PNG
        </span>
        <span className="meta-pill">Live preview</span>
      </div>
    </section>
  );
}
