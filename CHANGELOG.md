# Changelog

## [Não lançado] — 2026-11-30
### Adicionado
- Trilha de SQL no Hub (`hub/ferramentas/sql/licoes/`): 50 lições de T-SQL com 150 desafios sobre a base LojaSQL, verificação automática, dicas, solução com confirmação e barra de progresso. O progresso fica só no navegador (`ld-trilha-sql-v1`) e pode ser zerado na própria página. Só em português.
- Camada de compatibilidade T-SQL no Worker do SQL (TOP, `+` com texto, CAST, média de inteiros, DATEDIFF, erros no estilo SQL Server).
### Alterado
- Página de privacidade do Hub: lista a nova chave de progresso.
### Pendente
- Validar os 143 gabaritos num SQL Server de verdade e comparar com o resultado do navegador.

## [Não lançado] — 2026-11-25
### Alterado
- Hero compacto: o cartão de apresentação e os quatro números cabem na primeira tela. O cargo passa a "BI Analyst & IA" e o selo circular do PL-300 sai do cartão.
- Textos menores no título, no resumo, nos números, nos títulos de seção e no manifesto, para dar foco às informações. O resumo do hero e as descrições para compartilhamento passam a citar IA.
- Quinto número no topo: custo de IA por mil proposições classificadas (projeto Radar).
### Removido
- E-mail do site (cartão de contato) e do README. LinkedIn, GitHub e WhatsApp continuam.
### Adicionado
- Faixa "Dados e IA aplicados" e dois cases: Radar Legislativo (pipeline de dados abertos da Câmara com IA e painel em Power BI) e Assistente de Cobrança (prova de conceito de chat com IA para operadores), em português e inglês.
- Capa e galeria do Radar Legislativo a partir do painel real, sem as páginas que listam parlamentares individuais.
- Link público do painel do Radar Legislativo no Power BI, e rótulo opcional por projeto (campo `state`, ex.: "Estudo de caso · repositório privado").

## [1.2.0] — 2026-10-05
### Adicionado
- Projeto Agent Performance Report (trilha Relatórios de negócio), com link público do Power BI e case técnico em português e inglês.
### Pendente
- Capa real do relatório e revisão final dos textos antes de desligar o aviso de rascunho.

## [1.1.0] — 2026-09-28
### Adicionado
- Links públicos do Power BI de todos os projetos e novos projetos: VELA (People Analytics) e Xperiun Metalúrgica.
- Capturas reais dos relatórios em `assets/img/projetos/` e galeria de páginas no case do Lets Cola.
- Textos e indicadores dos projetos a partir do que os próprios relatórios mostram.
### Alterado
- Rótulo "Prévia ilustrativa" nos projetos que ainda não têm captura real.
### Removido
- Projeto Análise Logística (sem relatório por enquanto).

## [1.0.0] — 2026-09-19
### Adicionado
- Primeira versão do front-end: hero, portfólio em trilhas, cases técnicos, trajetória, stack e contato.
- Identidade visual própria (orquídea, ameixa e meia-noite), temas claro e escuro.
- Conteúdo centralizado em `assets/js/data.js`.
- Documentação em `docs/`.
