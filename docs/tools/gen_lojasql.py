#!/usr/bin/env python3
"""Gera hub/assets/data/lojasql.sql (versao para o motor SQLite do Hub) a partir do script original
em SQL Server (hub/assets/data/lojasql-sqlserver.sql, guardado sem alteracao).
Adaptacoes, todas no DDL (os dados e os nomes ficam iguais):
  - remove os DROP condicionais (IF OBJECT_ID ...) e o SELECT final de teste;
  - DECIMAL(p,s) -> REAL: no SQLite, DECIMAL tem afinidade numerica e valores inteiros (2799.00) viram INTEGER,
    o que quebraria AVG e a exibicao;
  - texto (VARCHAR/CHAR) COLLATE NOCASE: o SQL Server compara sem diferenciar maiusculas por padrao ('pr' = 'PR').
Uso: python3 docs/tools/gen_lojasql.py   (le e grava em hub/assets/data/)"""
import re, os
base = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'hub', 'assets', 'data')
s = open(os.path.join(base, 'lojasql-sqlserver.sql'), encoding='utf-8').read()
s = '\n'.join(l for l in s.split('\n') if not l.startswith('IF OBJECT_ID'))
s = re.sub(r'DECIMAL\(\d+,\d+\)', 'REAL', s)
s = re.sub(r'((?:VARCHAR|CHAR)\(\d+\))(\s+(?:NOT NULL|NULL))', r'\1 COLLATE NOCASE\2', s)
s = re.sub(r'\n-- 4\) Pronto!.*$', '\n', s, flags=re.S)
head = ("/* LojaSQL para o motor SQLite do Hub. Gerado por docs/tools/gen_lojasql.py a partir de lojasql-sqlserver.sql (nao edite).\n"
        "   Diferencas: sem DROP condicional; DECIMAL -> REAL; texto COLLATE NOCASE. Dados identicos. */\n")
open(os.path.join(base, 'lojasql.sql'), 'w', encoding='utf-8').write(head + s.lstrip('\n'))
