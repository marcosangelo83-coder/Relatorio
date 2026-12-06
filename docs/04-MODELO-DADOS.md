# 1. Modelo de dados

## 1.1 Objetivo

Descrever as coleções iniciais do Firestore e o mapeamento posicional das planilhas atuais, preservando valores de origem e cabeçalhos repetidos.

## 1.2 Coleções iniciais

| Coleção | Origem | Registros não vazios observados |
|---|---|---:|
| `demandas` | `demandas.xlsx`, aba `Export` | 60 |
| `orcamentos` | `Cadastro de Orçamento.xlsx`, aba `Planilha1` (legado) | 5 |
| `limitesOrcamentarios` | Cadastro financeiro manual | Conforme cadastro |
| `reservasOrcamentarias` | Movimentações financeiras | Conforme operações |
| `vinculacoesFinanceiras` | Conversões de reservas | Conforme operações |
| `movimentacoesOrcamentarias` | Histórico append-only do módulo financeiro | Conforme operações |
| `unidades` | `Cadastro de Unidades.xlsx`, aba `Estrutura` | 51 |
| `usuarios` | `Cadastro de usuários.xlsx`, aba `Planilha1` | 51 |
| `contratos` | Cadastro manual no sistema | Conforme cadastro |
| `itensContrato` | Cadastro manual no sistema | Conforme cadastro |
| `perfisAcesso` | Provisionamento administrativo no Firebase | Sem registros importados da planilha |
| `auditoria` | Eventos de CRUD e importação do sistema | Criada durante as operações |
| `demandasPublicas` | Projeção segura de `demandas` | Sincronizada pelo sistema |

O número de registros não vazios foi contado sem imprimir valores de célula. Linhas inteiramente vazias são ignoradas na importação; linhas parciais são mantidas para correção na interface.

Na planilha de orçamento foram encontrados três campos de fórmula sem resultado calculado armazenado no arquivo. A expressão original é preservada em `origem.formulasOrigem`; o valor permanece vazio para revisão manual, sem tentativa de executar fórmula no navegador.

## 1.3 Envelope dos documentos

Cada cadastro fica em sua coleção com o seguinte formato:

```json
{
  "schemaVersion": 1,
  "campos": {},
  "ativo": true,
  "origem": {
    "tipo": "planilha",
    "arquivo": "nome-do-arquivo.xlsx",
    "aba": "nome-da-aba",
    "linha": 2
  },
  "createdBy": "uid",
  "createdAt": "Timestamp",
  "updatedBy": "uid",
  "updatedAt": "Timestamp"
}
```

Os campos internos `campos` são nomeados pela aplicação; a origem é registrada por arquivo, aba e linha. IDs determinísticos com base no cadastro e linha tornam a primeira importação rastreável e idempotente.

## 1.4 Mapeamentos por planilha

### 1.4.1 Demandas

Mapeia ano, unidade, área, status/orçamento, valor estimado, código, objeto/sistema, categoria, contratação, item, nota de empenho, valor empenhado, ordem de serviço, plano interno e justificativa. `Valor Estimado` e `Valor empenhado` são persistidos em centavos inteiros. A tela acrescenta situação da demanda (incluindo `CONCLUIDA`), natureza (despesa continuada/projeto), exigência legal e norma, urgência, prazo e justificativa da urgência. Essas informações novas não são inferidas na importação: começam vazias/falsas e são preenchidas no cadastro.

### 1.4.2 Orçamento

Mapeia os nove cabeçalhos por posição, incluindo `Cpod. Ação` exatamente como recebido, sem corrigir a grafia de origem. `Valor empenhado`, `Valor vinculado` e `Saldo` são persistidos em centavos inteiros.

### 1.4.3 Unidades

Mapeia os oito cabeçalhos por posição, mantendo `Óugão` como rótulo de origem até confirmação da grafia e sem inferir automaticamente relações pai/filho.

### 1.4.4 Usuários

Mapeia os seis campos por posição. Os dois cabeçalhos `Nível` são separados como `nivelOrganizacional` e `nivelAcessoOrigem`. Os dados importados não são credenciais nem perfis Firebase. A planilha atual possui 51 linhas não vazias, mas apenas uma linha com nome, perfil e e-mail preenchidos; os demais registros parciais são mantidos e sinalizados para revisão.

### 1.4.5 Contratos e itens

`contratos` e `itensContrato` são coleções de cadastro manual, sem fonte XLSX atual. Itens referenciam o contrato pelo ID do documento e registram descrição, unidade de medida, quantidade e valores em centavos.

### 1.4.6 Consulta pública

`demandasPublicas/{id}` contém somente a projeção de leitura aberta: ID, ano, unidade, área, objeto, situação, natureza, valor estimado, urgência, prazo e indicador ativo. O Firestore não concede leitura pública da coleção interna `demandas` e permite consultar na projeção apenas documentos ativos; operações administrativas e alterações de demanda sincronizam a projeção. O relatório CSV usa somente essa projeção.

### 1.4.7 Limites, reservas e vinculações financeiras

Os documentos de `orcamentos` continuam representando os registros de origem da planilha e não são convertidos automaticamente. O novo módulo usa um envelope versionado com `campos`, situação, criador e datas próprios:

- `limitesOrcamentarios`: exercício, unidade responsável, ação, PT, PTRES, fonte, PO, categoria econômica, observações e a lista de unidades atendidas derivada da hierarquia ativa. Armazena `orcamentoAtualizadoCentavos`, `orcamentoReservadoCentavos`, `valorVinculadoCentavos` e `valorEmpenhadoCentavos`; não grava um saldo disponível editável.
- `reservasOrcamentarias`: limite, demanda e unidade da demanda, valor em centavos, justificativa e situação (`RESERVADA`, `VINCULADA` ou `CANCELADA`).
- `vinculacoesFinanceiras`: reserva e demanda de origem, tipo (PI, Ordem de Serviço ou Empenho formal), identificador, valor vinculado e lista dos empenhos formais registrados.
- `movimentacoesOrcamentarias`: eventos append-only com tipo, usuário, justificativa, valor, totais antes/depois e referências da operação.

O saldo disponível é calculado como `orçamento atualizado - reservado - vinculado`. O empenhado é um subconjunto do valor vinculado e não é subtraído novamente. A conversão de reserva para vínculo transfere o valor entre as duas categorias sem alterar a disponibilidade. Cadastro/ajuste de limites, reservas, conversões, cancelamentos e empenhos são operações Firestore transacionais; a aplicação e as regras locais exigem a movimentação correspondente. Os campos financeiros calculados não fazem parte de formulários editáveis.

## 1.5 Identidade e alterações

1. Linhas importadas usam ID derivado do cadastro e número da linha original.
2. Reimportar ignora IDs já existentes e não substitui edições feitas no sistema.
3. Cadastros manuais usam IDs aleatórios gerados pelo cliente.
4. Exclusão é lógica (`ativo: false`); não há exclusão física pela interface.
5. `perfisAcesso/{uid}` é separado do cadastro importado `usuarios`.
6. As operações de criação, atualização, desativação, restauração e importação geram eventos append-only em `auditoria`.
7. O ID do documento da demanda é exibido como coluna ID e usado como identificador estável no CSV.
