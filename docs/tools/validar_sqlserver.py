#!/usr/bin/env python3
"""Validação dos 143 gabaritos da Trilha de SQL num SQL Server de verdade.

O navegador usa uma camada que traduz T-SQL para SQLite. Este roteiro confere se o SQL Server devolve o MESMO resultado.

Passo a passo (na raiz do repositório; precisa de Python 3, Node e do sqlcmd):
  1. Crie a base no SQL Server com o script original (hub/assets/data/lojasql-sqlserver.sql), num banco chamado LojaSQL.
  2. python3 docs/tools/validar_sqlserver.py gerar            -> cria validar_sqlserver.sql
  3. sqlcmd -S SEU_SERVIDOR -d LojaSQL -i validar_sqlserver.sql -s "|" -W -u -f 65001 -o saida_sqlserver.txt
     (no SSMS: rodar o .sql com "Resultados em texto" e salvar a saída; as linhas "=== 1.1 ===" separam os desafios)
  4. python3 docs/tools/validar_sqlserver.py comparar saida_sqlserver.txt   -> relatório com as divergências
  (python3 docs/tools/validar_sqlserver.py autoteste confere o próprio comparador, sem SQL Server.)

Regras de comparação: igual ao verificador do Hub (linhas como multiconjunto, ordem só quando o desafio pede ORDER BY,
nomes de coluna só quando o desafio exige apelido, números com tolerância, NULL só igual a NULL, `cmpCols` = só essas colunas).
Os desafios 25.1 a 25.3 usam GETDATE() e só têm o nº de linhas conferido.
"""
import json, os, re, subprocess, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT_SQL = 'validar_sqlserver.sql'


def esperado():
    r = subprocess.run(['node', os.path.join(REPO, 'docs/tools/dump_esperado.js')], capture_output=True, check=True)
    return json.loads(r.stdout.decode('utf-8'))


def key(k):
    a, b = k.split('.'); return int(a), int(b)


def gerar():
    exp = esperado()
    linhas = ['-- Gerado por docs/tools/validar_sqlserver.py: roda cada gabarito da Trilha no SQL Server.', 'SET NOCOUNT OFF;', '']
    for k in sorted(exp, key=key):
        linhas += ["PRINT '=== %s ===';" % k, exp[k]['sql'].rstrip().rstrip(';') + ';', 'GO']
    open(OUT_SQL, 'w', encoding='utf-8').write('\n'.join(linhas) + '\n')
    print('Criado %s com %d consultas.' % (OUT_SQL, len(exp)))


def parse(txt):
    blocos, atual = {}, None
    for ln in txt.replace('﻿', '').splitlines():
        m = re.match(r'^=== (\d+\.\d+) ===\s*$', ln)
        if m: atual = m.group(1); blocos[atual] = []; continue
        if atual is not None: blocos[atual].append(ln.rstrip())
    out = {}
    for k, ls in blocos.items():
        if any(re.match(r'^Msg \d+', l) for l in ls): out[k] = {'erro': next(l for l in ls if l.startswith('Msg'))}; continue
        ls = [l for l in ls if l.strip() and not re.match(r'^\(\d+ rows? affected\)$', l.strip()) and not l.startswith('Changed database context') and not l.startswith('Warning:')]
        if len(ls) < 2 or not re.match(r'^-+(\|-+)*$', ls[1].strip()): out[k] = {'columns': [], 'rows': [], 'vazio': True}; continue
        out[k] = {'columns': ls[0].split('|'), 'rows': [l.split('|') for l in ls[2:]]}
    return out


def norm(v):
    if v is None: return None
    s = str(v).strip()
    if s == 'NULL': return None
    s = re.sub(r' 00:00:00(\.0+)?$', '', s)
    return s


def num(s):
    try: return float(s)
    except (TypeError, ValueError): return None


def igual(a, b):
    a, b = norm(a), norm(b)
    if a is None or b is None: return a is None and b is None
    x, y = num(a), num(b)
    if x is not None and y is not None: return abs(x - y) <= 1e-9 * max(1.0, abs(x), abs(y))
    return a == b


