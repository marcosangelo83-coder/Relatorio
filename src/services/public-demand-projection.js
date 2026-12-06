function publicText(value) {
  return typeof value === 'string' ? value : '';
}

export function createPublicDemandProjection(id, fields = {}, ativo = true) {
  const amount = fields.valorEstimadoCentavos;
  return {
    schemaVersion: 1,
    id,
    ano: publicText(fields.anoOrcamento),
    unidade: publicText(fields.unidade),
    area: publicText(fields.area),
    objeto: publicText(fields.objetoSistema),
    situacao: publicText(fields.statusDemanda) || 'NAO_INFORMADA',
    natureza: publicText(fields.tipoDespesa),
    valorEstimadoCentavos: Number.isSafeInteger(amount) ? amount : null,
    urgente: fields.urgente === true,
    prazoUrgencia: publicText(fields.prazoUrgencia),
    ativo: ativo === true
  };
}
