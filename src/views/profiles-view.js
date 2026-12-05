import { actionButton, element, updateNotice } from '../components/dom.js';
import { ACCESS_PROFILES } from '../services/access-profiles.js';

function profileControl(labelText, name, value = '', type = 'text', options = []) {
  const label = element('label', 'field-label', labelText);
  let input;
  if (type === 'unit') {
    input = element('select', 'field-input');
    input.append(new Option('Selecione...', ''));
    const known = !value || options.includes(value) ? options : [...options, value];
    for (const unit of known) input.append(new Option(unit, unit));
    input.value = value;
  } else if (type === 'perfil') {
    input = element('select', 'field-input');
    for (const profile of ACCESS_PROFILES) input.append(new Option(profile, profile));
    input.value = value || 'GESTOR';
  } else if (type === 'checkbox') {
    input = element('input');
    input.type = 'checkbox';
    input.checked = value !== false;
    label.classList.add('checkbox-field-label');
  } else {
    input = element('input', 'field-input');
    input.type = type;
    input.value = value;
    input.autocomplete = 'off';
  }
  input.name = name;
  label.append(input);
  return label;
}

export function openProfileDialog(root, profile = null, unitOptions = []) {
  const dialog = element('dialog', 'record-dialog');
  const form = element('form', 'profile-form');
  const header = element('div', 'dialog-heading');
  header.append(
    element('h2', '', profile ? 'Editar perfil de acesso' : 'Novo perfil de acesso'),
    actionButton('Fechar', 'close-dialog', 'button button-quiet')
  );
  const fields = element('div', 'form-grid');
  const uidLabel = profileControl(
    profile ? 'UID da conta (Firebase Authentication)' : 'UID de conta existente (opcional)',
    'uid',
    profile?.id ?? ''
  );
  if (profile) uidLabel.querySelector('input').readOnly = true;
  fields.append(
    uidLabel,
    profileControl('Nome', 'nome', profile?.nome ?? ''),
    profileControl('E-mail', 'email', profile?.email ?? '', 'email'),
    ...(profile ? [] : [profileControl('Senha inicial (sem UID; trocada no primeiro acesso)', 'senhaInicial', '', 'password')]),
    profileControl('Perfil', 'perfil', profile?.perfil, 'perfil'),
    profileControl('Unidade (sigla)', 'unidadeBase', profile?.unidadeId ?? '', 'unit', unitOptions),
    profileControl('Perfil ativo', 'ativo', profile?.ativo, 'checkbox')
  );
  const hint = element(
    'p',
    'muted',
    'GESTOR e COORDENADOR recebem automaticamente a unidade informada e suas subordinadas, conforme a hierarquia cadastrada.'
  );
  const error = element('p', 'form-error');
  error.dataset.formError = '';
  const footer = element('div', 'dialog-actions');
  const submit = element('button', 'button button-primary', 'Salvar');
  submit.type = 'submit';
  footer.append(actionButton('Cancelar', 'close-dialog', 'button button-secondary'), submit);
  form.append(header, fields, hint, error, footer);
  dialog.append(form);
  root.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.showModal();
}

export function profileValuesFromForm(form) {
  const data = new FormData(form);
  return {
    uid: data.get('uid'),
    nome: data.get('nome'),
    email: data.get('email'),
    senhaInicial: data.get('senhaInicial') ?? '',
    perfil: data.get('perfil'),
    unidadeBase: data.get('unidadeBase'),
    ativo: data.has('ativo')
  };
}

export async function renderProfilesPage(content, service, message, isCurrentPage) {
  const notice = content.querySelector('[data-notice]');
  content.replaceChildren(notice);
  updateNotice(content, message);
  const heading = element('div', 'page-heading');
  heading.append(
    element('p', 'eyebrow', 'Administração'),
    element('h1', '', 'Perfis de acesso'),
    element(
      'p',
      'muted',
      'Defina o perfil e a unidade de cada conta. A conta deve existir antes no Firebase Authentication.'
    )
  );
  const toolbar = element('div', 'toolbar');
  toolbar.append(
    actionButton('Novo perfil', 'new-profile', 'button button-primary'),
    actionButton('Recalcular escopos pela hierarquia', 'recalculate-scopes', 'button button-secondary')
  );
  content.append(heading, toolbar);

  const loading = element('p', 'muted', 'Carregando perfis...');
  content.append(loading);
  try {
    const profiles = await service.list();
    if (!content.isConnected || !isCurrentPage()) return [];
    loading.remove();
    const wrapper = element('div', 'table-scroll');
    const table = element('table', 'data-table');
    const head = element('thead');
    const headRow = element('tr');
    for (const title of ['Nome', 'E-mail', 'Perfil', 'Unidade', 'Unidades permitidas', 'Situação', 'Ações']) {
      headRow.append(element('th', '', title));
    }
    head.append(headRow);
    const body = element('tbody');
    for (const profile of profiles) {
      const row = element('tr');
      row.append(
        element('td', '', profile.nome ?? ''),
        element('td', '', profile.email ?? ''),
        element('td', '', profile.perfil ?? ''),
        element('td', '', profile.unidadeId ?? ''),
        element('td', '', (profile.unidadesPermitidas ?? []).join('; ')),
        element('td', '', profile.ativo === true ? 'Ativo' : 'Inativo')
      );
      const actions = element('td', 'row-actions');
      const edit = actionButton('Editar', 'edit-profile', 'button button-small');
      edit.dataset.record = profile.id;
      actions.append(edit);
      row.append(actions);
      body.append(row);
    }
    if (profiles.length === 0) {
      const row = element('tr');
      const cell = element('td', 'empty-state', 'Nenhum perfil encontrado.');
      cell.colSpan = 7;
      row.append(cell);
      body.append(row);
    }
    table.append(head, body);
    wrapper.append(table);
    content.append(wrapper);
    return profiles;
  } catch (error) {
    loading.textContent = `Não foi possível carregar os perfis: ${error.message}`;
    loading.className = 'form-error';
    return [];
  }
}
