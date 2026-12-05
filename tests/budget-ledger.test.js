import { describe, expect, it } from 'vitest';
import {
  applyBudgetChange,
  availableBudgetCents,
  convertReservationTotals,
  demandIsWithinBudgetUnit,
  initialBudgetTotals,
  recordCommitmentTotals,
  releaseReservationTotals,
  reserveBudgetTotals,
  validateBudgetLimit
} from '../src/services/budget-ledger.js';

const totals = {
  orcamentoAtualizadoCentavos: 100000,
  orcamentoReservadoCentavos: 20000,
  valorVinculadoCentavos: 30000,
  valorEmpenhadoCentavos: 10000
};

describe('budget ledger arithmetic', () => {
  it('calculates only unreserved and unlinked balance as available', () => {
    expect(availableBudgetCents(totals)).toBe(50000);
    expect(initialBudgetTotals(50000)).toEqual({
      orcamentoAtualizadoCentavos: 50000,
      orcamentoReservadoCentavos: 0,
      valorVinculadoCentavos: 0,
      valorEmpenhadoCentavos: 0
    });
  });

  it('rejects reservations and limit reductions that overdraw the available balance', () => {
    expect(() => reserveBudgetTotals(totals, 50001)).toThrow(/disponível/);
    expect(() => applyBudgetChange(totals, -50001)).toThrow(/abaixo/);
    expect(reserveBudgetTotals(totals, 50000).orcamentoReservadoCentavos).toBe(70000);
  });

  it('converts a reservation to a linkage without changing the available balance', () => {
    const linked = convertReservationTotals(totals, 20000, 'PI');
    expect(linked.orcamentoReservadoCentavos).toBe(0);
    expect(linked.valorVinculadoCentavos).toBe(50000);
    expect(linked.valorEmpenhadoCentavos).toBe(10000);
    expect(availableBudgetCents(linked)).toBe(50000);
    expect(convertReservationTotals(totals, 20000, 'EMPENHO').valorEmpenhadoCentavos).toBe(30000);
  });

  it('tracks commitment only within an existing linkage and releases reservations', () => {
    expect(() => recordCommitmentTotals(totals, 20001, 20000)).toThrow(/excede/);
    expect(recordCommitmentTotals(totals, 20000, 20000).valorEmpenhadoCentavos).toBe(30000);
    expect(releaseReservationTotals(totals, 20000).orcamentoReservadoCentavos).toBe(0);
    expect(() => releaseReservationTotals(totals, 20001)).toThrow(/insuficiente/);
  });
});

describe('budget limit validation and hierarchy', () => {
  const limitInput = {
    exercicio: '2026',
    unidadeResponsavel: 'SEGES',
    acao: 'Gestão administrativa',
    pt: 'PT-001',
    ptres: '123456',
    fonteRecursos: '1000',
    po: '0001',
    categoriaEconomica: 'Custeio',
    observacoes: 'Limite aprovado'
  };

  it('requires identifying fields and a valid exercise', () => {
    expect(validateBudgetLimit(limitInput).exercicio).toBe('2026');
    expect(() => validateBudgetLimit({ ...limitInput, exercicio: '26' })).toThrow(/quatro algarismos/);
    expect(() => validateBudgetLimit({ ...limitInput, observacoes: '' })).toThrow(/justificativa/);
  });

  it('uses the unit parent chain, not numeric organizational levels', () => {
    const units = [
      { ativo: true, campos: { sigla: 'SEGES', unidadePai: '' } },
      { ativo: true, campos: { sigla: 'DELOG', unidadePai: 'SEGES' } },
      { ativo: true, campos: { sigla: 'CGCOP', unidadePai: 'DELOG' } },
      { ativo: true, campos: { sigla: 'DTPAR', unidadePai: 'MGI' } }
    ];
    expect(demandIsWithinBudgetUnit({ unidadeResponsavel: 'SEGES' }, 'CGCOP', units)).toBe(true);
    expect(demandIsWithinBudgetUnit({ unidadeResponsavel: 'SEGES' }, 'DTPAR', units)).toBe(false);
  });
});
