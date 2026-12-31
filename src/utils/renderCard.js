import { getCardFormatById, getCardStyleById } from '../data/cardConfig';

const SERIF_FONT = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
const SCRIPT_FONT = '"Great Vibes", "Brush Script MT", "Segoe Script", cursive';
const SANS_FONT = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

// Deterministic pseudo-random generator so every preview & download matches identically
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawFourPointStar(ctx, cx, cy, outerR, innerR, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStarburst(ctx, cx, cy, radius, rays, color, lineWidth = 1.4, alpha = 0.55) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';

  for (let i = 0; i < rays; i++) {
    const angle = (i * Math.PI * 2) / rays;
    const isMajor = i % 2 === 0;
    const inner = isMajor ? radius * 0.16 : radius * 0.34;
    const outer = isMajor ? radius : radius * 0.66;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();

    if (isMajor && radius >= 24) {
      ctx.beginPath();
      ctx.fillStyle = color;
      ctx.arc(
        cx + Math.cos(angle) * (outer + lineWidth * 2.2),
        cy + Math.sin(angle) * (outer + lineWidth * 2.2),
        Math.max(1.2, lineWidth * 0.9),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  drawFourPointStar(ctx, cx, cy, radius * 0.24, radius * 0.08, color, Math.min(1, alpha + 0.25));
  ctx.restore();
}

function drawCornerFlourish(ctx, x, y, size, sx, sy, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';

  // Crisp Art Deco L-bracket with inset notch
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, size * 0.24);
  ctx.lineTo(size * 0.24, size * 0.24);
  ctx.lineTo(size * 0.24, 0);
  ctx.lineTo(size, 0);
  ctx.stroke();

  // Inner diamond dot
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(size * 0.14, size * 0.06);
  ctx.lineTo(size * 0.2, size * 0.14);
  ctx.lineTo(size * 0.14, size * 0.22);
  ctx.lineTo(size * 0.08, size * 0.14);
  ctx.closePath();
  ctx.fill();

  // Fine trailing accent line
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(size * 0.34, size * 0.34);
  ctx.lineTo(size * 0.56, size * 0.34);
  ctx.moveTo(size * 0.34, size * 0.34);
  ctx.lineTo(size * 0.34, size * 0.56);
  ctx.stroke();

  ctx.restore();
}

function drawDivider(ctx, cx, y, halfWidth, color, alpha = 0.72) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const leftGrad = ctx.createLinearGradient(cx - halfWidth, y, cx - 14, y);
  leftGrad.addColorStop(0, 'transparent');
  leftGrad.addColorStop(1, color);

  const rightGrad = ctx.createLinearGradient(cx + 14, y, cx + halfWidth, y);
  rightGrad.addColorStop(0, color);
  rightGrad.addColorStop(1, 'transparent');

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(cx - halfWidth, y);
  ctx.lineTo(cx - 18, y);
  ctx.stroke();

  ctx.strokeStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 18, y);
  ctx.lineTo(cx + halfWidth, y);
  ctx.stroke();

  drawFourPointStar(ctx, cx, y, 8.5, 2.8, color, 1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx - 26, y, 2, 0, Math.PI * 2);
  ctx.arc(cx + 26, y, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSpacedText(ctx, text, cx, y, letterSpacing) {
  if (!text) return;
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) + letterSpacing * (chars.length - 1);

  let x = cx - totalWidth / 2;
  ctx.save();
  ctx.textAlign = 'left';
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, x, y);
    x += widths[idx] + letterSpacing;
  });
  ctx.restore();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 6) {
  const paragraphs = text.split(/\n+/);
  const lines = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }

  if (lines.length <= maxLines) return lines;
  const trimmed = lines.slice(0, maxLines);
  let last = trimmed[maxLines - 1];
  while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  trimmed[maxLines - 1] = `${last}…`;
  return trimmed;
}

