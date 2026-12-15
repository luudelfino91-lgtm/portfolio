/* =====================================================================
   CONTEÚDO — edite aqui. Tudo na página é gerado a partir destes dados.
   - cover:   imagem real do relatório (ex.: "assets/img/projetos/lets-cola-capa.webp").
              Vazio = mostra uma prévia ilustrativa gerada automaticamente.
   - gallery: lista de {src, cap} com outras páginas do relatório (aparece no case).
   - report:  link público do Power BI.   repo: link do GitHub (opcional).
   - draft:   true mostra um aviso no case técnico lembrando de revisar o texto.
   ===================================================================== */
const SHOW_DRAFT_NOTES = false;
const XPERIUN = "https://app.xperiun.com/in/lucasdelfino";
const GITHUB  = "https://github.com/luudelfino91-lgtm";
const IMG = "assets/img/projetos/";
const PBI = "https://app.powerbi.com/view?r=";

const LANES = [
  {id:"produtos",  name:"Produtos que construí", desc:"Aplicações abertas ao público, feitas do zero: alguém usa, estuda e volta no dia seguinte."},
  {id:"autoral",   name:"Estudo autoral",        desc:"Pesquisa própria com dados públicos sobre o mercado em que eu atuo."},
  {id:"negocio",   name:"Relatórios de negócio", desc:"Projetos com problemas de negócio reais: comercial, financeiro, seguros, farmacêutico, pessoas, varejo e indústria."},
  {id:"automacao", name:"Automação na operação", desc:"O trabalho que não vira dashboard público, mas devolve horas ao time todo mês."},
  {id:"dados-ia", name:"Dados e IA aplicados",desc:"Pipelines e assistentes com IA sobre dados públicos e material de operação, com custo medido e limites declarados."}
];

