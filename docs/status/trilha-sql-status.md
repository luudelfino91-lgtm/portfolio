# Trilha de SQL — status (2026-11-30)

## Entregue
- 50 lições / 150 desafios em `hub/assets/data/trilha-sql.json`; 143 com gabarito T-SQL (`docs/testing/fixtures/trilha_sql_gabarito.py`), 7 de exploração (marcados à mão).
- Base LojaSQL adaptada ao SQLite (DECIMAL→REAL, texto com `COLLATE NOCASE`); dados idênticos aos do script SQL Server original (conferido célula a célula).
- Camada `tsql-compat.js` no Worker; página `hub/ferramentas/sql/licoes/`; progresso em `localStorage` (`ld-trilha-sql-v1`).
- Testes: `tests/hub/tsql.js` (15) e `tests/hub/trilha.js` (27), ambos em `run-all.sh`.

## Limites conhecidos
- Divisão por zero devolve NULL (SQL Server daria erro); nenhuma lição usa.
- `TOP WITH TIES` e `TOP PERCENT` são recusados com mensagem.
- Mensagens de erro do SQLite saem em inglês (as emuladas do SQL Server saem em português/estilo SQL Server).
- Preços aparecem como `2199.9` (SQL Server mostraria `2199.90`); dicas das lições 8, 23 e 42 citam formatos/avisos do SQL Server que não são reproduzidos.
- Comparação sem diferenciar maiúsculas vale para colunas e para `=`, `<>`, `<`, `>` com literal; não cobre `IN` com expressão à esquerda. Acentos continuam significativos.
- Empates: 6.3, 7.3 e 20.3 dependem da ordem das linhas (a ordem não é cobrada); 41.3 tem empate no 5º lugar do TOP 5 (compara só as unidades).
- O PDF não traz autoria/licença; o autor confirmou que o material é dele.

## Pendente
- Etapa 8: rodar os 143 gabaritos num SQL Server real e comparar (`docs/tools/validar_sqlserver.sql` + `comparar_sqlserver.py`).
- Cartão da Trilha na lista de ferramentas (hoje só há link na página do SQL; os testes esperam 3 cartões ativos).

## Registro de mudanças (2026-11-30)
- Adicionado: Trilha de SQL (50 lições, 150 desafios, verificação, dicas, solução com confirmação, progresso no navegador) e camada T-SQL no Worker; cartão "Trilha de SQL" na home e em Ferramentas; link na página do SQL playground.
- Alterado: página de privacidade lista a chave `ld-trilha-sql-v1`.
- Observação: o `CHANGELOG.md` da raiz não foi alterado porque o teste REG-01 só permite mudanças em `docs/`, `hub/`, `tests/` e `.claude/` (o changelog é do portfólio).
