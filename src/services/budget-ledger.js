import { unitScope } from './unit-hierarchy.js';

export const FINANCIAL_LINK_TYPES = [
  ['PI', 'Plano Interno (PI)'],
  ['ORDEM_SERVICO', 'Ordem de Serviço'],
  ['EMPENHO', 'Empenho formal']
];

export function availableBudgetCents(fields = {}) {
  return safeTotal(fields.orcamentoAtualizadoCentavos ?? 0)
    - safeTotal(fields.orcamentoReservadoCentavos ?? 0)
    - safeTotal(fields.valorVinculadoCentavos ?? 0);
}

export function initialBudgetTotals(amount) {
  requirePositiveCents(amount, 'O limite inicial');
  return {
    orcamentoAtualizadoCentavos: amount,
    orcamentoReservadoCentavos: 0,
    valorVinculadoCentavos: 0,
    valorEmpenhadoCentavos: 0
  };
}

export function applyBudgetChange(fields, delta) {
  requireNonZeroCents(delta, 'A movimentação');
  const updated = safeTotal(fields.orcamentoAtualizadoCentavos ?? 0) + delta;
  const totals = {
    orcamentoAtualizadoCentavos: updated,
    orcamentoReservadoCentavos: safeTotal(fields.orcamentoReservadoCentavos ?? 0),
    valorVinculadoCentavos: safeTotal(fields.valorVinculadoCentavos ?? 0),
    valorEmpenhadoCentavos: safeTotal(fields.valorEmpenhadoCentavos ?? 0)
  };
  assertTotals(totals);
  return totals;
}

export function reserveBudgetTotals(fields, amount) {
  requirePositiveCents(amount, 'A reserva');
  if (amount > availableBudgetCents(fields)) {
    throw new Error('O valor da reserva excede o orçamento disponível.');
  }
  const totals = {
    ...currentTotals(fields),
    orcamentoReservadoCentavos: safeTotal(fields.orcamentoReservadoCentavos ?? 0) + amount
  };
  assertTotals(totals);
  return totals;
}

export function convertReservationTotals(fields, amount, type) {
  requirePositiveCents(amount, 'A reserva');
  if (!FINANCIAL_LINK_TYPES.some(([value]) => value === type)) {
    throw new Error('Tipo de vinculação financeira inválido.');
  }
  const reserved = safeTotal(fields.orcamentoReservadoCentavos ?? 0);
  if (reserved < amount) throw new Error('O saldo reservado é insuficiente para a conversão.');
  const totals = {
    ...currentTotals(fields),
    orcamentoReservadoCentavos: reserved - amount,
    valorVinculadoCentavos: safeTotal(fields.valorVinculadoCentavos ?? 0) + amount,
    valorEmpenhadoCentavos: safeTotal(fields.valorEmpenhadoCentavos ?? 0)
      + (type === 'EMPENHO' ? amount : 0)
  };
  assertTotals(totals);
  return totals;
}

export function releaseReservationTotals(fields, amount) {
  requirePositiveCents(amount, 'A reserva');
  const reserved = safeTotal(fields.orcamentoReservadoCentavos ?? 0);
  if (reserved < amount) throw new Error('O saldo reservado é insuficiente para o cancelamento.');
  return {
    ...currentTotals(fields),
    orcamentoReservadoCentavos: reserved - amount
  };
}

export function recordCommitmentTotals(fields, amount, remainingLinkCents) {
  requirePositiveCents(amount, 'O empenho');
  if (amount > remainingLinkCents) {
    throw new Error('O empenho excede o valor ainda não empenhado da vinculação.');
  }
  const totals = {
    ...currentTotals(fields),
    valorEmpenhadoCentavos: safeTotal(fields.valorEmpenhadoCentavos ?? 0) + amount
  };
  assertTotals(totals);
  return totals;
}

export function demandIsWithinBudgetUnit(budgetFields, demandUnit, unitRecords = []) {
  const owner = String(budgetFields.unidadeResponsavel ?? '').trim();
  const target = String(demandUnit ?? '').trim();
  if (!owner || !target) return false;
  const authorized = unitScope(owner, unitRecords);
  return authorized.includes(target);
}

export function validateBudgetLimit(input) {
  const required = [
    ['exercicio', 'Exercício'],
    ['unidadeResponsavel', 'Unidade responsável'],
    ['acao', 'Ação orçamentária'],
    ['pt', 'Programa de Trabalho (PT)'],
    ['ptres', 'PTRES'],
    ['fonteRecursos', 'Fonte de recursos'],
    ['po', 'Plano Orçamentário (PO)'],
    ['categoriaEconomica', 'Categoria econômica']
  ];
  for (const [key, label] of required) {
    if (!String(input[key] ?? '').trim()) throw new Error(`Informe ${label}.`);
  }
  if (!/^\d{4}$/.test(String(input.exercicio))) {
    throw new Error('O exercício deve conter quatro algarismos.');
  }
  if (!String(input.observacoes ?? '').trim()) {
    throw new Error('Informe a justificativa do cadastro do limite.');
  }
  return {
    exercicio: String(input.exercicio).trim(),
    unidadeResponsavel: String(input.unidadeResponsavel).trim(),
    acao: String(input.acao).trim(),
    pt: String(input.pt).trim(),
    ptres: String(input.ptres).trim(),
    fonteRecursos: String(input.fonteRecursos).trim(),
    po: String(input.po).trim(),
    categoriaEconomica: String(input.categoriaEconomica).trim(),
    observacoes: String(input.observacoes).trim()
  };
}

function currentTotals(fields) {
  return {
    orcamentoAtualizadoCentavos: safeTotal(fields.orcamentoAtualizadoCentavos ?? 0),
    orcamentoReservadoCentavos: safeTotal(fields.orcamentoReservadoCentavos ?? 0),
    valorVinculadoCentavos: safeTotal(fields.valorVinculadoCentavos ?? 0),
    valorEmpenhadoCentavos: safeTotal(fields.valorEmpenhadoCentavos ?? 0)
  };
}

function assertTotals(totals) {
  for (const amount of Object.values(totals)) safeTotal(amount);
  if (totals.orcamentoAtualizadoCentavos < 0
    || totals.orcamentoReservadoCentavos < 0
    || totals.valorVinculadoCentavos < 0
    || totals.valorEmpenhadoCentavos < 0) {
    throw new Error('A movimentação não pode produzir saldos negativos.');
  }
  if (totals.valorEmpenhadoCentavos > totals.valorVinculadoCentavos) {
    throw new Error('O valor empenhado não pode superar o valor vinculado.');
  }
  if (availableBudgetCents(totals) < 0) {
    throw new Error('O limite não pode ficar abaixo dos valores reservados e vinculados.');
  }
}

function safeTotal(value) {
  if (!Number.isSafeInteger(value)) throw new TypeError('Os valores orçamentários devem ser centavos inteiros seguros.');
  return value;
}

function requirePositiveCents(value, label) {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new TypeError(`${label} deve ser um valor positivo em centavos inteiros.`);
  }
}

function requireNonZeroCents(value, label) {
  if (!Number.isSafeInteger(value) || value === 0) {
    throw new TypeError(`${label} deve ser diferente de zero e informado em centavos inteiros.`);
  }
}
