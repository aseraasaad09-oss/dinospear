// 🌀 ALL IN ONE — the marathon: every solo game once, back to back, scores add up. State: sessionStorage ds_chain {list, i, total, sc[]}.
(function () {
  var C; try { C = JSON.parse(sessionStorage.getItem('ds_chain') || 'null'); } catch (e) {}
  if (!C) return;
  var me = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  if (C.list[C.i] !== me) return;
  var en = false; try { en = localStorage.getItem('aser_lang') === 'en'; } catch (e) {}
  var T = function (a, e) { return en ? e : a; };
  addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('div'); b.textContent = '🌀 ' + T('الماراثون ', 'Marathon ') + (C.i + 1) + '/' + C.list.length + ' · ' + C.total;
    b.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:6;background:linear-gradient(135deg,#be123c,#6d28d9);color:#fff;border-radius:999px;padding:6px 14px;font:900 14px system-ui,Tahoma,sans-serif;pointer-events:none';
    document.body.appendChild(b);
  });
  addEventListener('ds-round-end', function (e) {
    var s = (e.detail && e.detail.score) || 0; C.total += s; C.sc.push(s); C.i++;
    try { sessionStorage.setItem('ds_chain', JSON.stringify(C)); } catch (x) {}
    var next = C.i < C.list.length ? C.list[C.i] + '.html' : 'allinone.html?done=1';
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:rgba(2,6,23,.85);color:#fff;font-family:system-ui,Tahoma,sans-serif;text-align:center;padding:16px';
    o.innerHTML = '<div style="display:grid;gap:12px;max-width:420px"><div style="font-size:46px">🌀</div><b style="font-size:22px"></b><div style="font-size:30px;font-weight:900;color:#fde047"></div><button type="button" style="border:0;border-radius:14px;padding:14px;background:#86efac;color:#052e16;font:900 18px system-ui;cursor:pointer"></button></div>';
    o.querySelector('b').textContent = '+' + s + ' · ' + (C.i < C.list.length ? T('اللعبة الجاية', 'Next game') : T('خلّصت الماراثون!', 'Marathon done!'));
    o.querySelector('div div:nth-child(3)').textContent = T('المجموع: ', 'Total: ') + C.total;
    var go = function () { location.href = next; }; o.querySelector('button').textContent = '▶ ' + T('يلا', 'Go'); o.querySelector('button').onclick = go;
    setTimeout(function () { document.body.appendChild(o); setTimeout(go, 3500); }, 900);
  });
})();
