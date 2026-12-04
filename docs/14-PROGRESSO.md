# 1. Progresso do projeto

## 1.1 Estado geral

O trabalho foi reiniciado pela Fase 0 conforme solicitado. A Fase 0 foi concluída em 4 de dezembro de 2026, com inventário, inspeção estrutural das planilhas, análise do HTML/JavaScript, diagnóstico documentado e cópia de segurança local do painel legado.

## 1.2 Fases

| Fase | Estado | Evidência / observação |
|---|---|---|
| 0 — Diagnóstico | Concluída | [Diagnóstico da Fase 0](./DIAGNOSTICO-FASE-0.md); backup em `legacy/`. |
| 1 — Organização inicial | Não iniciada | Aguardando validação das pendências e decisão para iniciar a refatoração. |
| 2 — Modularização | Não iniciada | Depende da organização inicial. |
| 3 — Firebase | Não iniciada | Exige configuração por ambiente, emuladores e regras. |
| 4–13 — Funcionalidades, integrações e testes | Não iniciadas | Conforme plano descrito na especificação do projeto. |

## 1.3 Arquivos criados nesta etapa

1. `docs/DIAGNOSTICO-FASE-0.md`
2. `docs/01-VISAO-GERAL.md`
3. `docs/03-ARQUITETURA.md`
4. `docs/14-PROGRESSO.md`
5. `docs/15-PENDENCIAS.md`
6. `docs/adr/ADR-001-ARQUITETURA-MODULAR.md`
7. `legacy/README.md`
8. Cópias de `index.html`, `script.js` e `demandas.xlsx` em `legacy/`.

## 1.4 Arquivos originais preservados

Nenhum arquivo original foi editado nesta etapa. `demandas.xlsx` já estava marcado como modificado no Git ao reiniciar a análise; as outras planilhas de orçamento, unidades e usuários permanecem no local original e não foram copiadas nem alteradas.

## 1.5 Validação executada

Foi feita inspeção estrutural dos quatro arquivos XLSX (nomes de planilhas, dimensões e cabeçalhos), inspeção de `index.html` e `script.js`, busca por estilos inline, scripts embutidos, manipuladores HTML e uso de `innerHTML`, além da verificação do estado do Git.

Não há build, lint ou suíte de testes configurados para executar na Fase 0. Nenhuma refatoração ou integração foi iniciada.

## 1.6 Próxima ação

Revisar [Pendências](./15-PENDENCIAS.md), especialmente a divergência do cabeçalho da nota de empenho e o tratamento de dados pessoais, antes de iniciar a Fase 1.
