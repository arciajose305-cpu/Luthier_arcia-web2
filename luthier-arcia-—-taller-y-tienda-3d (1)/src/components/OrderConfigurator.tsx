import {
  ASSETS,
  CATALOG_ITEMS,
  CatalogCategory,
  CatalogItem,
  FINISH_OPTIONS,
  FinishId,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface OrderConfiguratorProps {
  selectedCategory: CatalogCategory;
  selectedItem: CatalogItem;
  finish: FinishId;
  onSelectCategory: (cat: CatalogCategory) => void;
  onSelectItem: (item: CatalogItem) => void;
  onSelectFinish: (finish: FinishId) => void;
  onAddToCart: () => void;
}

const CATEGORY_TABS: { id: CatalogCategory; label: string }[] = [
  { id: 'taller', label: 'Taller Luthería' },
  { id: 'guitarras', label: 'Guitarras y Bajos' },
  { id: 'repuestos', label: 'Repuestos ($5)' },
];

export function OrderConfigurator({
  selectedCategory,
  selectedItem,
  finish,
  onSelectCategory,
  onSelectItem,
  onSelectFinish,
  onAddToCart,
}: OrderConfiguratorProps) {
  const categoryItems = CATALOG_ITEMS.filter(
    (item) => item.category === selectedCategory
  );

  const previewSrc =
    selectedCategory === 'taller'
      ? selectedItem.id === 'taller-pulido-espejo' ||
        selectedItem.id === 'taller-pulido-basico'
        ? ASSETS.mirrorPolish
        : ASSETS.benchCalibration
      : selectedCategory === 'repuestos'
        ? ASSETS.electronicsCraft
        : ASSETS.heroGuitar;

  const isPortraitGuitar = selectedCategory === 'guitarras';

  return (
    <section id="order" className="order-section">
      <div className="container order-grid">
        <div className="order-preview" id="order-preview">
          <div className="order-plinth" aria-hidden="true" />
          <div
            className={`order-media-frame${
              isPortraitGuitar ? ' is-portrait' : ' is-landscape'
            }`}
            style={{ transform: `scale(${selectedItem.scale})` }}
          >
            <ResilientImage
              src={previewSrc}
              alt={`Vista previa de ${selectedItem.name}`}
              className="order-preview-img"
              id="order-flask-img"
              data-finish={selectedItem.supportsFinish ? finish : 'sunburst'}
              fallbackTitle={selectedItem.shortName}
            />
          </div>
          <div className="order-preview-caption">
            <span>{selectedItem.code}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedItem.conditionLabel}</span>
          </div>
        </div>

        <div className="order-panel">
          <div
            className="category-tabs"
            role="tablist"
            aria-label="Categorías de Luthier Arcia"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`category-tab-btn${isActive ? ' is-active' : ''}`}
                  onClick={() => onSelectCategory(tab.id)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <h2 className="section-title order-title">{selectedItem.name}</h2>

          <div className="order-price-row">
            <p className="order-price" id="order-price">
              ${selectedItem.price}
            </p>
            {selectedItem.compareAtPrice && (
              <span className="order-compare-price">
                ${selectedItem.compareAtPrice}
              </span>
            )}
            <span className="order-meta-inline">
              · {selectedItem.turnaround}
            </span>
          </div>

          <p className="order-summary">{selectedItem.summary}</p>

          <div className="config-group">
            <span className="config-label">
              {selectedCategory === 'taller'
                ? 'Elige tu servicio de taller'
                : selectedCategory === 'guitarras'
                  ? 'Instrumento disponible en stock'
                  : 'Componente en stock'}
            </span>
            <div className="option-row" id="order-item-row">
              {categoryItems.map((item) => {
                const isActive = selectedItem.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`option-choice${isActive ? ' is-active' : ''}`}
                    aria-pressed={isActive}
                    onClick={() => onSelectItem(item)}
                  >
                    <span>{item.shortName}</span>
                    <span className="option-price-num">${item.price}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedItem.supportsFinish && (
            <div className="config-group">
              <span className="config-label">Acabado de referencia</span>
              <div className="option-row" id="order-finish-row">
                {FINISH_OPTIONS.map((opt) => {
                  const isActive = finish === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`option-choice${isActive ? ' is-active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => onSelectFinish(opt.id)}
                    >
                      <span
                        className="dot"
                        style={{ background: opt.swatch }}
                      />
                      <span>{opt.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="spec-list">
            {selectedItem.specs.map((spec) => (
              <div key={spec.label} className="spec-row">
                <span className="spec-key">{spec.label}</span>
                <span className="spec-val">{spec.value}</span>
              </div>
            ))}
            <div className="spec-row">
              <span className="spec-key">Medios de pago</span>
              <span className="spec-val">Yappy · Tarjeta · Efectivo</span>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-full magnetic-btn"
            id="add-to-bag-btn"
            onClick={onAddToCart}
          >
            <span className="btn-label" id="add-to-bag-label">
              Añadir al Carrito — ${selectedItem.price}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
