/* الشاويش — بيتزا وكريب | منطق الموقع (سلة + أوردر واتساب) */
(function () {
  'use strict';

  var CART_KEY = 'shaweesh_cart_v1';
  var ORD_KEY = 'shaweesh_orders_v1';
  var DELIVERY_FEE = 15;                 /* رسوم التوصيل — قابلة للتغيير من هنا */
  var WA_NUMBER = '201019029859';        /* 01019029859 على واتساب */
  var CALL_NUMBER = '01207582016';       /* للتلفون بس */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Number(n).toLocaleString('en-US') + ' ج.م'; }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var cart = load(CART_KEY, []);
  if (!Array.isArray(cart)) cart = [];
  var formState = { name: '', phone: '', address: '', notes: '' };
  var errors = {};
  var lastOrder = null;

  /* ---------------- menu rendering ---------------- */
  function itemHtml(sec, item) {
    var opts;
    if (typeof item.p === 'number') {
      opts = '<button class="size single" data-add data-sec="' + sec.id + '" data-name="' + esc(item.n) +
        '" data-size="" data-label="" data-price="' + item.p + '">' +
        '<span class="plus">+</span> ' + money(item.p) + '</button>';
    } else {
      opts = sec.sizes.map(function (sk, i) {
        var price = item.p[i];
        if (price === null || price === undefined) return '';
        return '<button class="size" data-add data-sec="' + sec.id + '" data-name="' + esc(item.n) +
          '" data-size="' + sk + '" data-label="' + SIZE_LABEL[sk] + '" data-price="' + price + '">' +
          '<span class="plus">+</span> ' + SIZE_LABEL[sk] + ' <b>' + money(price) + '</b></button>';
      }).join('');
    }
    return '<div class="item">' +
      '<div class="row1"><div><div class="name">' + esc(item.n) + '</div>' +
      (item.d ? '<div class="desc">' + esc(item.d) + '</div>' : '') +
      '</div></div>' +
      '<div class="sizes">' + opts + '</div></div>';
  }

  function renderMenu() {
    var nav = $('#cats');
    nav.innerHTML = MENU.map(function (s) {
      return '<a class="chip" href="#' + s.id + '" data-cat="' + s.id + '">' + esc(s.name) + '</a>';
    }).join('');

    /* رسومات الأقسام — SVG نضيف بدل صور مقصوصة */
  var GLYPH = {
    pizza: '<path d="M4.6 7.6C9.1 4.7 14.9 4.7 19.4 7.6L12 20.4Z"/><circle cx="9.7" cy="9.8" r="1.05"/><circle cx="14.1" cy="9.4" r="1.05"/><circle cx="12" cy="13.6" r="1.05"/>',
    italian: '<path d="M4.6 7.6C9.1 4.7 14.9 4.7 19.4 7.6L12 20.4Z"/><path d="M8.4 12.6c1.2-1.3 2.4-1.3 3.6 0s2.4 1.3 3.6 0"/>',
    crepe: '<path d="M7 3.6h10l-2.6 16.8h-4.8z"/><path d="M8.2 8.2h7.6M8.8 12.6h6.4"/>',
    sea: '<path d="M3.4 12c3.7-4.5 10.5-4.5 14.2 0-3.7 4.5-10.5 4.5-14.2 0z"/><path d="M17.6 12 21 8.7v6.6z"/><circle cx="7.7" cy="11.2" r=".85"/>',
    hawawshi: '<path d="M3.4 15.6a8.6 8.6 0 0 1 17.2 0z"/><path d="M6.6 15.6h10.8"/>',
    burger: '<path d="M4 9.4c0-2.5 3.6-4 8-4s8 1.5 8 4z"/><path d="M4 13.1h16"/><path d="M4 16.4c0 2.2 3.6 3.6 8 3.6s8-1.4 8-3.6z"/>',
    feteer: '<path d="M4 7.4c4-3 12-3 16 0M4 12c4-3 12-3 16 0M4 16.6c4-3 12-3 16 0"/>',
    sweet: '<path d="M8 9.4h8L12 20.4z"/><circle cx="12" cy="6.4" r="3.1"/>',
    extras: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M12 8.4v7.2M8.4 12h7.2"/>'
  };

  var host = $('#menu');
    host.innerHTML = MENU.map(function (sec, idx) {
      var groups = sec.groups.map(function (g) {
        return '<div class="group">' +
          (g.name ? '<h3>' + esc(g.name) + '</h3>' : '') +
          '<div class="items">' + g.items.map(function (it) { return itemHtml(sec, it); }).join('') + '</div></div>';
      }).join('');
      return '<section class="section" id="' + sec.id + '"><div class="wrap">' +
        '<div class="section-head"><div class="badge-n">' + (idx + 1) + '</div><h2>' + esc(sec.name) + '</h2>' +
        (GLYPH[sec.thumb] ? '<span class="thumb" aria-hidden="true"><svg viewBox="0 0 24 24">' + GLYPH[sec.thumb] + '</svg></span>' : '') +
        '</div>' +
        (sec.note ? '<p class="section-note">' + esc(sec.note) + '</p>' : '') +
        groups + '</div></section>';
    }).join('');
  }

  /* ---------------- cart ---------------- */
  function cartCount() { return cart.reduce(function (a, l) { return a + l.qty; }, 0); }
  function subtotal() { return cart.reduce(function (a, l) { return a + l.qty * l.price; }, 0); }
  function deliveryFee() { return cart.length ? DELIVERY_FEE : 0; }
  function total() { return subtotal() + deliveryFee(); }

  function addToCart(secId, name, sizeKey, label, price) {
    var key = secId + '|' + name + '|' + (sizeKey || 'one');
    var found = null;
    for (var i = 0; i < cart.length; i++) if (cart[i].k === key) { found = cart[i]; break; }
    if (found) { found.qty += 1; }
    else {
      var sec = MENU.filter(function (s) { return s.id === secId; })[0];
      cart.push({ k: key, sec: sec ? sec.name : '', name: name, size: sizeKey || '', label: label || '', price: price, qty: 1 });
    }
    save(CART_KEY, cart);
    updateBar();
    renderSheet();
    toast('تمت الإضافة — ' + name + (label ? ' (' + label + ')' : ''));
  }

  function updateBar() {
    var bar = $('#cartbar');
    var n = cartCount();
    var top = $('#topCount');
    if (top) { top.textContent = n; top.hidden = !n; }
    if (!n) { bar.classList.remove('show'); return; }
    bar.classList.add('show');
    $('#barCount').textContent = n + (n === 1 ? ' صنف' : ' أصناف');
    $('#barTotal').textContent = money(total());
  }

  /* ---------------- sheet ---------------- */
  function sheetOpen() { $('#sheet').classList.add('open'); document.body.classList.add('sheet-open'); document.body.style.overflow = 'hidden'; }
  function sheetClose() { $('#sheet').classList.remove('open'); document.body.classList.remove('sheet-open'); document.body.style.overflow = ''; }

  function renderSheet() {
    var body = $('#sheetBody');
    if (lastOrder) { body.innerHTML = doneHtml(lastOrder); return; }
    if (!cart.length) {
      body.innerHTML = '<div class="empty">' +
        '<svg viewBox="0 0 24 24" style="width:52px;height:52px;margin:0 auto 10px;display:block;fill:none;stroke:#c8ab94;stroke-width:1.4">' +
        '<path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M6 6 5 3H2"/></svg>' +
        'السلة فاضية<br>اختار من المنيو الأول</div>';
      return;
    }
    var lines = cart.map(function (l) {
      return '<div class="line">' +
        '<div class="qty"><button data-act="inc" data-k="' + esc(l.k) + '" aria-label="زيادة">+</button>' +
        '<span>' + l.qty + '</span>' +
        '<button data-act="dec" data-k="' + esc(l.k) + '" aria-label="تقليل">−</button></div>' +
        '<div class="t"><b>' + esc(l.name) + (l.label ? ' — ' + esc(l.label) : '') + '</b>' +
        '<span>' + esc(l.sec) + ' · ' + money(l.price) + ' للواحد</span></div>' +
        '<div class="price">' + money(l.price * l.qty) + '</div>' +
        '<button class="del" data-act="del" data-k="' + esc(l.k) + '" aria-label="حذف">✕</button>' +
        '</div>';
    }).join('');

    body.innerHTML =
      lines +
      '<div class="totals">' +
        '<div><span>المجموع</span><b>' + money(subtotal()) + '</b></div>' +
        '<div><span>التوصيل</span><b>' + money(deliveryFee()) + '</b></div>' +
        '<div class="big"><span>الإجمالي</span><b>' + money(total()) + '</b></div>' +
        '<div class="fee-note">رسوم التوصيل ' + DELIVERY_FEE + ' ج.م — لو المنطقة بعيدة هنكلمك قبل التأكيد.</div>' +
      '</div>' +
      '<form class="form" id="orderForm" novalidate>' +
        '<h3>بيانات الأوردر</h3>' +
        '<div class="field' + (errors.name ? ' bad' : '') + '"><label for="f-name">الاسم</label>' +
          '<input id="f-name" name="name" value="' + esc(formState.name) + '" placeholder="اسمك" autocomplete="name">' +
          '<div class="err">اكتب اسمك (حرفين على الأقل)</div></div>' +
        '<div class="field' + (errors.phone ? ' bad' : '') + '"><label for="f-phone">الموبايل</label>' +
          '<input id="f-phone" name="phone" value="' + esc(formState.phone) + '" placeholder="01xxxxxxxxx" inputmode="tel" autocomplete="tel">' +
          '<div class="err">اكتب رقم موبايل مصري صح (11 رقم يبدأ بـ 01)</div></div>' +
        '<div class="field' + (errors.address ? ' bad' : '') + '"><label for="f-address">العنوان</label>' +
          '<textarea id="f-address" name="address" placeholder="الشارع / العلامة اللي جنبك">' + esc(formState.address) + '</textarea>' +
          '<div class="err">اكتب العنوان بالتفصيل (6 حروف على الأقل)</div></div>' +
        '<div class="field"><label for="f-notes">ملاحظات (اختياري)</label>' +
          '<input id="f-notes" name="notes" value="' + esc(formState.notes) + '" placeholder="مثال: بدون حار / اتصل قبل الوصول"></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="sendOrder">' +
          '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20z"/><path d="M17.2 14.1c-.2-.1-1.3-.6-1.5-.7-.2-.1-.4-.1-.5.1-.2.2-.6.7-.7.9-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.1-1.3-1.3-1.5-.1-.2 0-.4.1-.5l.4-.5c.1-.1.2-.3.2-.4.1-.2 0-.3 0-.4 0-.1-.5-1.2-.7-1.7-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.5 3.9 3.5 2.3 1 2.3.7 2.7.6.4 0 1.3-.5 1.5-1 .2-.5.2-1 .1-1.1z"/></svg>' +
          ' ابعت الأوردر على واتساب</button>' +
        '<div class="send-note">هيتفتح واتساب برسالة فيها الأوردر كامل — اضغط إرسال هناك عشان يوصلك التأكيد.</div>' +
      '</form>';

    var form = $('#orderForm');
    ['name', 'phone', 'address', 'notes'].forEach(function (f) {
      var el = form.elements[f];
      if (!el) return;
      el.addEventListener('input', function () { formState[f] = el.value; });
    });
    form.addEventListener('submit', onSubmit);
  }

  function doneHtml(o) {
    return '<div class="done">' +
      '<div class="tick">✓</div>' +
      '<h3>الأوردر جاهز</h3>' +
      '<p>رقم الأوردر <span class="num">#' + o.id + '</span></p>' +
      '<div class="box">' +
        '<div><span>الإجمالي</span><b>' + money(o.total) + '</b></div>' +
        '<div><span>التوصيل</span><b>' + money(o.delivery) + '</b></div>' +
        '<div><span>الاسم</span><b>' + esc(o.name) + '</b></div>' +
        '<div><span>الموبايل</span><b><bdi>' + esc(o.phone) + '</bdi></b></div>' +
        '<div><span>العنوان</span><b>' + esc(o.address) + '</b></div>' +
      '</div>' +
      '<p>لو واتساب مفتحش لوحده، اضغط على اللينك ده:</p>' +
      '<a class="wa-fallback" id="waFallback" href="' + o.url + '" target="_blank" rel="noopener">ابعت الأوردر على واتساب</a>' +
      '<button class="btn btn-dark btn-block" id="doneClose" style="margin-top:16px">تمام، أرجع للمنيو</button>' +
      '</div>';
  }

  /* ---------------- order ---------------- */
  function validPhone(p) { return /^01[0125][0-9]{8}$/.test(String(p).replace(/[\s-]/g, '')); }

  function buildMessage(o) {
    var L = [];
    L.push('*أوردر جديد — الشاويش*');
    L.push('رقم الأوردر: #' + o.id);
    L.push('الاسم: ' + o.name);
    L.push('الموبايل: ' + o.phone);
    L.push('العنوان: ' + o.address);
    L.push('—————————');
    o.items.forEach(function (it) {
      L.push('• ' + it.qty + ' × ' + it.name + (it.label ? ' (' + it.label + ')' : '') + ' — ' + it.price * it.qty + ' ج.م');
    });
    L.push('—————————');
    L.push('المجموع: ' + o.subtotal + ' ج.م');
    L.push('التوصيل: ' + o.delivery + ' ج.م');
    L.push('الإجمالي: ' + o.total + ' ج.م');
    if (o.notes) L.push('ملاحظات: ' + o.notes);
    L.push('');
    L.push('(الأوردر من موقع الشاويش)');
    return L.join('\n');
  }

  function onSubmit(e) {
    e.preventDefault();
    formState.name = ($('#f-name') || {}).value || '';
    formState.phone = ($('#f-phone') || {}).value || '';
    formState.address = ($('#f-address') || {}).value || '';
    formState.notes = ($('#f-notes') || {}).value || '';

    errors = {};
    if (formState.name.trim().length < 2) errors.name = 1;
    if (!validPhone(formState.phone)) errors.phone = 1;
    if (formState.address.trim().length < 6) errors.address = 1;

    if (Object.keys(errors).length) { renderSheet(); return; }
    if (!cart.length) { renderSheet(); return; }

    var order = {
      id: String(Date.now()).slice(-6),
      ts: Date.now(),
      name: formState.name.trim(),
      phone: formState.phone.replace(/[\s-]/g, ''),
      address: formState.address.trim(),
      notes: formState.notes.trim(),
      items: cart.map(function (l) { return { name: l.name, label: l.label, qty: l.qty, price: l.price, sec: l.sec }; }),
      subtotal: subtotal(),
      delivery: deliveryFee(),
      total: total(),
      status: 'new'
    };
    order.msg = buildMessage(order);
    order.url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(order.msg);

    var all = load(ORD_KEY, []);
    if (!Array.isArray(all)) all = [];
    all.unshift(order);
    save(ORD_KEY, all.slice(0, 400));

    lastOrder = order;
    cart = [];
    save(CART_KEY, cart);
    formState = { name: '', phone: '', address: '', notes: '' };
    updateBar();
    renderSheet();
    $('#sheetBody').scrollTop = 0;
    try { window.open(order.url, '_blank', 'noopener'); } catch (err) {}
  }

  /* ---------------- toast ---------------- */
  var toastT;
  function toast(msg) {
    var el = $('#toast');
    el.firstElementChild.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }

  /* ---------------- wiring ---------------- */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      addToCart(add.dataset.sec, add.dataset.name, add.dataset.size, add.dataset.label, Number(add.dataset.price));
      return;
    }
    var act = e.target.closest('[data-act]');
    if (act) {
      var k = act.dataset.k;
      var i = -1;
      for (var j = 0; j < cart.length; j++) if (cart[j].k === k) { i = j; break; }
      if (i > -1) {
        if (act.dataset.act === 'inc') cart[i].qty += 1;
        if (act.dataset.act === 'dec') cart[i].qty -= 1;
        if (act.dataset.act === 'del') cart[i].qty = 0;
        if (cart[i].qty <= 0) cart.splice(i, 1);
        save(CART_KEY, cart);
        updateBar();
        renderSheet();
      }
      return;
    }
    if (e.target.closest('#openCart') || e.target.closest('#barGo')) { sheetOpen(); renderSheet(); return; }
    if (e.target.closest('#sheetClose') || e.target.closest('#doneClose')) {
      if (e.target.closest('#doneClose')) { lastOrder = null; }
      sheetClose(); renderSheet(); return;
    }
    var chip = e.target.closest('.chip');
    if (chip) {
      $$('.chip').forEach(function (c) { c.classList.toggle('active', c === chip); });
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sheetClose(); });

  renderMenu();
  renderSheet();
  updateBar();
})();
