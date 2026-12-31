export const CURRENT_YEAR = new Date().getFullYear();

export const CARD_FORMATS = [
  {
    id: 'portrait',
    label: 'Portrait',
    ratio: '4:5',
    width: 1080,
    height: 1350,
    previewAspect: '4 / 5',
  },
  {
    id: 'square',
    label: 'Square',
    ratio: '1:1',
    width: 1080,
    height: 1080,
    previewAspect: '1 / 1',
  },
  {
    id: 'landscape',
    label: 'Postcard',
    ratio: '16:10',
    width: 1600,
    height: 1000,
    previewAspect: '16 / 10',
  },
];

export const SALUTATIONS = [
  { id: 'Dear', label: 'Dear' },
  { id: 'To', label: 'To' },
  { id: 'Dearest', label: 'Dearest' },
  { id: 'For', label: 'For' },
  { id: '', label: 'None' },
];

export const DEFAULT_WISHES = [
  'May this new year bring you quiet joy, bold dreams, and moments that turn into lifelong memories. Wishing you warmth, health, and endless light ahead.',
  'Here is to fresh beginnings, brighter mornings, and every dream waiting to unfold. May the year ahead reward your kindness and courage.',
  'Wishing you twelve months of laughter, peace of mind, exciting adventures, and the company of everyone who makes life feel extraordinary.',
  'May every chapter of the coming year be filled with purpose, gentle days, and unexpected reasons to celebrate. Cheers to everything ahead!',
  'Sending you heartfelt wishes for good health, renewed hope, and joy in both the big milestones and the simple everyday moments.',
  'As the clock turns, may your path stay bright, your spirit stay light, and every wish you hold close find its way to you.',
  'May this year surprise you with new opportunities, lasting friendships, and the quiet confidence to chase what matters most.',
  'Here is to leaving worries behind and welcoming a year overflowing with love, prosperity, and unforgettable celebrations.',
];

