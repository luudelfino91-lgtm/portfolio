// Trilha de SQL: camada T-SQL -> SQLite (hub/assets/js/tsql-compat.js), base LojaSQL e gabarito dos 150 desafios.
// Rapido e sem servidor/navegador: carrega o sql.js vendorizado em Node, o mesmo motor do Worker.
// Oraculos: (1) o proprio PDF "50 Lições de SQL" (campo `resultado` de trilha-sql.json = "N linhas" de cada exemplo e valores impressos);
// (2) o script original em SQL Server (dados da base adaptada comparados celula a celula); (3) um banco com as linhas em ordem
// inversa (se o gabarito marcado `ordered` mudar de resultado, a ordem dependia de empate); (4) contas feitas aqui, a mao, para as
// afirmacoes dos textos `resposta`. NAO substitui a validacao dos 143 gabaritos em um SQL Server real (pendente).
// Uso: node tests/hub/tsql.js   (nao usa portas nem navegador)
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..'), DATA = path.join(REPO, 'hub/assets/data');
const initSqlJs = require(path.join(REPO, 'hub/assets/vendor/sqljs/sql-wasm.js'));
const T = require(path.join(REPO, 'hub/assets/js/tsql-compat.js'));
const trilha = JSON.parse(fs.readFileSync(path.join(DATA, 'trilha-sql.json'), 'utf8'));
const results = [];
const rec = (id, ok, ev) => { results.push({ id, ok }); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' :: ' + ev); };
const near = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b)) : String(a) === String(b);
const TABLES = ['categorias', 'produtos', 'clientes', 'vendedores', 'pedidos', 'itens_pedido', 'faixas_preco'];

