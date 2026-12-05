# 1. Visão geral

## 1.1 Objetivo

Evoluir gradualmente o painel existente para um sistema modular de gestão de demandas, orçamento, empenhos e alocações orçamentárias, preservando o funcionamento do painel durante a transição.

## 1.2 Escopo pretendido

O escopo-alvo inclui cadastro e acompanhamento de demandas por unidade, usuários e perfis, orçamento e empenhos, alocações e saldos, movimentações, permissões hierárquicas, auditoria, dashboard, importação/exportação e preparação para integrações externas.

## 1.3 Estado atual

O estado inicial está documentado em [Diagnóstico da Fase 0](./DIAGNOSTICO-FASE-0.md). O painel HTML/JavaScript original foi preservado em `legacy/`. A aplicação ativa é um MVP Vite com autenticação Firebase, coleções Firestore, cadastros CRUD administrativos e importação das quatro planilhas atuais. A configuração de um projeto Firebase real e a migração de dados ainda estão pendentes.

## 1.4 Fora do escopo desta etapa

1. Não publicar o sistema em produção.
2. Não realizar integrações reais com sistemas externos.
3. Não migrar ou gravar os dados das planilhas.
4. Não presumir endpoints, formatos oficiais, credenciais ou regras ainda não confirmadas.
5. Não substituir nem remover o painel existente durante o diagnóstico.

## 1.5 Princípios de evolução

1. Separar apresentação, aplicação, domínio, persistência e integrações.
2. Manter a origem dos dados atrás de repositórios e contratos.
3. Aplicar autorização fora da interface, inclusive no backend e nas regras de persistência.
4. Usar valores inteiros em centavos para cálculos financeiros críticos.
5. Registrar decisões, riscos, pendências e testes por fase.
6. Usar dados fictícios explicitamente identificados em adaptadores simulados.

## 1.6 Tecnologias pretendidas

A especificação prevê HTML5, CSS, JavaScript modular, Vite, Firebase Authentication, Cloud Firestore, Firebase Storage, Cloud Functions, Hosting, Node.js, Python, Vitest e Firebase Emulator Suite. Essas tecnologias ainda não foram configuradas neste repositório.

## 1.7 Responsáveis e dependências

Responsáveis funcionais e técnicos não foram identificados nos arquivos analisados. Regras de negócio, classificação de dados, matriz detalhada de permissões e contratos de integração dependem de validação pelos responsáveis do projeto.
