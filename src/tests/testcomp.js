/* The Carlyle 06D page: the bench jobs, both hands-on repairs and all twelve service calls, played through the way a learner would.
   Run from src/dist after a build: node ../tests/testcomp.js [run|cut|tear|fix|spec] */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..', '..'), BASE = 'http://site.test';
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('FAIL', t) } else if (process.env.V) console.log('ok  ', t) };
const only = process.argv[2];
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 950 } });
  await ctx.route(/fonts\.g/, r => r.abort());
  await ctx.route(u => u.href.startsWith(BASE), r => { let f = path.join(ROOT, new URL(r.request().url()).pathname); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); fs.existsSync(f) ? r.fulfill({ status: 200, contentType: f.endsWith('.html') ? 'text/html' : 'text/plain', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }) });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('ls-disc', '1') } catch (e) { } });
  await p.goto(BASE + '/carlyle-06d/'); await p.waitForTimeout(300);
  const tab = t => p.click(`[data-ltab="${t}"]`);
  // press a spot on a drawing for 100 ms, the way a finger does
  const press = async sel => { const pt = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = r.left + r.width * i / 12, y = r.top + r.height * j / 12, h = document.elementFromPoint(x, y); if (h && h.closest(s)) return [x, y] } return null }, sel); if (!pt) return false; await p.mouse.move(...pt); await p.mouse.down(); await p.waitForTimeout(100); await p.mouse.up(); return true };

  if (!only || only === 'run') {
    const job = async (k, steps, w) => { await p.evaluate(k => window.__c6b.go(k), k); await p.evaluate(s => { const A = window.__c6b.api; A.S.spd = 0; for (const x of s) { if (typeof x === 'string') C6.act(x, A.S); else CS.step(A.S, x); A.upd() } }, steps); const t = await p.textContent('#c6Jr'); ok(w.test(t), `job ${k}: "${t.slice(0, 90)}"`) };
    await job('start', ['dv1', 'sv1', 'on', 300, 310, 'sv2', 30, 60], /Up and running/);
    await p.evaluate(() => window.__c6b.go('start')); const knock = await p.evaluate(() => { const A = window.__c6b.api; A.S.spd = 0; ['dv1', 'sv2', 'on'].forEach(k => C6.act(k, A.S)); CS.step(A.S, 20); A.upd(); return document.getElementById('rn_seeNote').textContent }); ok(/Knocking/.test(knock), 'starting wide open on liquid knocks');
    const dead = await p.evaluate(() => { window.__c6b.go('start'); const A = window.__c6b.api; A.S.spd = 0; ['sv1', 'on'].forEach(k => C6.act(k, A.S)); CS.step(A.S, 60); A.upd(); return document.getElementById('rn_seeNote').textContent }); ok(/high-pressure switch/.test(dead), 'starting against a shut discharge valve trips on high pressure');
    await job('unl', ['c1', 400, 'c0', 400], /Power on means unloaded/);
    await job('trip', ['h0', 'night', 'on', 15, 120, 'rst', 'h1', 'night', 'on', 140], /warm oil/);
    for (let i = 0; i < 6; i++) { // net oil pressure: right number, right verdict
      const r = await p.evaluate(() => { window.__c6b.go('net'); const A = window.__c6b.api, S = A.S; S.spd = 0; A.upd(); const i = document.getElementById('c6Net'); i.value = Math.round(S.net); const low = S.net < CS.oilFor(S.serial).r[0]; const a = window.__c6b.ans(low ? 'low' : 'ok'), w = window.__c6b.ans(low ? 'ok' : 'low'); return [a, w, S.serial, S.net, S.isLow, low] });
      ok(r[0][0] === 'ok' && r[1][0] === 'no' && r[4] === r[5], 'net oil pressure ' + JSON.stringify(r));
    }
    for (const f of ['ok', 'dreed', 'gasket']) {
      const r = await p.evaluate(f => { window.__c6b.go('pd'); const A = window.__c6b.api; A.set({}); let g = 0; while (A.S.f !== f && g++ < 60) A.set({}); const S = A.S; S.spd = 0; C6.act('sv0', S); CS.step(S, 90); C6.act('off', S); CS.step(S, 95); A.upd(); return [S.f, S.pdR, window.__c6b.ans(f === 'ok' ? 'ok' : 'bad'), window.__c6b.ans(f === 'ok' ? 'bad' : 'ok')] }, f);
      ok(r[0] === f && r[1] && r[2][0] === 'ok' && r[3][0] === 'no' && (f === 'ok') === (r[1].rate <= 3), `pump-down ${f}: ${JSON.stringify(r[1])}`);
    }
    await p.evaluate(() => window.__c6b.go('free')); for (const k of ['sucl', 'disl', 'sv', 'dv', 'tb', 'hf', 'hr', 'coil', 'glass', 'heat', 'name', 'tap', 'ops']) { const hit = await press(`#rn_seeSvg [data-p="${k}"]`); const hl = await p.evaluate(() => window.__c6b.api.S.hl); ok(hit && hl === k, `tap ${k} on the bench (got ${hl})`) }
  }
  if (!only || only === 'cut') {
    await tab('cut'); for (const k of await p.evaluate(() => C6.PARTS.map(x => x[0]))) { const hit = await press(`#c6Svg [data-part="${k}"]`); const t = await p.textContent('#c6Info'); const n = await p.evaluate(k => C6.part(k)[1], k); ok(hit && t.includes(n), `cutaway part ${k}`); }
    await p.click('#c6Quiz'); for (let i = 0; i < 8; i++) { const w = await p.evaluate(() => { const n = [...document.querySelectorAll('#c6Info b')].pop().textContent; return C6.PARTS.find(x => x[1].toLowerCase() === n)[0] }); await press(`#c6Svg [data-part="${w}"]`) } ok(/8 of 8/.test(await p.textContent('#c6Info')), 'parts quiz: ' + await p.textContent('#c6Info'));
  }
  if (!only || only === 'tear') {
    await tab('tear');
    for (const d of ['web', 'dreed', 'sreed', 'dirt']) {
      const r = await p.evaluate(d => {
        const A = window.__c6t, L = []; A.reset(); A.S.dmg = d; const u = (t, q) => { const x = A.use(t, q); L.push([t, q, x[0], x[1]]); return x }, a = k => { const x = A.act(k); L.push(['act', k, x[0], x[1]]) };
        u('wrench', 'b0'); a('rec'); a('shut'); a('lock'); a('rec'); u('pry', 'head'); for (let i = 0; i < 8; i++)u('wrench', 'b' + i); for (let i = 0; i < 7; i++)u('wrench', 'b' + i); u('pry', 'head'); u('wrench', 'b6'); u('hands', 'head'); u('scrape', 'hg'); u('hands', 'hg'); u('pry', 'plate'); u('jack', 'plate'); u('hands', 'plate'); u('hands', 'reeds'); u('scrape', 'deck');
        for (const k of ['hg', 'plate', 'reeds', 'deck']) { u('look', k); A.S.zoom = null } const wrong = ['web', 'dreed', 'sreed', 'dirt'].find(x => x !== d); a('g_' + wrong); a('g_' + d); u('scrape', 'deck'); u('hands', 'plate'); for (const k of ['reeds', 'pg', 'plate', 'hg', 'head', 'bolts']) u('hands', k);
        A.S.tq = 60; u('tq', 'b0'); A.S.tq = 20; u('tq', 'b0'); A.S.tq = 32; u('tq', 'b1'); u('tq', 'b2'); for (const i of [6, 3, 4, 0, 7, 2, 5]) u('tq', 'b' + i); a('run'); a('vac'); a('open'); a('run'); return { L, fin: A.S.fin, miss: A.S.miss, n: A.S.n }
      }, d);
      const at = (t, q, n = 0) => r.L.filter(x => x[0] === t && x[1] === q)[n];
      ok(r.fin === true, `valve plate job (${d}) finishes`); ok(at('wrench', 'b0')[2] === 'no' && /under pressure|locked out/.test(at('wrench', 'b0')[3]), 'wrench before it is safe is stopped');
      ok(at('act', 'rec')[2] === 'no', 'recover before the valves are shut is stopped'); ok(r.L.filter(x => x[0] === 'wrench' && /Leave the last two/.test(x[3])).length === 1, 'the last two screws stay in'); ok(at('scrape', 'hg')[2] === 'no', 'gasket is read before scraping'); ok(at('pry', 'plate')[2] === 'no', 'plate needs the jack screw'); ok(at('act', 'run')[2] === 'no', 'no start before the valves are open'); ok(/right next to/.test(at('tq', 'b2')[3]), 'neighbor screw is refused');
    }
    const hm = await p.evaluate(() => { const A = window.__c6t; A.reset(); ['shut', 'lock', 'rec'].forEach(A.act); return A.use('hammer', 'head') }); ok(hm[0] === 'no' && /dowel pins/.test(hm[1]), 'hammer shears the dowel pins');
    await p.click('[data-tj="bh"]');
    const r = await p.evaluate(() => { const A = window.__c6t, u = (t, q) => A.use(t, q), a = k => A.act(k), L = {}; ['shut', 'lock', 'rec'].forEach(a); L.early = u('wrench', 'head'); u('wrench', 'cover'); u('hands', 'cover'); u('hands', 'spring'); u('hands', 'vane'); L.seg = u('hands', 'head'); u('wrench', 'seg'); u('hands', 'seg'); u('wrench', 'head'); u('hands', 'head'); u('look', 'head'); A.S.zoom = null; L.pol = a('r_pol'); a('r_all'); u('hands', 'head'); A.S.tq = 32; u('tq', 'head'); u('hands', 'seg'); L.seg32 = u('tq', 'seg'); A.S.tq = 5; u('tq', 'seg'); L.small = a('v_small'); a('v_big'); u('hands', 'spring'); u('hands', 'cover'); A.S.tq = 32; L.strip = u('tq', 'cover'); A.S.tq = 18; u('tq', 'cover'); a('vac'); a('open'); L.end = a('run'); return { L, fin: A.S.fin, n: A.S.n } });
    ok(r.fin && /22 psi net/.test(r.L.end[1]), 'bearing head job finishes'); ok(r.L.early[0] === 'no' && r.L.seg[0] === 'no' && r.L.pol[0] === 'no' && r.L.small[0] === 'no' && /No. 10/.test(r.L.seg32[1]) && /aluminum/.test(r.L.strip[1]), 'bearing head job: wrong moves explained');
    await p.click('[data-tj="vp"]'); await p.click('[data-act="shut"]'); await p.click('[data-act="lock"]'); await p.click('[data-act="rec"]'); await p.click('[data-tool="wrench"]'); let n = 0; for (let i = 0; i < 8; i++) { await press(`[data-h="svg"] [data-p="b${i}"]`); n = await p.evaluate(() => window.__c6t.S.b.filter(x => x === 1).length) } ok(n === 8, `all 8 screws can be tapped (${n})`);
  }
  if (!only || only === 'fix') {
    await tab('fix'); const N = await p.evaluate(() => C6.CALLS.length);
    for (let i = 0; i < N; i++) {
      await p.click(`[data-call="${i}"]`); const f = await p.evaluate(i => C6.CALLS[i].f, i);
      await p.selectOption('.c6Pk', f); await p.click('.c6Ck'); ok(/haven't proved it/.test(await p.textContent('.c6Rs')), `call ${f}: no credit without proof`);
      await p.evaluate(f => {
        const A = window.__c6f, S = A.S; S.spd = 0; const t = k => C6.tapped(k, S), a = k => { C6.act(k, S) }, L = k => { S.ev[k] = 1; S.seen[k] = C6.LOOK[k][1](S) };
        const pd = () => { a('sv0'); CS.step(S, 90); a('off'); CS.step(S, 95) };
        ({ dreed: () => { t('hf'); t('hr'); pd() }, gasket: () => { t('hf'); t('hr'); pd() }, sreed: () => { t('hf'); t('hr'); pd() }, coil: () => { t('hf'); t('hr'); t('coil') }, wear: () => { CS.step(S, 30); t('tap'); t('glass') }, flood: () => { CS.step(S, 70); t('sucl'); t('glass'); L('evap') }, heater: () => { t('heat'); a('on'); CS.step(S, 20); t('glass'); t('tap') }, sw: () => { a('on'); CS.step(S, 60); t('tap'); t('ops') }, oil: () => { t('glass') }, cond: () => { t('disl'); L('cond') }, phase: () => { t('tb'); L('cont') }, ground: () => { t('tb') } })[f](); A.upd()
      }, f);
      if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/call-${f}.png`, fullPage: true });
      const w = await p.evaluate(f => Object.keys(C6.CAUSE).find(k => k !== f), f); await p.selectOption('.c6Pk', w); await p.click('.c6Ck'); ok(/don't show that/.test(await p.textContent('.c6Rs')), `call ${f}: wrong cause refused`);
      await p.selectOption('.c6Pk', f); await p.click('.c6Ck'); const why = await p.textContent('.c6Rs'); ok(/What do you do about it/.test(why), `call ${f}: solved. ${why.slice(0, 200)}`); if (process.env.V) console.log('     ', why.replace(/What do you do.*/, '')); ok(!/NaN|undefined/.test(why), `call ${f}: numbers in the answer`);
      const good = await p.evaluate(f => C6.callOf(f).fix.findIndex(x => x[1]), f); for (const j of [0, 1, 2]) if (j !== good) { await p.click(`[data-fx="${j}"]`); ok(!/That's the repair/.test(await p.textContent('.c6Fr')), `call ${f}: wrong repair ${j}`) } await p.click(`[data-fx="${good}"]`); ok(/That's the repair/.test(await p.textContent('.c6Fr')), `call ${f}: right repair`);
    }
    ok(await p.evaluate(() => document.querySelectorAll('#c6Fl .ok').length) === N, 'every call ticked');
  }
  if (!only || only === 'spec') { await tab('spec'); const t = await p.textContent('#tab-spec'); ok(/18 to 26 psi/.test(t) && /MCC ÷ 1\.56/.test(t) && !/undefined|NaN/.test(t), 'specs'); await p.fill('#spS', '3602U'); ok(/2002.*Atlanta.*18 to 26/.test((await p.textContent('#spSo')).replace(/\n/g, ' ')), 'serial 3602U'); await p.fill('#spS', '2894M'); ok(/16 to 22/.test(await p.textContent('#spSo')), 'service compressor 2894M') }
  ok(!errs.length, 'page errors: ' + errs.join(' | ')); await b.close(); console.log(bad ? bad + ' failed' : 'ALL OK'); process.exit(bad ? 1 : 0)
})();
