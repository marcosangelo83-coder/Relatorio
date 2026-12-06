import { DATASETS } from '../config/datasets.js';
import { actionButton, element } from '../components/dom.js';
import { canManageBudget } from '../services/demand-permissions.js';

export function renderShell(root, user, profile, page) {
  root.replaceChildren();
  const isAdministrator = profile.perfil === 'ADMINISTRADOR';
  const shell = element('div', 'app-shell');
  const header = element('header', 'app-header');
  const identity = element('div', 'brand');
  identity.append(
    element('span', 'brand-mark', 'SEGES'),
    element('div', '', 'Painel de Gestão de Demandas SEGES')
  );
  const account = element('div', 'account-area');
  account.append(
    element('span', 'account-name', profile.nome || user.email),
    element('span', 'role-chip', profile.perfil || 'PERFIL NÃO DEFINIDO'),
    actionButton('Sair', 'sign-out', 'button button-quiet')
  );
  header.append(identity, account);

  const layout = element('div', 'app-layout');
  const navigation = element('nav', 'side-navigation');
  navigation.setAttribute('aria-label', 'Navegação principal');
  const pageItems = [
    { id: 'dashboard', label: 'Visão geral' },
    { id: 'demandas', label: 'Demandas' },
    ...(canManageBudget(profile) ? [{ id: 'gestao-orcamentaria', label: 'Orçamento' }] : []),
    ...(isAdministrator
      ? DATASETS
        .filter((dataset) => !['demandas', 'itensContrato'].includes(dataset.id))
        .map((dataset) => dataset.id === 'contratos'
          ? { id: 'contratos', label: 'Contratos e itens', also: ['itensContrato'] }
          : { id: dataset.id, label: dataset.label })
      : []),
    ...(isAdministrator ? [{ id: 'perfis', label: 'Perfis de acesso' }] : []),
    ...(isAdministrator ? [{ id: 'importacao', label: 'Importar planilhas' }] : [])
  ];
  for (const item of pageItems) {
    const navButton = actionButton(
      item.label,
      'navigate',
      `nav-button${page === item.id || item.also?.includes(page) ? ' is-active' : ''}`
    );
    navButton.dataset.page = item.id;
    navigation.append(navButton);
  }
  if (import.meta.env.DEV) {
    const legacyLink = element('a', 'legacy-link', 'Abrir painel legado');
    legacyLink.href = '/legacy/index.html';
    legacyLink.target = '_blank';
    legacyLink.rel = 'noopener noreferrer';
    navigation.append(legacyLink);
  }
  const publicLink = element('a', 'legacy-link', 'Consulta pública');
  publicLink.href = '/consulta-publica';
  navigation.append(publicLink);

  const content = element('section', 'page-content');
  content.id = 'page-content';
  const notice = element('div', 'notice');
  notice.dataset.notice = '';
  notice.setAttribute('role', 'status');
  notice.hidden = true;
  content.append(notice);
  layout.append(navigation, content);
  shell.append(header, layout);
  root.append(shell);
  return content;
}
