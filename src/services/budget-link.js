export const BUDGET_LINK_TYPES = [
  ['PI', 'Plano Interno (PI)'],
  ['ORDEM_SERVICO', 'Ordem de Serviço'],
  ['EMPENHO', 'Empenho']
];

// Campo da demanda que identifica o documento de cada tipo de vínculo.
export const BUDGET_LINK_IDENTIFIERS = {
  PI: ['planoInterno', 'Plano Interno'],
  ORDEM_SERVICO: ['ordemServico', 'Ordem de Serviço'],
  EMPENHO: ['notaEmpenho', 'Nota de Empenho']
};

/** Retorna uma mensagem de erro quando o vínculo orçamentário está incompleto. */
export function validateBudgetLink(fields) {
  const type = fields.vinculoOrcamentario || '';
  if (!type) return null;
  const identifier = BUDGET_LINK_IDENTIFIERS[type];
  if (!identifier) return 'Tipo de vínculo orçamentário inválido.';
  const [key, label] = identifier;
  return String(fields[key] ?? '').trim() ? null : `Informe o campo "${label}" para este vínculo.`;
}
