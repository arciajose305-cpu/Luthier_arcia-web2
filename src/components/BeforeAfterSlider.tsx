import { useRef, useState } from 'react';
import { ASSETS } from '../data/catalog';
import { clampPercentage } from '../utils/shopLogic';
import { ResilientImage } from './ResilientImage';

export function BeforeAfterSlider() {
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);

  const updateSplit = (pct: number, animate: boolean) => {
    setSplitAnimate(animate);
    setSplitPct(clampPercentage(pct));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section id="restauracion" className="thermal-section">
      <div className="container thermal-grid">
        <div
          className="comparison-wrap"
          id="comparison-wrap"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="comparison-layer comparison-after">
            <ResilientImage
              src={ASSETS.fretboardAfter}
              alt="Diapasón restaurado en Luthier Arcia con madera hidratada, trastes pulidos a espejo y cuerdas nuevas"
              className="comparison-img"
              fallbackTitle="Después — Mantenimiento 360°"
            />
            <span className="comparison-corner comparison-corner-right">
              Después · 360°
            </span>
          </div>

          <div
            className="comparison-layer comparison-before"
            id="comparison-before"
            style={{
              clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
              transition: splitAnimate
                ? 'clip-path 380ms var(--ease-out)'
                : 'none',
            }}
          >
            <ResilientImage
              src={ASSETS.fretboardBefore}
              alt="Diapasón antes del taller con trastes oxidados, madera reseca y suciedad acumulada"
              className="comparison-img"
              fallbackTitle="Antes del Taller"
            />
            <span className="comparison-corner comparison-corner-left">
              Antes del taller
            </span>
          </div>

          <div
            className={`comparison-handle${
              splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
            }`}
            id="comparison-handle"
            role="slider"
            tabIndex={0}
            aria-label="Comparar antes y después del mantenimiento en taller"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(splitPct)}
            style={{
              left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
              transition: splitAnimate
                ? 'left 380ms var(--ease-out)'
                : 'none',
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') updateSplit(splitPct - 10, true);
              if (e.key === 'ArrowRight') updateSplit(splitPct + 10, true);
            }}
          >
            <div className="handle-line" />
            <div className="handle-knob">
              <svg
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <polyline
                  points="176 144 208 176 176 208"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="48"
                  y1="176"
                  x2="208"
                  y2="176"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <polyline
                  points="80 112 48 80 80 48"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="208"
                  y1="80"
                  x2="48"
                  y2="80"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="thermal-copy">
          <p className="eyebrow-text">Antes y Después · Mantenimiento Integral 360°</p>
          <h2 className="section-title">De trastes opacos a tacto de escenario.</h2>
          <p className="section-sub">
            Desliza el comparador para ver el cambio real de nuestro paquete insignia
            de $50: hidratación profunda de diapasón, pulido espejo de trastes,
            electrónica sin ruidos y calibración al milímetro.
          </p>

          <div
            className="segmented-control"
            role="tablist"
            aria-label="Vista de comparación"
          >
            <button
              type="button"
              role="tab"
              className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
              aria-selected={splitPct >= 98}
              onClick={() => updateSplit(100, true)}
            >
              Antes del Taller
            </button>
            <button
              type="button"
              role="tab"
              className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
              aria-selected={splitPct <= 2}
              onClick={() => updateSplit(0, true)}
            >
              Después 360°
            </button>
          </div>

          <div className="thermal-metrics">
            <div className="metric-item">
              <span className="metric-value">24–48 h</span>
              <span className="metric-label">Entrega en taller</span>
            </div>
            <div className="metric-item">
              <span className="metric-value">7 días</span>
              <span className="metric-label">Garantía directa</span>
            </div>
            <div className="metric-item">
              <span className="metric-value">4.8 ★</span>
              <span className="metric-label">Músicos en Panamá</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
