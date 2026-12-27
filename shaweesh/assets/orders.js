/* الشاويش — صفحة أوردرات اليوم للمطعم */
(function () {
  'use strict';
  var ORD_KEY = 'shaweesh_orders_v1';
  var PIN_KEY = 'shaweesh_pin_v1';
  var DEFAULT_PIN = '1959';

  var $ = function (s) { return document.querySelector(s); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Number(n).toLocaleString('en-US') + ' ج.م'; }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pin() { return localStorage.getItem(PIN_KEY) || DEFAULT_PIN; }
  function isToday(ts) {
    var a = new Date(ts), b = new Date();
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function hhmm(ts) {
    var d = new Date(ts);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  var showAll = false;

  function orders() {
    var a = load(ORD_KEY, []);
    return Array.isArray(a) ? a : [];
  }

  function render() {
    var all = orders();
    var list = showAll ? all : all.filter(function (o) { return isToday(o.ts); });
    $('#stCount').textContent = list.length;
    $('#stTotal').textContent = money(list.reduce(function (s, o) { return s + (Number(o.total) || 0); }, 0));

    if (!list.length) {
      $('#list').innerHTML = '<div class="none">مفيش أوردرات ' + (showAll ? '' : 'النهاردة') + ' لحد دلوقتي</div>';
      return;
    }
    $('#list').innerHTML = list.map(function (o) {
      var items = (o.items || []).map(function (it) {
        return '<li>' + it.qty + ' × ' + esc(it.name) + (it.label ? ' (' + esc(it.label) + ')' : '') +
          ' — ' + money(it.price * it.qty) + '</li>';
      }).join('');
      return '<div class="ord' + (o.status === 'done' ? ' done' : '') + '">' +
        '<div class="h"><b><bdi>#' + esc(o.id) + '</bdi></b><span>' + hhmm(o.ts) + '</span>' +
        '<span class="t">' + money(o.total) + '</span></div>' +
        '<div class="cust"><b>' + esc(o.name) + '</b> — <a href="tel:' + esc(o.phone) + '"><bdi>' + esc(o.phone) + '</bdi></a><br>' +
        esc(o.address) + (o.notes ? '<br><span style="color:#8a7263">ملاحظات: ' + esc(o.notes) + '</span>' : '') + '</div>' +
        '<ul>' + items + '</ul>' +
        '<div class="cust" style="font-size:12px;color:#8a7263">التوصيل ' + money(o.delivery) + ' · المجموع ' + money(o.subtotal) + '</div>' +
        '<div class="f">' +
        '<button class="' + (o.status === 'done' ? 'b-undone' : 'b-done') + '" data-act="toggle" data-id="' + esc(o.id) + '">' +
        (o.status === 'done' ? 'رجّع كأوردر جديد' : 'تم التسليم') + '</button>' +
        '<button class="b-del" data-act="del" data-id="' + esc(o.id) + '">حذف</button>' +
        '</div></div>';
    }).join('');
  }

  function summary() {
    var all = orders().filter(function (o) { return isToday(o.ts); });
    var lines = ['أوردرات الشاويش — ' + new Date().toLocaleDateString('ar-EG')];
    lines.push('عدد الأوردرات: ' + all.length);
    all.forEach(function (o) {
      lines.push('#' + o.id + ' — ' + o.name + ' — ' + o.phone + ' — ' + money(o.total));
      (o.items || []).forEach(function (it) {
        lines.push('   ' + it.qty + ' × ' + it.name + (it.label ? ' (' + it.label + ')' : ''));
      });
    });
    lines.push('إجمالي المبيعات: ' + money(all.reduce(function (s, o) { return s + (Number(o.total) || 0); }, 0)));
    return lines.join('\n');
  }

  /* gate */
  function unlock() {
    $('#gate').hidden = true;
    $('#panel').hidden = false;
    render();
  }
  if (sessionStorage.getItem('shaweesh_unlocked') === '1') unlock();
  $('#gateBtn').addEventListener('click', function () {
    if ($('#pin').value.trim() === pin()) {
      sessionStorage.setItem('shaweesh_unlocked', '1');
      unlock();
    } else {
      $('#gate').classList.add('bad');
      $('#pin').value = '';
    }
  });
  $('#pin').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#gateBtn').click(); });

  /* actions */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var id = b.dataset.id;
    var all = orders();
    var i = -1;
    for (var j = 0; j < all.length; j++) if (String(all[j].id) === String(id)) { i = j; break; }
    if (i < 0) return;
    if (b.dataset.act === 'toggle') {
      all[i].status = all[i].status === 'done' ? 'new' : 'done';
      save(ORD_KEY, all);
      render();
    }
    if (b.dataset.act === 'del') {
      if (!confirm('تحذف الأوردر #' + id + '؟')) return;
      all.splice(i, 1);
      save(ORD_KEY, all);
      render();
    }
  });

  $('#todayBtn').addEventListener('click', function () {
    showAll = false; this.classList.add('on'); $('#allBtn').classList.remove('on'); render();
  });
  $('#allBtn').addEventListener('click', function () {
    showAll = true; this.classList.add('on'); $('#todayBtn').classList.remove('on'); render();
  });
  $('#copyBtn').addEventListener('click', function () {
    var t = summary();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { alert('تم نسخ ملخص اليوم'); }, function () { alert(t); });
    } else { alert(t); }
  });
  $('#clearBtn').addEventListener('click', function () {
    if (!confirm('هتمسح كل الأوردرات المحفوظة على الجهاز ده. متأكد؟')) return;
    save(ORD_KEY, []);
    render();
  });
})();
