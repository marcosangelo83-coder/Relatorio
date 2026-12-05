import { describe, expect, it } from 'vitest';
import { validateBudgetLink } from '../src/services/budget-link.js';
import { buildAccessProfile } from '../src/services/access-profiles.js';
import { unitScope } from '../src/services/unit-hierarchy.js';

const unit = (unidade, unidadePai = '', ativo = true) => ({ ativo, campos: { unidade, unidadePai } });

describe('unit hierarchy', () => {
  const units = [
    unit('Diretoria'),
    unit('Coordenação A', 'Diretoria'),
    unit('Divisão A1', 'Coordenação A'),
    unit('Coordenação B', 'Diretoria'),
    unit('Divisão inativa', 'Coordenação A', false),
    unit('Outra Diretoria')
  ];

  it('includes the unit and all active descendants only', () => {
    expect(unitScope('Coordenação A', units)).toEqual(['Coordenação A', 'Divisão A1']);
    expect(unitScope('Diretoria', units)).toEqual([
      'Diretoria', 'Coordenação A', 'Coordenação B', 'Divisão A1'
    ]);
  });

  it('identifies units by sigla when present', () => {
    const bySigla = [
      { ativo: true, campos: { sigla: 'A', unidade: 'Nome A', unidadePai: '' } },
      { ativo: true, campos: { sigla: 'A-B', unidade: 'Nome B', unidadePai: 'A' } }
    ];
    expect(unitScope('A', bySigla)).toEqual(['A', 'A-B']);
  });

  it('survives cycles and unknown units', () => {
    const cyclic = [unit('X', 'Y'), unit('Y', 'X')];
    expect(unitScope('X', cyclic)).toEqual(['X', 'Y']);
    expect(unitScope('Inexistente', units)).toEqual(['Inexistente']);
    expect(unitScope('', units)).toEqual([]);
  });
});

describe('budget link validation', () => {
  it('requires the identifier matching the link type', () => {
    expect(validateBudgetLink({})).toBeNull();
    expect(validateBudgetLink({ vinculoOrcamentario: 'PI' })).toMatch(/Plano Interno/);
    expect(validateBudgetLink({ vinculoOrcamentario: 'PI', planoInterno: 'PI123' })).toBeNull();
    expect(validateBudgetLink({ vinculoOrcamentario: 'EMPENHO', ordemServico: 'OS1' })).toMatch(/Empenho/);
    expect(validateBudgetLink({ vinculoOrcamentario: 'X' })).toMatch(/inválido/);
  });
});

describe('access profile construction', () => {
  const units = [unit('Diretoria'), unit('Coordenação A', 'Diretoria')];

  it('derives permitted units from the hierarchy for scoped profiles', () => {
    const { uid, data } = buildAccessProfile(
      { uid: 'abc', nome: 'Ana', perfil: 'GESTOR', unidadeBase: 'Diretoria' },
      units
    );
    expect(uid).toBe('abc');
    expect(data.unidadesPermitidas).toEqual(['Diretoria', 'Coordenação A']);
    expect(data.ativo).toBe(true);
  });

  it('keeps administrators unscoped and rejects incomplete scoped profiles', () => {
    const admin = buildAccessProfile({ uid: 'a', nome: 'Admin', perfil: 'ADMINISTRADOR' }, units);
    expect(admin.data.unidadesPermitidas).toEqual([]);
    expect(() => buildAccessProfile({ uid: 'a', nome: 'X', perfil: 'COORDENADOR' }, units))
      .toThrow(/unidade/);
    expect(() => buildAccessProfile({ uid: 'a', nome: 'X', perfil: 'OUTRO' }, units))
      .toThrow(/Perfil/);
  });
});
