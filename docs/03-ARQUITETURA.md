# 1. Arquitetura

## 1.1 Índice

1. [Estado atual](#2-estado-atual)
2. [Direção arquitetural](#3-direção-arquitetural)
3. [Limites entre camadas](#4-limites-entre-camadas)
4. [Integrações futuras](#5-integrações-futuras)
5. [Transição e riscos](#6-transição-e-riscos)

## 2. Estado atual

O protótipo é uma aplicação estática com `index.html` e `script.js`. O script controla estado global, manipula o DOM, carrega a primeira planilha de `demandas.xlsx` e gera arquivo XLSX no navegador. Tailwind, Font Awesome e XLSX são carregados por CDN. Não há servidor de aplicação, autenticação, autorização, camada de persistência, configuração de build ou testes no estado inspecionado.

## 3. Direção arquitetural

A evolução seguirá módulos com fronteiras explícitas e dependências direcionadas para dentro: apresentação chama serviços/casos de uso; casos de uso dependem de contratos; infraestrutura implementa os contratos. As regras de negócio não devem depender de HTML, Firebase ou formatos externos.

## 4. Limites entre camadas

1. **Apresentação:** telas, componentes, eventos e estilos; sem acesso direto a Firestore ou APIs externas.
2. **Aplicação:** serviços e casos de uso que coordenam operações e autorização.
3. **Domínio:** entidades, estados e regras puras, incluindo regras financeiras.
4. **Infraestrutura:** repositórios, armazenamento, importação/exportação e adaptadores técnicos.
5. **Integrações:** contratos internos e adaptadores isolados; respostas externas devem ser validadas e mapeadas antes de chegar ao domínio.
6. **Backend:** Cloud Functions para operações privilegiadas e transacionais; as regras de segurança não podem depender somente da interface.

## 5. Integrações futuras

Integrações com SIAFI, Compras.gov.br e outros sistemas permanecem fora da implementação atual. Criar contratos internos e adaptadores simulados apenas quando a fase correspondente iniciar. Não presumir endpoints ou formatos oficiais; habilitação deve depender de configuração e autorização explícitas.

## 6. Transição e riscos

1. Manter o painel atual operável e migrar uma capacidade por vez.
2. Criar CSS e JavaScript modulares sem alterar dados de origem durante a fase de organização.
3. Substituir eventos inline e globais gradualmente, com testes de regressão.
4. Tratar os valores interpolados em `innerHTML` como risco prioritário de renderização insegura.
5. Resolver a divergência entre o cabeçalho de empenho esperado pelo código e o presente na planilha antes de alterar o comportamento.
6. Detalhes da arquitetura proposta estão sujeitos à validação de requisitos e segurança antes da configuração Firebase.
