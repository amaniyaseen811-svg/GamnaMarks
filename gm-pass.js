/* GamnaMarks — فحص كلمة سر المعلمة.
   الكلمة نفسها مش مكتوبة هون ولا بأي ملف: بس بصمة ما بترجع لكلمة.
   لتغييرها: افتحي teacher-pass.html، اكتبي الكلمة الجديدة، وحطي البصمة الناتجة مكان HASH. */
(function (w) {
  'use strict';
  var HASH = 'ba2b8fdb1f8f0698cec79d4de19632c1b65dece0bff2425da0c03f3032aedcba';
  var SALT = 'gamnamarks|teacher|1', N = 3000;
  var K = [], P = [];
  (function () { var n = 2, i = 0, f = function (x) { return ((x - Math.floor(x)) * 4294967296) | 0; };
    while (i < 64) { var ok = true; for (var d = 2; d * d <= n; d++) if (n % d === 0) { ok = false; break; }
      if (ok) { if (i < 8) P[i] = f(Math.pow(n, 1 / 2)); K[i++] = f(Math.pow(n, 1 / 3)); } n++; } })();
  function sha(str) {
    var s = unescape(encodeURIComponent(str)), l = s.length, W = new Int32Array(64), n = ((l + 8) >> 6) + 1, M = new Int32Array(n * 16), i, j, t;
    for (i = 0; i < l; i++) M[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
    M[l >> 2] |= 0x80 << (24 - (l % 4) * 8); M[n * 16 - 1] = l * 8;
    var h = P.slice();
    for (i = 0; i < M.length; i += 16) {
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], q = h[7];
      for (j = 0; j < 64; j++) {
        if (j < 16) W[j] = M[i + j]; else { var x = W[j - 15], y = W[j - 2];
          W[j] = (W[j - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + W[j - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0; }
        t = (q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + K[j] + W[j]) | 0;
        var u = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        q = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0;
      }
      h = [h[0] + a | 0, h[1] + b | 0, h[2] + c | 0, h[3] + d | 0, h[4] + e | 0, h[5] + f | 0, h[6] + g | 0, h[7] + q | 0];
    }
    return h.map(function (v) { return ('00000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }
  function mark(p) { var h = sha(SALT + '|' + p); for (var i = 0; i < N; i++) h = sha(h + '|' + p); return h; }
  /* حرف كبير أو فراغ أو أرقام عربية ما بتفرق: كيبورد الجوال بيغيّرها لحاله */
  function clean(v) { return String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\s+/g, '').toLowerCase(); }
  w.gmPassClean = clean;
  w.gmPassMark = function (p) { return mark(clean(p)); };
  w.gmPass = function (v) { return v != null && v !== '' && mark(clean(v)) === HASH; };
})(window);
