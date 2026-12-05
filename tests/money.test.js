import { describe, expect, it } from 'vitest';
import { formatCents, parseMoneyToCents } from '../src/utils/money.js';

describe('parseMoneyToCents', () => {
  it('converts Brazilian and international decimal formats to integer cents', () => {
    expect(parseMoneyToCents('R$ 1.234,56')).toBe(123456);
    expect(parseMoneyToCents('1,234.56')).toBe(123456);
    expect(parseMoneyToCents(12.34)).toBe(1234);
    expect(parseMoneyToCents(1.005)).toBe(101);
  });

  it('preserves empty values and rejects invalid amounts', () => {
    expect(parseMoneyToCents('')).toBeNull();
    expect(() => parseMoneyToCents('abc')).toThrow('Valor monetário inválido');
  });
});

describe('formatCents', () => {
  it('formats integer cents as BRL', () => {
    expect(formatCents(123456)).toBe('R$\u00a01.234,56');
    expect(formatCents(9007199254740993n)).toBe('R$\u00a090.071.992.547.409,93');
  });
});
