/* متحكم لعبة السيارات على الموبايل: يظهر تلقائيًا حين تفتح الشاشةُ لعبةً تعلن MEGA_PAD = 'car'.
   التوجيه بإمالة الموبايل كالمقود (الجيروسكوب)، وإن لم يتوفر الجيروسكوب فمقود يُسحب بالإصبع.
   البنزين والفرامل دواستان كبيرتان تحت الإبهامين، وزر للنيترو. */
(function () {
  'use strict';
  function g(n) { return window[n]; }
  function send(o) { o.t = 'wp'; try { g('ws').send(JSON.stringify(o)); } catch (e) {} }
  function buzz(t) { if (navigator.vibrate) try { navigator.vibrate(t || 12); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  var css = document.createElement('style');
  css.textContent =
    '#cp{position:fixed;inset:0;z-index:60;display:none;background:radial-gradient(circle at 50% 35%,#1b2233,#0a0d16 70%);color:#f2f4f8;font-family:inherit;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}' +
    '#cp.on{display:block}' +
    '#cp .top{position:absolute;top:0;left:0;right:0;height:50px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;background:rgba(0,0,0,.35)}' +
    '#cp .st{font-weight:800;font-size:17px}#cp .sub{font-size:13px;color:#b9c3d8}' +
    '#cp .tb{display:flex;gap:8px}#cp .tb button{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:8px 12px;font-weight:800;color:#fff;font-size:14px}' +
    '#cp .body{position:absolute;top:50px;left:0;right:0;bottom:0;display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:10px;padding:10px 12px 12px}' +
    '#cp .col{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:0}' +
    '#cp .pedal{width:100%;flex:1;border-radius:26px;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;border:3px solid rgba(255,255,255,.18);transition:transform .06s,filter .06s}' +
    '#cp .gas{background:linear-gradient(#22c55e,#15803d)}#cp .brk{background:linear-gradient(#ef4444,#991b1b)}' +
    '#cp .pedal.down{transform:scale(.96);filter:brightness(1.25);border-color:#fff}' +
    '#cp .wheel{position:relative;width:min(36vw,58vh,240px);aspect-ratio:1;border-radius:50%;border:14px solid #2b3245;box-shadow:0 0 0 3px #4b5574,0 12px 30px rgba(0,0,0,.6);background:radial-gradient(circle,#1d2333 30%,transparent 31%)}' +
    '#cp .wheel i{position:absolute;left:50%;top:50%;width:70%;height:12px;margin:-6px 0 0 -35%;background:#4b5574;border-radius:6px}' +
    '#cp .wheel b{position:absolute;left:50%;top:-14px;width:12px;height:22px;margin-left:-6px;background:#ffd23f;border-radius:4px}' +
    '#cp .nitro{width:min(36vw,240px);height:58px;border-radius:18px;border:0;font-size:22px;font-weight:900;color:#1b0f00;background:linear-gradient(#ffd23f,#ff8a00)}' +
    '#cp .nitro:active{transform:scale(.96)}' +
    '#cp .mode{font-size:12px;color:#b9c3d8;text-align:center}' +
    '#cp .dpad{display:grid;grid-template-columns:repeat(3,70px);grid-template-rows:repeat(3,62px);gap:8px}#cp .dpad button{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:14px;font-size:24px;font-weight:800}' +
    '#cp .dpad .ok{background:#ffd23f;color:#1b0f00;font-size:17px}' +
    '#cp .act{width:100%;max-width:300px;height:58px;border:0;border-radius:16px;font-size:20px;font-weight:900;background:linear-gradient(#ffd23f,#ff8a00);color:#1b0f00}' +
    '#cp .gate{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(5,7,13,.92);text-align:center;padding:20px}' +
    '#cp.gate-on .gate{display:flex}#cp .gate p{max-width:420px;color:#cfd6e6;line-height:1.7}' +
    '@media (orientation:portrait){#cp .rot{display:flex}}#cp .rot{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:#0a0d16;font-size:20px;font-weight:800;text-align:center;padding:24px;z-index:3}';
  document.head.appendChild(css);

  var root = document.createElement('div');
  root.id = 'cp';
  document.body.appendChild(root);

  var on = false, ps = {}, view = '';
  /* حالة القيادة */
  var steer = 0, gas = 0, brk = 0, sentSteer = 9, lastSteerAt = 0, lastPedalAt = 0;
  var gyro = false, gyroAsked = false, zero = 0, lastTilt = 0, touchSteer = null;
  var loop = null;

  function myState() {
    var me = (g('st') || {}).name || '';
    var list = ps.players || [];
    for (var i = 0; i < list.length; i++) if (list[i].name === me) return list[i];
    return null;
  }

  function viewName() {
    var s = ps.s || 'menu';
    return (s === 'race' || s === 'countdown') ? 'drive' : 'nav';
  }

  /* ---------- الجيروسكوب ---------- */
  function orientAngle() {
    var a = (screen.orientation && typeof screen.orientation.angle === 'number') ? screen.orientation.angle : (window.orientation || 0);
    return ((a % 360) + 360) % 360;
  }
  function onTilt(e) {
    if (e.beta == null && e.gamma == null) return;
    var a = orientAngle(), t;
    /* الموبايل بالعرض كالمقود: الدوران في مستوى الشاشة يظهر في beta، وإشارته حسب جهة الإمالة */
    if (a === 90) t = e.beta;
    else if (a === 270) t = -e.beta;
    else t = e.gamma;
    if (t == null || isNaN(t)) return;
    lastTilt = t;
    if (!gyro) { gyro = true; if (on) build(); }
    var v = (t - zero) / 32;
    if (Math.abs(v) < 0.06) v = 0;
    steer = Math.max(-1, Math.min(1, v));
  }
  function startGyro() {
    gyroAsked = true;
    var D = window.DeviceOrientationEvent;
    if (!D) { root.classList.remove('gate-on'); return; }
    var go = function () { window.addEventListener('deviceorientation', onTilt); root.classList.remove('gate-on'); };
    if (typeof D.requestPermission === 'function') {
      D.requestPermission().then(function (r) { if (r === 'granted') go(); else root.classList.remove('gate-on'); }).catch(function () { root.classList.remove('gate-on'); });
    } else go();
  }

  /* ---------- الإرسال الدوري ---------- */
  function tick() {
    if (!on || viewName() !== 'drive') return;
    var now = Date.now();
    var w = root.querySelector('.wheel');
    if (w) w.style.transform = 'rotate(' + (steer * 90) + 'deg)';
    /* التوجيه ٢٠ مرة في الثانية عند التغير، ورسالة حياة كل ٢٠٠ مللي ثانية */
    if (Math.abs(steer - sentSteer) > 0.02 || now - lastSteerAt > 200) {
      send({ a: 'steer', v: +steer.toFixed(3) });
      sentSteer = steer; lastSteerAt = now;
    }
    /* اللعبة تحرر البنزين إن لم يصلها شيء ١٫٥ ثانية: نذكّرها كل ٣٠٠ مللي ثانية */
    if (now - lastPedalAt > 300) { send({ a: 'gas', v: gas }); send({ a: 'brake', v: brk }); lastPedalAt = now; }
  }

  /* ---------- الواجهات ---------- */
  function topBar() {
    var me = myState();
    var s = ps.s || 'menu';
    var title = s === 'race' ? 'السباق' : s === 'countdown' ? 'استعد…' : s === 'results' ? 'النتائج' : s === 'pause' ? 'متوقف' : 'القائمة على الشاشة';
    var sub = me ? ('المركز ' + ar(me.pos || 1) + ' · اللفة ' + ar(Math.max(1, me.lap || 1)) + ' من ' + ar(me.laps || 3)) : '';
    return '<div class="top"><div><div class="st">🏎️ ' + title + '</div><div class="sub">' + esc(sub) + '</div></div>' +
      '<div class="tb">' + (viewName() === 'drive' ? '<button id="cpz">⟲ تصفير المقود</button>' : '') + '<button id="cpm">☰ القائمة</button></div></div>';
  }

  function build() {
    view = viewName();
    /* الفرامل يسارًا والبنزين يمينًا كما في السيارة الحقيقية، مهما كان اتجاه الصفحة */
    var h = topBar() + '<div class="body" dir="ltr">';
    if (view === 'nav') {
      h += '<div class="col"><div class="dpad" dir="ltr">' +
        '<span></span><button data-k="ArrowUp">▲</button><span></span>' +
        '<button data-k="ArrowLeft">◀</button><button class="ok" data-k="Enter">موافق</button><button data-k="ArrowRight">▶</button>' +
        '<span></span><button data-k="ArrowDown">▼</button><span></span></div></div>' +
        '<div class="col"><button class="act" id="cpstart">🏁 ابدأ السباق</button><div class="mode">أو اختر من القائمة بالأسهم</div></div><div class="col"></div>';
    } else {
      h += '<div class="col"><div class="pedal brk" id="cpb">فرامل</div></div>' +
        '<div class="col" dir="rtl"><div class="wheel" id="cpw"><i></i><b></b></div>' +
        '<button class="nitro" id="cpn">🔥 نيترو</button>' +
        '<div class="mode">' + (gyro ? 'أمِل الموبايل يمينًا ويسارًا للتوجيه' : 'اسحب المقود بإصبعك يمينًا ويسارًا') + '</div></div>' +
        '<div class="col"><div class="pedal gas" id="cpg">بنزين</div></div>';
    }
    h += '</div><div class="gate"><div style="font-size:24px;font-weight:900">🏎️ المقود بالإمالة</div>' +
      '<p>أمسك الموبايل بالعرض كأنه مقود، واضغط لتفعيل مستشعر الحركة.</p>' +
      '<button class="act" id="cpgate">تفعيل المقود</button><button id="cpskip" style="background:none;border:0;color:#b9c3d8;text-decoration:underline">التوجيه بالإصبع بدلًا من ذلك</button></div>' +
      '<div class="rot">📱↻<div>أدر الموبايل بالعرض</div></div>';
    root.innerHTML = h;
    bind();
  }

  function paintTop() {
    var t = root.querySelector('.top');
    if (!t) return;
    var tmp = document.createElement('div');
    tmp.innerHTML = topBar();
    t.replaceWith(tmp.firstChild);
    bindTop();
  }

  function bindTop() {
    var m = document.getElementById('cpm');
    if (m) m.onclick = function () { send({ a: 'menu' }); buzz(); };
    var z = document.getElementById('cpz');
    if (z) z.onclick = function () { zero = lastTilt; steer = 0; buzz(25); };
  }

  function pedal(el, set) {
    if (!el) return;
    var down = function (e) { e.preventDefault(); el.classList.add('down'); set(1); lastPedalAt = 0; buzz(8); };
    var up = function () { el.classList.remove('down'); set(0); lastPedalAt = 0; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }

  function bind() {
    bindTop();
    [].forEach.call(root.querySelectorAll('[data-k]'), function (b) {
      b.onclick = function () { send({ a: 'key', k: b.getAttribute('data-k') }); buzz(10); };
    });
    var sb = document.getElementById('cpstart');
    if (sb) sb.onclick = function () { send({ a: 'start' }); buzz(20); };
    pedal(document.getElementById('cpg'), function (v) { gas = v; send({ a: 'gas', v: v }); });
    pedal(document.getElementById('cpb'), function (v) { brk = v; send({ a: 'brake', v: v }); });
    var n = document.getElementById('cpn');
    if (n) n.addEventListener('pointerdown', function (e) { e.preventDefault(); send({ a: 'nitro' }); buzz([30, 30, 60]); });
    /* المقود بالإصبع (عند عدم توفر الجيروسكوب) */
    var w = document.getElementById('cpw');
    if (w) {
      w.addEventListener('pointerdown', function (e) { if (gyro) return; touchSteer = e.clientX; try { w.setPointerCapture(e.pointerId); } catch (x) {} });
      w.addEventListener('pointermove', function (e) {
        if (gyro || touchSteer == null) return;
        var r = w.getBoundingClientRect();
        steer = Math.max(-1, Math.min(1, (e.clientX - touchSteer) / (r.width * 0.6)));
      });
      var rel = function () { if (gyro) return; touchSteer = null; steer = 0; };
      w.addEventListener('pointerup', rel); w.addEventListener('pointercancel', rel);
    }
    var gb = document.getElementById('cpgate');
    if (gb) gb.onclick = function () { startGyro(); buzz(20); };
    var sk = document.getElementById('cpskip');
    if (sk) sk.onclick = function () { gyroAsked = true; root.classList.remove('gate-on'); };
  }

  function lockLandscape() {
    try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); } catch (e) {}
  }

  function setOn(v) {
    if (v === on) return;
    on = v;
    root.classList.toggle('on', v);
    if (v) {
      lockLandscape();
      build();
      /* الجيروسكوب يحتاج رابطًا آمنًا (https)؛ في الاتصال المحلي يُستخدم المقود بالإصبع */
      if (!gyroAsked && window.isSecureContext && window.DeviceOrientationEvent) root.classList.add('gate-on');
      if (prevHide) prevHide();
      if (!loop) loop = setInterval(tick, 50);
    } else {
      gas = 0; brk = 0;
      if (loop) { clearInterval(loop); loop = null; }
    }
  }
  var prevHide = window.megaPadHide;
  window.megaPadHide = function () { setOn(false); if (prevHide) prevHide(); };

  /* تحديثات حالة اللعبة من الشاشة */
  var prevExtra = window.onExtra;
  window.onExtra = function (d) {
    if (d && d.t === 'wps' && (g('st') || {}).webpad === 'car') {
      ps = d.s || {};
      if (on) { if (viewName() !== view) build(); else paintTop(); }
      return;
    }
    if (prevExtra) prevExtra(d);
  };

  var inner = window.render;
  window.render = function () {
    var st = g('st') || {};
    if (st.webpad === 'car') {
      if (st.wps) ps = st.wps;
      setOn(true);
      return;
    }
    setOn(false);
    inner();
  };
})();
