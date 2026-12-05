# 1. Diagnóstico da Fase 0

## 1.1 Objetivo e escopo

Registrar o estado encontrado antes da organização do projeto, incluindo a interface, o JavaScript, a estrutura das planilhas e os riscos observáveis. A análise limitou-se à estrutura e aos cabeçalhos dos arquivos; os valores das células não foram reproduzidos nesta documentação.

## 1.2 Inventário

| Arquivo | Finalidade observada |
|---|---|
| `index.html` | Painel de gestão de demandas, com 588 linhas. |
| `script.js` | Carregamento, filtros, indicadores, tabelas e exportação, com 680 linhas. |
| `demandas.xlsx` | Fonte carregada pelo painel. A planilha `Export` tem 61 linhas incluindo cabeçalho e 15 colunas. |
| `Cadastro de Orçamento.xlsx` | Planilha `Planilha1`, 11 linhas incluindo cabeçalho e 9 colunas. |
| `Cadastro de Unidades.xlsx` | Planilha `Estrutura`, 52 linhas incluindo cabeçalho e 8 colunas. |
| `Cadastro de usuários.xlsx` | Planilha `Planilha1`, 52 linhas incluindo cabeçalho e 6 colunas. |

O painel atual carrega somente `demandas.xlsx`. As outras três planilhas foram identificadas no diretório, mas não são lidas por `script.js`.

## 1.3 Interface e apresentação

`index.html` contém a estrutura de filtros, KPIs e quatro tabelas, além de eventos declarados nos atributos HTML, como `onclick` e `onkeyup`. Não foram encontrados atributos `style` nem blocos `<style>`. A apresentação depende principalmente de classes Tailwind carregadas por CDN; Font Awesome e a biblioteca XLSX também são carregadas externamente por CDN.

Não há arquivos CSS separados no inventário atual. O JavaScript modifica `style.display` para filtrar opções, além de alterar conteúdo e classes do DOM.

## 1.4 JavaScript e origem dos dados

`script.js` concentra o estado global em `window.state`, expõe manipuladores no objeto `window` e combina leitura do Excel, filtragem, renderização e exportação. O arquivo busca `./demandas.xlsx`, converte a primeira planilha em registros e exporta os dados filtrados para XLSX.

O código usa `innerHTML` para montar opções e linhas de tabela, interpolando valores provenientes da planilha sem escape explícito. Isso deve ser tratado como risco de injeção de marcação/script ao modularizar a renderização. Não foi feita prova de exploração nem alteração nesta fase.

Os valores são convertidos e somados como números JavaScript; o protótipo não implementa o requisito futuro de armazenar e calcular valores financeiros críticos em centavos inteiros.

## 1.5 Compatibilidade entre painel e planilha

O mapeamento de filtro da coluna de empenho em `script.js` procura o cabeçalho `Nº Empenho`. A planilha `demandas.xlsx` atualmente apresenta `Nota de Empenho`. A diferença precisa ser validada com a área responsável; pode fazer a coluna/filtro de empenho deixar de exibir ou filtrar o valor esperado.

As demais colunas observadas na planilha incluem informações de orçamento, demanda, contratação, empenho e justificativa. A semântica, a obrigatoriedade e as regras de validação ainda precisam ser confirmadas antes de definir modelos de domínio ou migrações.

## 1.6 Estado do repositório e preservação

Na reanálise, `demandas.xlsx` aparece modificado no Git e as planilhas de orçamento, unidades e usuários aparecem como não rastreadas. Essas alterações foram preservadas; nenhum dado original foi sobrescrito. O backup em `legacy/` contém cópias do HTML, do JavaScript e da planilha de demandas, que são os arquivos necessários para executar a versão atual do painel.

## 1.7 Limitações e riscos iniciais

1. A especificação futura excede substancialmente o protótipo existente; autenticação, autorização, persistência, auditoria, Cloud Functions, regras Firestore, importação e integrações não estão implementadas.
2. O projeto ainda não possui configuração Vite, `package.json`, arquivos CSS próprios, testes automatizados ou configuração de emuladores.
3. Eventos inline e funções globais acoplam a interface ao script.
4. A interpolação de dados da planilha em `innerHTML` precisa ser substituída por renderização segura.
5. A mudança do cabeçalho de empenho requer decisão funcional antes de alterar o mapeamento.
6. Os dados das planilhas de usuários e unidades podem conter informações pessoais; limitar acesso e definir tratamento, retenção e importação antes de utilizá-las.

## 1.8 Próximo passo

Tratar este documento como linha de base da Fase 0. Antes da Fase 1, validar a compatibilidade das colunas e o escopo dos dados com os responsáveis, mantendo o painel funcional e sem ativar integrações reais.
