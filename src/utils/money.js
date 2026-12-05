export function parseMoneyToCents(value) {
  if (value === null || value === undefined || value === '') return null;
  const numericInput = typeof value === 'number';
  if (numericInput && !Number.isFinite(value)) {
    throw new TypeError('Valor monetário inválido.');
  }
  let normalized = String(value).trim().replace(/[^\d,.-]/g, '');
  if (!normalized) throw new TypeError(`Valor monetário inválido: ${value}`);

  if (!numericInput) {
    const commaIndex = normalized.lastIndexOf(',');
    const dotIndex = normalized.lastIndexOf('.');
    if (commaIndex >= 0 && dotIndex >= 0) {
      const decimalSeparator = commaIndex > dotIndex ? ',' : '.';
      const groupingSeparator = decimalSeparator === ',' ? '.' : ',';
      normalized = normalized.split(groupingSeparator).join('');
      if (decimalSeparator === ',') normalized = normalized.replace(',', '.');
    } else if (commaIndex >= 0) {
      normalized = normalized.replace(/\./g, '').replace(',', '.');
    } else if ((normalized.match(/\./g) || []).length > 1) {
      normalized = normalized.replace(/\./g, '');
    } else if (dotIndex >= 0 && normalized.length - dotIndex - 1 === 3) {
      normalized = normalized.replace('.', '');
    }
  }

  const match = normalized.match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!match) throw new TypeError(`Valor monetário inválido: ${value}`);
  const [, sign, whole, fraction = ''] = match;
  let cents = BigInt(whole) * 100n + BigInt(fraction.slice(0, 2).padEnd(2, '0') || '0');
  if (fraction.length > 2 && fraction[2] >= '5') cents += 1n;
  if (sign === '-') cents *= -1n;
  if (cents > BigInt(Number.MAX_SAFE_INTEGER) || cents < BigInt(Number.MIN_SAFE_INTEGER)) {
    throw new RangeError('Valor monetário fora do limite seguro.');
  }
  return Number(cents);
}

export function formatCents(cents) {
  if (cents === null || cents === undefined || cents === '') return '';
  const amount = typeof cents === 'bigint' ? cents : BigInt(cents);
  const negative = amount < 0n;
  const absolute = negative ? -amount : amount;
  const whole = absolute / 100n;
  const fraction = String(absolute % 100n).padStart(2, '0');
  const currencyPrefix = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0
  }).formatToParts(0).filter((part) => part.type !== 'integer' && part.type !== 'group')
    .map((part) => part.value).join('');
  const wholeText = new Intl.NumberFormat('pt-BR').format(whole);
  return `${negative ? '-' : ''}${currencyPrefix}${wholeText},${fraction}`;
}
