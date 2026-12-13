/**
 * মহান বিজয় দিবস — VICTORY (1952 • 1971 • 2024)
 * 100% Pure Procedural HTML5 Canvas 2D Poster Generator
 * Canvas Resolution: 2400 x 3200 px (3:4 Print-Ready Editorial Ratio)
 * Zero external images, zero CDN fonts, zero third-party libraries.
 */

const WIDTH = 2400;
const HEIGHT = 3200;
const CX = WIDTH / 2; // 1200

const SUN_CX = 1220;
const SUN_CY = 1380;
const SUN_R = 465;
const PLAZA_BASE_Y = 2120;
const POOL_TOP_Y = 2238;
const POOL_HEIGHT = 547; // 2238..2785

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG & 2D Value Noise
// ---------------------------------------------------------------------------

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

function hash2D(ix, iy, seed = 1971) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x, y, seed = 1971) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);

  const v00 = hash2D(ix, iy, seed);
  const v10 = hash2D(ix + 1, iy, seed);
  const v01 = hash2D(ix, iy + 1, seed);
  const v11 = hash2D(ix + 1, iy + 1, seed);

  const vx0 = v00 + (v10 - v00) * fx;
  const vx1 = v01 + (v11 - v01) * fx;
  return vx0 + (vx1 - vx0) * fy;
}

function fbm2D(x, y, octaves = 4, seed = 1971) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, y * freq, seed + i * 97);
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

// ---------------------------------------------------------------------------
// Geographic Data: Normalized Bangladesh Polygon (~68 vertices, [0..1] box)
// ---------------------------------------------------------------------------

const BANGLADESH_VERTICES = [
  [0.18, 0.03], [0.22, 0.02], [0.26, 0.05], [0.31, 0.06], [0.36, 0.09],
  [0.41, 0.11], [0.43, 0.16], [0.45, 0.21], [0.49, 0.23], [0.55, 0.24],
  [0.62, 0.24], [0.69, 0.24], [0.76, 0.23], [0.84, 0.24], [0.90, 0.26],
  [0.93, 0.30], [0.91, 0.34], [0.85, 0.37], [0.81, 0.40],
  [0.77, 0.39], [0.74, 0.44], [0.71, 0.46], [0.70, 0.51], [0.73, 0.54],
  [0.74, 0.59], [0.73, 0.64], [0.75, 0.68],
  [0.81, 0.65], [0.86, 0.63], [0.91, 0.65], [0.94, 0.71], [0.95, 0.78],
  [0.93, 0.84], [0.89, 0.88], [0.88, 0.94], [0.90, 0.98], [0.87, 0.99],
  [0.84, 0.93], [0.82, 0.87], [0.79, 0.82], [0.77, 0.77],
  [0.73, 0.73], [0.68, 0.71], [0.64, 0.74], [0.60, 0.79], [0.56, 0.82],
  [0.52, 0.84], [0.48, 0.83], [0.44, 0.85],
  [0.39, 0.84], [0.34, 0.85], [0.30, 0.83], [0.27, 0.81], [0.25, 0.77],
  [0.24, 0.70], [0.23, 0.63], [0.20, 0.57], [0.16, 0.52], [0.13, 0.47],
  [0.09, 0.42], [0.08, 0.38], [0.13, 0.36], [0.17, 0.33],
  [0.18, 0.27], [0.15, 0.22], [0.13, 0.16], [0.14, 0.10], [0.16, 0.05]
];

const BD_HUBS = [
  { x: 0.49, y: 0.49, radius: 6.5, highlight: true },
  { x: 0.86, y: 0.72, radius: 6.5, highlight: true },
  { x: 0.84, y: 0.30, radius: 4.0, highlight: false },
  { x: 0.16, y: 0.39, radius: 4.0, highlight: false },
  { x: 0.32, y: 0.72, radius: 4.0, highlight: false },
  { x: 0.29, y: 0.16, radius: 4.0, highlight: false },
  { x: 0.79, y: 0.76, radius: 4.5, highlight: false },
  { x: 0.51, y: 0.72, radius: 4.0, highlight: false }
];

// ---------------------------------------------------------------------------
// Layer 1: Atmospheric Emerald-to-Crimson Twilight Sky & Procedural FBM Grain
// ---------------------------------------------------------------------------

