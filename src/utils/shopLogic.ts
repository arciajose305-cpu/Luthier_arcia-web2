import {
  CONTACT_INFO,
  DeliveryOption,
  FINISH_BY_ID,
  FinishId,
  PaymentMethod,
  PROMO_CODE_FIRST_ORDER,
  PROMO_DISCOUNT_RATE,
} from '../data/catalog';

export interface CartItem {
  itemId: string;
  name: string;
  categoryLabel: string;
  finish: FinishId | null;
  price: number;
  qty: number;
}

export interface CartSummary {
  totalQty: number;
  subtotal: number;
  promoApplied: boolean;
  promoCode: string | null;
  discountAmount: number;
  total: number;
  qualifiesForFreeDelivery: boolean;
  amountToFreeDelivery: number;
  deliveryLabel: string;
}

export function clampPercentage(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(0, Math.min(100, value));
}

export function normalizePromoCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidPromoCode(raw: string): boolean {
  return normalizePromoCode(raw) === PROMO_CODE_FIRST_ORDER;
}

export function getCartItemKey(itemId: string, finish: FinishId | null): string {
  return `${itemId}::${finish ?? 'standard'}`;
}

export function addItemToCart(
  cart: CartItem[],
  incoming: Omit<CartItem, 'qty'>
): CartItem[] {
  const key = getCartItemKey(incoming.itemId, incoming.finish);
  const existingIdx = cart.findIndex(
    (item) => getCartItemKey(item.itemId, item.finish) === key
  );

  if (existingIdx >= 0) {
    return cart.map((item, idx) =>
      idx === existingIdx ? { ...item, qty: item.qty + 1 } : item
    );
  }

  return [...cart, { ...incoming, qty: 1 }];
}

export function updateCartItemQty(
  cart: CartItem[],
  index: number,
  delta: number
): CartItem[] {
  if (index < 0 || index >= cart.length) return cart;
  const nextQty = cart[index].qty + delta;
  if (nextQty <= 0) {
    return cart.filter((_, idx) => idx !== index);
  }
  return cart.map((item, idx) =>
    idx === index ? { ...item, qty: nextQty } : item
  );
}

export function calculateCartSummary(
  cart: CartItem[],
  deliveryOption: DeliveryOption,
  appliedPromoCode: string | null = null
): CartSummary {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const promoApplied =
    appliedPromoCode !== null && isValidPromoCode(appliedPromoCode) && subtotal > 0;
  const discountAmount = promoApplied
    ? Math.round(subtotal * PROMO_DISCOUNT_RATE * 100) / 100
    : 0;
  const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  const qualifiesForFreeDelivery = subtotal >= CONTACT_INFO.freeDeliveryMin;
  const amountToFreeDelivery = Math.max(0, CONTACT_INFO.freeDeliveryMin - subtotal);

  let deliveryLabel = 'Retiro en taller (Previa cita)';
  if (deliveryOption === 'ciudad') {
    deliveryLabel = qualifiesForFreeDelivery
      ? 'Gratis en Ciudad de Panamá'
      : `Faltan $${amountToFreeDelivery} para delivery gratis`;
  } else if (deliveryOption === 'interior') {
    deliveryLabel = 'Panamá Oeste / Interior (tarifa según distrito)';
  }

  return {
    totalQty,
    subtotal,
    promoApplied,
    promoCode: promoApplied ? PROMO_CODE_FIRST_ORDER : null,
    discountAmount,
    total,
    qualifiesForFreeDelivery,
    amountToFreeDelivery,
    deliveryLabel,
  };
}

export function formatCurrency(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

export function buildWhatsAppOrderUrl(params: {
  cart: CartItem[];
  deliveryOption: DeliveryOption;
  paymentMethod: PaymentMethod;
  notes: string;
  appliedPromoCode?: string | null;
}): string {
  const summary = calculateCartSummary(
    params.cart,
    params.deliveryOption,
    params.appliedPromoCode ?? null
  );
  const lines: string[] = [
    'Hola José Arcia, quiero confirmar mi pedido en Luthier Arcia:',
    '',
  ];

  params.cart.forEach((item) => {
    const finishText = item.finish
      ? ` (${FINISH_BY_ID[item.finish].name})`
      : '';
    lines.push(
      `• ${item.qty}x ${item.name}${finishText} — $${item.price * item.qty}`
    );
  });

  lines.push('');
  if (summary.promoApplied && summary.promoCode) {
    lines.push(`Subtotal: ${formatCurrency(summary.subtotal)}`);
    lines.push(
      `Descuento (${summary.promoCode}, -10%): -${formatCurrency(summary.discountAmount)}`
    );
  }
  lines.push(`Total estimado: ${formatCurrency(summary.total)}`);
  lines.push(`Entrega: ${summary.deliveryLabel}`);
  lines.push(`Método de pago: ${params.paymentMethod}`);

  const trimmedNotes = params.notes.trim();
  if (trimmedNotes.length > 0) {
    lines.push(`Notas: ${trimmedNotes}`);
  }

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encoded}`;
}
