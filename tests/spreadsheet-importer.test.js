import { describe, expect, it } from 'vitest';
import { getDataset } from '../src/config/datasets.js';
import { mapRowsToRecords, parseWorkbookFiles } from '../src/services/spreadsheet-importer.js';

describe('mapRowsToRecords', () => {
  it('maps monetary fields to cents and skips blank rows', () => {
    const dataset = getDataset('demandas');
    const headers = dataset.fields
      .filter((field) => Number.isInteger(field.sourceIndex))
      .map((field) => field.sourceHeader);
    const row = Array(dataset.fields.length).fill('');
    row[1] = 'Unidade X';
    row[4] = 'R$ 2.345,67';
    row[10] = 'NE-1';

    const result = mapRowsToRecords(dataset, headers, [
      { rowNumber: 2, values: row },
      { rowNumber: 3, values: Array(dataset.fields.length).fill('') }
    ]);

    expect(result.records).toHaveLength(1);
    expect(result.records[0].id).toBe('demandas_row_2');
    expect(result.records[0].fields.valorEstimadoCentavos).toBe(234567);
    expect(result.records[0].fields.notaEmpenho).toBe('NE-1');
    expect(result.records[0].fields.statusDemanda).toBe('');
    expect(result.records[0].fields.exigenciaLegal).toBe(false);
    expect(result.blankRows).toBe(1);
    expect(result.incompleteRows).toBe(1);
  });

  describe('parseWorkbookFiles', () => {
    it('requires all four current spreadsheets', async () => {
      await expect(parseWorkbookFiles([])).rejects.toThrow('Selecione exatamente 4 planilhas atuais');
    });

    it('rejects selecting the same dataset more than once', async () => {
      const repeatedFile = { name: 'demandas.xlsx' };
      await expect(parseWorkbookFiles([
        repeatedFile,
        repeatedFile,
        repeatedFile,
        repeatedFile
      ])).rejects.toThrow('Cada planilha deve ser selecionada uma única vez');
    });
  });

  it('uses the column position to disambiguate repeated source headers', () => {
    const dataset = getDataset('usuarios');
    const headers = dataset.fields
      .filter((field) => Number.isInteger(field.sourceIndex))
      .map((field) => field.sourceHeader);
    const row = ['N1', 'U1', 'Nome', 'GESTOR', 'L2', 'pessoa@example.invalid'];
    const result = mapRowsToRecords(dataset, headers, [{ rowNumber: 2, values: row }]);

    expect(result.records[0].fields.nivelOrganizacional).toBe('N1');
    expect(result.records[0].fields.nivelAcessoOrigem).toBe('L2');
    expect(result.records[0].fields.email).toBe('pessoa@example.invalid');
  });

  it('rejects headers that could silently discard columns', () => {
    const dataset = getDataset('orcamentos');
    expect(() => mapRowsToRecords(dataset, ['Tipo'], [])).toThrow('esperadas 9 colunas');
  });

  it('preserves formulas without cached results as source metadata', () => {
    const dataset = getDataset('orcamentos');
    const headers = dataset.fields
      .filter((field) => Number.isInteger(field.sourceIndex))
      .map((field) => field.sourceHeader);
    const values = Array(dataset.fields.length).fill('');
    values[2] = 'DOC-1';
    const rawValues = [...values];
    rawValues[6] = { formula: 'SUM(A1:A2)' };
    const result = mapRowsToRecords(dataset, headers, [
      { rowNumber: 2, values, rawValues }
    ]);

    expect(result.records[0].fields.valorEmpenhadoCentavos).toBeNull();
    expect(result.records[0].sourceFormulas.valorEmpenhadoCentavos).toBe('SUM(A1:A2)');
  });
});
