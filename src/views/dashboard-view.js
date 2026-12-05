import { element, updateNotice } from '../components/dom.js';
import { DATASETS, getDataset } from '../config/datasets.js';
import { formatCents } from '../utils/money.js';

function renderMetric(label, value, detail) {
  const card = element('article', 'metric-card');
  card.append(
    element('p', 'metric-label', label),
    element('p', 'metric-value', value),
    element('p', 'metric-detail', detail)
  );
  return card;
}

function sumCents(records, fieldKey) {
  return records.reduce((sum, record) => {
    const value = record.campos?.[fieldKey];
    return Number.isSafeInteger(value) ? sum + BigInt(value) : sum;
  }, 0n);
}

function renderAnnualReport(records) {
  const annual = new Map();
  for (const record of records) {
    const year = String(record.campos?.anoOrcamento ?? '').trim() || 'Sem ano';
    const summary = annual.get(year) || {
      year,
      count: 0,
      completed: 0,
      urgent: 0,
      estimatedCents: 0n
    };
    summary.count += 1;
    if (record.campos?.statusDemanda === 'CONCLUIDA') summary.completed += 1;
    if (record.campos?.urgente === true) summary.urgent += 1;
    const amount = record.campos?.valorEstimadoCentavos;
    if (Number.isSafeInteger(amount)) summary.estimatedCents += BigInt(amount);
    annual.set(year, summary);
  }

  const card = element('section', 'content-card');
  card.append(
    element('h2', '', 'Relatório anual de demandas'),
    element('p', 'muted', 'Totais agrupados pelo ano da demanda. Os valores consideram os cadastros ativos.')
  );
  const wrapper = element('div', 'table-scroll');
  const table = element('table', 'data-table');
  const header = element('tr');
  for (const label of ['Ano', 'Demandas', 'Concluídas', 'Urgentes', 'Valor estimado']) {
    header.append(element('th', '', label));
  }
  const head = element('thead');
  head.append(header);
  const body = element('tbody');
  const summaries = [...annual.values()]
    .sort((a, b) => b.year.localeCompare(a.year, 'pt-BR', { numeric: true }));
  if (!summaries.length) {
    const row = element('tr');
    const empty = element('td', 'empty-state', 'Ainda não há demandas cadastradas.');
    empty.colSpan = 5;
    row.append(empty);
    body.append(row);
  }
  for (const summary of summaries) {
    const row = element('tr');
    for (const value of [
      summary.year,
      String(summary.count),
      String(summary.completed),
      String(summary.urgent),
      formatCents(summary.estimatedCents)
    ]) row.append(element('td', '', value));
    body.append(row);
  }
  table.append(head, body);
  wrapper.append(table);
  card.append(wrapper);
  return card;
}

/** Carrega somente as coleções liberadas ao perfil e monta a visão anual. */
export async function renderDashboard(content, repository, profile, message, isCurrentPage) {
  const notice = content.querySelector('[data-notice]');
  content.replaceChildren(notice);
  updateNotice(content, message);
  const heading = element('div', 'page-heading');
  heading.append(
    element('p', 'eyebrow', 'Painel SEGES'),
    element('h1', '', 'Painel de Gestão de Demandas SEGES'),
    element('p', 'muted', 'Acompanhe o andamento das demandas e consulte os totais por ano.')
  );
  content.append(heading);

  const loading = element('p', 'muted', 'Consultando os cadastros...');
  content.append(loading);
  try {
    const readableDatasets = profile.perfil === 'ADMINISTRADOR'
      ? DATASETS
      : [getDataset('demandas')];
    const loaded = await Promise.all(readableDatasets.map(async (dataset) => [
      dataset.id,
      await repository.list(dataset)
    ]));
    if (!content.isConnected || !isCurrentPage()) return;
    const recordsByDataset = new Map(loaded);
    const allDemandRecords = recordsByDataset.get('demandas') || [];
    const activeDemands = allDemandRecords.filter((record) => record.ativo !== false);
    const completed = activeDemands.filter((record) => record.campos?.statusDemanda === 'CONCLUIDA');
    const urgent = activeDemands.filter((record) => record.campos?.urgente === true);
    const budget = (recordsByDataset.get('orcamentos') || []).filter((record) => record.ativo !== false);
    const totalActive = [...recordsByDataset.values()]
      .flat()
      .filter((record) => record.ativo !== false).length;
    loading.remove();

    const metrics = element('section', 'metrics-grid');
    metrics.append(
      renderMetric('Demandas ativas', String(activeDemands.length), 'Base completa para consulta'),
      renderMetric('Concluídas', String(completed.length), 'Situação concluída'),
      renderMetric('Urgentes', String(urgent.length), 'Demandas com indicador de urgência'),
      renderMetric(
        'Cadastros ativos',
        String(totalActive),
        profile.perfil === 'ADMINISTRADOR' ? 'Demandas e cadastros de apoio' : 'Demandas disponíveis'
      )
    );
    if (profile.perfil === 'ADMINISTRADOR') {
      metrics.append(renderMetric(
        'Saldo orçamentário',
        formatCents(sumCents(budget, 'saldoCentavos')),
        'Conforme a planilha de orçamento'
      ));
    }
    content.append(metrics, renderAnnualReport(activeDemands));
  } catch (error) {
    loading.textContent = `Não foi possível carregar o painel: ${error.message}`;
    loading.className = 'form-error';
  }
}
