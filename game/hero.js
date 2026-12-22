// ===== Hero knight + weapon art with upgrade tiers =====
'use strict';

// Every 3 upgrades the weapon is re-forged in a new material.
const WTIERS = [
  { name: 'Jern',        blade: ['#b4b9bf', '#62686f'], edge: '#d8dce0', metal: '#70757c', metal2: '#3e4247', grip: '#4a3424', gem: null,      glow: null,          trail: '255,255,255' },
  { name: 'Stål',        blade: ['#f4f8fc', '#8c99a8'], edge: '#ffffff', metal: '#c3ccd6', metal2: '#6c7886', grip: '#24365a', gem: '#4a8aff', glow: null,          trail: '200,225,255' },
  { name: 'Gull',        blade: ['#fffaf0', '#d8c690'], edge: '#ffe17a', metal: '#f0bc3a', metal2: '#a8761a', grip: '#6a1a1a', gem: '#ff3a3a', glow: '255,200,90',  trail: '255,215,110' },
  { name: 'Krystall',    blade: ['#ecfeff', '#4fc8ec'], edge: '#ffffff', metal: '#d8e6f2', metal2: '#7a90a8', grip: '#16345a', gem: '#9ff0ff', glow: '110,225,255', trail: '130,235,255' },
  { name: 'Flamme',      blade: ['#3e2628', '#120809'], edge: '#ff7a2a', metal: '#3a3032', metal2: '#140c0d', grip: '#3a0808', gem: '#ff4a1a', glow: '255,100,25',  trail: '255,110,35' },
  { name: 'Legendarisk', blade: ['#ffffff', '#ffe6a0'], edge: '#ffffff', metal: '#ffd96a', metal2: '#c08a20', grip: '#4a2a8a', gem: '#ff6af0', glow: '255,235,190', trail: 'rainbow' },
];
const WTIER_AT = [0, 3, 6, 9, 12, 15];
function weaponTier(lvl) { let t = 0; for (let i = 0; i < WTIER_AT.length; i++) if (lvl >= WTIER_AT[i]) t = i; return t; }
function weaponTitle(key, lvl) { return `${WTIERS[weaponTier(lvl)].name} ${WEAPONS[key].name.replace(/^(Twig |Cleaver |Tooth |Jester |Dragon |Ink )/, m => m)}`; }
function trailRGB(T, k) { if (T.trail !== 'rainbow') return T.trail; const h = ((F ? F.time : performance.now() / 1000) * 240 + k * 300) % 360; return hslToRgb(h, 90, 70); }
function hslToRgb(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return `${Math.round(255 * f(0))},${Math.round(255 * f(8))},${Math.round(255 * f(4))}`; }

