import { describe, expect, it } from 'vitest';
import { createPublicDemandProjection } from '../src/services/public-demand-projection.js';

describe('createPublicDemandProjection', () => {
  it('publishes only the public summary fields and preserves active status', () => {
    const projection = createPublicDemandProjection('demandas_row_7', {
      anoOrcamento: '2026',
      unidade: 'Diretoria A',
      area: 'Coordenação B',
      objetoSistema: 'Atualização de sistema',
      statusDemanda: 'CONCLUIDA',
      tipoDespesa: 'PROJETO',
      valorEstimadoCentavos: 123450,
      urgente: true,
      prazoUrgencia: '2026-12-15',
      justificativa: 'Informação interna',
      normaLegal: 'Referência restrita'
    }, false);

    expect(projection).toMatchObject({
      id: 'demandas_row_7',
      ano: '2026',
      situacao: 'CONCLUIDA',
      valorEstimadoCentavos: 123450,
      urgente: true,
      ativo: false
    });
    expect(projection).not.toHaveProperty('justificativa');
    expect(projection).not.toHaveProperty('normaLegal');
  });
});
