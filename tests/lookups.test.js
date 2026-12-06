import { describe, expect, it } from 'vitest';
import { buildLookups, unitSiglas } from '../src/services/lookups.js';

const dataset = {
  id: 'demandas',
  fields: [
    { key: 'area', lookup: true },
    { key: 'notaEmpenho', lookup: true },
    { key: 'categoriaEconomica', lookup: true }
  ]
};

describe('lookups', () => {
  it('lista siglas ativas ordenadas', () => {
    expect(unitSiglas([
      { ativo: true, campos: { sigla: 'B' } },
      { ativo: false, campos: { sigla: 'X' } },
      { campos: { sigla: 'A' } }
    ])).toEqual(['A', 'B']);
  });

  it('combina valores das demandas com o cadastro de orçamento', () => {
    const lookups = buildLookups(
      dataset,
      [{ campos: { area: 'DTPAR', notaEmpenho: 'NE1' } }, { campos: { area: 'DTPAR' } }],
      {
        budgetRecords: [
          { campos: { tipo: 'Nota de Empenho', documento: 'NE2', categoriaEconomica: 'Despesas Correntes' } },
          { campos: { tipo: 'Ordem de Serviço', documento: 'OS1' } }
        ]
      }
    );
    expect(lookups.area).toEqual(['DTPAR']);
    expect(lookups.notaEmpenho).toEqual(['NE1', 'NE2']);
    expect(lookups.categoriaEconomica).toEqual(['Despesas Correntes']);
  });
});
