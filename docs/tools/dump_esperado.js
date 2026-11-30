// Gera, para cada desafio com gabarito, o resultado que a camada T-SQL do Hub devolve (colunas e linhas) em JSON.
// Uso: node docs/tools/dump_esperado.js > esperado.json      (usado por docs/tools/validar_sqlserver.py)
const fs = require('fs'), path = require('path');
const REPO = path.resolve(__dirname, '../..'), DATA = path.join(REPO, 'hub/assets/data');
const initSqlJs = require(path.join(REPO, 'hub/assets/vendor/sqljs/sql-wasm.js'));
const T = require(path.join(REPO, 'hub/assets/js/tsql-compat.js'));
const trilha = JSON.parse(fs.readFileSync(path.join(DATA, 'trilha-sql.json'), 'utf8'));
(async () => {
  const SQL = await initSqlJs({ locateFile: f => path.join(REPO, 'hub/assets/vendor/sqljs', f) });
  const out = {};
  for (const l of trilha.licoes) for (const c of l.desafios) {
    if (!c.sql) continue;
    const db = new SQL.Database(); db.run(fs.readFileSync(path.join(DATA, 'lojasql.sql'), 'utf8')); T.register(db);
    const r = db.exec(T.translate(c.sql, db)); const set = r.length ? r[r.length - 1] : { columns: [], values: [] };
    out[l.n + '.' + c.n] = { columns: set.columns, rows: set.values, ordered: !!c.ordered, nomes: !!c.nomes, empate: !!c.empate, hoje: !!c.hoje, cmpCols: c.cmpCols || null, sql: c.sql };
    db.close();
  }
  process.stdout.write(JSON.stringify(out));
})();
