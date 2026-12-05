import { describe, expect, it } from 'vitest';
import { csvCell } from '../src/views/public-view.js';

describe('public CSV cells', () => {
  it('quotes delimiters and neutralizes spreadsheet formulas', () => {
    expect(csvCell('objeto; detalhado')).toBe('"objeto; detalhado"');
    expect(csvCell('=1+1')).toBe('"\'=1+1"');
    expect(csvCell('  @SUM(A1:A2)')).toBe('"\'  @SUM(A1:A2)"');
  });
});