(async () => {
  const SQL = await initSqlJs({ locateFile: f => path.join(REPO, 'hub/assets/vendor/sqljs', f) });
  const adapted = fs.readFileSync(path.join(DATA, 'lojasql.sql'), 'utf8');
  const original = fs.readFileSync(path.join(DATA, 'lojasql-sqlserver.sql'), 'utf8');
  const open = (sql) => { const d = new SQL.Database(); d.run(sql); T.register(d); return d; };
  const db = open(adapted);
  const N = s => { const r = db.exec(s); return r.length ? r[0].values : []; };      // SQLite nativo (sem camada)
  const Q = (s, d = db) => { const r = d.exec(T.translate(s, d)); return r.length ? r[0] : { columns: [], values: [] }; };   // T-SQL via camada

  // ---------- A) base ----------
  const cnt = Object.fromEntries(TABLES.map(t => [t, N('SELECT COUNT(*) FROM ' + t)[0][0]]));
  rec('TSQL-01 LojaSQL: contagens = as do PDF (6/24/20/6/40/103/4) e foreign_key_check vazio',
    JSON.stringify(cnt) === JSON.stringify({ categorias: 6, produtos: 24, clientes: 20, vendedores: 6, pedidos: 40, itens_pedido: 103, faixas_preco: 4 }) && N('PRAGMA foreign_key_check').length === 0, JSON.stringify(cnt));
  const orig = new SQL.Database(); orig.run(original.split('\n').filter(l => !/^IF OBJECT_ID/.test(l)).join('\n'));
  let bad = [];
  for (const t of TABLES) { const a = db.exec(`SELECT * FROM ${t} ORDER BY 1`)[0].values, b = orig.exec(`SELECT * FROM ${t} ORDER BY 1`)[0].values;
    if (a.length !== b.length || a.some((r, i) => r.some((v, j) => !near(v, b[i][j])))) bad.push(t); }
  rec('TSQL-02 dados da base adaptada = dados do script original em SQL Server, celula a celula, nas 7 tabelas', bad.length === 0, bad.length ? 'divergem: ' + bad : '7 tabelas iguais');
  const types = N("SELECT m.name||'.'||p.name, p.type FROM sqlite_master m, pragma_table_info(m.name) p WHERE m.type='table' AND p.type IN ('REAL')").length;
  rec('TSQL-03 colunas DECIMAL viraram REAL (5) e texto tem COLLATE NOCASE (10)', types === 5 && (adapted.match(/COLLATE NOCASE\s+(NOT )?NULL/g) || []).length === 10, `REAL=${types}`);

  // ---------- B) os 50 exemplos do PDF ----------
  let ok50 = 0; const bad50 = [];
  for (const l of trilha.licoes) {
    const exp = parseInt(l.resultado, 10);   // "24 linhas, mostrando as 5 primeiras" / "1 linha"
    try { const r = Q(l.exemplo); if (r.values.length === exp) ok50++; else bad50.push(`L${l.n}: ${r.values.length} (PDF ${exp})`); } catch (e) { bad50.push(`L${l.n}: ${e.message}`); }
  }
  rec('TSQL-10 os 50 exemplos das lições, em T-SQL, devolvem o nº de linhas que o PDF informa', ok50 === 50, `${ok50}/50 ${bad50.join('; ')}`);
  const chk = [
    ['L6', 'SELECT nome_produto, preco FROM produtos ORDER BY preco DESC', [['Notebook Dell Inspiron', 4299], ['Smart TV 50 polegadas', 2799], ['Smartphone Galaxy A55', 2199.9], ['Monitor 27 polegadas', 1499], ['Cafeteira Expresso', 699]]],
    ['L7', 'SELECT nome, estado, cidade FROM clientes ORDER BY estado, cidade, nome', [['Samuel Teixeira', 'AM', 'Manaus'], ['Isabela Ferreira', 'BA', 'Salvador'], ['Olivia Cardoso', 'CE', 'Fortaleza'], ['Vinicius Araujo', 'GO', 'Goiânia'], ['Diego Rocha', 'MG', 'Belo Horizonte']]],
    ['L21', 'SELECT nome, UPPER(nome), LEN(nome) FROM clientes', [['Ana Souza', 'ANA SOUZA', 9], ['Bruno Lima', 'BRUNO LIMA', 10], ['Carla Mendes', 'CARLA MENDES', 12], ['Diego Rocha', 'DIEGO ROCHA', 11], ['Eduarda Alves', 'EDUARDA ALVES', 13]]],
    ['L23', 'SELECT nome_produto, preco, preco*0.85, ROUND(preco*0.85,1), CAST(preco*0.85 AS DECIMAL(10,2)) FROM produtos', [['Smartphone Galaxy A55', 2199.9, 1869.915, 1869.9, 1869.92], ['Fone Bluetooth JBL Tune', 299.9, 254.915, 254.9, 254.92], ['Smart TV 50 polegadas', 2799, 2379.15, 2379.2, 2379.15]]],
    ['L24', 'SELECT id_pedido, data_pedido, YEAR(data_pedido), MONTH(data_pedido) FROM pedidos', [[1, '2025-01-12', 2025, 1], [2, '2025-01-31', 2025, 1], [3, '2025-02-02', 2025, 2]]],
    ['L25', "SELECT nome, DATEDIFF(MONTH, data_admissao, '2026-11-30') FROM vendedores", [['Roberta Almeida', 92], ['Marcos Vieira', 65], ['Juliana Prado', 74], ['Thiago Lopes', 45], ['Camila Freitas', 34]]],
    ['L28', 'SELECT COUNT(*), COUNT(email) FROM clientes', [[20, 16]]],
    ['L29', 'SELECT SUM(estoque), AVG(preco) FROM produtos WHERE id_categoria = 3', [[138, 84.9]]],
    ['L30', 'SELECT MIN(preco), MAX(preco) FROM produtos', [[59.9, 4299]]],
    ['L34', "SELECT id_vendedor, COUNT(*) AS q FROM pedidos WHERE status='Entregue' GROUP BY id_vendedor HAVING COUNT(*)>=5 ORDER BY q DESC, id_vendedor", [[4, 7], [1, 6], [2, 6], [3, 5]]],
    ['L41', 'SELECT c.nome, COUNT(*) AS q FROM clientes c INNER JOIN pedidos p ON p.id_cliente=c.id_cliente GROUP BY c.nome ORDER BY q DESC, c.nome', [['Bruno Lima', 6], ['Carla Mendes', 4], ['Diego Rocha', 4], ['Eduarda Alves', 4], ['Ana Souza', 3]]],
    ['L43', 'SELECT c.nome FROM clientes c LEFT JOIN pedidos p ON p.id_cliente=c.id_cliente WHERE p.id_pedido IS NULL ORDER BY c.nome', [['Samuel Teixeira'], ['Tatiane Moreira'], ['Vinicius Araujo']]],
    ['L50', "SELECT c.estado, SUM(i.quantidade*i.preco_unitario) f FROM clientes c INNER JOIN pedidos p ON p.id_cliente=c.id_cliente INNER JOIN itens_pedido i ON i.id_pedido=p.id_pedido WHERE p.status='Entregue' GROUP BY c.estado ORDER BY f DESC", [['PR', 31669.1], ['RJ', 25313.4], ['SP', 19152.5], ['MG', 8015.2], ['PE', 6467.5]]],
  ];
  const badc = [];
  for (const [n, s, exp] of chk) { try { const v = Q(s).values; if (!exp.every((row, i) => row.every((x, j) => near(v[i] && v[i][j], x)))) badc.push(n + ' ' + JSON.stringify(v.slice(0, 2))); } catch (e) { badc.push(n + ' ' + e.message); } }
  rec('TSQL-11 conteudo impresso no PDF (primeiras linhas e valores de 13 lições) = resultado da camada', badc.length === 0, badc.length ? badc.join(' | ') : '13 conferem');

  // ---------- C) armadilhas do SQL Server ----------
  const trap = (nm, s, re) => { try { Q(s); return `${nm}: NAO deu erro`; } catch (e) { return re.test(e.message) ? null : `${nm}: erro diferente (${e.message})`; } };
  const val = (nm, s, want) => { try { const v = Q(s).values; return v.length && near(v[0][0], want) ? null : `${nm}: ${JSON.stringify(v[0])} != ${want}`; } catch (e) { return `${nm}: ${e.message}`; } };
  const avgInt = Math.trunc(N('SELECT SUM(quantidade)*1.0/COUNT(*) FROM itens_pedido')[0][0]), avgDec = N('SELECT SUM(quantidade)*1.0/COUNT(*) FROM itens_pedido')[0][0];
  const traps = [
    trap('L31 coluna fora do GROUP BY', 'SELECT estado, cidade, COUNT(*) FROM clientes GROUP BY estado', /invalid in the select list/),
    trap('agregado + coluna sem GROUP BY', 'SELECT nome, COUNT(*) FROM clientes', /invalid in the select list/),
    trap('L34 apelido no WHERE', 'SELECT preco*2 AS dobro FROM produtos WHERE dobro > 100', /Invalid column name 'dobro'/),
    trap('L34 apelido no HAVING', 'SELECT estado, COUNT(*) AS qtd FROM clientes GROUP BY estado HAVING qtd >= 3', /Invalid column name 'qtd'/),
    trap("L23 'texto' + numero", "SELECT 'Pedido ' + id_pedido FROM pedidos", /Conversion failed/),
    trap('TOP WITH TIES recusado com mensagem', 'SELECT TOP 5 WITH TIES nome FROM clientes ORDER BY nome', /WITH TIES/),
    val('L34 apelido no ORDER BY e permitido', 'SELECT COUNT(*) FROM (SELECT preco*2 AS d FROM produtos ORDER BY d)', 24),
    val('L23c3 + com CAST', "SELECT COUNT(*) FROM pedidos WHERE 'Pedido ' + CAST(id_pedido AS VARCHAR) + ' - ' + status = 'pedido 1 - entregue'", 1),
    val('+ entre colunas de texto', "SELECT COUNT(*) FROM clientes WHERE nome + ' (' + estado + ')' = 'Ana Souza (SP)'", 1),
    val('TOP em subconsulta', 'SELECT COUNT(*) FROM (SELECT TOP 3 * FROM produtos ORDER BY preco DESC) x', 3),
    val('L25 DATEDIFF(YEAR) so conta viradas de ano', "SELECT DATEDIFF(YEAR,'2023-02-10','2026-11-30')", 3),
    val('L29 AVG de INT e inteiro', 'SELECT AVG(quantidade) FROM itens_pedido', avgInt),
    val('AVG de DECIMAL tem casas', 'SELECT AVG(CAST(quantidade AS DECIMAL(10,2))) FROM itens_pedido', avgDec),
    val('AVG de coluna REAL com valores inteiros nao trunca', 'SELECT AVG(preco) FROM produtos WHERE id_produto IN (3, 6, 9)', (2799 + 4299 + 1499) / 3),
    val('CONCAT ignora NULL', "SELECT LEN(CONCAT(email,'!')) FROM clientes WHERE id_cliente = 4", 1),
    val('LIKE sem diferenciar caixa', "SELECT COUNT(*) FROM clientes WHERE nome LIKE 'm%'", 1),
    val('= sem diferenciar caixa (collation do SQL Server)', "SELECT COUNT(*) FROM clientes WHERE estado = 'pr'", 4),
    val('GROUP BY sem diferenciar caixa', 'SELECT COUNT(*) FROM (SELECT estado FROM clientes GROUP BY estado)', 11),
    val('CAST(YEAR(...) AS VARCHAR) sem ".0"', "SELECT LEN(CAST(YEAR(data_pedido) AS VARCHAR(10))) FROM pedidos WHERE id_pedido = 1", 4),
    val('ano como texto: concatenacao', "SELECT COUNT(*) FROM pedidos WHERE 'Ano ' + CAST(YEAR(data_pedido) AS VARCHAR(4)) = 'Ano 2025' AND id_pedido = 1", 1),
    val('expressao = literal sem diferenciar caixa (LEFT)', "SELECT COUNT(*) FROM clientes WHERE LEFT(nome, 1) = 'm'", 1),
    val('literal = expressao sem diferenciar caixa (UPPER)', "SELECT COUNT(*) FROM clientes WHERE 'ANA SOUZA' = LOWER(nome)", 1),
    val('USE e ; sao ignorados', 'USE LojaSQL; SELECT COUNT(*) FROM clientes', 20),
    val('dbo. e aceito', 'SELECT COUNT(*) FROM dbo.clientes', 20),
    val('7/2 e inteiro, 7/2.0 nao', 'SELECT 7/2', 3),
    val('UPPER com acento', "SELECT LEN(UPPER('ç')) + CASE WHEN UPPER('ç') = 'Ç' THEN 10 ELSE 0 END", 11),
  ].filter(Boolean);
  rec('TSQL-20 armadilhas do SQL Server reproduzidas (erros, inteiros, collation, concatenacao, datas)', traps.length === 0, traps.length ? traps.join(' | ') : '26 casos conferem');
  let gapOk = false; try { gapOk = Q('SELECT 1/0').values[0][0] === null; } catch (e) { gapOk = false; }
  rec('TSQL-21 limite conhecido documentado: divisao por zero devolve NULL (SQL Server daria erro); nenhuma lição usa', gapOk, 'comportamento atual registrado');

  // ---------- D) gabarito dos 150 desafios ----------
  const all = trilha.licoes.flatMap(l => l.desafios.map(d => Object.assign({ l: l.n }, d)));
  const withSql = all.filter(d => d.sql), livres = all.filter(d => d.livre);
  rec('TSQL-30 gabarito: 150 desafios = 143 com SQL + 7 livres (todos os livres com resposta)', all.length === 150 && withSql.length === 143 && livres.length === 7 && livres.every(d => d.resposta), `${withSql.length}+${livres.length}`);
  const errs = [], empt = [], info = [];
  for (const d of withSql) { try { const r = Q(d.sql); if (!r.columns.length) errs.push(`${d.l}.${d.n} sem colunas`); if (!r.values.length) empt.push(`${d.l}.${d.n}`); info.push(`${d.l}.${d.n}=${r.values.length}`); } catch (e) { errs.push(`${d.l}.${d.n}: ${e.message}`); } }
  rec('TSQL-31 os 143 gabaritos rodam sem erro na camada e devolvem ao menos 1 linha', errs.length === 0 && empt.length === 0, errs.length || empt.length ? `erros: ${errs.join(' | ')} vazios: ${empt}` : 'ok');
  // ordem: banco com as linhas de cada INSERT em ordem inversa
  const rev = adapted.replace(/(INSERT INTO [^;]*?VALUES\s*\n)([\s\S]*?);/g, (m, h, body) => h + body.split('\n').filter(x => x.trim()).map(x => x.replace(/,\s*$/, '')).reverse().join(',\n') + ';');
  const dbr = open(rev);
  const sameRows = (a, b) => a.values.length === b.values.length && a.values.every((r, i) => r.every((v, j) => near(v, b.values[i][j])));
  const ordBad = withSql.filter(d => d.ordered && !sameRows(Q(d.sql), Q(d.sql, dbr))).map(d => `${d.l}.${d.n}`);
  rec('TSQL-32 desafios com ordered=true dao a MESMA ordem com as linhas da base invertidas (sem dependencia de empate)', ordBad.length === 0, ordBad.length ? 'dependem de empate: ' + ordBad : `${withSql.filter(d => d.ordered).length} conferem`);
  const orderNoFlag = withSql.filter(d => /ORDER BY/i.test(d.sql) && !d.ordered && !d.empate).map(d => `${d.l}.${d.n}`);
  rec('TSQL-33 todo gabarito com ORDER BY tem ordered ou empate', orderNoFlag.length === 0, orderNoFlag.length ? orderNoFlag.join(',') : 'ok');
  const tieOk = withSql.filter(d => d.empate).map(d => { const a = Q(d.sql), b = Q(d.sql, dbr); return `${d.l}.${d.n}:${sameRows(a, b) ? 'sem diferença' : 'ordem muda'}`; });
  rec('TSQL-34 desafios com empate=true (informativo: a ordem muda com as linhas invertidas?)', true, tieOk.join(' '));
  // respostas escritas nos textos
  const rows = (n, c) => Q(all.find(d => d.l === n && d.n === c).sql).values;
  const claims = [
    ['36.3: 23 linhas de 24 produtos; o descartado e o Vale-Presente', rows(36, 1).length === 23 && N('SELECT COUNT(*) FROM produtos')[0][0] === 24 && N('SELECT nome_produto FROM produtos WHERE id_categoria IS NULL')[0][0] === 'Vale-Presente R$ 100'],
    ['43.3: so o pedido 40 nao tem itens', JSON.stringify(rows(43, 3)) === '[[40]]'],
    ['44.3: LEFT e RIGHT dao 43 linhas, iguais', rows(44, 2).length === 43 && rows(44, 3).length === 43],
    ['44.1: categoria sem produto = Brinquedos', N("SELECT c.nome_categoria FROM produtos p RIGHT JOIN categorias c ON p.id_categoria = c.id_categoria WHERE p.id_produto IS NULL")[0][0] === 'Brinquedos'],
    ['45.1/45.2: Vale-Presente sem categoria e Brinquedos sem produto', JSON.stringify(rows(45, 2)) === JSON.stringify([['Vale-Presente R$ 100', null], [null, 'Brinquedos']])],
    ['45.3: 1 vendedor sem pedido e 5 pedidos sem vendedor (9, 28, 29, 30, 31)', N('SELECT SUM(p.id_pedido IS NULL), SUM(v.id_vendedor IS NULL) FROM vendedores v FULL OUTER JOIN pedidos p ON p.id_vendedor = v.id_vendedor')[0].join() === '1,5' && N('SELECT group_concat(id_pedido) FROM pedidos WHERE id_vendedor IS NULL ORDER BY id_pedido')[0][0] === '9,28,29,30,31'],
    ['46.1: filtro no ON = 21 linhas; no WHERE = 5', N("SELECT COUNT(*) FROM clientes c LEFT JOIN pedidos p ON p.id_cliente = c.id_cliente AND p.status = 'Cancelado'")[0][0] === 21 && N("SELECT COUNT(*) FROM clientes c LEFT JOIN pedidos p ON p.id_cliente = c.id_cliente WHERE p.status = 'Cancelado'")[0][0] === 5],
    ['49.1: 6 x 6 = 36 linhas', N('SELECT COUNT(*) FROM vendedores v CROSS JOIN categorias c')[0][0] === 36],
    ['40.3: os pedidos sem vendedor somem do INNER JOIN', N("SELECT COUNT(*) FROM pedidos WHERE status = 'Entregue' AND id_vendedor IS NULL")[0][0] === 4 && !rows(40, 3).some(r => r[1] === null)],
    ['12.3: sem parenteses voltam mais linhas que com parenteses', N('SELECT COUNT(*) FROM produtos WHERE id_categoria = 4 OR id_categoria = 5 AND estoque = 0')[0][0] > rows(12, 3).length],
    ['29.3: a media de INT no SQL Server seria inteira, a correta tem casas', !Number.isInteger(rows(29, 3)[0][0]) && Q('SELECT AVG(quantidade) FROM itens_pedido').values[0][0] === avgInt],
    ['47.2: Roberta lidera 2 e Juliana 3', JSON.stringify(rows(47, 2).sort()) === JSON.stringify([['Juliana Prado', 3], ['Roberta Almeida', 2]])],
  ].filter(c => !c[1]).map(c => c[0]);
  rec('TSQL-35 afirmacoes dos textos `resposta` conferem com os dados (12 contas)', claims.length === 0, claims.length ? 'falham: ' + claims.join(' | ') : '12 conferem');
  // empate na fronteira do TOP 5 (L41 dica): ha empate no 5o lugar?
  const top = N('SELECT SUM(i.quantidade) u FROM produtos pr INNER JOIN itens_pedido i ON i.id_produto = pr.id_produto GROUP BY pr.nome_produto ORDER BY u DESC LIMIT 7').map(r => r[0]);
  rec('TSQL-36 informativo: unidades dos 7 produtos mais vendidos (empate no 5o lugar torna o TOP 5 ambiguo)', true, top.join(', '));
  rec('TSQL-37 informativo: linhas por gabarito', true, info.join(' '));

  const fail = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - fail} PASS, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('FAIL erro-fatal :: ' + (e && e.stack || e)); process.exit(1); });