function fitNameLayout(ctx, rawName, maxWidth, baseSize, minSize, isScript = false) {
  const name = rawName.trim() || 'Friend';
  const fontStack = isScript ? SCRIPT_FONT : SERIF_FONT;
  const weight = isScript ? '400' : '600';

  // First try single line while scaling gently down
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${fontStack}`;
  while (ctx.measureText(name).width > maxWidth && size > minSize) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${fontStack}`;
  }

  if (ctx.measureText(name).width <= maxWidth || !name.includes(' ')) {
    // Force fit ultra-long single word
    while (ctx.measureText(name).width > maxWidth && size > minSize * 0.68) {
      size -= 2;
      ctx.font = `${weight} ${size}px ${fontStack}`;
    }
    return { lines: [name], size, font: `${weight} ${size}px ${fontStack}` };
  }

  // Otherwise split balanced across 2 lines at a comfortable size
  const words = name.split(/\s+/);
  let bestSplit = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(' ');
    const l2 = words.slice(i).join(' ');
    const diff = Math.abs(ctx.measureText(l1).width - ctx.measureText(l2).width);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }
  const line1 = words.slice(0, bestSplit).join(' ');
  const line2 = words.slice(bestSplit).join(' ');

  let twoLineSize = Math.min(baseSize * 0.76, size + 12);
  ctx.font = `${weight} ${twoLineSize}px ${fontStack}`;
  while (
    (ctx.measureText(line1).width > maxWidth || ctx.measureText(line2).width > maxWidth) &&
    twoLineSize > minSize * 0.78
  ) {
    twoLineSize -= 2;
    ctx.font = `${weight} ${twoLineSize}px ${fontStack}`;
  }

  return {
    lines: [line1, line2],
    size: twoLineSize,
    font: `${weight} ${twoLineSize}px ${fontStack}`,
  };
}

function drawSubtlePaperGrain(ctx, w, h, color, seed) {
  const rand = mulberry32(seed);
  ctx.save();
  ctx.fillStyle = color;
  const count = Math.floor((w * h) / 720);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const s = rand() > 0.7 ? 2 : 1;
    ctx.fillRect(x, y, s, s);
  }
  ctx.restore();
}

