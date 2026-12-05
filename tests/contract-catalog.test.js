import { describe, expect, it } from 'vitest';
import { buildContractCatalog, findMissingRegistry } from '../src/services/contract-catalog.js';

const catalog = buildContractCatalog(
  [{ id: 'c1', ativo: true, campos: { numeroContrato: 'Contrato A' } }],
  [{ id: 'i1', ativo: true, campos: { contratoId: 'c1', descricao: 'Item 1' } }]
);

describe('contract catalog', () => {
  it('agrupa itens por contrato', () => {
    expect(catalog.itemsByContract['Contrato A']).toEqual(['Item 1']);
  });

  it('não cadastra contrato existente nem "Não se aplica"', () => {
    expect(findMissingRegistry({ contratacao: 'Contrato A', itemContrato: 'Item 1' }, catalog))
      .toEqual({ contract: '', item: '' });
    expect(findMissingRegistry({ contratacao: 'Não se aplica', itemContrato: '' }, catalog))
      .toEqual({ contract: '', item: '' });
  });

  it('identifica contrato e item novos', () => {
    expect(findMissingRegistry({ contratacao: 'Contrato B', itemContrato: 'X' }, catalog))
      .toEqual({ contract: 'Contrato B', item: 'X' });
    expect(findMissingRegistry({ contratacao: 'Contrato A', itemContrato: 'Y' }, catalog))
      .toEqual({ contract: '', item: 'Y' });
  });
});
