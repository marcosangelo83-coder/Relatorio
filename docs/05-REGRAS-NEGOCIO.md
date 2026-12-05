# 1. Regras de negócio implementadas

## 1.1 Importação de planilhas

1. O nome do arquivo e a aba devem corresponder ao cadastro esperado.
2. Cabeçalhos são validados em cada posição; diferenças de quantidade ou nomes interrompem a prévia para evitar perda silenciosa.
3. Cabeçalhos duplicados são diferenciados pela posição, não por uma chave derivada apenas do texto.
4. Linhas completamente vazias são ignoradas; linhas parciais são importadas e podem ser completadas no sistema.
5. Reimportações não sobrescrevem documentos existentes.
6. A prévia apresenta contagens antes de gravação; a gravação só ocorre após confirmação do administrador.
7. Fórmulas sem valor calculado não são executadas; o texto da fórmula é mantido na origem para revisão.

## 1.2 Cadastro e valores

1. Campos não são obrigatórios nesta primeira migração, pois a fonte contém registros parciais e as regras funcionais ainda não foram validadas.
2. Valores monetários são convertidos para centavos inteiros antes de persistir.
3. Atualizações preservam origem e criador original.
4. Desativação e restauração são auditadas; cadastros não são apagados fisicamente pela aplicação.
5. Os dados importados da planilha de usuários não criam contas nem senhas no Firebase Authentication.
6. Demandas possuem situação própria (`PLANEJADA`, `EM_ANDAMENTO`, `CONCLUIDA`, `CANCELADA`), ano, natureza, indicação de exigência legal/norma e campos condicionais de urgência.
7. O ID Firestore da demanda aparece na tabela e no CSV público; relatórios agregam demandas ativas por ano.

## 1.3 Acesso

1. Login exige conta provisionada no Firebase Authentication e perfil ativo em `perfisAcesso/{uid}`.
2. `ADMINISTRADOR` pode consultar e alterar todos os cadastros.
3. Outros perfis ativos podem consultar todas as demandas; só podem criar, alterar e desativar demandas cuja unidade esteja em `perfisAcesso/{uid}.unidadesPermitidas`.
4. `unidadesPermitidas` é calculada pela interface (menu **Perfis de acesso**, somente ADMINISTRADOR) a partir da unidade do usuário e da hierarquia cadastrada no campo **Unidade superior** do cadastro de unidades; **Recalcular escopos pela hierarquia** reaplica após mudanças. As regras Firestore usam a lista gravada, não a hierarquia. COORDENADOR cadastra/edita demandas no escopo como o GESTOR, mas não faz vinculação orçamentária (PI, OS, Empenho) nem lê orçamentos (suposição: a especificação foi recebida truncada nesse ponto). Lista ausente ou vazia mantém o acesso somente de leitura.
5. Orçamento, unidades, usuários, contratos e itens de contrato continuam restritos a `ADMINISTRADOR`; apenas o GESTOR lê orçamentos para vincular recursos às demandas de sua competência.
6. `/consulta-publica` é anônima e somente leitura; lê apenas a projeção permitida `demandasPublicas`, sem acesso à coleção completa.
7. Não há cadastro público, mudança de próprio perfil ou provisionamento automático de administradores.
8. Vínculo orçamentário da demanda: `vinculoOrcamentario` (PI, Ordem de Serviço ou Empenho) exige o respectivo campo (`planoInterno`, `ordemServico`, `notaEmpenho`); `orcamentoId` referencia opcionalmente um registro de orçamento. A validação existe na interface e nas regras.
9. Excluir uma demanda significa desativá-la (exclusão lógica); exclusão física segue bloqueada para preservar dados e auditoria.

## 1.4 Fora do escopo atual

Alocações com transação financeira, sincronização bidirecional planilha-Firebase, exclusão física, integração externa (SIAFI, Compras.gov.br) e upload de documentos ainda não foram implementados. As contas de Authentication continuam criadas no Firebase Console; a interface só define o perfil da conta pelo UID.
