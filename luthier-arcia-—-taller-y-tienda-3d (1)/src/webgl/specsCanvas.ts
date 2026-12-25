// Interactive 3D Rotating Architectural Guitar Body & Neck Wireframe
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phase = 0.25;
  const baseSpeed = 0.011;
  let hoverBoost = 0;
  let rafId = 0;
  let frameCount = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.018;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Classic acoustic/electric silhouette: lower bout, sculpted waist, upper bout, neck, headstock
  const bodyProfile = [
    { y: -0.92, w: 0.42, d: 0.14 },
    { y: -0.74, w: 0.76, d: 0.16 },
    { y: -0.48, w: 0.80, d: 0.16 },
    { y: -0.18, w: 0.46, d: 0.15 }, // waist
    { y: 0.08, w: 0.62, d: 0.15 }, // upper bout
    { y: 0.30, w: 0.48, d: 0.13 },
    { y: 0.42, w: 0.15, d: 0.09 }, // neck heel
    { y: 0.72, w: 0.11, d: 0.055 }, // fretboard mid
    { y: 0.96, w: 0.10, d: 0.05 }, // nut
    { y: 1.12, w: 0.18, d: 0.045 }, // headstock
  ];

  const draw = () => {
    frameCount += 1;
    if (frameCount === 1 || frameCount % 20 === 0) {
      resize();
    }
    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) {
      rafId = requestAnimationFrame(draw);
      return;
    }
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const strokeMain = isDark
      ? 'rgba(244, 240, 232, 0.25)'
      : 'rgba(20, 18, 15, 0.20)';
    const strokeAccent = isDark
      ? 'rgba(204, 162, 74, 0.9)'
      : 'rgba(143, 101, 29, 0.85)';

    // Position cleanly in upper-right clear of bottom typography
    const cx = w * 0.73;
    const cy = h * 0.43;
    const scaleY = Math.min(w, h) * 0.34;
    const scaleX = scaleY * 0.88;

    if (!prefersReduced) {
      phase += baseSpeed + hoverBoost;
    }

    // Gentle 3/4 sculptural yaw oscillation (-38deg to +38deg) so the guitar silhouette stays unmistakably recognizable
    const yaw = Math.sin(phase) * 0.62;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    // Slight diagonal tilt in the screen plane for editorial poise
    const roll = 0.24;
    const cosR = Math.cos(roll);
    const sinR = Math.sin(roll);

    const project = (x3: number, y3: number, z3: number) => {
      const rx = x3 * cosY - z3 * sinY;
      const rz = x3 * sinY + z3 * cosY;
      const py = y3 - rz * 0.18;
      const tx = rx * cosR - py * sinR;
      const ty = rx * sinR + py * cosR;
      return {
        x: cx + tx * scaleX,
        y: cy - ty * scaleY,
      };
    };

    ctx.lineWidth = Math.max(1.2, w / 440);

    // Contour ribs along body and neck
    for (let i = 0; i < bodyProfile.length; i++) {
      const slice = bodyProfile[i];
      ctx.beginPath();
      ctx.strokeStyle = i === 3 || i === 6 ? strokeAccent : strokeMain;
      const segments = 26;
      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        const x3 = Math.cos(theta) * slice.w;
        const z3 = Math.sin(theta) * slice.d;
        const pt = project(x3, slice.y, z3);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Longitudinal silhouette splines
    const meridians = 8;
    for (let m = 0; m < meridians; m++) {
      const theta = (m / meridians) * Math.PI * 2;
      const cT = Math.cos(theta);
      const sT = Math.sin(theta);

      ctx.beginPath();
      ctx.strokeStyle = m % 4 === 0 ? strokeAccent : strokeMain;
      for (let i = 0; i < bodyProfile.length; i++) {
        const slice = bodyProfile[i];
        const pt = project(cT * slice.w, slice.y, sT * slice.d);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Six taut tensioned strings
    for (let s = 0; s < 6; s++) {
      const sx = -0.068 + (s / 5) * 0.136;
      const pStart = project(sx, -0.54, 0.165);
      const pEnd = project(sx, 0.96, 0.055);
      ctx.beginPath();
      ctx.strokeStyle = strokeAccent;
      ctx.globalAlpha = 0.62;
      ctx.moveTo(pStart.x, pStart.y);
      ctx.lineTo(pEnd.x, pEnd.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Soundhole rosette ring
    ctx.beginPath();
    ctx.strokeStyle = strokeAccent;
    const rosetteSegs = 28;
    for (let s = 0; s <= rosetteSegs; s++) {
      const theta = (s / rosetteSegs) * Math.PI * 2;
      const pt = project(
        Math.cos(theta) * 0.21,
        -0.06 + Math.sin(theta) * 0.21,
        0.155
      );
      if (s === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
