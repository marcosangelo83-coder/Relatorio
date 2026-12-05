# 1. Pendências

## 1.1 Antes de usar o Firebase

1. Criar/selecionar o projeto Firebase de desenvolvimento e preencher `.env.local` sem comitar configurações privadas.
2. Habilitar e-mail/senha, publicar as regras e criar uma conta de administrador por procedimento autorizado.
3. Criar `perfisAcesso/{uid}` para a conta inicial e validar login, leitura, gravação e auditoria com o Emulator Suite.
4. Validar backup e recuperação antes da primeira importação em qualquer projeto persistente.

## 1.2 Antes de liberar outros perfis

1. Confirmar a grafia e o significado das colunas `Óugão` e `Cpod. Ação`.
2. Provisionar e validar `unidadesPermitidas` em cada perfil, incluindo a unidade própria e todas as diretorias/coordenações subordinadas autorizadas.
3. Testar no Emulator Suite que perfis fora do escopo não criam, editam, movem ou desativam demandas.
4. Completar e conferir a planilha de usuários: somente uma das 51 linhas não vazias contém nome, perfil e e-mail.
5. Revisar a lista de campos em `demandasPublicas` com a área responsável antes de divulgar a rota pública.

## 1.3 Antes de ampliar a migração

1. Validar se as 51 linhas parciais de usuários devem ser mantidas como cadastros ou se a planilha mistura unidades com pessoas.
2. Confirmar regras de negócio, obrigatoriedade, categorias e estados para cada campo antes de bloquear salvamento.
3. Confirmar política de reimportação: atualmente IDs existentes são preservados para não substituir alterações feitas no sistema.
4. Validar a diferença entre `Nº Empenho` no painel legado e `Nota de Empenho` na planilha atual.
5. Confirmar as situações e os campos de natureza, exigência legal e urgência com a área de negócio.

## 1.4 Funcionalidades ainda não implementadas

1. Preencher a hierarquia (**Unidade superior**) das unidades, pois a planilha importada não a define explicitamente, e então recalcular os escopos.
2. Publicar as regras atualizadas (não publicadas ainda) e validar `unidadesPermitidas` gerado em cada perfil.
3. Cloud Functions transacionais para alocações, reforços, anulações e saldo.
3. Upload de anexos, Firebase Storage e integrações externas simuladas.
4. Testes automatizados das regras com Firebase Emulator Suite (exige JDK 21); a consulta pública exporta somente CSV.
5. Pipeline de implantação e estratégia de produção; nada foi publicado.

## 1.5 Antes de habilitar o módulo financeiro

1. Validar `firestore.rules` com Firebase Emulator Suite usando JDK 21; nenhum dado real foi alterado e as regras não foram publicadas.
2. Confirmar com a área de negócio a matriz de permissões adotada (`ADMINISTRADOR`/`GESTOR` para operações financeiras e sem acesso novo para `COORDENADOR`).
3. Completar e conferir a hierarquia real em `unidades.unidadePai`; limites armazenam a lista de unidades descendentes atendidas no cadastro.
4. Revisar a definição operacional de PI, Ordem de Serviço e Empenho, e a fórmula de saldo disponível antes de cadastrar limites reais.
5. Definir política de estorno/reversão e integração SIAFI; hoje reservas podem ser canceladas e o histórico não é editável, mas vinculações empenhadas não têm fluxo de estorno.