const PROJECTS = [
  {slug:"pca10-lab", lane:"produtos", domain:"Consórcios · Educação", featured:true,
   title:"PCA-10 Lab", file:"App web · Beta", mock:"line",
   lede:"Plataforma gratuita e gamificada para quem trabalha com consórcio estudar para a certificação PCA-10 da ABAC.",
   side:"Diagnóstico de 10 questões, 4 simulados, Modo Prova no formato da prova, treino por módulo, revisão dos erros e ranking mensal. O banco tem 148 questões, e a ordem das questões e das alternativas muda a cada sessão.",
   kpi:{v:"148", l:"questões em 4 módulos"}, tools:["JavaScript","Supabase","Cloudflare"], tags:["Gamificação","App instalável","LGPD","Beta"],
   app:"https://pca10-quest-app.pages.dev", report:"", repo:"", cover:IMG+"pca10-lab-inicio.webp", draft:false,
   gallery:[
     {src:IMG+"pca10-lab-inicio.webp", cap:"Início: o próximo passo em destaque (diagnóstico, simulado ou Modo Prova), meta do dia e aptidão por módulo"},
     {src:IMG+"pca10-lab-celular.webp", cap:"No celular: o mesmo início, com navegação na barra inferior"}],
   case:{
     pergunta:"Como ajudar profissionais de consórcio a se prepararem para a PCA-10 sem pagar por um curso, e sem estudar no escuro?",
     dados:["Banco próprio de 148 questões, redigidas a partir de normas públicas (Lei 11.795/2008, regulação do Banco Central, CDC, Lei 9.613/1998 e LGPD).","Quatro módulos: Legislação, Funcionamento e processos, Cálculos financeiros e Ética.","Progresso salvo no navegador e sincronizado na nuvem (Supabase, com regras de acesso por usuário) quando a pessoa entra na conta."],
     tecnicas:["Diagnóstico inicial de 10 questões que mostra o módulo mais fraco antes dos simulados.","Modo Prova com 50 questões na proporção da prova: 15 de Legislação, 20 de Funcionamento, 10 de Cálculos e 5 de Ética.","Meta de 80% por módulo, nível de prontidão, sequência diária, conquistas e ranking mensal.","Login por e-mail ou Google, cadastro protegido por captcha, termos de uso e política de privacidade (LGPD).","Instalável como app, com navegação no topo no computador e na barra inferior no celular."],
     dax:"",
     resultado:"Um app em Beta, aberto a qualquer pessoa, que transforma a preparação em uma rotina diária com metas por módulo. Sem vínculo com a ABAC; as questões ainda passam por revisão de profissional certificado."}},

  {slug:"community-hub", lane:"produtos", domain:"Comunidade · Educação em dados", featured:true,
   title:"Data & AI Community Hub", file:"hub/ · ferramentas no navegador", mock:"pipeline",
   lede:"Ferramentas gratuitas para praticar dados direto no navegador: explorador de dados, playground de SQL e playground de Python.",
   side:"Funciona com cinco bases de exemplo prontas (vendas, marketing, logística, RH e atendimento). Nada é enviado, não pede cadastro e não tem rastreamento. O Python roda no próprio navegador e só é baixado quando a pessoa clica em Executar.",
   kpi:{v:"3", l:"ferramentas prontas"}, tools:["SQL","Python","JavaScript"], tags:["Sem cadastro","Sem rastreamento","5 bases de exemplo"],
   app:"hub/", report:"", repo:"", cover:IMG+"hub-inicio.webp", draft:false,
   case:{
     pergunta:"Como deixar alguém praticar SQL e Python sem instalar nada e sem enviar dados para lugar nenhum?",
     dados:["Cinco cenários de exemplo embutidos: vendas, marketing, logística, RH e atendimento."],
     tecnicas:["Explorador de dados com contagem de linhas e colunas, tipos e prévia de cada tabela.","Playground de SQL sobre os cinco bancos de exemplo, dentro da própria página.","Playground de Python em um quadro isolado, com as tabelas do cenário em CSV.","Páginas sem cookies de rastreamento e sem requisições a terceiros.","Bilíngue (português e inglês), com tema claro e escuro, como o portfólio."],
     dax:"",
     resultado:"Um lugar para quem está começando em dados praticar sem barreira: abre, escolhe um cenário e escreve a primeira consulta."}},

  {slug:"panorama-consorcios", lane:"autoral", domain:"Consórcios · Mercado financeiro",
   title:"Panorama Consórcios", file:"Estudo autoral · 4 páginas", mock:"area",
   lede:"Estudo autoral sobre o mercado brasileiro de consórcios, com dados públicos da ABAC e do BACEN de jan/2019 a mai/2026, contado em atos, como uma reportagem.",
   side:"A carteira ativa passou de 7,55 para 13,25 milhões de cotas (+75,4%) e a inadimplência caiu de 11,75% para 10,49%, com a ressalva de que a Resolução BCB nº 285 mudou a forma de medir. Motocicletas segue como metade do mercado, mas perdeu 9,2 p.p. de share, e Imóveis ganhou 10,4 p.p.",
   kpi:{v:"13,25 mi", l:"cotas ativas em mai/2026"}, tools:["Power BI","Power Query","DAX"], tags:["Dados públicos","ABAC · BACEN","Storytelling"],
   report:PBI+"eyJrIjoiZGE2MDNhNDEtZWU0My00NjY2LTliNTQtNzNiNDQ0YjlmNzI3IiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:"", cover:IMG+"panorama-capa.webp", draft:true,
   gallery:[
     {src:IMG+"panorama-capa.webp", cap:"Ato 01: tamanho do mercado, com carteira ativa, cotas vendidas em 2025, inadimplência e administradoras ativas"},
     {src:IMG+"panorama-ato2.webp", cap:"Ato 02: a troca de liderança, com a composição da carteira por segmento e o ganho e a perda de share desde 2019"}],
   case:{
     pergunta:"Como o mercado de consórcios cresceu desde 2019, e quem ganhou e perdeu espaço nesse caminho?",
     dados:["Bases públicas da ABAC e do BACEN, de jan/2019 a mai/2026.","Carteira ativa, cotas vendidas, inadimplência e administradoras ativas (124 com carteira no último mês, 160 registradas).","Segmentos: Motocicletas, Automóveis, Imóveis, Pesados, Serviços e Eletroeletrônicos."],
     tecnicas:["Página escrita em atos, cada um com um título que já é a conclusão e um parágrafo que dá contexto antes dos gráficos.","Indicadores em cartões, com variação sobre dez/2019 e sobre o ano anterior.","Gráfico de área para a carteira com a inadimplência em linha no eixo da direita e o choque de 2020 sombreado.","Composição em 100% por segmento e barras de variação de share em pontos percentuais.","Nota metodológica sobre a Resolução BCB nº 285, que exclui do indicador quem passa de três meses em atraso."],
     dax:"",
     resultado:"Sete anos, quase o dobro de cotas e menos atraso, com o cuidado de mostrar que parte da queda da inadimplência vem da mudança de definição, e não de comportamento."}},{slug:"agent-performance-report", lane:"negocio", domain:"Cobrança · Operação de crédito",
   title:"Agent Performance Report", file:"Operacional · 3 páginas", mock:"bars",
   lede:"Acompanhamento de produtividade de operadores de cobrança: o ritmo de cada agente em relação à meta do mês, em uma operação de recuperação de crédito.",
   side:"A pergunta do gestor é quem está no ritmo para bater a meta e quem precisa de apoio. O ranking projeta o resultado de cada operador, e o gráfico de concentração cruza o quanto cada um depende de um mesmo tipo de desfecho com a sua taxa de RPC (contato com a pessoa certa).",
   kpi:{v:"3 páginas", l:"visão geral, ritmo e guia de métricas"}, tools:["Power BI","DAX"], tags:["Produtividade","Meta e projeção","Concentração de desfechos"],
   report:PBI+"eyJrIjoiOWIwMTFiYmQtOTgyNC00MGU5LWJlNjctYjkyZWNmMjVhNmVmIiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:"", cover:"assets/img/projetos/agent-performance-capa.webp", draft:true,
   case:{
     pergunta:"Quais operadores estão no ritmo da meta do mês, quem precisa de apoio e o que diferencia o resultado de cada um?",
     dados:["Registros de contatos de cobrança por operador, com data, hora, carteira e desfecho.","Tabela de desfechos classificada em PTP (promessa de pagamento), RPC (contato com a pessoa certa) e Alô (atendimento sem contato efetivo).","Meta mensal por operador e calendário de dias úteis para a projeção do mês."],
     tecnicas:["Página Visão Geral com os principais indicadores do mês e a meta da equipe.","Página Agent Pace: ranking de operadores com projeção contra a meta, ritmo (Excellent, Great, Near Target e Below Target), média diária e desvio em relação à equipe.","Índice de concentração de desfechos (HHI) por operador, para medir se o resultado depende de um único tipo de desfecho.","Gráfico de dispersão concentração × RPC, com o desfecho dominante no tooltip e cruzamento de filtros para ver os operadores de cada faixa.","Quartil por projeção, com cores na mesma escala do ritmo.","Seleção de indicador (registros, contratos ou clientes) por parâmetro dinâmico."],
     dax:"",
     resultado:"Uma leitura de ritmo que vai além da média: o gestor identifica quem está abaixo da meta, se o desempenho depende de um tipo de desfecho e onde concentrar o apoio."}},

  

  {slug:"lets-cola", lane:"negocio", domain:"Bebidas · Varejo",
   title:"Lets Cola", file:"Dashboard Gerencial · 4 páginas", mock:"bars",
   lede:"Dashboard gerencial de uma fabricante de bebidas, com três visões: Comercial, Produtos e Financeiro, cobrindo 2019 a 2022.",
   side:"O relatório marca a Nova Estratégia de Marketing no meio do período e mostra o que mudou em vendas e margem: R$ 202 Mi de faturamento, 99,82% da meta e margem de 52,6%.",
   kpi:{v:"R$ 202 Mi", l:"faturamento 2019–2022"}, tools:["Power BI","DAX"], tags:["KPIs","What-if","Análise hierárquica","Mapa"],
   report:PBI+"eyJrIjoiZGY4NzJhMGMtZjY0OS00YTMzLThkYmYtMTY5YmE5ODEzNjllIiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:"", cover:IMG+"lets-cola-comercial.webp", draft:true,
   gallery:[
     {src:IMG+"lets-cola-capa.webp", cap:"Capa de navegação: Comercial, Produtos e Financeiro"},
     {src:IMG+"lets-cola-comercial.webp", cap:"Comercial: 201 mil pedidos, 9.274 clientes, ranking de vendedores e marco da nova estratégia de marketing"},
     {src:IMG+"lets-cola-produtos.webp", cap:"Produtos: 46 produtos em 6 categorias, com Bebidas em 74,81% das vendas e análise hierárquica"},
     {src:IMG+"lets-cola-financeiro.webp", cap:"Financeiro: receita, custo, lucro e frete, simulador what-if de custos, mapa por estado e resultado por unidade de negócio"}],
   case:{
     pergunta:"A mudança na estratégia de marketing melhorou o resultado comercial e financeiro da empresa?",
     dados:["Vendas, produtos, clientes e custos entre 2019 e 2022.","Calendário com o marco da Nova Estratégia MKT em jul/2021.","Localização dos clientes para o mapa de receita por estado."],
     tecnicas:["Três páginas, uma por área: Comercial, Produtos e Financeiro, com navegação própria no topo.","Indicadores contra meta e contra o ano anterior (99,82% da meta, +36% sobre o ano anterior).","Análise hierárquica por categoria e produto, com alternância entre vendas, frete e custo.","Simulador what-if: quanto a empresa economizaria com uma redução percentual nos custos.","Mapa de receita por localidade e cascata por unidade de negócio."],
     dax:"",
     resultado:"Uma leitura direta da operação: R$ 202 Mi de faturamento, R$ 106 Mi de lucro e margem de 52,6% no período, com o efeito da nova estratégia visível na linha do tempo de vendas."}},

  {slug:"seguradora-xperiun", lane:"negocio", domain:"Seguros",
   title:"Égide Seguros · Churn e Retenção", file:"Case de churn e retenção · 10 páginas", mock:"donut",
   lede:"A diretoria de uma seguradora pediu uma leitura clara do churn e de um gap de R$ 75,65 Mi entre a receita esperada e a realizada. A v2 do case que venceu o Data Challenge Xperiun virou o portal de uma seguradora fictícia: a demanda, o BI para explorar, o diagnóstico e o método.",
   side:"Em 120.000 apólices de 2020 a set/2025, o risco de cancelar fica perto de 2% em todo mês, então não existe a janela das 5 primeiras parcelas; cerca de 20% dos contratos cancelam no meio da vigência; e o preço relativo não explica a saída. A maior alavanca é vender contratos de 24 meses: o mesmo churn, 10,9 parcelas a mais por venda, R$ 3,7 Mi por ano.",
   kpi:{v:"R$ 3,7 Mi", l:"por ano na maior alavanca"}, tools:["Power BI","DAX","SQL","Python"], tags:["Churn","Análise de sobrevivência","Simulador what-if","PBIR"],
   report:PBI+"eyJrIjoiY2U0NDZmZjAtZWQ0ZS00YjQ2LThhMGItMTg2ZDM2M2JhMDdjIiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:"", cover:IMG+"seguradora-visao-geral.webp", draft:false,
   gallery:[
     {src:IMG+"seguradora-inicio.webp", cap:"Início: o portal da Égide Seguros, com o gap de R$ 75,65 Mi e os caminhos para a demanda, o BI e o diagnóstico"},
     {src:IMG+"seguradora-visao-geral.webp", cap:"BI · Visão geral: faixa azul com os KPIs da carteira, quanto cada canal foge da média do churn e o mapa de calor canal × cobertura"},
     {src:IMG+"seguradora-diagnostico.webp", cap:"Diagnóstico: os achados com a evidência e as recomendações calculadas no filtro, em R$ por ano"},
     {src:IMG+"seguradora-simulador.webp", cap:"Simulador: quatro alavancas ajustáveis e o valor de cada uma em R$ por ano"}],
   case:{
     pergunta:"Quanto o churn custa de verdade, quando e por que o cliente sai, e o que fazer primeiro?",
     dados:["120.000 apólices e 25.000 clientes de Auto, Vida e Residencial, de jan/2020 a set/2025, com produto, canal, região e metas mensais.","Os 31 números da entrega original recalculados no banco antes de começar: 30 batem, e o único desvio é de arredondamento.","Base sintética do desafio: cada efeito vem com tamanho e intervalo de confiança, e o que parece regra do gerador está dito na página de Método.","Case do Squad 71 · Data Partners, 1º lugar no Data Challenge Xperiun. Esta é a minha versão 2."],
     tecnicas:["Portal de empresa fictícia: Início, A demanda, BI entregue (6 páginas com filtros sincronizados), Diagnóstico e Método.","Curva de sobrevivência e risco mês a mês: o risco de cancelar fica perto de 2% em todo mês, o que desfaz a janela das 5 primeiras parcelas da primeira versão.","Modelo de Cox e score de risco só com o que se sabe na venda: cobertura, canal e a faixa de 18 a 25 anos explicam; o preço relativo não. O score (AUC 0,61) ordena a carteira ativa para a régua de contato.","15 hipóteses testadas e as descartadas registradas, como motivo declarado, forma de pagamento, histórico do cliente, sazonalidade e região.","Vigência longa: o contrato de 24 meses cancela igual ao de 12 e paga 10,9 parcelas a mais por venda.","Recomendações escritas por medida DAX que mudam com os filtros, e simulador what-if com quatro alavancas em R$ por ano.","Faixa azul com KPIs desenhados em SVG via DAX, field parameter, mapa de calor e tooltip de página, com as páginas geradas por código em PBIR."],
     dax:"",
     resultado:"A diretoria sai com a ordem das ações em R$ por ano: alongar a vigência (R$ 3,7 Mi), migrar a Básica para a Completa (R$ 1,4 Mi) e reter o ano todo (R$ 0,64 Mi). E com o que falta medir: a base não registra renovação, e cada 10 p.p. de renovação valeriam R$ 3,9 Mi por ano."}},

  {slug:"pharmavantage", lane:"negocio", domain:"Farmacêutico",
   title:"Pharma Vantage", file:"Case de margem e operação · 5 páginas", mock:"bars",
   lede:"A diretoria de uma farmácia chegou com oito queixas sobre o próprio negócio. O relatório abre com cada queixa, a resposta em número e o gráfico que a comprova, e segue com o painel de acompanhamento.",
   side:"Em 85.407 vendas de 2014 a 2019, 80% da queda de margem veio do mix, não de preço; a noite é o turno que mais vende por hora (R$ 88,96); a meta fechou em 97,5%; e 2019 não caiu: de janeiro a setembro foi o melhor ritmo da série.",
   kpi:{v:"80%", l:"da queda de margem vem do mix"}, tools:["Power BI","DAX","SQL","Python"], tags:["Storytelling","Margem e mix","Acompanhamento","PBIR"],
   report:PBI+"eyJrIjoiYTc0NjU4NTgtNGEzZC00NmQ5LWIwNmEtYzg5ZDhmYmQzZTYwIiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:GITHUB+"/PharmaVantage_Analytics", cover:IMG+"pharmavantage-caso.webp", draft:false,
   gallery:[
     {src:IMG+"pharmavantage-caso.webp", cap:"O caso: as oito queixas da diretoria, cada uma com a resposta, o número e o gráfico, numa tela só"}],
   case:{
     pergunta:"O que sustenta o lucro, quando a meta escapa, se o desconto corrói a margem e se a farmácia estava fechando em 2019?",
     dados:["85.407 vendas de 02/01/2014 a 08/10/2019, com produto, grupo terapêutico, turno, forma de pagamento e fornecedor.","Metas mensais de receita e quantidade em 69 meses.","Todos os números recalculados direto no banco antes de entrar no relatório."],
     tecnicas:["Página de abertura numa tela 16:9: oito queixas, oito respostas com número e gráfico.","Ponte de margem em DAX: dos 0,61 pp perdidos de 2014 a 2019, 0,49 pp é mix e 0,12 pp é preço e custo.","Receita por hora aberta, que corrige o turno da noite (4 horas contra 5).","Receita por dia operado, que mostra que 2019 parou o registro e não a venda (R$ 1.195,97 por dia de jan a set).","Títulos e cores por medida DAX: o título diz a conclusão e só o que responde fica em destaque.","Páginas geradas por código em PBIR, com a paleta da marca validada para daltonismo."],
     dax:"",
     resultado:"A diretoria abre o relatório e lê a resposta das oito queixas numa tela; as outras quatro páginas viram o acompanhamento do mês."}},

  {slug:"vela-people-analytics", lane:"negocio", domain:"Pessoas · People Analytics",
   title:"People Analytics RH · Turnover e Custos", file:"Case de turnover e retenção · 8 páginas", mock:"bars",
   lede:"A diretoria de uma empresa fictícia, a Meitheal, quer saber quem está saindo, por quê, quanto custa e por onde começar a agir. O painel responde uma pergunta por página e termina num plano com o retorno de cada ação.",
   side:"O turnover de 2025 foi de 16,0%, e 54% das saídas da base eram de alto desempenho. Metade das saídas vem dos extremos de carga de trabalho e 98% ocorrem entre o 3º e o 6º ano de casa. Repor essas pessoas custaria R$ 121,9 Mi, e aliviar a sobrecarga devolveria R$ 2,17 por R$ 1 no cenário base. Custos, datas e retornos são simulados.",
   kpi:{v:"R$ 2,17", l:"de volta por R$ 1 ao aliviar a sobrecarga (estimativa)"}, tools:["Power BI","DAX","Python"], tags:["People Analytics","Turnover","Custo de reposição","PBIR"],
   report:PBI+"eyJrIjoiMzIxZjFjYjktMGRmMy00ZGI1LWIzYTQtNjhmMjM5NTkzMTAwIiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:GITHUB+"/HR-Analytics-Employee", cover:IMG+"rh-o-caso.webp", draft:false,
   gallery:[
     {src:IMG+"rh-o-caso.webp", cap:"O caso: turnover de 16,0%, 54% das saídas de alto desempenho, R$ 121,9 Mi em reposição e 160 ativos em risco"},
     {src:IMG+"rh-por-que-sai.webp", cap:"Por que sai: horas por mês × projetos, nível de satisfação, anos de casa, carga e faixa salarial"},
     {src:IMG+"rh-custo.webp", cap:"Custo: reposição por departamento e perfil de saída, por mês e o efeito de mudar a premissa"},
     {src:IMG+"rh-plano.webp", cap:"Plano: retorno por R$ 1 investido, investimento × economia e resultado líquido de três ações, por cenário"}],
   case:{
     pergunta:"Quem está saindo, por quê, quanto custa repor e qual ação se paga primeiro?",
     dados:["Base pública e sintética de RH (HR_comma_sep): 11.991 pessoas depois de remover 3.008 linhas duplicadas, o que baixa a taxa de saída de 23,8% para 16,6%.","Camada simulada: salários, custos, datas, tipo de saída e 4.112 contratações de 2024 e 2025, aprovada em 6 de 6 critérios de realismo.","O rodapé de cada página diz o que é simulado ali, e a página de Método traz o detalhe."],
     tecnicas:["Oito páginas com menu e filtros à esquerda: O caso, Tamanho, Quem sai, Por que sai, Custo, Quem agir, Plano e Método.","91 medidas DAX numa tabela própria, em pastas na ordem da narrativa, com títulos de página que mudam com os filtros.","Três perfis de saída: desengajado (46%), disputado pelo mercado (28%) e esgotado (27%).","Score de risco em Python com AUC de 0,98 fora do treino. O número alto vem da base sintética, então o score orienta conversas e não prevê o próximo ano.","Plano com três ações e três cenários: aliviar a sobrecarga (R$ 2,17 por R$ 1), reengajar subutilizados (R$ 1,51) e carreira para alto desempenho (R$ 0,43, que não se paga).","Projeto do Power BI gerado por código em PBIR e TMDL, com os valores principais conferidos em Python."],
     dax:"",
     resultado:"A diretoria sai com a ordem das ações: aliviar a sobrecarga primeiro, reengajar os subutilizados em seguida e não abrir um programa amplo de carreira, que dá prejuízo no cenário base. E com 160 pessoas ativas para conversar primeiro, 56 delas em nível crítico."}},

  {slug:"olist-store", lane:"negocio", domain:"E-commerce",
   title:"Olist Store", file:"E-commerce Analytics · Resumo", mock:"line",
   lede:"Painel de e-commerce da Olist Store, com resumo de leads, vendas e pedidos, análise ao longo do tempo, mapa por região e ranking de cidades.",
   side:"Na visão de 2018, o resumo mostra 54.011 pedidos, 8.000 leads e ticket médio de 164,93, com pedidos +19,76% acima do ano anterior. São Paulo lidera o ranking de cidades com 9,1 mil pedidos.",
   kpi:{v:"54.011", l:"pedidos em 2018"}, tools:["Power BI","DAX"], tags:["E-commerce","Ticket médio","Mapa","Ranking"],
   report:PBI+"eyJrIjoiYWRjMzcwZmEtZTcyZC00YTk1LWIzOWMtYmQ2ZmU5MTk3MGQ1IiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:"", cover:IMG+"olist-resumo.webp", draft:true,
   gallery:[
     {src:IMG+"olist-resumo.webp", cap:"Resumo de 2018: leads, recorrência, vendas, ticket médio, pedidos e cancelamentos, com mapa por região e ranking de cidades"}],
   case:{
     pergunta:"Como estão as vendas e os pedidos de um e-commerce ao longo do tempo, e de onde vêm os pedidos?",
     dados:["Base pública da Olist, marketplace brasileiro, com seletor de ano (2016, 2017 e 2018).","Pedidos, vendas, ticket médio, cancelamentos, leads e recorrência.","Localização dos pedidos por cidade e estado, para o mapa e o ranking."],
     tecnicas:["Cartões de resumo em três faixas: leads e recorrência, vendas e ticket médio, pedidos e cancelamentos.","Linha diária de pedidos contra o mesmo período do ano anterior (Y-1), com a variação destacada (+19,76%).","Mapa com abas por região: Centro-Oeste, Nordeste, Norte, Sudeste e Sul.","Ranking de pedidos com alternância entre cidade, ID, estado e produto.","Menu lateral com ícones que leva às outras páginas do relatório."],
     dax:"",
     resultado:"Uma leitura rápida do ano: 54.011 pedidos, 334 cancelados, ticket médio de 164,93 e concentração em São Paulo, Rio de Janeiro e Belo Horizonte."}},

  {slug:"xperiun-metalurgica", lane:"negocio", domain:"Indústria · Metalurgia",
   title:"Xperiun Metalúrgica", file:"Data Partners · Capa, KPI e Summary", mock:"pipeline",
   lede:"Relatório de operação industrial para a Xperiun Metalúrgica, do programa Data Partners: tempo por setor, pedidos travados e atrasados e lucro, de 2024 a 2025.",
   side:"No Summary, 10 mil pedidos passam por 11 setores, com 6,54% atrasados, lead time de 24,71 e lucro de 1,31 bi. Preparação concentra mais pedidos travados (682) entre os setores.",
   kpi:{v:"6,54%", l:"pedidos atrasados"}, tools:["Power BI","DAX"], tags:["Indústria","Lead time","SLA","Data Partners"],
   report:PBI+"eyJrIjoiYzcwMTUwNTMtNTJmZC00OTgyLTgyMDUtOTM2YjBjNzg2MGE4IiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:"", cover:IMG+"metalurgica-summary.webp", draft:true,
   gallery:[
     {src:IMG+"metalurgica-capa.webp", cap:"Capa do relatório da Xperiun Metalúrgica"},
     {src:IMG+"metalurgica-summary.webp", cap:"Summary: tempo padrão contra tempo real por setor, KPIs de pedidos, lucro ao longo do tempo, tabela de pedidos e pedidos travados por setor"},
     {src:IMG+"metalurgica-pedido.webp", cap:"Detalhe do pedido: ficha, fluxo pelos setores e passagem por cada etapa com dias, tempo padrão, custo por hora e ocorrência"}],
   case:{
     pergunta:"Onde os pedidos ficam parados na fábrica, quanto tempo cada setor leva além do padrão e o que isso custa em lucro?",
     dados:["Pedidos de 01/01/2024 a 31/12/2025, com tipo, status, setor, prazo, SLA e lucro.","Passagem de cada pedido pelos setores: entrada, saída, dias, tempo padrão, funcionário, custo por hora e ocorrência.","Onze setores no fluxo: Comercial, Engenharia de Produto, Compras, PCP, Desenho Técnico, Preparação, Corte, Solda, Usinagem, Qualidade Final e Expedição."],
     tecnicas:["Filtro de período e navegação por Capa, KPI e Summary no topo.","Barras de tempo padrão contra tempo real por setor, com linha de desvio médio.","Cartões de lucro (1,31 bi), pedidos totais, concluídos, travados e atrasados (328), % de atrasados (6,54%) e lead time (24,71).","Tabela de pedidos com alerta por ícone, status, SLA e lucro, e gráfico de pedidos travados por setor com alternância para disponibilidade.","Página de detalhe do pedido: ficha com segmento, prioridade, SLA e status financeiro, fluxograma do processo e tabela de dias por etapa, com destaque de cor nos atrasos."],
     dax:"",
     resultado:"Uma leitura da fábrica em uma tela: o desvio aparece setor a setor, os pedidos travados ficam concentrados em Preparação, e qualquer pedido pode ser aberto para ver exatamente onde perdeu dias."}},

  {slug:"automacao-python", lane:"automacao", domain:"Crédito & Cobrança · Funchal Negócios",
   title:"Rotinas manuais que viraram Python", file:"orquestrador · painel local", mock:"tasks",
   lede:"Automatizei em Python as rotinas manuais da operação de crédito e cobrança e construí o monitoramento que mantém tudo rodando sem ninguém precisar olhar. As 13 primeiras rotinas medidas devolveram cerca de 24 horas por semana ao time. Hoje são 22 tarefas agendadas, com status diário, um alerta consolidado e um orquestrador que tenta corrigir falhas antes de chamar alguém.",
   side:"",
   kpi:{v:"96 h", l:"por mês devolvidas"}, tools:["Python","PowerShell","SQL"], tags:["Automação","ETL","Monitoramento"],
   report:"", repo:"", cover:"", draft:false, internal:true,
   panel:{
     kpis:[["22","tarefas agendadas"],["3 dias","janela de verificação"],["1","alerta consolidado"]],
     cols:["tarefa","última","próxima","status"], ok:"sucesso",
     rows:[["extracao_portal_a","hoje 06:05","amanhã 06:05",""],["relatorio_discagem","hoje 07:20","amanhã 07:20",""],
           ["bases_powerbi_banco","hoje 07:45","amanhã 07:45",""],["vendas_diario_email","hoje 08:10","amanhã 08:10","repetida 1×"],
           ["verifica_pendencias","hoje 08:30","amanhã 08:30",""],["horas_extras_diario","hoje 09:00","amanhã 09:00",""]]},
   case:{
     video:{src:"assets/video/orquestrador-demo.mp4", poster:"assets/video/orquestrador-capa.webp",
       srcDark:"assets/video/orquestrador-demo-escuro.mp4", posterDark:"assets/video/orquestrador-capa-escuro.webp", ready:true,
       cap:"Demonstração com dados fictícios: uma rotina falha por erro passageiro, o pipeline roda de novo sozinho e se recupera, o vigia reinicia o Outlook travado e o verificador manda o e-mail do dia."},
     pergunta:"Quanto tempo do time está preso em copiar, colar e conferir arquivos todo dia, e como tirar isso da mão sem criar um monte de robôs que ninguém vigia?",
     contexto:"Toda manhã, alguém baixava relatórios de quatro plataformas de discagem, colava cada um numa planilha de acompanhamento, atualizava as bases do Power BI dos clientes e mandava os resumos por e-mail. Quando uma etapa falhava, ninguém sabia até o gestor perguntar pelo número.",
     nums:[["22","tarefas agendadas rodando sozinhas"],["6","famílias de rotina, da extração ao e-mail"],["4","plataformas de discagem consolidadas num só relatório"],["3 dias","de janela para pegar qualquer execução que faltou"]],
     flow:{
       cols:[["Fontes",["Portais web de parceiros","Anexos de e-mail","Pastas de rede","Bases SQL"]],
             ["Rotinas em Python",["extrair.py","tratar.py","validar.py","entregar.py"]],
             ["Entregas",["Bases do Power BI","Relatórios em Excel e HTML por e-mail","Arquivos padronizados na rede"]]],
       monitor:["Monitoramento",["Status diário de cada rotina","Verificador de lacunas","Orquestrador com correção em camadas"]]},
     families:{note:"As 22 tarefas agendadas, agrupadas por família. Nomes de clientes e fornecedores foram substituídos.",
       items:[["4","Extração de portais web","Login e download diário dos relatórios de discadores e robôs de cobrança de parceiros."],
              ["2","Cópia e organização de arquivos","Carteiras e documentos de clientes movidos para a rede com nome e data padronizados."],
              ["3","Atualização de bases do Power BI","Vendas, funil de cobrança e base analítica de um banco de varejo, a partir de anexos de e-mail."],
              ["10","Relatórios agendados","Resumo diário de discagem, vendas por região, quebra de safra, TMA por agência, meta de CPC e representatividade por operador."],
              ["2","Pessoas e e-mail","Controle diário de horas extras a partir do sistema de ponto e normalização dos e-mails de entrada."],
              ["1","Estudos e pilotos","Projeção diária para um piloto de carteira nova de um banco."]]},
     example:{title:"Exemplo: o relatório de discagem",
       intro:"Era a rotina mais manual da operação: quatro exportações, cada uma com colunas e formatos de tempo diferentes, coladas em quatro abas do acompanhamento do mês.",
       steps:["Lê as quatro exportações e trata cada uma no formato do acompanhamento.",
              "Cola cada bloco na aba certa: dia novo entra embaixo e dia já colado é sobrescrito no lugar, então rodar duas vezes não duplica nada.",
              "Converte os tempos que chegam como texto, atualiza as tabelas dinâmicas e ajusta os filtros para o dia de referência.",
              "Grava o status do dia e avisa por e-mail só se algo der errado."]},
     dados:["Exportações diárias de quatro plataformas de discagem e de robôs de cobrança.","Arquivos enviados por clientes (bancos, cooperativa e seguradora) por e-mail ou pasta de rede.","Bases SQL e planilhas de acompanhamento da operação."],
     tecnicas:["Levantei o tempo gasto em cada rotina antes de automatizar e priorizei pelas horas devolvidas por semana.",
               "Cada rotina segue o mesmo esqueleto (extrair, tratar, validar, entregar) e grava um marcador de sucesso ou falha por dia, com um módulo compartilhado usado por 24 scripts.",
               "Um verificador diário olha os últimos 3 dias de todas as rotinas e manda um único e-mail com o que ficou sem sucesso, inclusive quando a máquina ficou desligada no fim de semana.",
               "O orquestrador mostra num painel local o estado de todas as tarefas do Agendador do Windows, deixa executar ou parar cada uma e tenta corrigir falhas em camadas antes de avisar.",
               "Rotinas sob demanda ficam num painel de um clique, com status, duração e log de cada execução."],
     decisions:[["Só biblioteca padrão no orquestrador","Roda em máquina corporativa sem instalar nada e sem custo."],
                ["Nada executa fora da lista","O painel só dispara tarefas cadastradas, escuta apenas a própria máquina e chama os processos sem shell."],
                ["Rodar de novo é seguro","Cada rotina pode ser reexecutada sem duplicar dados, o que permite repetir automaticamente quando a falha é passageira."],
                ["No máximo 3 tentativas por dia","Erro transitório é repetido sozinho; erro de estrutura vai direto para uma pessoa decidir."],
                ["Credenciais fora do código","Senhas e caminhos ficam em arquivos de ambiente que nunca vão para o repositório."],
                ["Um alerta, não vinte","As falhas de todas as rotinas chegam num e-mail consolidado, e não um por automação."]],
     dax:"",
     resultado:"Cerca de 96 horas por mês que deixaram de ir para copiar e colar e passaram a ir para análise. Mais do que as horas, a operação ganhou previsibilidade: quando algo falha, o sistema avisa antes que alguém sinta falta do número. Hoje aplico a mesma lógica com Databricks e Pentaho.",
     falta:["Testes automatizados nas regras mais sensíveis, como dias úteis e cálculos dos relatórios.","Logs estruturados no lugar de mensagens soltas no console.","Concentrar no módulo compartilhado o código que ainda se repete entre rotinas."],
     footnote:"Projeto interno com dados de clientes. Nomes de clientes, fornecedores e sistemas foram substituídos por descrições genéricas, e o código fica em repositório privado."}},

  {slug:"radar-legislativo",
   lane:"dados-ia",
   domain:"Dados públicos · Legislativo",
   title:"Radar Legislativo",
   file:"Pipeline de dados · Supabase · n8n · Power BI",
   mock:"pipeline",
   lede:"Pipeline de ponta a ponta que transforma a API de dados abertos da Câmara dos Deputados em alertas e relatórios: coleta, banco dimensional, classificação por IA e um painel de 8 páginas no Power BI.",
   side:"O cenário é de projeto integrador: uma consultoria fictícia, a Bússola Pública, que vende por R$ 15 mil por mês um relatório semanal feito à mão por dois analistas. Os dados da Câmara são reais; o cliente não.",
   kpi:{v:"US$ 0,13",l:"por mil proposições classificadas"},
   tools:["Python","PostgreSQL","pgvector","n8n","Power BI"],
   tags:["Dados abertos","IA generativa","Idempotência","FinOps"],
   report:"https://app.powerbi.com/view?r=eyJrIjoiYmZlMzdkODQtYTBhMC00OTc5LThmYTktYjFhZDlhYzk2OWUxIiwidCI6Ijc4NzA1NDBkLTMzZTEtNDlhZC04OTFjLTY1ZjY5YzA4ZjNjYiJ9",
   repo:"",
   cover:IMG+"radar-painel-radar.webp",
   draft:false,
   gallery:[{src:IMG+"radar-arquitetura.webp",cap:"Arquitetura: da API da Câmara ao banco no Supabase, com a IA classificando e o n8n avisando"},{src:IMG+"radar-painel-evolucao.webp",cap:"Evolução: proposições por semana e por tema, e as de criticidade ALTO a cada semana"},{src:IMG+"radar-painel-mapa.webp",cap:"Mapa de votos: quem vota parecido com quem, com a coesão de cada partido e o aviso de que mede semelhança, não ideologia"}],
   case:{pergunta:"Como trocar a leitura manual do site da Câmara por coleta automática, histórico em banco e alertas só do que importa, sabendo quanto a IA vai custar antes de rodar?",contexto:"No cenário, dois analistas liam o site da Câmara toda semana e montavam o relatório à mão. Os problemas eram planilhas dispersas, histórico perdido, temas classificados de forma inconsistente, alertas manuais e nenhuma métrica.",nums:[["291","proposições monitoradas (PL, PLP, PEC e MPV)"],["14,8 mil","despesas da cota parlamentar carregadas, de 513 deputados"],["455 mil","votos nominais da legislatura"],["23","testes automatizados, rodando sem rede"]],flow:{cols:[["Fontes",["API de dados abertos da Câmara","Proposições, votações e votos","Despesas da cota parlamentar"]],["Pipeline em Python",["extract.py","transform.py","load.py","ai_enrichment.py"]],["Entregas",["Alerta no Telegram às 6h","Resumo por e-mail na sexta às 17h","Painel de 8 páginas no Power BI"]]],monitor:["Controle",["Camada bruta em JSON","Quarentena dos rejeitados","Carga idempotente","Registro de cada execução"]]},dados:["API de dados abertos da Câmara: proposições (PL, PLP, PEC e MPV), votações do plenário, votos nominais, orientações de bancada e despesas da cota parlamentar.","Banco PostgreSQL no Supabase em estrela, com 10 temas oficiais e vetores de embedding (pgvector) para classificar cada proposição por similaridade.","Três views analíticas: radar executivo, ranking de partidos por votações e auditoria da cota."],tecnicas:["Cada página da API é guardada em JSON bruto antes de qualquer transformação, então dá para reprocessar sem chamar a API de novo.","A carga é um upsert: rodar três vezes seguidas deixou as contagens idênticas.","A IA trabalha em duas etapas: embeddings baratos escolhem o tema e filtram a relevância, e o modelo de linguagem só resume e gradua a criticidade das relevantes, com saída em JSON validado.","Antes do lote completo, um teste com amostra mostra tokens, custo e a projeção para mil itens.","O n8n só consulta o banco e avisa: alerta de criticidade ALTO no Telegram e resumo semanal por e-mail, sem repetir o que já foi enviado.","O painel do Power BI tem 8 páginas (radar, evolução, partidos, cota, ficha, comparar, mapa e sobre) e lê o banco com um usuário somente leitura."],decisions:[["Dado bruto antes de transformar","Permite reprocessar sem chamar a API de novo e deixa uma trilha de auditoria."],["Corrigir o sinal só no padrão exato","Em cerca de 95% das despesas o valor líquido chega com o sinal invertido. Aplicar a regra de quarentena ao pé da letra descartaria quase tudo, então corrijo o padrão conhecido e mando o resto para quarentena (90 registros)."],["Piso de criticidade fora da IA","Urgência e pauta nunca ficam em BAIXO, e urgência com tema crítico vira ALTO. A regra está no código, não depende do prompt."],["Custo medido antes do lote","O teste com amostra projeta o gasto. O total real foi cerca de US$ 0,04 para 291 proposições."],["Filtro de tipo na origem","Sem filtrar por PL, PLP, PEC e MPV, a primeira página da API vinha cheia de pareceres e requerimentos."],["Semelhança, não ideologia","O mapa de votos mostra quem vota parecido, e a própria página avisa que os eixos não indicam esquerda ou direita."]],dax:"",resultado:"Uma coleta idempotente, um banco com histórico e um fluxo que avisa só do que é crítico. Dos 291 itens, 6 ficaram com criticidade ALTO e 2 já geraram alerta no Telegram, confirmado pelo registro gravado no banco. O custo total de IA ficou em cerca de US$ 0,04.",falta:["A classificação ainda não foi validada por analista. Numa revisão preliminar de 25 itens, feita por IA e não por uma pessoa, 60% dos temas estavam corretos, 20% discutíveis e 20% errados, com os erros concentrados nos itens de baixa similaridade. O próximo passo é uma amostra de 100 revisada por analista e um corte de baixa confiança.","O modelo tende à criticidade MÉDIA (200 dos 291 itens). Calibrar isso depende de um analista.","O n8n ainda roda local, em Docker: sem o computador ligado, os gatilhos das 6h e de sexta às 17h não disparam.","Se o banco falhar entre o envio de um alerta e o registro dele, o alerta pode ser repetido, mas nunca se perde."],footnote:"Cenário fictício de projeto integrador, com dados públicos reais da Câmara dos Deputados. O repositório é privado. As páginas do painel que listam parlamentares individuais ficam de fora desta galeria."}},

  {slug:"assistente-cobranca",
   lane:"dados-ia",
   domain:"Crédito & Cobrança · IA aplicada",
   title:"Assistente de Cobrança",
   file:"Notebook no Colab · chat em Gradio",
   mock:"tasks",
   lede:"Chat interno para o operador de cobrança tirar dúvidas sobre produtos e situações de atendimento sem acionar a gestão a cada pergunta. Responde em tom de atendimento, só com a base cadastrada, e sugere uma fala para dizer ao cliente.",
   side:"É uma prova de conceito: roda num notebook do Colab com link temporário, e as regras de acordo, prazo, parcelamento e desconto usadas na demonstração são fictícias.",
   kpi:{v:"≈ 700",l:"tokens de entrada por pergunta"},
   tools:["Python","Claude e GPT","Gradio","Google Colab"],
   tags:["IA aplicada","Prova de conceito","LGPD","Custo baixo"],
   report:"",
   repo:"",
   cover:"",
   draft:false,
   internal:true,
   panel:{kpis:[["20","produtos na base"],["8","cenários"],["≈ 700","tokens por pergunta"]],cols:["etapa","o que faz","custo","status"],ok:"ok",rows:[["roteador","produto e cenário","sem IA",""],["contexto","ficha + política","enxuto",""],["modelo","resposta curta","≈ 700 tokens",""],["sugestão","fala ao cliente","≈ 90 tokens",""]]},
   case:{pergunta:"Como deixar o operador de cobrança tirar a dúvida sobre produto e atendimento na hora, sem inventar regra e sem sobrecarregar a gestão?",contexto:"O operador precisa conhecer dezenas de produtos e saber o que pode e o que não pode informar ao cliente. Quando a dúvida aparece, a resposta costuma vir de uma pergunta à gestão ou de um material em slides.",nums:[["20","produtos com ficha na base"],["8","cenários de atendimento"],["≈ 700","tokens de entrada por pergunta, com cerca de 90 de saída"],["400","tokens no máximo em cada resposta"]],flow:{cols:[["Entrada",["Pergunta do operador","Histórico curto, de 6 mensagens"]],["Roteamento e contexto",["Roteador de produto","Roteador de cenário","Ficha, política e glossário"]],["Resposta",["Resposta curta, em tom de atendimento","Sugestão de fala ao cliente","Fonte consultada"]]],monitor:["Proteções",["Só responde com a base","Sem dados de cliente","Se não achar, aciona a gestão"]]},dados:["Fichas de 20 produtos e a regra do que pode e do que não pode ser informado, resumidas de material interno da operação.","Oito cenários de atendimento (prazo do acordo, parcelamento, desconto, custas, quebra de acordo e outros) e uma política de acordo. Esses dois blocos são exemplos inventados para a demonstração.","Nenhum dado de cliente: o assistente não consulta nem exibe dados pessoais."],tecnicas:["Roteadores por palavras-chave, sem IA, escolhem o produto e o cenário da pergunta. Um classificador por IA entra só como plano B para o produto.","O contexto enviado ao modelo é enxuto: a ficha certa, a política de acordo, a regra do cenário e um glossário.","Um modelo de linguagem pequeno responde só com esse contexto e devolve a resposta curta e a sugestão de fala.","Só uma função conhece o provedor, então dá para trocar Claude por GPT com uma variável de segredo e comparar custo e qualidade.","A interface é uma página Gradio com o aviso de dados fictícios e a fonte consultada em letra pequena.","Uma bateria de perguntas de teste confere palavras esperadas e proibidas nas respostas."],decisions:[["Sem busca vetorial, de propósito","A base é pequena e cada produto é uma unidade completa. Cortar em trechos poderia separar o produto da sua regra, e mandar só a ficha certa gasta menos e evita trazer o produto errado."],["Roteador auditável","Palavras-chave são previsíveis, e dá para ver por que uma ficha foi escolhida."],["Dados reais e fictícios separados","As fichas vêm do material da operação. A política e os cenários são exemplos: o prompt os trata como exemplo e a tela avisa."],["Custo baixo por construção","Roteamento sem IA, contexto enxuto, histórico curto, teto de resposta e modelo pequeno."],["Não calcula e não consulta cliente","O assistente não calcula saldo nem custas e diz que não tem acesso a dados de clientes."],["Chave só no gerenciador de segredos","Nenhuma chave no código, nas saídas ou no repositório, e o notebook é versionado com as saídas limpas."]],dax:"",resultado:"Uma prova de conceito que responde em tom de atendimento, só com o que está cadastrado, a uma fração de centavo por pergunta. Ainda não está em uso: as regras de acordo são fictícias, e o link do Colab é temporário e sem autenticação.",falta:["Validar as fichas com a área de cobrança e trocar a política fictícia pela real.","Revisar com o jurídico o cenário de custas: às vezes o modelo diz que não encontrou a informação em vez de encaminhar ao jurídico.","Corrigir a sugestão de fala nas perguntas fora da base e ampliar os testes com casos reais anonimizados.","Publicar em ambiente próprio, com controle de acesso e registro de uso, no lugar do link temporário."],footnote:"Projeto interno de demonstração, feito sobre material interno da operação. Nomes de instituições e o conteúdo literal das fichas ficam de fora desta página, e o repositório é privado."}}
];