export const CARD_STYLES = [
  {
    id: 'midnight-gold',
    name: 'Midnight Gold',
    tone: 'dark',
    swatch: ['#0B1020', '#18223D', '#E8C574'],
    palette: {
      bgStart: '#0A0E1B',
      bgMid: '#111A30',
      bgEnd: '#090D18',
      glowCenter: 'rgba(232, 197, 116, 0.20)',
      glowSecondary: 'rgba(110, 134, 214, 0.14)',
      borderOuter: 'rgba(232, 197, 116, 0.62)',
      borderInner: 'rgba(232, 197, 116, 0.26)',
      accent: '#E8C574',
      accentSoft: 'rgba(232, 197, 116, 0.72)',
      accentBright: '#FBE6B0',
      title: '#FBF6EC',
      nameStart: '#FBE8B8',
      nameMid: '#E6BF69',
      nameEnd: '#C8983E',
      body: 'rgba(241, 236, 226, 0.86)',
      muted: 'rgba(218, 209, 192, 0.62)',
      starPrimary: '#F7E0A3',
      starSecondary: 'rgba(232, 197, 116, 0.55)',
      confetti: ['#F7E0A3', '#E0B45A', '#FFFFFF', '#A9B8E8'],
      grainColor: 'rgba(255, 245, 220, 0.028)',
      yearFillStart: 'rgba(251, 232, 184, 0.96)',
      yearFillEnd: 'rgba(201, 152, 62, 0.82)',
    },
  },
  {
    id: 'ivory-foil',
    name: 'Ivory Foil',
    tone: 'light',
    swatch: ['#FAF6EE', '#EFE6D5', '#B07D2B'],
    palette: {
      bgStart: '#FBF8F2',
      bgMid: '#F5EFE4',
      bgEnd: '#ECE3D3',
      glowCenter: 'rgba(196, 150, 74, 0.15)',
      glowSecondary: 'rgba(182, 130, 118, 0.08)',
      borderOuter: 'rgba(164, 116, 42, 0.55)',
      borderInner: 'rgba(164, 116, 42, 0.25)',
      accent: '#A4742A',
      accentSoft: 'rgba(164, 116, 42, 0.78)',
      accentBright: '#8A5D1B',
      title: '#1E1A16',
      nameStart: '#8D611D',
      nameMid: '#B88433',
      nameEnd: '#7E5417',
      body: 'rgba(42, 36, 30, 0.82)',
      muted: 'rgba(92, 78, 63, 0.68)',
      starPrimary: '#B88433',
      starSecondary: 'rgba(164, 116, 42, 0.45)',
      confetti: ['#C5923E', '#D8B372', '#A66F5E', '#8F806E'],
      grainColor: 'rgba(85, 65, 38, 0.03)',
      yearFillStart: 'rgba(168, 120, 44, 0.96)',
      yearFillEnd: 'rgba(125, 84, 24, 0.88)',
    },
  },
  {
    id: 'aurora-velvet',
    name: 'Aurora Velvet',
    tone: 'dark',
    swatch: ['#1F132C', '#3A1E43', '#F0B6C8'],
    palette: {
      bgStart: '#150D21',
      bgMid: '#261433',
      bgEnd: '#12152A',
      glowCenter: 'rgba(240, 182, 200, 0.22)',
      glowSecondary: 'rgba(124, 114, 232, 0.18)',
      borderOuter: 'rgba(240, 194, 206, 0.56)',
      borderInner: 'rgba(240, 194, 206, 0.24)',
      accent: '#F2C0CF',
      accentSoft: 'rgba(242, 192, 207, 0.74)',
      accentBright: '#FFE4EC',
      title: '#FCF7FA',
      nameStart: '#FFE7EE',
      nameMid: '#F2B8C9',
      nameEnd: '#D68FA8',
      body: 'rgba(248, 239, 244, 0.86)',
      muted: 'rgba(220, 198, 214, 0.65)',
      starPrimary: '#FFE1EB',
      starSecondary: 'rgba(232, 178, 204, 0.58)',
      confetti: ['#FFE1EB', '#E8A7BE', '#C9B8FF', '#FBE0A8'],
      grainColor: 'rgba(255, 235, 245, 0.026)',
      yearFillStart: 'rgba(255, 232, 240, 0.96)',
      yearFillEnd: 'rgba(218, 148, 176, 0.85)',
    },
  },
  {
    id: 'emerald-gala',
    name: 'Emerald Gala',
    tone: 'dark',
    swatch: ['#0B231E', '#123A30', '#E2C07D'],
    palette: {
      bgStart: '#081A16',
      bgMid: '#0F2E27',
      bgEnd: '#061411',
      glowCenter: 'rgba(226, 192, 125, 0.19)',
      glowSecondary: 'rgba(56, 168, 132, 0.14)',
      borderOuter: 'rgba(226, 192, 125, 0.60)',
      borderInner: 'rgba(226, 192, 125, 0.25)',
      accent: '#E2C07D',
      accentSoft: 'rgba(226, 192, 125, 0.74)',
      accentBright: '#F9E6B8',
      title: '#F7F5EF',
      nameStart: '#FAEBBE',
      nameMid: '#E2BC6D',
      nameEnd: '#BF9545',
      body: 'rgba(235, 239, 234, 0.86)',
      muted: 'rgba(198, 212, 204, 0.64)',
      starPrimary: '#F7E2AE',
      starSecondary: 'rgba(226, 192, 125, 0.54)',
      confetti: ['#F7E2AE', '#D4AC5A', '#9ED8C2', '#FFFFFF'],
      grainColor: 'rgba(230, 250, 240, 0.024)',
      yearFillStart: 'rgba(250, 235, 190, 0.96)',
      yearFillEnd: 'rgba(191, 149, 69, 0.84)',
    },
  },
];

export function getCardStyleById(styleId) {
  return CARD_STYLES.find((s) => s.id === styleId) || CARD_STYLES[0];
}

export function getCardFormatById(formatId) {
  return CARD_FORMATS.find((f) => f.id === formatId) || CARD_FORMATS[0];
}

export function buildDownloadFilename(year, recipientName) {
  const safeName = (recipientName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

  return safeName
    ? `happy-new-year-${year}-${safeName}.png`
    : `happy-new-year-${year}-wish-card.png`;
}
