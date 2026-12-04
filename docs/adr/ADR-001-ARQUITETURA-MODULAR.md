# ADR-001 — Arquitetura modular

## 1. Estado

Aceito como diretriz de evolução do projeto; implementação ainda não iniciada.

## 2. Contexto

O protótipo atual concentra apresentação, estado, processamento de planilha, filtros, renderização e exportação em uma página HTML e um script global. O escopo futuro inclui regras de negócio, permissões, persistência Firebase, auditoria, importação e integrações, aumentando o risco de acoplamento se essas responsabilidades permanecerem no mesmo módulo.

## 3. Decisão

Evoluir gradualmente para módulos separados por responsabilidade, com limites entre apresentação, aplicação, domínio, infraestrutura e integrações. A interface dependerá de serviços/casos de uso; persistência e sistemas externos serão acessados por contratos implementados por adaptadores. Preservar o painel atual enquanto cada capacidade é migrada.

## 4. Alternativas consideradas

1. Reescrever o sistema integralmente antes de validar o comportamento existente.
2. Manter a lógica e as dependências diretamente na interface.
3. Migrar gradualmente, mantendo o painel legado como referência de comportamento.

A terceira alternativa foi escolhida por reduzir o risco de interromper o painel e permitir validação incremental.

## 5. Consequências

1. O projeto exigirá contratos, testes e documentação de fronteiras entre módulos.
2. A migração será incremental e pode manter temporariamente código legado.
3. Integrações e persistência poderão ser substituídas sem depender da interface.
4. A decisão não aprova endpoints, credenciais ou integrações reais.
5. A Fase 1 deverá definir a estrutura mínima executável antes de introduzir Firebase.

## 6. Riscos e pendências

Validar a separação proposta com os requisitos funcionais e de segurança antes da implementação. Testes de regressão para o painel atual ainda não existem e precisam ser definidos como parte da organização inicial.

## 7. Histórico

1. 2026-12-04 — Diretriz registrada durante o reinício do trabalho pela Fase 0.
