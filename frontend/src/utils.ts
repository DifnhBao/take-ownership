export function formatMoney(amount: number): string {
  return amount.toLocaleString('vi-VN') + ' ₫';
}

export function calculateShipping(subtotal: number): number {
  return subtotal >= 500000 ? 0 : 30000;
}

export function calculateTotal(subtotal: number): number {
  return subtotal + calculateShipping(subtotal);
}

export function validatePhone(phone: string): boolean {
  return /^0\d{9}$/.test(phone);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const GRADE_LABELS = {
  A: 'Like new',
  B: 'Light wear',
  C: 'Visible wear',
  Parts: 'For parts',
};

export const CATEGORY_LABELS = {
  Laptop: 'Laptop',
  Phone: 'Phone',
  Tablet: 'Tablet',
  Accessory: 'Accessory',
};

export const STATUS_LABELS = {
  New: 'New',
  Shipping: 'Shipping',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
};
