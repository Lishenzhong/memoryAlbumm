// Lazy-loaded on demand inside exportFlipbookVideo to keep initial app bundle lean!
let mediabunnyPromise = null;
function loadMediabunny() {
  if (!mediabunnyPromise) mediabunnyPromise = import('mediabunny');
  return mediabunnyPromise;
}

function traceRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rad);
    return;
  }
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

/**
 * Offline 48kHz Stereo Cotton-Paper Sound Track Synthesizer
 * Schedules cover-open sound + silky stereo-panned page-turn whispers at exact animation timestamps!
 */
async function renderFlipbookAudioBuffer(totalDurationSec, coverOpenTime, flipTimestamps) {
  const OfflineAC = typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  if (!OfflineAC) return null;

  const sampleRate = 48000;
  const totalFrames = Math.max(sampleRate, Math.ceil((totalDurationSec + 0.1) * sampleRate));
  const ctx = new OfflineAC(2, totalFrames, sampleRate);

  // Reusable silky brown-pink cotton paper noise buffer
  const makePaperNoise = (dur) => {
    const len = Math.max(1, Math.floor(sampleRate * dur));
    const buf = ctx.createBuffer(1, len, sampleRate);
    const out = buf.getChannelData(0);
    let lastBrown = 0;
    let b0 = 0, b1 = 0, b2 = 0;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < len; i++) {
      const white = rand() * 2 - 1;
      lastBrown = (lastBrown + 0.032 * white) / 1.032;
      b0 = 0.996 * b0 + white * 0.06;
      b1 = 0.985 * b1 + white * 0.08;
      b2 = 0.94 * b2 + white * 0.1;
      out[i] = (lastBrown * 2.1 + (b0 + b1 + b2) * 0.35) * 0.45;
    }
    return buf;
  };

  // Schedule soft cover open sound
  if (coverOpenTime >= 0 && coverOpenTime < totalDurationSec) {
    const dur = 0.34;
    const src = ctx.createBufferSource();
    src.buffer = makePaperNoise(dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(380, coverOpenTime);
    lp.frequency.exponentialRampToValueAtTime(840, coverOpenTime + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, coverOpenTime);
    gain.gain.exponentialRampToValueAtTime(0.24, coverOpenTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, coverOpenTime + dur);
    src.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    src.start(coverOpenTime);
    src.stop(coverOpenTime + dur);
  }

  // Schedule each page turn sound
  for (const t of flipTimestamps) {
    if (t < 0 || t >= totalDurationSec - 0.05) continue;
    const totalDur = 0.46;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.7, t);

    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.setValueAtTime(0.32, t);
      pan.pan.linearRampToValueAtTime(-0.32, t + totalDur);
      masterGain.connect(pan);
      pan.connect(ctx.destination);
    } else {
      masterGain.connect(ctx.destination);
    }

    // Air glide
    const glideDur = 0.36;
    const glideSrc = ctx.createBufferSource();
    glideSrc.buffer = makePaperNoise(glideDur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, t + 0.04);
    bp.frequency.exponentialRampToValueAtTime(1180, t + 0.2);
    bp.frequency.exponentialRampToValueAtTime(380, t + 0.04 + glideDur);
    bp.Q.value = 0.85;
    const ceil = ctx.createBiquadFilter();
    ceil.type = 'lowpass';
    ceil.frequency.setValueAtTime(2300, t + 0.04);
    const gGain = ctx.createGain();
    gGain.gain.setValueAtTime(0.0001, t + 0.04);
    gGain.gain.exponentialRampToValueAtTime(0.32, t + 0.16);
    gGain.gain.exponentialRampToValueAtTime(0.14, t + 0.3);
    gGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04 + glideDur);
    glideSrc.connect(bp);
    bp.connect(ceil);
    ceil.connect(gGain);
    gGain.connect(masterGain);
    glideSrc.start(t + 0.04);
    glideSrc.stop(t + 0.04 + glideDur);

    // Gentle page settle tap
    const settleStart = t + 0.34;
    const settleDur = 0.11;
    const settleSrc = ctx.createBufferSource();
    settleSrc.buffer = makePaperNoise(settleDur);
    const settleLP = ctx.createBiquadFilter();
    settleLP.type = 'lowpass';
    settleLP.frequency.setValueAtTime(280, settleStart);
    settleLP.frequency.exponentialRampToValueAtTime(110, settleStart + settleDur);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.0001, settleStart);
    sGain.gain.exponentialRampToValueAtTime(0.22, settleStart + 0.025);
    sGain.gain.exponentialRampToValueAtTime(0.0001, settleStart + settleDur);
    settleSrc.connect(settleLP);
    settleLP.connect(sGain);
    sGain.connect(masterGain);
    settleSrc.start(settleStart);
    settleSrc.stop(settleStart + settleDur);
  }

  return ctx.startRendering();
}

