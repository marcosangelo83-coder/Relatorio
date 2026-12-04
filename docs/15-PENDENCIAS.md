# 1. Pendências

## 1.1 Antes da Fase 1

1. Validar com os responsáveis a mudança do campo de empenho de `Nº Empenho` para `Nota de Empenho` e decidir o nome canônico do campo.
2. Confirmar quais planilhas são fontes oficiais, quem pode acessá-las e como os arquivos de usuários/unidades devem ser protegidos.
3. Definir dicionários de dados, campos obrigatórios, formatos, estados e regras de validação para cada entidade.
4. Confirmar que os KPIs e agrupamentos atuais devem ser mantidos durante a organização.

## 1.2 Antes de autenticação e autorização

1. Definir responsáveis funcionais e técnicos.
2. Validar perfis, hierarquia organizacional, situações de usuário e escopos de registros.
3. Definir política de retenção, auditoria, anexos, classificação de dados e tratamento de erros.
4. Aprovar as regras de acesso no backend e no Firestore; controles visuais não são suficientes.

## 1.3 Antes de integração e migração

1. Obter documentação oficial, autorização e credenciais fora do repositório para cada integração real.
2. Confirmar formatos de origem, estratégia de sincronização, idempotência e tratamento de divergências.
3. Definir processo de importação com dry-run, relatório, confirmação e recuperação.
4. Verificar a qualidade e semântica dos dados antes de migrar; esta fase examinou apenas estrutura e cabeçalhos.

## 1.4 Ferramentas e validação

1. Configurar Vite, Vitest, Firebase Emulator Suite e fluxos de lint/build em fase posterior.
2. Criar testes de regressão para filtros, consolidações e exportação antes da modularização.
3. Adotar renderização segura de dados externos ao substituir o uso atual de `innerHTML`.
4. Definir pipeline e critérios de implantação; não há implantação configurada nesta fase.
