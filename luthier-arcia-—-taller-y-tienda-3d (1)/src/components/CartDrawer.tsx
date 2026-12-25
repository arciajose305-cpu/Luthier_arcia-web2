import { useState } from 'react';
import {
  ASSETS,
  CONTACT_INFO,
  DeliveryOption,
  FINISH_BY_ID,
  PaymentMethod,
  PROMO_CODE_FIRST_ORDER,
} from '../data/catalog';
import {
  buildWhatsAppOrderUrl,
  calculateCartSummary,
  CartItem,
  formatCurrency,
  isValidPromoCode,
} from '../utils/shopLogic';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  deliveryOption: DeliveryOption;
  paymentMethod: PaymentMethod;
  notes: string;
  appliedPromoCode: string | null;
  orderConfirmed: boolean;
  lastOrderSnapshot: {
    whatsappUrl: string;
    total: number;
    itemCount: number;
  } | null;
  onClose: () => void;
  onUpdateQty: (idx: number, delta: number) => void;
  onChangeDelivery: (option: DeliveryOption) => void;
  onChangePayment: (method: PaymentMethod) => void;
  onChangeNotes: (notes: string) => void;
  onApplyPromo: (code: string | null) => void;
  onConfirmOrder: () => void;
  onResetConfirmation: () => void;
}

const DELIVERY_CHOICES: { id: DeliveryOption; label: string }[] = [
  { id: 'ciudad', label: 'Ciudad de Panamá (Gratis desde $15)' },
  { id: 'interior', label: 'Panamá Oeste / Interior' },
  { id: 'taller', label: 'Retiro personal en taller (Previa cita)' },
];

const PAYMENT_CHOICES: PaymentMethod[] = ['Yappy', 'Tarjeta', 'Efectivo'];

