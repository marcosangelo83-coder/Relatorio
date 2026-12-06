# Painel de Gestão de Demandas SEGES

## 1.1 Objetivo

Aplicação web modular em HTML, CSS e JavaScript, com Firebase Authentication e Cloud Firestore, para transformar as planilhas atuais em cadastros editáveis e produzir relatórios anuais.

## 1.2 Documentação

Consulte [visão geral](docs/01-VISAO-GERAL.md), [arquitetura](docs/03-ARQUITETURA.md), [modelo de dados](docs/04-MODELO-DADOS.md), [regras iniciais](docs/05-REGRAS-NEGOCIO.md) e [pendências](docs/15-PENDENCIAS.md).

## 1.3 Requisitos locais

1. Node.js compatível com Vite.
2. npm disponível como `npm.cmd` no PowerShell.
3. Projeto Firebase de desenvolvimento, ou Firebase Emulator Suite.
4. Uma conta Firebase Authentication provisionada e um perfil inicial de administrador.

## 1.4 Configuração Firebase

1. Copie `.env.example` para `.env.local` (o arquivo local deste ambiente já está preparado).
2. No Firebase Console, abra as configurações do aplicativo Web registrado e preencha `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID` e `VITE_FIREBASE_APP_ID`. O ID deste projeto é `demandas-a6aa3`; os demais valores devem ser copiados da configuração do aplicativo Web, sem suposições.
3. Não comite `.env.local`; ele é ignorado pelo Git.
4. Habilite o provedor de e-mail e senha no Firebase Authentication.
5. Publique `firestore.rules` antes de usar os cadastros.
6. Crie uma conta no Firebase Authentication por um processo administrativo autorizado.
7. No Firestore, crie `perfisAcesso/{uid}` para a conta administrativa com `nome`, `email`, `perfil: "ADMINISTRADOR"`, `ativo: true` e `unidadeId: null`.
8. Não existe criação pública de contas, criação de senhas a partir da planilha nem bootstrap automático de administrador.

Para perfis `GESTOR` e `COORDENADOR`, provisionados pela administração, use `unidadesPermitidas: ["nome exato da unidade", "..."]`. A lista deve conter a unidade do usuário e todas as unidades subordinadas autorizadas (diretoria, coordenações e níveis abaixo), usando os mesmos nomes do campo `campos.unidade` das demandas. A lista é verificada nas regras do Firestore; ausente ou vazia, o usuário mantém consulta às demandas, mas não pode criar/alterar.

Um JSON de Service Account é uma credencial administrativa de servidor e não substitui a configuração da aplicação web. Nunca o copie para `.env.local`, `src/`, `public/` ou `dist/`; a interface usa os campos `VITE_FIREBASE_*` da configuração de aplicativo Web no Firebase Console. Arquivos de Service Account são ignorados pelo Git.

Para usar os emuladores, configure `VITE_USE_FIREBASE_EMULATOR=true` e os endereços/portas do Auth e Firestore no `.env.local`; inicie o Firebase Emulator Suite em outro terminal.

## 1.5 Execução e validação

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd test
npm.cmd run build
```

## 1.6 Importação das planilhas

1. Entre com perfil `ADMINISTRADOR`.
2. Abra **Importar planilhas** e selecione os arquivos atuais. Nenhum dado pessoal está embutido no bundle web.
3. Revise contagens de linhas vazias/incompletas antes de confirmar.
4. Importe os novos registros para as coleções `demandas`, `orcamentos`, `unidades` e `usuarios`.
5. Edite e desative/restaure os cadastros pelas telas correspondentes. Contratos e itens de contrato são cadastros manuais.

A importação usa nome da planilha, aba e número da linha como identificador de origem. Ela ignora linhas completamente vazias, preserva cabeçalhos repetidos por posição e não sobrescreve registros existentes em reimportações. Valores monetários são persistidos em centavos inteiros. Fórmulas sem resultados calculados são guardadas como metadados de origem, nunca executadas. Dados do cadastro de usuários são somente registros de perfil e não criam contas de autenticação.

## Consulta pública

A rota `/consulta-publica` é acessível sem login e permite filtrar e exportar CSV em modo somente leitura. Ela consulta exclusivamente `demandasPublicas`, uma projeção sincronizada pelo sistema que contém apenas ID, ano, unidade, área, objeto, situação, natureza, valor estimado, urgência e prazo. Justificativas, e-mails, notas internas e demais campos completos não são lidos nem exportados por essa tela. Ao reimportar as planilhas de demandas, registros já existentes também têm sua projeção sincronizada sem sobrescrever o cadastro interno.

## Orçamento, reservas e vinculações

O menu **Orçamento** usa coleções separadas para limites, reservas, vinculações financeiras e movimentações; o cadastro de `orcamentos` importado da planilha permanece preservado como origem legada. O disponível é calculado em centavos como limite atualizado menos reservas em aberto e valores vinculados; empenhos são uma parcela do vinculado. `ADMINISTRADOR` cadastra/ajusta limites e `ADMINISTRADOR`/`GESTOR` executam reservas, conversões e registros de empenho. A unidade da demanda deve estar na hierarquia atendida pelo limite.

As transações e as regras correspondentes estão apenas no código local desta branch. Não houve gravação em dados reais, publicação de regras, deploy ou push; valide `firestore.rules` com o Emulator Suite e confirme a matriz de permissões antes de habilitar o módulo em qualquer projeto Firebase.

## Acesso e segurança

`ADMINISTRADOR` pode gerenciar todos os cadastros. Perfis ativos com `unidadesPermitidas` podem consultar todas as demandas, mas criar, alterar e desativar somente demandas cuja unidade esteja exatamente na lista provisionada. As regras do Firestore repetem a validação, portanto a restrição não depende apenas da interface. Cadastros de apoio e orçamento legado permanecem restritos ao administrador, com leitura do orçamento legado para `GESTOR`; o novo ledger financeiro também é acessível a `GESTOR`, conforme descrito acima.

O painel legado e sua planilha ficam fora do build de Hosting para não publicar os dados-fonte. Eles podem ser abertos no servidor de desenvolvimento pelo link **Abrir painel legado**.

Não publique sem configurar Firebase, revisar e publicar as regras, provisionar as listas de unidades autorizadas e validar a projeção da consulta pública. A aplicação não contém credenciais nem integrações externas reais.
