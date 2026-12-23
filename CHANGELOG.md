# Changelog

## [Não lançado] — 2026-12-23 (nome da empresa fora do case interno)
### Alterado
- O case das automações deixa de citar a empresa: "Crédito & Cobrança · Funchal Negócios" vira "Crédito & Cobrança · Automação da operação" (em inglês, "Operations automation"). Usei esse descritor em vez de "Projeto interno" porque o cartão já traz esse selo sobre a imagem. A trajetória mantém o nome do empregador, como combinado.

## [Não lançado] — 2026-12-23 (ABC-XYZ + RFV e links de repositório)
### Adicionado
- **ABC-XYZ + RFV** entra em "Ideias que saíram do papel": app aberto que aplica curva ABC, regularidade XYZ e RFV a farmácia, cobrança e marketing, com corte de data escolhido pelo usuário. Cartão, case completo (PT e EN) e duas capturas.
- Cartões de produto sem tratamento próprio passam a mostrar a tela do app numa moldura de navegador, como o PCA-10 Lab.
- Links de repositório que faltavam: **Radar Legislativo** → `radar-legislativo-bussola-publica`; **Assistente de Cobrança** → `RAG_Cobranca`.

## [Não lançado] — 2026-12-23 (capturas dos painéis atualizadas)
### Alterado
- **Radar Legislativo:** as três capturas do case (Radar, Evolução e Mapa) estavam na versão antiga do painel, com 291 proposições, 6 de criticidade ALTO e 5 em urgência. O painel publicado hoje mostra 626 proposições de 16/10 a 11/12/2026, 17 ALTO, 20 em urgência e 97 alertas, com abas novas (CEAP, Ficha, Comparar) e outro desenho de tela. Capturas refeitas.
- **Panorama Consórcio:** a capa do cartão ainda trazia a faixa da ABEFIN e o título "Sete anos, quase o dobro de cotas". O painel agora abre com cabeçalho próprio e "Em sete anos, 75% mais cotas". Capa refeita.

## [Não lançado] — 2026-12-15 (modo claro e portfólio em primeiro)
### Alterado
- **O portfólio abre a página.** "Relatórios que nasceram de perguntas de negócio" passa a vir logo depois dos números, antes de "Ideias que saíram do papel". O item do menu e do rodapé vira **Portfólio**.
- **Ordem dos cases por peso para quem recruta:** Rotinas manuais que viraram Python, Égide Seguros, People Analytics RH, Radar Legislativo, Panorama Consórcios, Pharma Vantage, Agent Performance Report, Assistente de Cobrança e, por último, os três exercícios de base pública (Lets Cola, Olist Store, Xperiun Metalúrgica).
- **Título principal:** "Dez anos na operação de crédito. Hoje, os dados que ela usa para decidir." (antes "Dez anos cobrando dívidas. Hoje, cobro respostas dos dados."), também nas prévias de compartilhamento e no README.
- **Modo claro é o padrão**, definido antes da primeira pintura da tela. O botão da lâmpada continua alternando claro e escuro e a escolha fica salva.
- **Abertura mais leve:** cerca de 2,1 s em vez de 4 s, e agora lembrada por visitante (quem volta entra direto). `?intro=1` força a abertura.
- **Vão entre o topo e o portfólio:** a faixa de números deixa de ser esticada até o fim da tela (eram até 360 px vazios em telas altas); o título do portfólio aparece já na primeira tela.
- **Manifesto** deixa de ser uma seção presa de 165 vh com texto letra a letra e vira uma faixa curta antes da Trajetória, com o texto legível de uma vez.
- **Celular:** cartão de apresentação na horizontal (foto de 88 px ao lado do nome e do selo), hero mais justo e menos espaço entre seções. A página cai de ~15.800 px para ~15.200 px.
### Removido
- Desfoque de página inteira na abertura, desfoque nas entradas de cada bloco e nos títulos palavra a palavra, e a rolagem suave (Lenis) — eram a causa do travamento. A rolagem volta a ser a nativa do navegador.

## [Não lançado] — 2026-12-15
### Alterado
- Case VELA vira **People Analytics RH · Turnover e Custos**: relatório novo publicado, textos em português e inglês com os números da base sem duplicatas, quatro capturas novas, link para o repositório e aviso de rascunho desligado. O case descreve o problema, as decisões e o que ainda falta, e passa ao endereço `#/case/people-analytics-rh` (o antigo, `vela-people-analytics`, leva ao novo).

## [Não lançado] — 2026-12-14
### Alterado
- Case Seguradora Xperiun vira **Égide Seguros · Churn e Retenção** (v2 do case vencedor do Data Challenge): relatório novo publicado, textos em português e inglês com os achados da v2 (risco de cancelar perto de 2% ao mês, vigência de 24 meses como maior alavanca, renovação não registrada na base), capturas novas e aviso de rascunho desligado.

## [Não lançado] — 2026-11-25
### Alterado
- Projeto PharmaVantage vira o case **Pharma Vantage**: novo relatório publicado, que abre com as oito queixas da diretoria e as respostas e segue com 4 páginas de acompanhamento. Textos em português e inglês, capa nova e link para o repositório.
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
