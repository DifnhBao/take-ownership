import { describe, it, expect } from 'vitest';
import { 
  formatMoney, 
  calculateShipping, 
  calculateTotal,
  validatePhone,
  validateEmail,
} from '../utils';

describe('formatMoney', () => {
  it('formats VND correctly', () => {
    expect(formatMoney(190000)).toBe('190.000 ₫');
    expect(formatMoney(1000000)).toBe('1.000.000 ₫');
  });
});

describe('calculateShipping', () => {
  it('charges 30000 for subtotal under 500000', () => {
    expect(calculateShipping(100000)).toBe(30000);
    expect(calculateShipping(499999)).toBe(30000);
  });

  it('is free for subtotal 500000 or more', () => {
    expect(calculateShipping(500000)).toBe(0);
    expect(calculateShipping(1000000)).toBe(0);
  });
});

describe('calculateTotal', () => {
  it('adds shipping to subtotal', () => {
    expect(calculateTotal(100000)).toBe(130000);
    expect(calculateTotal(500000)).toBe(500000);
  });
});

describe('validatePhone', () => {
  it('accepts valid phone numbers', () => {
    expect(validatePhone('0901234567')).toBe(true);
    expect(validatePhone('0123456789')).toBe(true);
  });

  it('rejects invalid phone numbers', () => {
    expect(validatePhone('123456789')).toBe(false);
    expect(validatePhone('09012345678')).toBe(false);
    expect(validatePhone('abcd123456')).toBe(false);
    expect(validatePhone('1901234567')).toBe(false);
  });
});

describe('validateEmail', () => {
  it('accepts valid emails', () => {
    expect(validateEmail('test@example.com')).toBe(true);
    expect(validateEmail('user.name@domain.co.uk')).toBe(true);
  });

  it('rejects invalid emails', () => {
    expect(validateEmail('invalid')).toBe(false);
    expect(validateEmail('no@domain')).toBe(false);
    expect(validateEmail('@domain.com')).toBe(false);
  });
});
