# Hub (casca da Fase 2)

Páginas estáticas, sem build (D1). URLs sempre relativas; cada página escolhe o `<link>` do `styles.css` do portfólio pela profundidade (`../`, `../../`, `../../../`).

## API visual herdada de `assets/css/styles.css` (rodar a regressão visual do Hub se mudar)
Variáveis: `--bg --surface --surface-2 --line --line-strong --ink --ink-2 --ink-3 --plum --plum-ink --orchid-soft --midnight --orchid --r-lg --r-md --shadow --f-display --f-body --f-mono`.
Classes: `.wrap .nav .nav-in .brand .mark .links .nav-actions .icon-btn .menu-btn .lang .btn .btn-dark .btn-ghost .eyebrow .chip .grad .lede .arrow footer`.

## Próprio do Hub
- `assets/css/hub.css`: fontes locais, tokens novos no escopo `.hub` (`--err --warn --hub-ink-3 --focus-dark --tap`), cartões, aviso, estado vazio, migalhas, texto corrido.
- `assets/js/theme.js` (no `<head>`, sem defer), `assets/js/i18n.js` (dicionários PT/EN; `data-i`/`data-ia`; inglês também no HTML), `assets/js/nav.js` (menu móvel).
- `assets/fonts/`: ver `README.md` e `LICENSE.md` da pasta.
- Ao mudar um texto: alterar o HTML (inglês) e as duas entradas em `i18n.js`.
- Limitação: via `file://` os links para pastas (`ferramentas/`) abrem a listagem da pasta, não o `index.html`; use servidor estático.

## Convenções
- `aria-current`: `"page"` = página atual; `"true"` = ancestral da página atual (ex.: "Ferramentas" em `ferramentas/csv/` e `ferramentas/sql/`).
- Armazenamento: só `ld-lang`, `ld-theme` e, a partir da Trilha de SQL, `ld-trilha-sql-v1` (`{v:1, done:['1.1',...]}`; criada só quando o aluno conclui um desafio; apagada por "Zerar progresso"). Nenhuma outra chave `hub-*`.
- `Hub.t` e `Hub.onLang` são API futura, ainda sem uso na Fase 2; mantidas de propósito.
- `i18n.js` e `nav.js` carregam no `<head>` com `defer` (nesta ordem), para o texto já sair traduzido na primeira pintura.

## Apoio voluntário por PIX (Fase 6, D5)
- `apoie/index.html` + `assets/css/apoie.css` + `assets/js/apoie.js`: QR Code estático (`assets/img/pix-qr.svg`), chave aleatória, código copia e cola e botão "Copiar código PIX" (Clipboard API; fallback por seleção + aviso em `role="status"`). Sem valor, sem rede, sem coleta.
- Registro único: `assets/data/pix.json` (chave, payload, favorecido, finalidade). O HTML deve exibir exatamente esses valores; `tests/hub/pix.js` confere contra literais aprovados na D5 e falha se algo mudar (trocar chave ou código exige nova aprovação do Lucas).
- O SVG é gerado por `docs/tools/gen_pix_qr.py` (Python, só para gerar o arquivo; nenhuma biblioteca de QR vai ao navegador). `--check` confirma que o SVG do repositório é o que o script gera.
- Ponto de entrada: um único link de texto "Apoie/Support" no rodapé de todas as páginas do Hub. Nunca no cabeçalho, cartão, pop-up ou contador.
- Ao mudar um texto: HTML (EN) e as duas entradas em `i18n.js` (chaves `hub.pix.*`, `hub.priv.s6.*`).

## Trilha de SQL (50 lições, T-SQL)
- Página: `ferramentas/sql/licoes/` (+ `assets/js/trilha.js`, `assets/css/trilha.css`). Só português; conteúdo vem de `assets/data/trilha-sql.json` (ver `assets/data/README.md`). Link a partir da página do SQL playground (não é um cartão novo na lista de ferramentas).
- Base: `assets/data/lojasql.sql` (gerada por `docs/tools/gen_lojasql.py` a partir de `lojasql-sqlserver.sql`), fora dos 5 cenários (`HubScenarios.trilha`).
- Motor: o mesmo Worker do playground, com `tsql:true` (`assets/js/tsql-compat.js` traduz T-SQL para SQLite e reproduz erros e conversões do SQL Server; limites em `docs/status/trilha-sql-status.md`).
- Testes: `tests/hub/tsql.js` (sem navegador) e `tests/hub/trilha.js` (navegador; digita os 143 gabaritos na interface).
