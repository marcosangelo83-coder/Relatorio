import { actionButton, element, updateNotice } from '../components/dom.js';
import { SPREADSHEET_DATASETS } from '../config/datasets.js';

export function renderImportPage(content, preview, profile, message) {
  const notice = content.querySelector('[data-notice]');
  content.replaceChildren(notice);
  updateNotice(content, message);

  const heading = element('div', 'page-heading');
  heading.append(
    element('p', 'eyebrow', 'Migração de dados'),
    element('h1', '', 'Importar planilhas atuais'),
    element('p', 'muted', 'Selecione os quatro arquivos XLSX originais. A leitura e a pré-validação ocorrem no navegador.')
  );

  const warning = element('div', 'warning-card');
  warning.append(
    element('strong', '', 'Importação não destrutiva'),
    element('p', '', 'Linhas vazias são ignoradas. Cada linha com dados vira um cadastro, mesmo que esteja incompleta. Reimportar não sobrescreve registros existentes nem alterações feitas no sistema.')
  );
  const fileLabel = element('label', 'field-label', 'Arquivos XLSX');
  const fileInput = element('input', 'field-input');
  fileInput.type = 'file';
  fileInput.accept = '.xlsx';
  fileInput.multiple = true;
  fileInput.dataset.action = 'select-workbooks';
  fileLabel.append(fileInput);
  const supported = element('ul', 'source-list');
  for (const dataset of SPREADSHEET_DATASETS) supported.append(element('li', '', dataset.sourceFile));
  content.append(heading, warning, fileLabel, supported);

  if (!preview.length) return;
  const previewCard = element('section', 'content-card');
  previewCard.append(element('h2', '', 'Prévia da importação'));
  const list = element('div', 'preview-list');
  for (const item of preview) {
    const row = element('article', 'preview-item');
    const formulaCount = item.records.reduce(
      (sum, record) => sum + Object.keys(record.sourceFormulas || {}).length,
      0
    );
    row.append(
      element('strong', '', `${item.dataset.label} — ${item.dataset.sourceFile}`),
      element(
        'p',
        '',
        `${item.records.length} linhas com dados; ${item.blankRows} vazias; ${item.incompleteRows} parciais; ${formulaCount} fórmulas sem resultado calculado.`
      )
    );
    list.append(row);
  }
  previewCard.append(list);
  if (profile.perfil === 'ADMINISTRADOR') {
    previewCard.append(actionButton('Importar novos registros no Firebase', 'run-import', 'button button-primary'));
  } else {
    previewCard.append(element('p', 'muted', 'Apenas ADMINISTRADOR pode importar.'));
  }
  content.append(previewCard);
}