export function renderWishCard(canvas, options) {
  const {
    recipientName = '',
    salutation = 'Dear',
    senderName = '',
    message = '',
    year = 2027,
    styleId = 'midnight-gold',
    formatId = 'portrait',
  } = options;

  const format = getCardFormatById(formatId);
  const style = getCardStyleById(styleId);
  const p = style.palette;
  const { width: w, height: h } = format;

  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isLandscape = formatId === 'landscape';
  const isSquare = formatId === 'square';
  const cx = w / 2;
  const rand = mulberry32(2027 + styleId.length * 97 + formatId.length * 31);

  // 1. Rich diagonal background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, p.bgStart);
  bgGrad.addColorStop(0.52, p.bgMid);
  bgGrad.addColorStop(1, p.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Ambient radial glow pools
  const centerGlow = ctx.createRadialGradient(
    cx,
    h * 0.42,
    w * 0.03,
    cx,
    h * 0.42,
    Math.max(w, h) * 0.62
  );
  centerGlow.addColorStop(0, p.glowCenter);
  centerGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, w, h);

  const cornerGlow = ctx.createRadialGradient(w * 0.16, h * 0.18, 0, w * 0.16, h * 0.18, w * 0.56);
  cornerGlow.addColorStop(0, p.glowSecondary);
  cornerGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = cornerGlow;
  ctx.fillRect(0, 0, w, h);

  const cornerGlow2 = ctx.createRadialGradient(w * 0.85, h * 0.84, 0, w * 0.85, h * 0.84, w * 0.52);
  cornerGlow2.addColorStop(0, p.glowSecondary);
  cornerGlow2.addColorStop(1, 'transparent');
  ctx.fillStyle = cornerGlow2;
  ctx.fillRect(0, 0, w, h);

  // 3. Subtle cotton-paper / velvet grain
  drawSubtlePaperGrain(ctx, w, h, p.grainColor, 202701);

  // 4. Delicate constellation sparkles & bokeh drifting around margins
  const bokehCount = isLandscape ? 12 : 10;
  for (let i = 0; i < bokehCount; i++) {
    const bx = rand() * w;
    const by = rand() * h;
    // Keep bokeh soft and mostly near edges
    const distFromCenter = Math.hypot((bx - cx) / (w * 0.5), (by - h * 0.5) / (h * 0.5));
    if (distFromCenter < 0.36) continue;
    const br = 14 + rand() * 38;
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    g.addColorStop(0, p.glowCenter);
    g.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha = 0.25 + rand() * 0.25;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const confettiCount = isLandscape ? 48 : 42;
  for (let i = 0; i < confettiCount; i++) {
    const x = 68 + rand() * (w - 136);
    const y = 68 + rand() * (h - 136);
    // Keep the entire center reading zone (title, year, name, wish, footer) completely clear
    const dx = Math.abs(x - cx) / (w * 0.44);
    const dy = Math.abs(y - h * 0.52) / (h * 0.41);
    if (dx < 0.80 && dy < 0.90) continue;

    const color = p.confetti[Math.floor(rand() * p.confetti.length)];
    const kind = rand();
    ctx.save();
    ctx.globalAlpha = 0.26 + rand() * 0.42;
    if (kind < 0.45) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + rand() * 3.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind < 0.76) {
      drawFourPointStar(ctx, x, y, 5 + rand() * 7.5, 1.6 + rand() * 2, color, 0.45 + rand() * 0.4);
    } else {
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI);
      ctx.fillStyle = color;
      const rw = 8 + rand() * 10;
      const rh = 2.4 + rand() * 1.4;
      ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
    }
    ctx.restore();
  }

  // 5. Symmetrical celebratory starbursts in outer corners/top area
  const burstY = isLandscape ? h * 0.22 : h * 0.16;
  const burstOffsetX = isLandscape ? w * 0.36 : w * 0.33;
  drawStarburst(ctx, cx - burstOffsetX, burstY, isLandscape ? 42 : 44, 16, p.starSecondary, 1.5, 0.52);
  drawStarburst(ctx, cx + burstOffsetX, burstY, isLandscape ? 42 : 44, 16, p.starSecondary, 1.5, 0.52);
  drawStarburst(
    ctx,
    cx - burstOffsetX * 1.04,
    h - burstY * 0.74,
    isLandscape ? 26 : 30,
    12,
    p.starSecondary,
    1.2,
    0.34
  );
  drawStarburst(
    ctx,
    cx + burstOffsetX * 1.04,
    h - burstY * 0.74,
    isLandscape ? 26 : 30,
    12,
    p.starSecondary,
    1.2,
    0.34
  );

  // 6. Double Art Deco border + corner flourishes
  const outerPad = isLandscape ? 44 : 48;
  const innerPad = outerPad + 16;
  ctx.save();
  ctx.strokeStyle = p.borderOuter;
  ctx.lineWidth = 2;
  ctx.strokeRect(outerPad, outerPad, w - outerPad * 2, h - outerPad * 2);

  ctx.strokeStyle = p.borderInner;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(innerPad, innerPad, w - innerPad * 2, h - innerPad * 2);
  ctx.restore();

  const flourishSize = isLandscape ? 54 : 64;
  drawCornerFlourish(ctx, outerPad - 1, outerPad - 1, flourishSize, 1, 1, p.accent);
  drawCornerFlourish(ctx, w - outerPad + 1, outerPad - 1, flourishSize, -1, 1, p.accent);
  drawCornerFlourish(ctx, outerPad - 1, h - outerPad + 1, flourishSize, 1, -1, p.accent);
  drawCornerFlourish(ctx, w - outerPad + 1, h - outerPad + 1, flourishSize, -1, -1, p.accent);

  // 7. Vertical rhythm & typography layout
  const topEyebrowY = isLandscape ? h * 0.145 : isSquare ? h * 0.135 : h * 0.13;
  const happyScriptY = isLandscape ? h * 0.255 : isSquare ? h * 0.23 : h * 0.215;
  const newYearY = isLandscape ? h * 0.34 : isSquare ? h * 0.315 : h * 0.295;
  const yearY = isLandscape ? h * 0.48 : isSquare ? h * 0.455 : h * 0.42;
  const dividerTopY = isLandscape ? h * 0.535 : isSquare ? h * 0.515 : h * 0.482;
  const salutationY = isLandscape ? h * 0.592 : isSquare ? h * 0.58 : h * 0.548;
  const nameCenterY = isLandscape ? h * 0.678 : isSquare ? h * 0.67 : h * 0.63;
  const dividerMidY = isLandscape ? h * 0.762 : isSquare ? h * 0.745 : h * 0.708;
  const footerY = isLandscape ? h * 0.905 : isSquare ? h * 0.91 : h * 0.892;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top eyebrow with fine diamond
  drawFourPointStar(ctx, cx, topEyebrowY - (isLandscape ? 26 : 30), 10, 3.2, p.accent, 0.95);
  ctx.font = `600 ${isLandscape ? 16 : 18}px ${SANS_FONT}`;
  ctx.fillStyle = p.accentSoft;
  drawSpacedText(ctx, 'WARMEST WISHES FOR', cx, topEyebrowY, isLandscape ? 5.5 : 6.2);

  // "Happy" in lush calligraphy script
  ctx.font = `400 ${isLandscape ? 82 : isSquare ? 88 : 96}px ${SCRIPT_FONT}`;
  ctx.fillStyle = p.accentBright;
  ctx.fillText('Happy', cx, happyScriptY);

  // "NEW YEAR" in crisp tracked serif
  ctx.font = `600 ${isLandscape ? 52 : isSquare ? 56 : 62}px ${SERIF_FONT}`;
  ctx.fillStyle = p.title;
  drawSpacedText(ctx, 'NEW YEAR', cx, newYearY, isLandscape ? 14 : 15);

  // Hero Year numeral with metallic foil gradient
  const yearFontSize = isLandscape ? 132 : isSquare ? 142 : 162;
  ctx.font = `700 ${yearFontSize}px ${SERIF_FONT}`;
  const yearGrad = ctx.createLinearGradient(cx - 180, yearY - 50, cx + 180, yearY + 50);
  yearGrad.addColorStop(0, p.yearFillStart);
  yearGrad.addColorStop(0.5, p.accentBright);
  yearGrad.addColorStop(1, p.yearFillEnd);

  ctx.save();
  if (style.tone === 'dark') {
    ctx.shadowColor = 'rgba(232, 197, 116, 0.24)';
    ctx.shadowBlur = 24;
  } else {
    ctx.shadowColor = 'rgba(130, 92, 32, 0.14)';
    ctx.shadowBlur = 12;
  }
  ctx.fillStyle = yearGrad;
  drawSpacedText(ctx, String(year), cx, yearY, isLandscape ? 14 : 16);
  ctx.restore();

  // Divider above recipient
  drawDivider(ctx, cx, dividerTopY, isLandscape ? 230 : 210, p.accent, 0.72);

  // Salutation eyebrow
  const trimmedSalutation = (salutation || '').trim();
  const hasSalutation = trimmedSalutation.length > 0;
  if (hasSalutation) {
    ctx.font = `600 ${isLandscape ? 16 : 18}px ${SANS_FONT}`;
    ctx.fillStyle = p.muted;
    drawSpacedText(ctx, trimmedSalutation.toUpperCase(), cx, salutationY, 5.2);
  }

  // Recipient Name (the personalized hero!)
  const nameMaxWidth = w - outerPad * 2 - (isLandscape ? 260 : 140);
  const nameBaseSize = isLandscape ? 70 : isSquare ? 72 : 82;
  const nameMinSize = isLandscape ? 38 : 42;
  const displayName = recipientName.trim() || 'Dear Friend';
  const actualName = !hasSalutation || recipientName.trim() ? displayName : 'Friend';
  const nameLayout = fitNameLayout(ctx, actualName, nameMaxWidth, nameBaseSize, nameMinSize, false);

  const nameGrad = ctx.createLinearGradient(cx - 240, nameCenterY - 24, cx + 240, nameCenterY + 24);
  nameGrad.addColorStop(0, p.nameStart);
  nameGrad.addColorStop(0.5, p.nameMid);
  nameGrad.addColorStop(1, p.nameEnd);

  ctx.save();
  ctx.font = nameLayout.font;
  ctx.fillStyle = nameGrad;
  if (style.tone === 'dark') {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 12;
  }
  const adjustedCenterY = hasSalutation ? nameCenterY : nameCenterY - 14;
  if (nameLayout.lines.length === 1) {
    ctx.fillText(nameLayout.lines[0], cx, adjustedCenterY);
  } else {
    const lineGap = nameLayout.size * 0.98;
    ctx.fillText(nameLayout.lines[0], cx, adjustedCenterY - lineGap * 0.48);
    ctx.fillText(nameLayout.lines[1], cx, adjustedCenterY + lineGap * 0.52);
  }
  ctx.restore();

  // Divider below recipient
  drawDivider(ctx, cx, dividerMidY, isLandscape ? 120 : 130, p.accent, 0.45);

  const trimmedSender = senderName.trim();

  // Heartfelt Wish Message (gracefully wrapped & vertically centered in lower band)
  const cleanMessage = message.trim();
  if (cleanMessage) {
    const msgFontSize = isLandscape ? 23 : isSquare ? 24 : 26;
    const msgLineHeight = msgFontSize * (isLandscape ? 1.48 : 1.54);
    const msgMaxWidth = isLandscape ? w * 0.66 : w * 0.72;
    ctx.font = `italic 500 ${msgFontSize}px ${SERIF_FONT}`;
    ctx.fillStyle = p.body;
    const maxLines = isLandscape ? 3 : isSquare ? 4 : 5;
    const lines = wrapTextLines(ctx, cleanMessage, msgMaxWidth, maxLines);
    const zoneTop = dividerMidY + (isLandscape ? 18 : 22);
    const zoneBottom = footerY - (trimmedSender ? (isLandscape ? 46 : 54) : 28);
    const totalHeight = (lines.length - 1) * msgLineHeight;
    const startY = Math.max(zoneTop + msgFontSize * 0.5, (zoneTop + zoneBottom - totalHeight) / 2);

    lines.forEach((line, idx) => {
      ctx.fillText(line, cx, startY + idx * msgLineHeight);
    });
  }

  // Optional sender signature line at bottom
  if (trimmedSender) {
    ctx.font = `500 ${isLandscape ? 14 : 15}px ${SANS_FONT}`;
    ctx.fillStyle = p.muted;
    drawSpacedText(ctx, 'WITH LOVE & BEST WISHES', cx, footerY - (isLandscape ? 22 : 28), 3.6);

    ctx.font = `400 ${isLandscape ? 34 : 40}px ${SCRIPT_FONT}`;
    ctx.fillStyle = p.accentBright;
    ctx.fillText(trimmedSender, cx, footerY + (isLandscape ? 10 : 12));
  } else {
    // Subtle minimalist year seal if no sender name is entered
    ctx.font = `600 ${isLandscape ? 13 : 14}px ${SANS_FONT}`;
    ctx.fillStyle = p.muted;
    drawSpacedText(ctx, `CHEERS TO ${year}`, cx, footerY + 4, 5.2);
  }
}

export async function waitForCardFonts() {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.allSettled([
      document.fonts.load(`400 72px ${SCRIPT_FONT}`),
      document.fonts.load(`600 60px ${SERIF_FONT}`),
      document.fonts.load(`italic 500 28px ${SERIF_FONT}`),
      document.fonts.load(`600 18px ${SANS_FONT}`),
    ]);
    await document.fonts.ready;
  } catch {
    // Fall back safely to system fonts if offline
  }
}
