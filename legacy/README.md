# 1. Backup do painel legado

## 1.1 Conteúdo

Esta pasta preserva cópias do painel no estado encontrado durante o diagnóstico:

1. `index.html`
2. `script.js`
3. `demandas.xlsx`

O painel busca `demandas.xlsx` relativamente à página e depende da biblioteca XLSX carregada por CDN. Sirva esta pasta por HTTP para reproduzir o carregamento de dados; o acesso direto via `file://` pode não permitir `fetch`.

## 1.2 Limites do backup

As planilhas `Cadastro de Orçamento.xlsx`, `Cadastro de Unidades.xlsx` e `Cadastro de usuários.xlsx` não são consumidas pelo painel atual e não foram copiadas. Permanecem nos locais originais sem alteração. A cópia de `demandas.xlsx` preserva o estado atual do arquivo de origem; o arquivo original não foi sobrescrito.

## 1.3 Finalidade

Usar esta cópia somente como referência e recuperação do painel anterior durante a evolução. Não representa a implementação modular futura nem uma cópia de produção.