def rowkey(r): return json.dumps([None if norm(v) is None else (repr(round(num(norm(v)), 9)) if num(norm(v)) is not None else norm(v)) for v in r])


def comparar_um(e, g):
    if 'erro' in g: return 'erro no SQL Server: ' + g['erro'][:140]
    cols = e['cmpCols']
    pick = (lambda r: [r[i] for i in cols]) if cols else (lambda r: r)
    ec, gc = (pick(e['columns']), pick(g['columns'])) if g['columns'] else ([], [])
    if g.get('vazio') and e['rows']: return 'SQL Server não devolveu linhas; o Hub devolve %d' % len(e['rows'])
    if len(g['rows']) != len(e['rows']): return 'nº de linhas: SQL Server %d, Hub %d' % (len(g['rows']), len(e['rows']))
    if e['hoje']: return None
    if len(gc) != len(ec): return 'nº de colunas: SQL Server %d, Hub %d' % (len(gc), len(ec))
    if e['nomes'] and [c.lower() for c in gc] != [c.lower() for c in ec]: return 'nomes de coluna: SQL Server %s, Hub %s' % (gc, ec)
    er, gr = [pick(r) for r in e['rows']], [pick(r) for r in g['rows']]
    if any(len(r) != len(ec) for r in gr): return 'linha com nº de colunas inesperado (algum texto contém "|"?)'
    if e['ordered']:
        for i, (a, b) in enumerate(zip(er, gr)):
            if not all(igual(x, y) for x, y in zip(b, a)): return 'linha %d difere: SQL Server %s, Hub %s' % (i + 1, b, a)
    elif sorted(map(rowkey, er)) != sorted(map(rowkey, gr)):
        return 'conteúdo difere (ignorando a ordem)'
    return None


def comparar(path, exp=None):
    exp = exp or esperado(); got = parse(open(path, encoding='utf-8', errors='replace').read())
    falhas, ausentes, ok = [], [], 0
    for k in sorted(exp, key=key):
        if k not in got: ausentes.append(k); continue
        d = comparar_um(exp[k], got[k])
        if d is None: ok += 1
        else: falhas.append((k, d))
    print('Conferidos: %d de %d | iguais: %d | divergentes: %d | ausentes na saída: %d' % (len(exp) - len(ausentes), len(exp), ok, len(falhas), len(ausentes)))
    for k, d in falhas: print('  DIVERGE %s: %s' % (k, d))
    if ausentes: print('  AUSENTES: ' + ', '.join(ausentes))
    return not falhas and not ausentes


def autoteste():
    exp = esperado()
    def saida(trocar=None):
        ls = []
        for k in sorted(exp, key=key):
            e = exp[k]; ls.append('=== %s ===' % k)
            rows = [list(r) for r in e['rows']]
            if trocar == k and rows: rows[0][-1] = 'X'
            if e['columns']:
                ls.append('|'.join(e['columns'])); ls.append('|'.join('-' * max(3, len(c)) for c in e['columns']))
                for r in rows: ls.append('|'.join('NULL' if v is None else str(v) for v in r))
            ls += ['', '(%d rows affected)' % len(rows), '']
        return '\n'.join(ls)
    p = 'autoteste_saida.txt'
    try:
        open(p, 'w', encoding='utf-8').write(saida()); a = comparar(p, exp)
        alvo = next(k for k in sorted(exp, key=key) if exp[k]['rows'] and not exp[k]['hoje'] and not exp[k]['cmpCols'])
        open(p, 'w', encoding='utf-8').write(saida(alvo)); b = comparar(p, exp)
    finally:
        if os.path.exists(p): os.remove(p)
    ok = a and not b; print('AUTOTESTE ' + ('OK: o comparador aceita a saída igual e acusa a divergência injetada em %s' % alvo if ok else 'FALHOU')); return ok


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'gerar': gerar()
    elif cmd == 'comparar' and len(sys.argv) > 2: sys.exit(0 if comparar(sys.argv[2]) else 1)
    elif cmd == 'autoteste': sys.exit(0 if autoteste() else 1)
    else: print(__doc__); sys.exit(2)
