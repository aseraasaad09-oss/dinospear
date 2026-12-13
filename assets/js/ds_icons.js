/* DINOSPEAR ICONS V01 (V2.13, 13/12) — drawn icons instead of emoji, on every page (loaded by rotate.js).
   Every icon is a picture rendered in Blender: UI icons (assets/img/ui3d, blender_src/make_ui_icons.py) and our kit models (assets/models/kit).
   It swaps an emoji in the page text for its picture; emoji with no picture yet stay as they are.
   Off: localStorage ds_icons=off. Text in inputs, textareas, code and canvases is never touched. */
(function () {
  'use strict';
  if (window.DSIcons) return;
  try { if (localStorage.getItem('ds_icons') === 'off') return; } catch (e) { }
  var src = (document.currentScript && document.currentScript.src) || '';
  var BASE = src ? src.replace(/assets\/js\/ds_icons\.js.*$/, '') : '/';
  var DIR = BASE + 'assets/models/kit/icons/';
  var MAP = {
    '🏆': 'o093', '🥇': 'o093', '💰': 'o045', '🪙': 'o045', '💎': 'o050', '⚔️': 'o060', '🗡️': 'o060', '🛡️': 'o070', '👑': 'o090',
    '🎁': 'o152', '🔑': 'o098', '🗝️': 'o098', '🌍': 'o158', '🌎': 'o158', '🌏': 'o158', '🪐': 'o158', '🎸': 'o153', '🥁': 'o154', '🎹': 'o155',
    '🎺': 'o156', '🎤': 'o157', '🚗': 'o133', '🚙': 'o133', '🏎️': 'o137', '🚀': 'o136', '✈️': 'o135', '⛵': 'o134', '🛸': 'o159', '🛰️': 'o160',
    '🌙': 'o162', '🌳': 'o001', '🌲': 'o000', '🌴': 'o002', '🌸': 'o004', '🌵': 'o113', '🍄': 'o115', '🌻': 'o117',
    '🌷': 'o114', '🌹': 'o114', '🍎': 'o103', '🍔': 'o104', '🎂': 'o105', '🍰': 'o105', '🍩': 'o106', '🍦': 'o107', '🍉': 'o108', '🍕': 'o109',
    '🥕': 'o110', '🍪': 'o111', '🧀': 'o112', '🔥': 'o150', '🏹': 'o075', '🪓': 'o065', '🔨': 'o085', '🧪': 'o055', '⚗️': 'o055', '🔮': 'o080',
    '💡': 'o030', '📺': 'o126', '🛏️': 'o123', '🛋️': 'o124', '📚': 'o125', '⛺': 'o149', '🚩': 'o151', '🏳️': 'o151', '🪑': 'o020', 
    '🧰': 'o040', '🪨': 'o010', '💠': 'o015', '📮': 'o147', '🛢️': 'o035', '🐉': 'c077', '🐲': 'c077', '🤖': 'c099', '👻': 'c088', '🐍': 'c066',
    '🐟': 'c033', '🐠': 'c033', '🐦': 'c022', '🦜': 'c022', '🐞': 'c044', '🐛': 'c044', '👾': 'c011', '👹': 'c011', '🐾': 'c000', '🐶': 'c000',
    '🦖': 'MASCOT', '🦕': 'MASCOT',
    '⚙️': 'ui:gear', '❤️': 'ui:heart', '💖': 'ui:heart', '✅': 'ui:check', '❌': 'ui:cross', '⭐': 'ui:star', '🌟': 'ui:star', '🎮': 'ui:gamepad', '🕹️': 'ui:joystick', '🌐': 'ui:globe', '♟️': 'ui:chess', '🎉': 'ui:party', '🎊': 'ui:party', '🔒': 'ui:lock', '🔐': 'ui:lock', '⏱️': 'ui:timer', '⏰': 'ui:timer', '⏳': 'ui:hourglass', '⌛': 'ui:hourglass', '👤': 'ui:person', '👥': 'ui:people', '🏠': 'ui:house', '🏡': 'ui:house', '☠️': 'ui:skull', '💀': 'ui:skull', '🎲': 'ui:dice', '💬': 'ui:chat', '🎯': 'ui:target', '✨': 'ui:sparkles', '📱': 'ui:phone', '📲': 'ui:phone', '📶': 'ui:signal', '💥': 'ui:boom', '🎨': 'ui:palette', '⚡': 'ui:bolt', '🎬': 'ui:clapper', '📡': 'ui:dish', '🏙️': 'ui:city', '🌆': 'ui:city', '🔄': 'ui:refresh', '🔁': 'ui:refresh', '🚪': 'ui:door', '🗑️': 'ui:trash', '📦': 'ui:box', '💣': 'ui:bomb', '📜': 'ui:scroll', '🔊': 'ui:speaker', '🏦': 'ui:bank', '❄️': 'ui:snow', '🏰': 'ui:castle', '🛒': 'ui:cart', '💾': 'ui:save', '📷': 'ui:camera', '📸': 'ui:camera', '🎥': 'ui:movie', '➕': 'ui:plus'
  };
  var keys = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  // the emoji, with or without the variation selector (U+FE0F)
  var RE = new RegExp('(' + keys.map(function (k) { return esc(k.replace(/️/g, '')) + '\\uFE0F?'; }).join('|') + ')', 'g');
  var NORM = {}; keys.forEach(function (k) { NORM[k.replace(/️/g, '')] = MAP[k]; });
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, CANVAS: 1, SVG: 1, OPTION: 1, SELECT: 1, TITLE: 1, NOSCRIPT: 1 };
  var css = document.createElement('style');
  css.textContent = 'img.dsi{width:1.25em;height:1.25em;vertical-align:-.28em;object-fit:contain;display:inline-block;filter:drop-shadow(0 1px 1px #0006);pointer-events:none}';
  (document.head || document.documentElement).appendChild(css);
  function url(id) { return id === 'MASCOT' ? BASE + 'assets/img/mascot/logo_256.png' : id.indexOf('ui:') === 0 ? BASE + 'assets/img/ui3d/' + id.slice(3) + '.png' : DIR + id + '.png'; }
  function swap(node) {
    var t = node.nodeValue; RE.lastIndex = 0; if (!RE.test(t)) return;
    var p = node.parentNode; if (!p || SKIP[p.nodeName.toUpperCase()] || p.isContentEditable || (p.closest && p.closest('[data-noicons],svg'))) return;
    var f = document.createDocumentFragment(), last = 0; RE.lastIndex = 0; var m;
    while ((m = RE.exec(t))) {
      if (m.index > last) f.appendChild(document.createTextNode(t.slice(last, m.index)));
      var img = document.createElement('img'); img.className = 'dsi'; img.alt = m[0]; img.draggable = false; img.decoding = 'async';
      img.src = url(NORM[m[0].replace(/️/g, '')]); img.onerror = function () { this.replaceWith(document.createTextNode(this.alt)); };
      f.appendChild(img); last = m.index + m[0].length;
    }
    if (last < t.length) f.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(f, node);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { swap(root); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName.toUpperCase()]) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(swap);
  }
  var pend = [], tm = 0;
  function flush() { tm = 0; var p = pend; pend = []; p.forEach(walk); }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === 'characterData') pend.push(m.target); else m.addedNodes.forEach(function (n) { if (!(n.nodeType === 1 && n.classList && n.classList.contains('dsi'))) pend.push(n); }); });
      if (!tm && pend.length) tm = setTimeout(flush, 60);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.DSIcons = { map: MAP, url: url, walk: walk };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
