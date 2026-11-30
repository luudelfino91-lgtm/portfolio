/* =====================================================================
   Trilha de SQL: 50 lições x 3 desafios sobre a base LojaSQL (T-SQL).
   - So portugues (conteudo vem de hub/assets/data/trilha-sql.json). Casca da pagina (menu, tema) reaproveita o i18n do Hub.
   - Mesmo Worker do playground (sql-worker.js) com tsql:true: o texto do aluno e T-SQL e passa pela camada HubTsql.
     O banco da Trilha (lojasql.sql) e carregado uma vez; Parar/tempo limite recria o Worker e recarrega a base.
   - Verificacao: mensagem 'verify' (banco novo e privado; gabarito = campo sql do desafio; so aparece depois do acerto ou de "Ver solucao").
   - Progresso: UNICO dado gravado no navegador alem de idioma e tema: chave 'ld-trilha-sql-v1' = {v:1, done:['1.1','1.2',...]}.
     Nada sai do navegador. Se o armazenamento estiver bloqueado, o progresso vale so nesta aba (aviso na pagina).
   - Todo texto entra por textContent (nunca innerHTML).
   ===================================================================== */
(function () {
  'use strict';
  var BASE = document.currentScript.src;
  var WORKER_URL = new URL('sql-worker.js', BASE).href;
  var DATA_URL = new URL('../data/', BASE).href;
  var KEY = 'ld-trilha-sql-v1';
  var SLUG = 'lojasql';
  var ROW_LIMIT = 200, CELL_BUDGET = 4000, TIMEOUT_S = 10;
  var $ = function (id) { return document.getElementById(id); };
  var root = $('trView'), progEl = $('trProg'), progTxt = $('trProgTxt'), resetBtn = $('trReset'), resetBox = $('trResetBox'),
      statusEl = $('trStatus'), nostore = $('trNoStore'), schemaEl = $('trSchema'), failEl = $('trFail');

  var data = null, lessons = {}, total = 0;
  var done = {};                 // 'L.C' -> true
  var persist = true;
  var busy = false;              // um job por vez no motor
  var baseText = null, schema = [];

  function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function say(msg) { statusEl.textContent = msg || ''; }
  function plural(n, um, outros) { return n + ' ' + (n === 1 ? um : outros); }
  function clean(s) { return String(s).replace(/\s+([.,;:?!])/g, '$1'); }   // o texto extraido do PDF deixa espaco antes da pontuacao

  // ---------- progresso (localStorage) ----------
  function loadProgress() {
    try {
      localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t');
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.v === 1 && Array.isArray(o.done)) o.done.forEach(function (k) { if (/^\d+\.\d+$/.test(k) && validKey(k)) done[k] = true; });
      }
    } catch (e) { persist = false; }
    nostore.hidden = persist;
  }
  function validKey(k) { var p = k.split('.'), l = lessons[p[0]]; return !!l && !!l.desafios.filter(function (c) { return String(c.n) === p[1]; }).length; }
  function saveProgress() {
    if (!persist) return;
    try { localStorage.setItem(KEY, JSON.stringify({ v: 1, done: Object.keys(done) })); } catch (e) { persist = false; nostore.hidden = false; }
  }
  function count() { return Object.keys(done).length; }
  function lessonCount(l) { return l.desafios.filter(function (c) { return done[l.n + '.' + c.n]; }).length; }
  function renderProgress() {
    var n = count();
    progEl.max = total; progEl.value = n;
    progTxt.textContent = n + ' de ' + total + ' desafios concluídos (' + Math.round(100 * n / total) + '%)';
    resetBtn.disabled = n === 0;
  }
  function markDone(key) { if (!done[key]) { done[key] = true; saveProgress(); renderProgress(); } }

  // ---------- motor (Worker) ----------
  var eng = { worker: null, ready: null, gen: 0, job: null, seq: 0 };
  function getBase() {
    if (baseText !== null) return Promise.resolve(baseText);
    return fetch(DATA_URL + 'lojasql.sql', { credentials: 'omit', cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (txt) {
      if (txt.length < 100 || txt.indexOf('CREATE TABLE') === -1) throw new Error('arquivo inválido');
      baseText = txt; return txt;
    });
  }
  function stopWorker() {
    if (!eng.worker) return;
    eng.worker.onmessage = null;
    eng.worker.onerror = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); };
    eng.worker.terminate(); eng.worker = null;
  }
  function boot() {
    stopWorker(); var g = ++eng.gen;
    eng.ready = new Promise(function (resolve, reject) {
      if (typeof Worker === 'undefined') { reject(new Error('Este navegador não executa Web Workers com WebAssembly.')); return; }
      var w;
      try { w = new Worker(WORKER_URL); } catch (e) { reject(e); return; }
      eng.worker = w;
      w.onerror = function (ev) {
        if (g !== eng.gen) return;
        if (ev && ev.preventDefault) ev.preventDefault();
        reject(new Error(ev && ev.message || 'falha no motor'));
        var j = eng.job; if (j) { eng.job = null; j.done({ type: 'error', code: 'crash', message: 'O motor foi reiniciado.' }); }
        boot();
      };
      w.onmessage = function (ev) {
        if (g !== eng.gen) return;
        var m = ev.data;
        if (m.type === 'ready') getBase().then(function (txt) { w.postMessage({ type: 'sample', id: 0, slug: SLUG, sql: txt }); }, reject);
        else if (m.type === 'sample' && m.id === 0) { schema = m.schema || schema; resolve(w); }
        else if (m.type === 'initerror' || (m.type === 'error' && m.id === 0)) reject(new Error(m.detail || m.message || 'falha ao iniciar'));
        else if (eng.job && m.id === eng.job.id) { var j = eng.job; eng.job = null; j.done(m); }
      };
    });
    eng.ready.then(renderSchema, function () {});
    eng.ready.catch(function () {});
  }
  // envia uma mensagem ao Worker; resolve sempre (erros de motor/tempo viram {type:'engine'|'timeout'})
  function exec(msg, secs) {
    return eng.ready.then(function (w) {
      return new Promise(function (resolve) {
        var id = ++eng.seq, tm = 0;
        eng.job = { id: id, done: function (m) { clearTimeout(tm); resolve(m); } };
        tm = setTimeout(function () { eng.job = null; boot(); resolve({ type: 'timeout', s: secs }); }, secs * 1000);
        msg.id = id; w.postMessage(msg);
      });
    }, function (e) { return { type: 'engine', detail: String(e && e.message || e) }; });
  }

  // ---------- esquema ----------
  function renderSchema() {
    schemaEl.textContent = '';
    if (!schema.length) return;
    var d = mk('details', 'tr-schema');
    d.appendChild(mk('summary', '', 'Ver as tabelas e colunas da LojaSQL'));
    var dl = mk('dl');
    schema.forEach(function (t) {
      dl.appendChild(mk('dt', '', t.name));
      dl.appendChild(mk('dd', '', t.columns.map(function (c) { return c.name + (c.pk ? ' (PK)' : '') + (c.fk ? ' → ' + c.fk : ''); }).join(', ')));
    });
    d.appendChild(dl); schemaEl.appendChild(d);
  }

  // ---------- resultado ----------
  function fmt(v) {
    if (v === null) return null;
    if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Number(v.toPrecision(12)));
    if (v && typeof v === 'object' && 'blob' in v) return '[binário]';
    return String(v);
  }
  function renderSet(host, m) {
    host.textContent = '';
    var s = m.set;
    if (!s) { host.appendChild(mk('p', 'csv-note', 'Comando executado, sem tabela de resultado.')); return; }
    if (s.total === 0) { host.appendChild(mk('p', 'csv-note', 'A consulta rodou e não devolveu linhas.')); return; }
    var box = mk('div', 'csv-scroll'); box.tabIndex = 0; box.setAttribute('role', 'region');
    var tb = mk('table', 'csv-table');
    var cap = mk('caption', '', plural(s.total, 'linha', 'linhas') + (s.capped ? ' ou mais' : '') + ' · ' + Math.round(m.ms) + ' ms' + (s.rows.length < s.total ? ' · mostrando as ' + s.rows.length + ' primeiras' : ''));
    var capId = 'cap' + (++eng.seq); cap.id = capId; box.setAttribute('aria-labelledby', capId);
    tb.appendChild(cap);
    var th = mk('thead'), htr = mk('tr');
    s.columns.forEach(function (c) { var h = mk('th', '', c); h.scope = 'col'; htr.appendChild(h); });
    th.appendChild(htr); tb.appendChild(th);
    var tbd = mk('tbody');
    s.rows.forEach(function (row) {
      var tr = mk('tr');
      row.forEach(function (v) { var td = mk('td'); var f = fmt(v); if (f === null) td.appendChild(mk('em', 'sql-null', 'NULL')); else td.textContent = f; tr.appendChild(td); });
      tbd.appendChild(tr);
    });
    tb.appendChild(tbd); box.appendChild(tb); host.appendChild(box);
  }
  function failMsg(m) {
    if (m.type === 'timeout') return { t: 'Demorou demais', p: 'A consulta passou de ' + m.s + ' segundos e foi interrompida. Confira se há um JOIN sem condição ou um filtro faltando.' };
    if (m.type === 'engine') return { t: 'O motor de SQL não iniciou', p: m.detail + ' Use uma versão atual do Chrome, Edge ou Firefox e recarregue a página.' };
    if (m.code === 'crash') return { t: 'O motor foi reiniciado', p: 'Tente executar de novo.' };
    return { t: 'Erro no SQL', p: m.message };
  }
  function showFail(host, m) {
    host.textContent = '';
    var f = failMsg(m), b = mk('div', 'notice csv-err tr-fb');
    b.setAttribute('role', 'alert');
    b.appendChild(mk('strong', '', f.t)); b.appendChild(mk('p', 'sql-engine', f.p));
    host.appendChild(b);
  }

  // ---------- caixa de SQL (editor + Executar [+ Verificar]) ----------
  function setBusy(v) {
    busy = v;
    var bs = document.querySelectorAll('[data-needs-engine]');
    for (var i = 0; i < bs.length; i++) bs[i].disabled = v;
  }
  function runBox(ta, resHost, btn) {
    if (busy) return;
    var sql = ta.value;
    if (!sql.trim()) { resHost.textContent = ''; var n = mk('p', 'csv-note', 'Escreva uma consulta no editor e execute.'); resHost.appendChild(n); return; }
    setBusy(true); say('Executando…');
    exec({ type: 'run', sql: sql, limit: ROW_LIMIT, cellBudget: CELL_BUDGET, tsql: true }, TIMEOUT_S).then(function (m) {
      setBusy(false);
      if (m.type === 'result' && !m.empty) { renderSet(resHost, m); say(m.set ? plural(m.set.total, 'linha', 'linhas') + '.' : 'Comando executado.'); }
      else if (m.type === 'result') { resHost.textContent = ''; resHost.appendChild(mk('p', 'csv-note', 'O editor estava vazio ou só tinha comentários.')); say(''); }
      else { showFail(resHost, m); say(''); }
      if (btn && document.activeElement === document.body) btn.focus();
    });
  }
  function editorBox(initial, label, rows) {
    var wrap = mk('div', 'tr-box');
    var id = 'ed' + (++eng.seq);
    var lab = mk('label', 'sql-label', label); lab.htmlFor = id; wrap.appendChild(lab);
    var ta = mk('textarea', 'sql-editor'); ta.id = id; ta.rows = rows; ta.value = initial || '';
    ta.spellcheck = false; ta.setAttribute('autocomplete', 'off'); ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocorrect', 'off');
    wrap.appendChild(ta);
    return { wrap: wrap, ta: ta };
  }
  function button(text, cls) { var b = mk('button', 'btn ' + (cls || 'btn-ghost'), text); b.type = 'button'; b.setAttribute('data-needs-engine', ''); return b; }

  // ---------- dica automatica: tabelas e palavras-chave do gabarito (sem mostrar a consulta) ----------
  var KW = ['SELECT', 'DISTINCT', 'TOP', 'WHERE', 'ORDER BY', 'GROUP BY', 'HAVING', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN', 'UNION', 'CASE', 'CAST', 'LIKE', 'IN', 'BETWEEN', 'IS NULL', 'IS NOT NULL', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'LEN', 'UPPER', 'LOWER', 'LEFT', 'RIGHT', 'YEAR', 'MONTH', 'DATEDIFF', 'DATEADD', 'GETDATE', 'ISNULL', 'COALESCE', 'EXISTS'];
  function hint(sql) {
    var tabs = [], m, re = /\b(?:FROM|JOIN)\s+([a-z_][a-z0-9_]*)/gi;
    while ((m = re.exec(sql))) { var n = m[1].toLowerCase(); if (tabs.indexOf(n) === -1) tabs.push(n); }
    var s = sql.replace(/'[^']*'/g, "''"), kws = KW.filter(function (k) {
      var re = k === 'LEFT' || k === 'RIGHT' ? new RegExp('\\b' + k + '\\s*\\(', 'i') : new RegExp('\\b' + k.replace(/ /g, '\\s+') + '\\b', 'i');
      return re.test(s);
    });
    return 'Tabelas: ' + (tabs.length ? tabs.join(', ') : '(nenhuma)') + '. Recursos: ' + (kws.length ? kws.join(', ') : 'SELECT') + '.';
  }

  // ---------- feedback de verificacao ----------
  function fbText(m) {
    var v = m.vars || {};
    switch (m.code) {
      case 'pass': return { ok: true, t: 'Correto!', p: 'O seu resultado bate com o esperado.' };
      case 'sql': return { t: 'Erro no SQL', p: v.message || '' };
      case 'empty': return { t: 'Nada para verificar', p: 'O editor está vazio ou só tem comentários.' };
      case 'noresult': return { t: 'A consulta não devolveu uma tabela', p: 'Use um SELECT que mostre o resultado pedido.' };
      case 'cols': return { t: 'Número de colunas diferente', p: 'Você devolveu ' + v.got + ' coluna(s); o esperado tem ' + v.want + '.' };
      case 'names': return { t: 'Nome de coluna diferente', p: 'A coluna ' + v.pos + ' deveria ter o apelido pedido no enunciado (a sua se chama ' + v.got + ').' };
      case 'rows': return { t: 'Número de linhas diferente', p: 'Você devolveu ' + v.got + ' linha(s); o esperado tem ' + v.want + '.' };
      case 'order': return { t: 'Linhas certas, ordem errada', p: 'As linhas conferem, mas a ordem não: a linha ' + v.row + ' está fora do lugar. Confira o ORDER BY.' };
      case 'value': return { t: 'Valor diferente', p: 'Na linha ' + v.row + ', coluna ' + v.col + ' (' + v.name + '), o valor não confere.' };
      case 'set': return { t: 'Linhas diferentes', p: 'O número de linhas está certo, mas o conteúdo não bate com o esperado.' };
      default: return { t: 'Não foi possível verificar', p: 'Execute a consulta para ver o resultado e tente de novo.' };
    }
  }

  // ---------- visualizacoes ----------
  var viewLesson = 0;
  function focusHeading(h) { h.tabIndex = -1; h.focus({ preventScroll: false }); }

  function renderIndex() {
    viewLesson = 0; root.textContent = '';
    data.modulos.forEach(function (mod) {
      var sec = mk('section', 'tr-mod'); sec.setAttribute('aria-labelledby', 'mod' + mod.n);
      var h = mk('h2', '', 'Módulo ' + mod.n + ' · ' + mod.titulo); h.id = 'mod' + mod.n; sec.appendChild(h);
      sec.appendChild(mk('p', '', mod.descricao));
      var ul = mk('ul', 'tr-lessons');
      mod.licoes.forEach(function (n) {
        var l = lessons[n], k = lessonCount(l), li = mk('li', k === l.desafios.length ? 'is-done' : '');
        var a = mk('a'); a.href = '#licao-' + n;
        a.appendChild(mk('span', '', n + '. ' + l.titulo));
        a.appendChild(mk('span', 'tr-st', k === l.desafios.length ? 'concluída' : k + '/' + l.desafios.length));
        li.appendChild(a); ul.appendChild(li);
      });
      sec.appendChild(ul); root.appendChild(sec);
    });
  }

  function lessonNav(n) {
    var nav = mk('nav', 'tr-lnav'); nav.setAttribute('aria-label', 'Navegação entre lições');
    var all = mk('a', 'btn btn-ghost', 'Todas as lições'); all.href = '#'; nav.appendChild(all);
    if (lessons[n - 1]) { var p = mk('a', 'btn btn-ghost', '← Lição ' + (n - 1)); p.href = '#licao-' + (n - 1); nav.appendChild(p); }
    if (lessons[n + 1]) { var x = mk('a', 'btn btn-ghost', 'Lição ' + (n + 1) + ' →'); x.href = '#licao-' + (n + 1); nav.appendChild(x); }
    return nav;
  }

  function challengeCard(l, c) {
    var key = l.n + '.' + c.n, li = mk('li', 'sql-ex-item' + (done[key] ? ' is-solved' : ''));
    var h = mk('h4', ''); h.style.margin = '0'; h.style.fontSize = '17px';
    h.appendChild(document.createTextNode('Desafio ' + c.n + ' '));
    var st = mk('span', 'sql-ex-state', done[key] ? 'concluído' : 'pendente'); h.appendChild(st); li.appendChild(h);
    li.appendChild(mk('p', '', clean(c.enunciado)));
    if (c.nomes) li.appendChild(mk('p', 'sql-ex-cols', 'Use o apelido pedido no enunciado: a correção confere o nome da coluna.'));
    var ed = editorBox('', 'Sua consulta (desafio ' + c.n + ')', 5); li.appendChild(ed.wrap);
    var acts = mk('div', 'sql-actions'), res = mk('div', 'tr-res'), fb = mk('div', 'tr-fbhost'); fb.setAttribute('role', 'status'); fb.setAttribute('aria-live', 'polite');
    var run = button('Executar', 'btn-accent'); acts.appendChild(run);
    var ver = null, mark = null;
    function setDone() {
      markDone(key); li.classList.add('is-solved'); st.textContent = 'concluído';
      if (mark) mark.textContent = 'Concluído (clique para desmarcar)';
    }
    if (c.sql) { ver = button('Verificar'); acts.appendChild(ver); }
    else {
      mark = button(done[key] ? 'Concluído (clique para desmarcar)' : 'Marcar como feito');
      mark.addEventListener('click', function () {
        if (done[key]) { delete done[key]; saveProgress(); renderProgress(); li.classList.remove('is-solved'); st.textContent = 'pendente'; mark.textContent = 'Marcar como feito'; }
        else setDone();
      });
      acts.appendChild(mark);
    }
    var solBtn = button('Ver solução'); acts.appendChild(solBtn);
    li.appendChild(acts);
    if (c.sql) {
      var d = mk('details', 'sql-ex-hint'); d.appendChild(mk('summary', '', 'Dica'));
      d.appendChild(mk('p', '', hint(c.sql))); li.appendChild(d);
    }
    li.appendChild(fb); li.appendChild(res);
    var solHost = mk('div'); li.appendChild(solHost);

    run.addEventListener('click', function () { runBox(ed.ta, res, run); });
    ed.ta.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runBox(ed.ta, res, run); } });
    if (ver) ver.addEventListener('click', function () {
      if (busy) return;
      setBusy(true); say('Verificando…'); fb.textContent = '';
      getBase().then(function (txt) {
        return exec({ type: 'verify', sample: txt, ref: c.sql, user: ed.ta.value, ordered: !!c.ordered, names: !!c.nomes, cmpCols: c.cmpCols, tsql: true }, TIMEOUT_S);
      }).then(function (m) {
        setBusy(false); say('');
        var f = m.type === 'verified' ? fbText(m) : { t: failMsg(m).t, p: failMsg(m).p };
        var b = mk('div', 'notice tr-fb sql-ex-fb' + (f.ok ? ' is-pass' : ' csv-err'));
        b.appendChild(mk('strong', '', f.t)); b.appendChild(mk('p', f.t === 'Erro no SQL' ? 'sql-engine' : '', f.p));
        if (f.ok) {
          if (c.resposta) b.appendChild(mk('p', '', c.resposta));
          setDone();
        }
        fb.textContent = ''; fb.appendChild(b);
        if (document.activeElement === document.body) ver.focus();
      }, function () { setBusy(false); say(''); });
    });
    solBtn.addEventListener('click', function () {
      if (solHost.firstChild && solHost.getAttribute('data-open') === '1') { solHost.textContent = ''; solHost.setAttribute('data-open', '0'); solBtn.textContent = 'Ver solução'; return; }
      function show() {
        solHost.textContent = '';
        var a = mk('div', 'tr-ans'); a.appendChild(mk('h4', '', 'Solução'));
        if (c.sql) { var pre = mk('pre', '', c.sql); pre.tabIndex = 0; a.appendChild(pre); }
        if (c.resposta) a.appendChild(mk('p', '', c.resposta));
        else if (!c.sql) a.appendChild(mk('p', '', 'Este desafio é de exploração: não há consulta única. Rode o exemplo e compare com o que o enunciado pede.'));
        solHost.appendChild(a); solHost.setAttribute('data-open', '1'); solBtn.textContent = 'Esconder solução';
      }
      if (done[key] || !c.sql) { show(); return; }
      solHost.textContent = '';
      var box = mk('div', 'sql-ex-confirm'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Confirmar ver a solução');
      box.appendChild(mk('p', '', 'Tentar sozinho ajuda a fixar. Quer ver a solução agora? Este desafio não será marcado como concluído.'));
      var row = mk('div', 'sql-actions'), keep = mk('button', 'btn btn-accent', 'Tentar mais um pouco'), go = mk('button', 'btn btn-ghost', 'Mostrar a solução');
      keep.type = 'button'; go.type = 'button'; row.appendChild(keep); row.appendChild(go); box.appendChild(row); solHost.appendChild(box);
      keep.addEventListener('click', function () { solHost.textContent = ''; solBtn.focus(); });
      go.addEventListener('click', function () { show(); });
      keep.focus();
    });
    return li;
  }

  function renderLesson(n) {
    var l = lessons[n]; viewLesson = n; root.textContent = '';
    var sec = mk('article', 'tr-lesson'); sec.setAttribute('aria-labelledby', 'lh');
    sec.appendChild(lessonNav(n));
    var mod = data.modulos.filter(function (m) { return m.n === l.modulo; })[0];
    sec.appendChild(mk('p', 'tr-kicker', 'Módulo ' + mod.n + ' · ' + mod.titulo));
    var h = mk('h2', '', 'Lição ' + n + ' · ' + l.titulo); h.id = 'lh'; sec.appendChild(h);
    sec.appendChild(mk('p', '', clean(l.conceito)));
    sec.appendChild(mk('h3', '', 'Exemplo'));
    var rows = Math.min(14, l.exemplo.split('\n').length + 1);
    var ex = editorBox(l.exemplo, 'Exemplo da lição (você pode editar)', rows); sec.appendChild(ex.wrap);
    var acts = mk('div', 'sql-actions'), run = button('Testar no editor', 'btn-accent'), back = button('Restaurar o exemplo');
    acts.appendChild(run); acts.appendChild(back); sec.appendChild(acts);
    var res = mk('div', 'tr-res'); sec.appendChild(res);
    run.addEventListener('click', function () { runBox(ex.ta, res, run); });
    back.addEventListener('click', function () { ex.ta.value = l.exemplo; say('Exemplo restaurado.'); });
    ex.ta.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runBox(ex.ta, res, run); } });
    (l.notas || []).forEach(function (nt) {
      var b = mk('div', 'notice csv-warn tr-fb'); b.appendChild(mk('strong', '', nt.tipo.charAt(0) + nt.tipo.slice(1).toLowerCase())); b.appendChild(mk('p', '', clean(nt.texto))); sec.appendChild(b);
    });
    sec.appendChild(mk('h3', '', 'Desafios'));
    sec.appendChild(mk('p', 'csv-note', 'Escreva em T-SQL (SQL Server). Executar mostra o resultado; Verificar compara com o esperado. Ctrl+Enter (Cmd+Enter no Mac) executa.'));
    var ol = mk('ol', 'sql-ex');
    l.desafios.forEach(function (c) { ol.appendChild(challengeCard(l, c)); });
    sec.appendChild(ol);
    var nav2 = lessonNav(n); nav2.setAttribute('aria-label', 'Navegação entre lições (fim da página)'); sec.appendChild(nav2);
    root.appendChild(sec);
    return h;
  }

  function route(first) {
    var m = /^#licao-(\d+)$/.exec(location.hash), n = m ? parseInt(m[1], 10) : 0;
    if (n && lessons[n]) { var h = renderLesson(n); document.title = 'Lição ' + n + ' · Trilha de SQL · Data & AI Community Hub'; if (!first) focusHeading(h); say('Lição ' + n + ': ' + lessons[n].titulo); }
    else { renderIndex(); document.title = 'Trilha de SQL · Data & AI Community Hub'; if (!first) { var h2 = $('h1'); focusHeading(h2); window.scrollTo(0, 0); } say(first ? '' : 'Lista de lições'); }
  }

  // ---------- zerar progresso ----------
  resetBtn.addEventListener('click', function () {
    resetBox.textContent = ''; resetBox.hidden = false;
    var b = mk('div', 'tr-confirm'); b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Confirmar zerar o progresso');
    b.appendChild(mk('p', '', 'Isso apaga o progresso de ' + plural(count(), 'desafio concluído', 'desafios concluídos') + ' deste navegador. Não dá para desfazer.'));
    var row = mk('div', 'sql-actions'), no = mk('button', 'btn btn-accent', 'Manter o progresso'), yes = mk('button', 'btn btn-ghost', 'Zerar tudo');
    no.type = 'button'; yes.type = 'button'; row.appendChild(no); row.appendChild(yes); b.appendChild(row); resetBox.appendChild(b); no.focus();
    no.addEventListener('click', function () { resetBox.hidden = true; resetBox.textContent = ''; resetBtn.focus(); });
    yes.addEventListener('click', function () {
      done = {};
      if (persist) { try { localStorage.removeItem(KEY); } catch (e) { /* sem armazenamento: nada a apagar */ } }
      resetBox.hidden = true; resetBox.textContent = '';
      renderProgress(); route(true); say('Progresso zerado.');
      $('h1').tabIndex = -1; $('h1').focus();
    });
  });

  // ---------- inicio ----------
  fetch(DATA_URL + 'trilha-sql.json', { credentials: 'omit', cache: 'no-cache' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (j) {
    if (!j || j.versao !== 1 || !Array.isArray(j.licoes) || !Array.isArray(j.modulos)) throw new Error('arquivo inválido');
    data = j;
    j.licoes.forEach(function (l) { lessons[l.n] = l; total += l.desafios.length; });
    loadProgress(); renderProgress(); boot(); route(true);
    window.addEventListener('hashchange', function () { route(false); });
  }).catch(function (e) {
    failEl.hidden = false; failEl.textContent = '';
    failEl.appendChild(mk('strong', '', 'Não foi possível carregar as lições'));
    failEl.appendChild(mk('p', '', 'Recarregue a página. Detalhe: ' + String(e && e.message || e)));
  });
})();
