import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import {
  ASSETS,
  CATALOG_ITEMS,
  CatalogCategory,
  CatalogItem,
  CONTACT_INFO,
  DeliveryOption,
  FINISH_OPTIONS,
  FinishId,
  PaymentMethod,
  SHOWCASE_STAGES,
  SUPPORTED_BRANDS,
  TESTIMONIALS,
} from './data/catalog';
import {
  addItemToCart,
  buildWhatsAppOrderUrl,
  calculateCartSummary,
  CartItem,
  updateCartItemQty,
} from './utils/shopLogic';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { LiveAuctionsSection } from './components/LiveAuctionsSection';
import { OrderConfigurator } from './components/OrderConfigurator';
import { CartDrawer } from './components/CartDrawer';
import { ResilientImage } from './components/ResilientImage';

gsap.registerPlugin(ScrollTrigger);

const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  taller: 'Taller Luthería',
  guitarras: 'Guitarras y Bajos',
  repuestos: 'Repuestos',
};

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [finish, setFinish] = useState<FinishId>('sunburst');
  const [selectedCategory, setSelectedCategory] =
    useState<CatalogCategory>('taller');
  const [selectedItem, setSelectedItem] = useState<CatalogItem>(
    CATALOG_ITEMS[0]
  );
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [deliveryOption, setDeliveryOption] =
    useState<DeliveryOption>('ciudad');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Yappy');
  const [notes, setNotes] = useState<string>('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState<boolean>(false);
  const [lastOrderSnapshot, setLastOrderSnapshot] = useState<{
    whatsappUrl: string;
    total: number;
    itemCount: number;
  } | null>(null);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.0,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 11;
      targetRotX = -ny * 8;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(
            2
          )}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(
            -curRotY * 1.4
          ).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=260%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 24,
          scale: 0.97,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 100);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const handleSelectCategory = (cat: CatalogCategory) => {
    setSelectedCategory(cat);
    const firstInCategory = CATALOG_ITEMS.find((i) => i.category === cat);
    if (firstInCategory) {
      setSelectedItem(firstInCategory);
    }
  };

  const jumpToConfigurator = (cat: CatalogCategory, itemId?: string) => {
    setSelectedCategory(cat);
    const target = itemId
      ? CATALOG_ITEMS.find((i) => i.id === itemId)
      : CATALOG_ITEMS.find((i) => i.category === cat);
    if (target) {
      setSelectedItem(target);
    }
    const orderEl = document.getElementById('order');
    orderEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddToCart = () => {
    setOrderConfirmed(false);
    setCart((prev) =>
      addItemToCart(prev, {
        itemId: selectedItem.id,
        name: selectedItem.name,
        categoryLabel: CATEGORY_LABELS[selectedItem.category],
        finish: selectedItem.supportsFinish ? finish : null,
        price: selectedItem.price,
      })
    );
    setDrawerOpen(true);
  };

  const handleUpdateQty = (idx: number, delta: number) => {
    setCart((prev) => updateCartItemQty(prev, idx, delta));
  };

  const handleConfirmOrder = () => {
    if (cart.length === 0) return;
    const summary = calculateCartSummary(cart, deliveryOption, appliedPromoCode);
    const whatsappUrl = buildWhatsAppOrderUrl({
      cart,
      deliveryOption,
      paymentMethod,
      notes,
      appliedPromoCode,
    });
    setLastOrderSnapshot({
      whatsappUrl,
      total: summary.total,
      itemCount: summary.totalQty,
    });
    setOrderConfirmed(true);
    setCart([]);
  };

  const cartSummary = calculateCartSummary(cart, deliveryOption, appliedPromoCode);

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a
            href="#hero"
            className="brand-lockup"
            aria-label="Luthier Arcia Inicio"
          >
            <svg
              className="brand-mark"
              width="22"
              height="22"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M14 2.5V25.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M9.5 6.5H18.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M8.5 18.5C8.5 15.2 10.9 13 14 13C17.1 13 19.5 15.2 19.5 18.5C19.5 22 17.1 24.5 14 24.5C10.9 24.5 8.5 22 8.5 18.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
            <span className="brand-wordmark">Luthier Arcia</span>
          </a>

          <nav className="header-nav-links" aria-label="Navegación principal">
            <a href="#showcase" className="nav-link">
              Taller
            </a>
            <a href="#restauracion" className="nav-link">
              Restauración
            </a>
            <a href="#oficio" className="nav-link">
              Oficio
            </a>
            <a href="#subastas" className="nav-link">
              Subastas
            </a>
            <a href="#order" className="nav-link">
              Catálogo
            </a>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-btn theme-toggle"
              id="theme-toggle"
              aria-label={
                theme === 'light'
                  ? 'Cambiar a modo oscuro'
                  : 'Cambiar a modo claro'
              }
              title="Cambiar tema claro u oscuro"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              <svg
                id="theme-icon-sun"
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="128"
                  cy="128"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="18"
                />
                <line
                  x1="128"
                  y1="24"
                  x2="128"
                  y2="44"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="128"
                  y1="212"
                  x2="128"
                  y2="232"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="24"
                  y1="128"
                  x2="44"
                  y2="128"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="212"
                  y1="128"
                  x2="232"
                  y2="128"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="54"
                  y1="54"
                  x2="68"
                  y2="68"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="188"
                  y1="188"
                  x2="202"
                  y2="202"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="54"
                  y1="202"
                  x2="68"
                  y2="188"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
                <line
                  x1="188"
                  y1="68"
                  x2="202"
                  y2="54"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                id="theme-icon-moon"
                width="18"
                height="18"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                  stroke="currentColor"
                  strokeWidth="18"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="bag-btn-primary"
              id="bag-trigger"
              aria-label={`Abrir carrito (${cartSummary.totalQty} artículos)`}
              onClick={() => setDrawerOpen(true)}
            >
              <span>Carrito</span>
              <span className="bag-count-inline" id="bag-count">
                {cartSummary.totalQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* SECTION 1: Asymmetric Split 3D Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            data-testid="hero-webgl-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="hero-kicker">
                Taller y Tienda Oficial · {CONTACT_INFO.city} ·{' '}
                {CONTACT_INFO.luthierName}
              </p>
              <h1 className="hero-title">Sonido calibrado al milímetro.</h1>
              <p className="hero-sub">
                Luthería de precisión, mantenimiento integral 360° y venta de
                guitarras certificadas listas para el escenario. Delivery gratis
                en Ciudad de Panamá desde $15.
              </p>

              <div className="hero-actions">
                <a href="#order" className="btn btn-primary magnetic-btn">
                  Configurar Pedido
                </a>
                <a href="#showcase" className="btn btn-ghost">
                  Explorar el Taller
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>

              <div className="hero-footnote">
                <span>Calibración desde $15</span>
                <span aria-hidden="true">·</span>
                <span>Paquete 360° $50</span>
                <span aria-hidden="true">·</span>
                <span>Yappy, Tarjeta y Efectivo</span>
              </div>
            </div>

            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="guitar-tilt-wrap"
                ref={tiltWrapRef}
                id="guitar-tilt-wrap"
              >
                <div className="guitar-specimen-card">
                  <ResilientImage
                    src={ASSETS.heroGuitar}
                    alt="Guitarra eléctrica Sunburst calibrada en el taller Luthier Arcia"
                    className="guitar-hero-img"
                    id="hero-guitar-img"
                    data-finish={finish}
                    fallbackTitle="Luthier Arcia · Guitarra Calibrada"
                  />
                  <div className="specimen-rim" aria-hidden="true" />
                </div>
              </div>
              <div
                className="guitar-shadow"
                ref={shadowRef}
                aria-hidden="true"
              />

              <div
                className="hero-swatches"
                role="radiogroup"
                aria-label="Seleccionar acabado de guitarra"
              >
                {FINISH_OPTIONS.map((opt) => {
                  const isActive = finish === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      className={`swatch-btn${isActive ? ' is-active' : ''}`}
                      data-finish={opt.id}
                      aria-checked={isActive}
                      aria-label={`Acabado ${opt.name}`}
                      onClick={() => setFinish(opt.id)}
                    >
                      <span
                        className="swatch-dot"
                        style={{ background: opt.swatch }}
                      />
                      <span className="swatch-label">{opt.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Pinned 4-Chapter Workshop Showcase */}
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.id}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <ResilientImage
                    src={stage.src}
                    alt={stage.alt}
                    className={`showcase-img${i === 0 ? ' img-portrait-top' : ''}`}
                    fallbackTitle={stage.title}
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${
                  captionBlur ? ' is-blurring' : ''
                }`}
                id="showcase-caption"
              >
                <span className="caption-chapter">
                  {SHOWCASE_STAGES[activeStage].chapter}
                </span>
                <h2 className="caption-title" id="caption-title">
                  {SHOWCASE_STAGES[activeStage].title}
                </h2>
                <p className="caption-sub" id="caption-sub">
                  {SHOWCASE_STAGES[activeStage].sub}
                </p>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Capítulos del taller"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.id}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`Capítulo ${i + 1}: ${stage.title}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Interactive Before/After Fretboard Restoration Slider */}
        <BeforeAfterSlider />

        {/* SECTION 4: Asymmetric 3-Tile Editorial Bento + Verified Musicians */}
        <section id="oficio" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <p className="eyebrow-text">
                Oficio y Precisión · {CONTACT_INFO.city}
              </p>
              <h2 className="section-title">Hecho para sonar perfecto.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <ResilientImage
                  src={ASSETS.benchCalibration}
                  alt="José Arcia en su banco de trabajo realizando mantenimiento integral 360"
                  className="bento-img img-portrait-top"
                  fallbackTitle="Mantenimiento Integral 360°"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Mantenimiento Integral 360°</h3>
                  <p className="bento-sub">
                    Calibración completa, limpieza electrónica sin ruidos,
                    pulido e hidratación de diapasón por $50 con delivery
                    gratis.
                  </p>
                  <button
                    type="button"
                    className="bento-link-btn"
                    onClick={() =>
                      jumpToConfigurator('taller', 'taller-integral-360')
                    }
                  >
                    Reservar servicio ($50) →
                  </button>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <ResilientImage
                  src={ASSETS.mirrorPolish}
                  alt="Guitarra certificada con acabado brillante lista para tocar"
                  className="bento-img"
                  fallbackTitle="Guitarras Certificadas"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Guitarras Certificadas</h3>
                  <p className="bento-sub">
                    Nuevas y seminuevas ajustadas en banco desde $215.
                  </p>
                  <button
                    type="button"
                    className="bento-link-btn"
                    onClick={() =>
                      jumpToConfigurator('guitarras', 'guitarra-strat-hss')
                    }
                  >
                    Ver instrumentos →
                  </button>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  data-testid="guitar-wireframe-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">±0.1 mm</h3>
                    <p className="bento-sub">
                      Tolerancia de acción y quintaje
                    </p>
                  </div>
                  <span className="spec-meta-mono">Panamá · Banco Oficial</span>
                </div>
              </article>
            </div>

            {/* Adjacent Social Proof & Supported Brands */}
            <div className="proof-block">
              <div className="brands-row" aria-label="Marcas que calibramos">
                <span className="brands-label">
                  Calibramos todas las marcas
                </span>
                <div className="brands-list">
                  {SUPPORTED_BRANDS.map((brand) => (
                    <span key={brand} className="brand-name-item">
                      {brand}
                    </span>
                  ))}
                </div>
              </div>

              <div className="testimonials-grid">
                {TESTIMONIALS.map((item) => (
                  <article key={item.id} className="testimonial-card">
                    <p className="testimonial-quote">«{item.quote}»</p>
                    <div className="testimonial-meta">
                      <span className="testimonial-author">{item.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.instrument}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.service}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: Subastas en Vivo Blindadas & José Arcia Workshop */}
        <LiveAuctionsSection />

        {/* SECTION 6: Interactive Catalog & Workshop Configurator */}
        <OrderConfigurator
          selectedCategory={selectedCategory}
          selectedItem={selectedItem}
          finish={finish}
          onSelectCategory={handleSelectCategory}
          onSelectItem={setSelectedItem}
          onSelectFinish={setFinish}
          onAddToCart={handleAddToCart}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">{CONTACT_INFO.brandName}</span>
          <div className="footer-meta-links">
            <span>
              {CONTACT_INFO.city} · {CONTACT_INFO.hours}
            </span>
            <span aria-hidden="true">·</span>
            <a
              href={`https://wa.me/${CONTACT_INFO.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              WhatsApp {CONTACT_INFO.whatsappDisplay}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={CONTACT_INFO.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              {CONTACT_INFO.instagramHandle}
            </a>
          </div>
          <span className="footer-copy">© 2026 Luthier Arcia</span>
        </div>
      </footer>

      <CartDrawer
        open={drawerOpen}
        cart={cart}
        deliveryOption={deliveryOption}
        paymentMethod={paymentMethod}
        notes={notes}
        appliedPromoCode={appliedPromoCode}
        orderConfirmed={orderConfirmed}
        lastOrderSnapshot={lastOrderSnapshot}
        onClose={() => setDrawerOpen(false)}
        onUpdateQty={handleUpdateQty}
        onChangeDelivery={setDeliveryOption}
        onChangePayment={setPaymentMethod}
        onChangeNotes={setNotes}
        onApplyPromo={setAppliedPromoCode}
        onConfirmOrder={handleConfirmOrder}
        onResetConfirmation={() => setOrderConfirmed(false)}
      />
    </>
  );
}
