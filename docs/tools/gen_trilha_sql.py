import re, json, sys, textwrap
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'testing', 'fixtures'))
from trilha_sql_gabarito import R
txt = open(sys.argv[2], encoding='utf-8').read()
pages = txt.split('\f')
# títulos pelo sumário (página 2)
toc = {}
for ln in pages[1].splitlines():
    for m in re.finditer(r'(?<!\d)(\d{2})\s+(\D.+?)\s+(\d{1,2})(?=\s{2,}|\s*$)', ln):
        n = int(m.group(1))
        if 1 <= n <= 50 and n not in toc: toc[n] = m.group(2).strip()
MODS = {1:('Primeiros passos','Ler dados, escolher colunas e ordenar'),2:('Filtrando dados','WHERE e todos os seus operadores'),
        3:('Funções','Texto, números, datas, NULL e CASE'),4:('Agregações','Resumir dados com COUNT, SUM, GROUP BY e HAVING'),
        5:('Joins','Cruzar tabelas, do INNER JOIN ao CROSS JOIN')}
def clean(s): return re.sub(r'\s+', ' ', s).strip()
def block(lines):
    return clean(' '.join(l.strip() for l in lines if l.strip()))
lessons = []
for p in pages:
    m = re.search(r'LIÇÃO (\d+)\s*\n', p)
    if not m: continue
    n = int(m.group(1)); L = p.splitlines()
    idx = {k: next((i for i,l in enumerate(L) if re.match(k, l.strip())), None) for k in ['O conceito','Exemplo','RESULTADO','Desafios','CHECKLIST']}
    mod = int(re.search(r'MÓDULO (\d)', p).group(1))
    conceito = block(L[idx['O conceito']+1:idx['Exemplo']])
    ex = L[idx['Exemplo']+1:idx['RESULTADO']]
    ex = [l for l in ex if l.strip()]
    ind = min(len(l)-len(l.lstrip()) for l in ex)
    exemplo = '\n'.join(l[ind:].rstrip() for l in ex)
    resultado = clean(L[idx['RESULTADO']].replace('RESULTADO','',1))
    # notas (DICA/ATENÇÃO/SEGREDO) entre RESULTADO e Desafios
    notas = []; cur = None
    for l in L[idx['RESULTADO']+1:idx['Desafios']]:
        s_ = l.strip()
        mm = re.match(r'^(DICA|ATENÇÃO|SEGREDO)\s+(.*)$', s_)
        if mm: cur = [mm.group(1), mm.group(2)]; notas.append(cur)
        elif cur is not None and s_: cur[1] += ' ' + s_
        elif not s_: cur = None
    # desafios
    ch = []
    for l in L[idx['Desafios']+1:idx['CHECKLIST']]:
        s = l.strip()
        if not s: continue
        mm = re.match(r'^(\d)\s{2,}(.*)$', s)
        if mm: ch.append([int(mm.group(1)), mm.group(2)])
        elif ch: ch[-1][1] += ' ' + s
    assert [c[0] for c in ch] == [1,2,3], (n, ch)
    desafios = []
    for c, q in ch:
        ref = R[(n, c)]
        d = {'n': c, 'enunciado': clean(q)}
        if ref.get('livre'): d['livre'] = True
        else:
            d['sql'] = ref['sql']
            for k in ('ordered','nomes','empate','hoje'):
                if ref.get(k): d[k] = True
            if ref.get('cmpCols'): d['cmpCols'] = ref['cmpCols']
        if ref.get('resposta'): d['resposta'] = ref['resposta']
        desafios.append(d)
    lessons.append({'n': n, 'modulo': mod, 'titulo': toc[n], 'conceito': conceito, 'exemplo': exemplo,
                    'resultado': resultado, 'notas': [{'tipo': t, 'texto': clean(x)} for t,x in notas], 'desafios': desafios})
lessons.sort(key=lambda x: x['n'])
assert [l['n'] for l in lessons] == list(range(1,51)), [l['n'] for l in lessons]
out = {'versao': 1, 'base': 'lojasql', 'idioma': 'pt',
       'modulos': [{'n': k, 'titulo': v[0], 'descricao': v[1], 'licoes': [l['n'] for l in lessons if l['modulo']==k]} for k,v in MODS.items()],
       'licoes': lessons}
json.dump(out, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tot = sum(len(l['desafios']) for l in lessons)
print('lições', len(lessons), 'desafios', tot, 'com sql', sum(1 for l in lessons for d in l['desafios'] if 'sql' in d), 'livres', sum(1 for l in lessons for d in l['desafios'] if d.get('livre')))