// Draws a weapon pointing along +x with the hand at the origin. L = reach in world units.
function drawWeaponArt(g, key, lvl, L, time, extend = 0) {
  const ti = weaponTier(lvl), T = WTIERS[ti];
  g.save();
  if (T.glow) { g.shadowColor = `rgba(${T.glow},0.9)`; g.shadowBlur = 6 + ti * 3 + Math.sin(time * 4) * 2; }
  const bladeGrad = (x0, x1, w) => {
    const gr = g.createLinearGradient(0, -w, 0, w);
    if (ti === 5) { const h = (time * 80) % 360; gr.addColorStop(0, '#fff'); gr.addColorStop(0.45, `hsl(${h},90%,85%)`); gr.addColorStop(0.55, `hsl(${(h + 60) % 360},90%,78%)`); gr.addColorStop(1, '#fff'); }
    else { gr.addColorStop(0, T.blade[0]); gr.addColorStop(0.5, T.blade[1]); gr.addColorStop(1, T.blade[0]); }
    return gr;
  };
  const metalGrad = (y0, y1) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, T.metal); gr.addColorStop(1, T.metal2); return gr; };
  const gem = (x, y, r) => { if (!T.gem) return; g.fillStyle = T.gem; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, TAU); g.fill(); };
  const grip = (x0, x1, h) => { g.fillStyle = T.grip; g.fillRect(x0, -h, x1 - x0, h * 2); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; for (let x = x0 + 3; x < x1; x += 4) { g.beginPath(); g.moveTo(x, -h); g.lineTo(x - 2, h); g.stroke(); } };
  const runes = (x0, x1) => { if (ti < 3) return; g.save(); g.shadowBlur = 8; g.shadowColor = `rgba(${T.glow},1)`; g.fillStyle = ti === 4 ? '#ffb060' : '#ffffff'; g.font = 'bold 7px serif'; const s = 'ᚠᚱᛗᛁᚲᛖᛚ'; for (let i = 0, x = x0; x < x1; x += 9, i++) g.fillText(s[i % s.length], x, 2.5); g.restore(); };
  const cracks = (x0, x1, w) => { if (ti !== 4) return; g.strokeStyle = `rgba(255,${120 + 60 * Math.sin(time * 6)},40,0.95)`; g.lineWidth = 1.4; g.beginPath(); let y = 0; g.moveTo(x0, 0); for (let x = x0; x < x1; x += 6) { y = Math.sin(x * 0.7) * w * 0.5; g.lineTo(x, y); } g.stroke(); };
  const wings = (x, s) => { if (ti < 5) return; g.fillStyle = '#fffbe8'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, d * 6); g.quadraticCurveTo(x - 10 * s, d * 26 * s, x - 22 * s, d * 20 * s); g.quadraticCurveTo(x - 10 * s, d * 14 * s, x - 6, d * 6); g.fill(); } };
  switch (key) {
    case 'twig': case 'dragon': {
      const big = key === 'dragon', w = (big ? 8.5 : 4.5) + ti * 0.5, gl = big ? 16 : 12, bl = L;
      grip(-gl * 0.2, gl, 2.6);
      g.fillStyle = metalGrad(-5, 5); g.beginPath(); g.arc(-gl * 0.25, 0, big ? 5.5 : 4.2, 0, TAU); g.fill(); gem(-gl * 0.25, 0, 2);
      // crossguard
      const gh = (big ? 20 : 13) + ti * 2;
      g.fillStyle = metalGrad(-gh, gh);
      if (big) { g.beginPath(); g.moveTo(gl, -4); g.quadraticCurveTo(gl - 6, -gh, gl - 12, -gh - 4); g.lineTo(gl + 6, -6); g.lineTo(gl + 6, 6); g.lineTo(gl - 12, gh + 4); g.quadraticCurveTo(gl - 6, gh, gl, 4); g.fill(); }
      else { g.fillRect(gl - 1, -gh, 5, gh * 2); if (ti >= 2) { g.beginPath(); g.arc(gl + 1.5, -gh, 4, 0, TAU); g.arc(gl + 1.5, gh, 4, 0, TAU); g.fill(); } }
      gem(gl + 1.5, 0, big ? 3.2 : 2.4);
      wings(gl, big ? 1.1 : 0.8);
      // blade
      const x0 = gl + 4, x1 = bl;
      g.fillStyle = bladeGrad(x0, x1, w);
      g.beginPath(); g.moveTo(x0, -w);
      if (big || ti >= 4) { for (let x = x0 + 8; x < x1 - w * 2; x += 9) { g.lineTo(x, -w); g.lineTo(x + 4, -w - 3.5); } }
      g.lineTo(x1 - w * 2.2, -w); g.lineTo(x1, 0); g.lineTo(x1 - w * 2.2, w); g.lineTo(x0, w); g.closePath(); g.fill();
      g.shadowBlur = 0;
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 + 2, 0); g.lineTo(x1 - w * 2.6, 0); g.stroke();   // fuller
      g.strokeStyle = T.edge; g.globalAlpha = 0.9; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, -w + 0.6); g.lineTo(x1 - w * 2.2, -w + 0.6); g.lineTo(x1 - 1, 0); g.stroke(); g.globalAlpha = 1;
      cracks(x0 + 4, x1 - w * 2, w); runes(x0 + 4, x1 - w * 3);
      break;
    }
    case 'spear': {
      const sh = L - 30;
      const sg = g.createLinearGradient(0, -3, 0, 3); sg.addColorStop(0, ti >= 2 ? T.metal : '#8a6a44'); sg.addColorStop(1, ti >= 2 ? T.metal2 : '#4a341e');
      g.fillStyle = sg; g.fillRect(-26, -2.6, sh + 26, 5.2);
      if (ti >= 1) { g.fillStyle = metalGrad(-4, 4); for (const x of [-26, sh * 0.3, sh - 6]) g.fillRect(x, -3.6, 6, 7.2); }
      // ribbon
      const rc = ti >= 1 ? (T.gem || '#c03030') : '#a03030';
      g.strokeStyle = rc; g.lineWidth = 3; g.beginPath(); g.moveTo(sh - 4, 0); for (let i = 1; i <= 6; i++) g.lineTo(sh - 4 - i * 5, 6 + i * 2 + Math.sin(time * 9 + i) * 4); g.stroke();
      // head
      g.fillStyle = bladeGrad(sh, L, 8); const hw = 7 + ti * 0.8;
      g.beginPath(); g.moveTo(sh, -3); g.quadraticCurveTo(sh + 10, -hw * 1.4, L, 0); g.quadraticCurveTo(sh + 10, hw * 1.4, sh, 3); g.closePath(); g.fill();
      g.shadowBlur = 0; g.strokeStyle = T.edge; g.lineWidth = 1; g.beginPath(); g.moveTo(sh + 2, 0); g.lineTo(L - 3, 0); g.stroke();
      if (ti >= 2) { g.fillStyle = metalGrad(-6, 6); g.beginPath(); g.moveTo(sh, -7); g.lineTo(sh - 6, 0); g.lineTo(sh, 7); g.fill(); gem(sh - 2, 0, 2.2); }
      wings(sh, 0.7); cracks(sh + 4, L - 8, 4);
      break;
    }
    case 'hammer': {
      const sh = L - 10;
      const sg = g.createLinearGradient(0, -3, 0, 3); sg.addColorStop(0, ti >= 2 ? T.metal : '#7a5a34'); sg.addColorStop(1, ti >= 2 ? T.metal2 : '#3e2a14');
      g.fillStyle = sg; g.fillRect(-12, -3, sh + 12, 6); grip(-12, 6, 3.4);
      const hx = sh - 14, hw = 26 + ti * 2, hh = 22 + ti * 1.5;
      if (ti >= 4) { g.fillStyle = metalGrad(-hh, hh); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(hx + 4, d * hh); g.lineTo(hx + hw / 2, d * (hh + 12)); g.lineTo(hx + hw - 4, d * hh); g.fill(); } }
      const hg = g.createLinearGradient(hx, 0, hx + hw, 0); hg.addColorStop(0, T.metal2); hg.addColorStop(0.4, T.metal); hg.addColorStop(1, T.metal2);
      if (ti === 3) { hg.addColorStop(0.5, '#bff4ff'); }
      if (ti === 5) { const h = (time * 80) % 360; hg.addColorStop(0.5, `hsl(${h},90%,85%)`); }
      g.fillStyle = hg; roundRect(g, hx, -hh, hw, hh * 2, 4); g.fill();
      g.shadowBlur = 0;
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(hx, -hh * 0.55, hw, 3); g.fillRect(hx, hh * 0.45, hw, 3);
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(hx + 2, -hh + 2, hw - 4, 3);
      if (ti === 4) { g.strokeStyle = `rgba(255,${120 + 60 * Math.sin(time * 6)},40,0.95)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx + 4, -hh + 6); g.lineTo(hx + 12, -2); g.lineTo(hx + 8, 8); g.lineTo(hx + hw - 6, hh - 6); g.stroke(); }
      gem(hx + hw / 2, 0, 4); wings(hx, 1.1);
      if (ti >= 3) { g.save(); g.translate(hx + hw / 2, 0); g.rotate(Math.PI / 2); runes(-hh + 6, hh - 6); g.restore(); }
      break;
    }
    case 'hooks': {
      grip(-6, 10, 2.6);
      g.fillStyle = metalGrad(-6, 6); g.fillRect(9, -6, 4, 12); gem(11, 0, 2);
      g.fillStyle = bladeGrad(12, L, 6);
      g.beginPath(); g.moveTo(12, -3); g.quadraticCurveTo(L * 0.7, -10, L, -L * 0.25); g.quadraticCurveTo(L * 0.95, -L * 0.05, L * 0.8, 2); g.quadraticCurveTo(L * 0.6, -2, 12, 3); g.closePath(); g.fill();
      g.shadowBlur = 0; g.strokeStyle = T.edge; g.lineWidth = 1.2; g.beginPath(); g.moveTo(14, -3); g.quadraticCurveTo(L * 0.7, -10, L, -L * 0.25); g.stroke();
      if (ti >= 3) { g.fillStyle = `rgba(${T.glow},0.8)`; g.beginPath(); g.arc(L * 0.55, -5, 2, 0, TAU); g.fill(); }
      wings(12, 0.6);
      break;
    }
    case 'whip': {
      grip(-8, 12, 3);
      g.fillStyle = metalGrad(-5, 5); g.beginPath(); g.arc(-9, 0, 4, 0, TAU); g.fill(); gem(-9, 0, 2);
      const len = 30 + (L - 30) * extend, n = 14;
      g.lineCap = 'round';
      let px = 12, py = 0;
      for (let i = 1; i <= n; i++) {
        const k = i / n, x = 12 + len * k, y = Math.sin(time * (extend > 0.5 ? 20 : 4) - k * 6) * (extend > 0.5 ? 8 : 14) * k + (1 - extend) * k * k * 30;
        g.strokeStyle = ti === 5 ? `hsl(${(time * 120 + i * 25) % 360},85%,70%)` : i % 2 ? T.metal : (ti >= 3 ? T.blade[1] : '#3a3060');
        g.lineWidth = 5.5 - k * 3; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y;
      }
      g.shadowBlur = 0; g.fillStyle = T.edge; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 6, py - 4); g.lineTo(px + 6, py); g.lineTo(px - 6, py + 4); g.fill();
      break;
    }
  }
  g.restore();
}

// ---------------- HERO ----------------
const HERO_COL = { armor: '#c9d2de', armor2: '#6a7686', dark: '#2b3446', tabard: '#2a56c8', tabard2: '#1c3c8c', trim: '#ffd36a', cape: '#a01c2c', cape2: '#5a0c16', plume: '#e0303a', skin: '#e8b48a', eyes: '#7af0ff' };
const HERO_COL_ANNA = { armor: '#e4e8f4', armor2: '#7a769a', dark: '#302446', tabard: '#7a2eb0', tabard2: '#4d1878', trim: '#ffd36a', cape: '#c8286c', cape2: '#6a123c', plume: '#f04a8c', hair: '#f0bc4a', hair2: '#b87c20', ribbon: '#f04a8c', skin: '#f4c6a4', eyes: '#9cf4ff' };
function heroArmorLook(id) {
  const isAnna = (id || heroId()) === 'anna';
  const c = Object.assign({}, isAnna ? HERO_COL_ANNA : HERO_COL);
  if (typeof SAVE !== 'undefined' && SAVE && SAVE.crafted) {
    if (SAVE.crafted.hide) { c.cape = isAnna ? '#2e6e58' : '#2f5a2a'; c.cape2 = isAnna ? '#143a2e' : '#16301a'; }
    if (SAVE.crafted.shell) { c.armor = isAnna ? '#c4d8b8' : '#a9c48a'; c.armor2 = isAnna ? '#527456' : '#4a6a3a'; }
  }
  return c;
}
function drawHeroFigure(g, P, id, opts = {}) {
  const isAnna = (id || heroId()) === 'anna';
  const C = heroArmorLook(id), t = opts.time ?? (F ? F.time : performance.now() / 1000);
  const w = P.w, key = opts.weapon || SAVE.equip.weapon, lvl = P.lvl, T = WTIERS[weaponTier(lvl)];
  const moving = !!opts.moving, mag = opts.mag || 0;
  const aimTilt = opts.aimTilt || 0;
  const isFinisher = P.state === 'attack' && P.combo === w.combo - 1 && w.combo > 1;
  const run = moving ? 1 : 0, ph = P.rp || 0;
  const bob = run ? -Math.abs(Math.sin(ph)) * 3.5 : Math.sin(t * 2.2) * 1;
  let lean = run ? 0.12 : 0;
  if (P.state === 'hurt') lean = -0.28;
  if (P.state === 'attack') {
    const T1 = w.wind, T2 = T1 + w.act;
    if (P.t < T1) lean = -(isFinisher ? 0.26 : 0.15) * (P.t / Math.max(T1, 0.01));
    else if (P.t < T2) lean = (isFinisher ? 0.34 : 0.2) * clamp((P.t - T1) / Math.max(w.act, 0.01), 0, 1);
    else lean = (isFinisher ? 0.26 : 0.14) * (1 - clamp((P.t - T2) / Math.max(w.rec, 0.01), 0, 1));
  }
  g.translate(0, bob);
  g.rotate(lean);
  // limb helper (joint chain)
  const limb = (x, y, a1, l1, a2, l2, wdt, col, col2, foot) => {
    const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, fx = kx + Math.sin(a1 + a2) * l2, fy = ky + Math.cos(a1 + a2) * l2;
    g.lineCap = 'round'; g.strokeStyle = col2; g.lineWidth = wdt + 2; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    g.strokeStyle = col; g.lineWidth = wdt; g.beginPath(); g.moveTo(x, y); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(kx, ky, wdt * 0.62, 0, TAU); g.fill();
    if (foot) { g.fillStyle = C.dark; g.beginPath(); g.ellipse(fx + (isAnna ? 2.5 : 3), fy + 1, isAnna ? 5.6 : 6.5, isAnna ? 3.2 : 3.6, 0, 0, TAU); g.fill(); }
    return [fx, fy];
  };
  const legSw = run ? Math.sin(ph) * 0.7 : 0;
  // velocity-driven cape (behind everything)
  const fwdVel = clamp(((P.capeVx || 0) * (P.flipS || 1)) / 260, -1.2, 1.5);
  const vertVel = clamp((P.capeVy || 0) / 260, -1, 1);
  const capeWave = Math.sin(t * 5.2) * 3 + fwdVel * 9 + (P.state === 'attack' ? (isFinisher ? 9 : 5) : 0);
  const capeLift = -vertVel * 5 + Math.abs(fwdVel) * 3;
  const cg = g.createLinearGradient(0, -62, -20, -6); cg.addColorStop(0, C.cape); cg.addColorStop(1, C.cape2);
  g.fillStyle = cg; g.beginPath(); g.moveTo(-6, -64); g.quadraticCurveTo(-18 - capeWave, -40 - capeLift * 0.5, -24 - capeWave * 1.6, -8 - capeLift + Math.sin(t * 7) * 2);
  g.lineTo(-10 - capeWave * 0.8, -6 - capeLift * 0.6 + Math.sin(t * 6 + 1) * 2); g.quadraticCurveTo(-6, -30, 4, -62); g.closePath(); g.fill();
  g.strokeStyle = C.trim; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-24 - capeWave * 1.6, -8 - capeLift + Math.sin(t * 7) * 2); g.lineTo(-10 - capeWave * 0.8, -6 - capeLift * 0.6 + Math.sin(t * 6 + 1) * 2); g.stroke();
  // back leg & back arm (with shield)
  limb(-3, -34, -legSw, 16, Math.max(0, legSw) * 0.8 + 0.1, 16, isAnna ? 6.8 : 8, C.armor2, '#20242c', true);
  let backA = run ? Math.sin(ph) * 0.5 : 0.15 + Math.sin(t * 2) * 0.05;
  if (P.state === 'drink') backA = Math.PI * 0.85;
  else if (P.state === 'attack') backA = isFinisher ? -0.45 : -0.15;
  const [bhx, bhy] = limb(-4, -60, backA, 12, -0.4, 12, isAnna ? 6 : 7, C.armor2, '#20242c');
  if (P.state === 'drink') { g.fillStyle = '#5adf6a'; g.beginPath(); g.ellipse(bhx + 2, bhy - 4, 4, 6, 0.3, 0, TAU); g.fill(); g.fillStyle = '#ddd'; g.fillRect(bhx, bhy - 13, 4, 4); }
  else { // shield
    g.save(); g.translate(bhx - 4, bhy - 6);
    const sg = g.createLinearGradient(-10, 0, 10, 0); sg.addColorStop(0, C.tabard2); sg.addColorStop(1, C.tabard);
    g.fillStyle = sg; g.beginPath(); g.moveTo(-11, -12); g.lineTo(11, -12); g.lineTo(11, 2); g.quadraticCurveTo(0, 16, 0, 18); g.quadraticCurveTo(0, 16, -11, 2); g.closePath(); g.fill();
    g.strokeStyle = C.trim; g.lineWidth = 2; g.stroke(); g.fillStyle = C.trim; g.font = 'bold 13px Georgia'; g.textAlign = 'center'; g.fillText(isAnna ? 'A' : 'M', 0, 3);
    g.restore();
  }
  // front leg
  limb(4, -34, legSw, 16, Math.max(0, -legSw) * 0.8 + 0.1, 16, isAnna ? 7.6 : 9, C.armor, C.armor2, true);
  // torso
  if (isAnna) {
    // Sleek sculpted cuirass + flared violet armored battle-skirt
    const tg = g.createLinearGradient(-10, 0, 12, 0); tg.addColorStop(0, C.armor2); tg.addColorStop(0.45, C.armor); tg.addColorStop(1, C.armor2);
    g.fillStyle = tg;
    g.beginPath();
    g.moveTo(-10, -67); g.lineTo(11, -67);
    g.quadraticCurveTo(12, -54, 8.5, -40);
    g.lineTo(-8, -40);
    g.quadraticCurveTo(-11, -54, -10, -67);
    g.closePath(); g.fill();
    // Subtle chestplate trim & star emblem
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(-5, -65, 8, 2.8);
    g.fillStyle = C.trim; g.beginPath(); g.moveTo(1, -59); g.lineTo(4.2, -53); g.lineTo(1, -47); g.lineTo(-2.2, -53); g.closePath(); g.fill();
    // Flared battle skirt (sways subtly with stride)
    const skSway = legSw * 3;
    const skg = g.createLinearGradient(-12, -41, 14, -20); skg.addColorStop(0, C.tabard2); skg.addColorStop(0.5, C.tabard); skg.addColorStop(1, C.tabard2);
    g.fillStyle = skg;
    g.beginPath();
    g.moveTo(-8.5, -41); g.lineTo(9, -41);
    g.lineTo(15 + skSway * 0.4, -21);
    g.quadraticCurveTo(1, -17, -14 + skSway * 0.4, -21);
    g.closePath(); g.fill();
    // Center royal panel + gold hem
    g.fillStyle = '#9a44d4';
    g.beginPath(); g.moveTo(-3.5, -41); g.lineTo(4.5, -41); g.lineTo(6 + skSway * 0.25, -20); g.lineTo(0.5, -18.5); g.lineTo(-5 + skSway * 0.25, -20); g.closePath(); g.fill();
    g.strokeStyle = C.trim; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-14 + skSway * 0.4, -21); g.quadraticCurveTo(1, -17, 15 + skSway * 0.4, -21); g.stroke();
    // Cinched waist belt & gold star buckle
    g.fillStyle = '#522248'; g.fillRect(-9.5, -42.5, 19.5, 3.6);
    g.fillStyle = C.trim; g.beginPath(); g.arc(0.5, -40.7, 3, 0, TAU); g.fill();
    // Rose collar / scarf clasp
    g.fillStyle = C.cape; g.fillRect(-8, -68, 17, 3.5);
    g.fillStyle = C.trim; g.beginPath(); g.arc(1, -66.2, 2.2, 0, TAU); g.fill();
  } else {
    const tg = g.createLinearGradient(-12, 0, 14, 0); tg.addColorStop(0, C.armor2); tg.addColorStop(0.45, C.armor); tg.addColorStop(1, C.armor2);
    g.fillStyle = tg; roundRect(g, -12, -68, 25, 36, 8); g.fill();
    g.fillStyle = C.tabard; g.beginPath(); g.moveTo(-9, -54); g.lineTo(11, -54); g.lineTo(9, -26); g.lineTo(1, -22); g.lineTo(-7, -26); g.closePath(); g.fill();
    g.strokeStyle = C.trim; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = C.trim; g.beginPath(); g.moveTo(1, -48); g.lineTo(5, -42); g.lineTo(1, -36); g.lineTo(-3, -42); g.closePath(); g.fill();
    g.fillStyle = '#4a3020'; g.fillRect(-12, -36, 25, 4); g.fillStyle = C.trim; g.fillRect(-1, -36.5, 5, 5);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-6, -66, 9, 3);
  }
  // head / helmet
  const hy = -80 + (P.state === 'hurt' ? 2 : 0);
  if (isAnna) {
    // Flowing golden ponytail behind Valkyrie helm (velocity-driven)
    const hairW = capeWave * 0.9, hairL = capeLift * 0.5;
    const hrg = g.createLinearGradient(-4, hy - 8, -26, hy + 12);
    hrg.addColorStop(0, C.hair); hrg.addColorStop(1, C.hair2);
    g.fillStyle = hrg;
    g.beginPath();
    g.moveTo(-6, hy - 6);
    g.quadraticCurveTo(-18 - hairW * 0.6, hy - 10 - hairL, -27 - hairW * 1.15, hy + 5 - hairL + Math.sin(t * 7.5) * 2.5);
    g.quadraticCurveTo(-20 - hairW * 0.8, hy + 13 - hairL * 0.6, -13 - hairW * 0.4, hy + 6);
    g.quadraticCurveTo(-11, hy + 1, -6, hy + 2);
    g.closePath(); g.fill();
    // Ponytail highlight strand & rose ribbon tie
    g.strokeStyle = '#ffe590'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-8, hy - 4); g.quadraticCurveTo(-17 - hairW * 0.5, hy - 6 - hairL * 0.8, -23 - hairW * 0.9, hy + 4 - hairL * 0.8); g.stroke();
    g.fillStyle = C.ribbon; g.beginPath(); g.ellipse(-8.5, hy - 3, 3.2, 4.2, -0.3, 0, TAU); g.fill();
    // Face (open-front Valkyrie helm)
    g.fillStyle = C.skin;
    g.beginPath(); g.arc(2.5, hy - 1, 9.5, -0.4, Math.PI * 0.65); g.lineTo(-4, hy + 7); g.lineTo(-4, hy - 7); g.closePath(); g.fill();
    // Warm rosy cheek & expressive eyes with lashes
    g.fillStyle = 'rgba(240,120,150,0.42)'; g.beginPath(); g.ellipse(6.5, hy + 1.8, 2.2, 1.3, 0, 0, TAU); g.fill();
    g.fillStyle = '#241838'; g.beginPath(); g.ellipse(5.8, hy - 2.2, 1.7, 2.2, 0, 0, TAU); g.ellipse(10.2, hy - 2.2, 1.5, 2.1, 0, 0, TAU); g.fill();
    g.fillStyle = C.eyes; g.beginPath(); g.arc(6.1, hy - 2.6, 0.95, 0, TAU); g.arc(10.4, hy - 2.6, 0.85, 0, TAU); g.fill();
    g.strokeStyle = '#241838'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo(3.8, hy - 4); g.lineTo(7.4, hy - 3.6); g.moveTo(8.6, hy - 3.6); g.lineTo(12, hy - 4.2); g.stroke();
    // Sculpted silver Valkyrie helm dome & cheek guard
    const hg = g.createRadialGradient(-2, hy - 7, 2, 1, hy - 2, 15); hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.4, C.armor); hg.addColorStop(1, C.armor2);
    g.fillStyle = hg;
    g.beginPath();
    g.moveTo(-10, hy + 8); g.lineTo(-11, hy - 4);
    g.quadraticCurveTo(-9, hy - 15, 1.5, hy - 15);
    g.quadraticCurveTo(12, hy - 14.5, 13, hy - 5.5);
    g.lineTo(4, hy - 6.5); g.lineTo(0.5, hy - 2);
    g.lineTo(2, hy + 7.5); g.lineTo(-5, hy + 9);
    g.closePath(); g.fill();
    g.strokeStyle = C.dark; g.lineWidth = 1.1; g.stroke();
    // Golden forehead tiara / diadem crest & star gem
    g.fillStyle = C.trim;
    g.beginPath(); g.moveTo(-1, hy - 7); g.lineTo(7, hy - 15.5); g.lineTo(13, hy - 6.5); g.lineTo(6.5, hy - 9.5); g.closePath(); g.fill();
    g.fillStyle = '#ff6af0'; g.beginPath(); g.arc(7, hy - 10.5, 1.8, 0, TAU); g.fill();
    // Swept Valkyrie temple wing on helm
    g.fillStyle = '#fff9e6';
    g.beginPath(); g.moveTo(-4, hy - 6); g.quadraticCurveTo(-13, hy - 16, -18, hy - 18); g.quadraticCurveTo(-13, hy - 10, -15, hy - 8); g.quadraticCurveTo(-10, hy - 6, -4, hy - 2); g.closePath(); g.fill();
    g.strokeStyle = C.trim; g.lineWidth = 1.1; g.stroke();
  } else {
    // velocity-driven plume
    g.fillStyle = C.plume; g.beginPath(); g.moveTo(-2, hy - 12); g.quadraticCurveTo(-14 - capeWave * 0.6, hy - 22 - capeLift * 0.4, -24 - capeWave * 1.1, hy - 8 - capeLift * 0.5 + Math.sin(t * 8) * 2); g.quadraticCurveTo(-12, hy - 10, -2, hy - 6); g.fill();
    const hg = g.createRadialGradient(-2, hy - 6, 2, 1, hy, 15); hg.addColorStop(0, '#fff'); hg.addColorStop(0.35, C.armor); hg.addColorStop(1, C.armor2);
    g.fillStyle = hg; g.beginPath(); g.moveTo(-11, hy + 9); g.lineTo(-12, hy - 4); g.quadraticCurveTo(-10, hy - 15, 1, hy - 15); g.quadraticCurveTo(13, hy - 14, 13, hy - 2); g.lineTo(12, hy + 9); g.closePath(); g.fill();
    g.strokeStyle = C.dark; g.lineWidth = 1.2; g.stroke();
    g.fillStyle = C.dark; g.fillRect(2, hy - 5, 11, 4.5);                                  // visor slit
    g.fillStyle = C.eyes; g.shadowColor = C.eyes; g.shadowBlur = 6; g.fillRect(6, hy - 4, 2.5, 2.5); g.fillRect(10, hy - 4, 2.5, 2.5); g.shadowBlur = 0;
    g.strokeStyle = C.trim; g.lineWidth = 1.5; g.beginPath(); g.moveTo(1, hy - 15); g.lineTo(1, hy + 9); g.stroke();
  }
  if (typeof SAVE !== 'undefined' && SAVE && SAVE.crafted && SAVE.crafted.crown) {
    g.fillStyle = '#ffd36a'; g.beginPath(); g.moveTo(-9, hy - 13); g.lineTo(-7, hy - 21); g.lineTo(-3, hy - 15); g.lineTo(1, hy - 23); g.lineTo(5, hy - 15); g.lineTo(9, hy - 21); g.lineTo(10, hy - 13); g.closePath(); g.fill();
  }
  // pauldron
  const pg = g.createRadialGradient(3, -64, 1, 4, -62, 10); pg.addColorStop(0, '#fff'); pg.addColorStop(0.4, C.armor); pg.addColorStop(1, C.armor2);
  g.fillStyle = pg; g.beginPath(); g.ellipse(4, -62, isAnna ? 8 : 9, isAnna ? 6 : 7, 0, 0, TAU); g.fill(); g.strokeStyle = C.trim; g.lineWidth = 1.2; g.stroke();
  // weapon arm: angle from straight-down (0) — negative = raised behind, positive = forward
  let armA = run ? -Math.sin(ph) * 0.5 + 0.3 : 0.45 + Math.sin(t * 2) * 0.04, wA = 0.9, ext = 0;
  if (P.state === 'attack') {
    const T1 = w.wind, T2 = T1 + w.act, rec = w.rec * (P.combo === w.combo - 1 ? 1.4 : 1), alt = P.combo % 2 === 1;
    let from = alt ? 2.4 : -0.6, to = alt ? -0.4 : 2.3;              // overhead → low  /  low → high
    if (isFinisher) { from = -1.35; to = 2.65; }                     // dramatic full overhead finisher cleave
    if (key === 'hammer') { from = isFinisher ? -1.6 : -1.2; to = isFinisher ? 2.75 : 2.4; }
    if (key === 'spear' || key === 'whip') { from = isFinisher ? 0.7 : 1.0; to = isFinisher ? 1.95 : 1.6; }
    let k;
    if (P.t < T1) { k = P.t / T1; armA = 0.45 + (from - 0.45) * ease(k) - (key === 'spear' ? 0.0 : 0.25 * k); }
    else if (P.t < T2) { k = (P.t - T1) / w.act; armA = from + (to - from) * ease(k); ext = k; }
    else { k = clamp((P.t - T2) / rec, 0, 1); armA = to + (0.45 - to) * ease(k); ext = 1 - k; }
    armA += aimTilt * 0.6 * (P.flipT || 1);
    wA = 1.57;                                                        // weapon in line with the forearm while swinging
  }
  // compute hand position
  const sx = 5, sy = -60, ua = armA, fa = P.state === 'attack' ? 0.15 : 0.5;
  const ex = sx + Math.sin(ua) * 11, ey = sy + Math.cos(ua) * 11, hx = ex + Math.sin(ua + fa) * 11, hy2 = ey + Math.cos(ua + fa) * 11;
  // weapon (behind the hand)
  g.save(); g.translate(hx, hy2);
  const wAng = (P.state === 'attack' ? Math.PI / 2 - (ua + fa) : Math.PI / 2 - (ua + fa) - wA + 0.9);
  g.rotate(-wAng + (P.state === 'attack' ? 0 : -0.6));
  const vis = key === 'whip' ? w.reach : key === 'spear' ? w.reach * 0.75 + (P.state === 'attack' ? ext * (isFinisher ? 28 : 18) : 0) : w.reach * 0.62 + 10;
  drawWeaponArt(g, key, lvl, vis, t, key === 'whip' ? ext : 0);
  g.restore();
  limb(sx, sy, ua, 11, fa, 11, isAnna ? 6.8 : 8, C.armor, C.armor2);
  g.fillStyle = C.dark; g.beginPath(); g.arc(hx, hy2, isAnna ? 3.8 : 4.2, 0, TAU); g.fill();       // gauntlet
  return { hx, hy2, wAng, vis };
}
function drawPlayer(P) {
  const g = ctx, id = heroId(), isAnna = id === 'anna', C = heroArmorLook(id), t = F.time, w = P.w, key = SAVE.equip.weapon, lvl = P.lvl, T = WTIERS[weaponTier(lvl)];
  const mag = Math.hypot(INPUT.mx, INPUT.my), moving = (P.state === 'free' || P.state === 'drink') && mag > 0.15;
  // Track velocity & state transitions for cape follow-through, roll ghosts, and landing squash
  const dt = clamp(t - (P._lt ?? t), 0.001, 0.05); P._lt = t;
  const vx = P._px != null ? (P.x - P._px) / dt : 0, vy = P._py != null ? (P.y - P._py) / dt : 0;
  P._px = P.x; P._py = P.y;
  P.capeVx = (P.capeVx || 0) + (vx - (P.capeVx || 0)) * Math.min(1, dt * 10);
  P.capeVy = (P.capeVy || 0) + (vy - (P.capeVy || 0)) * Math.min(1, dt * 10);
  if (P._prevState === 'roll' && P.state !== 'roll') {
    P.landT = 0.16;
    for (let i = 0; i < 5; i++) F.fx.push({ x: P.x + rand(-10, 10), y: P.y + 8, vx: rand(-70, 70), vy: rand(-35, 10), life: rand(0.22, 0.35), t: 0, col: 'rgba(200,190,170,0.65)', size: rand(3, 6) });
  }
  P._prevState = P.state;
  P.landT = Math.max(0, (P.landT || 0) - dt);
  if (!P.rollGhosts) P.rollGhosts = [];
  for (let i = P.rollGhosts.length - 1; i >= 0; i--) {
    P.rollGhosts[i].t += dt;
    if (P.rollGhosts[i].t >= P.rollGhosts[i].life) P.rollGhosts.splice(i, 1);
  }
  // facing with a little hysteresis
  const c = Math.cos(P.face); if (c < -0.25) P.flipT = -1; else if (c > 0.25) P.flipT = 1; else if (!P.flipT) P.flipT = 1;
  P.flipS = P.flipS == null ? P.flipT : P.flipS + (P.flipT - P.flipS) * 0.35;
  const prevRp = P.rp || 0;
  P.rp = prevRp + (moving ? mag * 0.24 : 0);
  // Subtle run footstep dust & healing sparkles
  if (P.state === 'free' && moving && Math.floor(prevRp / Math.PI) !== Math.floor(P.rp / Math.PI)) {
    F.fx.push({ x: P.x + rand(-6, 6), y: P.y + 8, vx: -vx * 0.12 + rand(-25, 25), vy: rand(-25, -5), life: 0.28, t: 0, col: 'rgba(195,180,155,0.55)', size: rand(3, 5) });
  }
  if (P.state === 'drink' && Math.random() < 0.35) {
    F.fx.push({ x: P.x + rand(-18, 18), y: P.y - rand(10, 55), vx: rand(-15, 15), vy: rand(-75, -35), life: 0.45, t: 0, col: '#7dff8e', size: rand(2.5, 4.5) });
  }
  const aimTilt = clamp(Math.atan2(Math.sin(P.face), Math.abs(Math.cos(P.face))), -1.0, 1.0);
  const isFinisher = P.state === 'attack' && P.combo === w.combo - 1 && w.combo > 1;
  // Draw roll afterimages behind the player even right after roll finishes
  for (const gh of P.rollGhosts) {
    const fade = (1 - gh.t / gh.life);
    g.save();
    g.translate(gh.x, gh.y - 14);
    g.rotate(gh.ang);
    g.scale(1.22, 0.92);
    g.globalAlpha = fade * 0.32;
    g.fillStyle = isAnna ? '#f490ff' : '#7ce2ff';
    g.beginPath(); g.arc(0, 0, 20, 0, TAU); g.fill();
    g.globalAlpha = fade * 0.45;
    g.strokeStyle = C.trim; g.lineWidth = 2.5;
    g.beginPath(); g.arc(0, 0, 20, gh.spin, gh.spin + 2.2); g.stroke();
    g.restore();
  }
  drawShadow(P.x, P.y + 4, P.r * 0.9, 0.5);
  // slash trail (shows the hit area, in world space)
  if (P.state === 'attack') {
    const T1 = w.wind, T2 = w.wind + w.act, arc = w.arc * RAD * (isFinisher ? 1.15 : 1);
    if (P.t >= T1 && P.t < T2 + (isFinisher ? 0.12 : 0.08)) {
      const side = P.combo % 2 ? -1 : 1, k = clamp((P.t - T1) / w.act, 0, 1), fadeDur = isFinisher ? 0.12 : 0.08;
      const fade = P.t > T2 ? 1 - (P.t - T2) / fadeDur : 1;
      g.save(); g.translate(P.x, P.y - 30); g.rotate(P.face);
      const a1 = -arc / 2 * side, a2 = (-arc / 2 + arc * k) * side, R0 = P.r + w.reach * (isFinisher ? 0.22 : 0.3), R1 = w.reach + P.r + (isFinisher ? 8 : 0);
      for (let i = 0; i < 4; i++) {
        const f = i / 4, rr = R0 + (R1 - R0) * f;
        g.globalAlpha = (0.18 + 0.52 * (1 - f)) * fade;
        g.strokeStyle = isFinisher && i === 0 ? 'rgba(255,215,100,1)' : `rgba(${trailRGB(T, f)},1)`;
        g.lineWidth = (R1 - R0) / 4 + (isFinisher ? 4 : 2);
        g.beginPath(); g.arc(0, 0, rr, Math.min(a1, a2), Math.max(a1, a2)); g.stroke();
      }
      g.globalAlpha = 0.95 * fade; g.strokeStyle = isFinisher ? '#fff6c4' : '#fff'; g.lineWidth = isFinisher ? 4 : 2.5;
      g.beginPath(); g.arc(0, 0, R1, Math.min(a1, a2), Math.max(a1, a2)); g.stroke();
      g.restore();
    }
  }
  g.save();
  g.translate(P.x, P.y + 6);
  if (P.inv > 0 && Math.floor(t * 20) % 2) g.globalAlpha = 0.45;
  // ----- roll: dynamic stretched somersault with i-frame trail -----
  if (P.state === 'roll') {
    const k = clamp(P.t / 0.4, 0, 1), dir = Math.cos(P.rollA) < 0 ? -1 : 1, spin = dir * k * TAU * 1.25;
    P._rollGhostCd = Math.max(0, (P._rollGhostCd || 0) - dt);
    if (P._rollGhostCd <= 0 && k < 0.85) {
      P._rollGhostCd = 0.045;
      P.rollGhosts.push({ x: P.x, y: P.y, ang: P.rollA, spin, life: 0.22, t: 0 });
      if (P.rollGhosts.length > 5) P.rollGhosts.shift();
    }
    const arcY = -Math.sin(k * Math.PI) * 10;
    g.translate(0, -20 + arcY);
    g.rotate(P.rollA);
    g.scale(1.26 - k * 0.14, 0.94 + k * 0.12);
    g.rotate(-P.rollA + spin);
    // swirling cape ribbon around roll
    g.fillStyle = C.cape; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fill();
    g.strokeStyle = C.trim; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 22, 0.2, 2.7); g.stroke();
    if (isAnna) {
      g.strokeStyle = C.hair; g.lineWidth = 3.2; g.beginPath(); g.arc(0, 0, 19, 2.8, 5.2); g.stroke();
    }
    const ag = g.createRadialGradient(-5, -5, 2, 0, 0, 17); ag.addColorStop(0, '#fff'); ag.addColorStop(0.3, C.armor); ag.addColorStop(1, C.armor2);
    g.fillStyle = ag; g.beginPath(); g.arc(0, 0, 15.5, 0, TAU); g.fill();
    g.fillStyle = C.dark; g.fillRect(-2, -10, 12, 4);
    if (P.iframes > 0) {
      g.strokeStyle = isAnna ? 'rgba(255,165,245,0.88)' : 'rgba(150,235,255,0.85)'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.stroke();
    }
    g.restore();
    return;
  }
  if (P.state === 'dead') { g.rotate(-Math.PI / 2 * P.flipT); g.translate(-10 * P.flipT, -6); }
  const landK = P.landT > 0 ? Math.sin((P.landT / 0.16) * Math.PI) : 0;
  g.scale(P.flipS * 1.18 * (1 + landK * 0.14), 1.18 * (1 - landK * 0.12));
  const { hx, hy2, wAng, vis } = drawHeroFigure(g, P, id, { time: t, moving, mag, aimTilt });
  // tier sparkles
  const ti = weaponTier(lvl);
  if (ti >= 2 && Math.random() < 0.08 + ti * 0.05) {
    const wx = P.x + (hx + Math.cos(-wAng) * vis * 0.6) * P.flipS, wy = P.y + 6 + hy2 + Math.sin(-wAng) * vis * 0.6;
    F.fx.push({ x: wx + rand(-8, 8), y: wy + rand(-8, 8), vx: rand(-20, 20), vy: rand(-60, -10), life: 0.6, t: 0, col: ti === 5 ? `rgb(${hslToRgb(Math.random() * 360, 90, 75)})` : `rgb(${T.glow})`, size: ti >= 4 ? 2.6 : 2 });
  }
  g.restore();
}
// live animated hero portrait canvas for the character selection screen
function drawHeroPreview(canvas, id, time) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth || 180, h = canvas.clientHeight || 200;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  const isAnna = id === 'anna';
  const t = time ?? performance.now() / 1000;
  // Soft radial pedestal glow
  const cx = w * 0.48, cy = h * 0.84;
  const aura = g.createRadialGradient(cx, cy - h * 0.34, 8, cx, cy - h * 0.34, w * 0.48);
  aura.addColorStop(0, isAnna ? 'rgba(210,110,255,0.28)' : 'rgba(90,150,255,0.26)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = aura; g.fillRect(0, 0, w, h);
  // Ground shadow
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath(); g.ellipse(cx, cy + 4, 38, 10, 0, 0, TAU); g.fill();
  const key = (typeof SAVE !== 'undefined' && SAVE && SAVE.equip && SAVE.equip.weapon) || 'twig';
  const lvl = (typeof SAVE !== 'undefined' && SAVE && SAVE.wlvl && SAVE.wlvl[key]) || 0;
  const dummyP = { state: 'free', w: WEAPONS[key], lvl, combo: 0, t: 0, rp: 0, flipS: 1, flipT: 1, capeVx: 40 + Math.sin(t * 2.1) * 20, capeVy: 0 };
  g.save();
  g.translate(cx, cy);
  const sc = Math.min(w / 128, h / 142);
  g.scale(sc, sc);
  drawHeroFigure(g, dummyP, id, { time: t, weapon: key, moving: false });
  g.restore();
}
// small canvas preview for the forge
function weaponPreview(key, lvl, w = 150, h = 54) {
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; c.style.width = w + 'px'; c.style.height = h + 'px';
  const g = c.getContext('2d'); g.scale(2, 2); g.translate(14, h / 2 + (key === 'hooks' ? 10 : 0));
  drawWeaponArt(g, key, lvl, key === 'whip' ? w - 24 : w - 30, performance.now() / 1000, key === 'whip' ? 1 : 0);
  return c;
}