/**
 * Draws the warm editorial gallery backdrop & subtle book title header (for 9:16 portrait).
 */
function drawBackdrop(ctx, w, h, bookTitle, isPortrait) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#f0ede7');
  grad.addColorStop(0.55, '#e7e3da');
  grad.addColorStop(1, '#ded9ce');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft overhead gallery spotlight
  const spot = ctx.createRadialGradient(w * 0.5, h * 0.38, 20, w * 0.5, h * 0.45, Math.max(w, h) * 0.62);
  spot.addColorStop(0, 'rgba(255, 253, 248, 0.58)');
  spot.addColorStop(1, 'rgba(255, 253, 248, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);

  // Clean architectural wordmark footer
  ctx.save();
  ctx.fillStyle = 'rgba(47, 41, 35, 0.36)';
  ctx.font = `${isPortrait ? 13 : 12}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('memoryAlbumm', w / 2, h - (isPortrait ? 52 : 24));

  if (isPortrait && bookTitle) {
    ctx.fillStyle = 'rgba(47, 41, 35, 0.72)';
    ctx.font = '600 22px "STZhongsong", "Songti SC", Georgia, serif';
    ctx.fillText(bookTitle.slice(0, 28), w / 2, 138);
    ctx.fillStyle = 'rgba(47, 41, 35, 0.22)';
    ctx.fillRect(w / 2 - 24, 156, 48, 1.5);
  }
  ctx.restore();
}

/**
 * Draws the physical hardcover cloth board + stepped paper stack edges beneath an open spread.
 */
function drawHardcoverShell(ctx, x, y, spreadW, spreadH) {
  const padX = Math.round(spreadW * 0.018);
  const padY = Math.round(spreadH * 0.022);
  const bx = x - padX;
  const by = y - padY;
  const bw = spreadW + padX * 2;
  const bh = spreadH + padY * 2 + 3;

  // Ambient drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(20, 17, 13, 0.30)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = '#d6d1c6';
  traceRoundRect(ctx, bx, by, bw, bh, 6);
  ctx.fill();
  ctx.restore();

  // Board subtle sheen & center hinge depression
  const boardGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  boardGrad.addColorStop(0, '#cfc9bc');
  boardGrad.addColorStop(0.47, '#dad5ca');
  boardGrad.addColorStop(0.5, '#b8b1a4');
  boardGrad.addColorStop(0.53, '#dad5ca');
  boardGrad.addColorStop(1, '#cfc9bc');
  ctx.fillStyle = boardGrad;
  traceRoundRect(ctx, bx, by, bw, bh, 6);
  ctx.fill();

  // Left & Right stepped paper stack thickness
  const stackW = Math.max(4, Math.round(padX * 0.45));
  ctx.fillStyle = '#edeae1';
  ctx.fillRect(x - stackW, y + 1, stackW, spreadH - 2);
  ctx.fillRect(x + spreadW, y + 1, stackW, spreadH - 2);
  ctx.fillStyle = '#d9d4c8';
  ctx.fillRect(x - stackW, y + 1, 1.5, spreadH - 2);
  ctx.fillRect(x + spreadW + stackW - 1.5, y + 1, 1.5, spreadH - 2);
}

/**
 * Draws natural optical center spine shadow (never obscures photos).
 */
function drawOpticalSpineGutter(ctx, spineX, y, spreadW, spreadH) {
  const gutterW = spreadW * 0.14;
  const gx = spineX - gutterW / 2;
  const grad = ctx.createLinearGradient(gx, 0, gx + gutterW, 0);
  grad.addColorStop(0, 'rgba(20, 18, 14, 0)');
  grad.addColorStop(0.32, 'rgba(20, 18, 14, 0.05)');
  grad.addColorStop(0.46, 'rgba(18, 16, 12, 0.18)');
  grad.addColorStop(0.5, 'rgba(14, 12, 10, 0.30)');
  grad.addColorStop(0.54, 'rgba(18, 16, 12, 0.17)');
  grad.addColorStop(0.68, 'rgba(20, 18, 14, 0.045)');
  grad.addColorStop(1, 'rgba(20, 18, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(gx, y, gutterW, spreadH);
}

/**
 * Draws a closed standalone physical cover centered at (cx, cy).
 */
function drawClosedCover(ctx, coverCanvas, cx, cy, pageW, pageH, scale = 1) {
  const w = pageW * scale;
  const h = pageH * scale;
  const x = cx - w / 2;
  const y = cy - h / 2;

  // Page thickness strip on right
  ctx.save();
  ctx.shadowColor = 'rgba(18, 15, 11, 0.32)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetX = 6;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = '#ece9e0';
  traceRoundRect(ctx, x + 4, y + 4, w + 7, h - 8, 3);
  ctx.fill();
  ctx.restore();

  // Cover face
  ctx.save();
  traceRoundRect(ctx, x, y, w, h, 4);
  ctx.clip();
  ctx.drawImage(coverCanvas, x, y, w, h);

  // Subtle physical spine crease along left edge
  const crease = ctx.createLinearGradient(x, 0, x + 22 * scale, 0);
  crease.addColorStop(0, 'rgba(0,0,0,0.22)');
  crease.addColorStop(0.24, 'rgba(255,255,255,0.24)');
  crease.addColorStop(0.55, 'rgba(0,0,0,0.08)');
  crease.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = crease;
  ctx.fillRect(x, y, 22 * scale, h);
  ctx.restore();
}

/**
 * Renders a single frame of a turning right-to-left page leaf with realistic optical shading!
 */
function drawFlippingSpread(ctx, x, y, pageW, pageH, fromLeft, fromRight, toLeft, toRight, rawProgress) {
  const spreadW = pageW * 2;
  const spineX = x + pageW;
  const p = easeInOutCubic(Math.max(0, Math.min(1, rawProgress)));
  const angle = p * Math.PI; // 0 -> PI

  drawHardcoverShell(ctx, x, y, spreadW, pageH);

  // Base static pages underneath:
  // Left base = fromLeft, Right base = toRight
  ctx.drawImage(fromLeft, x, y, pageW, pageH);
  ctx.drawImage(toRight, spineX, y, pageW, pageH);

  // Cast shadow onto underlying exposed page proportional to leaf elevation
  const elevation = Math.sin(angle);
  if (p < 0.5) {
    // Leaf is on the right side lifting up -> casts soft shadow onto toRight
    const castW = pageW * Math.max(0.08, Math.cos(angle) * 0.55 + 0.25);
    const castGrad = ctx.createLinearGradient(spineX, 0, spineX + castW, 0);
    castGrad.addColorStop(0, `rgba(15, 13, 10, ${(0.28 * elevation).toFixed(3)})`);
    castGrad.addColorStop(1, 'rgba(15, 13, 10, 0)');
    ctx.fillStyle = castGrad;
    ctx.fillRect(spineX, y, castW, pageH);

    // Turning front leaf (fromRight) narrowing toward spine
    const leafW = Math.max(1, pageW * Math.cos(angle));
    const liftY = elevation * pageH * 0.012;
    ctx.save();
    ctx.beginPath();
    ctx.rect(spineX, y - liftY, leafW, pageH + liftY * 2);
    ctx.clip();
    ctx.drawImage(fromRight, spineX, y - liftY * 0.4, leafW, pageH + liftY * 0.8);

    // Moving illumination gradient on front leaf
    const shadeGrad = ctx.createLinearGradient(spineX, 0, spineX + leafW, 0);
    shadeGrad.addColorStop(0, `rgba(15, 13, 10, ${(0.18 * p * 2).toFixed(3)})`);
    shadeGrad.addColorStop(0.55, `rgba(255, 255, 255, ${(0.12 * elevation).toFixed(3)})`);
    shadeGrad.addColorStop(1, `rgba(15, 13, 10, ${(0.22 * elevation).toFixed(3)})`);
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(spineX, y - liftY, leafW, pageH + liftY * 2);
    ctx.restore();
  } else {
    // Leaf has passed 90deg -> now settling onto left side (showing toLeft!)
    const cosAbs = Math.abs(Math.cos(angle));
    const castW = pageW * Math.max(0.08, cosAbs * 0.55 + 0.25);
    const castGrad = ctx.createLinearGradient(spineX, 0, spineX - castW, 0);
    castGrad.addColorStop(0, `rgba(15, 13, 10, ${(0.26 * elevation).toFixed(3)})`);
    castGrad.addColorStop(1, 'rgba(15, 13, 10, 0)');
    ctx.fillStyle = castGrad;
    ctx.fillRect(spineX - castW, y, castW, pageH);

    const leafW = Math.max(1, pageW * cosAbs);
    const lx = spineX - leafW;
    const liftY = elevation * pageH * 0.012;
    ctx.save();
    ctx.beginPath();
    ctx.rect(lx, y - liftY, leafW, pageH + liftY * 2);
    ctx.clip();
    ctx.drawImage(toLeft, lx, y - liftY * 0.4, leafW, pageH + liftY * 0.8);

    // Specular lighting fade as page lands smoothly flat
    const shadeGrad = ctx.createLinearGradient(lx, 0, spineX, 0);
    shadeGrad.addColorStop(0, `rgba(15, 13, 10, ${(0.18 * elevation).toFixed(3)})`);
    shadeGrad.addColorStop(0.45, `rgba(255, 255, 255, ${(0.1 * elevation).toFixed(3)})`);
    shadeGrad.addColorStop(1, `rgba(15, 13, 10, ${(0.16 * elevation).toFixed(3)})`);
    ctx.fillStyle = shadeGrad;
    ctx.fillRect(lx, y - liftY, leafW, pageH + liftY * 2);
    ctx.restore();
  }

  drawOpticalSpineGutter(ctx, spineX, y, spreadW, pageH);
}

/**
 * Generates a whole-book MP4 flipbook video from pre-captured cover & spread page canvases.
 * Returns { blob, mimeType, ext, durationSec, hasAudio, encoder }.
 */
export async function exportFlipbookVideo({
  bookTitle = 'memoryAlbumm',
  coverCanvas,
  spreadCanvases, // Array of { left: HTMLCanvasElement, right: HTMLCanvasElement }
  aspect = '16:9', // '16:9' | '9:16'
  includeSound = true,
  onProgress,
  signal
}) {
  if (!coverCanvas || !spreadCanvases?.length) {
    throw new Error('缺少可合成的封面或内页画面');
  }

  const isPortrait = aspect === '9:16';
  const width = isPortrait ? 720 : 1280;
  const height = isPortrait ? 1280 : 720;
  const fps = 30;
  const frameDur = 1 / fps;

  // Compute crisp, balanced book dimensions (aspect ratio per page = 3 / 4.1)
  const pageAspect = 3 / 4.1;
  let spreadW, spreadH, pageW, pageH, spreadX, spreadY;
  if (isPortrait) {
    spreadW = Math.round(width * 0.90);
    pageW = Math.round(spreadW / 2);
    pageH = Math.round(pageW / pageAspect);
    spreadH = pageH;
    spreadX = Math.round((width - spreadW) / 2);
    spreadY = Math.round((height - spreadH) / 2 + 12);
  } else {
    spreadH = Math.round(height * 0.78);
    pageH = spreadH;
    pageW = Math.round(pageH * pageAspect);
    spreadW = pageW * 2;
    spreadX = Math.round((width - spreadW) / 2);
    spreadY = Math.round((height - spreadH) / 2 - 4);
  }

  // Timeline segments (in seconds)
  const coverHoldSec = 1.2;
  const coverOpenSec = 0.75;
  const spreadHoldSec = 1.5;
  const flipSec = 0.72;
  const endHoldSec = 1.1;

  const segments = [];
  let cursor = 0;

  segments.push({ type: 'cover-hold', start: cursor, dur: coverHoldSec });
  cursor += coverHoldSec;

  const coverOpenTime = cursor;
  segments.push({ type: 'cover-open', start: cursor, dur: coverOpenSec });
  cursor += coverOpenSec;

  const flipTimestamps = [];
  for (let i = 0; i < spreadCanvases.length; i++) {
    const hold = i === spreadCanvases.length - 1 ? spreadHoldSec + endHoldSec : spreadHoldSec;
    segments.push({ type: 'spread-hold', idx: i, start: cursor, dur: hold });
    cursor += hold;
    if (i < spreadCanvases.length - 1) {
      flipTimestamps.push(cursor);
      segments.push({ type: 'spread-flip', from: i, to: i + 1, start: cursor, dur: flipSec });
      cursor += flipSec;
    }
  }

  const totalDurationSec = cursor;
  const totalFrames = Math.max(1, Math.ceil(totalDurationSec * fps));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });

  // Draw any timestamp `t` onto the canvas
  const drawFrameAt = (t) => {
    drawBackdrop(ctx, width, height, bookTitle, isPortrait);
    const seg = segments.find((s) => t >= s.start && t < s.start + s.dur) || segments[segments.length - 1];
    const localP = Math.max(0, Math.min(1, (t - seg.start) / Math.max(0.001, seg.dur)));

    if (seg.type === 'cover-hold') {
      const coverScale = isPortrait ? 1.48 : 1.04;
      const breathe = 1 + Math.sin(localP * Math.PI) * 0.012;
      drawClosedCover(ctx, coverCanvas, width / 2, height / 2 + (isPortrait ? 14 : -4), pageW, pageH, coverScale * breathe);
      return;
    }

    if (seg.type === 'cover-open') {
      const p = easeOutQuart(localP);
      const first = spreadCanvases[0];
      const coverScale = isPortrait ? 1.48 : 1.04;
      const curScale = coverScale + (1 - coverScale) * p;
      const pw = pageW * curScale;
      const ph = pageH * curScale;
      const cy = height / 2 + (isPortrait ? 14 : -4) * (1 - p) + (spreadY + spreadH / 2 - height / 2) * p;
      const topY = cy - ph / 2;

      // Spine starts at the left edge of the centered closed cover, then glides smoothly to center (width/2)
      const closedSpineX = width / 2 - pw / 2;
      const openSpineX = spreadX + pageW;
      const spineX = closedSpineX + (openSpineX - closedSpineX) * p;

      const angle = p * Math.PI;
      const padX = Math.round(pw * 2 * 0.018);
      const padY = Math.round(ph * 0.022);
      const stackW = Math.max(4, Math.round(padX * 0.45));

      if (p < 0.5) {
        // Closed-to-90deg: only the right book block exists (NO phantom left page sticking out!)
        ctx.save();
        ctx.shadowColor = 'rgba(20, 17, 13, 0.30)';
        ctx.shadowBlur = 42;
        ctx.shadowOffsetY = 20;
        ctx.fillStyle = '#d6d1c6';
        traceRoundRect(ctx, spineX - 3, topY - padY, pw + padX + 3, ph + padY * 2 + 3, 5);
        ctx.fill();
        ctx.restore();

        // Right paper stack edge
        ctx.fillStyle = '#edeae1';
        ctx.fillRect(spineX + pw, topY + 1, stackW, ph - 2);

        // First right page revealed beneath lifting cover
        ctx.drawImage(first.right, spineX, topY, pw, ph);

        // Lifting cover cast shadow onto right page
        const elev = Math.sin(angle);
        const castW = pw * Math.max(0.1, Math.cos(angle) * 0.65 + 0.2);
        const castGrad = ctx.createLinearGradient(spineX, 0, spineX + castW, 0);
        castGrad.addColorStop(0, `rgba(15, 13, 10, ${(0.3 * elev).toFixed(3)})`);
        castGrad.addColorStop(1, 'rgba(15, 13, 10, 0)');
        ctx.fillStyle = castGrad;
        ctx.fillRect(spineX, topY, castW, ph);

        // Swinging front cover narrowing from pw -> 0
        const wLeaf = Math.max(1, pw * Math.cos(angle));
        ctx.drawImage(coverCanvas, spineX, topY, wLeaf, ph);
        ctx.fillStyle = `rgba(18, 15, 11, ${(0.22 * p * 2).toFixed(3)})`;
        ctx.fillRect(spineX, topY, wLeaf, ph);
      } else {
        // Past 90deg -> cover settles onto left side, revealing Spread 1 Left + Right cleanly!
        const leftOpenW = Math.max(1, pw * Math.abs(Math.cos(angle)));
        const boardLeftX = spineX - leftOpenW - padX;
        const boardW = leftOpenW + pw + padX * 2;

        ctx.save();
        ctx.shadowColor = 'rgba(20, 17, 13, 0.30)';
        ctx.shadowBlur = 46;
        ctx.shadowOffsetY = 22;
        ctx.fillStyle = '#d6d1c6';
        traceRoundRect(ctx, boardLeftX, topY - padY, boardW, ph + padY * 2 + 3, 6);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#edeae1';
        ctx.fillRect(spineX - leftOpenW - stackW, topY + 1, stackW, ph - 2);
        ctx.fillRect(spineX + pw, topY + 1, stackW, ph - 2);

        ctx.drawImage(first.right, spineX, topY, pw, ph);
        ctx.drawImage(first.left, spineX - leftOpenW, topY, leftOpenW, ph);

        const shade = (1 - p) * 0.28;
        ctx.fillStyle = `rgba(18, 15, 11, ${shade.toFixed(3)})`;
        ctx.fillRect(spineX - leftOpenW, topY, leftOpenW, ph);
        drawOpticalSpineGutter(ctx, spineX, topY, pw * 2, ph);
      }
      return;
    }

    if (seg.type === 'spread-hold') {
      const sp = spreadCanvases[seg.idx];
      drawHardcoverShell(ctx, spreadX, spreadY, spreadW, spreadH);
      // 100% flat, crisp, undistorted photos on rest!
      ctx.drawImage(sp.left, spreadX, spreadY, pageW, pageH);
      ctx.drawImage(sp.right, spreadX + pageW, spreadY, pageW, pageH);
      drawOpticalSpineGutter(ctx, spreadX + pageW, spreadY, spreadW, spreadH);
      return;
    }

    if (seg.type === 'spread-flip') {
      const fromSp = spreadCanvases[seg.from];
      const toSp = spreadCanvases[seg.to];
      drawFlippingSpread(
        ctx,
        spreadX,
        spreadY,
        pageW,
        pageH,
        fromSp.left,
        fromSp.right,
        toSp.left,
        toSp.right,
        localP
      );
    }
  };

  // Check WebCodecs H.264 support via dynamically loaded mediabunny
  let mb = null;
  let webCodecsSupported = false;
  try {
    if (typeof VideoEncoder !== 'undefined') {
      mb = await loadMediabunny();
      webCodecsSupported = await mb.canEncodeVideo('avc', { width, height });
    }
  } catch {
    webCodecsSupported = false;
  }

  // ---- PATH A: Primary Mediabunny MP4 (H.264 + optional AAC) ----
  if (webCodecsSupported && mb) {
    try {
      let audioBuffer = null;
      let canUseAac = false;
      if (includeSound) {
        try {
          canUseAac = await mb.canEncodeAudio('aac', {
            sampleRate: 48000,
            numberOfChannels: 2,
            bitrate: 128000
          });
          if (canUseAac) {
            onProgress?.({ stage: 'audio', pct: 35, label: '正在合成柔和翻书音效...' });
            audioBuffer = await renderFlipbookAudioBuffer(totalDurationSec, coverOpenTime, flipTimestamps);
          }
        } catch {
          canUseAac = false;
          audioBuffer = null;
        }
      }

      const target = new mb.BufferTarget();
      const output = new mb.Output({
        format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }),
        target
      });

      const videoSource = new mb.CanvasSource(canvas, {
        codec: 'avc',
        quality: mb.QUALITY_HIGH,
        keyFrameInterval: 2
      });
      output.addVideoTrack(videoSource, { frameRate: fps });

      let audioSource = null;
      if (audioBuffer && canUseAac) {
        audioSource = new mb.AudioBufferSource({
          codec: 'aac',
          bitrate: 128000
        });
        output.addAudioTrack(audioSource);
      }

      await output.start();

      for (let f = 0; f < totalFrames; f++) {
        if (signal?.aborted) {
          try {
            await output.cancel();
          } catch {
            // ignore
          }
          throw new DOMException('已取消导出', 'AbortError');
        }
        const ts = f * frameDur;
        drawFrameAt(ts);
        await videoSource.add(ts, frameDur);

        if (f % 6 === 0 || f === totalFrames - 1) {
          const pct = 40 + Math.round((f / totalFrames) * 52);
          onProgress?.({ stage: 'encode', pct, label: `正在渲染翻书视频帧 (${f + 1}/${totalFrames})...` });
          // Yield briefly to keep UI responsive
          await new Promise((r) => setTimeout(r, 0));
        }
      }
      videoSource.close();

      if (audioSource && audioBuffer) {
        onProgress?.({ stage: 'mux', pct: 94, label: '正在封装音视频 MP4...' });
        await audioSource.add(audioBuffer);
        audioSource.close();
      }

      onProgress?.({ stage: 'finalize', pct: 97, label: '正在完成 MP4 封装...' });
      await output.finalize();

      const mp4Blob = new Blob([target.buffer], { type: 'video/mp4' });
      return {
        blob: mp4Blob,
        mimeType: 'video/mp4',
        ext: 'mp4',
        durationSec: totalDurationSec,
        hasAudio: Boolean(audioSource),
        encoder: 'webcodecs-mp4'
      };
    } catch (err) {
      if (err?.name === 'AbortError') throw err;
      // Gracefully degrade to MediaRecorder fallback on runtime WebCodecs encoder issues
      console.warn('[FlipbookVideo] WebCodecs MP4 failed, falling back to MediaRecorder:', err);
    }
  }

  // ---- PATH B: Graceful MediaRecorder Fallback (if WebCodecs unavailable) ----
  if (typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
    throw new Error('当前浏览器不支持视频导出，建议使用 Chrome / Safari / Edge 最新版本');
  }

  const candidates = [
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm'
  ];
  const chosenMime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const ext = chosenMime.includes('mp4') ? 'mp4' : 'webm';

  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType: chosenMime,
    videoBitsPerSecond: 6_000_000
  });
  const chunks = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const donePromise = new Promise((resolve, reject) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: chosenMime.split(';')[0] }));
    recorder.onerror = (ev) => reject(ev.error || new Error('视频录制失败'));
  });

  recorder.start(250);
  const startWall = performance.now();

  await new Promise((resolve, reject) => {
    const step = () => {
      if (signal?.aborted) {
        try {
          recorder.stop();
        } catch {
          // ignore
        }
        return reject(new DOMException('已取消导出', 'AbortError'));
      }
      const elapsed = (performance.now() - startWall) / 1000;
      const t = Math.min(totalDurationSec, elapsed);
      drawFrameAt(t);
      const pct = 40 + Math.round((t / totalDurationSec) * 56);
      onProgress?.({ stage: 'encode', pct, label: `正在实时录制翻书视频 (${Math.round((t / totalDurationSec) * 100)}%)...` });
      if (elapsed >= totalDurationSec) {
        resolve();
      } else {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  const recordedBlob = await donePromise;
  return {
    blob: recordedBlob,
    mimeType: chosenMime.split(';')[0],
    ext,
    durationSec: totalDurationSec,
    hasAudio: false,
    encoder: 'mediarecorder'
  };
}
