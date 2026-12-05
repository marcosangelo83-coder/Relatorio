# 1. Progresso do projeto

## 1.1 Estado geral

O trabalho foi reiniciado usando as quatro planilhas atuais como fontes de migração. A aplicação Vite modular agora inclui cadastros de demandas, orçamento, unidades, usuários, contratos e itens; relatórios anuais; escopo de edição por unidade; e consulta pública com exportação. A conexão a um projeto Firebase real e a importação dos dados ainda dependem de configuração e provisionamento administrativo.

## 1.2 Fases

| Fase | Estado | Evidência / observação |
|---|---|---|
| 0 — Diagnóstico | Concluída | [Diagnóstico da Fase 0](./DIAGNOSTICO-FASE-0.md); backup legado preservado. |
| 1 — Organização inicial | Concluída | Vite, CSS separado, módulos, configuração Firebase e estrutura de testes criados. |
| 2 — Modularização | MVP implementado | Cadastros genéricos para quatro planilhas e dois cadastros manuais, repositório Firestore e auditoria. |
| 3 — Firebase | Código pronto; ambiente pendente | Regras incluem escopo de unidade e projeção pública; falta configurar projeto, provisionar perfis e validar em emulador. |
| 4 — Autenticação | MVP implementado | Login por e-mail/senha com verificação de perfil ativo; sem cadastro público. |
| Importação de planilhas | MVP implementado | Prévia local, validação de cabeçalhos e inclusão idempotente de linhas não vazias. |
| 5–13 — Hierarquia, alocações, integrações e demais testes | Parcial | Edição por unidade e consulta pública estão no MVP; alocações e integrações continuam pendentes. |

## 1.3 Implementação desta etapa

1. Criados `package.json`, Vite, `.env.example`, configuração Firebase e regras Firestore.
2. O painel oferece dashboard anual, CRUD de demandas, orçamento, unidades, usuários, contratos e itens, busca e desativação lógica.
3. A tela de importação aceita os quatro arquivos atuais, mostra contagens e grava novos registros sem substituir edições existentes.
4. Demandas exibem ID e ano, situação concluída, natureza, requisitos legais e dados de urgência.
5. Usuários ativos consultam todas as demandas; as regras autorizam escrita apenas às unidades provisionadas em `unidadesPermitidas`.
6. A consulta `/consulta-publica` é somente leitura, expõe uma projeção limitada e oferece exportação CSV.
7. Os valores monetários persistidos são centavos inteiros; campos repetidos no Excel são diferenciados pela posição.
8. O painel original e a cópia da planilha de demandas permanecem em `legacy/`.
9. Documentados [modelo de dados](./04-MODELO-DADOS.md) e [regras de negócio](./05-REGRAS-NEGOCIO.md).

## 1.4 Dados e limites

As quatro planilhas originais não foram alteradas. `demandas.xlsx` já estava modificado no Git antes desta etapa; as demais planilhas continuam não rastreadas e não foram adicionadas ao Git. A planilha de usuários contém 51 linhas não vazias, mas apenas uma linha com nome, perfil e e-mail preenchidos; os demais registros parciais são preservados para revisão. Nenhuma linha foi gravada no Firebase porque não há configuração ou autorização de projeto disponível.

## 1.5 Validação executada

1. `npm.cmd test` — 14 testes aprovados.
2. `npm.cmd run build` — build concluído.
3. `npm.cmd audit` — nenhuma vulnerabilidade reportada após atualização das dependências transitivas.
4. Leitura de validação das quatro planilhas atuais — 60 demandas, 5 registros de orçamento, 51 unidades e 51 linhas do cadastro de usuários.
5. Três fórmulas sem resultados calculados foram encontradas na planilha de orçamento e são preservadas como metadados de origem.

O build separa a leitura XLSX em um chunk próprio, ainda acima do limite de tamanho recomendado pelo Vite. A rota pública foi visualmente validada até a tela de configuração Firebase, pois não há projeto configurado. O Emulator Suite não iniciou porque o ambiente possui Java 8, abaixo do requisito do Firebase CLI (JDK 21); as regras precisam ser exercitadas em ambiente compatível.

## 1.7 Módulo financeiro

Na branch `feature/orcamento-reservas-vinculacoes`, foi adicionada uma interface financeira com cadastro/ajuste controlado de limites, reservas associadas a demandas, conversão em PI/Ordem de Serviço/Empenho, registro de empenhos, relatório consolidado e histórico append-only. Os registros novos usam coleções separadas do `orcamentos` legado. O domínio, as transações Firestore e as regras locais cobrem hierarquia, autorização e cálculo de valores. O empenhado é tratado como subconjunto do valor vinculado.

Validação desta implementação: `npm.cmd test` — 34 testes aprovados; `npm.cmd run build` — concluído. As regras ainda não foram executadas no Emulator Suite (Java disponível: 8) nem publicadas. Não houve alteração de dados Firebase, deploy ou push.

## 1.6 Próxima ação

Configurar o Firebase de desenvolvimento, provisionar o perfil `ADMINISTRADOR` e as listas `unidadesPermitidas`, validar as regras em um Emulator Suite com JDK 21 e importar as planilhas para gerar as projeções públicas.