export function CartDrawer({
  open,
  cart,
  deliveryOption,
  paymentMethod,
  notes,
  appliedPromoCode,
  orderConfirmed,
  lastOrderSnapshot,
  onClose,
  onUpdateQty,
  onChangeDelivery,
  onChangePayment,
  onChangeNotes,
  onApplyPromo,
  onConfirmOrder,
  onResetConfirmation,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState<string>('');
  const [promoError, setPromoError] = useState<string | null>(null);

  const summary = calculateCartSummary(cart, deliveryOption, appliedPromoCode);
  const progressPct = Math.min(
    100,
    Math.round((summary.subtotal / CONTACT_INFO.freeDeliveryMin) * 100)
  );
  const liveWhatsAppUrl = buildWhatsAppOrderUrl({
    cart,
    deliveryOption,
    paymentMethod,
    notes,
    appliedPromoCode,
  });

  const handlePromoSubmit = () => {
    const trimmed = promoInput.trim();
    if (!trimmed) {
      setPromoError('Ingresa un código promocional.');
      return;
    }
    if (!isValidPromoCode(trimmed)) {
      setPromoError(`Código no válido. Prueba con ${PROMO_CODE_FIRST_ORDER}.`);
      return;
    }
    setPromoError(null);
    onApplyPromo(PROMO_CODE_FIRST_ORDER);
    setPromoInput('');
  };

  return (
    <>
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!open}
        onClick={onClose}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!open}
      >
        <div className="drawer-header">
          <div>
            <h2 id="drawer-title" className="drawer-title">
              Tu Carrito Luthier Arcia
            </h2>
            <p className="drawer-subtitle">
              Garantía directa por {CONTACT_INFO.luthierName}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Cerrar carrito"
            onClick={onClose}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          {orderConfirmed && lastOrderSnapshot ? (
            <div className="drawer-confirmed" id="drawer-confirmed">
              <p className="confirmed-kicker">Pedido registrado</p>
              <h3 className="confirmed-heading">
                Listo para coordinar con José Arcia
              </h3>
              <p className="confirmed-copy">
                Resumen guardado: {lastOrderSnapshot.itemCount}{' '}
                {lastOrderSnapshot.itemCount === 1 ? 'artículo' : 'artículos'} por{' '}
                <strong>{formatCurrency(lastOrderSnapshot.total)}</strong>. No
                pagas por adelantado aquí; confirma tu horario de taller o
                delivery directo por WhatsApp.
              </p>
              <div className="confirmed-actions">
                <a
                  href={lastOrderSnapshot.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-full"
                >
                  Enviar por WhatsApp ({CONTACT_INFO.whatsappDisplay})
                </a>
                <button
                  type="button"
                  className="btn btn-ghost btn-full"
                  onClick={() => {
                    onResetConfirmation();
                    onClose();
                  }}
                >
                  Seguir explorando
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="drawer-empty" id="drawer-empty">
              <p className="drawer-empty-title">Tu carrito está vacío.</p>
              <p className="drawer-empty-sub">
                Suma $15 o más (desde una calibración) y obtén delivery gratis en
                Ciudad de Panamá. Usa <strong>{PROMO_CODE_FIRST_ORDER}</strong>{' '}
                para 10 % de descuento en tu primera compra.
              </p>
              <a
                href="#order"
                className="btn btn-primary btn-sm"
                id="drawer-empty-cta"
                onClick={onClose}
              >
                Ver Taller y Catálogo
              </a>
            </div>
          ) : (
            <div className="drawer-items" id="drawer-items">
              <div className="delivery-meter">
                <div className="delivery-meter-row">
                  <span>Delivery Ciudad de Panamá</span>
                  <span className="delivery-meter-status">
                    {summary.qualifiesForFreeDelivery
                      ? 'Gratis desbloqueado'
                      : `Faltan $${summary.amountToFreeDelivery}`}
                  </span>
                </div>
                <div className="delivery-bar-track" aria-hidden="true">
                  <div
                    className="delivery-bar-fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {cart.map((item, idx) => (
                <div
                  key={`${item.itemId}-${item.finish ?? 'std'}`}
                  className="bag-item"
                >
                  <ResilientImage
                    src={ASSETS.heroGuitar}
                    alt={item.name}
                    className="bag-item-thumb"
                    data-finish={item.finish ?? 'sunburst'}
                    fallbackTitle={item.name}
                  />
                  <div className="bag-item-info">
                    <div className="bag-item-name">{item.name}</div>
                    <div className="bag-item-meta">
                      {item.categoryLabel}
                      {item.finish ? ` · ${FINISH_BY_ID[item.finish].name}` : ''}{' '}
                      · ${item.price}
                    </div>
                    <div className="bag-qty-row">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Disminuir cantidad de ${item.name}`}
                        onClick={() => onUpdateQty(idx, -1)}
                      >
                        -
                      </button>
                      <span className="bag-qty">{item.qty}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Aumentar cantidad de ${item.name}`}
                        onClick={() => onUpdateQty(idx, 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="drawer-fieldset">
                <label htmlFor="promo-code-input" className="drawer-legend">
                  Código promocional (Primera compra -10 %)
                </label>
                {summary.promoApplied ? (
                  <div className="promo-applied-row">
                    <span className="promo-applied-text">
                      {summary.promoCode} aplicado (-
                      {formatCurrency(summary.discountAmount)})
                    </span>
                    <button
                      type="button"
                      className="promo-remove-btn"
                      onClick={() => onApplyPromo(null)}
                    >
                      Quitar
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="promo-input-row">
                      <input
                        id="promo-code-input"
                        type="text"
                        className="promo-input"
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          if (promoError) setPromoError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handlePromoSubmit();
                        }}
                        placeholder={`Ej.: ${PROMO_CODE_FIRST_ORDER}`}
                      />
                      <button
                        type="button"
                        className="promo-apply-btn"
                        onClick={handlePromoSubmit}
                      >
                        Aplicar
                      </button>
                    </div>
                    <button
                      type="button"
                      className="promo-quick-btn"
                      onClick={() => {
                        setPromoError(null);
                        onApplyPromo(PROMO_CODE_FIRST_ORDER);
                      }}
                    >
                      Usar {PROMO_CODE_FIRST_ORDER} (-10 % primera compra)
                    </button>
                    {promoError && (
                      <p className="promo-error-text">{promoError}</p>
                    )}
                  </>
                )}
              </div>

              <fieldset className="drawer-fieldset">
                <legend className="drawer-legend">Modalidad de entrega</legend>
                <div className="drawer-radio-list">
                  {DELIVERY_CHOICES.map((opt) => (
                    <label key={opt.id} className="drawer-radio-row">
                      <input
                        type="radio"
                        name="delivery-option"
                        checked={deliveryOption === opt.id}
                        onChange={() => onChangeDelivery(opt.id)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="drawer-fieldset">
                <span className="drawer-legend">Método de pago preferido</span>
                <div className="payment-grid">
                  {PAYMENT_CHOICES.map((method) => (
                    <button
                      key={method}
                      type="button"
                      className={`payment-btn${
                        paymentMethod === method ? ' is-active' : ''
                      }`}
                      aria-pressed={paymentMethod === method}
                      onClick={() => onChangePayment(method)}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="drawer-fieldset">
                <label htmlFor="order-notes" className="drawer-legend">
                  Notas para el taller (Opcional)
                </label>
                <textarea
                  id="order-notes"
                  className="drawer-textarea"
                  rows={2}
                  value={notes}
                  onChange={(e) => onChangeNotes(e.target.value)}
                  placeholder="Ej.: Calibre de cuerdas 0.09, afinación estándar Mi..."
                />
              </div>
            </div>
          )}
        </div>

        {!orderConfirmed && cart.length > 0 && (
          <div className="drawer-footer" id="drawer-footer">
            <div className="drawer-summary-line">
              <span>Envío estimado</span>
              <span>{summary.deliveryLabel}</span>
            </div>
            {summary.promoApplied && (
              <div className="drawer-summary-line drawer-discount-line">
                <span>Descuento {summary.promoCode} (-10 %)</span>
                <span>-{formatCurrency(summary.discountAmount)}</span>
              </div>
            )}
            <div className="drawer-total-row">
              <span>Total estimado</span>
              <span className="drawer-total" id="drawer-total">
                {formatCurrency(summary.total)}
              </span>
            </div>
            <p className="drawer-reassurance">
              Sin cobro por adelantado: confirmas horario y detalles directo con{' '}
              {CONTACT_INFO.luthierName}.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-full"
              id="checkout-btn"
              onClick={onConfirmOrder}
            >
              Confirmar Pedido — {formatCurrency(summary.total)}
            </button>
            <a
              href={liveWhatsAppUrl}
              target="_blank"
              rel="noreferrer"
              className="drawer-wa-link"
            >
              O escribir directo por WhatsApp ({CONTACT_INFO.whatsappDisplay})
            </a>
          </div>
        )}
      </aside>
    </>
  );
}