function drawSkyAndTexture(ctx) {
  const bgGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  bgGrad.addColorStop(0.0, "#020E08");
  bgGrad.addColorStop(0.28, "#052617");
  bgGrad.addColorStop(0.56, "#0A3D25");
  bgGrad.addColorStop(0.74, "#041C11");
  bgGrad.addColorStop(1.0, "#010A06");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle upper emerald radial aurora
  const aurora = ctx.createRadialGradient(CX, 680, 70, CX, 900, 1280);
  aurora.addColorStop(0, "rgba(28, 138, 86, 0.22)");
  aurora.addColorStop(0.55, "rgba(10, 76, 46, 0.12)");
  aurora.addColorStop(1, "rgba(2, 14, 8, 0)");
  ctx.fillStyle = aurora;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Rich crimson-amber dawn glow behind rising sun
  const sunAura = ctx.createRadialGradient(SUN_CX, SUN_CY, 120, SUN_CX, SUN_CY, 1200);
  sunAura.addColorStop(0, "rgba(244, 42, 65, 0.40)");
  sunAura.addColorStop(0.36, "rgba(202, 42, 56, 0.20)");
  sunAura.addColorStop(0.70, "rgba(130, 26, 38, 0.07)");
  sunAura.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = sunAura;
  ctx.fillRect(0, 340, WIDTH, 2100);

  // Offscreen FBM value-noise texture & film grain
  const nW = 300;
  const nH = 400;
  const nCanvas = document.createElement("canvas");
  nCanvas.width = nW;
  nCanvas.height = nH;
  const nCtx = nCanvas.getContext("2d");
  const imgData = nCtx.createImageData(nW, nH);
  const data = imgData.data;

  for (let y = 0; y < nH; y++) {
    for (let x = 0; x < nW; x++) {
      const f = fbm2D(x * 0.022, y * 0.022, 4, 1971);
      const grain = hash2D(x, y, 2026);
      const idx = (y * nW + x) * 4;
      const lum = Math.max(0, Math.min(255, Math.floor((f * 0.72 + grain * 0.28) * 255)));
      data[idx] = Math.floor(lum * 0.35);
      data[idx + 1] = lum;
      data[idx + 2] = Math.floor(lum * 0.65);
      data[idx + 3] = Math.floor(f * 23);
    }
  }
  nCtx.putImageData(imgData, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(nCanvas, 0, 0, WIDTH, HEIGHT);
  ctx.restore();

  // Subtle starfield in upper sky
  const rand = mulberry32(16122024);
  ctx.save();
  for (let i = 0; i < 165; i++) {
    const sx = 100 + rand() * (WIDTH - 200);
    const sy = 95 + rand() * 1120;
    const distTitle = Math.hypot(sx - CX, sy - 340);
    if (distTitle < 360 && sy < 580) continue;
    const r = 0.7 + rand() * 1.9;
    const alpha = 0.14 + rand() * 0.42;
    ctx.fillStyle = rand() > 0.25 ? `rgba(218, 244, 228, ${alpha})` : `rgba(247, 212, 134, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 2: Algorithmic Bangladesh Map Constellation (Upper Sky, Clean)
// ---------------------------------------------------------------------------

function projectBangladeshPoint([nx, ny]) {
  const mapW = 1080;
  const mapH = 1020;
  const originX = SUN_CX - mapW / 2 - 15;
  const originY = 590;
  return [originX + nx * mapW, originY + ny * mapH];
}

function drawBangladeshConstellation(ctx, showBlueprint = false) {
  const pts = BANGLADESH_VERTICES.map(projectBangladeshPoint);

  ctx.save();

  // Gentle translucent interior wash
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  const fillGrad = ctx.createRadialGradient(SUN_CX, 1100, 40, SUN_CX, 1100, 540);
  fillGrad.addColorStop(0, "rgba(244, 42, 65, 0.06)");
  fillGrad.addColorStop(0.55, "rgba(38, 175, 110, 0.08)");
  fillGrad.addColorStop(1, "rgba(16, 102, 62, 0.02)");
  ctx.fillStyle = fillGrad;
  ctx.fill();

  // Constellation chords between major regions
  const hubPts = BD_HUBS.map((h) => ({ ...h, px: projectBangladeshPoint([h.x, h.y]) }));
  ctx.lineWidth = 1.0;
  ctx.strokeStyle = "rgba(130, 224, 175, 0.13)";
  for (let i = 0; i < hubPts.length; i++) {
    for (let j = i + 1; j < hubPts.length; j++) {
      const d = Math.hypot(hubPts[i].px[0] - hubPts[j].px[0], hubPts[i].px[1] - hubPts[j].px[1]);
      if (d < 460) {
        ctx.beginPath();
        ctx.moveTo(hubPts[i].px[0], hubPts[i].px[1]);
        ctx.lineTo(hubPts[j].px[0], hubPts[j].px[1]);
        ctx.stroke();
      }
    }
  }

  // Subtle boundary-to-hub triangulation lines
  ctx.strokeStyle = "rgba(232, 195, 112, 0.08)";
  ctx.lineWidth = 0.85;
  for (let i = 0; i < pts.length; i += 3) {
    let bestHub = hubPts[0];
    let bestD = Infinity;
    for (const h of hubPts) {
      const d = Math.hypot(pts[i][0] - h.px[0], pts[i][1] - h.px[1]);
      if (d < bestD) {
        bestD = d;
        bestHub = h;
      }
    }
    if (bestD < 290) {
      ctx.beginPath();
      ctx.moveTo(pts[i][0], pts[i][1]);
      ctx.lineTo(bestHub.px[0], bestHub.px[1]);
      ctx.stroke();
    }
  }

  // Glowing outer boundary
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.shadowColor = "rgba(88, 232, 162, 0.42)";
  ctx.shadowBlur = 14;
  ctx.strokeStyle = "rgba(154, 236, 190, 0.42)";
  ctx.lineWidth = 1.9;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.setLineDash([6, 10]);
  ctx.strokeStyle = "rgba(240, 200, 110, 0.25)";
  ctx.lineWidth = 1.0;
  ctx.stroke();
  ctx.setLineDash([]);

  // Boundary nodes
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i];
    ctx.fillStyle = i % 2 === 0 ? "rgba(176, 248, 208, 0.52)" : "rgba(245, 208, 122, 0.52)";
    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 3.0 : 1.7, 0, Math.PI * 2);
    ctx.fill();

    if (showBlueprint && i % 5 === 0) {
      ctx.font = '14px "Menlo", monospace';
      ctx.fillStyle = "rgba(140, 240, 190, 0.7)";
      ctx.fillText(`v${i}`, x + 6, y - 4);
    }
  }

  // Hub glow nodes (no floating text callouts)
  for (const hub of hubPts) {
    const [hx, hy] = hub.px;
    if (hub.highlight) {
      const pulse = ctx.createRadialGradient(hx, hy, 2, hx, hy, 24);
      pulse.addColorStop(0, "rgba(255, 224, 130, 0.92)");
      pulse.addColorStop(0.45, "rgba(244, 42, 65, 0.40)");
      pulse.addColorStop(1, "rgba(244, 42, 65, 0)");
      ctx.fillStyle = pulse;
      ctx.beginPath();
      ctx.arc(hx, hy, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = hub.highlight ? "#FFE28A" : "rgba(182, 246, 210, 0.75)";
    ctx.beginPath();
    ctx.arc(hx, hy, hub.radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 3: Rising Crimson Sun & Symmetrical Code-Art Orbital Ring
// ---------------------------------------------------------------------------

function drawCurvedRingText(ctx, text, cx, cy, radius, startAngle, font, fillStyle, charSpacing) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = fillStyle;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < text.length; i++) {
    const angle = startAngle + i * charSpacing;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
}

function drawCrimsonSunAndOrbits(ctx) {
  ctx.save();

  // 48 Volumetric alternating god-rays
  const rayCount = 48;
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2;
    const halfSpread = i % 2 === 0 ? 0.022 : 0.011;
    const outerR = i % 2 === 0 ? 1140 : 890;
    const rayGrad = ctx.createRadialGradient(SUN_CX, SUN_CY, SUN_R * 0.75, SUN_CX, SUN_CY, outerR);
    rayGrad.addColorStop(0, i % 3 === 0 ? "rgba(255, 198, 110, 0.16)" : "rgba(244, 42, 65, 0.16)");
    rayGrad.addColorStop(0.55, "rgba(244, 42, 65, 0.05)");
    rayGrad.addColorStop(1, "rgba(244, 42, 65, 0)");

    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(SUN_CX, SUN_CY);
    ctx.lineTo(
      SUN_CX + Math.cos(angle - halfSpread) * outerR,
      SUN_CY + Math.sin(angle - halfSpread) * outerR
    );
    ctx.lineTo(
      SUN_CX + Math.cos(angle + halfSpread) * outerR,
      SUN_CY + Math.sin(angle + halfSpread) * outerR
    );
    ctx.closePath();
    ctx.fill();
  }

  // Outer crimson corona
  const corona = ctx.createRadialGradient(SUN_CX, SUN_CY, SUN_R * 0.85, SUN_CX, SUN_CY, SUN_R + 175);
  corona.addColorStop(0, "rgba(255, 84, 96, 0.56)");
  corona.addColorStop(0.5, "rgba(244, 42, 65, 0.22)");
  corona.addColorStop(1, "rgba(244, 42, 65, 0)");
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(SUN_CX, SUN_CY, SUN_R + 175, 0, Math.PI * 2);
  ctx.fill();

  // Main Crimson Disc
  const discGrad = ctx.createRadialGradient(
    SUN_CX,
    SUN_CY - 85,
    40,
    SUN_CX,
    SUN_CY + 45,
    SUN_R
  );
  discGrad.addColorStop(0.0, "#FF7078");
  discGrad.addColorStop(0.32, "#F42A41");
  discGrad.addColorStop(0.78, "#C9132B");
  discGrad.addColorStop(1.0, "#8E0B1D");

  ctx.beginPath();
  ctx.arc(SUN_CX, SUN_CY, SUN_R, 0, Math.PI * 2);
  ctx.fillStyle = discGrad;
  ctx.fill();

  // Subtle internal polar grid clipped inside the sun disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(SUN_CX, SUN_CY, SUN_R - 2, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = "rgba(255, 224, 155, 0.10)";
  ctx.lineWidth = 1.2;
  for (let r = 110; r < SUN_R; r += 90) {
    ctx.beginPath();
    ctx.arc(SUN_CX, SUN_CY, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(SUN_CX - Math.cos(a) * SUN_R, SUN_CY - Math.sin(a) * SUN_R);
    ctx.lineTo(SUN_CX + Math.cos(a) * SUN_R, SUN_CY + Math.sin(a) * SUN_R);
    ctx.stroke();
  }
  ctx.restore();

  // Sun rim glow
  ctx.strokeStyle = "rgba(255, 206, 130, 0.45)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(SUN_CX, SUN_CY, SUN_R, 0, Math.PI * 2);
  ctx.stroke();

  // Concentric Orbital Rings (R = 505, 550, 595)
  const ringRadii = [505, 550, 595];
  ringRadii.forEach((r, idx) => {
    ctx.strokeStyle =
      idx === 1 ? "rgba(244, 202, 110, 0.44)" : "rgba(152, 234, 188, 0.24)";
    ctx.lineWidth = idx === 1 ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.arc(SUN_CX, SUN_CY, r, Math.PI * 0.90, Math.PI * 2.10);
    ctx.stroke();
  });

  // Precision degree tick marks on R = 505..522
  for (let deg = -195; deg <= 15; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const major = deg % 15 === 0;
    const r0 = 505;
    const r1 = major ? 523 : 514;
    ctx.strokeStyle = major ? "rgba(255, 218, 135, 0.62)" : "rgba(162, 236, 195, 0.32)";
    ctx.lineWidth = major ? 1.9 : 1.0;
    ctx.beginPath();
    ctx.moveTo(SUN_CX + Math.cos(rad) * r0, SUN_CY + Math.sin(rad) * r0);
    ctx.lineTo(SUN_CX + Math.cos(rad) * r1, SUN_CY + Math.sin(rad) * r1);
    ctx.stroke();
  }

  // Symmetrically centered curved orbital message (52 • 71 • 24 + binary VICTORY)
  const orbitalMsg =
    "• 1952 • 1971 • 2024 • 16 DECEMBER • BANGLADESH • 01010110 01001001 01000011 01010100 01001111 01010010 01011001 •";
  const charStep = 0.0278;
  const totalSpan = (orbitalMsg.length - 1) * charStep;
  drawCurvedRingText(
    ctx,
    orbitalMsg,
    SUN_CX,
    SUN_CY,
    572,
    -Math.PI / 2 - totalSpan / 2,
    '600 16px "Menlo", "SF Mono", monospace',
    "rgba(255, 224, 148, 0.78)",
    charStep
  );

  // Outer dashed precision arc R = 616
  ctx.setLineDash([4, 14]);
  ctx.strokeStyle = "rgba(244, 42, 65, 0.34)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(SUN_CX, SUN_CY, 616, Math.PI * 1.02, Math.PI * 1.98);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 4: Layered Rangamati Hills Silhouette & Subtle Topographic Contours
// ---------------------------------------------------------------------------

function drawRangamatiHills(ctx) {
  ctx.save();

  const hillLayers = [
    {
      baseY: 1620,
      amp1: 95,
      amp2: 42,
      freq1: 0.0022,
      freq2: 0.0056,
      phase: 0.6,
      topCol: "rgba(18, 88, 56, 0.55)",
      botCol: "rgba(6, 36, 22, 0.95)",
      rimCol: "rgba(155, 232, 186, 0.22)"
    },
    {
      baseY: 1730,
      amp1: 78,
      amp2: 34,
      freq1: 0.0028,
      freq2: 0.0068,
      phase: 2.1,
      topCol: "rgba(12, 66, 42, 0.78)",
      botCol: "rgba(4, 26, 16, 0.98)",
      rimCol: "rgba(240, 200, 118, 0.16)"
    },
    {
      baseY: 1845,
      amp1: 58,
      amp2: 26,
      freq1: 0.0034,
      freq2: 0.0085,
      phase: 3.9,
      topCol: "rgba(8, 46, 29, 0.92)",
      botCol: "rgba(3, 18, 11, 1.0)",
      rimCol: "rgba(130, 224, 175, 0.14)"
    }
  ];

  for (const h of hillLayers) {
    ctx.beginPath();
    ctx.moveTo(84, PLAZA_BASE_Y + 20);
    for (let x = 84; x <= WIDTH - 84; x += 14) {
      const y =
        h.baseY -
        Math.sin(x * h.freq1 + h.phase) * h.amp1 -
        Math.cos(x * h.freq2 - h.phase) * h.amp2 -
        (fbm2D(x * 0.006, h.baseY * 0.01, 2, 1952) - 0.5) * 45;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(WIDTH - 84, PLAZA_BASE_Y + 20);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, h.baseY - 140, 0, PLAZA_BASE_Y);
    grad.addColorStop(0, h.topCol);
    grad.addColorStop(1, h.botCol);
    ctx.fillStyle = grad;
    ctx.fill();

    // Rim ridge line
    ctx.beginPath();
    for (let x = 84; x <= WIDTH - 84; x += 14) {
      const y =
        h.baseY -
        Math.sin(x * h.freq1 + h.phase) * h.amp1 -
        Math.cos(x * h.freq2 - h.phase) * h.amp2 -
        (fbm2D(x * 0.006, h.baseY * 0.01, 2, 1952) - 0.5) * 45;
      if (x === 84) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = h.rimCol;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Subtle 45-degree horizon circuit filaments flanking the hills
  const rand = mulberry32(20240805);
  for (const side of [-1, 1]) {
    for (let idx = 0; idx < 6; idx++) {
      const sx = CX + side * (560 + idx * 78);
      const sy = PLAZA_BASE_Y - 30 - (idx % 3) * 34;
      const mx = sx + side * (95 + idx * 18);
      const my = sy - (65 + (idx % 4) * 32);
      const ex = mx + side * (100 + rand() * 85);
      if (ex < 115 || ex > WIDTH - 115) continue;

      ctx.strokeStyle = idx % 2 === 0 ? "rgba(232, 188, 92, 0.24)" : "rgba(80, 214, 148, 0.20)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(mx, my);
      ctx.lineTo(ex, my);
      ctx.stroke();

      ctx.fillStyle = "#042014";
      ctx.beginPath();
      ctx.arc(ex, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = idx % 2 === 0 ? "rgba(255, 216, 120, 0.58)" : "rgba(110, 240, 175, 0.52)";
      ctx.stroke();
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 5: Exact 3D-Projected RMSTU Heritage Monument (1952 • 1971 • 2024)
// ---------------------------------------------------------------------------

function drawBrickWall(ctx, x, y, w, h, seed, warmSide = "left") {
  ctx.save();

  // Mortar base
  const wallGrad = ctx.createLinearGradient(
    warmSide === "left" ? x : x + w,
    y,
    warmSide === "left" ? x + w : x,
    y + h
  );
  wallGrad.addColorStop(0, "#7D4832");
  wallGrad.addColorStop(0.55, "#5A3020");
  wallGrad.addColorStop(1, "#3B1E14");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(x, y, w, h);

  // Clip inside wall for crisp running-bond bricks
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const rand = mulberry32(seed);
  const brickH = 19;
  const brickW = 54;
  const mortar = 2.4;
  const rows = Math.ceil(h / brickH);

  for (let r = 0; r < rows; r++) {
    const by = y + r * brickH;
    const offset = (r % 2) * (brickW * 0.5);
    const cols = Math.ceil((w + brickW) / brickW);

    for (let c = -1; c < cols; c++) {
      const bx = x + c * brickW + offset;
      const tone = rand();
      // Rich terracotta / ochre / burnt sienna palette illuminated by sunset
      const rr = Math.floor(178 + tone * 46);
      const gg = Math.floor(108 + tone * 34);
      const bb = Math.floor(72 + tone * 24);
      ctx.fillStyle = `rgb(${rr}, ${gg}, ${bb})`;
      ctx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, brickW - mortar, brickH - mortar);

      // Subtle top bevel on each brick
      ctx.fillStyle = "rgba(255, 224, 190, 0.14)";
      ctx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, brickW - mortar, 2.2);
    }
  }

  // Warm sunset crimson-gold atmospheric wash across upper brickwork
  const wash = ctx.createLinearGradient(x, y, x, y + h);
  wash.addColorStop(0, "rgba(255, 168, 120, 0.22)");
  wash.addColorStop(0.45, "rgba(244, 72, 72, 0.08)");
  wash.addColorStop(1, "rgba(8, 22, 15, 0.42)");
  ctx.fillStyle = wash;
  ctx.fillRect(x, y, w, h);

  ctx.restore();

  // Top stone coping ledge
  ctx.save();
  ctx.fillStyle = "#D4C6B4";
  ctx.fillRect(x - 2, y - 6, w + 4, 7);
  ctx.fillStyle = "rgba(255, 240, 210, 0.55)";
  ctx.fillRect(x - 2, y - 6, w + 4, 2);
  ctx.restore();
}

function drawBrickOpening(ctx, x, y, w, h) {
  ctx.save();
  // Deep dark shadow recess
  ctx.fillStyle = "#081710";
  ctx.fillRect(x, y, w, h);
  // Inner concrete sill & side bevel depth
  ctx.fillStyle = "rgba(182, 146, 120, 0.45)";
  ctx.fillRect(x, y + h - 5, w, 5);
  ctx.fillStyle = "rgba(120, 80, 62, 0.55)";
  ctx.fillRect(x, y, 5, h);
  ctx.strokeStyle = "rgba(255, 210, 175, 0.22)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function drawSculptedBanglaText(ctx, text, x, y, font, fillColor, align = "center", shadowDx = 4, shadowDy = 5) {
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";

  // Cast shadow onto concrete / brick
  ctx.fillStyle = "rgba(14, 18, 16, 0.65)";
  ctx.fillText(text, x + shadowDx, y + shadowDy);

  // Main raised 3D face
  ctx.fillStyle = fillColor;
  ctx.fillText(text, x, y);

  // Subtle top-left rim light
  ctx.strokeStyle = "rgba(255, 248, 232, 0.48)";
  ctx.lineWidth = 1.2;
  ctx.strokeText(text, x, y);
  ctx.restore();
}

function drawRMSTUMonument(ctx) {
  ctx.save();

  const baseY = PLAZA_BASE_Y; // 2120

  // -------------------------------------------------------------------------
  // B. Center-Left Running-Bond Terracotta Brick Wall (x: 645..1310, y: 1585..2120)
  // -------------------------------------------------------------------------
  const brickY = 1585;
  drawBrickWall(ctx, 645, brickY, 665, baseY - brickY, 195201, "left");

  // 3 authentic small recessed rectangular architectural openings
  drawBrickOpening(ctx, 792, 1655, 42, 24);
  drawBrickOpening(ctx, 1085, 1655, 42, 24);
  drawBrickOpening(ctx, 1188, 1742, 34, 20);

  // -------------------------------------------------------------------------
  // D. Far-Right Terracotta Brick Wall (x: 1690..2115, y: 1560..2120)
  // -------------------------------------------------------------------------
  const rightBrickY = 1560;
  drawBrickWall(ctx, 1690, rightBrickY, 425, baseY - rightBrickY, 195202, "right");

  // Authentic recessed architectural slots on right wall
  drawBrickOpening(ctx, 1808, 1712, 38, 22);
  drawBrickOpening(ctx, 1995, 1720, 34, 22);

  // Sculpted White Bangla Relief Inscriptions on Right Wall (অমর একুশে • মাতৃভাষা ১৯৫২)
  drawSculptedBanglaText(
    ctx,
    "অমর একুশে",
    1945,
    1664,
    '700 42px "Kohinoor Bangla", "Bangla MN", serif',
    "#F6EFE2",
    "center",
    3,
    4
  );
  drawSculptedBanglaText(
    ctx,
    "মাতৃভাষা",
    1785,
    1778,
    '700 34px "Kohinoor Bangla", "Bangla MN", serif',
    "#F6EFE2",
    "center",
    3,
    4
  );
  drawSculptedBanglaText(
    ctx,
    "১৯৫২",
    1995,
    1778,
    '700 36px "Kohinoor Bangla", "Bangla MN", serif',
    "#FFE8BA",
    "center",
    3,
    4
  );
  drawSculptedBanglaText(
    ctx,
    "অ",
    1855,
    1850,
    '700 36px "Kohinoor Bangla", "Bangla MN", serif',
    "#F6EFE2",
    "center",
    3,
    4
  );
  drawSculptedBanglaText(
    ctx,
    "ক",
    1755,
    1908,
    '700 36px "Kohinoor Bangla", "Bangla MN", serif',
    "#F6EFE2",
    "center",
    3,
    4
  );
  drawSculptedBanglaText(
    ctx,
    "বাংলা",
    1945,
    1908,
    '700 38px "Kohinoor Bangla", "Bangla MN", serif',
    "#F6EFE2",
    "center",
    3,
    4
  );

  // -------------------------------------------------------------------------
  // C. Center-Right 5 Tall White Concrete Pillars (১৯৭১, x: 1310..1690, y: 1248..2120)
  // -------------------------------------------------------------------------
  // Recessed shadow bay behind the 5 pillars
  const bayGrad = ctx.createLinearGradient(1310, 1240, 1310, baseY);
  bayGrad.addColorStop(0, "rgba(18, 42, 30, 0.85)");
  bayGrad.addColorStop(0.5, "#10251A");
  bayGrad.addColorStop(1, "#091710");
  ctx.fillStyle = bayGrad;
  ctx.fillRect(1310, 1280, 380, baseY - 1280);

  const pillarX = [1325, 1397, 1469, 1541, 1613];
  const pillarW = 46;
  const sideW = 14;

  for (let i = 0; i < pillarX.length; i++) {
    const px = pillarX[i];
    const pTop = 1248 + Math.abs(i - 2) * 8; // Subtle architectural crown rhythm

    // Front concrete face catching crimson-gold sun light
    const pGrad = ctx.createLinearGradient(px, pTop, px + pillarW, baseY);
    pGrad.addColorStop(0, "#FFF9EE");
    pGrad.addColorStop(0.32, "#E4DDD0");
    pGrad.addColorStop(0.72, "#9EAE9F");
    pGrad.addColorStop(1, "#506458");

    ctx.beginPath();
    ctx.moveTo(px, pTop + 10);
    ctx.lineTo(px + pillarW, pTop);
    ctx.lineTo(px + pillarW, baseY);
    ctx.lineTo(px, baseY);
    ctx.closePath();
    ctx.fillStyle = pGrad;
    ctx.fill();

    // Concrete horizontal seam lines on pillar
    ctx.strokeStyle = "rgba(40, 56, 46, 0.16)";
    ctx.lineWidth = 1.0;
    for (let sy = pTop + 48; sy < baseY; sy += 52) {
      ctx.beginPath();
      ctx.moveTo(px, sy);
      ctx.lineTo(px + pillarW, sy);
      ctx.stroke();
    }

    // 3D right shaded bevel side
    ctx.beginPath();
    ctx.moveTo(px + pillarW, pTop);
    ctx.lineTo(px + pillarW + sideW, pTop + 12);
    ctx.lineTo(px + pillarW + sideW, baseY);
    ctx.lineTo(px + pillarW, baseY);
    ctx.closePath();
    ctx.fillStyle = "#3E5247";
    ctx.fill();

    // Warm rim highlight on left edge
    ctx.strokeStyle = "rgba(255, 224, 165, 0.65)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px, baseY);
    ctx.lineTo(px, pTop + 10);
    ctx.lineTo(px + pillarW, pTop);
    ctx.stroke();
  }

  // Sculpted 3D Bangla Numerals "১ ৯ ৭ ১" centered symmetrically in the 4 bays
  const digits1971 = [
    { ch: "১", x: 1384, col: "#009E60" },
    { ch: "৯", x: 1456, col: "#F42A41" },
    { ch: "৭", x: 1528, col: "#F42A41" },
    { ch: "১", x: 1600, col: "#009E60" }
  ];
  for (const d of digits1971) {
    drawSculptedBanglaText(
      ctx,
      d.ch,
      d.x,
      1548,
      '800 94px "Kohinoor Bangla", "Bangla MN", serif',
      d.col,
      "center",
      5,
      6
    );
  }

  // -------------------------------------------------------------------------
  // A. Left Towering Concrete Monolith (২০২৪ / বাংলাদেশ ২.০, x: 285..655, y: 940..2120)
  // -------------------------------------------------------------------------
  const mLeftX = 285;
  const mCornerX = 408;
  const mRightX = 655;
  const mTopLeftY = 980;
  const mTopPeakY = 935;
  const mTopRightY = 1048;

  // Left narrow architectural concrete face
  ctx.beginPath();
  ctx.moveTo(mLeftX, mTopLeftY);
  ctx.lineTo(mCornerX, mTopPeakY);
  ctx.lineTo(mCornerX, baseY);
  ctx.lineTo(mLeftX, baseY);
  ctx.closePath();

  const leftFaceGrad = ctx.createLinearGradient(mLeftX, mTopLeftY, mCornerX, baseY);
  leftFaceGrad.addColorStop(0, "#EFEAE0");
  leftFaceGrad.addColorStop(0.42, "#C2C9C2");
  leftFaceGrad.addColorStop(0.82, "#6E8075");
  leftFaceGrad.addColorStop(1, "#344A3E");
  ctx.fillStyle = leftFaceGrad;
  ctx.fill();

  // Horizontal concrete formwork lines & tie holes on left face
  ctx.strokeStyle = "rgba(30, 44, 36, 0.22)";
  ctx.lineWidth = 1.3;
  for (let sy = 1030; sy < baseY; sy += 64) {
    ctx.beginPath();
    ctx.moveTo(mLeftX, sy);
    ctx.lineTo(mCornerX, sy - 6);
    ctx.stroke();

    ctx.fillStyle = "rgba(25, 38, 30, 0.35)";
    ctx.beginPath();
    ctx.arc(mLeftX + 34, sy + 28, 2.5, 0, Math.PI * 2);
    ctx.arc(mCornerX - 30, sy + 24, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front-right broad concrete face (angled perspective)
  ctx.beginPath();
  ctx.moveTo(mCornerX, mTopPeakY);
  ctx.lineTo(mRightX, mTopRightY);
  ctx.lineTo(mRightX, baseY);
  ctx.lineTo(mCornerX, baseY);
  ctx.closePath();

  const rightFaceGrad = ctx.createLinearGradient(mCornerX, mTopPeakY, mRightX, baseY);
  rightFaceGrad.addColorStop(0, "#DFDBD0");
  rightFaceGrad.addColorStop(0.35, "#A7B2AA");
  rightFaceGrad.addColorStop(0.75, "#596B60");
  rightFaceGrad.addColorStop(1, "#25392E");
  ctx.fillStyle = rightFaceGrad;
  ctx.fill();

  // Horizontal concrete panel seams on front-right face
  ctx.strokeStyle = "rgba(22, 36, 28, 0.22)";
  ctx.lineWidth = 1.3;
  for (let sy = 1095; sy < baseY; sy += 64) {
    ctx.beginPath();
    ctx.moveTo(mCornerX, sy);
    ctx.lineTo(mRightX, sy + 18);
    ctx.stroke();
  }

  // Subtle vertical luminous circuit trace tucked cleanly along the monolith shadow crease
  ctx.strokeStyle = "rgba(116, 238, 178, 0.42)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(mCornerX, mTopPeakY + 12);
  ctx.lineTo(mCornerX, baseY - 8);
  ctx.stroke();

  // Tiny circuit nodes along crease
  for (const ny of [1280, 1520, 1760, 1980]) {
    ctx.fillStyle = "#FFE08C";
    ctx.beginPath();
    ctx.arc(mCornerX, ny, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm crimson-gold rim glow along right monolith edge facing the sun
  ctx.strokeStyle = "rgba(255, 206, 134, 0.62)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(mLeftX, mTopLeftY);
  ctx.lineTo(mCornerX, mTopPeakY);
  ctx.lineTo(mRightX, mTopRightY);
  ctx.lineTo(mRightX, baseY);
  ctx.stroke();

  // Vertical stacked "২ ০ ২ ৪" on left narrow monolith face
  const vertical2024 = ["২", "০", "২", "৪"];
  vertical2024.forEach((ch, idx) => {
    drawSculptedBanglaText(
      ctx,
      ch,
      346,
      1038 + idx * 62,
      '800 58px "Kohinoor Bangla", "Bangla MN", serif',
      "#FFF8EB",
      "center",
      4,
      4
    );
  });

  // Angled "বাংলাদেশ ২.০" relief lettering along upper front-right face
  ctx.save();
  ctx.translate(532, 1086);
  ctx.rotate(0.26); // Matches perspective slope of tower top
  drawSculptedBanglaText(
    ctx,
    "বাংলাদেশ ২.০",
    0,
    0,
    '800 38px "Kohinoor Bangla", "Bangla MN", serif',
    "#FFF5DF",
    "center",
    3,
    4
  );
  ctx.restore();

  // Mid-tower embossed "২০২৪" honoring July 2024 Mass Uprising
  ctx.save();
  ctx.translate(534, 1412);
  ctx.rotate(0.08);
  drawSculptedBanglaText(
    ctx,
    "২০২৪",
    0,
    0,
    '800 54px "Kohinoor Bangla", "Bangla MN", serif',
    "#FFE8BA",
    "center",
    4,
    5
  );
  ctx.restore();

  // -------------------------------------------------------------------------
  // E. Wide Ceremonial Stepped Plinth (y: 2120..2238)
  // -------------------------------------------------------------------------
  const uplight = ctx.createRadialGradient(CX, baseY, 40, CX, baseY, 920);
  uplight.addColorStop(0, "rgba(255, 212, 122, 0.28)");
  uplight.addColorStop(0.5, "rgba(244, 42, 65, 0.12)");
  uplight.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = uplight;
  ctx.fillRect(160, baseY - 220, 2080, 230);

  const steps = [
    { y: 2120, h: 24, halfW: 940, topCol: "#CFD8CF", frontCol: "#4A6155" },
    { y: 2144, h: 32, halfW: 1005, topCol: "#B3C0B6", frontCol: "#2E4539" },
    { y: 2176, h: 62, halfW: 1070, topCol: "#8FA195", frontCol: "#14271D" }
  ];

  for (const s of steps) {
    ctx.fillStyle = s.topCol;
    ctx.fillRect(CX - s.halfW, s.y, s.halfW * 2, 6);

    const riser = ctx.createLinearGradient(0, s.y + 6, 0, s.y + s.h);
    riser.addColorStop(0, s.frontCol);
    riser.addColorStop(1, "#07140D");
    ctx.fillStyle = riser;
    ctx.fillRect(CX - s.halfW, s.y + 6, s.halfW * 2, s.h - 6);

    ctx.strokeStyle = "rgba(245, 212, 134, 0.34)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(CX - s.halfW, s.y);
    ctx.lineTo(CX + s.halfW, s.y);
    ctx.stroke();
  }

  // Subtle glowing floral tribute wreath emblem at front center of steps
  const wx = 1200;
  const wy = 2196;
  const wreathGlow = ctx.createRadialGradient(wx, wy, 4, wx, wy, 44);
  wreathGlow.addColorStop(0, "rgba(255, 210, 120, 0.45)");
  wreathGlow.addColorStop(1, "rgba(244, 42, 65, 0)");
  ctx.fillStyle = wreathGlow;
  ctx.beginPath();
  ctx.arc(wx, wy, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#F42A41";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(wx, wy, 24, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#FFE18D";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(wx, wy, 17, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 6: Heroic Unity Silhouettes (1971 & 2024) + Waving Bangladesh Flag
// ---------------------------------------------------------------------------

function drawHumanFigure(ctx, x, footY, scale, pose = "cheer", facing = 1) {
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale * facing, scale);

  ctx.shadowColor = "rgba(255, 200, 118, 0.25)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#04120B";

  // Head
  ctx.beginPath();
  ctx.arc(1, -99, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Organic torso + striding legs
  ctx.beginPath();
  ctx.moveTo(-4, -91);
  ctx.lineTo(5, -91);
  ctx.quadraticCurveTo(13, -86, 12, -74);
  ctx.quadraticCurveTo(10, -56, 12, -40);
  ctx.lineTo(15, 0);
  ctx.lineTo(7, 0);
  ctx.lineTo(2, -32);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-13, 0);
  ctx.lineTo(-9, -40);
  ctx.quadraticCurveTo(-11, -56, -12, -74);
  ctx.quadraticCurveTo(-13, -86, -4, -91);
  ctx.closePath();
  ctx.fill();

  const drawTaperedArm = (x0, y0, x1, y1, x2, y2, wBase = 6.2, wWrist = 3.8) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0 - wBase * 0.5);
    ctx.quadraticCurveTo(x1, y1 - wBase * 0.4, x2, y2);
    ctx.lineTo(x2 + 2, y2 + wWrist * 0.6);
    ctx.quadraticCurveTo(x1, y1 + wBase * 0.5, x0, y0 + wBase * 0.5);
    ctx.closePath();
    ctx.fill();
  };

  if (pose === "flag") {
    drawTaperedArm(-9, -81, -16, -98, -22, -112, 6, 3.8);
    drawTaperedArm(9, -81, 18, -98, 22, -118, 6, 4);
  } else if (pose === "victory") {
    drawTaperedArm(-9, -81, -18, -102, -24, -122, 6, 3.8);
    drawTaperedArm(9, -81, 18, -102, 24, -122, 6, 3.8);
  } else {
    drawTaperedArm(-9, -81, -15, -66, -12, -48, 6, 3.6);
    drawTaperedArm(9, -81, 18, -101, 22, -121, 6, 3.8);
  }

  ctx.restore();
}

function drawWavingFlag(ctx, poleX, poleBottomY, poleTopY, dir = 1, flagW = 190) {
  ctx.save();

  const poleGrad = ctx.createLinearGradient(poleX - 3, 0, poleX + 3, 0);
  poleGrad.addColorStop(0, "#755822");
  poleGrad.addColorStop(0.5, "#F9DC8E");
  poleGrad.addColorStop(1, "#755822");
  ctx.strokeStyle = poleGrad;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(poleX, poleBottomY);
  ctx.lineTo(poleX, poleTopY);
  ctx.stroke();

  ctx.fillStyle = "#FFE18D";
  ctx.beginPath();
  ctx.arc(poleX, poleTopY - 4, 6, 0, Math.PI * 2);
  ctx.fill();

  const flagH = Math.round(flagW * 0.6);
  const cols = 44;

  for (let c = 0; c < cols; c++) {
    const u0 = c / cols;
    const u1 = (c + 1) / cols;
    const x0 = poleX + dir * u0 * flagW;
    const x1 = poleX + dir * u1 * flagW;

    const wave0 = Math.sin(u0 * Math.PI * 2.5) * 14 * u0;
    const wave1 = Math.sin(u1 * Math.PI * 2.5) * 14 * u1;
    const slope = Math.cos(u0 * Math.PI * 2.5);

    const top0 = poleTopY + 6 + wave0;
    const top1 = poleTopY + 6 + wave1;

    const gShade = Math.floor(106 + slope * 26);
    const bShade = Math.floor(78 + slope * 16);
    ctx.fillStyle = `rgb(0, ${gShade}, ${bShade})`;
    ctx.beginPath();
    ctx.moveTo(x0, top0);
    ctx.lineTo(x1 + dir * 0.8, top1);
    ctx.lineTo(x1 + dir * 0.8, top1 + flagH);
    ctx.lineTo(x0, top0 + flagH);
    ctx.closePath();
    ctx.fill();
  }

  // Crimson sun disc (9/20ths from hoist)
  const discCx = poleX + dir * flagW * 0.45;
  const discCy = poleTopY + 6 + flagH * 0.5 + Math.sin(0.45 * Math.PI * 2.5) * 14 * 0.45;
  const discR = flagH * 0.33;
  const flagSun = ctx.createRadialGradient(discCx - 6, discCy - 6, 3, discCx, discCy, discR);
  flagSun.addColorStop(0, "#FF4E62");
  flagSun.addColorStop(0.75, "#F42A41");
  flagSun.addColorStop(1, "#BA1326");
  ctx.fillStyle = flagSun;
  ctx.beginPath();
  ctx.arc(discCx, discCy, discR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 224, 150, 0.35)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let c = 0; c <= cols; c++) {
    const u = c / cols;
    const x = poleX + dir * u * flagW;
    const y = poleTopY + 6 + Math.sin(u * Math.PI * 2.5) * 14 * u;
    if (c === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.restore();
}

function drawVictorySilhouettes(ctx) {
  // Left flank standing cleanly inside frame (flag flies inside x=106..296, clear of monolith)
  drawHumanFigure(ctx, 316, PLAZA_BASE_Y, 0.90, "flag", 1);
  drawWavingFlag(ctx, 296, PLAZA_BASE_Y, 1875, -1, 186);
  drawHumanFigure(ctx, 378, PLAZA_BASE_Y, 0.98, "victory", 1);
  drawHumanFigure(ctx, 444, PLAZA_BASE_Y, 0.92, "cheer", 1);
  drawHumanFigure(ctx, 508, PLAZA_BASE_Y, 0.86, "victory", -1);

  // Center-left silhouettes low along plaza (well below brick openings)
  drawHumanFigure(ctx, 735, PLAZA_BASE_Y, 0.85, "cheer", 1);
  drawHumanFigure(ctx, 800, PLAZA_BASE_Y, 0.92, "victory", -1);
  drawHumanFigure(ctx, 970, PLAZA_BASE_Y, 0.88, "cheer", 1);
  drawHumanFigure(ctx, 1040, PLAZA_BASE_Y, 0.82, "victory", -1);

  // Right flank celebratory silhouettes (flag flies outward right x=2115..2290 so "বাংলা" stays 100% clear)
  drawHumanFigure(ctx, 2025, PLAZA_BASE_Y, 0.86, "cheer", -1);
  drawHumanFigure(ctx, 2092, PLAZA_BASE_Y, 0.96, "flag", -1);
  drawWavingFlag(ctx, 2112, PLAZA_BASE_Y, 1880, 1, 178);
  drawHumanFigure(ctx, 2158, PLAZA_BASE_Y, 0.88, "victory", -1);
}

// ---------------------------------------------------------------------------
// Layer 7: Soaring Peace Doves (7 Procedural Bézier Birds)
// ---------------------------------------------------------------------------

function drawPeaceDove(ctx, x, y, scale, angleRad, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(scale * flip, scale);

  const arcGrad = ctx.createLinearGradient(-95, 18, -10, 0);
  arcGrad.addColorStop(0, "rgba(255, 222, 140, 0)");
  arcGrad.addColorStop(1, "rgba(255, 222, 140, 0.48)");
  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = 2.2 / scale;
  ctx.beginPath();
  ctx.moveTo(-95, 22);
  ctx.quadraticCurveTo(-50, 8, -12, 2);
  ctx.stroke();

  const doveGrad = ctx.createLinearGradient(-20, -38, 25, 20);
  doveGrad.addColorStop(0, "#FFF9EB");
  doveGrad.addColorStop(0.65, "#E8DFC8");
  doveGrad.addColorStop(1, "#A8B9AE");

  ctx.shadowColor = "rgba(255, 226, 150, 0.45)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = doveGrad;

  ctx.beginPath();
  ctx.moveTo(28, -4);
  ctx.lineTo(36, -2);
  ctx.lineTo(27, 2);
  ctx.bezierCurveTo(18, 12, -2, 12, -22, 15);
  ctx.lineTo(-34, 21);
  ctx.lineTo(-25, 8);
  ctx.bezierCurveTo(-18, -8, -10, -28, 4, -40);
  ctx.bezierCurveTo(1, -22, 3, -10, 8, -6);
  ctx.bezierCurveTo(4, -22, 12, -35, 24, -36);
  ctx.bezierCurveTo(17, -20, 16, -9, 21, -7);
  ctx.bezierCurveTo(25, -8, 27, -6, 28, -4);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPeaceDoves(ctx) {
  const doves = [
    { x: 760,  y: 960,  s: 1.12, a: -0.28, flip: 1 },
    { x: 645,  y: 1085, s: 0.90, a: -0.22, flip: 1 },
    { x: 875,  y: 840,  s: 0.84, a: -0.34, flip: 1 },
    { x: 215,  y: 1150, s: 0.76, a: -0.20, flip: 1 },
    { x: 1795, y: 970,  s: 1.10, a: 0.26,  flip: -1 },
    { x: 1910, y: 1095, s: 0.88, a: 0.20,  flip: -1 },
    { x: 1690, y: 855,  s: 0.82, a: 0.32,  flip: -1 }
  ];
  for (const d of doves) {
    drawPeaceDove(ctx, d.x, d.y, d.s, d.a, d.flip);
  }
}

// ---------------------------------------------------------------------------
// Layer 8: Deep Rippled Reflecting Pool & Procedural Shapla (শাপলা)
// ---------------------------------------------------------------------------

function drawShaplaLily(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Floating emerald lily pad with V-notch
  ctx.save();
  ctx.scale(1, 0.36);
  const padGrad = ctx.createRadialGradient(-10, -10, 8, 0, 0, 72);
  padGrad.addColorStop(0, "#1D784B");
  padGrad.addColorStop(0.7, "#0D472B");
  padGrad.addColorStop(1, "#062617");
  ctx.fillStyle = padGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 72, 0.32, Math.PI * 2 - 0.14);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(154, 236, 190, 0.28)";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.restore();

  // Outer crimson-tinted sepals & ivory-pearl petals via polar Bézier geometry
  const petalLayers = [
    { count: 9, len: 48, wid: 13, lift: 0.55, colA: "#FFEAF0", colB: "#E8A6B8" },
    { count: 7, len: 38, wid: 11, lift: 0.72, colA: "#FFFFFF", colB: "#FFE2BA" }
  ];

  for (const layer of petalLayers) {
    for (let i = 0; i < layer.count; i++) {
      const t = (i / (layer.count - 1)) - 0.5; // -0.5..0.5 fan
      const angle = t * Math.PI * 0.92;
      const tipX = Math.sin(angle) * layer.len;
      const tipY = -Math.cos(angle) * layer.len * layer.lift - 6;
      const cpX = Math.sin(angle) * (layer.len * 0.55);
      const cpY = -Math.cos(angle) * (layer.len * 0.55 * layer.lift) - 6;

      const pGrad = ctx.createLinearGradient(0, -4, tipX, tipY);
      pGrad.addColorStop(0, layer.colB);
      pGrad.addColorStop(0.65, layer.colA);
      pGrad.addColorStop(1, "#FFFFFF");

      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.quadraticCurveTo(cpX - layer.wid * 0.55, cpY, tipX, tipY);
      ctx.quadraticCurveTo(cpX + layer.wid * 0.55, cpY, 0, -4);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Golden stamen crown at center
  const stamen = ctx.createRadialGradient(0, -14, 1, 0, -14, 11);
  stamen.addColorStop(0, "#FFF4A8");
  stamen.addColorStop(1, "#E59D28");
  ctx.fillStyle = stamen;
  ctx.beginPath();
  ctx.arc(0, -14, 8.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawReflectingPool(ctx) {
  const poolTop = POOL_TOP_Y;       // 2238
  const poolHeight = POOL_HEIGHT;   // 547 (2238..2785)
  const srcTop = 920;
  const srcBottom = PLAZA_BASE_Y;   // 2120 (clean reflection of monument, sun & flag)
  const srcHeight = srcBottom - srcTop; // 1200

  const snap = document.createElement("canvas");
  snap.width = WIDTH;
  snap.height = srcHeight;
  const sCtx = snap.getContext("2d");
  sCtx.drawImage(ctx.canvas, 0, srcTop, WIDTH, srcHeight, 0, 0, WIDTH, srcHeight);

  const basinGrad = ctx.createLinearGradient(0, poolTop, 0, poolTop + poolHeight);
  basinGrad.addColorStop(0, "#042014");
  basinGrad.addColorStop(0.55, "#03150D");
  basinGrad.addColorStop(1, "#020C07");
  ctx.fillStyle = basinGrad;
  ctx.fillRect(110, poolTop, WIDTH - 220, poolHeight);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(CX - 1070, poolTop);
  ctx.lineTo(CX + 1070, poolTop);
  ctx.lineTo(CX + 1185, poolTop + poolHeight);
  ctx.lineTo(CX - 1185, poolTop + poolHeight);
  ctx.closePath();
  ctx.clip();

  const rand = mulberry32(991971);
  for (let row = 0; row < poolHeight; row += 2) {
    const t = row / poolHeight;
    const srcY = Math.max(
      0,
      Math.min(srcHeight - 4, srcHeight - 1 - Math.pow(t, 0.90) * (srcHeight * 0.98))
    );

    const amp = 1.5 + t * 14.5;
    const dx =
      Math.sin(row * 0.145) * amp +
      Math.sin(row * 0.37 + 1.2) * (amp * 0.45);

    ctx.globalAlpha = (1 - t * 0.84) * 0.65;
    ctx.drawImage(snap, 0, srcY, WIDTH, 3, dx, poolTop + row, WIDTH, 2.6);

    if (row % 8 === 0) {
      const shimmerAlpha = (1 - t) * (0.045 + rand() * 0.085);
      ctx.globalAlpha = shimmerAlpha;
      ctx.fillStyle = row % 16 === 0 ? "#FFE09E" : "#FF6C7A";
      const sw = 200 + (1 - t) * 520 + rand() * 140;
      ctx.fillRect(CX - sw / 2 + dx * 1.35, poolTop + row, sw, 1.5);
    }
  }
  ctx.globalAlpha = 1;

  // Water tint & smooth fade into bottom poem zone
  const waterOverlay = ctx.createLinearGradient(0, poolTop, 0, poolTop + poolHeight);
  waterOverlay.addColorStop(0.0, "rgba(6, 42, 26, 0.22)");
  waterOverlay.addColorStop(0.45, "rgba(4, 28, 18, 0.50)");
  waterOverlay.addColorStop(0.84, "rgba(2, 16, 10, 0.88)");
  waterOverlay.addColorStop(1.0, "rgba(2, 12, 8, 1.0)");
  ctx.fillStyle = waterOverlay;
  ctx.fillRect(0, poolTop, WIDTH, poolHeight + 2);

  // 3 Procedural Shapla (National Water Lilies) resting gently on the water
  drawShaplaLily(ctx, 380, 2645, 1.08);
  drawShaplaLily(ctx, 555, 2705, 0.78);
  drawShaplaLily(ctx, 1985, 2660, 1.02);

  ctx.restore();

  // Perspective stone pool borders & luminous horizon waterline
  ctx.save();
  ctx.strokeStyle = "rgba(235, 198, 118, 0.32)";
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(CX - 1070, poolTop);
  ctx.lineTo(CX - 1185, poolTop + poolHeight);
  ctx.moveTo(CX + 1070, poolTop);
  ctx.lineTo(CX + 1185, poolTop + poolHeight);
  ctx.stroke();

  const waterlineGrad = ctx.createLinearGradient(CX - 1070, poolTop, CX + 1070, poolTop);
  waterlineGrad.addColorStop(0, "rgba(235, 198, 118, 0)");
  waterlineGrad.addColorStop(0.18, "rgba(235, 198, 118, 0.52)");
  waterlineGrad.addColorStop(0.5, "rgba(255, 228, 158, 0.84)");
  waterlineGrad.addColorStop(0.82, "rgba(235, 198, 118, 0.52)");
  waterlineGrad.addColorStop(1, "rgba(235, 198, 118, 0)");
  ctx.strokeStyle = waterlineGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(CX - 1070, poolTop);
  ctx.lineTo(CX + 1070, poolTop);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 9: Pure, Clutter-Free Editorial Header (y: 120..570)
// ---------------------------------------------------------------------------

function drawTrackedText(ctx, text, cx, y, letterSpacing) {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((a, b) => a + b, 0) + letterSpacing * Math.max(0, chars.length - 1);
  let cursor = cx - totalWidth / 2;
  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursor, y);
    cursor += widths[i] + letterSpacing;
  }
}

function drawHeaderTypography(ctx) {
  ctx.save();
  ctx.textBaseline = "middle";

  // 1. Minimal Date Line with fading gold hairlines
  ctx.font = '700 24px "Avenir Next", "Helvetica Neue", sans-serif';
  ctx.fillStyle = "#F3D382";
  drawTrackedText(ctx, "16 DECEMBER 2026  •  55 YEARS OF GLORY", CX, 162, 7.5);

  const lineGradL = ctx.createLinearGradient(210, 162, 600, 162);
  lineGradL.addColorStop(0, "rgba(243, 211, 130, 0)");
  lineGradL.addColorStop(1, "rgba(243, 211, 130, 0.68)");
  ctx.strokeStyle = lineGradL;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(210, 162);
  ctx.lineTo(600, 162);
  ctx.stroke();

  const lineGradR = ctx.createLinearGradient(1800, 162, 2190, 162);
  lineGradR.addColorStop(0, "rgba(243, 211, 130, 0.68)");
  lineGradR.addColorStop(1, "rgba(243, 211, 130, 0)");
  ctx.strokeStyle = lineGradR;
  ctx.beginPath();
  ctx.moveTo(1800, 162);
  ctx.lineTo(2190, 162);
  ctx.stroke();

  // 2. Hero Bengali Title: মহান বিজয় দিবস
  ctx.textAlign = "center";
  ctx.font = '700 122px "Kohinoor Bangla", "Bangla MN", "Bangla Sangam MN", serif';
  ctx.shadowColor = "rgba(244, 42, 65, 0.36)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;

  const bnGrad = ctx.createLinearGradient(CX, 220, CX, 345);
  bnGrad.addColorStop(0, "#FFF7DE");
  bnGrad.addColorStop(0.52, "#F5CD6E");
  bnGrad.addColorStop(1, "#C99238");
  ctx.fillStyle = bnGrad;
  ctx.fillText("মহান বিজয় দিবস", CX, 282);

  // 3. Monumental Display Wordmark: VICTORY
  ctx.font = '900 162px "Avenir Next", "Futura", "Helvetica Neue", sans-serif';
  ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 9;

  const victoryGrad = ctx.createLinearGradient(CX, 355, CX, 488);
  victoryGrad.addColorStop(0.0, "#FFEBA8");
  victoryGrad.addColorStop(0.28, "#FF6E76");
  victoryGrad.addColorStop(0.68, "#F42A41");
  victoryGrad.addColorStop(1.0, "#9E0D20");

  const vText = "VICTORY";
  const vSpacing = 22;
  const vChars = [...vText];
  const vWidths = vChars.map((ch) => ctx.measureText(ch).width);
  const vTotal = vWidths.reduce((a, b) => a + b, 0) + vSpacing * (vChars.length - 1);
  let vx = CX - vTotal / 2;
  ctx.textAlign = "left";

  for (let i = 0; i < vChars.length; i++) {
    ctx.fillStyle = victoryGrad;
    ctx.fillText(vChars[i], vx, 418);

    ctx.save();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(255, 228, 152, 0.65)";
    ctx.lineWidth = 2.0;
    ctx.strokeText(vChars[i], vx, 418);
    ctx.restore();

    vx += vWidths[i] + vSpacing;
  }

  // 4. Historical Timeline: ১৯৫২ ━━ ১৯৭১ ━━ ২০২৪
  ctx.shadowColor = "transparent";
  ctx.textAlign = "center";
  ctx.font = '700 36px "Kohinoor Bangla", "Bangla MN", serif';
  ctx.fillStyle = "#F5D27E";
  ctx.fillText("১৯৫২   ━━   ১৯৭১   ━━   ২০২৪", CX, 514);

  // Flanking delicate rules
  const divL = ctx.createLinearGradient(340, 514, 860, 514);
  divL.addColorStop(0, "rgba(244, 209, 122, 0)");
  divL.addColorStop(1, "rgba(244, 209, 122, 0.55)");
  ctx.strokeStyle = divL;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(340, 514);
  ctx.lineTo(860, 514);
  ctx.stroke();

  const divR = ctx.createLinearGradient(1540, 514, 2060, 514);
  divR.addColorStop(0, "rgba(244, 209, 122, 0.55)");
  divR.addColorStop(1, "rgba(244, 209, 122, 0)");
  ctx.strokeStyle = divR;
  ctx.beginPath();
  ctx.moveTo(1540, 514);
  ctx.lineTo(2060, 514);
  ctx.stroke();

  // Micro-caption beneath timeline
  ctx.font = '600 18px "Avenir Next", "Helvetica Neue", sans-serif';
  ctx.fillStyle = "#A9D8BE";
  drawTrackedText(ctx, "LANGUAGE   •   LIBERATION   •   JULY UPRISING", CX, 558, 5);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 10: Minimalist Poetic Footer & Gallery Frame (NO Terminal Box)
// ---------------------------------------------------------------------------

function drawChamferFrame(ctx, inset, strokeStyle, lineWidth) {
  const x0 = inset;
  const y0 = inset;
  const x1 = WIDTH - inset;
  const y1 = HEIGHT - inset;
  const c = 26;

  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(x0 + c, y0);
  ctx.lineTo(x1 - c, y0);
  ctx.lineTo(x1, y0 + c);
  ctx.lineTo(x1, y1 - c);
  ctx.lineTo(x1 - c, y1);
  ctx.lineTo(x0 + c, y1);
  ctx.lineTo(x0, y1 - c);
  ctx.lineTo(x0, y0 + c);
  ctx.closePath();
  ctx.stroke();
}

function drawFrameAndFooter(ctx) {
  ctx.save();

  // Double metallic-gold chamfered frame
  drawChamferFrame(ctx, 64, "rgba(235, 196, 108, 0.55)", 2.2);
  drawChamferFrame(ctx, 84, "rgba(148, 226, 182, 0.22)", 1.2);

  // Corner registration crosshairs
  const corners = [
    [64, 64],
    [WIDTH - 64, 64],
    [64, HEIGHT - 64],
    [WIDTH - 64, HEIGHT - 64]
  ];
  ctx.strokeStyle = "rgba(255, 220, 130, 0.65)";
  ctx.lineWidth = 1.6;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy + 12);
    ctx.stroke();
  }

  // Whisper-faint vertical binary strips on outer margin
  const binaryStrip =
    "00110001 00111001 00110101 00110010 00100000 00110001 00111001 00110111 00110001 00100000 00110010 00110000 00110010 00110100";
  ctx.font = '500 14px "Menlo", "SF Mono", monospace';
  ctx.fillStyle = "rgba(154, 232, 186, 0.18)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.save();
  ctx.translate(34, HEIGHT / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`${binaryStrip}  •  ${binaryStrip}`, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(WIDTH - 34, HEIGHT / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillText(`${binaryStrip}  •  ${binaryStrip}`, 0, 0);
  ctx.restore();

  // Minimalist Poetic Footer (y: 2835..3080)
  const ruleY = 2835;
  const fRule = ctx.createLinearGradient(260, ruleY, WIDTH - 260, ruleY);
  fRule.addColorStop(0, "rgba(235, 196, 108, 0)");
  fRule.addColorStop(0.22, "rgba(235, 196, 108, 0.45)");
  fRule.addColorStop(0.78, "rgba(235, 196, 108, 0.45)");
  fRule.addColorStop(1, "rgba(235, 196, 108, 0)");
  ctx.strokeStyle = fRule;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(260, ruleY);
  ctx.lineTo(WIDTH - 260, ruleY);
  ctx.stroke();

  // Poetic Bengali tribute line
  ctx.textAlign = "center";
  ctx.font = '700 46px "Kohinoor Bangla", "Bangla MN", serif';
  const poemGrad = ctx.createLinearGradient(CX, 2885, CX, 2945);
  poemGrad.addColorStop(0, "#FFF6DA");
  poemGrad.addColorStop(1, "#E8BC66");
  ctx.fillStyle = poemGrad;
  ctx.fillText("রক্তে অর্জিত স্বাধীনতা  •  ৫২ থেকে ৭১, ৭১ থেকে ২৪", CX, 2915);

  // Subtle English companion line
  ctx.font = '600 20px "Avenir Next", "Helvetica Neue", sans-serif';
  ctx.fillStyle = "#9ED4B6";
  drawTrackedText(
    ctx,
    "1952 LANGUAGE  •  1971 LIBERATION  •  2024 JULY UPRISING  •  BANGLADESH",
    CX,
    2982,
    4.5
  );

  // Clean final emblem text
  ctx.font = '600 18px "Avenir Next", "Helvetica Neue", sans-serif';
  ctx.fillStyle = "rgba(232, 198, 120, 0.82)";
  drawTrackedText(ctx, "✦  16 DECEMBER 1971 — 2026  •  55TH GREAT VICTORY DAY  ✦", CX, 3042, 4.5);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer 11: Optional Math Blueprint Overlay (Interactive Judge Mode)
// ---------------------------------------------------------------------------

function drawBlueprintOverlay(ctx) {
  ctx.save();
  ctx.strokeStyle = "rgba(78, 242, 161, 0.25)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([8, 8]);

  ctx.beginPath();
  ctx.moveTo(CX, 80);
  ctx.lineTo(CX, HEIGHT - 80);
  ctx.moveTo(80, SUN_CY);
  ctx.lineTo(WIDTH - 80, SUN_CY);
  ctx.stroke();

  for (const gy of [514, 935, PLAZA_BASE_Y, POOL_TOP_Y, 2835]) {
    ctx.beginPath();
    ctx.moveTo(84, gy);
    ctx.lineTo(WIDTH - 84, gy);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.font = '600 16px "Menlo", monospace';
  ctx.fillStyle = "rgba(78, 242, 161, 0.78)";
  ctx.textAlign = "left";
  ctx.fillText(`SUN_CENTER = (${SUN_CX}, ${SUN_CY}), R = ${SUN_R}`, 110, SUN_CY - 14);
  ctx.fillText(`PLAZA_BASE_Y = ${PLAZA_BASE_Y}, POOL_TOP_Y = ${POOL_TOP_Y}`, 110, POOL_TOP_Y - 14);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Public Render Pipeline & Live Animation Controller
// ---------------------------------------------------------------------------

function renderPoster(ctx, options = {}) {
  const { showBlueprint = false, maxLayer = 99 } = options;

  ctx.save();
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const layers = [
    () => drawSkyAndTexture(ctx),
    () => drawBangladeshConstellation(ctx, showBlueprint),
    () => drawCrimsonSunAndOrbits(ctx),
    () => drawRangamatiHills(ctx),
    () => drawRMSTUMonument(ctx),
    () => drawVictorySilhouettes(ctx),
    () => drawPeaceDoves(ctx),
    () => drawReflectingPool(ctx),
    () => drawHeaderTypography(ctx),
    () => drawFrameAndFooter(ctx)
  ];

  const count = Math.min(layers.length, maxLayer);
  for (let i = 0; i < count; i++) {
    layers[i]();
  }

  if (showBlueprint) {
    drawBlueprintOverlay(ctx);
  }

  ctx.restore();
}

if (typeof window !== "undefined") {
  window.VictoryPoster = { WIDTH, HEIGHT, renderPoster };
}

// ---------------------------------------------------------------------------
// Browser Entrypoint
// ---------------------------------------------------------------------------

if (typeof document !== "undefined") {
  const canvas = document.getElementById("poster");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const params = new URLSearchParams(window.location.search);
    const isDump = params.get("dump") === "1";
    const isExport = params.get("export") === "1";

    if (isDump) document.body.classList.add("mode-dump");
    if (isExport) document.body.classList.add("mode-export");

    let blueprint = false;
    let animTimer = null;

    const drawFull = () => {
      if (animTimer) {
        clearInterval(animTimer);
        animTimer = null;
      }
      renderPoster(ctx, { showBlueprint: blueprint });
    };

    drawFull();

    if (isDump) {
      const pre = document.getElementById("png-data");
      pre.textContent = canvas.toDataURL("image/png");
      pre.hidden = false;
    }

    const btnDownload = document.getElementById("btn-download");
    const btnReplay = document.getElementById("btn-replay");
    const btnBlueprint = document.getElementById("btn-blueprint");

    if (btnDownload) {
      btnDownload.addEventListener("click", () => {
        const a = document.createElement("a");
        a.download = "code-of-victory-2026-poster.png";
        a.href = canvas.toDataURL("image/png");
        a.click();
      });
    }

    if (btnReplay) {
      btnReplay.addEventListener("click", () => {
        if (animTimer) clearInterval(animTimer);
        let step = 1;
        renderPoster(ctx, { showBlueprint: blueprint, maxLayer: step });
        animTimer = setInterval(() => {
          step++;
          renderPoster(ctx, { showBlueprint: blueprint, maxLayer: step });
          if (step >= 10) {
            clearInterval(animTimer);
            animTimer = null;
          }
        }, 280);
      });
    }

    if (btnBlueprint) {
      btnBlueprint.addEventListener("click", () => {
        blueprint = !blueprint;
        btnBlueprint.setAttribute("aria-pressed", String(blueprint));
        drawFull();
      });
    }
  }
}
