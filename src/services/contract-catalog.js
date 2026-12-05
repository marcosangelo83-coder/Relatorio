export const NEW_OPTION = '__new__';
export const NOT_APPLICABLE = 'Não se aplica';

const clean = (value) => String(value ?? '').trim();

/** Organiza contratos e itens ativos para os seletores do cadastro de demandas. */
export function buildContractCatalog(contractRecords = [], itemRecords = []) {
  const active = (record) => record.ativo !== false;
  const contracts = contractRecords
    .filter(active)
    .map((record) => ({ id: record.id, name: clean(record.campos?.numeroContrato) }))
    .filter((contract) => contract.name);
  const idToName = new Map(contracts.map((contract) => [contract.id, contract.name]));
  const itemsByContract = {};
  for (const record of itemRecords.filter(active)) {
    const contractName = idToName.get(clean(record.campos?.contratoId));
    const label = clean(record.campos?.descricao) || clean(record.campos?.numeroItem);
    if (!contractName || !label) continue;
    (itemsByContract[contractName] ??= []).push(label);
  }
  return {
    contracts,
    contractNames: contracts.map((contract) => contract.name),
    itemsByContract
  };
}

/** Indica o que a demanda informa e ainda não consta no cadastro de contratos e itens. */
export function findMissingRegistry(values, catalog) {
  const contract = clean(values.contratacao);
  const item = clean(values.itemContrato);
  const registrable = contract && contract !== NOT_APPLICABLE;
  const contractKnown = registrable && catalog.contractNames.includes(contract);
  return {
    contract: registrable && !contractKnown ? contract : '',
    item: registrable && item && !(catalog.itemsByContract[contract] ?? []).includes(item)
      ? item
      : ''
  };
}

export function contractPayload(name, unit) {
  return {
    numeroContrato: name,
    objeto: '',
    fornecedor: '',
    unidade: unit,
    vigenciaInicio: '',
    vigenciaFim: '',
    valorTotalCentavos: null
  };
}

export function contractItemPayload(contractId, description) {
  return {
    contratoId: contractId,
    numeroItem: '',
    descricao: description,
    unidadeMedida: '',
    quantidade: null,
    valorUnitarioCentavos: null,
    valorTotalCentavos: null
  };
}
