/* gallery-3d-v10: de-minified source of gallery-3d-v10.js.
   The bundle is this file appended to the inlined three.js r188 build that sits
   above it, so the short names (Lo = WebGLRenderer, O = Vector3, ze = MeshStandardMaterial, ...)
   come from that part and are not declared here.
   Changes in v10:
   - resize/orientationchange re-render immediately and size the drawing buffer from the
     canvas box, so hiding/showing the mobile URL bar never leaves a blank gradient.
   - a lost WebGL context rebuilds the renderer on a fresh canvas instead of tearing the
     3D down for good.
   - the golden door unlocks when the corridor end is reached (no longer gated on having
     looked at all five photos), the camera stops far enough back to see the door, and a
     "gift:door-open" event opens it from the DOM button. */
var pu = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669",
  Xg = new O(0, 1, 0);
async function Wv({
  experience: i,
  gallery: t,
  canvas: e,
  counter: n,
  walkButton: s,
  hints: r,
}) {
  if (!i || !t || !e || !n || !s || !r) return null;
  let a = Array.from(t.querySelectorAll(".gallery__frame"));
  if (a.length !== 5 || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return null;
  let o = a.map((P, it) => {
      let Mt = P.querySelector("img"),
        yt = P.querySelector("figcaption"),
        $t = Number(Mt.getAttribute("width")) || 1200,
        xe = Number(Mt.getAttribute("height")) || 900,
        Ge = $t / xe,
        je = 2.12,
        Ze = je / Ge;
      return (
        Ze > 2.5 && ((Ze = 2.5), (je = Ze * Ge)),
        {
          index: it,
          src: Mt.getAttribute("src"),
          alt: Mt.alt,
          caption: yt ? yt.textContent.trim() : "",
          side: it % 2 === 0 ? 1 : -1,
          z: -3.2 - it * 5.4,
          photoWidth: je,
          photoHeight: Ze,
        }
      );
    }),
    l = Number(navigator.deviceMemory || 0),
    c = Number(navigator.hardwareConcurrency || 0),
    u = !!(navigator.connection && navigator.connection.saveData),
    f = l >= 6 && c >= 6 && !u,
    h;
  try {
    h = new Lo({
      canvas: e,
      alpha: !1,
      antialias: window.innerWidth >= 700 || f,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: !1,
    });
  } catch {
    return null;
  }
  let p = new $s();
  ((p.background = new Pt(16773360)), (p.fog = new Js(16773609, 0.028)));
  let _ = new Le(
    61,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    90,
  );
  (_.position.set(0.35, 1.62, 0.2), _.up.copy(Xg));
  let M = Math.min(window.devicePixelRatio || 1, f ? 1.35 : 0.85);
  (h.setPixelRatio(M),
    (h.outputColorSpace = be),
    h.setSize(window.innerWidth, window.innerHeight, !1));
  function m(P, it, Mt) {
    let yt = new $e(ut, q, 1, 12),
      $t = yt.getAttribute("position"),
      xe = new Float32Array($t.count * 3),
      Ge = new Pt(P),
      je = new Pt(it),
      Ze = new Pt(Mt),
      An = new Pt();
    for (let Si = 0; Si < $t.count; Si += 1) {
      let ii = ($t.getY(Si) + q / 2) / q;
      (ii < 0.52
        ? An.copy(Ze).lerp(je, ii / 0.52)
        : An.copy(je).lerp(Ge, (ii - 0.52) / 0.48),
        An.toArray(xe, Si * 3));
    }
    return (yt.setAttribute("color", new Ie(xe, 3)), yt);
  }
  let g = document.createElement("canvas");
  ((g.width = 64), (g.height = 64));
  let T = g.getContext("2d"),
    I = T.createImageData(64, 64);
  for (let P = 0; P < 64; P += 1)
    for (let it = 0; it < 64; it += 1) {
      let Mt = 125 + ((it * 17 + P * 29 + it * P * 3) % 8),
        yt = (P * 64 + it) * 4;
      ((I.data[yt] = Mt),
        (I.data[yt + 1] = Mt),
        (I.data[yt + 2] = Mt),
        (I.data[yt + 3] = 255));
    }
  T.putImageData(I, 0, 0);
  let w = new ci(g);
  ((w.wrapS = Ri), (w.wrapT = Ri), w.repeat.set(24, 4));
  let E = new ze({
      color: 16777215,
      roughness: 0.9,
      vertexColors: !0,
      bumpMap: w,
      bumpScale: 0.033,
    }),
    b = new ze({
      color: 16777215,
      roughness: 0.9,
      vertexColors: !0,
      bumpMap: w,
      bumpScale: 0.033,
    }),
    d = new ze({
      color: 16442089,
      roughness: 0.78,
      emissive: 15914978,
      emissiveIntensity: 0.16,
    }),
    S = new or({
      color: 16773348,
      roughness: 0.2,
      metalness: 0.12,
      clearcoat: 0.68,
      clearcoatRoughness: 0.18,
      emissive: 16177631,
      emissiveIntensity: 0.18,
    }),
    N = new ze({ color: 16773864, roughness: 0.88 }),
    C = new ze({ color: 15779705, metalness: 0.7, roughness: 0.22 }),
    B = new ze({ color: 15182182, metalness: 0.38, roughness: 0.34 }),
    H = new ze({
      color: 15054691,
      metalness: 0.86,
      roughness: 0.2,
      emissive: 4926481,
      emissiveIntensity: 0.16,
    }),
    D = new ze({ color: 16047542, roughness: 0.6, metalness: 0.06 }),
    k = new hn({ color: 15718590 }),
    W = [],
    K = [],
    V = [],
    Q = [],
    Y = [],
    j = [],
    ut = 34,
    vt = -14.5,
    Ft = 8.2,
    q = 6,
    dt = vt - ut / 2,
    wt = dt + 7.2,
    Dt = dt + 6.4,
    pt = new he(m(16773365, 16112869, 16773863), E);
  ((pt.rotation.y = -Math.PI / 2),
    pt.position.set(Ft / 2, q / 2, vt),
    p.add(pt));
  let Vt = new he(m(16245227, 16642289, 16774885), b);
  ((Vt.rotation.y = Math.PI / 2),
    Vt.position.set(-Ft / 2, q / 2, vt),
    p.add(Vt));
  let pe = new he(new $e(Ft, ut), S);
  ((pe.rotation.x = -Math.PI / 2), pe.position.set(0, 0, vt), p.add(pe));
  let Nt = new he(new $e(Ft, ut), d);
  ((Nt.rotation.x = Math.PI / 2), Nt.position.set(0, q, vt), p.add(Nt));
  let jt = new he(new $e(Ft, q), N);
  (jt.position.set(0, q / 2, dt), p.add(jt));
  let le = new We(0.1, 0.14, ut);
  [-1, 1].forEach((P) => {
    let it = new he(le, C);
    (it.position.set(P * (Ft / 2 - 0.06), 0.15, vt), p.add(it));
    let Mt = new he(le, C);
    (Mt.position.set(P * (Ft / 2 - 0.06), q - 0.15, vt), p.add(Mt));
  });
  let Jt = new We(0.09, q - 0.15, 0.13),
    ve = Math.floor(ut / 5.35) + 1,
    ue = new Un(Jt, B, ve * 2),
    Wt = new Ae(),
    ce = 0;
  ([-1, 1].forEach((P) => {
    for (let it = 0; it < ve; it += 1)
      (Wt.position.set(P * (Ft / 2 - 0.13), q / 2, 0.8 - it * 5.35),
        Wt.rotation.set(0, 0, 0),
        Wt.scale.set(1, 1, 1),
        Wt.updateMatrix(),
        ue.setMatrixAt(ce, Wt.matrix),
        (ce += 1));
  }),
    (ue.instanceMatrix.needsUpdate = !0),
    p.add(ue));
  let Qe = new We(0.018, 0.016, ut - 1),
    _e = new Un(Qe, C, 5);
  for (let P = 0; P < 5; P += 1)
    (Wt.position.set((P - 2) * 1.48, 0.022, vt),
      Wt.rotation.set(0, 0, 0),
      Wt.scale.set(1, 1, 1),
      Wt.updateMatrix(),
      _e.setMatrixAt(P, Wt.matrix));
  ((_e.instanceMatrix.needsUpdate = !0), p.add(_e));
  let Ve = new ze({
      color: 16765841,
      emissive: 16755280,
      emissiveIntensity: 1.8,
      roughness: 0.44,
    }),
    qe = new We(0.15, 0.94, 0.16),
    Ne = new Un(qe, Ve, o.length);
  (o.forEach((P, it) => {
    (Wt.position.set(P.side * (Ft / 2 - 0.2), 4.72, P.z + 0.85),
      Wt.rotation.set(0, P.side > 0 ? -Math.PI / 2 : Math.PI / 2, 0),
      Wt.scale.set(1, 1, 1),
      Wt.updateMatrix(),
      Ne.setMatrixAt(it, Wt.matrix));
  }),
    (Ne.instanceMatrix.needsUpdate = !0),
    p.add(Ne));
  let L = document.createElement("canvas");
  ((L.width = 128), (L.height = 128));
  let Ue = L.getContext("2d"),
    ne = Ue.createRadialGradient(64, 64, 4, 64, 64, 64);
  (ne.addColorStop(0, "rgba(255,220,164,0)"),
    ne.addColorStop(0.48, "rgba(255,194,116,0.06)"),
    ne.addColorStop(0.76, "rgba(255,156,75,0.22)"),
    ne.addColorStop(1, "rgba(255,133,69,0)"),
    (Ue.fillStyle = ne),
    Ue.fillRect(0, 0, 128, 128));
  let re = new ci(L);
  ((re.colorSpace = be), (re.minFilter = Te));
  let ct = new ps({
      map: re,
      color: 16763014,
      transparent: !0,
      opacity: 0.9,
      depthWrite: !1,
      blending: Li,
      toneMapped: !1,
    }),
    ge = ct.clone();
  ge.opacity = 0.34;
  let Lt = document.createElement("canvas");
  ((Lt.width = 128), (Lt.height = 64));
  let zt = Lt.getContext("2d"),
    y = zt.createRadialGradient(64, 32, 3, 64, 32, 64);
  (y.addColorStop(0, "rgba(28,8,23,0.3)"),
    y.addColorStop(0.58, "rgba(28,8,23,0.17)"),
    y.addColorStop(1, "rgba(28,8,23,0)"),
    (zt.fillStyle = y),
    zt.fillRect(0, 0, 128, 64));
  let x = new ci(Lt);
  ((x.colorSpace = be), (x.minFilter = Te));
  let U = new hn({
      map: x,
      transparent: !0,
      opacity: 0.78,
      depthWrite: !1,
      side: 2,
      toneMapped: !1,
    }),
    nt = new hn({ color: 16762748, toneMapped: !1 }),
    $ = new We(0.045, 0.075, ut - 3),
    rt = new Un($, nt, 2);
  ([-1, 1].forEach((P, it) => {
    (Wt.position.set(P * (Ft / 2 - 0.12), 5.36, vt),
      Wt.rotation.set(0, 0, 0),
      Wt.scale.set(1, 1, 1),
      Wt.updateMatrix(),
      rt.setMatrixAt(it, Wt.matrix));
  }),
    (rt.instanceMatrix.needsUpdate = !0),
    p.add(rt),
    o.forEach((P) => {
      let it = new ms(ge);
      (it.position.set(P.side * (Ft / 2 - 0.23), 4.72, P.z + 0.85),
        it.scale.set(0.78, 1.45, 1),
        p.add(it));
    }),
    p.add(new fr(16777215, 1.08)));
  let ht = new dr(16773515, 0.48);
  (ht.position.set(-3, 7, 2),
    p.add(ht),
    [
      [-4, 9.5, 15],
      [-12, 7.8, 16],
      [-20, 6.8, 15],
      [-28, 5.8, 14],
    ].forEach(([P, it, Mt]) => {
      let yt = new vs(16754780, it, Mt, 2);
      (yt.position.set(0, 4.35, P), p.add(yt));
    }));
  let doorPivot = new Ae();
  (doorPivot.position.set(-1.275, 0, dt + 0.85), p.add(doorPivot));
  let Z = new he(
    new We(2.55, 4.28, 0.18),
    new ze({
      color: 15777642,
      metalness: 0.42,
      roughness: 0.3,
      emissive: 10376235,
      emissiveIntensity: 0.42,
    }),
  );
  (Z.position.set(1.275, 2.22, 0), doorPivot.add(Z));
  let J = new he(
    new $e(2.08, 3.78),
    new hn({ color: 16765834, transparent: !0, opacity: 0.62 }),
  );
  (J.position.set(1.275, 2.22, 0.12), doorPivot.add(J));
  let at = new vs(16763771, f ? 14 : 10, 13, 2);
  (at.position.set(0, 2.7, dt + 4), p.add(at));
  let bt = new We(1, 1, 0.22),
    A = new We(1, 1, 0.06),
    X = new Un(bt, H, o.length),
    et = new Un(A, D, o.length),
    st = new cr(),
    ft = Math.min(f ? 8 : 4, h.capabilities.getMaxAnisotropy());
  function mt(P) {
    let it = document.createElement("canvas");
    ((it.width = 512), (it.height = 96));
    let Mt = it.getContext("2d"),
      yt = Mt.createLinearGradient(0, 0, 512, 96);
    (yt.addColorStop(0, "#fff6e7"),
      yt.addColorStop(1, "#f2d6ac"),
      (Mt.fillStyle = yt),
      Mt.fillRect(0, 0, it.width, it.height),
      (Mt.strokeStyle = "rgba(152,99,35,.72)"),
      (Mt.lineWidth = 3),
      Mt.strokeRect(2, 2, it.width - 4, it.height - 4),
      (Mt.direction = "rtl"),
      (Mt.textAlign = "center"),
      (Mt.textBaseline = "middle"),
      (Mt.fillStyle = "#3b2340"),
      (Mt.font = "500 38px IBMPlexArabicLocal, sans-serif"),
      Mt.fillText(P, it.width / 2, it.height / 2, it.width - 28));
    let $t = new ci(it);
    return (($t.colorSpace = be), ($t.minFilter = Te), $t);
  }
  (o.forEach((P, it) => {
    let Mt = P.side > 0 ? -Math.PI / 2 : Math.PI / 2,
      yt = P.side * (Ft / 2 - 0.48);
    (Wt.position.set(yt, 2.68, P.z),
      Wt.rotation.set(0, Mt, 0),
      Wt.scale.set(P.photoWidth + 0.46, P.photoHeight + 0.58, 1),
      Wt.updateMatrix(),
      X.setMatrixAt(it, Wt.matrix),
      Wt.position.set(yt - P.side * 0.112, 2.68, P.z),
      Wt.scale.set(P.photoWidth + 0.23, P.photoHeight + 0.36, 1),
      Wt.updateMatrix(),
      et.setMatrixAt(it, Wt.matrix));
    let $t = new hn({ color: 16777215, side: 2, toneMapped: !1 }),
      xe = new he(new $e(P.photoWidth, P.photoHeight), $t);
    (xe.position.set(yt - P.side * 0.148, 2.68, P.z),
      (xe.rotation.y = Mt),
      p.add(xe));
    let Ge = new ur(16765082, f ? 2.1 : 1.7, 7.5, Math.PI / 5.8, 0.78, 2);
    (Ge.position.set(yt - P.side * 0.9, 3.95, P.z + 0.55),
      Ge.target.position.set(yt - P.side * 0.16, 2.68, P.z),
      p.add(Ge, Ge.target));
    let je = new ms(ct);
    (je.position.set(yt - P.side * 0.26, 2.68, P.z - 0.1),
      je.scale.set(P.photoWidth + 0.52, P.photoHeight + 0.62, 1),
      p.add(je));
    let Ze = new he(new $e(P.photoWidth + 1.2, 1.5), U);
    ((Ze.rotation.x = -Math.PI / 2),
      Ze.position.set(yt - P.side * 0.35, 0.035, P.z + 0.85),
      p.add(Ze),
      W.push($t),
      K.push(xe));
    let An = mt(P.caption),
      Si = new hn({ map: An, side: 2, transparent: !1 }),
      ii = new he(new $e(P.photoWidth + 0.08, 0.34), Si);
    (ii.position.set(yt - P.side * 0.152, 2.68 - P.photoHeight / 2 - 0.24, P.z),
      (ii.rotation.y = Mt),
      p.add(ii),
      V.push(An),
      Q.push(Si),
      Y.push(ii));
  }),
    (X.instanceMatrix.needsUpdate = !0),
    (et.instanceMatrix.needsUpdate = !0),
    p.add(X, et));
  let Ut = f
      ? Math.min(24, Math.ceil(ut / 1.6))
      : Math.min(16, Math.ceil(ut / 2.5)),
    tt = new Float32Array(Ut * 3),
    Ht = [];
  for (let P = 0; P < Ut; P += 1) {
    let it = {
      x: Math.sin(P * 2.27) * 2.9,
      y: 1.1 + ((P * 37) % 36) / 10,
      z: -2 - P * 3.05,
    };
    (Ht.push(it),
      (tt[P * 3] = it.x),
      (tt[P * 3 + 1] = it.y),
      (tt[P * 3 + 2] = it.z));
  }
  let Et = new Ie(tt, 3),
    gt = new ir(
      new Je().setAttribute("position", Et),
      new gs({
        color: 16772551,
        size: f ? 0.068 : 0.055,
        transparent: !0,
        opacity: f ? 0.84 : 0.76,
        sizeAttenuation: !0,
        depthWrite: !1,
      }),
    );
  p.add(gt);
  let Rt = null,
    te = null;
  if (f)
    try {
      ((Rt = new Oo(h)),
        Rt.addPass(new Bo(p, _)),
        (te = new Rs(
          new Ct(window.innerWidth * 0.55, window.innerHeight * 0.55),
          0.1,
          0.15,
          0.93,
        )),
        Rt.addPass(te),
        Rt.setPixelRatio(M),
        Rt.setSize(window.innerWidth, window.innerHeight),
        te.setSize(
          Math.max(220, window.innerWidth * 0.55),
          Math.max(320, window.innerHeight * 0.55),
        ));
    } catch {
      (Rt && Rt.dispose(), (Rt = null), (te = null));
    }
  let Ye = new O(),
    Is = new O(),
    gi = new O(),
    Sn = 0.62,
    _i = 0,
    Vn = null,
    rn = null,
    xi = 0,
    zi = 0,
    mx = 0,
    my = 0,
    keys = new Set(),
    bn = !1,
    Tn = !1,
    un = 0,
    vi = 0,
    ei = 0,
    yi = 0,
    Ps = -1,
    Gn = !1,
    doorOpened = !1,
    doorOpening = !1,
    doorAnimationStart = 0,
    pointerStartX = 0,
    pointerStartY = 0,
    pointerDragged = !1,
    doorCorner = new O(),
    ki = new Set(),
    ni = new Map(),
    Cr = new ResizeObserver(R),
    Ls = new IntersectionObserver(Re, { threshold: 0.01 });
  function v(P, it, Mt) {
    return Math.min(Mt, Math.max(it, P));
  }
  function canvasSize() {
    let rect = e.getBoundingClientRect();
    return {
      width: Math.max(1, Math.round(rect.width || window.innerWidth || 1)),
      height: Math.max(1, Math.round(rect.height || window.innerHeight || 1)),
    };
  }
  function R() {
    if (!h) return;
    let size = canvasSize(),
      P = size.width,
      it = size.height;
    (h.setSize(P, it, !1),
      Rt &&
        (Rt.setPixelRatio(M),
        Rt.setSize(P, it),
        te && te.setSize(Math.max(220, P * 0.55), Math.max(320, it * 0.55))),
      (_.aspect = P / it),
      _.updateProjectionMatrix(),
      Tt(),
      Tn && qt());
  }
  function onOrientationChange() {
    (R(), window.setTimeout(R, 140), window.setTimeout(R, 420));
  }
  function G(P) {
    if (P < 0 || P >= o.length || ni.has(P)) return;
    let it = W[P],
      Mt = st.load(
        o[P].src,
        function (yt) {
          ((yt.colorSpace = be),
            (yt.anisotropy = ft),
            (it.map = yt),
            it.color.set(16777215),
            (it.needsUpdate = !0),
            qt());
        },
        void 0,
        function () {
          (it.color.set(15255976), (it.needsUpdate = !0), qt());
        },
      );
    ni.set(P, Mt);
  }
  function F(P) {
    if (Ps === P) return;
    Ps = P;
    let it = new Set(
      [P - 1, P, P + 1].filter((Mt) => Mt >= 0 && Mt < o.length),
    );
    (ni.forEach(function (Mt, yt) {
      it.has(yt) ||
        (Mt.dispose(),
        (W[yt].map = null),
        W[yt].color.set(15390397),
        (W[yt].needsUpdate = !0),
        ni.delete(yt));
    }),
      it.forEach(G));
  }
  function z(P) {
    return Math.atan2(Math.sin(P), Math.cos(P));
  }
  function lt() {
    if (!(r.hidden || r.classList.contains("is-hiding"))) {
      (r.classList.add("is-hiding"),
        window.setTimeout(function () {
          ((r.hidden = !0), r.classList.remove("is-hiding"));
        }, 500));
      try {
        localStorage.setItem("mana-free-roam-used", "1");
      } catch {}
    }
  }
  function Tt() {
    let P = Math.cos(_i);
    (Ye.set(Math.sin(Sn) * P, Math.sin(_i), -Math.cos(Sn) * P).normalize(),
      Is.copy(_.position).addScaledVector(Ye, 9),
      _.lookAt(Is));
  }
  function ot() {
    let P = 0,
      it = 1 / 0,
      Mt = Math.sin(Sn),
      yt = -Math.cos(Sn);
    (o.forEach(function ($t) {
      let Ge = $t.side * (Ft / 2 - 0.55) - _.position.x,
        je = $t.z - _.position.z,
        Ze = Math.hypot(Ge, je),
        An = Math.hypot(Ze, 2.68 - _.position.y);
      (An < it && ((it = An), (P = $t.index)),
        An < 7.2 &&
          Ze > 0 &&
          (Ge * Mt + je * yt) / Ze > 0.92 &&
          ki.add($t.index));
    }),
      (n.textContent = pu[ki.size] + " من " + pu[o.length]),
      F(P));
  }
  let approachStart = 0,
    approachFromX = 0,
    approachFromYaw = 0,
    approaching = !1;
  function _t() {
    Gn ||
      ((Gn = !0),
      (bn = !1),
      s.classList.remove("is-walking"),
      (s.disabled = !0),
      (approaching = !0),
      (approachStart = 0),
      (approachFromX = _.position.x),
      (approachFromYaw = Sn));
  }
  function updateStick(P) {
    let r = s.getBoundingClientRect(),
      radius = Math.max(1, (r.width - 36) / 2),
      dx = P.clientX - (r.left + r.width / 2),
      dy = P.clientY - (r.top + r.height / 2),
      len = Math.hypot(dx, dy);
    (len > radius && ((dx *= radius / len), (dy *= radius / len)),
      (mx = dx / radius),
      (my = dy / radius),
      s.style.setProperty("--stick-x", dx + "px"),
      s.style.setProperty("--stick-y", dy + "px"));
  }
  function It(P) {
    if (!bn || Gn) return;
    let strafe =
        mx +
        (keys.has("d") || keys.has("arrowright") ? 1 : 0) -
        (keys.has("a") || keys.has("arrowleft") ? 1 : 0),
      forward =
        -my +
        (keys.has("w") || keys.has("arrowup") || keys.has(" ") ? 1 : 0) -
        (keys.has("s") || keys.has("arrowdown") ? 1 : 0),
      mag = Math.hypot(strafe, forward);
    if (mag < 0.02) return;
    mag > 1 && ((strafe /= mag), (forward /= mag), (mag = 1));
    let it = Math.min(P, 0.06) * 2.8 * mag;
    (gi.set(Math.sin(Sn), 0, -Math.cos(Sn)),
      (_.position.x = v(
        _.position.x + (Math.cos(Sn) * strafe + gi.x * forward) * it,
        -3.2,
        3.2,
      )),
      (_.position.z = v(
        _.position.z + (Math.sin(Sn) * strafe + gi.z * forward) * it,
        Dt,
        0.75,
      )),
      (_.position.y = 1.62),
      ot(),
      _.position.z < wt && _t());
  }
  function hitDoor(P) {
    if (!Gn || doorOpened) return !1;
    let it = dt + 0.85,
      deltaX = -_.position.x,
      deltaY = 2.22 - _.position.y,
      deltaZ = it - _.position.z,
      distance = Math.hypot(deltaX, deltaY, deltaZ);
    if (distance > 5.2) return !1;
    Tt();
    if ((deltaX * Ye.x + deltaY * Ye.y + deltaZ * Ye.z) / distance < 0.65)
      return !1;
    _.updateMatrixWorld(!0);
    let Mt = e.getBoundingClientRect();
    if (!Mt.width || !Mt.height) return !1;
    let yt = [
        [-1.9, -2.6],
        [1.9, -2.6],
        [-1.9, 2.6],
        [1.9, 2.6],
      ],
      $t = 1 / 0,
      xe = -1 / 0,
      Ge = 1 / 0,
      je = -1 / 0;
    yt.forEach(function (Ze) {
      (doorCorner.set(Ze[0], 2.22 + Ze[1], it).project(_),
        ($t = Math.min($t, doorCorner.x)),
        (xe = Math.max(xe, doorCorner.x)),
        (Ge = Math.min(Ge, doorCorner.y)),
        (je = Math.max(je, doorCorner.y)));
    });
    let Ze = ((P.clientX - Mt.left) / Mt.width) * 2 - 1,
      An = 1 - ((P.clientY - Mt.top) / Mt.height) * 2,
      Si = 0.04;
    return Ze >= $t - Si && Ze <= xe + Si && An >= Ge - Si && An <= je + Si;
  }
  function openDoor() {
    if (doorOpened) return;
    doorOpened = !0;
    doorOpening = !0;
    doorAnimationStart = 0;
    bn = !1;
    s.classList.remove("is-walking");
    qt();
  }
  function Ot(P) {
    if (
      !(P.pointerType === "mouse" && P.button !== 0) &&
      !(Vn !== null || doorOpened)
    ) {
      ((Vn = P.pointerId),
        (pointerStartX = xi = P.clientX),
        (pointerStartY = zi = P.clientY),
        (pointerDragged = !1),
        lt(),
        P.cancelable && P.preventDefault());
      try {
        e.setPointerCapture(P.pointerId);
      } catch {}
    }
  }
  function Zt(P) {
    if (Vn !== P.pointerId) return;
    let it = P.clientX - pointerStartX,
      Mt = P.clientY - pointerStartY;
    if (!pointerDragged && Math.hypot(it, Mt) < 8) return;
    pointerDragged = !0;
    let yt = P.clientX - xi,
      $t = P.clientY - zi;
    (yt === 0 && $t === 0) ||
      ((Sn = z(Sn - yt * ((Math.PI * 2) / Math.max(1, e.clientWidth)))),
      (_i = v(
        _i - $t * ((Math.PI * 2) / 3 / Math.max(1, e.clientHeight)),
        -Math.PI / 3,
        Math.PI / 3,
      )),
      (xi = P.clientX),
      (zi = P.clientY),
      lt(),
      ot(),
      P.cancelable && P.preventDefault(),
      qt());
  }
  function St(P) {
    Vn !== null &&
      (!P || P.pointerId === Vn) &&
      (!pointerDragged && P && hitDoor(P) && openDoor(), (Vn = null), qt());
  }
  function Xt(P) {
    if ((P.pointerType === "mouse" && P.button !== 0) || Gn) return;
    (P.cancelable && P.preventDefault(),
      (rn = P.pointerId),
      (bn = !0),
      s.classList.add("is-walking"),
      lt(),
      updateStick(P));
    try {
      s.setPointerCapture(P.pointerId);
    } catch {}
    qt();
  }
  function Yt(P) {
    rn === P.pointerId &&
      (P.cancelable && P.preventDefault(), updateStick(P), qt());
  }
  function ee(P) {
    (P && rn !== null && P.pointerId !== rn) ||
      (!P && keys.clear(),
      (rn = null),
      (mx = 0),
      (my = 0),
      s.style.setProperty("--stick-x", "0px"),
      s.style.setProperty("--stick-y", "0px"),
      (bn = keys.size > 0),
      s.classList.toggle("is-walking", bn),
      qt());
  }
  function stopTouch() {
    ee();
  }
  function ae(P) {
    let key = P.key.toLowerCase();
    if (
      !Tn ||
      ![
        "w",
        "a",
        "s",
        "d",
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        " ",
      ].includes(key) ||
      (P.target && /INPUT|TEXTAREA|SELECT/.test(P.target.tagName)) ||
      P.repeat
    )
      return;
    (P.preventDefault(),
      keys.add(key),
      (bn = !0),
      s.classList.add("is-walking"),
      lt(),
      qt());
  }
  function ie(P) {
    let key = P.key.toLowerCase();
    keys.delete(key) &&
      (P.preventDefault(),
      (bn = keys.size > 0 || rn !== null),
      s.classList.toggle("is-walking", bn),
      qt());
  }
  function Re(P) {
    let it = P[0];
    ((Tn = !!(it && it.isIntersecting)), Tn ? (ot(), qt()) : (ee(), dn()));
  }
  function At(P) {
    let it = Et.array;
    for (let Mt = 0; Mt < Ht.length; Mt += 1) {
      let yt = Ht[Mt];
      ((it[Mt * 3] = yt.x + Math.sin(P * 0.32 + Mt) * 0.08),
        (it[Mt * 3 + 1] = yt.y + Math.sin(P * 0.48 + Mt * 1.7) * 0.12),
        (it[Mt * 3 + 2] = yt.z));
    }
    Et.needsUpdate = !0;
  }
  function Me(P) {
    if (((un = 0), !Tn || document.visibilityState === "hidden")) return;
    if (bn && P - ei < 33) {
      un = requestAnimationFrame(Me);
      return;
    }
    let it = vi ? Math.min(0.06, (P - vi) / 1e3) : 1 / 30;
    vi = P;
    ei = P;
    It(it);
    if (approaching) {
      approachStart || (approachStart = P);
      let settle = Math.min(1, (P - approachStart) / 900),
        ease = 1 - Math.pow(1 - settle, 3);
      (_.position.x = approachFromX * (1 - ease)),
        (Sn = approachFromYaw * (1 - ease));
      settle >= 1 && ((approaching = !1), (_.position.x = 0), (Sn = 0));
    }
    if (doorOpening) {
      doorAnimationStart || (doorAnimationStart = P);
      let opening = Math.min(1, (P - doorAnimationStart) / 360);
      doorPivot.rotation.y = (-Math.PI / 2) * (1 - Math.pow(1 - opening, 3));
      if (opening >= 1) {
        doorOpening = !1;
        let next = document.getElementById("letter");
        next &&
          window.scrollTo(0, next.getBoundingClientRect().top + window.scrollY);
      }
    }
    Tt();
    At(P / 1e3);
    if (Rt)
      try {
        Rt.render();
      } catch {
        Rt.dispose();
        Rt = null;
        te = null;
        h.render(p, _);
      }
    else h.render(p, _);
    if (bn && !Gn) {
      it > 0.042 ? (yi += 1) : (yi = Math.max(0, yi - 1));
      if (yi >= 12 && M > 0.8) {
        M = Math.max(0.8, M * 0.84);
        if (te && te.strength > 0.4)
          te.strength = Math.max(0.4, te.strength * 0.84);
        h.setPixelRatio(M);
        R();
        yi = 0;
      }
      un = requestAnimationFrame(Me);
    } else if (doorOpening || approaching) un = requestAnimationFrame(Me);
    else vi = 0;
  }
  function qt() {
    !un &&
      Tn &&
      document.visibilityState !== "hidden" &&
      (un = requestAnimationFrame(Me));
  }
  function dn() {
    (un && cancelAnimationFrame(un), (un = 0));
  }
  function Se() {
    document.visibilityState === "hidden" ? (dn(), ee()) : Tn && qt();
  }
  function attachCanvas() {
    ((e.style.touchAction = "none"),
      e.addEventListener("pointerdown", Ot, { passive: !1 }),
      e.addEventListener("pointermove", Zt, { passive: !1 }),
      e.addEventListener("pointerup", St, { passive: !0 }),
      e.addEventListener("pointercancel", St, { passive: !0 }),
      e.addEventListener("lostpointercapture", St, { passive: !0 }),
      e.addEventListener("webglcontextlost", Mi, !1),
      e.addEventListener("webglcontextrestored", onContextRestored, !1));
  }
  function detachCanvas() {
    (e.removeEventListener("pointerdown", Ot),
      e.removeEventListener("pointermove", Zt),
      e.removeEventListener("pointerup", St),
      e.removeEventListener("pointercancel", St),
      e.removeEventListener("lostpointercapture", St),
      e.removeEventListener("webglcontextlost", Mi),
      e.removeEventListener("webglcontextrestored", onContextRestored));
  }
  let contextLost = !1,
    recovering = !1;
  function Mi(P) {
    (P.preventDefault(),
      (contextLost = !0),
      dn(),
      window.setTimeout(function () {
        contextLost && recoverContext();
      }, 900));
  }
  function onContextRestored() {
    recoverContext();
  }
  function recoverContext() {
    if (recovering) return;
    recovering = !0;
    try {
      detachCanvas();
      try {
        h.dispose();
      } catch {}
      let fresh = e.cloneNode(!1);
      ((fresh.className = e.className),
        e.parentNode && e.parentNode.replaceChild(fresh, e),
        (e = fresh),
        attachCanvas());
      let size = canvasSize();
      ((h = new Lo({
        canvas: e,
        alpha: !1,
        antialias: window.innerWidth >= 700 || f,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: !1,
      })),
        h.setPixelRatio(M),
        (h.outputColorSpace = be),
        h.setSize(size.width, size.height, !1),
        (ft = Math.min(f ? 8 : 4, h.capabilities.getMaxAnisotropy())),
        (Rt = null),
        (te = null));
      if (f)
        try {
          ((Rt = new Oo(h)),
            Rt.addPass(new Bo(p, _)),
            (te = new Rs(
              new Ct(size.width * 0.55, size.height * 0.55),
              0.1,
              0.15,
              0.93,
            )),
            Rt.addPass(te),
            Rt.setPixelRatio(M),
            Rt.setSize(size.width, size.height),
            te.setSize(
              Math.max(220, size.width * 0.55),
              Math.max(320, size.height * 0.55),
            ));
        } catch {
          (Rt && Rt.dispose(), (Rt = null), (te = null));
        }
      ((contextLost = !1), (recovering = !1), R(), qt());
    } catch {
      ((recovering = !1), (contextLost = !1), fn());
    }
  }
  function fn() {
    (dn(),
      (bn = !1),
      window.removeEventListener("resize", R),
      document.removeEventListener("visibilitychange", Se),
      detachCanvas(),
      s.removeEventListener("pointerdown", Xt),
      s.removeEventListener("pointermove", Yt),
      s.removeEventListener("pointerup", ee),
      s.removeEventListener("pointercancel", ee),
      s.removeEventListener("lostpointercapture", ee),
      s.removeEventListener("touchend", stopTouch),
      s.removeEventListener("touchcancel", stopTouch),
      document.removeEventListener("keydown", ae),
      document.removeEventListener("keyup", ie),
      window.removeEventListener("orientationchange", onOrientationChange),
      document.removeEventListener("gift:door-open", openDoor),
      Cr.disconnect(),
      Ls.disconnect(),
      ni.forEach((P) => P.dispose()),
      ni.clear(),
      V.forEach((P) => P.dispose()),
      Rt?.dispose(),
      w.dispose(),
      x.dispose(),
      re.dispose(),
      h.dispose(),
      i.classList.remove("walk-experience--3d"));
  }
  (attachCanvas(),
    s.addEventListener("pointerdown", Xt, { passive: !1 }),
    s.addEventListener("pointermove", Yt, { passive: !1 }),
    s.addEventListener("pointerup", ee, { passive: !0 }),
    s.addEventListener("pointercancel", ee, { passive: !0 }),
    s.addEventListener("lostpointercapture", ee, { passive: !0 }),
    s.addEventListener("touchend", stopTouch, { passive: !0 }),
    s.addEventListener("touchcancel", stopTouch, { passive: !0 }),
    document.addEventListener("keydown", ae),
    document.addEventListener("keyup", ie),
    window.addEventListener("resize", R, { passive: !0 }),
    window.addEventListener("orientationchange", onOrientationChange),
    document.addEventListener("visibilitychange", Se),
    document.addEventListener("gift:door-open", openDoor),
    Cr.observe(i),
    Cr.observe(e),
    Ls.observe(i));
  let wn = !1;
  try {
    wn = localStorage.getItem("mana-free-roam-used") === "1";
  } catch {}
  return (
    (r.hidden = wn),
    (n.hidden = !1),
    i.classList.add("walk-experience--3d"),
    R(),
    Tt(),
    ot(),
    fn
  );
}
export { Wv as mountGallery3D };
