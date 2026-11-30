// Trilha de SQL (pagina hub/ferramentas/sql/licoes/): indice, licao, verificacao, progresso salvo, zerar, armazenamento bloqueado,
// tempo limite, acessibilidade e celular. Os gabaritos usados aqui vem de trilha-sql.json (campo sql) digitados como se fossem do aluno.
const L = require('./lib'); const fs = require('fs'); const path = require('path');
const PAGE = 'hub/ferramentas/sql/licoes/';
const DATA = JSON.parse(fs.readFileSync(path.join(L.REPO, 'hub/assets/data/trilha-sql.json'), 'utf8'));
const AXE = fs.existsSync(L.AXE_PATH) ? fs.readFileSync(L.AXE_PATH, 'utf8') : null;
if (!AXE) L.rec('TR-A11 axe-core presente em ' + L.AXE_PATH, false, 'instale axe-core: cd /tmp/axe && npm pack axe-core && tar xzf axe-core-*.tgz');
const KEY = 'ld-trilha-sql-v1', T0 = 60000;
const lessonOf = n => DATA.licoes.find(l => l.n === n);

async function open(br, base, { vp = 1280, init, hash = '' } = {}) {
  const c = await L.ctx(br, { lang: 'pt', theme: 'light', vp }); if (init) await c.addInitScript(init);
  const pg = await c.newPage(); const log = L.newLog(); L.watch(pg, log);
  await pg.goto(`${base}/${PAGE}${hash}`, { waitUntil: 'networkidle' });
  await pg.waitForSelector('#trView > *', { timeout: T0 });
  return { c, pg, log };
}
const prog = pg => pg.textContent('#trProgTxt');
const card = (pg, n) => pg.locator('ol.sql-ex > li').nth(n - 1);
const idle = pg => pg.waitForFunction(() => !document.querySelector('[data-needs-engine]:disabled'), null, { timeout: T0 });
async function verify(pg, n, sql) {
  const c = card(pg, n); await c.locator('textarea').fill(sql); await c.getByRole('button', { name: 'Verificar' }).click();
  await c.locator('.tr-fbhost .notice').waitFor({ timeout: T0 }); await idle(pg);
  return { text: await c.locator('.tr-fbhost').textContent(), pass: await c.locator('.tr-fbhost .is-pass').count() === 1, state: await c.locator('.sql-ex-state').textContent() };
}

