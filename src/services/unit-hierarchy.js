/** Retorna a unidade informada e todas as subordinadas (identificadas pela sigla), ignorando cadastros inativos e ciclos. */
export function unitScope(rootUnit, unitRecords) {
  const root = String(rootUnit ?? '').trim();
  if (!root) return [];

  const childrenByParent = new Map();
  for (const record of unitRecords) {
    if (record.ativo === false) continue;
    const name = String(record.campos?.sigla || record.campos?.unidade || '').trim();
    const parent = String(record.campos?.unidadePai ?? '').trim();
    if (!name || !parent) continue;
    if (!childrenByParent.has(parent)) childrenByParent.set(parent, []);
    childrenByParent.get(parent).push(name);
  }

  const scope = [root];
  const seen = new Set(scope);
  for (let index = 0; index < scope.length; index += 1) {
    for (const child of childrenByParent.get(scope[index]) ?? []) {
      if (seen.has(child)) continue;
      seen.add(child);
      scope.push(child);
    }
  }
  return scope;
}
