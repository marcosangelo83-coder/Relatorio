# ADR-002 — Firebase como plataforma de persistência

## 1. Estado

Aceito para a primeira implementação; conexão com projeto real depende de configuração do responsável.

## 2. Contexto

O requisito do projeto é manter cadastros atualizáveis no sistema e no Firebase. As planilhas atuais são fontes de migração e não devem continuar como armazenamento operacional do painel.

## 3. Decisão

Usar Firebase Authentication para sessão, Cloud Firestore para cadastros e auditoria, e regras Firestore para impor acesso. Configuração é carregada por variáveis Vite; não há credenciais ou IDs de projeto neste repositório.

## 4. Consequências

1. O sistema exige configuração de Firebase e um perfil ativo antes de abrir os cadastros.
2. Administrador inicial deve ser provisionado por procedimento controlado fora do cadastro público.
3. A primeira versão é administrativa, com regras restritivas enquanto a hierarquia organizacional é validada.
4. A importação não destrutiva registra origem e não sobrescreve alterações posteriores.

## 5. Riscos e pendências

Validar a configuração do projeto Firebase, autenticação institucional, regras de acesso, estratégia de implantação e hierarquia antes de liberar perfis diferentes de `ADMINISTRADOR`.