(async () => {
  const srv = L.startServers(); const br = await L.launch();
  try {
    // ---- índice, sem requisições externas, nada gravado antes de o aluno agir ----
    let { c, pg, log } = await open(br, L.BASE);
    const idx = await pg.evaluate(() => ({ mods: document.querySelectorAll('.tr-mod').length, links: [...document.querySelectorAll('.tr-lessons a')].map(a => a.getAttribute('href')), h1: document.querySelectorAll('h1').length, prog: document.getElementById('trProgTxt').textContent, reset: document.getElementById('trReset').disabled, store: Object.keys(localStorage).sort().join() }));
    L.rec('TR-01 indice: 5 modulos, 50 licoes com link, um h1, progresso 0 de 150, "Zerar" desativado', idx.mods === DATA.modulos.length && idx.links.length === 50 && idx.links[0] === '#licao-1' && idx.h1 === 1 && /^0 de 150/.test(idx.prog) && idx.reset, JSON.stringify({ mods: idx.mods, links: idx.links.length, prog: idx.prog }));
    L.rec('TR-02 so ld-lang e ld-theme gravados antes de qualquer acao; sem erros e sem requisicao fora da origem', idx.store === 'ld-lang,ld-theme' && !log.pageerrors.length && !log.consoleErrors.length && log.requests.every(u => u.startsWith(L.BASE) || u.startsWith('data:')) && !log.failed.length, JSON.stringify({ store: idx.store, errs: log.pageerrors.concat(log.consoleErrors), ext: log.requests.filter(u => !u.startsWith(L.BASE) && !u.startsWith('data:')) }));

    // ---- lição 1: exemplo roda, verificação certa/errada, progresso ----
    await pg.click('a[href="#licao-1"]'); await pg.waitForSelector('.tr-lesson h2');
    L.rec('TR-03 abrir licao: foco no titulo, titulo da pagina e anuncio', await pg.evaluate(() => document.activeElement.id === 'lh' && /Lição 1/.test(document.title) && /Lição 1/.test(document.getElementById('trStatus').textContent)), await pg.title());
    await pg.getByRole('button', { name: 'Testar no editor' }).click(); await pg.locator('.tr-res table').first().waitFor({ timeout: T0 }); await idle(pg);
    const ex = await pg.evaluate(() => ({ rows: document.querySelectorAll('.tr-res table tbody tr').length, cap: document.querySelector('.tr-res caption').textContent }));
    L.rec('TR-04 "Testar no editor" roda o exemplo em T-SQL e mostra a tabela', ex.rows > 0 && /linha/.test(ex.cap), JSON.stringify(ex));
    const c1 = lessonOf(1).desafios[0];
    let v = await verify(pg, 1, 'SELECT 1 AS x');
    L.rec('TR-05 resposta errada: mensagem de diferenca, desafio continua pendente, nada salvo', !v.pass && /diferente|Número/.test(v.text) && v.state === 'pendente' && /^0 de 150/.test(await prog(pg)) && await pg.evaluate(k => localStorage.getItem(k), KEY) === null, v.text);
    v = await verify(pg, 1, 'SELECT * FROM ('+ c1.sql.replace(/;\s*$/, '') +') t');
    const bad = v.text; v = await verify(pg, 1, c1.sql);
    L.rec('TR-06 resposta certa: "Correto!", concluido, progresso 1 de 150 e gravado como JSON versionado', v.pass && /Correto/.test(v.text) && v.state === 'concluído' && /^1 de 150/.test(await prog(pg)) && await pg.evaluate(k => localStorage.getItem(k), KEY) === '{"v":1,"done":["1.1"]}', v.text + ' | ' + await prog(pg));
    // erro de T-SQL: mensagem no estilo SQL Server
    const c2 = card(pg, 2); await c2.locator('textarea').fill('SELECT nome FROM produtos'); await c2.getByRole('button', { name: 'Executar' }).click(); await c2.locator('.tr-res .csv-err').waitFor({ timeout: T0 }); await idle(pg);
    L.rec('TR-07 Executar com coluna inexistente mostra erro de SQL no resultado', /Erro no SQL/.test(await c2.locator('.tr-res').textContent()), (await c2.locator('.tr-res').textContent()).slice(0, 120));

    // ---- solução: confirmação, não marca como concluído ----
    const c3 = card(pg, 2); await c3.getByRole('button', { name: 'Ver solução' }).click();
    const conf = await c3.locator('.sql-ex-confirm').count();
    await c3.getByRole('button', { name: 'Tentar mais um pouco' }).click();
    const afterKeep = await c3.locator('.tr-ans').count();
    await c3.getByRole('button', { name: 'Ver solução' }).click(); await c3.getByRole('button', { name: 'Mostrar a solução' }).click();
    const shown = await c3.locator('.tr-ans pre').textContent();
    L.rec('TR-08 "Ver solucao" pede confirmacao, "Tentar mais" esconde, "Mostrar" revela o gabarito e nao conclui o desafio', conf === 1 && afterKeep === 0 && shown.trim().startsWith('SELECT') && await c3.locator('.sql-ex-state').textContent() === 'pendente' && /^1 de 150/.test(await prog(pg)), shown.slice(0, 60));
    // desafio de exploração (livre): marcar como feito
    const lv = lessonOf(1).desafios.find(d => d.livre);
    L.rec('TR-09 desafio livre nao tem Verificar e pode ser marcado/desmarcado', lv && await card(pg, lv.n).getByRole('button', { name: 'Verificar' }).count() === 0, 'livre=' + (lv && lv.n));
    const mk = card(pg, lv.n).getByRole('button', { name: 'Marcar como feito' }); await mk.click();
    const afterMark = await prog(pg); await card(pg, lv.n).getByRole('button', { name: /Concluído/ }).click();
    L.rec('TR-10 marcar livre sobe o progresso (2 de 150) e desmarcar volta (1 de 150)', /^2 de 150/.test(afterMark) && /^1 de 150/.test(await prog(pg)), afterMark + ' -> ' + await prog(pg));
    await mk.click();

    // ---- persistência: recarregar mantém; índice mostra x/3 e concluída ----
    await pg.reload({ waitUntil: 'networkidle' }); await pg.waitForSelector('.tr-lesson h2');
    const afterReload = await pg.evaluate(() => ({ p: document.getElementById('trProgTxt').textContent, st: [...document.querySelectorAll('ol.sql-ex > li .sql-ex-state')].map(e => e.textContent) }));
    L.rec('TR-11 apos recarregar o progresso continua (2 de 150) e os desafios aparecem como concluidos', /^2 de 150/.test(afterReload.p) && afterReload.st[0] === 'concluído', JSON.stringify(afterReload));
    await pg.click('.tr-lnav a[href="#"]'); await pg.waitForSelector('.tr-mod');
    const idx2 = await pg.evaluate(() => document.querySelector('.tr-lessons li:first-child').textContent);
    L.rec('TR-12 indice mostra o andamento da licao 1 (2/3)', /2\/3/.test(idx2), idx2);

    // ---- zerar progresso ----
    await pg.click('#trReset'); const box = await pg.evaluate(() => ({ t: document.getElementById('trResetBox').textContent, f: document.activeElement.textContent }));
    await pg.getByRole('button', { name: 'Manter o progresso' }).click(); const kept = await prog(pg);
    await pg.click('#trReset'); await pg.getByRole('button', { name: 'Zerar tudo' }).click();
    const zero = await pg.evaluate(k => ({ p: document.getElementById('trProgTxt').textContent, s: localStorage.getItem(k), dis: document.getElementById('trReset').disabled, keys: Object.keys(localStorage).sort().join() }), KEY);
    L.rec('TR-13 zerar: pede confirmacao (foco em "Manter"), manter nao apaga, zerar apaga a chave e volta a 0 de 150', /apaga o progresso de 2 desafios/.test(box.t) && box.f === 'Manter o progresso' && /^2 de 150/.test(kept) && /^0 de 150/.test(zero.p) && zero.s === null && zero.dis && zero.keys === 'ld-lang,ld-theme', JSON.stringify({ box, kept, zero }));
    await c.close();

    // ---- armazenamento bloqueado: funciona na aba, com aviso ----
    ({ c, pg } = await open(br, L.BASE, { init: () => { Storage.prototype.setItem = function () { throw new Error('blocked'); }; Storage.prototype.getItem = function () { throw new Error('blocked'); }; }, hash: '#licao-1' }));
    await pg.waitForSelector('.tr-lesson h2');
    const warn = await pg.evaluate(() => !document.getElementById('trNoStore').hidden);
    v = await verify(pg, 1, c1.sql);
    L.rec('TR-14 armazenamento bloqueado: aviso visivel, e o progresso funciona na aba (1 de 150)', warn && v.pass && /^1 de 150/.test(await prog(pg)), String(warn) + ' | ' + await prog(pg));
    await c.close();

    // ---- os 143 gabaritos passam pela interface; os 7 livres marcados => 150 de 150 ----
    ({ c, pg, log } = await open(br, L.BASE)); const fails = [];
    for (const l of DATA.licoes) {
      await pg.evaluate(n => { location.hash = '#licao-' + n; }, l.n); await pg.waitForSelector('#lh'); await pg.waitForFunction(n => document.getElementById('lh').textContent.startsWith('Lição ' + n), l.n);
      for (const d of l.desafios) {
        if (d.livre) { await card(pg, d.n).getByRole('button', { name: 'Marcar como feito' }).click(); continue; }
        const r = await verify(pg, d.n, d.sql); if (!r.pass) fails.push(l.n + '.' + d.n + ': ' + r.text.slice(0, 100));
      }
    }
    const finalP = await prog(pg), saved = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).done.length, KEY);
    L.rec('TR-15 os 143 gabaritos digitados no editor passam na Verificar (e os 7 livres marcados): 150 de 150, 150 chaves salvas', !fails.length && /^150 de 150/.test(finalP) && saved === 150, fails.length ? fails.slice(0, 5).join(' || ') : finalP + ' / ' + saved);
    L.rec('TR-16 sem erros de pagina nem de console durante as 150 verificacoes', !log.pageerrors.length && !log.consoleErrors.length, JSON.stringify(log.pageerrors.concat(log.consoleErrors).slice(0, 3)));
    await pg.click('#trReset'); await pg.getByRole('button', { name: 'Zerar tudo' }).click(); await c.close();

    // ---- tempo limite: motor reinicia, base recarregada, próxima execução funciona ----
    ({ c, pg } = await open(br, L.BASE, { hash: '#licao-1' })); await pg.waitForSelector('.tr-lesson h2');
    const c1b = card(pg, 1); await c1b.locator('textarea').fill('SELECT COUNT(*) FROM itens_pedido a CROSS JOIN itens_pedido b CROSS JOIN itens_pedido c CROSS JOIN itens_pedido d CROSS JOIN itens_pedido e CROSS JOIN itens_pedido f');
    await c1b.getByRole('button', { name: 'Executar' }).click(); await c1b.locator('.tr-res .csv-err').waitFor({ timeout: 30000 }); await idle(pg);
    const to = await c1b.locator('.tr-res').textContent();
    await c1b.locator('textarea').fill('SELECT COUNT(*) AS n FROM produtos'); await c1b.getByRole('button', { name: 'Executar' }).click(); await c1b.locator('.tr-res table').waitFor({ timeout: T0 }); await idle(pg);
    L.rec('TR-17 consulta que passa do tempo limite: mensagem "Demorou demais"; depois o motor volta com a base (24 produtos)', /Demorou demais/.test(to) && (await c1b.locator('.tr-res td').first().textContent()) === '24', to.slice(0, 80));
    await c.close();

    // ---- acessibilidade e celular ----
    for (const [vp, hash] of [[360, ''], [1280, ''], [360, '#licao-8'], [1280, '#licao-8']]) {
      ({ c, pg } = await open(br, L.BASE, { vp, hash }));
      const ov = await pg.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      L.rec(`TR-18 sem rolagem horizontal da pagina (${vp}px, ${hash || 'indice'})`, ov <= 0, 'excesso ' + ov + 'px');
      if (AXE) { await pg.evaluate(AXE); const r = await pg.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } })); const bad = r.violations.filter(x => x.impact !== 'minor'); L.rec(`TR-19 axe sem violacoes (${vp}px, ${hash || 'indice'}, claro)`, !bad.length, bad.map(x => x.id + ':' + x.nodes.length).join(',') || 'ok'); }
      await c.close();
    }
    { const c2 = await L.ctx(br, { lang: 'pt', theme: 'dark', vp: 1280 }); const p2 = await c2.newPage(); await p2.goto(`${L.BASE}/${PAGE}#licao-8`, { waitUntil: 'networkidle' }); await p2.waitForSelector('.tr-lesson h2');
      if (AXE) { await p2.evaluate(AXE); const r = await p2.evaluate(() => axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } })); const bad = r.violations.filter(x => x.impact !== 'minor'); L.rec('TR-19 axe sem violacoes (escuro, licao 8)', !bad.length, bad.map(x => x.id + ':' + x.nodes.length).join(',') || 'ok'); } await c2.close(); }
    // teclado: Ctrl+Enter executa no editor do exemplo
    ({ c, pg } = await open(br, L.BASE, { hash: '#licao-2' })); await pg.waitForSelector('.tr-lesson h2');
    await pg.locator('.tr-box textarea').first().focus(); await pg.keyboard.press('Control+Enter'); await pg.locator('.tr-res table').first().waitFor({ timeout: T0 });
    L.rec('TR-20 Ctrl+Enter executa o exemplo pelo teclado', true, 'tabela exibida'); await c.close();
  } catch (e) { L.rec('erro do teste', false, String(e && e.stack || e).split('\n').slice(0, 4).join(' | ')); }
  finally { await br.close(); srv.stop(); }
  const fail = L.results.filter(r => !r.ok).length; console.log(`\n${L.results.length - fail} PASS, ${fail} FAIL`); process.exit(fail ? 1 : 0);
})();
