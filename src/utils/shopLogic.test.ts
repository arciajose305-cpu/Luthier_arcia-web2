import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  buildWhatsAppOrderUrl,
  calculateCartSummary,
  clampPercentage,
  formatCurrency,
  isValidPromoCode,
  updateCartItemQty,
  CartItem,
} from './shopLogic';

test('clampPercentage bounds values safely between 0 and 100', () => {
  assert.equal(clampPercentage(-12), 0);
  assert.equal(clampPercentage(142), 100);
  assert.equal(clampPercentage(47.5), 47.5);
  assert.equal(clampPercentage(Number.NaN), 50);
});

test('addItemToCart merges matching items and separates distinct finishes', () => {
  let cart: CartItem[] = [];
  cart = addItemToCart(cart, {
    itemId: 'guitarra-strat-hss',
    name: 'Stratocaster HSS Sunburst (Nueva)',
    categoryLabel: 'Guitarras y Bajos',
    finish: 'sunburst',
    price: 295,
  });
  cart = addItemToCart(cart, {
    itemId: 'guitarra-strat-hss',
    name: 'Stratocaster HSS Sunburst (Nueva)',
    categoryLabel: 'Guitarras y Bajos',
    finish: 'sunburst',
    price: 295,
  });
  cart = addItemToCart(cart, {
    itemId: 'guitarra-strat-hss',
    name: 'Stratocaster HSS Sunburst (Nueva)',
    categoryLabel: 'Guitarras y Bajos',
    finish: 'ebony',
    price: 295,
  });

  assert.equal(cart.length, 2);
  assert.equal(cart[0].qty, 2);
  assert.equal(cart[1].qty, 1);
  assert.equal(cart[1].finish, 'ebony');
});

test('updateCartItemQty increments, decrements, and removes zero-quantity lines', () => {
  const initial: CartItem[] = [
    {
      itemId: 'taller-calibracion',
      name: 'Calibración de Guitarra y Bajo',
      categoryLabel: 'Taller',
      finish: null,
      price: 15,
      qty: 1,
    },
  ];

  const incremented = updateCartItemQty(initial, 0, 1);
  assert.equal(incremented[0].qty, 2);

  const removed = updateCartItemQty(initial, 0, -1);
  assert.equal(removed.length, 0);
});

test('calculateCartSummary enforces $15 free delivery rule in Ciudad de Panamá', () => {
  const smallCart: CartItem[] = [
    {
      itemId: 'repuesto-cuerdas',
      name: 'Juego de Cuerdas Nuevas',
      categoryLabel: 'Repuestos',
      finish: null,
      price: 5,
      qty: 2,
    },
  ];

  const belowThreshold = calculateCartSummary(smallCart, 'ciudad');
  assert.equal(belowThreshold.subtotal, 10);
  assert.equal(belowThreshold.qualifiesForFreeDelivery, false);
  assert.equal(belowThreshold.amountToFreeDelivery, 5);

  const qualifyingCart = updateCartItemQty(smallCart, 0, 1);
  const atThreshold = calculateCartSummary(qualifyingCart, 'ciudad');
  assert.equal(atThreshold.subtotal, 15);
  assert.equal(atThreshold.qualifiesForFreeDelivery, true);
  assert.equal(atThreshold.amountToFreeDelivery, 0);
  assert.equal(atThreshold.deliveryLabel, 'Gratis en Ciudad de Panamá');
});

test('ARCIA-10 promo code applies 10% discount cleanly and updates WhatsApp text', () => {
  assert.equal(isValidPromoCode(' arcia-10 '), true);
  assert.equal(isValidPromoCode('INVALIDO'), false);

  const cart: CartItem[] = [
    {
      itemId: 'taller-integral-360',
      name: 'Mantenimiento Integral 360°',
      categoryLabel: 'Taller',
      finish: null,
      price: 50,
      qty: 1,
    },
  ];
  const discounted = calculateCartSummary(cart, 'ciudad', 'ARCIA-10');
  assert.equal(discounted.promoApplied, true);
  assert.equal(discounted.discountAmount, 5);
  assert.equal(discounted.total, 45);
  assert.equal(formatCurrency(45), '$45');
  assert.equal(formatCurrency(13.5), '$13.50');

  const url = buildWhatsAppOrderUrl({
    cart,
    deliveryOption: 'ciudad',
    paymentMethod: 'Yappy',
    notes: 'Cuerdas 0.09',
    appliedPromoCode: 'ARCIA-10',
  });

  assert.ok(url.startsWith('https://wa.me/50764537911?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Mantenimiento Integral 360°'));
  assert.ok(decoded.includes('ARCIA-10'));
  assert.ok(decoded.includes('Total estimado: $45'));
  assert.ok(decoded.includes('Yappy'));
  assert.ok(decoded.includes('Cuerdas 0.09'));
});
