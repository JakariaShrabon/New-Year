import { useCallback, useEffect, useRef, useState } from 'react';
import { CardPreview } from './components/CardPreview';
import { ControlPanel } from './components/ControlPanel';
import { Header } from './components/Header';
import {
  CURRENT_YEAR,
  DEFAULT_WISHES,
  buildDownloadFilename,
} from './data/cardConfig';
import { useTheme } from './hooks/useTheme';
import { renderWishCard, waitForCardFonts } from './utils/renderCard';

function getDefaultStyleForTheme(theme) {
  return theme === 'light' ? 'ivory-foil' : 'midnight-gold';
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const [fontsReady, setFontsReady] = useState(false);
  const [wishIndex, setWishIndex] = useState(0);
  const [userPickedStyle, setUserPickedStyle] = useState(false);
  const [downloadState, setDownloadState] = useState('idle');
  const [copyState, setCopyState] = useState('idle');
  const [burstKey, setBurstKey] = useState(0);

  const [cardData, setCardData] = useState(() => ({
    recipientName: '',
    salutation: 'Dear',
    senderName: '',
    message: DEFAULT_WISHES[0],
    year: CURRENT_YEAR,
    styleId: getDefaultStyleForTheme(theme),
    formatId: 'portrait',
  }));

  const canCopy =
    typeof navigator !== 'undefined' &&
    typeof ClipboardItem !== 'undefined' &&
    Boolean(navigator.clipboard?.write);

  useEffect(() => {
    let active = true;
    waitForCardFonts().then(() => {
      if (active) setFontsReady(true);
    });
    return () => {
      active = false;
      clearTimeout(timerRef.current);
      clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    if (!userPickedStyle) {
      setCardData((prev) => ({
        ...prev,
        styleId: getDefaultStyleForTheme(nextTheme),
      }));
    }
  };

  const handleFieldChange = useCallback((field, value) => {
    setCardData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSelectStyle = useCallback((styleId) => {
    setUserPickedStyle(true);
    setCardData((prev) => ({ ...prev, styleId }));
  }, []);

  const handleShuffleWish = useCallback(() => {
    setWishIndex((prev) => {
      const next = (prev + 1) % DEFAULT_WISHES.length;
      setCardData((curr) => ({ ...curr, message: DEFAULT_WISHES[next] }));
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    setUserPickedStyle(false);
    setWishIndex(0);
    setCardData({
      recipientName: '',
      salutation: 'Dear',
      senderName: '',
      message: DEFAULT_WISHES[0],
      year: CURRENT_YEAR,
      styleId: getDefaultStyleForTheme(theme),
      formatId: 'portrait',
    });
  }, [theme]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Ensure canvas has latest frame right before export
    renderWishCard(canvas, cardData);
    const filename = buildDownloadFilename(cardData.year, cardData.recipientName);

    const triggerLinkDownload = (url, shouldRevoke) => {
      const link = document.createElement('a');
      link.download = filename;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      if (shouldRevoke) {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    };

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        triggerLinkDownload(url, true);
      }, 'image/png');
    } else {
      triggerLinkDownload(canvas.toDataURL('image/png'), false);
    }

    setDownloadState('done');
    setBurstKey((k) => k + 1);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setDownloadState('idle'), 2400);
  }, [cardData]);

  const handleCopy = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || !canCopy) return;

    try {
      renderWishCard(canvas, cardData);
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (!blob) throw new Error('Unable to generate image');

      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopyState('done');
    } catch {
      setCopyState('error');
    }

    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyState('idle'), 2400);
  }, [canCopy, cardData]);

  return (
    <div className="app-shell">
      <Header theme={theme} onToggleTheme={handleToggleTheme} />

      <main className="studio-main">
        <CardPreview
          canvasRef={canvasRef}
          cardData={cardData}
          fontsReady={fontsReady}
          burstKey={burstKey}
        />

        <ControlPanel
          cardData={cardData}
          onChange={handleFieldChange}
          onSelectStyle={handleSelectStyle}
          onShuffleWish={handleShuffleWish}
          onDownload={handleDownload}
          onCopy={handleCopy}
          onReset={handleReset}
          downloadState={downloadState}
          copyState={copyState}
          canCopy={canCopy}
        />
      </main>

      <footer className="site-footer">
        Wishing you &amp; yours a bright, joyful {CURRENT_YEAR} · Generated locally in your browser
      </footer>
    </div>
  );
}