const JOURNEY = [
  {when:"nov 2023 — atual", role:"Business Intelligence Analyst", org:"Funchal Negócios", ph:"data", now:true,
   desc:"Relatórios e KPIs em Power BI para decisões de crédito e cobrança. Automatizei 13 processos em Python e consolido fontes com Databricks e Pentaho."},
  {when:"abr 2021 — nov 2023", role:"Control Desk", org:"Funchal Negócios", ph:"ops",
   desc:"Monitoramento de produtividade, filas, volumes de contato e SLAs diários das equipes de cobrança."},
  {when:"fev 2019 — abr 2021", role:"Supervisor de cobrança", org:"Funchal Negócios", ph:"ops",
   desc:"Liderança de equipe, estratégias de recuperação de crédito, treinamento e qualidade das abordagens."},
  {when:"nov 2017 — fev 2019", role:"Back Office", org:"Funchal Negócios", ph:"ops",
   desc:"Suporte à operação, fluxo de documentos e pagamentos, validação de acordos."},
  {when:"nov 2016 — nov 2017", role:"Operador de cobranças", org:"Funchal Negócios", ph:"ops",
   desc:"Negociação direta com clientes e controle de acordos firmados."},
  {when:"jul 2014 — mai 2015", role:"Negociador", org:"Grupo Fórum", ph:"ops",
   desc:"Recuperação de crédito com propostas de pagamento personalizadas."},
  {when:"nov 2011 — jul 2014", role:"Operador → Supervisor de cobrança", org:"ML Serviços Financeiros", ph:"ops",
   desc:"Começo na linha de frente e, um ano depois, coordenação da equipe e relatórios de performance."}
];
