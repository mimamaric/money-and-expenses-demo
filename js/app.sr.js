/* Serbian interface */
function appSr(LANG, DEMO) {
  /* ---------- helpers ---------- */
  const $ = (q, e = document) => e.querySelector(q),
    $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const f0 = (n) => Math.round(n || 0).toLocaleString('sr-Latn-RS'),
    f2 = (n) => (n || 0).toLocaleString('sr-Latn-RS', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const norm = (s) =>
    String(s ?? '')
      .toLowerCase()
      .replace(/đ/g, 'dj')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const nart = (s) =>
    norm(s)
      .replace(/^\[\d+\]\s*/, '')
      .replace(/^\d{4,}\s+/, '')
      .replace(/\s*\(kom\)$|\/kom$| kom$| kg$/, '')
      .trim();
  const pad = (n) => String(n).padStart(2, '0'),
    dstr = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const danas = () => dstr(new Date()),
    sada = () => {
      const d = new Date();
      return dstr(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    };
  const ML = [
    'januar',
    'februar',
    'mart',
    'april',
    'maj',
    'jun',
    'jul',
    'avgust',
    'septembar',
    'oktobar',
    'novembar',
    'decembar',
  ];
  const mIme = (m) => {
      const s = ML[+m.slice(5) - 1];
      return s[0].toUpperCase() + s.slice(1) + ' ' + m.slice(0, 4) + '.';
    },
    mKr = (m) => ML[+m.slice(5) - 1].slice(0, 3);
  const mAdd = (m, k) => {
    const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + k, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  };
  const dIme = (d) => +d.slice(8) + '.' + +d.slice(5, 7) + '.' + d.slice(0, 4) + '.',
    dRaz = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 864e5;
  const mdn = (a) => {
    a = [...a].sort((x, y) => x - y);
    const h = a.length >> 1;
    return a.length ? (a.length % 2 ? a[h] : (a[h - 1] + a[h]) / 2) : 0;
  };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0),
    iznos = (s) => {
      s = String(s ?? '').replace(/\s/g, '');
      if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
      else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
      return parseFloat(s);
    };
  const broj = (s) => {
    s = String(s ?? '').replace(/\s/g, '');
    if (s.includes(','))
      s =
        s.lastIndexOf(',') > s.lastIndexOf('.')
          ? s.replace(/\./g, '').replace(',', '.')
          : s.replace(/,/g, '');
    return parseFloat(s);
  };
  /* ---------- state ---------- */
  const S = {
    mes: {},
    mejl: {},
    sif: {},
    ok: {},
    m: danas().slice(0, 7),
    tab: 'pregled',
    fk: '',
    q: '',
    n: 150,
    aq: '',
    ava: '',
    aod: '',
    ado: '',
    ap: new Set(),
    imp: null,
    ben: null,
    kn: 'Laptop',
    ka: LANG === 'en' ? '85,000' : '85.000',
    kd: '',
    pk: '',
    pg: 0,
  };
  let db = null,
    G = null;
  const sif = (k) => Object.fromEntries(Object.entries(S.sif[k]?.m || {}).filter(([, v]) => v != null));
  const lanac = {};
  const patch = (path, data) =>
    (lanac[path] = (lanac[path] || Promise.resolve()).then(async () => {
      const r = db.doc(path);
      const [c, i] = path.split('/');
      const ima = c === 'mes' ? S.mes[i] : c === 'mejl' ? S.mejl[i] : S.sif[i];
      try {
        ima ? await r.update(data) : await r.set(data);
      } catch (e) {
        poruka('Nije sačuvano: ' + (e.message || e.code) + '. Pokušaj ponovo.');
        throw e;
      }
    }));
  const poruka = (t) => {
    $('#msg').textContent = t;
  };
  let tosT;
  const tost = (t) => {
    const e = $('#tost');
    e.textContent = t;
    clearTimeout(tosT);
    tosT = setTimeout(() => (e.textContent = ''), 7000);
  };
  /* ---------- classification ---------- */
  const obKurs = (o) => (o.r === 'devizni' ? 0 : o.ku) || S.sif.opste?.kurs || 117;
  function gradi() {
    const vr0 = sif('vrste'),
      av0 = sif('artvrste'),
      me = sif('mesta'),
      spoj = (X) => (x) => {
        for (let i = 0; i < 9 && X[x]?.u; i++) x = X[x].u;
        return x;
      },
      rk = spoj(vr0),
      rv = spoj(av0),
      ziv = (X) => Object.fromEntries(Object.entries(X).filter(([, v]) => !v.u)),
      vr = ziv(vr0),
      av = Object.fromEntries(Object.entries(ziv(av0)).map(([k, v]) => [k, { ...v, k: rk(v.k) }])),
      ov = sif('artikli'),
      pra = Object.entries(sif('pravila'))
        .map(([id, p]) => ({ id, r: norm(p.r) + (/ $/.test(p.r) ? ' ' : ''), v: p.v }))
        .filter((p) => p.r)
        .sort((a, b) => b.r.length - a.r.length || (a.id < b.id ? -1 : 1)),
      pro = Object.entries(sif('prodavnice'))
        .sort((a, b) => (b[0][0] === 'r') - (a[0][0] === 'r'))
        .map((x) => x[1]);
    const c1 = {},
      c2 = {};
    const chain = (v) =>
      (c1[v] ??= (() => {
        const x =
          ' ' +
          norm(v)
            .replace(/["'„“”(),]/g, ' ')
            .replace(/ +/g, ' ') +
          ' ';
        const p = pro.find((p) => x.includes(' ' + p.r)),
          o = p
            ? { n: p.n, v: rv(p.v), s: p.s }
            : {
                n: String(v || '')
                  .split(/[,(]/)[0]
                  .trim()
                  .slice(0, 34),
                v: 'ostalo',
              },
          q = me[norm(o.n)];
        return { ...o, b: o.n, ...(q?.n ? { n: q.n } : {}), ...(q?.v ? { v: rv(q.v), s: 1 } : {}) };
      })());
    const art = (ime, v, va) =>
      (c2[ime + '|' + v + '|' + va] ??= (() => {
        const a = nart(ime);
        if (ov[a]) return [rv(ov[a]), 'tvoj izbor'];
        const x = ' ' + a + ' ',
          p = pra.find((p) => x.includes(' ' + p.r) || x.includes('/' + p.r) || x.includes('.' + p.r));
        if (p) return [rv(p.v), 'pravilo', p.id];
        return [
          rv(va) || chain(v).v,
          chain(v).s || (va && !/-ost$|^ostalo$/.test(va)) ? 'prodavnica' : 'pretpostavka',
        ];
      })());
    const T = [],
      L = [];
    const dodaj = (id, t, src) => {
      if (!t) return;
      t = { ...t, id, src };
      {
        const m = t.v && !t.tip && chain(t.v);
        if (m && m.n !== m.b && norm(m.b) === norm(t.v)) {
          t.v0 = t.v;
          t.v = m.n;
        }
      }
      T.push(t);
      if (t.tip || t.hold || t.skip) return;
      const c = chain(t.f || t.v).n;
      (t.l || []).forEach((l, i) => {
        const [va, kako, pi] = l.n
          ? art(l.n, t.f || t.v, l.va)
          : [rv(l.va) || chain(t.f || t.v).v, l.va ? 'upis' : 'pretpostavka'];
        const [za, po] = zaL(t, l),
          k = za && vr.pokloni ? 'pokloni' : rk(l.k) || av[va]?.k || 'ostalo',
          g = za || t.g || t.j || vr[k]?.g === 'jed' ? 3 : vr[k]?.g === 'st' ? 1 : 2;
        L.push({
          d: t.d,
          m: t.d.slice(0, 7),
          v: t.v,
          c,
          a: l.a,
          q: l.q,
          n: l.n,
          va,
          k,
          g,
          kako,
          pi,
          za,
          po,
          t,
          i,
        });
      });
    };
    const um = new Set(
      Object.values(S.mejl)
        .filter((t) => t.um && !t.hold && (!t.skip || t.dup === 'obrisano'))
        .flatMap((t) => t.um),
    );
    for (const [, D] of Object.entries(S.mes))
      for (const [id, t] of Object.entries(D.tx || {})) if (!um.has(id)) dodaj(id, t, 'mes');
    for (const [id, t] of Object.entries(S.mejl)) if (!um.has(id)) dodaj(id, t, 'mejl');
    T.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0));
    G = {
      vr,
      av,
      vr0,
      av0,
      rv,
      rk,
      T,
      L,
      chain,
      art,
      ob: Object.fromEntries(
        Object.entries(sif('obaveze')).map(([k, o]) => [
          k,
          {
            ...o,
            va: rv(o.va),
            ...(o.val === 'EUR' ? { iz: Math.round(o.ev * obKurs(o) * 100) / 100 } : {}),
          },
        ]),
      ),
      rac: sif('racuni'),
      op: S.sif.opste || {},
      prov: sif('provere'),
    };
    G.mes = [...new Set(L.map((l) => l.m))].sort();
    /* places: name -> original names, number of entries, last date; places in use are suggested unless the user decides otherwise */
    const M = {},
      god = dPlus(danas(), -365);
    for (const t of T) {
      if (t.tip || t.hold || t.skip || !t.v) continue;
      const c = chain(t.f || t.v),
        m = (M[c.n] ??= { n: c.n, b: new Map(), br: 0, d: '', zi: 0 });
      m.b.set(norm(c.b), c.b);
      m.br++;
      if (t.d > m.d) m.d = t.d;
      if (t.s !== 'xl' && t.d > god) m.zi = 1;
    }
    for (const [k, q] of Object.entries(me))
      if (q.n || q.p) {
        const n = q.n || q.i;
        if (n) (M[n] ??= { n, b: new Map(), br: 0, d: '', zi: 0 }).b.set(k, q.i || n);
      }
    G.mesta = Object.values(M)
      .map((m) => {
        const q = [...m.b.keys()].map((k) => me[k]).filter(Boolean);
        return {
          ...m,
          b: [...m.b],
          v: q.find((x) => x.v)?.v || '',
          po: q.some((x) => x.x) ? false : q.some((x) => x.p) || m.br > 2 || !!m.zi,
        };
      })
      .sort((a, b) => a.n.localeCompare(b.n, 'sr-Latn'));
    G.ur = sif('uredjaji');
    for (const [id, o] of Object.entries(G.ob))
      if (o.vo) G.ob[id] = { ...o, iz: autoIz(o.vo, autoSled(o.vo)) ?? o.iz };
    $('#mesta').innerHTML = G.mesta
      .filter((m) => m.po)
      .map((m) => `<option value="${esc(m.n)}">`)
      .join('');
  }
  const kN = (k) => G.vr[G.rk(k)]?.n || k,
    vN = (v) => G.av[G.rv(v)]?.n || v;
  /* a place can be renamed in the codebook; bills are still recognised by the original name */
  const imeT = (t) => norm(t.v0 ? t.v0 + ' ' + t.v : t.v);
  /* ---------- forecast ---------- */
  const puni = (m) => {
    const o = [];
    for (let i = 1; i <= 3; i++) {
      const x = mAdd(m, -i);
      if (x >= (G.op.punoOd || '2026-01')) o.push(x);
    }
    return o;
  };
  function prosek(m) {
    const P = puni(m),
      r = {};
    if (!P.length) return r;
    for (const k in G.vr)
      if (G.vr[k].g === 'pr')
        r[k] = mdn(
          P.map((x) =>
            sum(
              G.L.filter((l) => l.m === x && l.k === k && l.g === 2),
              (l) => l.a,
            ),
          ),
        );
    return r;
  }
  const nedelje = (m) => {
    const y = +m.slice(0, 4),
      x = +m.slice(5),
      k = new Date(y, x, 0).getDate(),
      o = [];
    for (let i = 1; i <= k; i++) if (new Date(y, x - 1, i).getDay() === 0) o.push(i);
    return o;
  };
  /* valid from (poc) and valid until (do): month YYYY-MM or date YYYY-MM-DD */
  const vazi = (o, d) =>
    (!o.poc || d.slice(0, o.poc.length) >= o.poc) && (!o.do || d.slice(0, o.do.length) <= o.do);
  const stanjeOb = (o) =>
    o.do && danas().slice(0, o.do.length) > o.do
      ? 'bivsa'
      : o.poc && danas().slice(0, o.poc.length) < o.poc
        ? 'buduca'
        : '';
  const eur = (x) => f2(x) + ' €';
  const obUmesecu = (m) =>
    Object.entries(G.ob)
      .filter(([, o]) => !o.mes || (o.mes === +m.slice(5) && o.pres !== m))
      .flatMap(([id, o]) =>
        o.ned && !o.auto
          ? nedelje(m)
              .flatMap((d) =>
                Array.from({ length: o.ned }, (_, i) => ({
                  ...o,
                  id: id + '-v' + pad(d) + i,
                  baza: id,
                  dan: d,
                })),
              )
              .slice(0, -(o.manje || 0) || undefined)
          : o.ned
            ? nedelje(m).map((d) => ({ id: id + '-n' + pad(d), ...o, dan: d, iz: o.iz * o.ned }))
            : [{ id, ...o }],
      )
      .filter((o) =>
        vazi(o, m + '-' + pad(Math.min(o.dan, new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()))),
      )
      .map((o) => (o.vo ? { ...o, iz: autoIz(o.vo, +m.slice(0, 4)) ?? o.iz } : o));
  const obPo = (x) => {
    const g = x.match(/^(.*)-n\d\d$/),
      o = G.ob[g ? g[1] : x];
    return g && o ? { ...o, iz: o.iz * o.ned } : o;
  };
  function obaveze(m) {
    const tx = G.T.filter((t) => !t.tip && !t.skip && !t.hold && t.d.slice(0, 7) === m).map((t) => ({
        t,
        n: imeT(t),
        a: sum(t.l || [], (l) => l.a),
      })),
      O = obUmesecu(m).map((o) => ({ ...o, tx: null })),
      par = [];
    for (const o of O)
      for (const x of tx) {
        if (x.t.id === 'ob-' + o.id + '-' + m) par.push([-1, o, x]);
        else if (
          !o.za &&
          String(o.kw || o.n)
            .split('|')
            .some((w) => norm(w) && x.n.includes(norm(w))) &&
          !(o.o && x.t.o && o.o !== x.t.o)
        )
          par.push([Math.abs(o.iz - x.a), o, x]);
      }
    par.sort((a, b) => a[0] - b[0]);
    const uz = new Set();
    for (const [, o, x] of par)
      if (!o.tx && !uz.has(x)) {
        o.tx = x;
        uz.add(x);
      }
    const tek = danas().slice(0, 7),
      dn = +danas().slice(8);
    for (const b of new Set(O.filter((o) => o.baza).map((o) => o.baza))) {
      const I = O.filter((o) => o.baza === b).sort((a, b) => a.dan - b.dan),
        X = I.filter((o) => o.tx).map((o) => o.tx);
      I.forEach((o, i) => (o.tx = X[i] || null));
      /* visits planned for the last week stay valid until month end, at most as many as fit in the remaining days */
      const zad = nedelje(m).pop();
      let jos = Math.ceil(((brDana(m) - dn + 1) * (I[0]?.ned || 1)) / 7);
      for (const o of I)
        o.van = !o.tx && (m < tek || (m === tek && o.dan < dn && !(o.dan === zad && jos-- > 0)));
    }
    for (const o of O)
      if (o.mes && !o.tx && !o.auto) {
        if (placeno(o, m)) o.van = 1;
        else Object.assign(o, ostatak(o, m));
      }
    return O.filter((o) => !o.van).sort((a, b) => a.dan - b.dan);
  }
  const grupe = (D) => {
    const g = {},
      o = [];
    for (const x of D) {
      if (!x.baza) {
        o.push(x);
        continue;
      }
      if (g[x.baza]) {
        g[x.baza].br++;
        g[x.baza].iz += x.iz;
      } else o.push((g[x.baza] = { ...x, id: x.baza, br: 1 }));
    }
    return o;
  };
  function prognoza(m) {
    const M = G.L.filter((l) => l.m === m),
      tek = danas().slice(0, 7),
      p = prosek(tek < m ? tek : m),
      ob = obaveze(m);
    const potr = sum(M, (l) => l.a),
      dug = ob.filter((o) => !o.tx),
      vk = {};
    M.forEach((l) => {
      if (l.g === 2) vk[l.k] = (vk[l.k] || 0) + l.a;
    });
    const ost = {};
    for (const k in p) {
      const x = Math.max(0, p[k] - (vk[k] || 0));
      if (x > 0) ost[k] = x;
    }
    const so = sum(
        dug.filter((o) => !o.mes),
        (o) => o.iz,
      ),
      go = sum(
        dug.filter((o) => o.mes),
        (o) => o.iz,
      ),
      va = sum(Object.values(ost), (x) => x);
    return { potr, dug, so, go, va, ost, uk: potr + so + go + va, ob };
  }
  /* ---------- money ---------- */
  const uRsd = (r, ku) => (r.val === 'EUR' ? r.st * (ku || G.op.kurs || 117) : r.st);
  /* nb = a cost the bank had not charged at time nb, so it belongs to the next check */
  /* balance check: c = {d,t,g:{group:{st,pst,pd,pt}}}; an entry with pv belongs to that check whatever its date */
  const PRAG = { devizni: 200 },
    posle = (x, d, t) =>
      x.nb ? x.nb > (t || d) : x.d > d || (x.d === d && (x.h ? x.d + 'T' + x.h : x.t || '') > t);
  const ucinak = (x, p, ku) =>
    x.skip || x.hold
      ? 0
      : x.ev && !x.tip && p === 'devizni' && x.r === p
        ? -x.ev * (ku || G.op.kurs || 117)
        : x.tip === 'p'
          ? (x.u === p ? x.iz : 0) - (x.od === p ? x.iz : 0)
          : (x.r || 'tekuci') !== p
            ? 0
            : x.tip === 'u'
              ? x.iz
              : -sum(x.l || [], (l) => l.a);
  const kojoj = (v, p) => {
    while (G.prov[v]?.g[p]?.z) v = G.prov[v].g[p].z;
    return v;
  };
  const uProveri = (id, p) => {
    const c = G.prov[id],
      g = c.g[p];
    return G.T.filter(
      (x) =>
        ucinak(x, p) &&
        (G.prov[x.pv]?.g[p] ? kojoj(x.pv, p) === id : posle(x, g.pd, g.pt) && !posle(x, c.d, c.t)),
    );
  };
  const razlika = (id, p) => {
    const g = G.prov[id].g[p];
    if (g.z) return 0;
    const r = g.pst + sum(uProveri(id, p), (x) => ucinak(x, p, G.prov[id].ku)) - g.st;
    return Math.abs(r) < (PRAG[p] || 1) ? 0 : Math.round(r * 100) / 100;
  };
  /* explains a difference: u = paid before the balances were entered but recorded later that day, k = automatic bill the bank has not charged yet; at most three entries, latest check only */
  function objasni(id, p) {
    const c = G.prov[id],
      r = razlika(id, p);
    if (!r || Object.values(G.prov).some((x) => x.g[p] && x.t > c.t)) return null;
    const u = (x) => -ucinak(x, p, c.ku),
      K = [
        ...G.T.filter((x) => u(x) > 0 && x.d === c.d && !G.prov[x.pv] && !x.nb && posle(x, c.d, c.t))
          .slice(-12)
          .map((x) => ({ x, a: u(x), v: 'u' })),
        ...uProveri(id, p)
          .filter((x) => x.s === 'ob' && u(x) > 0 && !G.prov[x.pv])
          .slice(-4)
          .map((x) => ({ x, a: -u(x), v: 'k' })),
      ];
    const nadji = (n, i, z, L) => {
      if (!n) return Math.abs(z) < 1 ? L : null;
      for (; i < K.length; i++) {
        const o = nadji(n - 1, i + 1, z - K[i].a, [...L, K[i]]);
        if (o) return o;
      }
      return null;
    };
    return nadji(1, 0, r, []) || nadji(2, 0, r, []) || nadji(3, 0, r, []);
  }
  const provere = () =>
    Object.entries(G.prov)
      .sort((a, b) => (a[1].t < b[1].t ? 1 : -1))
      .map(([id, c]) => ({
        id,
        c,
        g: Object.keys(PO)
          .filter((p) => c.g[p])
          .map((p) => ({ p, r: razlika(id, p), z: c.g[p].z })),
      }));
  /* unresolved checks of an account group, newest first; a new check takes them over */
  const neresene = (p) => {
    const o = [];
    for (const x of provere()) {
      const g = x.g.find((g) => g.p === p);
      if (!g || x.c.g[p].z) continue;
      if (!g.r) break;
      o.push(x);
    }
    return o;
  };
  const otvorene = () => provere().flatMap((x) => x.g.filter((g) => g.r).map((g) => ({ ...x, ...g })));
  const uEur = (p) => {
      const R = Object.values(G.rac).filter((r) => r.p === p);
      return R.length > 0 && R.every((r) => r.val === 'EUR');
    },
    fP = (v, p, ku) => (uEur(p) ? eur(v / (ku || G.op.kurs || 117)) : f2(v) + ' RSD');
  const razTxt = (r, p, ku) =>
    r > 0
      ? `Stvarno stanje je <b>${fP(r, p, ku)} manje</b> nego po upisima. Verovatno neki ${p === 'stednja' ? 'prenos ili trošak' : 'trošak'} nije upisan.`
      : `Stvarno stanje je <b>${fP(-r, p, ku)} veće</b> nego po upisima. Neki priliv nije upisan, ili je neki trošak upisan dvaput ili u većem iznosu.`;
  function novac(ku) {
    const o = {};
    for (const p of Object.keys(PO)) {
      const R = Object.values(G.rac).filter((r) => r.p === p && r.st != null);
      if (!R.length) {
        o[p] = 0;
        o[p + 'D'] = '0';
        continue;
      }
      const d =
          R.map((r) => r.d)
            .sort()
            .pop() || '0',
        t =
          R.map((r) => r.t || '')
            .sort()
            .pop() || '';
      let s = sum(R, (r) => uRsd(r, ku));
      for (const x of G.T) if (x.d <= danas() && !G.prov[x.pv]?.g[p] && posle(x, d, t)) s += ucinak(x, p, ku);
      o[p] = s;
      o[p + 'D'] = d;
    }
    o.uk = o.tekuci + o.kes + o.stednja + o.devizni;
    return o;
  }
  /* upisana(): balances exactly as the user entered them, shown as the balance. novac(): the same plus later entries; used only for the balance check, forecast and purchase check */
  function upisana(ku) {
    const o = { uk: 0 };
    for (const p of Object.keys(PO))
      o.uk += o[p] = sum(
        Object.values(G.rac).filter((r) => r.p === p && r.st != null),
        (r) => uRsd(r, ku),
      );
    return o;
  }
  const zn = (x) => (x < 0 ? '−' : '+');
  const brDana = (m) => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(),
    dPlus = (d, n) => new Date(Date.parse(d + 'T00:00Z') + n * 864e5).toISOString().slice(0, 10),
    dRb = (d) => Math.round((Date.parse(d + 'T00:00Z') - Date.parse(danas() + 'T00:00Z')) / 864e5);
  /* income: {n,iz,mes,dan,svaki,on,st}; svaki = every month starting from mes; st = last month for which the money arrived */
  const prDan = (x, m) => m + '-' + pad(Math.min(x.dan || 31, brDana(m)));
  const prUMes = (x, m) =>
    x.on && (x.svaki ? m >= x.mes : (x.mes || danas().slice(0, 7)) === m) && !(x.st && m <= x.st);
  const prilivi = (m) =>
    Object.entries(G.op.prilivi || {})
      .filter(([, x]) => x && prUMes(x, m) && (prDan(x, m) > danas() || (!x.dan && m >= danas().slice(0, 7))))
      .map(([id, x]) => ({ id, ...x, d: prDan(x, m) }));
  const kasne = () => {
    const m = danas().slice(0, 7);
    return Object.entries(G.op.prilivi || {}).flatMap(([id, x]) =>
      x && x.dan
        ? [mAdd(m, -1), m]
            .filter((k) => prUMes(x, k) && prDan(x, k) <= danas())
            .slice(-1)
            .map((k) => ({ id, ...x, m: k, d: prDan(x, k) }))
        : [],
    );
  };
  function trajanje(sa) {
    const m0 = danas().slice(0, 7),
      out = [];
    let s = novac().uk;
    for (let i = 0; i < 24; i++) {
      const m = mAdd(m0, i),
        p = prognoza(m);
      s -= p.uk - (i ? 0 : p.potr);
      if (sa) s += sum(prilivi(m), (x) => x.iz);
      out.push({ m, s, p });
      if (s < 0 && i > 5) break;
    }
    return out;
  }
  /* ---------- yearly cost reminders ---------- */
  /* gift: za = person (or ng = shared for New Year), po = occasion; without po it is a birthday. Stored with the line, in older entries with the whole receipt */
  const zaL = (t, l) => (l?.za ? [l.za, l.po] : t.za ? [t.za, t.po] : []);
  const pokL = (o, t) =>
    t.tip || t.skip || t.hold
      ? []
      : (t.l || []).filter((l) => {
          const [z, p] = zaL(t, l);
          return zbirna(o) ? z === o.za || p === o.za : z === o.za && !p;
        });
  const odgovara = (o, t) =>
    o.za
      ? pokL(o, t).length > 0
      : !t.tip &&
        !t.skip &&
        !t.hold &&
        String(o.kw || o.n)
          .split('|')
          .some((w) => norm(w) && imeT(t).includes(norm(w))) &&
        ((a) => (o.vo ? a > 8000 : a > o.iz * 0.22 && a < o.iz * 1.7))(sum(t.l || [], (l) => l.a));
  const rok = (o, m) => m + '-' + pad(Math.min(o.dan, brDana(m)));
  const kupljeno = (o, m) =>
    sum(
      G.T.filter((t) => Math.abs(Date.parse(t.d) - Date.parse(rok(o, m))) <= 60 * 864e5 && odgovara(o, t)),
      (t) => sum(pokL(o, t), (l) => l.a),
    );
  const zbirna = (o) => o.za && !o.rg,
    ostatak = (o, m) => {
      const k = zbirna(o) ? kupljeno(o, m) : 0;
      return k ? { ...o, kup: k, plan: o.iz, iz: Math.max(0, o.iz - k) } : o;
    },
    kupTxt = (o) => (o.kup ? ` · kupljeno ${f0(o.kup)} od ${f0(o.plan)}` : '');
  const placeno = (o, m) => {
    const uz = (t) => Math.abs(Date.parse(t.d) - Date.parse(rok(o, m))) <= 60 * 864e5 && odgovara(o, t);
    if (o.za) return kupljeno(o, m) >= o.iz * (o.rg ? 0.5 : 1) ? G.T.find(uz) : undefined;
    return G.T.find(uz);
  };
  function periodi() {
    const y = +danas().slice(0, 4),
      R = [];
    for (const [id, o] of Object.entries(G.ob)) {
      if (!o.mes) continue;
      for (const g of [y - 1, y, y + 1, y + 2]) {
        const m = g + '-' + pad(o.mes),
          d = rok(o, m),
          n = dRb(d);
        if (n < -45 || o.pres === m || !vazi(o, d) || placeno(o, m)) continue;
        R.push({
          id,
          o: ostatak(o.vo ? { ...o, iz: autoIz(o.vo, g) ?? o.iz } : o, m),
          m,
          d,
          n,
          pro: G.T.find(
            (t) => odgovara(o, t) && ((r) => Math.min(r, 12 - r) <= 2)(Math.abs(+t.d.slice(5, 7) - o.mes)),
          ),
        });
        break;
      }
    }
    return R.sort((a, b) => a.n - b.n);
  }
  /* a yearly cost found in the history that has no reminder yet */
  const predlozi = () => {
    const O = Object.values(G.ob).filter((o) => o.mes),
      v = {};
    for (const t of G.T)
      if (
        t.g &&
        !t.tip &&
        !t.skip &&
        !t.hold &&
        !t.bezp &&
        dRb(t.d) > -400 &&
        !v[norm(t.v)] &&
        !O.some((o) => odgovara(o, t) || G.L.some((l) => l.t === t && l.va === o.va))
      )
        v[norm(t.v)] = t;
    return Object.values(v);
  };
  const dnR = (n) => Math.abs(n) + (Math.abs(n) % 10 === 1 && Math.abs(n) % 100 !== 11 ? ' dan' : ' dana'),
    zaKad = (n) =>
      n === -1
        ? 'juče, nije upisano'
        : n < 0
          ? 'pre ' + dnR(n) + ', nije upisano'
          : n === 0
            ? 'danas'
            : n === 1
              ? 'sutra'
              : 'za ' + dnR(n);
  const za1 = (z, p) => {
    const f = (z) => Object.values(G.ob).find((o) => o.za === z),
      o = f(z),
      q = p && f(p);
    return o && (o.ime || o.n) + (q ? ', ' + pril(q) : '');
  };
  const pril = (o) => String(o.ime || o.n).split(',')[0];
  const zaTxt = (t) =>
    [
      ...new Set(
        (t.l || [])
          .map((l) => zaL(t, l))
          .filter((x) => x[0])
          .map((x) => za1(...x))
          .filter(Boolean),
      ),
    ].join('; ');
  /* gift choice: person and occasion in one field, value is za|po */
  const opsPok = (iz, d, prvo) => {
      const O = Object.values(G.ob).filter((o) => o.za && stanjeOb(o) !== 'bivsa'),
        Z = O.filter(zbirna),
        R = O.filter((o) => !zbirna(o)).sort((a, b) => (a.ime || a.n).localeCompare(b.ime || b.n, 'sr-Latn')),
        op = (v, n) => `<option value="${esc(v)}"${v === iz ? ' selected' : ''}>${esc(n)}</option>`,
        bl = (o) =>
          [-1, 0, 1].some(
            (k) =>
              Math.abs(Date.parse(rok(o, +d.slice(0, 4) + k + '-' + pad(o.mes))) - Date.parse(d)) <=
              60 * 864e5,
          ),
        gz = Z.map((o) => [
          bl(o) ? 0 : 2,
          `<optgroup label="${esc(pril(o))}">${op(o.za, o.ime || o.n)}${R.map((x) => op(x.za + '|' + o.za, (x.ime || x.n) + ', ' + pril(o))).join('')}</optgroup>`,
        ]),
        gr = [
          1,
          `<optgroup label="Rođendan">${R.map((x) => op(x.za, (x.ime || x.n) + ', rođendan')).join('')}</optgroup>`,
        ];
      return (
        (prvo || '') +
        op('', 'nije poklon') +
        [...gz, gr]
          .sort((a, b) => a[0] - b[0])
          .map((x) => x[1])
          .join('')
      );
    },
    pokV = (x) => (x[0] ? x.filter(Boolean).join('|') : ''),
    pokP = (v) => {
      const [za, po] = v.split('|');
      return za ? { za, ...(po ? { po } : {}) } : {};
    };
  /* ---------- savings ---------- */
  /* history: salaries carry the flag pl; transfers to and from savings are type p */
  function istStednje() {
    const M = {};
    for (const t of G.T) {
      const m = t.d.slice(0, 7),
        x = t.pl
          ? 'pl'
          : t.tip === 'p' && t.u === 'stednja' && t.od !== 'stednja'
            ? 'na'
            : t.tip === 'p' && t.od === 'stednja' && t.u !== 'stednja'
              ? 'sa'
              : '';
      if (x) (M[m] ??= { pl: 0, na: 0, sa: 0 })[x] += t.iz;
    }
    const k = Object.keys(M).sort(),
      p1 = k.filter((m) => M[m].pl).pop(),
      p0 = k.find((m) => M[m].na && M[m].pl),
      R = k.filter((m) => p0 && m >= p0 && m <= p1),
      g = (f) => sum(R, (m) => M[m][f]),
      god = {};
    for (const m of R) {
      const y = m.slice(0, 4);
      const o = (god[y] ??= { y, pl: 0, na: 0, sa: 0 });
      for (const f in M[m]) o[f] += M[m][f];
    }
    return {
      od: p0,
      do: p1,
      pl: g('pl'),
      na: g('na'),
      sa: g('sa'),
      pct: g('pl') ? g('na') / g('pl') : 0,
      god: Object.values(god),
      plata: mdn(
        k
          .filter((m) => M[m].pl > 5e4)
          .slice(-9)
          .map((m) => M[m].pl),
      ),
    };
  }
  function planStednje(plata) {
    const o = G.op,
      h = istStednje(),
      red = Object.values(o.prilivi || {}).find((x) => x && x.svaki && x.on),
      p = prognoza(mAdd(danas().slice(0, 7), 2));
    const pl = plata || o.stPlata || red?.iz || Math.round(h.plata / 1e3) * 1e3 || 0,
      pct = o.stPct ?? (Math.round(h.pct * 100) || 10),
      mes =
        p.uk -
        sum(
          p.dug.filter((o) => o.mes),
          (o) => o.iz,
        ),
      god =
        sum(
          Object.values(G.ob).filter((o) => o.mes && stanjeOb(o) !== 'bivsa'),
          (o) => o.iz,
        ) / 12;
    const zelja = (pl * pct) / 100,
      ost = pl - mes,
      ods = Math.max(0, Math.floor(Math.min(zelja, ost) / 1e3) * 1e3),
      fond = Math.min(ods, god);
    return { h, red, pl, pct, mes, god, zelja, ost, ods, fond, prava: ods - fond, slob: ost - ods };
  }
  /* ---------- purchase check ---------- */
  const DANA = 500,
    PROZOR = 90;
  function tok() {
    const d0 = danas(),
      n = novac(),
      st = G.op.stOn === false ? 0 : planStednje().ods,
      T = Array.from({ length: DANA }, (_, i) => ({ d: dPlus(d0, i), ob: [], va: 0, pr: [] }));
    for (let i = 0, m = d0.slice(0, 7); T.some((t) => t.d.slice(0, 7) === m); i++, m = mAdd(m, 1)) {
      const p = prognoza(m),
        k = brDana(m),
        s = i ? 1 : +d0.slice(8),
        na = (d) => T[dRb(m + '-' + pad(d))];
      for (let d = s; d <= k; d++) if (na(d)) na(d).va = p.va / (k - s + 1);
      for (const o of p.dug) na(Math.max(s, Math.min(o.dan, k)))?.ob.push(o);
      for (const x of prilivi(m)) T[dRb(x.d)]?.pr.push(x.svaki ? { ...x, st: Math.min(st, x.iz) } : x);
    }
    return { T, o: n.tekuci + n.kes, r: n.stednja + n.devizni };
  }
  /* o = current accounts and cash, r = savings and foreign currency; when o drops below zero it is topped up from r */
  function sim(K, a = 0, kad = 0) {
    let { o, r } = K;
    return K.T.map((t, i) => {
      const st = sum(t.pr, (x) => x.st || 0);
      o += sum(t.pr, (x) => x.iz) - st - t.va - (i === kad ? a : 0);
      r += st;
      for (const b of t.ob)
        if (b.r === 'devizni' || b.r === 'stednja') r -= b.iz;
        else o -= b.iz;
      let x = 0;
      if (r < 0) {
        o += r;
        r = 0;
      }
      if (o < 0 && r > 0) {
        x = Math.min(-o, r);
        o += x;
        r -= x;
      }
      return { d: t.d, o, x, u: o + r };
    });
  }
  function proveraKup(a, d) {
    const K = tok(),
      D = Math.min(Math.max(0, dRb(d)), 365),
      R = G.op.rezerva ?? 30000,
      B = sim(K),
      X = sim(K, a, D),
      plata = K.T.some((t) => t.pr.some((x) => x.svaki));
    const pr = (S, i) => S.slice(i, i + PROZOR),
      mn = (S, k) => Math.min(...S.map((x) => x[k])),
      kraj = (S) => S.findIndex((x) => x.u < 0);
    let doI = K.T.findIndex((t, i) => i > D && t.pr.length);
    const doPlate = doI > 0;
    if (!doPlate) doI = dRb(K.T[D].d.slice(0, 7) + '-' + brDana(K.T[D].d.slice(0, 7))) + 1;
    const P = K.T.slice(0, doI),
      op = P.flatMap((t) => t.ob).filter((o) => o.r !== 'devizni' && o.r !== 'stednja'),
      z = {
        R,
        D,
        B,
        X,
        plata,
        doPlate,
        doD: K.T[doI].d,
        do0: K.T[doI - 1].d,
        ima: K.o,
        ob: op,
        obz: sum(op, (o) => o.iz),
        va: sum(P, (t) => t.va),
        pri: P.flatMap((t) => t.pr),
        b0: kraj(B),
        b1: kraj(X),
        dop: sum(X.slice(0, doI), (x) => x.x) - sum(B.slice(0, doI), (x) => x.x),
      };
    z.st = sum(z.pri, (x) => x.st || 0);
    z.ost = z.ima + sum(z.pri, (x) => x.iz) - z.st - z.obz - z.va - a;
    const w = pr(B, D);
    z.slob = w.some((x) => x.x > 0) ? 0 : Math.max(0, mn(w, 'o') - R);
    if (plata) {
      const dobro = (S, i) => {
        const w = pr(S, i);
        return !w.some((x) => x.x > 0) && mn(w, 'o') >= R;
      };
      if (dobro(X, D)) z.v = 'da';
      else {
        for (let i = D + 1; i < 365 && !z.v; i++)
          if (K.T[i].pr.length && dobro(sim(K, a, i), i)) {
            z.v = 'cekaj';
            z.kad = K.T[i].d;
            z.sta = K.T[i].pr[0].n;
          }
        const w = pr(X, D);
        z.min = mn(w, 'o');
        z.uz = sum(w, (x) => x.x);
        z.moze = mn(w, 'u') >= 0;
        if (!z.v) z.v = z.moze && z.uz > 0 ? 'stednja' : z.moze ? 'tesno' : 'ne';
      }
    } else {
      z.dana = z.b1 < 0 ? 0 : (z.b0 < 0 ? DANA : z.b0) - z.b1;
      z.v =
        a > K.o + K.r || (z.b1 >= 0 && z.b1 - D < 30)
          ? 'ne'
          : z.dana <= 3
            ? 'da'
            : z.b1 < 0 || z.b1 - D >= 60
              ? 'razmisli'
              : 'ne';
    }
    return z;
  }
  /* ---------- automatske obaveze ----------
   pre upisa se obaveze i mesec čitaju sa servera: podaci sačuvani u prozoru mogu da budu stari, pa bi se upisala obaveza po starim uslovima */
  let autoRadi = false;
  async function autoOb() {
    if (autoRadi || !db) return;
    autoRadi = true;
    try {
      for (const m of [mAdd(danas().slice(0, 7), -1), danas().slice(0, 7)])
        for (const o of obaveze(m)) {
          if (!o.auto || o.tx || m < (o.od || '9999')) continue;
          const kraj = new Date(+m.slice(0, 4), +m.slice(5), 0).getDate(),
            d = m + '-' + pad(Math.min(o.dan, kraj)),
            id = 'ob-' + o.id + '-' + m;
          if (d > danas() || (S.mes[m]?.tx && id in S.mes[m].tx)) continue;
          const [so, sm] = await Promise.all([db.doc('sif/obaveze').get(), db.doc('mes/' + m).get()]);
          if ([so, sm].some((x) => x.metadata?.fromCache) || !so.exists) {
            setTimeout(osvezi, 30000);
            return;
          }
          if (
            JSON.stringify(so.data()) !== JSON.stringify(S.sif.obaveze) ||
            (sm.exists && JSON.stringify(sm.data()) !== JSON.stringify(S.mes[m]))
          ) {
            S.sif.obaveze = so.data();
            if (sm.exists) S.mes[m] = sm.data();
            setTimeout(osvezi, 0);
            return;
          }
          await patch('mes/' + m, {
            tx: {
              [id]: {
                d,
                v: o.n,
                l: [{ a: o.iz, va: o.va }],
                s: 'ob',
                t: sada(),
                ...(o.val === 'EUR' ? { ev: o.ev, ku: obKurs(o) } : {}),
                ...(o.r ? { r: o.r } : {}),
                ...(o.pr ? { pr: 1 } : {}),
                ...(o.mes ? { g: 1 } : {}),
              },
            },
          });
        }
    } catch (e) {
    } finally {
      autoRadi = false;
    }
  }
  /* ---------- views ---------- */
  const TAB = [
    ['pregled', 'Pregled'],
    ['kupovina', 'Kupovina'],
    ['troskovi', 'Troškovi'],
    ['artikli', 'Artikli'],
    ['cekame', 'Šta me čeka'],
    ['auto', 'Auto'],
    ['stednja', 'Štednja'],
    ['forecast', 'Forecast'],
    ['novac', 'Novac i obaveze'],
    ['sifarnici', 'Šifarnici'],
  ];
  const ops = (o, s, p = '') =>
    p +
    Object.entries(o)
      .sort((a, b) => a[1].n.localeCompare(b[1].n, 'sr-Latn'))
      .map(([id, x]) => `<option value="${esc(id)}"${id === s ? ' selected' : ''}>${esc(x.n)}</option>`)
      .join('');
  const opsVa = (s) =>
    ops(G.vr, '')
      .match(/value="([^"]+)"/g)
      .map((x) => x.slice(7, -1))
      .map(
        (k) =>
          `<optgroup label="${esc(kN(k))}">${ops(Object.fromEntries(Object.entries(G.av).filter(([, v]) => v.k === k)), s)}</optgroup>`,
      )
      .join('');
  const mnav = () => {
    const t0 = danas().slice(0, 7),
      g0 = +(G.mes[0] || t0).slice(0, 4),
      g1 = +t0.slice(0, 4) + 1,
      g = S.pg || +S.m.slice(0, 4);
    const pik = !S.pk
      ? ''
      : S.pk === 'g'
        ? `<div class="pik" role="dialog" aria-label="Izbor godine"><b>Izaberi godinu</b><div class="gr">${Array.from(
            { length: g1 - g0 + 1 },
            (_, i) => g0 + i,
          )
            .map(
              (y) =>
                `<button data-pgod="${y}" aria-pressed="${y === g}"${y === g1 - 1 ? ' class="sad"' : ''}>${y}.</button>`,
            )
            .join('')}</div></div>`
        : `<div class="pik" role="dialog" aria-label="Izbor meseca"><div class="row sp"><button data-pgk="-1" aria-label="Prethodna godina"${g <= g0 ? ' disabled' : ''}>‹</button><button data-pgg aria-label="Izaberi godinu">${g}. ▾</button><button data-pgk="1" aria-label="Sledeća godina"${g >= g1 ? ' disabled' : ''}>›</button></div><div class="gr">${ML.map(
            (n, i) => {
              const m = g + '-' + pad(i + 1);
              return `<button data-mes="${m}" aria-pressed="${m === S.m}"${m === t0 ? ' class="sad"' : ''}${m < (G.mes[0] || t0) ? ' disabled' : ''}>${n}</button>`;
            },
          ).join('')}</div></div>`;
    return `<div class="mnav"><button class="st" data-m="-1" aria-label="Prethodni mesec">‹</button><h2><button data-pk aria-expanded="${!!S.pk}">${mIme(S.m)} ▾</button></h2><button class="st" data-m="1" aria-label="Sledeći mesec">›</button>${S.m !== t0 ? `<button data-mes="${t0}">Tekući mesec</button>` : ''}${pik}</div>`;
  };
  /* variable amount: the bill has pr; the expense waits for confirmation until pr is null */
  const promOb = (t) => Object.values(G.ob).some((o) => o.pr && odgovara(o, t));
  const ceka = (t) =>
    !t.tip &&
    !t.skip &&
    !t.hold &&
    (!!t.pr || (t.pr === undefined && (t.s === 'ob' || t.s === 'mejl') && promOb(t)));
  /* car: serv = services, reg = registrations by year, cen = last price paid per item, plan = work for years 1 to 8 from the price list, ruc = amounts entered by hand, rast = yearly price growth in %, upoz = garage note with a mileage limit, aku = battery replacements, the first one is the original battery */
  const AU = () => S.sif.auto || {},
    auziv = (o) =>
      Object.entries(o || {})
        .filter(([, v]) => v)
        .map(([id, v]) => ({ id, ...v })),
    autoServ = () => auziv(AU().serv).sort((a, b) => (a.d < b.d ? -1 : 1)),
    autoReg = () => auziv(AU().reg).sort((a, b) => (a.d < b.d ? -1 : 1));
  const autoRastR = () => {
    const R = autoReg().slice(-4);
    return R.length < 2 ? 0 : ((R.at(-1).c / R[0].c) ** (1 / (+R.at(-1).id - +R[0].id)) - 1) * 100;
  };
  const autoPl = (g) => AU().plan?.[((((g - (+AU().d?.slice(0, 4) || g) - 1) % 8) + 8) % 8) + 1];
  const autoGod = (g) => g - +(AU().d?.slice(0, 4) || g),
    autoIme = (g) => {
      const p = autoPl(g),
        k = autoGod(g);
      return p ? (k > 8 ? `${k}. godina, radovi kao za ${p.r.split(' ili ')[0]}` : p.r) : '';
    };
  const autoStav = (g) => {
    const A = AU(),
      p = autoPl(g);
    return p
      ? Object.entries(p.l || {})
          .filter(([k]) => A.cen?.[k])
          .map(([k, q]) => ({
            n: A.cen[k].n,
            q,
            a: A.cen[k].a * q * (1 + (A.rast || 0) / 100) ** Math.max(0, g - A.cen[k].g),
          }))
      : [];
  };
  const autoIz = (v, g) => {
    const A = AU();
    if (v === 's') {
      const x = autoServ().find((x) => +x.d.slice(0, 4) === g);
      if (x) return x.c;
      return A.ruc?.['s' + g] ?? (Math.round(sum(autoStav(g), (x) => x.a)) || undefined);
    }
    if (A.reg?.[g]) return A.reg[g].c;
    const z = autoReg().at(-1);
    return A.ruc?.['r' + g] ?? (z ? Math.round(z.c * (1 + autoRastR() / 100) ** (g - +z.id)) : undefined);
  };
  const autoSled = (v) =>
    (v === 's'
      ? +(autoServ().at(-1)?.d || danas()).slice(0, 4)
      : +(autoReg().at(-1)?.id || danas().slice(0, 4))) + 1;
  const autoKm = () => {
    const L = autoServ().filter((x) => x.km),
      z = L.at(-1),
      p = L.at(-2);
    return z && p ? { z, dan: (z.km - p.km) / ((Date.parse(z.d) - Date.parse(p.d)) / 864e5) } : null;
  };
  const autoUpoz = () => {
    const u = AU().upoz,
      k = autoKm();
    if (!u || u.gotovo) return null;
    return { ...u, d: k && k.dan > 0 ? dPlus(k.z.d, Math.round((u.km - k.z.km) / k.dan)) : '' };
  };
  const mesR = (n) =>
      n +
      (n % 10 === 1 && n % 100 !== 11
        ? ' mesec'
        : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14)
          ? ' meseca'
          : ' meseci'),
    danaI = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const autoAku = () => {
      const A = AU(),
        Z = auziv(A.aku).sort((a, b) => (a.d < b.d ? -1 : 1)),
        z = Z.at(-1);
      if (!z || !A.d) return null;
      const T = Z.map((x, i) => danaI(i ? Z[i - 1].d : A.d, x.d)),
        c = Z.filter((x) => x.c > 0).at(-1),
        od = dPlus(z.d, Math.min(...T));
      return {
        Z,
        T,
        z,
        st: danaI(z.d, danas()),
        od,
        do: dPlus(z.d, Math.max(...T)),
        za: +z.d.slice(0, 4) + 2 + z.d.slice(4),
        c: c
          ? Math.round((c.c * (1 + (A.rast || 0) / 100) ** (+od.slice(0, 4) - +c.d.slice(0, 4))) / 100) * 100
          : 0,
      };
    },
    mesB = (d) => Math.round(d / 30.44);
  const autoTr = () => G.L.filter((l) => G.av[l.va]?.k === 'auto');
  /* device: {n,mo,d,p,c,g,z,na,r,ku,tr}; g = warranty longer than the legal guarantee, z = documents folder, r = words that recognise costs, ku = purchase line, tr = lines added (1) or removed (0) by hand; line = entry id|line number */
  const zakRok = (d) => {
      if (!d) return '';
      const x = String(+d.slice(0, 4) + 2) + d.slice(4, 7);
      return x + '-' + pad(Math.min(+d.slice(8), brDana(x)));
    },
    rokUr = (u) => {
      const z = zakRok(u.d);
      return u.g && u.g > z ? { d: u.g, v: 'garancija' } : z ? { d: z, v: 'zakonski rok' } : null;
    };
  const uRoku = (dana) =>
    Object.entries(G.ur)
      .map(([id, u]) => ({ id, u, k: rokUr(u) }))
      .filter((x) => x.k && x.k.d >= danas() && dRb(x.k.d) <= dana)
      .sort((a, b) => (a.k.d < b.k.d ? -1 : 1));
  const kljuc = (l) => l.t.id + '|' + l.i,
    opisL = (l) => l.n || l.v;
  const trosUr = (id, u = G.ur[id]) => {
    const W = String(u.r || '')
        .split(',')
        .map(norm)
        .filter((w) => w.length > 2),
      O = Object.values(G.ob).filter((o) => id && o.ur === id),
      tr = u.tr || {};
    return G.L.filter((l) => {
      const k = kljuc(l);
      if (k === u.ku || tr[k] === 0) return false;
      if (tr[k] === 1) return true;
      if (u.d && l.d < u.d) return false;
      if (W.length && (l.n || l.t.l.length === 1)) {
        const x = ' ' + norm(opisL(l)).replace(/["'()\/,.:]/g, ' ');
        if (W.some((w) => x.includes(' ' + w))) return true;
      }
      return O.some((o) => odgovara(o, l.t));
    });
  };
  const rokTxt = (k) =>
    k.d < danas()
      ? `${k.v === 'garancija' ? 'garancija je istekla' : 'zakonski rok je istekao'} ${dIme(k.d)}`
      : `${k.v} do ${dIme(k.d)}`;
  const blokRok = (X, dug) =>
    X.length
      ? `<div class="blk"><div class="row sp"><h2>Rokovi za reklamaciju</h2><button class="l" data-sfu>Svi uređaji</button></div>${X.map((x) => `<div class="li"><div>${esc(x.u.n)}<br><span class="mut sm">${x.k.v === 'garancija' ? 'garancija ističe' : 'zakonski rok ističe'} ${dIme(x.k.d)}${dug ? ', kupljeno ' + dIme(x.u.d) + (x.u.p ? ', ' + esc(x.u.p) : '') : ''}</span></div><b>${zaKad(dRb(x.k.d))}</b><button data-ure="${esc(x.id)}">Otvori</button></div>`).join('')}</div>`
      : '';
  const spisakOb = () =>
    `<div class="row sp"><h2>Stalne i godišnje obaveze</h2><button data-ob="">Dodaj</button></div>${((O) => {
      const red = ([id, o]) =>
          `<button class="tx${o.pr && stanjeOb(o) !== 'bivsa' ? ' prom' : ''}" data-ob="${id}"><span>${esc(o.n)}<small>${o.pr ? 'promenljiv iznos · ' : ''}${o.mes ? 'jednom godišnje, ' + ML[o.mes - 1] : o.ned ? o.ned + '× nedeljno po ' + f0(o.iz) + (o.r === 'kes' ? ', keš' : '') : 'svakog ' + o.dan + '. u mesecu' + (o.r === 'kes' ? ', keš' : o.r === 'devizni' ? ', devizni račun' : '')}${o.auto ? ' · upisuje se samo' : o.r === 'kes' ? ' · upisuješ ručno' : ''}${o.val === 'EUR' && o.r !== 'devizni' ? ' · kurs ' + f2(obKurs(o)) : ''}${stanjeOb(o) === 'buduca' ? ' · važi od ' + dOb(o.poc) : ''}${o.do ? ' · važi do ' + dOb(o.do) : ''}</small></span><span class="num">${o.val === 'EUR' ? eur(o.ev) + `<small>${f0(o.iz)} RSD</small>` : f0(o.iz * (o.ned ? (o.ned * 52) / 12 - (o.manje || 0) : 1))}</span></button>`,
        B = O.filter((x) => stanjeOb(x[1]) === 'bivsa');
      return (
        O.filter((x) => stanjeOb(x[1]) !== 'bivsa')
          .map(red)
          .join('') +
        (B.length
          ? `<details style="padding-top:10px"><summary>Obaveze koje više ne važe (${B.length})</summary>${B.map(red).join('')}</details>`
          : '')
      );
    })(Object.entries(G.ob).sort((a, b) => (a[1].mes || 0) - (b[1].mes || 0) || a[1].dan - b[1].dan))}`;
  const zaProveru = () => G.T.filter((t) => !t.tip && (t.hold || ceka(t) || (t.skip && !t.dup)));
  const V = {
    pregled() {
      const p = prognoza(S.m),
        tek = S.m === danas().slice(0, 7),
        mm = [];
      for (let i = 11; i >= 0; i--)
        mm.push(mAdd(tek || S.m > danas().slice(0, 7) ? danas().slice(0, 7) : S.m, -i));
      const Y = mm.map((m) => {
          const x = G.L.filter((l) => l.m === m);
          return {
            m,
            g: [3, 2, 1].map((g) =>
              sum(
                x.filter((l) => l.g === g),
                (l) => l.a,
              ),
            ),
          };
        }),
        uk = Y.map((y) => sum(y.g, (x) => x)),
        so = [...uk].sort((a, b) => b - a),
        kap =
          so[0] > 2.2 * (so[1] || 1) || so[1] > 2.2 * (so[2] || 1)
            ? Math.max(...uk.filter((x) => x <= 2.2 * mdn(uk.filter((x) => x > 0))), 1) * 1.08
            : so[0] || 1;
      const M = G.L.filter((l) => l.m === S.m),
        kk = {};
      M.forEach((l) => {
        (kk[l.k] ??= { k: l.k, a: 0, g: [0, 0, 0, 0] }).a += l.a;
        kk[l.k].g[l.g] += l.a;
      });
      const R = Object.values(kk).sort((a, b) => b.a - a.a),
        mx = R[0]?.a || 1,
        nv = novac(),
        us = upisana(),
        zp = zaProveru(),
        jd = sum(
          M.filter((l) => l.g === 3),
          (l) => l.a,
        ),
        samo = S.m < (G.op.punoOd || '0');
      return (
        `<section class="ploca nd" aria-label="Novac danas"><div class="row sp"><h2>Novac danas</h2><button data-stanja>Upiši stanja</button></div><div class="ndr">${[
          ['tekuci', 'Tekući računi'],
          ['kes', 'Keš'],
          ['stednja', 'Štednja'],
          ['devizni', 'Devizni račun'],
        ]
          .map(([k, n]) => {
            const ima = nv[k + 'D'] > '1';
            return `<div><span class="mut">${n}</span><b class="num">${ima ? f0(us[k]) : '–'}</b><span class="mut sm">${ima ? (uEur(k) ? fP(us[k], k) + '<br>' : '') + 'upisano ' + dIme(nv[k + 'D']) : 'stanje još nije upisano'}</span>${ima && Math.abs(nv[k] - us[k]) >= 0.5 ? `<span class="sm"><i>posle toga</i> <b class="od">${zn(nv[k] - us[k])}${uEur(k) ? fP(Math.abs(nv[k] - us[k]), k) : f0(Math.abs(nv[k] - us[k]))}</b></span>` : ''}</div>`;
          })
          .join(
            '',
          )}<div class="uk"><span class="mut">Ukupno RSD</span><b class="num">${f0(us.uk)}</b><span class="mut sm">zbir upisanih stanja</span></div></div></section>` +
        mnav() +
        `<section class="hero"><div><p class="mut">Potrošeno</p><p class="big">${f0(p.potr)}</p><p style="margin-top:10px">${samo ? 'Za ovaj mesec postoje samo skenirani računi, bez režija.' : tek ? `Do kraja meseca očekujem još <b>${f0(p.uk - p.potr)}</b>, ukupno oko <b>${f0(p.uk)} RSD</b>.` : jd ? `Od toga <b>${f0(jd)}</b> na jednokratne i godišnje troškove.` : 'RSD, bez jednokratnih troškova.'}</p></div>
  <div><div class="leg"><span><i class="g1"></i>Stalni</span><span><i class="g2"></i>Promenljivi</span><span><i class="g3"></i>Jednokratni i godišnji</span></div><div class="cols">${Y.map(
    (y, i) => {
      const z = uk[i] > kap;
      let h = y.g.map((x) => (x / kap) * 82);
      if (z) {
        const o = h[1] + h[2];
        h = [Math.max(4, 82 - o), h[1], h[2]];
      }
      return `<button data-mes="${y.m}" class="${y.m === S.m ? 'on' : ''}" title="${mIme(y.m)}: ${f0(uk[i])} (stalni ${f0(y.g[2])}, promenljivi ${f0(y.g[1])}, jednokratni i godišnji ${f0(y.g[0])})" aria-label="${mIme(y.m)}, ${f0(uk[i])} RSD"><b>${uk[i] ? (z ? '↑' : '') + (uk[i] >= 1e6 ? (uk[i] / 1e6).toFixed(1).replace('.', ',') + 'M' : Math.round(uk[i] / 1e3) + 'k') : ''}</b>${h.map((x, j) => (x > 0.2 ? `<i class="g${3 - j}" style="height:${x}%"></i>` : '')).join('')}</button>`;
    },
  ).join('')}</div><div class="lab">${mm.map((m) => `<span>${mKr(m)}</span>`).join('')}</div></div></section>
  <section class="two"><div class="desk"><div class="rec"><h2 style="margin-bottom:12px">Po vrstama troška</h2>${R.map((r) => `<button class="rl" data-kat="${r.k}"><span><span>${esc(kN(r.k))}</span><span class="num">${f0(r.a)}</span></span><em class="g${r.g.indexOf(Math.max(...r.g))}" style="width:${Math.max(1, (r.a / mx) * 100)}%"></em></button>`).join('') || '<p class="mut">Nema troškova u ovom mesecu.</p>'}<div class="tot"><span>Ukupno</span><span class="num">${f2(p.potr)}</span></div></div></div>
  <div>${tek ? blokRok(uRoku(31)) : ''}${
    tek
      ? ((R) => {
          const B = R.filter((x, i) => i < 2 || x.n <= (x.o.iz >= 20000 ? 90 : 45));
          return B.length
            ? `<div class="blk"><div class="row sp"><h2>Šta me čeka</h2><button class="l" data-go="cekame">Cela godina</button></div>${B.map((x) => `<div class="li"><div>${esc(x.o.n)}<br><span class="mut sm">${dIme(x.d)}, ${x.n <= 45 ? `<b style="color:var(--ink)">${zaKad(x.n)}</b>` : zaKad(x.n)}</span></div><b class="num">${f0(x.o.iz)}</b></div>`).join('')}</div>`
            : '';
        })(periodi())
      : ''
  }${((O) =>
    `<div class="blk"><h2>Za proveru</h2>${zp.length ? `<div class="li"><div>${zp.length} ${zp.length % 10 === 1 && zp.length % 100 !== 11 ? 'stavka čeka' : zp.length % 10 > 1 && zp.length % 10 < 5 && (zp.length < 10 || zp.length > 20) ? 'stavke čekaju' : 'stavki čeka'} tvoju potvrdu</div><button data-go="provera">Pogledaj</button></div>` : ''}${O.slice(
      0,
      5,
    )
      .map(
        (x) =>
          `<div class="li"><div><b>Razlika</b>, ${PO[x.p]}, ${dIme(x.c.d)}<br><span class="mut sm">${x.r > 0 ? 'stvarno stanje je manje nego po upisima' : 'stvarno stanje je veće nego po upisima'}</span></div><b class="num">${fP(Math.abs(x.r), x.p, x.c.ku)}</b><button data-raz="${x.id}">Reši</button></div>`,
      )
      .join(
        '',
      )}${zp.length || O.length ? '' : '<p class="mut">Sve je u redu. Nijedna stavka ne čeka potvrdu i nema razlike u stanjima.</p>'}</div>`)(
    otvorene(),
  )}
  ${((E) => {
    const m = sum(E, (o) => o.ev * (o.ned ? 4 : 1)),
      k = G.op.kurs || 117;
    return tek && m && nv.devizniD > '1' && nv.devizni / k < 2 * m
      ? `<div class="blk"><h2>Devizni račun</h2><p>Na računu je oko <b>${eur(Math.max(0, nv.devizni / k))}</b>, a mesečne obaveze u evrima su <b>${eur(m)}</b>. Kad banka počne da naplaćuje sa tekućeg računa, promeni „Plaća se sa“ kod tih obaveza.</p><button data-go="novac" style="margin-top:8px">Otvori obaveze</button></div>`
      : '';
  })(Object.values(G.ob).filter((o) => o.val === 'EUR' && o.r === 'devizni' && !o.mes && !stanjeOb(o)))}
  ${
    samo || S.m < mAdd(danas().slice(0, 7), -2)
      ? ''
      : `<div class="blk"><h2>${tek ? 'Još nije plaćeno' : S.m > danas().slice(0, 7) ? 'Očekivane obaveze' : 'Bez uplate u ovom mesecu'}</h2>${
          grupe(p.dug)
            .map(
              (o) =>
                `<div class="li${o.pr ? ' prom' : ''}"${o.kup ? ' style="flex-wrap:wrap"' : ''}><div${o.kup ? ' style="flex-basis:60%"' : ''}>${esc(o.n)}<br><span class="mut sm">${o.pr ? 'promenljiv iznos, ' : ''}${o.br ? 'još ' + o.br + (o.br % 10 === 1 && o.br % 100 !== 11 ? ' odlazak' : o.br % 10 > 1 && o.br % 10 < 5 && (o.br < 10 || o.br > 20) ? ' odlaska' : ' odlazaka') + ' do kraja meseca' : o.dan + '. u mesecu'}${kupTxt(o)}</span></div><span class="num">${f0(o.iz)}</span>${S.m <= danas().slice(0, 7) ? `<button data-plati="${o.id}">${o.za ? 'Upiši poklon' : o.r === 'kes' && !o.auto ? 'Upiši' : 'Plaćeno'}</button>${o.kup ? `<button data-pres="${o.id}|${S.m}">To je sve</button>` : ''}` : ''}</div>`,
            )
            .join('') || '<p class="mut">Sve je plaćeno.</p>'
        }</div>`
  }</div></section>`
      );
    },
    troskovi() {
      const q = norm(S.q),
        I = G.T.filter((t) => t.d.slice(0, 7) === S.m && !t.skip && !t.hold),
        L = G.L.filter((l) => l.m === S.m);
      const ok = new Map();
      L.forEach((l) => {
        if (
          (!S.fk || l.k === S.fk) &&
          (!q ||
            norm(
              l.v + ' ' + (l.n || '') + ' ' + vN(l.va) + ' ' + (l.t.o || '') + ' ' + (l.t.n || ''),
            ).includes(q))
        ) {
          ok.set(l.t, [...(ok.get(l.t) || []), l]);
        }
      });
      const cn = [...ok.keys()].filter(ceka).length;
      if (!cn) S.pz = false;
      const R = I.filter((t) =>
          S.pz ? ok.has(t) && ceka(t) : ok.has(t) || (t.tip && !S.fk && (!q || norm(t.v).includes(q))),
        ),
        u = sum([...ok.values()].flat(), (l) => l.a);
      let d = '';
      return (
        mnav() +
        `<div class="f ploca"><label>Vrsta troška<select id="fk"><option value="">Sve</option>${ops(G.vr, S.fk)}</select></label><label>Pretraga<input id="fq" value="${esc(S.q)}" placeholder="npr. gorivo"></label></div><div class="stats"><div><span class="mut">Ukupno</span><b>${f2(u)}</b></div><div><span class="mut">Računa</span><b>${ok.size}</b></div></div>${cn ? `<p class="warn">Obojeni redovi (${cn}) imaju iznos koji treba proveriti. Klikni na red i upiši tačan iznos; boja nestaje kad sačuvaš. <button class="l" data-pz>${S.pz ? 'Prikaži sve' : 'Prikaži samo njih'}</button></p>` : ''}<div class="ploca" style="margin-top:14px">` +
        R.slice(0, S.n)
          .map((t) => {
            let h = '';
            if (t.d !== d) {
              d = t.d;
              h = `<p class="day">${dIme(d)}</p>`;
            }
            if (t.tip)
              return (
                h +
                `<button class="tx" data-tx="${esc(t.id)}"><span>${esc(t.v)}<small>${t.tip === 'p' ? 'Prenos: ' + PO[t.od] + ' → ' + PO[t.u] : 'Priliv'}</small></span><span class="num mut">${t.tip === 'u' && t.iz > 0 ? '+' : ''}${f2(t.iz)}</span></button>`
              );
            const l = ok.get(t),
              ck = ceka(t);
            return (
              h +
              `<button class="tx${ck ? ' prom' : ''}" data-tx="${esc(t.id)}"><span>${esc(t.v)}${t.o ? ' · ' + esc(t.o) : ''}<small>${esc([...new Set(l.map((x) => kN(x.k)))].join(', '))}${l.length > 1 && l[0].n ? ` · ${l.length} artikala` : l[0].n ? ' · ' + esc(l[0].n) : ''}${t.r === 'kes' ? ' · keš' : t.r === 'devizni' ? ' · devizni račun' : ''}${t.ev ? ' · ' + eur(t.ev) : ''}${t.j ? ' · jednokratno' : t.g ? ' · godišnje' : ''}${t.s === 'kal' ? ' · iz kalendara' : t.s === 'mejl' ? ' · iz mejla' : t.s === 'ob' ? ' · automatski' : ''}${zaTxt(t) ? ' · za: ' + esc(zaTxt(t)) : ''}${ck ? ' · proveri iznos' : promOb(t) ? ' · promenljiv iznos' : ''}</small></span><span class="num">${f2(sum(l, (x) => x.a))}</span></button>`
            );
          })
          .join('') +
        (R.length > S.n ? '<p style="padding:16px"><button data-vise>Prikaži još</button></p>' : '') +
        (R.length ? '' : '<p class="mut">Nema troškova za ovaj izbor.</p>') +
        '</div>'
      );
    },
    artikli() {
      const mm = G.mes,
        od = S.aod || mm[0] || S.m,
        DO = S.ado || mm[mm.length - 1] || S.m,
        q = norm(S.aq);
      const B = G.L.filter((l) => l.n && l.m >= od && l.m <= DO),
        br = {};
      B.forEach((l) => (br[l.c] = (br[l.c] || 0) + 1));
      const spr = Object.keys(br).sort((a, b) => br[b] - br[a]),
        pr = S.svep
          ? [...spr].sort((a, b) => a.localeCompare(b, 'sr'))
          : spr.filter((c, i) => i < 12 || S.ap.has(c));
      const tv = q.length > 2 && !S.ava ? Object.keys(G.av).filter((v) => norm(vN(v)).startsWith(q)) : [],
        usko = tv.length && !S.sire;
      const R = B.filter(
        (l) =>
          (!S.ap.size || S.ap.has(l.c)) &&
          (!S.ava || (S.ava[0] === 'k' ? l.k === S.ava.slice(2) : l.va === S.ava.slice(2))) &&
          (!q || (usko ? tv.includes(l.va) : norm(l.n + ' ' + vN(l.va)).includes(q))),
      );
      const A = {};
      R.forEach((l) => {
        const k = nart(l.n);
        const x = (A[k] ??= {
          k,
          n: l.n.replace(/^\[?\d{4,}\]?\s*/, ''),
          va: l.va,
          kako: l.kako,
          a: 0,
          q: 0,
          c: new Set(),
          b: 0,
        });
        x.a += l.a;
        x.q += l.q || 0;
        x.b++;
        x.c.add(l.c);
      });
      const X = Object.values(A).sort((a, b) => b.a - a.a),
        nov = X.filter((x) => x.kako === 'pretpostavka').length;
      return `<h2>Artikli</h2><div class="f ploca"><label>Artikal<input id="aq" value="${esc(S.aq)}" placeholder="npr. jabuke"></label><label>Vrsta<select id="ava"><option value="">Sve vrste</option>${Object.entries(
        G.vr,
      )
        .sort((a, b) => a[1].n.localeCompare(b[1].n, 'sr-Latn'))
        .map(
          ([k, v]) =>
            `<optgroup label="${esc(v.n)}"><option value="k:${k}"${S.ava === 'k:' + k ? ' selected' : ''}>${esc(v.n)} (sve)</option>${Object.entries(
              G.av,
            )
              .filter(([, a]) => a.k === k)
              .map(
                ([i, a]) =>
                  `<option value="a:${i}"${S.ava === 'a:' + i ? ' selected' : ''}>${esc(a.n)}</option>`,
              )
              .join('')}</optgroup>`,
        )
        .join(
          '',
        )}</select></label><label>Od<select id="aod">${mm.map((m) => `<option value="${m}"${m === od ? ' selected' : ''}>${mIme(m)}</option>`).join('')}</select></label><label>Do<select id="ado">${mm.map((m) => `<option value="${m}"${m === DO ? ' selected' : ''}>${mIme(m)}</option>`).join('')}</select></label></div>
  <p class="mut sm" style="margin-bottom:6px">Prodavnice (izaberi jednu ili više)</p><div class="chips">${pr.map((c) => `<button data-pro="${esc(c)}" aria-pressed="${S.ap.has(c)}">${esc(c)}</button>`).join('') || '<span class="mut">Artikli stižu iz CSV fajla sa fiskalnim računima.</span>'}${spr.length > 12 ? `<button class="l" data-svep>${S.svep ? 'Prikaži manje' : 'Sve prodavnice (' + spr.length + ')'}</button>` : ''}</div>
  <div class="stats"><div><span class="mut">Potrošeno</span><b>${f2(sum(R, (l) => l.a))}</b></div><div><span class="mut">Količina</span><b>${sum(R, (l) => l.q || 0).toLocaleString('sr-Latn-RS', { maximumFractionDigits: 2 })}</b></div><div><span class="mut">Kupovina</span><b>${new Set(R.map((l) => l.t.id)).size}</b></div></div>
  ${tv.length ? `<p class="mut">${usko ? 'Prikazana je vrsta ' + esc(tv.map(vN).join(', ')) + '.' : 'Prikazani su svi artikli koji u nazivu imaju traženu reč.'} <button class="l" data-sire>${usko ? 'Traži i u nazivima drugih artikala' : 'Samo ta vrsta'}</button></p>` : ''}
  ${nov ? `<p class="warn">${nov} ${nov === 1 ? 'artikal je razvrstan' : 'artikala je razvrstano'} samo po prodavnici. Izaberi pravu vrstu i važiće ubuduće. <button class="l" data-novi>${S.nov ? 'Prikaži sve' : 'Prikaži samo njih'}</button></p>` : ''}
  ${(S.nov ? X.filter((x) => x.kako === 'pretpostavka') : X)
    .slice(0, S.n)
    .map(
      (x) =>
        `<div class="li art"><div>${esc(x.n)}<br><span class="mut sm">${esc([...x.c].join(', '))} · ${x.b}× · prosečno ${f2(x.q ? x.a / x.q : x.a)}${x.kako === 'pretpostavka' ? ' · proveri vrstu' : ''}</span></div><b class="num">${f2(x.a)}</b><select data-ov="${esc(x.k)}" aria-label="Vrsta za ${esc(x.n)}" style="width:220px">${opsVa(x.va)}</select></div>`,
    )
    .join('')}${X.length > S.n ? '<p style="padding:16px"><button data-vise>Prikaži još</button></p>' : ''}`;
    },
    kupovina() {
      const a = iznos(S.ka),
        ima = a > 0,
        d = S.kd >= danas() ? S.kd : danas(),
        z = proveraKup(ima ? a : 0, d),
        nv = novac(),
        st = nv.tekuciD,
        sta = S.kn.trim() ? esc(S.kn.trim()) : 'Ova kupovina',
        dn = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? ' dan' : ' dana'),
        do_ = (i) => (i < 0 ? 'duže od godinu dana' : 'do ' + dIme(z.X[i].d)),
        K = kasne();
      let nas = '',
        op = '';
      if (ima) {
        if (z.v === 'da' && z.plata) {
          nas = 'Da, uklapa se';
          op = `U naredna tri meseca na tekućem računu i u kešu nikad ne bi imala manje od ${f0(Math.min(...z.X.slice(z.D, z.D + PROZOR).map((x) => x.o)))} RSD.`;
        } else if (z.v === 'cekaj') {
          nas = 'Sačekaj ' + dIme(z.kad);
          op =
            `Tada stiže ${esc(z.sta)} i kupovina se uklapa. ` +
            (!z.moze
              ? 'Ako kupiš ranije, novac neće biti dovoljan za sve obaveze.'
              : z.uz > 0
                ? `Ako kupiš ranije, u naredna tri meseca moraćeš da uzmeš ${f0(z.uz)} RSD iz štednje.`
                : `Ako kupiš ranije, u jednom trenutku ostaje ti samo ${f0(z.min)} RSD, manje od rezerve.`);
        } else if (z.v === 'stednja') {
          nas = 'Samo iz štednje';
          op = `Tekući račun i keš ne pokrivaju sve. U naredna tri meseca trebalo bi da uzmeš ${f0(z.uz)} RSD iz štednje.`;
        } else if (z.v === 'tesno') {
          nas = 'Tesno je';
          op = `Može da se plati, ali u jednom trenutku ostaje ti samo ${f0(z.min)} RSD, manje od rezerve.`;
        } else if (z.v === 'da') {
          nas = 'Možeš, razlika je mala';
          op =
            z.dana > 0
              ? `Novac bi trajao ${dn(z.dana)} kraće. Pazi samo da se male kupovine ne saberu.`
              : 'Ne menja koliko dugo novac traje.';
        } else if (z.v === 'razmisli') {
          nas = 'Samo ako ti je neophodno';
          op =
            `Nema redovnih priliva, pa ovo ide iz rezerve: novac bi trajao ${do_(z.b1)}${z.b0 < 0 ? '' : ` umesto ${do_(z.b0)}, ${dn(z.dana)} kraće`}`.replace(
              /([^.])$/,
              '$1.',
            );
        } else {
          nas = 'Ne uklapa se';
          op = z.plata
            ? 'Posle ove kupovine novac ne bi bio dovoljan za obaveze u naredna tri meseca.'
            : a > nv.uk
              ? `To je više od svega što imaš na računima (${f0(nv.uk)} RSD).`
              : `Nema redovnih priliva, a novac bi trajao samo ${do_(z.b1)}${z.b0 < 0 ? '' : ` umesto ${do_(z.b0)}`}`.replace(
                  /([^.])$/,
                  '$1.',
                );
        }
      } else if (z.plata) {
        nas = f0(z.slob) + ' RSD';
        op = 'Toliko danas možeš vanredno da potrošiš, a da platiš sve obaveze i ne diraš rezervu.';
      } else {
        nas = z.b0 < 0 ? 'Duže od godinu dana' : 'Do ' + dIme(z.B[z.b0].d);
        op =
          'Toliko novac traje bez vanrednih kupovina. Upiši iznos da vidiš koliko bi ga kupovina skratila.';
      }
      const mm = [0, 1, 2, 3, 4]
          .map((i) => mAdd(d.slice(0, 7), i))
          .map((m) => {
            const i = dRb(m + '-' + pad(brDana(m)));
            return [m, z.B[i].u, z.X[i].u];
          }),
        br = (n) =>
          `<td class="num"${n < 0 ? ' style="color:var(--bad);font-weight:700"' : ''}>${n < 0 ? '−' : ''}${f0(Math.abs(n))}</td>`,
        red = (n, x, p = '') =>
          `<div class="li"><div>${n}</div><span class="num">${p}${f0(Math.abs(x))}</span></div>`;
      return `<h2>Mogu li ovo da kupim?</h2><div class="f"><label>Šta<input id="kn" value="${esc(S.kn)}" placeholder="npr. štampač" autocomplete="off"></label><label>Iznos u RSD<input id="ka" inputmode="decimal" value="${esc(S.ka)}" placeholder="npr. 20.000" autocomplete="off"></label><label>Kada<input type="date" id="kd" min="${danas()}" max="${dPlus(danas(), 365)}" value="${d}"></label></div>
  ${K.map((x) => `<p class="warn">${esc(x.n)} je trebalo da stigne ${dIme(x.d)} Dok to ne potvrdiš, ne računam taj novac. <button class="l" data-stiglo="${esc(x.id)}|${x.m}">Stiglo je, upiši stanje</button></p>`).join('')}
  <section class="two" style="margin-top:22px"><div><p class="mut">${ima ? sta + ', ' + f0(a) + ' RSD' : z.plata ? 'Slobodno za vanredne kupovine' : 'Novac traje'}</p><p class="big" style="font-size:clamp(32px,5.5vw,48px)" aria-live="polite">${nas}</p><p style="margin:12px 0 18px">${op}</p>${ima ? `<button data-kupi>Kupila sam, upiši trošak</button>` : ''}
  <div class="blk" style="margin-top:28px"><h2>Ukupan novac na kraju meseca</h2><div class="scroll"><table><thead><tr><th>Mesec</th><th class="num">${ima ? 'Bez kupovine' : 'RSD'}</th>${ima ? '<th class="num">Sa kupovinom</th>' : ''}</tr></thead><tbody>${mm.map(([m, b, x]) => `<tr><td>${mIme(m)}</td>${br(b)}${ima ? br(x) : ''}</tr>`).join('')}</tbody></table></div><p class="mut sm" style="padding-top:8px">Sa štednjom i deviznim računom</p></div></div>
  <div class="desk"><div class="rec"><h2 style="margin-bottom:8px">${z.doPlate ? 'Do priliva ' + dIme(z.doD) : 'Do ' + dIme(z.do0)}</h2>${red('Tekući računi i keš danas', z.ima, z.ima < 0 ? '−' : '')}${z.pri.map((x) => red(esc(x.n) + ', ' + dIme(x.d), x.iz, '+')).join('')}<details><summary class="li" style="cursor:pointer"><span style="flex:1">Obaveze (${z.ob.length}), prikaži</span><span class="num">−${f0(z.obz)}</span></summary>${grupe(
    z.ob,
  )
    .map(
      (o) =>
        `<div class="li sm mut"><div>${esc(o.n)}${o.br > 1 ? ' × ' + o.br : ''}</div><span class="num">${f0(o.iz)}</span></div>`,
    )
    .join(
      '',
    )}</details>${red('Hrana i ostala uobičajena potrošnja', z.va, '−')}${z.st ? red('Na štednju', z.st, '−') : ''}${ima ? red(sta, a, '−') : ''}<div class="tot"><span>${z.ost < 0 ? 'Nedostaje' : 'Ostaje'}</span><span class="num">${f0(Math.abs(z.ost))}</span></div>${z.ost < 0 ? '<p class="mut sm" style="padding-top:8px">Taj deo bi morao da dođe iz štednje ili sa deviznog računa.</p>' : ''}</div></div></section>
  <div class="blk" style="margin-top:28px"><h2>Na osnovu čega računam</h2>${z.plata ? `<div class="li" style="flex-wrap:wrap"><label for="kr" style="flex:1 1 220px">Rezerva na tekućem i u kešu<br><span class="mut sm">Ispod ovog iznosa ne preporučujem kupovinu</span></label><input id="kr" inputmode="decimal" value="${f0(z.R)}" style="width:130px;text-align:right"></div>` : `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 220px">Redovna plata nije uključena<br><span class="mut sm">Kad je dodaš, računam i dan kada stiže</span></div><button data-prpl>Dodaj platu</button></div>`}<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 220px">Stanja računa<br><span class="mut sm">${st > '1' ? 'tekući računi upisani ' + dIme(st) : 'još nisu upisana'}</span></div><button data-stanja>Upiši stanja</button></div></div>`;
    },
    auto() {
      const A = AU();
      if (!A.n) return '<h2>Auto</h2><p class="mut" style="margin-top:12px">Još nema podataka o autu.</p>';
      const Z = autoServ(),
        R = autoReg(),
        gs = autoSled('s'),
        gr = autoSled('r'),
        ob = (v) => Object.values(G.ob).find((o) => o.vo === v),
        dan = (v, g) => {
          const o = ob(v);
          return o?.mes ? rok(o, g + '-' + pad(o.mes)) : '';
        },
        u = autoUpoz(),
        uo = u && Object.entries(G.ob).find(([, o]) => o.n === u.n && stanjeOb(o) !== 'bivsa'),
        K = autoKm(),
        ak = autoAku(),
        ako =
          ak &&
          Object.entries(G.ob).find(
            ([, o]) => o.n === 'Zamena akumulatora' && (o.poc || '') >= ak.z.d && stanjeOb(o) !== 'bivsa',
          ),
        L = autoTr(),
        god = dPlus(danas(), -365),
        g0 = +danas().slice(0, 4),
        GG = [g0 - 2, g0 - 1, g0].filter((g) => L.some((l) => +l.m.slice(0, 4) === g)),
        VR = [...new Set(L.map((l) => l.va))]
          .map((v) => ({
            v,
            a: GG.map((g) =>
              sum(
                L.filter((l) => l.va === v && +l.m.slice(0, 4) === g),
                (l) => l.a,
              ),
            ),
          }))
          .filter((x) => x.a.some((a) => a >= 0.5))
          .sort((a, b) => sum(b.a, (x) => x) - sum(a.a, (x) => x)),
        kurs = G.op.kurs,
        st = (X, uk) =>
          `<details><summary class="sm">Stavke</summary>${X.map((x) => `<div class="li sm"><div>${esc(x.n)}</div><span class="num">${f0(x.a)}</span></div>`).join('')}${uk || ''}</details>`,
        nova = (v, g) => {
          const o = ob(v);
          return o && G.T.find((t) => +t.d.slice(0, 4) >= g && odgovara(o, t));
        },
        ns = nova('s', gs),
        nr = nova('r', gr);
      const kart = (v, g) => {
        const a = autoIz(v, g),
          X = v === 's' ? autoStav(g) : [],
          p = v === 's' && autoPl(g),
          ru = A.ruc?.[v + g];
        return `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 130px"><b>${g}.</b> ${p ? esc(autoIme(g)) : dan(v, g) ? dIme(dan(v, g)) : ''}<br><span class="mut sm">${ru != null ? 'iznos koji si upisala' : p && p.c20 ? `cenovnik iz 2020: ${p.c20} €, ${f0(p.c20 * kurs)} RSD` : v === 'r' ? 'po rastu cena registracije' : ''}</span>${X.length && ru == null ? st(X) : ''}</div><b class="num">${a == null ? '–' : f0(a)}</b><button data-auruc="${v}${g}">Izmeni</button></div>`;
      };
      return `<section class="hero"><div><p class="mut">Sledeći servis</p><p class="big" style="font-size:clamp(30px,5vw,44px)">${f0(autoIz('s', gs))} RSD</p><p style="margin-top:10px">${dan('s', gs) ? dIme(dan('s', gs)) + ', ' : gs + '., '}<b>${esc(autoIme(gs))}</b></p></div><div><div class="stats" style="margin:0 0 10px"><div><span class="mut">Sledeća registracija</span><b>${f0(autoIz('r', gr))}</b><span class="mut sm">${dan('r', gr) ? dIme(dan('r', gr)) : ''}</span></div><div><span class="mut">Auto, poslednjih 12 meseci</span><b>${f0(
        sum(
          L.filter((l) => l.d > god && l.d <= danas()),
          (l) => l.a,
        ),
      )}</b><span class="mut sm">svi troškovi zajedno</span></div></div><p class="mut sm">${esc(A.n)} ${esc(A.mo || '')}${K ? `. Na servisu ${dIme(K.z.d)} imao je ${f0(K.z.km)} km, a godišnje prelaziš oko ${f0(Math.round(K.dan * 3.65) * 100)} km.` : ''}</p></div></section>
  ${u ? `<div class="blk warn"><h2>${esc(u.n)}</h2><p>Servis je ${dIme(u.od)} zapisao: „${esc(u.t)}“. To je najviše do <b>${f0(u.km)} km</b>${u.d ? '' : '.'}${u.d ? `, a po tvojoj dosadašnjoj vožnji oko <b>${dIme(u.d)}</b>` : ''}</p>${uo ? `<p style="margin:6px 0 10px">Očekivani trošak je <b>${f0(uo[1].iz)} RSD</b> i već je u Forecastu.</p>` : '<p class="mut sm" style="margin:6px 0 10px">Ovaj iznos nije u proceni. Kad dobiješ cenu, dodaj je da uđe u Forecast.</p>'}<div class="row">${uo ? `<button data-ob="${esc(uo[0])}">Izmeni iznos</button>` : '<button data-aukoc class="p">Dodaj očekivani trošak</button>'}<button data-augot>Zamenjeno je</button></div></div>` : ''}
  <div class="two" style="margin-top:18px"><div><div class="blk"><div class="row sp"><h2>Servisi</h2><button data-auserv="">Dodaj servis</button></div>${ns ? `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 130px">${esc(ns.v)}<br><span class="mut sm">${dIme(ns.d)} plaćeno, nije upisano ovde</span></div><span class="num">${f0(sum(ns.l, (l) => l.a))}</span><button data-auserv="t:${esc(ns.id)}">Upiši servis</button></div>` : ''}${[
    ...Z,
  ]
    .reverse()
    .map(
      (x) =>
        `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 130px"><b>${dIme(x.d)}</b> ${esc(x.r || '')}<br><span class="mut sm">${[x.km ? f0(x.km) + ' km' : '', x.na].filter(Boolean).map(esc).join(', ')}</span>${x.st?.length ? st(x.st) : ''}</div><b class="num">${f0(x.c)}</b><button data-auserv="${esc(x.id)}">Izmeni</button></div>`,
    )
    .join('')}<div class="li"><div><b>Ukupno</b></div><b class="num">${f0(sum(Z, (x) => x.c))}</b></div></div>
  <div class="blk"><div class="row sp"><h2>Registracije</h2><button data-aureg="">Dodaj registraciju</button></div>${nr ? `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 130px">${esc(nr.v)}<br><span class="mut sm">${dIme(nr.d)} plaćeno, nije upisano ovde</span></div><button data-aureg="t:${nr.d.slice(0, 4)}">Upiši registraciju</button></div>` : ''}${[
    ...R,
  ]
    .reverse()
    .map(
      (x, i, q) =>
        `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 130px"><b>${dIme(x.d)}</b><br><span class="mut sm">${[q[i + 1] && i < q.length - 2 ? ((z) => (z < 0 ? '−' : '+') + Math.abs(z).toFixed(1).replace('.', ',') + '% u odnosu na prethodnu')((x.c / q[i + 1].c - 1) * 100) : '', x.na].filter(Boolean).map(esc).join('. ')}</span></div><b class="num">${f0(x.c)}</b><button data-aureg="${x.id}">Izmeni</button></div>`,
    )
    .join('')}<div class="li"><div><b>Ukupno</b></div><b class="num">${f0(sum(R, (x) => x.c))}</b></div></div>
  ${
    ak
      ? `<div class="blk${danas() >= dPlus(ak.od, -92) ? ' warn' : ''}"><div class="row sp"><h2>Akumulator</h2><button data-auaku="">Dodaj zamenu</button></div><p>Sadašnji je ugrađen ${dIme(ak.z.d)} i star je ${mesR(Math.floor(ak.st / 30.44))}. ${danas() < ak.od ? 'Sledeću zamenu očekuj' : 'Raniji su do sada već bili zamenjeni. Zamenu očekuj'} ${ak.od === ak.do ? 'oko' : 'između'} <b>${dIme(ak.od)}</b>${ak.od === ak.do ? '' : ` i <b>${dIme(ak.do)}</b>`}</p>${danas() <= ak.za ? `<p style="margin-top:6px">${dan('s', gs) && dan('s', gs) <= ak.za ? `Na servisu ${dIme(dan('s', gs))} zatraži proveru akumulatora` : 'Zatraži proveru akumulatora'}, jer zakonski rok za reklamaciju traje do <b>${dIme(ak.za)}</b></p>` : ''}
  ${ako ? `<p style="margin:6px 0 10px">Očekivani trošak je <b>${f0(ako[1].iz)} RSD</b> i već je u planu za ${dIme(rok(ako[1], (ako[1].do || ak.od).slice(0, 4) + '-' + pad(ako[1].mes || 1)))}</p><button data-ob="${esc(ako[0])}">Izmeni iznos</button>` : `<p class="mut sm" style="margin:6px 0 10px">Trošak zamene nije u proceni.</p><button data-aukot class="p">Dodaj očekivani trošak</button>`}
  <div style="margin-top:8px">${ak.Z.map(
    (x, i) =>
      `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 130px"><b>${dIme(x.d)}</b> ${i ? 'prethodni' : 'fabrički'} je trajao ${mesR(mesB(ak.T[i]))}<br><span class="mut sm">${[x.km ? f0(x.km) + ' km' : '', x.na].filter(Boolean).map(esc).join(', ')}</span></div><b class="num">${f0(x.c || 0)}</b><button data-auaku="${esc(x.id)}">Izmeni</button></div>`,
  )
    .reverse()
    .join('')}</div></div>`
      : ''
  }</div>
  <div><div class="blk"><h2>Servisi, procena</h2>${[0, 1, 2, 3].map((i) => kart('s', gs + i)).join('')}<p class="mut sm" style="margin-top:8px">Sadržaj servisa je iz cenovnika proizvođača, a cene sa tvojih poslednjih računa, uz rast od <button class="l" data-aurast>${String(A.rast || 0).replace('.', ',')}% godišnje</button>. Cenovnik ide do osme godine, posle toga raspored kreće ispočetka.</p></div>
  <div class="blk"><h2>Registracija, procena</h2>${[0, 1, 2, 3].map((i) => kart('r', gr + i)).join('')}<p class="mut sm" style="margin-top:8px">Prosečan rast u poslednje tri godine: ${autoRastR().toFixed(1).replace('.', ',')}% godišnje.</p></div>
  ${VR.length ? `<div class="blk"><h2>Koliko auto košta</h2><div class="scroll"><table><thead><tr><th>Vrsta</th>${GG.map((g) => `<th class="num">${g}.</th>`).join('')}</tr></thead><tbody>${VR.map((x) => `<tr><td>${esc(vN(x.v))}</td>${x.a.map((a) => `<td class="num">${a ? f0(a) : '–'}</td>`).join('')}</tr>`).join('')}<tr><td><b>Ukupno</b></td>${GG.map((g, i) => `<td class="num"><b>${f0(sum(VR, (x) => x.a[i]))}</b></td>`).join('')}</tr></tbody></table></div><p class="mut sm" style="margin-top:8px">Iz upisanih troškova.</p></div>` : ''}${/^https:\/\//.test(A.z || '') ? `<p class="ure sif" style="display:block"><a href="${esc(A.z)}" target="_blank" rel="noopener">Računi i cenovnici</a></p>` : ''}</div></div>`;
    },
    stednja() {
      const z = planStednje(),
        h = z.h,
        nv = novac(),
        ima = nv.stednja + nv.devizni,
        cilj = G.op.stCilj || 3,
        treba = cilj * z.mes,
        fali = Math.max(0, treba - ima),
        mj = z.prava > 0 ? Math.ceil(fali / z.prava) : 0,
        pr = (x) => (x * 100).toFixed(0) + '%',
        red = (n, x, p = '', s = '') =>
          `<div class="li"><div>${n}${s ? `<br><span class="mut sm">${s}</span>` : ''}</div><span class="num">${p}${f0(Math.abs(x))}</span></div>`;
      const P = Object.entries(G.ob)
          .filter(([, o]) => o.za)
          .map(([id, o]) => {
            const y = +danas().slice(0, 4),
              d = [y, y + 1].map((g) => rok(o, g + '-' + pad(o.mes))).find((d) => d >= danas()),
              D = G.T.filter((t) => odgovara(o, t)),
              zad = D[0];
            return {
              id,
              o,
              d,
              n: dRb(d),
              zad,
              za: zad
                ? sum(
                    D.filter((t) => dRaz(t.d, zad.d) < 60),
                    (t) => sum(pokL(o, t), (l) => l.a),
                  )
                : 0,
            };
          })
          .sort((a, b) => a.n - b.n),
        pu = sum(P, (x) => x.o.iz);
      return `<section class="two"><div><p class="mut">Od plate od ${f0(z.pl)} RSD odvoji</p><p class="big">${f0(z.ods)}</p><p style="margin:12px 0 4px">${z.ost <= 0 ? 'Ova plata ne pokriva ni uobičajene mesečne troškove, pa nema šta da se odvoji.' : z.zelja > z.ost ? `Ne može ${z.pct}%: posle troškova ostaje samo ${f0(z.ost)} RSD.` : `To je ${z.pct}% plate. Za neplanirano ti ostaje ${f0(z.slob)} RSD mesečno.`}</p>${z.ods > 0 ? `<p style="margin-bottom:4px"><b>${f0(z.fond)}</b> čeka godišnje troškove i poklone, a <b>${f0(z.prava)}</b> je prava štednja.</p>` : ''}${z.red ? '' : '<p class="mut">Redovna plata još nije uključena, pa je ovo plan za prvu narednu platu.</p>'}
  <div class="f"><label>Plata u RSD<input id="stp" inputmode="decimal" value="${f0(z.pl)}"></label><label>Odvajam od plate, %<input id="stc" type="number" min="0" max="90" value="${z.pct}"></label><label>Cilj: meseci rezerve<input id="stm" type="number" min="1" max="24" value="${cilj}"></label></div>
  <div class="row" style="margin-bottom:8px"><button class="p" data-odvoji>Upiši odvajanje</button>${z.red ? '' : '<button data-prpl>Dodaj platu</button>'}</div>
  <div class="row"><input type="checkbox" id="sto"${G.op.stOn === false ? '' : ' checked'}><label for="sto" style="flex:1">Čuvaj ovaj iznos i kad proveravam kupovinu</label></div></div>
  <div class="desk"><div class="rec"><h2 style="margin-bottom:8px">Računica za mesec</h2>${red('Plata', z.pl)}${red('Uobičajen mesec', z.mes, '−', 'obaveze, hrana i ostalo')}${red('Godišnji troškovi i pokloni', z.fond, '−', f0(z.god * 12) + ' godišnje, podeljeno na 12')}${red('Prava štednja', z.prava, '−')}<div class="tot"><span>${z.slob < 0 ? 'Nedostaje' : 'Ostaje'}</span><span class="num">${f0(Math.abs(z.slob))}</span></div></div></div></section>
  <section class="two" style="margin-top:30px"><div class="blk"><h2>Kako si štedela ranije</h2>${h.god.length ? `<div class="scroll"><table><thead><tr><th>Godina</th><th class="num">Plate</th><th class="num">Odvojeno</th><th class="num">Od plate</th><th class="num">Vraćeno</th><th class="num">Ostalo</th></tr></thead><tbody>${h.god.map((g) => `<tr><td>${g.y}.</td><td class="num">${f0(g.pl)}</td><td class="num">${f0(g.na)}</td><td class="num">${g.pl ? pr(g.na / g.pl) : ''}</td><td class="num">${f0(g.sa)}</td><td class="num"><b>${f0(g.na - g.sa)}</b></td></tr>`).join('')}</tbody></table></div><p style="padding-top:12px">Odvajala si ${pr(h.pct)} plate, a ${pr(h.na ? h.sa / h.na : 0)} od toga se vratilo na tekući račun za veće troškove. Zato plan prvo puni deo za godišnje troškove, da prava štednja ostane netaknuta.</p><p class="mut sm" style="padding-top:6px">Period: ${mIme(h.od)} – ${mIme(h.do)} Meseci bez plate se ne računaju.</p>` : '<p class="mut">Nema upisanih plata i prenosa na štednju.</p>'}</div>
  <div class="blk"><h2>Rezerva</h2><p class="mut">Na štednji i deviznom računu</p><p class="big" style="font-size:clamp(28px,4.5vw,40px)">${f0(ima)}</p><p style="padding-top:8px">To pokriva <b>${(ima / z.mes).toFixed(1).replace('.', ',')}</b> uobičajenih meseci. Za ${cilj} treba ${f0(treba)} RSD${fali <= 0 ? ', cilj je ispunjen.' : z.prava > 0 ? `, još ${f0(fali)}. Uz ovaj plan stižeš za ${mj} mes.` : `, još ${f0(fali)}.`}</p></div></section>
  <div class="blk"><div class="row sp"><h2>Pokloni za porodicu</h2><button data-npok>Dodaj osobu</button></div>${P.map((x) => `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 200px"><b>${esc(x.o.ime || x.o.n)}</b><br><span class="mut sm">${dIme(x.d)}, ${zaKad(x.n)}${x.o.rg ? ' · puni ' + (+x.d.slice(0, 4) - x.o.rg) : ''}${x.zad ? ` · poslednji put ${f0(x.za)} (${dIme(x.zad.d)})` : ''}${kupTxt(x.o)}</span></div><b class="num">${f0(x.o.iz)}</b><button data-ob="${esc(x.id)}">Izmeni</button><button data-platig="${esc(x.id)}">Upiši poklon</button></div>`).join('') || '<p class="mut">Još nema nijedne osobe.</p>'}${P.length ? `<div class="li"><div><b>Ukupno godišnje</b><br><span class="mut sm">${f0(pu / 12)} mesečno, uračunato u plan iznad</span></div><b class="num">${f0(pu)}</b></div>` : ''}</div>`;
    },
    cekame() {
      const R = periodi(),
        X = R.filter((x) => x.n <= 365),
        p = R[0],
        uk = sum(X, (x) => x.o.iz),
        b0 = proveraKup(0, danas()).b0,
        kr = b0 < 0 ? null : dPlus(danas(), b0),
        po = kr
          ? sum(
              X.filter((x) => x.d >= kr),
              (x) => x.o.iz,
            )
          : 0,
        P = predlozi(),
        M = [...new Set(R.map((x) => x.m))];
      if (!p)
        return `<h2>Šta me čeka</h2><p style="margin:12px 0">Nema nijednog godišnjeg troška.</p><button data-obg>Dodaj trošak</button>${blokRok(uRoku(92), 1)}`;
      return `<section class="hero"><div><p class="mut">Prvo te čeka</p><p class="big" style="font-size:clamp(30px,5vw,44px)">${esc(p.o.n)}</p><p style="margin-top:10px">${dIme(p.d)}, <b>${zaKad(p.n)}</b>, ${f0(p.o.iz)} RSD</p></div><div><div class="stats" style="margin:0 0 10px"><div><span class="mut">Narednih 12 meseci</span><b>${f0(uk)}</b></div><div><span class="mut">Mesečno za odvajanje</span><b>${f0(uk / 12)}</b></div></div><p class="mut sm">${po > 0 ? `Po sadašnjem planu novac traje do ${dIme(kr)} Posle toga dolazi ${f0(po)} RSD ovih troškova.` : 'Svi ovi troškovi su već uračunati u forecast.'}</p></div></section>${blokRok(uRoku(92), 1)}
  ${M.map((m) => {
    const x = R.filter((x) => x.m === m);
    return `<div class="blk"><div class="row sp" style="border-bottom:1px solid var(--line);padding-bottom:6px"><h2 style="margin:0">${mIme(m)}</h2><span class="num mut">${x.length > 1 ? f0(sum(x, (x) => x.o.iz)) : ''}</span></div>${x.map((x) => `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 200px"><b>${esc(x.o.n)}</b><br><span class="mut sm">${dIme(x.d)}, ${zaKad(x.n)}${x.pro ? ' · prošli put ' + dIme(x.pro.d) : ''}${kupTxt(x.o)}</span></div><b class="num">${f0(x.o.iz)}</b><button data-ob="${esc(x.id)}">Izmeni</button>${x.n <= 31 || x.o.kup ? `<button data-platig="${esc(x.id)}">${x.o.za ? 'Upiši poklon' : 'Plaćeno'}</button>` : ''}${x.o.kup ? `<button data-pres="${esc(x.id)}|${x.m}">To je sve</button>` : x.n <= 0 ? `<button data-pres="${esc(x.id)}|${x.m}">Preskoči</button>` : ''}</div>`).join('')}</div>`;
  }).join('')}
  ${P.length ? `<div class="blk"><h2>Iz istorije, bez podsetnika</h2><p class="mut sm">Označeni su kao godišnji trošak. Dodaj one koji se ponavljaju.</p>${P.map((t) => `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 200px">${esc(t.v)}<br><span class="mut sm">${dIme(t.d)}</span></div><span class="num">${f0(sum(t.l || [], (l) => l.a))}</span><button data-pred="${esc(t.id)}">Dodaj</button><button data-bezp="${esc(t.id)}">Ne treba</button></div>`).join('')}</div>` : ''}
  <button data-obg>Dodaj trošak</button>`;
    },
    forecast() {
      const A = trajanje(false),
        B = trajanje(true),
        pri = Object.entries(G.op.prilivi || {}).filter(([, x]) => x),
        uk = pri.some(([, x]) => x.on),
        X = uk ? B : A,
        ng = X.findIndex((x) => x.s < 0),
        zad = X[ng < 0 ? X.length - 1 : Math.max(0, ng - 1)],
        mx = Math.max(novac().uk, ...X.map((x) => x.s), 1),
        F = X.slice(0, 7),
        pr = prosek(danas().slice(0, 7)),
        P = puni(danas().slice(0, 7));
      return `<section class="hero"><div><p class="mut">${ng < 0 ? 'Novca ima dovoljno' : 'Novac traje do kraja meseca'}</p><p class="big" style="font-size:clamp(32px,5.5vw,48px)">${X[0].s < 0 ? 'Manjak već ovog meseca' : ng < 0 ? 'Bar dve godine' : mIme(zad.m)}</p><p style="margin-top:10px">Ako se troškovi nastave kao u poslednja tri puna meseca i nema novih priliva${uk ? ', osim uključenih ispod' : ''}.</p></div><div>${X.slice(
        0,
        9,
      )
        .map(
          (x) =>
            `<div class="bal"><span>${mKr(x.m)} ${x.m.slice(0, 4)}.</span><span><i style="width:${Math.max(0, (x.s / mx) * 100)}%"></i></span><span class="num ${x.s < 0 ? 'neg' : ''}">${x.s < 0 ? '−' : ''}${f0(Math.abs(x.s))}</span></div>`,
        )
        .join('')}<p class="mut sm">Procena stanja na kraju meseca, RSD</p></div></section>
  <div class="blk"><h2>Očekivani prilivi</h2>${pri.map(([id, x]) => `<div class="li" style="flex-wrap:wrap"><input type="checkbox" id="po-${id}" data-prion="${id}"${x.on ? ' checked' : ''}><label for="po-${id}" style="flex:1 1 200px">${esc(x.n)}<br><span class="mut sm">${x.svaki ? 'svakog ' + x.dan + '. u mesecu, od: ' + mIme(x.mes) : (x.dan ? dIme(prDan(x, x.mes)) : mIme(x.mes)) + (x.on ? '' : ' · uključi kad znaš kada stiže')}${x.st ? ' · stiglo za ' + mIme(x.st) : ''}</span></label><b class="num">${f0(x.iz)}</b><button data-prid="${id}">Izmeni</button></div>`).join('')}<p style="margin-top:12px"><button data-prin>Dodaj priliv</button> <button data-prpl>Dodaj platu</button></p></div>
  <div class="blk"><h2>Očekivani troškovi po mesecima</h2><div class="scroll"><table><thead><tr><th>Mesec</th><th class="num"><i class="dot g1"></i>Stalni</th><th class="num"><i class="dot g2"></i>Promenljivi</th><th class="num"><i class="dot g3"></i>Godišnji i jednokratni</th><th class="num">Ukupno</th></tr></thead><tbody>${F.map(
    (x, i) => {
      const L = G.L.filter((l) => l.m === x.m),
        g = (n) =>
          sum(
            L.filter((l) => l.g === n),
            (l) => l.a,
          );
      return `<tr><td>${mIme(x.m)}</td><td class="num">${f0(g(1) + x.p.so)}</td><td class="num">${f0(g(2) + x.p.va)}</td><td class="num">${f0(g(3) + x.p.go)}</td><td class="num"><b>${f0(x.p.uk)}</b></td></tr>`;
    },
  ).join('')}</tbody></table></div></div>
  <div class="blk"><h2>Uobičajen mesec po vrstama</h2><p class="mut sm">Srednja vrednost za ${P.map((m) =>
    mKr(m),
  )
    .reverse()
    .join(', ')}, bez jednokratnih i godišnjih troškova</p>${Object.entries(pr)
    .filter(([, a]) => a > 0)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([k, a], i, z) =>
        `<div class="rl"><span><span>${esc(kN(k))}</span><span class="num">${f0(a)}</span></span><em class="g2" style="width:${(a / z[0][1]) * 100}%"></em></div>`,
    )
    .join('')}</div>`;
    },
    novac() {
      const nv = novac(),
        us = upisana(),
        R = Object.entries(G.rac).sort((a, b) => a[1].r - b[1].r);
      return `<div class="two"><div><div class="blk"><div class="row sp"><h2>Stanja računa</h2><button data-stanja class="p">Upiši stanja</button></div>${R.map(([, r]) => `<div class="li"><div>${esc(r.n)}<br><span class="mut sm">${r.st == null ? 'stanje još nije upisano' : 'upisano ' + dIme(r.d)}</span></div><b class="num">${r.st == null ? '–' : f2(r.st) + ' ' + r.val}</b></div>`).join('')}<div class="li"><div><b>Ukupno</b><br><span class="mut sm">zbir upisanih stanja, kurs ${G.op.kurs}</span></div><b class="num">${f0(us.uk)} RSD</b></div>${((D) => (D.length ? `<h3 style="margin-top:16px">Upisano posle stanja</h3>${D.map((p) => `<div class="li"><div>${PO[p]}</div><span class="num">${zn(nv[p] - us[p])}${fP(Math.abs(nv[p] - us[p]), p)}</span></div>`).join('')}<p class="mut sm" style="margin-top:8px">Saldo se menja samo kad upišeš novo stanje. Forecast i Kupovina računaju i ove upise.</p>` : ''))(Object.keys(PO).filter((p) => nv[p + 'D'] > '1' && Math.abs(nv[p] - us[p]) >= 0.5))}</div>
  ${((P) =>
    `<div class="blk"><h2>Provere stanja</h2><p class="mut">Svaki put kad upišeš stanja, upoređujem ih sa upisanim troškovima, prilivima i prenosima.</p>${
      P.slice(0, S.svepr ? 200 : 6)
        .map(
          (x) =>
            `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 220px">${dIme(x.c.d)} u ${x.c.t.slice(11, 16)}<br><span class="mut sm">${x.g.map((g) => PO[g.p] + ': ' + (g.r ? 'razlika ' + fP(Math.abs(g.r), g.p, x.c.ku) : g.z ? 'zamenjena novijom proverom' : 'slaže se')).join(' · ')}</span></div><button data-raz="${x.id}">${x.g.some((g) => g.r) ? 'Reši' : 'Pogledaj'}</button></div>`,
        )
        .join('') ||
      '<p class="mut" style="padding-top:8px">Još nema provera. Prva nastaje kad sledeći put upišeš stanja.</p>'
    }${P.length > 6 ? `<button class="l" data-svepr>${S.svepr ? 'Prikaži manje' : 'Prikaži sve'}</button>` : ''}</div>`)(
    provere(),
  )}
  <div class="blk"><h2>Izvoz</h2><p class="mut" style="margin-bottom:10px">Svi troškovi, artikli, šifarnici i stanja u jednom Excel fajlu.</p><button data-izvoz>Preuzmi Excel</button></div></div>
  <div class="blk">${spisakOb()}</div></div>`;
    },
    sifarnici() {
      const q = norm(S.sq || ''),
        sf = S.sf || 'mesta',
        lok = (a, b) => a.localeCompare(b, 'sr-Latn'),
        tr = (p = '') =>
          `<div class="f"><label>Pretraži<input id="sq" value="${esc(S.sq || '')}" placeholder="${p}"></label></div>`,
        jos = (n, k) =>
          n > k
            ? `<p class="mut sm" style="padding-top:10px">Prikazano ${k} od ${n}. Ukucaj reč da nađeš ostale.</p>`
            : n
              ? ''
              : '<p class="mut">Nema ničega za ovu pretragu.</p>',
        spojene = (X, N, d) => {
          const E = Object.entries(X).filter(([, v]) => v.u);
          return E.length
            ? `<details style="margin-top:12px"><summary>Spojene vrste (${E.length})</summary>${E.map(([k, v]) => `<div class="li"><div>${esc(v.n)} <span class="mut">→ ${esc(N(v.u))}</span></div><button ${d}="${esc(k)}">Razdvoji</button></div>`).join('')}</details>`
            : '';
        };
      const D = {
        mesta() {
          const A = G.mesta.filter(
              (m) =>
                (S.sva || m.po || q) && (!q || norm(m.n + ' ' + m.b.map((x) => x[1]).join(' ')).includes(q)),
            ),
            P = A.slice(0, q ? 200 : 60);
          return `<div class="row sp"><h2>Mesta</h2><button data-nme>Dodaj</button></div><p class="mut">Nazivi koji se nude u polju „Mesto ili opis“. Promena naziva važi i za ranije upise, a dva mesta sa istim nazivom postaju jedno.</p>${tr('npr. gorivo')}<div class="chips" style="margin-bottom:8px"><button data-sva="" aria-pressed="${!S.sva}">U ponudi (${G.mesta.filter((m) => m.po).length})</button><button data-sva="1" aria-pressed="${!!S.sva}">Sva mesta (${G.mesta.length})</button></div><div class="sif av me">${P.map(
            (m) =>
              `<div class="li sm3"><div><input data-men="${esc(m.n)}" value="${esc(m.n)}" aria-label="Naziv mesta"><span class="mut sm">${m.br ? `upisa: ${m.br}, poslednji ${dIme(m.d)}` : 'još nije upotrebljeno'}${
                m.b.length > 1 || m.b[0][1] !== m.n
                  ? ` · ranije: ${esc(
                      m.b
                        .map((x) => x[1])
                        .filter((x) => x !== m.n)
                        .join(', '),
                    )} <button class="l sm" data-mer="${esc(m.n)}">Vrati nazive</button>`
                  : ''
              }</span></div><select data-mev="${esc(m.n)}" aria-label="Uobičajena vrsta artikla"><option value="">${((v) => (v && v !== 'ostalo' ? esc(vN(v)) + ' (prodavnica)' : 'bez uobičajene vrste'))(m.v ? '' : G.chain(m.b[0][1]).v)}</option>${opsVa(m.v ? G.rv(m.v) : ' ')}</select><label class="ck" style="flex:none;font-weight:400"><input type="checkbox" data-mep="${esc(m.n)}"${m.po ? ' checked' : ''}> u ponudi</label></div>`,
          ).join('')}</div>${jos(A.length, P.length)}`;
        },
        prod() {
          const E = Object.entries(sif('prodavnice'))
              .filter(([, p]) => !q || norm(p.r + ' ' + p.n + ' ' + vN(p.v)).includes(q))
              .sort((a, b) => lok(a[1].n, b[1].n)),
            P = E.slice(0, q ? 200 : 40);
          return `<h2>Prodavnice sa računa</h2><p class="mut">Kad naziv firme na računu sadrži ovu reč, račun dobija naziv prodavnice, a artikli bez pravila njenu vrstu.</p><form id="fpo" class="f"><label class="s">Reč iz naziva firme<input id="por" required placeholder="npr. lipa"></label><label class="s">Naziv prodavnice<input id="pon" required></label><label>Vrsta artikla<select id="pov">${opsVa('ostalo')}</select></label><button class="p dod">Dodaj</button></form>${tr('npr. iris')}<div class="sif av me">${P.map(([k, p]) => `<div class="li sm3"><div><input data-pon="${esc(k)}" value="${esc(p.n)}" aria-label="Naziv prodavnice"><span class="mut sm">reč: ${esc(p.r)}</span></div><select data-pov="${esc(k)}" aria-label="Vrsta artikla">${opsVa(G.rv(p.v))}</select><button class="l" data-pod="${esc(k)}">Obriši</button></div>`).join('')}</div>${jos(E.length, P.length)}`;
        },
        avr() {
          return `<div class="row sp"><h2>Vrste artikala</h2><button data-nva>Dodaj</button></div><p class="mut" style="margin-bottom:8px">Složene po vrsti troška kojoj pripadaju.</p><div class="sif av">${Object.entries(
            G.av,
          )
            .sort((a, b) => lok(kN(a[1].k), kN(b[1].k)) || lok(a[1].n, b[1].n))
            .map(
              ([k, v]) =>
                `<div class="li"><div><input data-van="${k}" value="${esc(v.n)}" aria-label="Naziv vrste artikla"></div><select data-vak="${k}" aria-label="Vrsta troška">${ops(G.vr, v.k)}</select>${brV('avr', k)}</div>`,
            )
            .join('')}</div>${spojene(G.av0, vN, 'data-sav')}`;
        },
        vrt() {
          return `<div class="row sp"><h2>Vrste troška</h2><button data-nvt>Dodaj</button></div><div class="sif av">${Object.entries(
            G.vr,
          )
            .sort((a, b) => lok(a[1].n, b[1].n))
            .map(
              ([k, v]) =>
                `<div class="li"><div><input data-vtn="${k}" value="${esc(v.n)}" aria-label="Naziv vrste troška"></div><select data-vtg="${k}" aria-label="Grupa">${[
                  ['st', 'Stalni'],
                  ['pr', 'Promenljivi'],
                  ['jed', 'Jednokratni'],
                ]
                  .map(([a, b]) => `<option value="${a}"${v.g === a ? ' selected' : ''}>${b}</option>`)
                  .join('')}</select>${brV('vrt', k)}</div>`,
            )
            .join('')}</div>${spojene(G.vr0, kN, 'data-svt')}`;
        },
        pra() {
          const up = upotreba(),
            E = Object.entries(sif('pravila')).filter(([, p]) => !q || norm(p.r + ' ' + vN(p.v)).includes(q)),
            P = E.slice(0, q ? 200 : 40);
          return `<h2>Pravila prepoznavanja</h2><p class="mut">Kad naziv artikla sadrži reč koja počinje ovako, artikal dobija tu vrstu. Duža reč ima prednost.</p><form id="fpr" class="f"><label class="s">Reč<input id="prr" required placeholder="npr. jabuk"></label><label>Vrsta artikla<select id="prv">${opsVa('')}</select></label><button class="p dod">Dodaj pravilo</button></form>${tr()}${P.map(([id, p]) => `<div class="li"><div>${esc(p.r)} <span class="mut">→ ${esc(vN(p.v))} → ${esc(kN(G.av[G.rv(p.v)]?.k))} · ${up[id]?.size ? 'koristi se, artikala: ' + up[id].size : 'još nije upotrebljeno'}</span></div><button data-dpr="${id}">Obriši</button></div>`).join('')}${jos(E.length, P.length)}`;
        },
        art() {
          const E = Object.entries(sif('artikli'))
              .filter(([k, v]) => !q || norm(k + ' ' + vN(v)).includes(q))
              .sort((a, b) => lok(a[0], b[0])),
            P = E.slice(0, q ? 200 : 40);
          return `<h2>Artikli sa ručno izabranom vrstom</h2><p class="mut">Ovi artikli imaju vrstu koju si izabrala sama, i ona je jača od pravila. Kad obrišeš izbor, ponovo važe pravila, pa mogu da se promene i raniji zbirovi.</p>${tr()}${P.map(([k, v]) => `<div class="li sm3"><div style="flex:1 1 200px">${esc(k)}</div><select data-ov="${esc(k)}" style="flex:0 1 230px;width:auto" aria-label="Vrsta artikla">${opsVa(G.rv(v))}</select><button data-dov="${esc(k)}">Obriši</button></div>`).join('')}${jos(E.length, P.length)}`;
        },
        oso() {
          return `<div class="row sp"><h2>Pokloni</h2><button data-npok>Dodaj osobu</button></div><p class="mut">Osobe i prilike koje se nude u polju „Poklon za“, sa godišnjim planom.</p>${Object.entries(
            G.ob,
          )
            .filter(([, o]) => o.za)
            .sort((a, b) => a[1].mes - b[1].mes || a[1].dan - b[1].dan)
            .map(
              ([id, o]) =>
                `<div class="li"><div>${esc(o.ime || o.n)}<br><span class="mut sm">${zbirna(o) ? 'zajednički plan' : 'rođendan'}, ${o.dan}. ${ML[o.mes - 1]}</span></div><b class="num">${f0(o.iz)}</b><button data-ob="${esc(id)}">Izmeni</button></div>`,
            )
            .join('')}`;
        },
        oba() {
          return spisakOb();
        },
        ure() {
          const U = Object.entries(G.ur).map(([id, u]) => {
              const T = trosUr(id, u);
              return { id, u, k: rokUr(u), T, a: sum(T, (l) => l.a) };
            }),
            va = (x) => x.k && x.k.d >= danas(),
            god = dPlus(danas(), -365),
            br = U.filter(va).length;
          const A = U.filter(
              (x) => (!S.sva || va(x)) && (!q || norm([x.u.n, x.u.mo, x.u.p, x.u.na].join(' ')).includes(q)),
            ).sort((a, b) => (S.sva ? (a.k.d < b.k.d ? -1 : 1) : lok(a.u.n, b.u.n))),
            sve = new Map(U.flatMap((x) => x.T.map((l) => [kljuc(l), l])));
          return `<div class="row sp"><h2>Uređaji</h2><button data-ure="">Dodaj</button></div><p class="mut">Računi i uputstva ostaju u folderima, a ovde su rokovi, cena i ono što uređaj košta posle kupovine.</p><div class="stats"><div><span class="mut">Kupovina</span><b>${f0(sum(U, (x) => x.u.c || 0))}</b></div><div><span class="mut">Potrošni materijal i servis</span><b>${f0(sum([...sve.values()], (l) => l.a))}</b></div><div><span class="mut">Od toga poslednjih 12 meseci</span><b>${f0(
            sum(
              [...sve.values()].filter((l) => l.d > god),
              (l) => l.a,
            ),
          )}</b></div></div>${tr('npr. usisivač')}<div class="chips" style="margin-bottom:8px"><button data-sva="" aria-pressed="${!S.sva}">Svi uređaji (${U.length})</button><button data-sva="1" aria-pressed="${!!S.sva}">Rok još važi (${br})</button></div><div class="sif av me ure">${A.map(({ id, u, k, T, a }) => `<div class="li"><div><b>${esc(u.n)}</b>${u.mo ? ' ' + esc(u.mo) : ''}<span class="mut sm">${[u.d ? dIme(u.d) : 'datum kupovine nije upisan', u.p ? esc(u.p) : '', u.c ? f0(u.c) + ' RSD' : ''].filter(Boolean).join(', ')}</span>${k ? `<span class="sm${k.d < danas() ? ' mut' : ''}" style="display:block">${dRb(k.d) >= 0 && dRb(k.d) <= 31 ? `<b>${rokTxt(k)}, ${zaKad(dRb(k.d))}</b>` : rokTxt(k)}</span>` : ''}${a ? `<span class="mut sm">posle kupovine ${f0(a)}${u.c ? ', ukupno ' + f0(u.c + a) : ''} RSD</span>` : ''}${u.na ? `<span class="mut sm">${esc(u.na)}</span>` : ''}</div>${/^https:\/\//.test(u.z || '') ? `<a href="${esc(u.z)}" target="_blank" rel="noopener">Dokumenti</a>` : ''}<button data-ure="${esc(id)}">Izmeni</button></div>`).join('')}</div>${A.length ? '' : '<p class="mut">' + (U.length ? 'Nema ničega za ovu pretragu.' : 'Još nema uređaja.') + '</p>'}`;
        },
        rac() {
          return `<div class="row sp"><h2>Računi</h2><button data-nrc>Dodaj</button></div><p class="mut">Stanje se menja kroz „Upiši stanja“. Račun koji zatvoriš svedi tamo na nulu.</p><div class="sif av" style="margin-top:8px">${Object.entries(
            G.rac,
          )
            .sort((a, b) => a[1].r - b[1].r)
            .map(
              ([k, r]) =>
                `<div class="li"><div><input data-rcn="${esc(k)}" value="${esc(r.n)}" aria-label="Naziv računa"></div><span class="mut">${PO[r.p]}, ${r.val}</span></div>`,
            )
            .join('')}</div>`;
        },
      };
      return `<div class="chips" style="margin-bottom:14px" role="group" aria-label="Šifarnici">${[
        ['mesta', 'Mesta'],
        ['prod', 'Prodavnice'],
        ['avr', 'Vrste artikala'],
        ['vrt', 'Vrste troška'],
        ['pra', 'Pravila'],
        ['art', 'Artikli'],
        ['oso', 'Pokloni'],
        ['rac', 'Računi'],
        ['oba', 'Obaveze'],
        ['ure', 'Uređaji'],
      ]
        .map(([k, n]) => `<button data-sf="${k}" aria-pressed="${k === sf}">${n}</button>`)
        .join('')}</div><div class="blk">${D[sf]()}</div>`;
    },
    provera() {
      const Z = zaProveru();
      return `<h2>Za proveru</h2><p class="mut">Stavke označene „ne računa se“ ne ulaze u zbirove dok ne odlučiš.</p>${
        Z.map((t) => {
          const a = sum(t.l || [], (l) => l.a);
          return `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 260px">${esc(t.v)} · ${dIme(t.d)}<br><span class="mut sm">${t.skip ? esc(t.n || 'Iznos nije u mejlu') : t.hold ? 'Ne računa se. ' + esc(t.n || '') : esc(t.n || 'Procenjeni iznos ili vrsta')} ${t.l?.length ? '· ' + esc([...new Set(t.l.map((l) => kN(G.av[l.n ? G.art(l.n, t.f || t.v, l.va)[0] : G.rv(l.va)]?.k)))].join(', ')) : ''}</span></div><b class="num">${a ? f2(a) : ''}</b>${t.hold ? `${t.zam ? `<button data-hz="${esc(t.id)}">Zameni raniji upis</button>` : ''}<button data-ha="${esc(t.id)}">Dodaj</button>${a > 0 ? `<button data-hu="${esc(t.id)}">Samo u uređaje</button>` : ''}<button data-hd="${esc(t.id)}">Odbaci</button>` : t.skip ? `<button data-tx="${esc(t.id)}">Upiši iznos</button><button data-hd="${esc(t.id)}">Odbaci</button>` : `<button data-tx="${esc(t.id)}">Izmeni</button><button data-ok="${esc(t.id)}">U redu je</button>`}</div>`;
        }).join('') || '<p>Nema ničega za proveru.</p>'
      }`;
    },
  };
  const PO = { tekuci: 'Tekući računi', kes: 'Keš', stednja: 'Štednja', devizni: 'Devizni račun' };
  let crta = 0;
  function crtaj() {
    if (!G) return;
    $('#nav').innerHTML = TAB.map(
      ([k, n]) => `<button role="tab" data-tab="${k}" aria-selected="${k === S.tab}">${n}</button>`,
    ).join('');
    {
      const nv = $('#nav'),
        s = $('[aria-selected=true]', nv);
      if (s) nv.scrollLeft = s.offsetLeft - nv.offsetLeft - 24;
    }
    const a = document.activeElement,
      id = a?.id && $('#view').contains(a) ? a.id : null,
      s = id && a.selectionStart;
    $('#view').innerHTML = V[S.tab]();
    if (id && $('#' + id)) {
      const e = $('#' + id);
      e.focus();
      try {
        e.setSelectionRange(s, s);
      } catch {}
    }
  }
  const osvezi = () => {
    cancelAnimationFrame(crta);
    crta = requestAnimationFrame(() => {
      if (!['mes', 'mejl', 'sif'].every((k) => S.ok[k])) return;
      gradi();
      if (
        $('#view').contains(document.activeElement) &&
        S.tab === 'sifarnici' &&
        /INPUT/.test(document.activeElement.tagName) &&
        document.activeElement.id !== 'sq'
      )
        return;
      crtaj();
      autoOb();
      const f = dlg.open && $('#fr', dlg);
      if (f) formaRazlika(f.dataset.id);
      else if (S.raz && G.prov[S.raz] && !dlg.open) {
        const x = S.raz;
        S.raz = '';
        formaRazlika(x);
      }
    });
  };
  /* changing tabs resets filters and search; the month stays */
  const idi = (t, f) => {
    if (t !== S.tab || f)
      Object.assign(
        S,
        {
          fk: '',
          q: '',
          aq: '',
          ava: '',
          aod: '',
          ado: '',
          ap: new Set(),
          sq: '',
          pz: false,
          nov: false,
          svep: false,
          sire: false,
          svepr: false,
          pk: '',
          pg: 0,
        },
        f,
      );
    S.tab = t;
    S.n = 150;
    if (location.hash.slice(1) !== t) location.hash = t;
    crtaj();
    scrollTo(0, 0);
  };
  /* ---------- writing entries ---------- */
  const nadji = (id) => G.T.find((t) => t.id === id);
  const upisi = (t, data) =>
    t.src === 'mejl'
      ? patch('mejl/' + t.id, data)
      : patch('mes/' + t.d.slice(0, 7), { tx: { [t.id]: data } });
  const brisi = (t) =>
    t.src === 'mejl'
      ? patch('mejl/' + t.id, { skip: 1, dup: 'obrisano', l: null })
      : patch('mes/' + t.d.slice(0, 7), { tx: { [t.id]: null } });
  const odbaci = (t, z) =>
    t.src === 'mejl' ? patch('mejl/' + t.id, { skip: 1, dup: z }) : upisi(t, { hold: null, skip: 1, dup: z });
  const dOb = (x) => (x.length > 7 ? dIme(x) : mIme(x).toLowerCase());
  const novId = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const dlg = $('#dlg');
  function forma(t, pre) {
    const n = !t,
      vr = S.vrati;
    S.vrati = '';
    t = t || { d: danas(), r: 'tekuci', ...pre };
    const tip = t.tip || 't',
      l = t.l || [],
      vise = l.length > 1 || l[0]?.n;
    dlg.innerHTML = `<form id="fu"><h2>${n ? 'Novi unos' : 'Izmena'}</h2>${
      n && !pre
        ? `<div class="chips" style="margin-top:14px" aria-label="Prečice">${[
            ...Object.values(G.ob)
              .filter((o) => o.r === 'kes' && !o.auto)
              .sort((a, b) => (b.ned || 0) - (a.ned || 0))
              .map((o) => [o.n, o.va, 'kes', o.iz]),
            ['Dostava hrane', 'dostava', 'tekuci'],
            ['Parking', 'parking', 'tekuci'],
            ['Podizanje keša', '', 'prenos'],
          ]
            .map((x) => `<button type="button" data-brzo="${esc(x.join('|'))}">${x[0]}</button>`)
            .join('')}</div>`
        : ''
    }
  <div class="f"><label>Vrsta unosa<select id="utip"${n ? '' : ' disabled'}><option value="t">Trošak</option><option value="u"${tip === 'u' ? ' selected' : ''}>Priliv</option><option value="p"${tip === 'p' ? ' selected' : ''}>Prenos</option></select></label><label class="s">Datum<input type="date" id="ud" value="${t.d}" required></label></div>
  <div class="f"><label class="d">Mesto ili opis<input id="uv" list="mesta" value="${esc(t.v || '')}" required></label>${vise ? '' : `<label class="s"><span id="uil">Iznos u RSD</span><input id="ua" inputmode="decimal" value="${tip !== 't' ? (t.iz ?? '') : t.ev ? String(t.ev).replace('.', ',') : l[0] ? String(l[0].a).replace('.', ',') : ''}" required></label><label class="s" id="uvl">Valuta<select id="uval"><option>RSD</option><option${t.ev ? ' selected' : ''}>EUR</option></select></label><label class="s" id="ukl">Kurs evra<input id="uku" inputmode="decimal" value="${String(t.ku || G.op.kurs).replace('.', ',')}"></label>`}</div><p class="mut sm" id="urs"></p>
  <div class="f" data-za="t">${vise ? '' : `<label>Vrsta artikla<select id="uva">${opsVa(G.rv(l[0]?.va || 'ostalo'))}</select></label>`}<label>Plaćeno sa<select id="ur">${Object.entries(
    PO,
  )
    .map(([k, v]) => `<option value="${k}"${(t.r || 'tekuci') === k ? ' selected' : ''}>${v}</option>`)
    .join(
      '',
    )}</select></label><label>Učestalost<select id="uj"><option value="">Redovno</option><option value="j"${t.j ? ' selected' : ''}>Jednokratno</option><option value="g"${t.g ? ' selected' : ''}>Godišnje</option></select></label>${vise && l.length < 2 ? '' : `<label id="uzl">${vise ? 'Poklon za, ceo račun' : 'Poklon za'}<select id="uz">${((V) => opsPok(V.length > 1 ? '*' : V[0], t.d, V.length > 1 ? '<option value="*" selected>po stavkama</option>' : ''))([...new Set(vise ? l.map((x) => pokV(zaL(t, x))) : [pokV(zaL(t, l[0]))])])}</select></label>`}</div>
  <div class="f" data-za="p"><label>Sa<select id="uod">${Object.entries(PO)
    .map(([k, v]) => `<option value="${k}"${(t.od || 'tekuci') === k ? ' selected' : ''}>${v}</option>`)
    .join('')}</select></label><label>Na<select id="uu">${Object.entries(PO)
    .map(([k, v]) => `<option value="${k}"${(t.u || 'kes') === k ? ' selected' : ''}>${v}</option>`)
    .join('')}</select></label></div>
  ${vise ? l.map((x, i) => `<div class="li" style="flex-wrap:wrap"><div style="flex:1 1 calc(100% - 120px)">${esc(x.n || vN(x.va))}${x.q && x.q !== 1 ? ` <span class="mut">× ${x.q}</span>` : ''}</div><span class="num">${f2(x.a)}</span><select data-li="${i}" style="flex:1 1 200px;width:auto" aria-label="Vrsta artikla">${opsVa(x.n ? G.art(x.n, t.f || t.v, x.va)[0] : G.rv(x.va))}</select><select data-lz="${i}" style="flex:1 1 200px;width:auto" aria-label="Poklon za">${opsPok(pokV(zaL(t, x)), t.d)}</select></div>`).join('') + '<p class="mut sm" style="padding-top:8px">Promena vrste za artikal važi i za buduće kupovine. Poklon važi samo za ovu stavku.</p>' : ''}
  <div class="f"><label class="d">Napomena<input id="un" value="${esc(t.n || '')}"></label></div><div class="row sp"><div>${n ? '' : '<button type="button" data-bris>Obriši</button>'}${n || tip !== 't' ? '' : ((X) => (X.length ? X.map(([id, u]) => `<button type="button" class="l" data-uu="${esc(id)}">${esc(u.n)}</button>`).join('') : ''))(Object.entries(G.ur).filter(([, u]) => u.ku?.split('|')[0] === t.id)) + '<button type="button" class="l" data-uu="">Dodaj u uređaje</button>'}</div><div class="row"><button type="button" data-zatvori>Odustani</button><button class="p">Sačuvaj</button></div></div></form>`;
    const za = () => {
        $$('[data-za]', dlg).forEach((e) => (e.hidden = e.dataset.za !== $('#utip').value));
        if (vise) return;
        const tr = $('#utip').value === 't',
          e = tr && $('#uval').value === 'EUR',
          dv = $('#ur').value === 'devizni';
        $('#uvl').hidden = !tr;
        $('#ukl').hidden = !e || dv;
        $('#uil').textContent = e ? 'Iznos u EUR' : 'Iznos u RSD';
        const v = iznos($('#ua').value) * uK();
        $('#urs').textContent =
          e && v
            ? (dv ? 'Skida se sa deviznog računa. U zbirovima: ' : 'Naplaćeno u dinarima: ') + f2(v) + ' RSD.'
            : '';
      },
      uK = () =>
        $('#ur').value === 'devizni'
          ? (t.r === 'devizni' && t.ku) || G.op.kurs
          : iznos($('#uku').value) || G.op.kurs;
    for (const q of ['#utip', '#uva', '#uval', '#ur'])
      if ($(q))
        $(q).onchange = () => {
          if (q === '#ur' && n && !vise) $('#uval').value = $('#ur').value === 'devizni' ? 'EUR' : 'RSD';
          za();
        };
    if (!vise) ($('#ua').addEventListener('input', za), ($('#uku').oninput = za));
    za();
    if (vise && $('#uz')) {
      $('#uz').onchange = () => {
        const v = $('#uz').value;
        if (v !== '*') $$('[data-lz]', dlg).forEach((s) => (s.value = v));
      };
      $$('[data-lz]', dlg).forEach(
        (s) =>
          (s.onchange = () => {
            const V = new Set($$('[data-lz]', dlg).map((s) => s.value)),
              u = $('#uz');
            if (V.size > 1 && !$('[value="*"]', u))
              u.insertAdjacentHTML('afterbegin', '<option value="*">po stavkama</option>');
            u.value = V.size > 1 ? '*' : [...V][0];
          }),
      );
    }
    /* the item type is suggested by place until the user picks one */
    if (n && !pre && !vise) {
      let sam = 'ostalo';
      $('#uv').onchange = () => {
        const u = $('#uva');
        if (u.value !== sam || $('#utip').value !== 't') return;
        const c = G.chain($('#uv').value),
          b = {};
        if (c.v === 'ostalo') for (const x of G.L) if (x.c === c.n) b[x.va] = (b[x.va] || 0) + 1;
        const v = c.v !== 'ostalo' ? c.v : Object.entries(b).sort((a, b) => b[1] - a[1])[0]?.[0] || 'ostalo';
        u.value = sam = G.av[v] ? v : 'ostalo';
      };
    }
    $$('[data-brzo]', dlg).forEach(
      (b) =>
        (b.onclick = () => {
          const [v, va, r, iz] = b.dataset.brzo.split('|');
          if (iz) $('#ua').value = iz.replace('.', ',');
          $('#uv').value = v;
          if (r === 'prenos') {
            $('#utip').value = 'p';
            $('#uod').value = 'tekuci';
            $('#uu').value = 'kes';
          } else {
            $('#utip').value = 't';
            $('#uva').value = va;
            $('#ur').value = r;
            $('#uval').value = 'RSD';
          }
          za();
          $('#ua').focus();
        }),
    );
    $('[data-zatvori]', dlg).onclick = () => {
      dlg.close();
      if (vr) formaRazlika(vr);
    };
    $$('[data-uu]', dlg).forEach(
      (b) => (b.onclick = () => (b.dataset.uu ? formaUr(b.dataset.uu) : formaUr('', t))),
    );
    const br = $('[data-bris]', dlg);
    if (br)
      br.onclick = () => {
        if (br.dataset.siguran) {
          S.raz = vr;
          brisi(t);
          dlg.close();
        } else {
          br.dataset.siguran = 1;
          br.textContent = 'Potvrdi brisanje';
        }
      };
    $('#fu').onsubmit = async (e) => {
      e.preventDefault();
      const tp = $('#utip').value,
        d = $('#ud').value,
        a = vise ? 0 : iznos($('#ua').value);
      if (!vise && !(Math.abs(a) > 0)) {
        $('#ua').setCustomValidity('Upiši iznos');
        $('#ua').reportValidity();
        $('#ua').oninput = () => $('#ua').setCustomValidity('');
        return;
      }
      let x = {
        d,
        v: ((v) => (t.v0 && v === t.v ? t.v0 : v))($('#uv').value.trim()),
        n: $('#un').value.trim() || null,
        pr: null,
        skip: null,
        hold: null,
      };
      if (tp === 't') {
        const j = $('#uj').value;
        x = {
          ...x,
          r: $('#ur').value,
          j: j === 'j' ? 1 : null,
          g: j === 'g' ? 1 : null,
          ...((p) =>
            vise
              ? t.za
                ? { za: null, po: null }
                : {}
              : p.za || t.za
                ? { za: p.za || null, po: p.po || null }
                : {})(pokP(vise ? '' : $('#uz').value)),
        };
        if (!vise) {
          const e = $('#uval').value === 'EUR';
          x.l = [{ a: e ? Math.round(a * uK() * 100) / 100 : a, va: $('#uva').value }];
          if (e || t.ev) {
            x.ev = e ? a : null;
            x.ku = e ? uK() : null;
          }
        } else {
          const nl = l.map((y) => ({ ...y })),
            ov = {};
          $$('[data-li]', dlg).forEach((s) => {
            const i = +s.dataset.li;
            if (nl[i].n) {
              if (s.value !== G.art(nl[i].n, t.f || t.v, nl[i].va)[0]) ov[nart(nl[i].n)] = s.value;
            } else nl[i].va = s.value;
          });
          $$('[data-lz]', dlg).forEach((s) => {
            const y = nl[+s.dataset.lz];
            delete y.za;
            delete y.po;
            Object.assign(y, pokP(s.value));
          });
          x.l = nl;
          if (Object.keys(ov).length) patch('sif/artikli', { m: ov });
        }
      } else if (tp === 'u') x = { ...x, tip: 'u', iz: a, r: t.r || 'tekuci' };
      else x = { ...x, tip: 'p', iz: a, od: $('#uod').value, u: $('#uu').value };
      S.raz = vr;
      dlg.close();
      if (n)
        await patch('mes/' + d.slice(0, 7), {
          tx: { [novId()]: { ...x, s: 'rucno', t: sada(), ...(t.pv ? { pv: t.pv } : {}) } },
        });
      else if (t.src === 'mes' && d.slice(0, 7) !== t.d.slice(0, 7)) {
        const { id, src, v0, ...st } = t;
        await patch('mes/' + d.slice(0, 7), { tx: { [id]: { ...st, ...x } } });
        await patch('mes/' + t.d.slice(0, 7), { tx: { [id]: null } });
      } else await upisi(t, x);
      if (!vr) {
        S.m = d.slice(0, 7);
        tost(
          (n ? 'Upisano: ' : 'Izmenjeno: ') +
            (x.v || '') +
            ', ' +
            f2(x.iz ?? sum(x.l || [], (l) => l.a)) +
            ' RSD. ' +
            'Saldo ostaje isti dok ne upišeš novo stanje.',
        );
      }
    };
    dlg.showModal();
  }
  function formaOb(id, pre) {
    const o = G.ob[id] || pre || { dan: 1, iz: '', va: 'racun-ost' },
      E = o.val === 'EUR',
      zar = (x) => String(x ?? '').replace('.', ','),
      d1 = (x) => (!x ? '' : x.length > 7 ? x : x + '-01'),
      d2 = (x) => (!x ? '' : x.length > 7 ? x : x + '-' + pad(brDana(x)));
    dlg.innerHTML = `<form id="fo"><h2>${id ? 'Obaveza' : 'Nova obaveza'}</h2><div class="f"><label class="d">Naziv<input id="on" value="${esc(o.n || '')}" required></label><label>Plaća se sa<select id="or">${Object.entries(
      PO,
    )
      .map(([k, v]) => `<option value="${k}"${(o.r || 'tekuci') === k ? ' selected' : ''}>${v}</option>`)
      .join('')}</select></label></div>
  <div class="f"><label class="s">Iznos<input id="oi" inputmode="decimal" value="${zar(E ? o.ev : o.iz)}" required></label><label class="s">Valuta<select id="oval"><option>RSD</option><option${E ? ' selected' : ''}>EUR</option></select></label><label class="s" id="okl">Kurs naplate<input id="oku" inputmode="decimal" value="${zar(o.ku)}" placeholder="npr. ${zar(G.op.kurs)}"></label></div><p class="mut sm" id="ors"></p>
  <div class="f"><label class="s">Dan u mesecu<input id="od" type="number" min="1" max="31" value="${o.dan}" required></label><label>Kada<select id="om"><option value="">Svakog meseca</option>${[1, 2, 3].map((i) => `<option value="n${i}"${o.ned === i ? ' selected' : ''}>${i}× nedeljno (iznos po odlasku)</option>`).join('')}${ML.map((m, i) => `<option value="${i + 1}"${o.mes === i + 1 ? ' selected' : ''}>Jednom godišnje, ${m}</option>`).join('')}</select></label></div>
  <div class="f"><label class="s">Važi od<input type="date" id="opo" value="${d1(o.poc)}"></label><label class="s">Važi do<input type="date" id="odo" value="${d2(o.do)}"></label></div><p class="mut sm">Prazno polje znači da nema početka, odnosno kraja.</p>
  <div class="f"><label>Vrsta artikla<select id="ov">${opsVa(o.va)}</select></label><label>Prepoznaj uplatu po reči<input id="ok" value="${esc(o.kw || '')}" placeholder="npr. telefon"></label></div>
  <label class="ck" style="font-weight:400;margin:6px 0"><input type="checkbox" id="oa"${o.auto ? ' checked' : ''}> Upiši trošak sam na taj dan (za obaveze bez računa)</label><label class="ck" style="font-weight:400;margin:6px 0 14px"><input type="checkbox" id="opr"${o.pr ? ' checked' : ''}> Iznos se menja, označi ga bojom da ga proverim</label>
  <fieldset class="gr" id="kv" hidden style="margin-bottom:14px"><legend><b>Od kada važi izmena?</b></legend><label class="ck" style="font-weight:400;margin:6px 0"><input type="radio" name="kv" value="n" style="width:auto;min-height:0"> Od datuma, ranija podešavanja ostaju u istoriji</label><div class="f" style="margin:0 0 6px 24px"><label class="s">Datum<input type="date" id="kvd" value="${danas()}"></label></div><label class="ck" style="font-weight:400;margin:6px 0"><input type="radio" name="kv" value="i" style="width:auto;min-height:0"> Ispravljam grešku, važi za ceo period</label></fieldset>
  <div class="row sp"><div>${id ? '<button type="button" id="obr">Obriši</button>' : ''}</div><div class="row"><button type="button" data-zatvori>Odustani</button><button class="p">Sačuvaj</button></div></div></form>`;
    let bir = '';
    const eu = () => $('#oval').value === 'EUR',
      dv = () => $('#or').value === 'devizni',
      ku = () => (dv() ? G.op.kurs : iznos($('#oku').value)),
      rad = () => $$('[name=kv]', dlg),
      prom = () => {
        const a = iznos($('#oi').value);
        return [
          $('#or').value !== (o.r || 'tekuci'),
          $('#oval').value !== (o.val || 'RSD'),
          a !== +(E ? o.ev : o.iz),
          eu() && !dv() && (iznos($('#oku').value) || 0) !== (o.ku || 0),
        ];
      },
      za = () => {
        $('#okl').hidden = !eu() || dv();
        $('#oku').required = eu() && !dv();
        const v = iznos($('#oi').value) * ku();
        $('#ors').textContent = !eu()
          ? ''
          : dv()
            ? 'Naplaćuje se u evrima, kurs ti ne treba.' + (v ? ` U zbirovima: oko ${f0(v)} RSD.` : '')
            : v
              ? `Naplaćuje se u dinarima: ${f2(v)} RSD.`
              : 'Upiši kurs po kome je banka naplatila.';
        const p = prom();
        $('#kv').hidden = !id || !p.some(Boolean) || stanjeOb(o) === 'buduca';
        const w = bir || (p[0] ? 'n' : 'i');
        rad().forEach((x) => (x.checked = x.value === w));
        $('#kvd').closest('.f').hidden = w !== 'n';
      };
    if (id && o.vo) {
      $('#oi').readOnly = true;
      $('#oi')
        .closest('.f')
        .insertAdjacentHTML(
          'afterend',
          '<p class="mut sm">Iznos se računa na kartici Auto i menja se tamo.</p>',
        );
    }
    $('#fo').oninput = (e) => {
      if (e.target.name === 'kv') bir = e.target.value;
      if (e.target.id === 'or' && dv()) $('#oval').value = 'EUR';
      za();
    };
    za();
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    if (id)
      $('#obr').onclick = (e) => {
        const b = e.target;
        if (b.dataset.s) {
          patch('sif/obaveze', { m: { [id]: null } });
          dlg.close();
        } else {
          b.dataset.s = 1;
          b.textContent = 'Potvrdi brisanje';
        }
      };
    $('#fo').onsubmit = (e) => {
      e.preventDefault();
      const a = iznos($('#oi').value);
      if (!(a > 0)) {
        $('#oi').focus();
        return;
      }
      if (eu() && !(ku() > 0)) {
        $('#oku').focus();
        return;
      }
      const au = $('#oa').checked,
        po = $('#opo').value,
        kr = $('#odo').value,
        isto = (v, st, f) => (v === f(st) ? st || null : v || null);
      if (po && kr && kr < po) {
        $('#odo').setCustomValidity('Datum „Važi do“ je pre datuma „Važi od“.');
        $('#odo').reportValidity();
        $('#odo').onchange = () => $('#odo').setCustomValidity('');
        return;
      }
      const x = {
        n: $('#on').value.trim(),
        ...(o.za && o.rg && $('#on').value.trim() !== o.n
          ? {
              ime: $('#on')
                .value.trim()
                .replace(/^[^:]*:\s*/, ''),
            }
          : {}),
        iz: eu() ? Math.round(a * ku() * 100) / 100 : a,
        val: eu() ? 'EUR' : null,
        ev: eu() ? a : null,
        ku: eu() && !dv() ? ku() : null,
        dan: +$('#od').value,
        mes: +$('#om').value || null,
        ned: $('#om').value[0] === 'n' ? +$('#om').value[1] : null,
        r: $('#or').value,
        va: $('#ov').value,
        kw: norm($('#ok').value) || norm($('#on').value),
        auto: au,
        od: au ? (o.auto && o.od) || danas().slice(0, 7) : null,
        poc: isto(po, o.poc, d1),
        do: isto(kr, o.do, d2),
        pr: $('#opr').checked ? true : null,
        ...(!id && pre?.ur ? { ur: pre.ur } : {}),
      };
      const d = $('#kvd').value;
      if (!$('#kv').hidden && rad().find((r) => r.checked)?.value === 'n') {
        if (!d || (d2(o.poc) && d <= d1(o.poc))) {
          $('#kvd').setCustomValidity('Izaberi datum posle početka važenja.');
          $('#kvd').reportValidity();
          $('#kvd').onchange = () => $('#kvd').setCustomValidity('');
          return;
        }
        const { id: _, ...st } = S.sif.obaveze.m[id];
        patch('sif/obaveze', {
          m: { [id]: { do: dPlus(d, -1) }, [novId()]: { ...st, ...x, poc: d, pret: id } },
        });
      } else patch('sif/obaveze', { m: { [id || novId()]: x } });
      dlg.close();
    };
    dlg.showModal();
  }
  function formaUr(id, izT, posle) {
    const cist = (x) =>
        String(x || '')
          .replace(/^\[?\d{4,}\]?[\s:-]*/, '')
          .replace(/\/kom$/i, '')
          .trim(),
      LT = (izT?.l || [])
        .map((l, i) => ({ ...l, i }))
        .filter((l) => l.a > 0)
        .sort((a, b) => b.a - a.a),
      st = (l) => ({ n: cist(l.n) || izT.v, c: l.a, ku: izT.id + '|' + l.i }),
      u = G.ur[id] || (izT ? { d: izT.d, p: izT.v, ...(LT[0] ? st(LT[0]) : {}) } : {}),
      nov = !G.ur[id];
    let ku = u.ku || '',
      tr = { ...(u.tr || {}) },
      tz = '';
    const uid = nov ? '' : id,
      polja = () => ({ ku, tr, r: $('#urr').value }),
      red = (k) => {
        const [t, i] = k.split('|'),
          x = nadji(t),
          l = x?.l?.[i];
        return l ? { d: x.d, v: x.v, n: l.n, a: l.a } : null;
      },
      bz = (x) => String(x ?? '').replace('.', ',');
    dlg.innerHTML = `<form id="fur"><h2>${nov ? 'Nov uređaj' : 'Uređaj'}</h2>${LT.length > 1 ? `<div class="f"><label class="d">Stavka sa računa<select id="urs">${LT.map((l, i) => `<option value="${i}">${esc(cist(l.n) || vN(l.va))}, ${f2(l.a)}</option>`).join('')}</select></label></div>` : ''}<div class="f"><label class="d">Naziv<input id="urn" value="${esc(u.n || '')}" required></label><label>Model<input id="urm" value="${esc(u.mo || '')}"></label></div>
  <div class="f"><label class="s">Kupljeno<input type="date" id="urd" value="${esc(u.d || '')}"></label><label>Prodavnica<input id="urp" value="${esc(u.p || '')}"></label><label class="s">Cena u RSD<input id="urc" inputmode="decimal" value="${bz(u.c)}"></label><label class="s">Garancija do<input type="date" id="urg" value="${esc(u.g || '')}"></label></div><p class="mut sm">Zakonski rok od dve godine se računa sam. Datum garancije upiši samo ako je duža.</p>
  <div class="f"><label class="d">Link do foldera sa dokumentima<input id="urz" type="url" pattern="https://.*" title="Adresa počinje sa https://" value="${esc(u.z || '')}"></label><label class="d">Napomena<input id="una" value="${esc(u.na || '')}"></label></div>
  <h3 style="margin-top:14px">Troškovi posle kupovine</h3><div class="f"><label class="d">Prepoznaj po rečima, odvojenim zarezom<input id="urr" value="${esc(u.r || '')}" placeholder="npr. filteri, kese"></label><label class="d">Dodaj trošak iz istorije<input id="urq" placeholder="npr. servis klime"></label></div><div id="urx"></div><div id="url" style="max-height:300px;overflow:auto"></div>
  <h3 style="margin-top:14px">Redovan servis</h3><div>${Object.entries(G.ob)
    .filter(([, o]) => uid && o.ur === uid)
    .map(
      ([, o]) =>
        `<div class="li"><div>${esc(o.n)}<br><span class="mut sm">${o.mes ? o.dan + '. ' + ML[o.mes - 1] + ', jednom godišnje' : 'svakog meseca'}</span></div><b class="num">${f0(o.iz)}</b></div>`,
    )
    .join(
      '',
    )}</div><p class="mut sm" style="margin:6px 0">Podsetnik ulazi u „Šta me čeka“ i u Forecast. Potrošni materijal koji redovno kupuješ već je u uobičajenom mesecu, pa mu podsetnik ne treba.</p><button type="button" id="urob">Sačuvaj i dodaj podsetnik za servis</button>
  <div class="row sp" style="margin-top:16px"><div>${nov ? '' : '<button type="button" id="urbr">Obriši</button>'}</div><div class="row"><button type="button" data-zatvori>Odustani</button><button class="p">Sačuvaj</button></div></div></form>`;
    const crt = () => {
      const K = ku && red(ku),
        T = trosUr(uid, polja()),
        c = iznos($('#urc').value) || 0,
        a = sum(T, (l) => l.a),
        q = norm(tz);
      $('#urx').innerHTML =
        q.length > 2
          ? ((X) =>
              X.length
                ? X.map(
                    (l) =>
                      `<div class="li"><div>${esc(opisL(l))}<br><span class="mut sm">${dIme(l.d)}${l.n ? ', ' + esc(l.v) : ''}</span></div><span class="num">${f2(l.a)}</span><button type="button" data-ud="${esc(kljuc(l))}">Dodaj</button>${ku ? '' : `<button type="button" data-uk="${esc(kljuc(l))}">Ovo je kupovina</button>`}</div>`,
                  ).join('')
                : '<p class="mut sm">Nema takvog troška.</p>')(
              ((Z) =>
                G.L.filter(
                  (l) => kljuc(l) !== ku && !Z.has(kljuc(l)) && norm(l.v + ' ' + (l.n || '')).includes(q),
                )
                  .sort((a, b) => (a.d < b.d ? 1 : -1))
                  .slice(0, 8))(new Set(T.map(kljuc))),
            )
          : '';
      $('#url').innerHTML =
        (K
          ? `<div class="li"><div>Kupovina<br><span class="mut sm">${dIme(K.d)}, ${esc(K.v)}${K.n ? ', ' + esc(K.n) : ''}</span></div><span class="num">${f2(K.a)}</span><button type="button" class="l" data-ukx>Odveži</button></div>`
          : '') +
        [...T]
          .sort((a, b) => (a.d < b.d ? 1 : -1))
          .map(
            (l) =>
              `<div class="li"><div>${esc(opisL(l))}<br><span class="mut sm">${dIme(l.d)}${l.n ? ', ' + esc(l.v) : ''}</span></div><span class="num">${f2(l.a)}</span><button type="button" class="l" data-ux="${esc(kljuc(l))}">Izbaci</button></div>`,
          )
          .join('') +
        (a
          ? `<div class="li"><div><b>Ukupno${c ? ' sa kupovinom' : ''}</b></div><b class="num">${f2(c + a)}</b></div>`
          : K
            ? ''
            : '<p class="mut sm">Još nema povezanih troškova.</p>');
    };
    crt();
    let kas;
    $('#urr').oninput =
      $('#urq').oninput =
      $('#urc').oninput =
        () => {
          clearTimeout(kas);
          kas = setTimeout(() => {
            if (!$('#fur')) return;
            tz = $('#urq').value;
            crt();
          }, 200);
        };
    if ($('#urs'))
      $('#urs').onchange = () => {
        const x = st(LT[+$('#urs').value]);
        $('#urn').value = x.n;
        $('#urc').value = bz(x.c);
        ku = x.ku;
        crt();
      };
    $('#fur').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const D = b.dataset;
      if (D.ud) tr[D.ud] = 1;
      else if (D.ux) tr[D.ux] = 0;
      else if (D.uk) {
        ku = D.uk;
        const K = red(ku);
        if (!$('#urd').value) $('#urd').value = K.d;
        if (!$('#urc').value) $('#urc').value = bz(K.a);
        if (!$('#urp').value) $('#urp').value = K.v;
      } else if ('ukx' in D) ku = '';
      else return;
      crt();
    };
    const cuvaj = () => {
      if (!$('#fur').reportValidity()) return '';
      const c = $('#urc').value.trim(),
        a = iznos(c),
        v = (x) => $(x).value.trim() || null;
      if (c && !(a >= 0)) {
        $('#urc').focus();
        return '';
      }
      const i = uid || novId();
      patch('sif/uredjaji', {
        m: {
          [i]: {
            n: v('#urn'),
            mo: v('#urm'),
            d: v('#urd'),
            p: v('#urp'),
            c: c ? a : null,
            g: v('#urg'),
            z: v('#urz'),
            na: v('#una'),
            r: v('#urr'),
            ku: ku || null,
            tr,
          },
        },
      });
      if (posle) posle();
      dlg.close();
      return i;
    };
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    $('#fur').onsubmit = (e) => {
      e.preventDefault();
      if (cuvaj() && nov) tost('Uređaj je dodat u Šifarnike, Uređaji.');
    };
    $('#urob').onclick = () => {
      const n = $('#urn').value.trim(),
        i = cuvaj();
      if (i)
        formaOb('', {
          n: 'Servis: ' + n,
          dan: +danas().slice(8),
          mes: +danas().slice(5, 7),
          iz: '',
          va: G.av.kucniaparati ? 'kucniaparati' : 'racun-ost',
          kw: '',
          ur: i,
        });
    };
    if (!nov)
      $('#urbr').onclick = (e) => {
        const b = e.target;
        if (b.dataset.s) {
          patch('sif/uredjaji', { m: { [id]: null } });
          dlg.close();
        } else {
          b.dataset.s = 1;
          b.textContent = 'Potvrdi brisanje';
        }
      };
    if (!dlg.open) dlg.showModal();
  }
  const dlgN = (h, f, cuvaj, bris) => {
    dlg.innerHTML = `<form id="fau"><h2>${h}</h2>${f}<div class="row sp" style="margin-top:14px"><div>${bris ? '<button type="button" id="aubr">Obriši</button>' : ''}</div><div class="row"><button type="button" data-zatvori>Odustani</button><button class="p">Sačuvaj</button></div></div></form>`;
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    $('#fau').onsubmit = (e) => {
      e.preventDefault();
      if (cuvaj() !== false) dlg.close();
    };
    if (bris)
      $('#aubr').onclick = (e) => {
        const b = e.target;
        if (b.dataset.s) {
          bris();
          dlg.close();
        } else {
          b.dataset.s = 1;
          b.textContent = 'Potvrdi brisanje';
        }
      };
    if (!dlg.open) dlg.showModal();
  };
  const zarez = (x) => String(x ?? '').replace('.', ',');
  function formaServ(id) {
    const t = id.startsWith('t:') && nadji(id.slice(2)),
      x = AU().serv?.[id] || (t ? { d: t.d, c: sum(t.l, (l) => l.a) } : { d: danas() }),
      nov = !AU().serv?.[id];
    dlgN(
      nov ? 'Nov servis' : 'Servis',
      `<div class="f"><label class="s">Datum<input type="date" id="aud" value="${esc(x.d)}" required></label><label class="s">Kilometraža<input id="auk" inputmode="numeric" value="${x.km || ''}"></label><label class="s">Iznos u RSD<input id="auc" inputmode="decimal" value="${zarez(x.c)}" required></label></div><div class="f"><label class="d">Koji servis<input id="aur" value="${esc(x.r || (nov ? autoIme(+x.d.slice(0, 4)) : ''))}"></label><label class="d">Napomena<input id="aun" value="${esc(x.na || '')}"></label></div><p class="mut sm">Ovo ne menja troškove ni stanja. Trošak stiže sa računom.</p>`,
      () => {
        const c = iznos($('#auc').value),
          k = +$('#auk').value.replace(/\D/g, '');
        if (!(c > 0)) {
          $('#auc').focus();
          return false;
        }
        patch('sif/auto', {
          serv: {
            [nov ? novId() : id]: {
              d: $('#aud').value,
              km: k || null,
              c,
              r: $('#aur').value.trim() || null,
              na: $('#aun').value.trim() || null,
            },
          },
        });
      },
      nov ? null : () => patch('sif/auto', { serv: { [id]: null } }),
    );
    if (nov) {
      let bio = $('#aur').value;
      $('#aud').onchange = () => {
        if ($('#aur').value === bio) $('#aur').value = bio = autoIme(+$('#aud').value.slice(0, 4));
      };
    }
  }
  function formaReg(id) {
    const g = id.startsWith('t:') && id.slice(2),
      x =
        AU().reg?.[id] ||
        (g
          ? {
              d:
                G.T.find(
                  (t) =>
                    t.d.startsWith(g) &&
                    odgovara(
                      Object.values(G.ob).find((o) => o.vo === 'r'),
                      t,
                    ),
                )?.d || danas(),
              c:
                Math.round(
                  sum(
                    G.L.filter((l) => l.va === 'registracija' && l.m.startsWith(g)),
                    (l) => l.a,
                  ) * 100,
                ) / 100,
            }
          : { d: danas() }),
      nov = !AU().reg?.[id];
    dlgN(
      nov ? 'Nova registracija' : 'Registracija',
      `<div class="f"><label class="s">Datum<input type="date" id="aud" value="${esc(x.d)}" required></label><label class="s">Ukupno u RSD<input id="auc" inputmode="decimal" value="${zarez(x.c)}" required></label><label class="d">Napomena<input id="aun" value="${esc(x.na || '')}"></label></div><p class="mut sm">Saberi osiguranje, tehnički pregled, takse i uslugu. Ovo ne menja troškove ni stanja.</p>`,
      () => {
        const c = iznos($('#auc').value),
          n = $('#aud').value.slice(0, 4);
        if (!(c > 0)) {
          $('#auc').focus();
          return false;
        }
        patch('sif/auto', {
          reg: {
            ...(nov || n === id ? {} : { [id]: null }),
            [n]: { d: $('#aud').value, c, na: $('#aun').value.trim() || null },
          },
        });
      },
      nov ? null : () => patch('sif/auto', { reg: { [id]: null } }),
    );
  }
  function formaAku(id) {
    const x = AU().aku?.[id] || { d: danas() },
      nov = !AU().aku?.[id];
    dlgN(
      'Zamena akumulatora',
      `<div class="f"><label class="s">Datum<input type="date" id="aud" value="${esc(x.d)}" max="${danas()}" required></label><label class="s">Kilometraža<input id="auk" inputmode="numeric" value="${x.km || ''}"></label><label class="s">Iznos u RSD<input id="auc" inputmode="decimal" value="${zarez(x.c)}" required></label></div><div class="f"><label class="d">Napomena<input id="aun" value="${esc(x.na || '')}"></label></div><p class="mut sm">Upiši 0 ako je zamena bila u garanciji. Ovo ne menja troškove ni stanja.</p>`,
      () => {
        const c = iznos($('#auc').value),
          k = +$('#auk').value.replace(/\D/g, '');
        if (!(c >= 0)) {
          $('#auc').focus();
          return false;
        }
        patch('sif/auto', {
          aku: {
            [nov ? novId() : id]: {
              d: $('#aud').value,
              km: k || null,
              c,
              na: $('#aun').value.trim() || null,
            },
          },
        });
      },
      nov ? null : () => patch('sif/auto', { aku: { [id]: null } }),
    );
  }
  function formaRuc(k) {
    const A = AU(),
      ra = k === 'rast',
      v = ra ? A.rast : A.ruc?.[k];
    dlgN(
      ra ? 'Rast cena servisa' : (k[0] === 's' ? 'Servis ' : 'Registracija ') + k.slice(1) + '.',
      `<div class="f"><label class="s">${ra ? 'Procenat godišnje' : 'Iznos u RSD'}<input id="auc" inputmode="decimal" value="${zarez(v)}"${ra ? ' required' : ''}></label></div><p class="mut sm">${ra ? 'Primenjuje se na cene sa poslednjih računa.' : 'Upiši iznos ako znaš cenu. Prazno polje vraća procenu aplikacije.'}</p>`,
      () => {
        const t = $('#auc').value.trim(),
          a = iznos(t);
        if ((t && !(a >= 0)) || (ra && !t)) {
          $('#auc').focus();
          return false;
        }
        patch('sif/auto', ra ? { rast: a } : { ruc: { [k]: t ? a : null } });
      },
    );
  }
  function formaPoklon() {
    dlg.innerHTML = `<form id="fg"><h2>Poklon za porodicu</h2><div class="f"><label>Ime<input id="gn" required></label><label>Datum rođenja<input type="date" id="gd" required></label><label>Iznos poklona u RSD<input id="gi" inputmode="decimal" required></label></div><div class="row" style="justify-content:flex-end"><button type="button" data-zatvori>Odustani</button><button class="p">Dodaj</button></div></form>`;
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    $('#fg').onsubmit = (e) => {
      e.preventDefault();
      const a = iznos($('#gi').value),
        d = $('#gd').value,
        id = novId(),
        ime = $('#gn').value.trim();
      if (!(a > 0)) {
        $('#gi').focus();
        return;
      }
      patch('sif/obaveze', {
        m: {
          [id]: {
            n: 'Poklon: ' + ime,
            ime,
            za: id,
            rg: +d.slice(0, 4),
            mes: +d.slice(5, 7),
            dan: +d.slice(8),
            iz: a,
            va: 'poklon',
            kw: 'poklon ' + norm(ime),
            auto: false,
          },
        },
      });
      dlg.close();
    };
    dlg.showModal();
  }
  function formaStanja(uz, stig) {
    const R = Object.entries(G.rac).sort((a, b) => a[1].r - b[1].r),
      GR = Object.keys(PO)
        .map((p) => [p, R.filter(([, r]) => r.p === p)])
        .filter((x) => x[1].length);
    dlg.innerHTML = `<form id="fs"><h2>Upiši stanja</h2><p class="mut">Upiši stanja koja sad vidiš u banci i keš koji imaš. Saldo se menja samo ovde. Štikliraj samo ono što si proverila.${stig ? ` Priliv „${esc(stig.n)}“ upisujem zajedno sa stanjima.` : ''}</p>${GR.map(([p, X]) => `<fieldset class="gr"><legend><label class="ck"><input type="checkbox" data-pro-g="${p}"> ${PO[p]}</label></legend><div class="f" style="margin:6px 0">${X.map(([id, r]) => `<label>${esc(r.n)} (${r.val})<input data-st="${id}" data-g="${p}" inputmode="decimal" value="${String(r.st ?? '').replace('.', ',')}"></label>`).join('')}</div><p class="sm" data-pr="${p}" aria-live="polite"></p></fieldset>`).join('')}<div class="f"><label>Kurs evra<input id="ku" inputmode="decimal" value="${String(G.op.kurs).replace('.', ',')}"></label></div><div class="row" style="justify-content:flex-end"><button type="button" data-zatvori>Odustani</button><button class="p">Sačuvaj</button></div></form>`;
    const cek = (p) => $(`[data-pro-g="${p}"]`, dlg).checked,
      kurs = () => iznos($('#ku').value) || G.op.kurs,
      ulaz = (p) => $$(`[data-g="${p}"]`, dlg),
      ima = (p) => GR.find((x) => x[0] === p)[1].some(([, r]) => r.st != null);
    const zbir = (p) =>
        sum(
          ulaz(p).filter((i) => i.value.trim()),
          (i) => uRsd({ ...G.rac[i.dataset.st], st: iznos(i.value) }, kurs()),
        ),
      ner = (p) => sum(neresene(p), (x) => x.g.find((g) => g.p === p).r),
      ocek = (p, nv) => nv[p] + ner(p) + (stig && p === 'tekuci' ? stig.iz : 0);
    const mes = (p) =>
      new Set(GR.find((x) => x[0] === p)[1].map(([, r]) => r.val)).size > 1
        ? `, evri po kursu ${String(kurs()).replace('.', ',')}`
        : '';
    const racunaj = () => {
      const nv = novac(kurs());
      for (const [p] of GR) {
        const o = ocek(p, nv),
          z = zbir(p),
          r = o - z,
          e = $(`[data-pr="${p}"]`, dlg);
        e.innerHTML = !ima(p)
          ? 'Prvi upis, još nema sa čim da se uporedi.'
          : ((u, x, n) =>
              `<span class="mut">${Math.abs(o - u) >= 0.5 ? `Poslednje upisano ${fP(u, p, kurs())}${Math.abs(x) >= 0.5 ? `, posle toga ${zn(x)}${fP(Math.abs(x), p, kurs())}` : ''}${Math.abs(n) >= 0.5 ? `, nerešena razlika ${fP(Math.abs(n), p, kurs())}` : ''}. Trebalo bi da bude <b>${fP(o, p, kurs())}</b>${mes(p)}.` : `Od poslednjeg stanja nema novih upisa.${mes(p) ? ` Zbir ova dva računa je ${fP(o, p, kurs())}${mes(p)}.` : ''}`}</span> `)(
              upisana(kurs())[p],
              o - ner(p) - upisana(kurs())[p],
              ner(p),
            ) +
            (!cek(p) || isNaN(z)
              ? ''
              : Math.abs(r) < (PRAG[p] || 1)
                ? '<b>Slaže se.</b>'
                : `<b>Razlika: ${fP(Math.abs(r), p, kurs())} ${r > 0 ? 'manje' : 'više'}.</b>${p === 'kes' && r > 0 ? ' <span class="mut">Upisujem je kao neraspoređen keš.</span>' : ''}`);
      }
    };
    racunaj();
    $('#fs').oninput = (e) => {
      if (e.target.dataset.g) $(`[data-pro-g="${e.target.dataset.g}"]`, dlg).checked = true;
      racunaj();
    };
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    $('#fs').onsubmit = async (e) => {
      e.preventDefault();
      const t = sada(),
        d = danas(),
        m = {},
        g = {},
        star = {},
        id = 'p' + novId(),
        nv = novac(kurs()),
        ku = kurs(),
        tx = {};
      for (const [p, X] of GR) {
        if (!cek(p)) continue;
        for (const i of ulaz(p)) {
          if (!i.value.trim() && G.rac[i.dataset.st].st == null) continue;
          const v = iznos(i.value);
          if (isNaN(v)) {
            i.focus();
            return;
          }
          m[i.dataset.st] = { st: v, d, t };
        }
        const S0 = X.map((x) => x[1]).filter((r) => r.st != null);
        if (S0.length)
          g[p] = {
            st: Math.round(zbir(p) * 100) / 100,
            pst: Math.round(sum(S0, (r) => uRsd(r, ku)) * 100) / 100,
            pd:
              S0.map((r) => r.d)
                .sort()
                .pop() || '0',
            pt:
              S0.map((r) => r.t || '')
                .sort()
                .pop() || '',
          };
        const L = neresene(p);
        if (L.length && g[p]) {
          const f = L[L.length - 1].c,
            q = f.g[p];
          Object.assign(g[p], {
            pst: Math.round(q.pst * (uEur(p) && f.ku ? ku / f.ku : 1) * 100) / 100,
            pd: q.pd,
            pt: q.pt,
          });
          for (const x of L) (star[x.id] ??= { g: {} }).g[p] = { z: id };
        }
      }
      const ima = Object.keys(g).length;
      if (!Object.keys(m).length && ku === G.op.kurs && !uz) {
        dlg.close();
        return;
      }
      const raz = g.kes ? nv.kes + ner('kes') - g.kes.st : 0;
      if (raz >= 1)
        tx[novId()] = {
          d,
          v: 'Neraspoređen keš',
          l: [{ a: Math.round(raz * 100) / 100, va: 'kes-neras' }],
          r: 'kes',
          s: 'rucno',
          t,
          pv: id,
        };
      if (stig)
        tx[novId()] = {
          d,
          v: stig.n,
          tip: 'u',
          iz: stig.iz,
          r: 'tekuci',
          s: 'rucno',
          t,
          ...(stig.svaki ? { pl: 1 } : {}),
          ...(g.tekuci ? { pv: id } : {}),
        };
      dlg.close();
      if (ima) await patch('sif/provere', { m: { [id]: { d, t, g, ku }, ...star } });
      if (Object.keys(tx).length) await patch('mes/' + d.slice(0, 7), { tx });
      if (Object.keys(m).length) await patch('sif/racuni', { m });
      if (ku !== G.op.kurs || uz) await patch('sif/opste', { kurs: ku, ...uz });
      if (ima) {
        S.raz = id;
        osvezi();
      }
    };
    dlg.showModal();
  }
  function formaRazlika(id) {
    const c = G.prov[id];
    if (!c) return;
    const ot = new Set($$('details[open]', dlg).map((x) => x.dataset.p)),
      P = Object.keys(PO)
        .filter((p) => c.g[p])
        .map((p) => ({ p, g: c.g[p], r: razlika(id, p), X: uProveri(id, p), O: objasni(id, p) }));
    const cekaju = zaProveru()
      .filter((t) => t.hold || t.skip)
      .filter((t) => P.some((x) => x.r && (t.r || 'tekuci') === x.p && t.d >= x.g.pd && t.d <= c.d)).length;
    dlg.innerHTML = `<form id="fr" data-id="${id}"><h2>Provera stanja</h2><p class="mut">${dIme(c.d)} u ${c.t.slice(11, 16)}</p>${P.map(
      ({ p, g, r, X, O }) =>
        `<div class="blk" style="margin-top:18px"><h3>${PO[p]}</h3><div class="li"><div>Po upisima</div><span class="num">${fP(g.st + r, p, c.ku)}</span></div><div class="li"><div>Stvarno stanje</div><span class="num">${fP(g.st, p, c.ku)}</span></div>${r ? `<div class="li"><div><b>Razlika</b></div><b class="num">${fP(Math.abs(r), p, c.ku)}</b></div>${O ? `<p style="margin:10px 0 0"><b>Razlika može da se objasni ovako:</b></p>${O.map((o) => `<div class="li"><div>${esc(o.x.v)}<br><span class="mut sm">${o.v === 'u' ? 'plaćeno je pre nego što su stanja upisana' : 'banka još nije skinula ovaj iznos'}</span></div><span class="num">${fP(Math.abs(o.a), p, c.ku)}</span></div>`).join('')}<p class="mut sm" style="margin:8px 0">Potvrdom se ne menjaju ni iznosi ni stanja.</p><p style="margin:0 0 14px"><button type="button" data-obj="${p}" class="p">Tako je, uskladi</button></p><p class="mut" style="margin:0 0 8px">Ako nije tako, upiši šta nedostaje:</p>` : `<p style="margin:10px 0">${razTxt(r, p, c.ku)}</p>`}<div class="row" style="flex-wrap:wrap"><button type="button" data-dod="${p}"${O ? '' : ' class="p"'}>${r > 0 ? 'Dodaj trošak' : 'Dodaj priliv'}</button><button type="button" data-pren="${p}">Dodaj prenos</button><button type="button" data-ner="${p}">Upiši kao neraspoređeno</button></div>` : `<p style="margin:10px 0"><b>${g.z ? 'Zamenjena novijom proverom.' : 'Slaže se.'}</b></p>`}<details data-p="${p}"${ot.has(p) ? ' open' : ''}><summary class="li" style="cursor:pointer"><span>Upisi od prošlog stanja, ${dIme(g.pd)} (${X.length}) ▾</span></summary>${
          [...X]
            .sort((a, b) => (Math.abs(ucinak(b, p, c.ku) - r) < 1) - (Math.abs(ucinak(a, p, c.ku) - r) < 1))
            .map((x) => {
              const u = ucinak(x, p, c.ku);
              return `<button type="button" class="tx" data-rtx="${esc(x.id)}"><span>${esc(x.v)}<small>${dIme(x.d)}${r && Math.abs(u - r) < 1 ? ' · <b>isti iznos kao razlika</b>' : ''}</small></span><span class="num">${u > 0 ? '+' : ''}${fP(u, p, c.ku)}</span></button>`;
            })
            .join('') || '<p class="mut" style="padding:8px 0">Nema upisa u ovom periodu.</p>'
        }</details></div>`,
    ).join(
      '',
    )}${cekaju ? `<div class="li"><div>U „Za proveru“ ima stavki iz ovog perioda (${cekaju}). Možda je razlika tu.</div><button type="button" data-zp>Pogledaj</button></div>` : ''}<div class="row" style="justify-content:flex-end;margin-top:18px"><button type="button" data-zatvori${P.some((x) => x.r) ? '' : ' class="p"'}>${P.some((x) => x.r) ? 'Ostavi za kasnije' : 'Zatvori'}</button></div></form>`;
    const na = (sel, f) => $$(sel, dlg).forEach((b) => (b.onclick = () => f(b))),
      raz = (p) => P.find((x) => x.p === p).r,
      otv = (t, pre) => {
        dlg.close();
        S.vrati = id;
        forma(t, pre);
      };
    $('#fr').onsubmit = (e) => e.preventDefault();
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    na('[data-zp]', () => {
      dlg.close();
      idi('provera');
    });
    na('[data-rtx]', (b) => otv(nadji(b.dataset.rtx)));
    na('[data-dod]', (b) => {
      const p = b.dataset.dod,
        r = raz(p);
      otv(
        null,
        r > 0
          ? {
              d: c.d,
              pv: id,
              r: p,
              l: [{ a: r, va: 'ostalo' }],
              ...(uEur(p) ? { ev: Math.round((r / (c.ku || G.op.kurs)) * 100) / 100, ku: c.ku } : {}),
            }
          : { d: c.d, pv: id, tip: 'u', iz: String(-r).replace('.', ','), r: p },
      );
    });
    na('[data-obj]', async (b) => {
      const O = P.find((x) => x.p === b.dataset.obj).O;
      b.disabled = true;
      try {
        for (const o of O) await upisi(o.x, o.v === 'u' ? { pv: id } : { nb: c.t + '~' });
      } catch (e) {
        b.disabled = false;
      }
    });
    na('[data-pren]', (b) => {
      const p = b.dataset.pren,
        r = raz(p),
        dr = p === 'tekuci' ? 'stednja' : 'tekuci';
      otv(null, {
        d: c.d,
        pv: id,
        tip: 'p',
        v: 'Prenos',
        iz: String(Math.abs(r)).replace('.', ','),
        od: r > 0 ? p : dr,
        u: r > 0 ? dr : p,
      });
    });
    na('[data-ner]', (b) => {
      const p = b.dataset.ner,
        r = raz(p),
        t = { d: c.d, v: 'Neraspoređeno', r: p, s: 'rucno', t: sada(), pv: id };
      b.disabled = true;
      patch('mes/' + c.d.slice(0, 7), {
        tx: { [novId()]: r > 0 ? { ...t, l: [{ a: r, va: 'neras' }] } : { ...t, tip: 'u', iz: -r } },
      }).catch(() => (b.disabled = false));
    });
    if (!dlg.open) dlg.showModal();
  }
  function formaPriliv(id, pre) {
    const m0 = danas().slice(0, 7),
      x = G.op.prilivi?.[id] || pre || { n: '', iz: '', mes: mAdd(m0, 1), on: true },
      M = [...new Set([x.mes || m0, ...Array.from({ length: 19 }, (_, i) => mAdd(m0, i))])].sort();
    dlg.innerHTML = `<form id="fp"><h2>${id ? 'Očekivani priliv' : x.svaki ? 'Redovna plata' : 'Novi priliv'}</h2><div class="f"><label>Naziv<input id="pn" value="${esc(x.n)}" required></label><label>Iznos u RSD<input id="pi" value="${String(x.iz).replace('.', ',')}" inputmode="decimal" required></label></div><div class="f"><label>Koliko često<select id="ps"><option value="">Jednom</option><option value="1"${x.svaki ? ' selected' : ''}>Svakog meseca</option></select></label><label>Dan u mesecu<input id="pd" type="number" min="1" max="31" value="${x.dan || ''}"></label><label><span id="pl"></span><select id="pm">${M.map((m) => `<option value="${m}"${m === x.mes ? ' selected' : ''}>${mIme(m)}</option>`).join('')}</select></label></div><div class="row sp"><div>${id ? '<button type="button" id="pb">Obriši</button>' : ''}</div><div class="row"><button type="button" data-zatvori>Odustani</button><button class="p">Sačuvaj</button></div></div></form>`;
    const za = () => {
      const s = $('#ps').value;
      $('#pd').required = !!s;
      $('#pl').textContent = s ? 'Prvi put stiže u mesecu' : 'Mesec';
    };
    za();
    $('#ps').onchange = za;
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    if (id)
      $('#pb').onclick = () => {
        patch('sif/opste', { prilivi: { [id]: null } });
        dlg.close();
      };
    $('#fp').onsubmit = (e) => {
      e.preventDefault();
      const a = iznos($('#pi').value);
      if (!(a > 0)) {
        $('#pi').focus();
        return;
      }
      patch('sif/opste', {
        ...($('#ps').value ? { stPlata: null } : {}),
        prilivi: {
          [id || novId()]: {
            n: $('#pn').value.trim(),
            iz: a,
            svaki: $('#ps').value ? 1 : null,
            dan: +$('#pd').value || null,
            mes: $('#pm').value,
            on: !!x.on,
          },
        },
      });
      dlg.close();
    };
    dlg.showModal();
  }
  /* rule -> items it currently classifies */
  const upotreba = () => {
    const u = {};
    for (const l of G.L) if (l.pi) (u[l.pi] ??= new Map()).set(nart(l.n), l.n);
    return u;
  };
  /* types used by key in the app and the daily job: they can be renamed but not deleted */
  const STALNE = {
    avr: [
      'ostalo',
      'neras',
      'kes-neras',
      'poklon',
      'racun-ost',
      'dostava',
      'pretplata',
      'parking',
      'telefon',
      'struja',
      'karte',
      'knjiga',
    ],
    vrt: ['ostalo', 'pokloni'],
  };
  const brV = (w, k) =>
    `<button class="l" data-dv="${w}|${esc(k)}" aria-label="Obriši vrstu"${STALNE[w].includes(k) ? ' disabled title="Koristi je program, može samo da se preimenuje"' : ''}>Obriši</button>`;
  function formaBrisiVrstu(w, k) {
    const av = w === 'avr',
      X = av ? G.av : G.vr,
      x = X[k],
      put = av ? 'sif/artvrste' : 'sif/vrste';
    if (!x) return;
    const br = G.L.filter((l) => (av ? l.va : l.k) === k).length,
      ima =
        br ||
        (av
          ? [
              ...Object.values(sif('pravila')),
              ...Object.values(sif('prodavnice')),
              ...Object.values(sif('mesta')),
            ].some((p) => G.rv(p.v) === k) ||
            Object.values(sif('artikli')).some((v) => G.rv(v) === k) ||
            Object.values(G.ob).some((o) => o.va === k) ||
            Object.values(G.av0).some((v) => v.u === k)
          : Object.values(G.av).some((v) => v.k === k) || Object.values(G.vr0).some((v) => v.u === k)),
      O = Object.fromEntries(Object.entries(X).filter(([y]) => y !== k));
    dlg.innerHTML = `<form id="fbv"><h2>Brisanje vrste</h2><p style="margin:10px 0">Vrsta <b>${esc(x.n)}</b> ${br ? `se koristi u stavkama: <b>${br}</b>.` : ima ? 'se koristi u šifarnicima.' : 'se nigde ne koristi, pa brisanje ne menja nijedan trošak.'}</p>${ima ? `<div class="f"><label>Prebaci sve u<select id="bvu">${av ? opsVa('ostalo').replace(new RegExp('<option value="' + k + '"[^>]*>[^<]*</option>'), '') : ops(O, 'ostalo')}</select></label></div><p class="mut sm" style="margin-bottom:12px">Zbirovi po vrstama se menjaju i za ranije mesece, a ukupni iznosi ostaju isti. Možeš da vratiš dugmetom „Razdvoji“ na dnu šifarnika.</p>` : ''}<div class="row" style="justify-content:flex-end"><button type="button" data-zatvori>Odustani</button><button class="p">${ima ? 'Prebaci i obriši' : 'Obriši'}</button></div></form>`;
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    $('#fbv').onsubmit = (e) => {
      e.preventDefault();
      patch(put, { m: { [k]: ima ? { u: $('#bvu').value } : null } });
      dlg.close();
    };
    dlg.showModal();
  }
  const mesto = (n) => G.mesta.find((m) => m.n === n),
    upMesto = (m, x) => patch('sif/mesta', { m: Object.fromEntries(m.b.map(([k, i]) => [k, { i, ...x }])) });
  /* renaming: every original name points to the new one, and the new name gets its own row, so its type also applies when typed by hand */
  const preimenuj = (m, n) => {
    const c = mesto(n),
      v = m.v || c?.v || null,
      z = { n, v, p: 1, x: null },
      K = [...m.b, ...(c?.b || []), [norm(n), n]];
    return patch('sif/mesta', { m: Object.fromEntries(K.map(([k, i]) => [k, { i, ...z }])) });
  };
  function formaBrisiPravilo(id) {
    const p = sif('pravila')[id],
      A = [...(upotreba()[id] || new Map())],
      del = () => patch('sif/pravila', { m: { [id]: null } });
    if (!p) return;
    dlg.innerHTML = `<form id="fd"><h2>Brisanje pravila</h2><p style="margin:10px 0">Pravilo <b>${esc(p.r)}</b> → ${esc(vN(p.v))} ${A.length ? `trenutno razvrstava artikala: <b>${A.length}</b>.` : 'još nije upotrebljeno, pa brisanje ne menja nijedan trošak.'}</p>${
      A.length
        ? `<div class="ploca" style="max-height:180px;overflow:auto">${A.slice(0, 60)
            .map(([, n]) => esc(n))
            .join(
              '<br>',
            )}${A.length > 60 ? '<br>…' : ''}</div><p class="mut" style="margin:10px 0">Ako zadržiš vrstu, raniji troškovi ostaju isti, a pravilo više ne važi za nove artikle. Ako ih razvrstaš ponovo, mogu da se promene i raniji mesečni zbirovi.</p>`
        : ''
    }<div class="row" style="justify-content:flex-end"><button type="button" data-zatvori>Odustani</button>${A.length ? '<button type="button" id="dpn">Obriši i razvrstaj ponovo</button><button class="p">Obriši i zadrži vrstu</button>' : '<button class="p">Obriši</button>'}</div></form>`;
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    if (A.length)
      $('#dpn').onclick = () => {
        dlg.close();
        del();
      };
    $('#fd').onsubmit = async (e) => {
      e.preventDefault();
      dlg.close();
      if (A.length) await patch('sif/artikli', { m: Object.fromEntries(A.map(([k]) => [k, p.v])) });
      await del();
    };
    dlg.showModal();
  }
  function formaNaziv(nas, izb, fn) {
    dlg.innerHTML = `<form id="fn"><h2>${nas}</h2><div class="f"><label>Naziv<input id="nn" required></label><label>${izb[0]}<select id="ni">${izb[1]}</select></label></div><div class="row" style="justify-content:flex-end"><button type="button" data-zatvori>Odustani</button><button class="p">Dodaj</button></div></form>`;
    $('[data-zatvori]', dlg).onclick = () => dlg.close();
    $('#fn').onsubmit = (e) => {
      e.preventDefault();
      fn($('#nn').value.trim(), $('#ni').value);
      dlg.close();
    };
    dlg.showModal();
  }
  /* ---------- CSV import ---------- */
  function csv(s) {
    s = s.replace(/^\ufeff/, '');
    const p = s.slice(0, s.indexOf('\n')),
      D =
        (p.match(/;/g) || []).length > (p.match(/,/g) || []).length
          ? ';'
          : (p.match(/\t/g) || []).length > 3
            ? '\t'
            : ',',
      R = [];
    let r = [],
      c = '',
      q = false;
    for (let i = 0; i < s.length; i++) {
      const x = s[i];
      if (q) {
        if (x === '"') {
          if (s[i + 1] === '"') {
            c += '"';
            i++;
          } else q = false;
        } else c += x;
      } else if (x === '"') q = true;
      else if (x === D) {
        r.push(c);
        c = '';
      } else if (x === '\n') {
        r.push(c.replace(/\r$/, ''));
        R.push(r);
        r = [];
        c = '';
      } else c += x;
    }
    if (c || r.length) {
      r.push(c);
      R.push(r);
    }
    return R.filter((r) => r.some((x) => x.trim()));
  }
  function citaj(txt) {
    const R = csv(txt),
      H = R.shift().map((h) => norm(h).replace(/\\/g, '')),
      ix = (...w) => H.findIndex((h) => w.every((x) => h.includes(x)));
    const I = {
      tip: ix('tip'),
      d: ix('datum'),
      f: ix('naziv kompanije'),
      p: ix('mesto'),
      n: ix('naziv artikla'),
      c: ix('cena'),
      q: ix('kolicina'),
      a: ix('ukupan'),
      b:
        H.findIndex((h) => h.includes('pfr')) >= 0
          ? H.findIndex((h) => h.includes('pfr'))
          : ix('broj', 'rac'),
      np: H.findIndex((h) => /nacin pla|vrsta pla/.test(h)),
    };
    if (I.d < 0 || I.a < 0 || I.f < 0)
      throw new Error(
        'Ovo ne liči na izveštaj sa računima: nedostaju kolone Datum, Naziv kompanije ili Ukupan iznos.',
      );
    const M = new Map();
    let los = 0;
    for (const r of R) {
      const x = (r[I.d] || '').match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\.?\s*(\d{1,2}:\d{2}(?::\d{2})?)?/),
        a = broj(r[I.a]);
      if (!x || isNaN(a)) {
        los++;
        continue;
      }
      const d = x[3] + '-' + pad(x[2]) + '-' + pad(x[1]),
        h = x[4] || '',
        v = (r[I.f] || '').trim(),
        ru = !h,
        key = d + h + v + (ru ? a : ''),
        ref = /refund|povra/.test(norm(r[I.tip]));
      let t = M.get(key);
      if (!t)
        M.set(
          key,
          (t = {
            d,
            h,
            v,
            p: r[I.p] || '',
            b: I.b >= 0 && r[I.b] !== '-' ? r[I.b] || '' : '',
            np: I.np >= 0 ? norm(r[I.np]) : '',
            l: [],
          }),
        );
      const n = (r[I.n] || '').trim();
      t.l.push({ a: ref ? -Math.abs(a) : a, ...(n && n !== '-' ? { n, q: broj(r[I.q]) || 1 } : {}) });
    }
    const kl = (s) => {
      let h = 5381;
      for (const c of s) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
      return h.toString(36);
    };
    return {
      los,
      R: [...M.values()].map((t) => {
        t.a = Math.round(sum(t.l, (l) => l.a) * 100) / 100;
        t.id = 'm' + t.d.replace(/-/g, '') + t.h.replace(/:/g, '') + kl(norm(t.v) + (t.h ? '' : t.a));
        t.c = G.chain(t.v).n;
        return t;
      }),
    };
  }
  function upari(P) {
    const vec = new Set(G.T.map((t) => t.id));
    for (const D of Object.values(S.mes)) for (const id in D.tx || {}) vec.add(id);
    const rd = new Set(
        Object.values(S.mejl)
          .map((t) => t.rd)
          .filter(Boolean),
      ),
      N = P.R.filter(
        (r) => !vec.has(r.id) && !rd.has(r.h ? r.d + 'T' + r.h.padStart(8, '0') : r.d + '|' + r.a.toFixed(2)),
      ),
      pool = G.T.filter((t) => !t.tip && !t.skip && t.s !== 'mani' && t.l?.length).map((t) => ({
        t,
        c: G.chain(t.v).n,
        a: sum(t.l, (l) => l.a),
        uz: false,
      })),
      jd = (x) => Math.abs(x) < 1.01;
    const po = {};
    pool.forEach((p) => (po[p.t.d.slice(0, 7)] ??= []).push(p));
    const oko = (r) =>
      [mAdd(r.d.slice(0, 7), -1), r.d.slice(0, 7), mAdd(r.d.slice(0, 7), 1)]
        .flatMap((m) => po[m] || [])
        .filter((p) => !p.uz);
    for (const isti of [true, false])
      for (const r of N) {
        if (r.par) continue;
        const k = oko(r)
          .filter(
            (p) =>
              jd(p.a - r.a) &&
              dRaz(p.t.d, r.d) <= (isti ? 5 : 4) &&
              (!isti || p.c === r.c) &&
              (isti || r.a > 300 || p.t.d === r.d),
          )
          .sort((a, b) => dRaz(a.t.d, r.d) - dRaz(b.t.d, r.d))[0];
        if (k) {
          k.uz = true;
          r.par = [k];
        }
      }
    const gr = {};
    N.filter((r) => !r.par).forEach((r) => (gr[r.d + r.c] ??= []).push(r));
    for (const g of Object.values(gr)) {
      const s = sum(g, (r) => r.a);
      const sve = oko(g[0]).filter((p) => dRaz(p.t.d, g[0].d) <= 1),
        kan = sve.filter((p) => p.c === g[0].c);
      const j = [...kan, ...sve].find((p) => jd(p.a - s));
      if (g.length > 1 && j) {
        j.uz = true;
        g.forEach((r, i) => (r.par = i ? [] : [j]));
      } else if (kan.length > 1 && jd(sum(kan, (p) => p.a) - s)) {
        kan.forEach((p) => (p.uz = true));
        g.forEach((r, i) => (r.par = i ? [] : kan));
      }
    }
    const od = G.op.punoOd || '2026-01',
      DO = G.op.xlDo || '2026-12-23';
    for (const r of N) {
      if (r.par) continue;
      if (r.d.slice(0, 7) >= od && r.d <= DO) {
        r.hold = true;
        const k = oko(r).filter((p) => p.c === r.c && dRaz(p.t.d, r.d) <= 1)[0];
        if (k) {
          k.uz = true;
          r.sug = k;
        }
      }
    }
    return { N, vec: P.R.length - N.length, los: P.los };
  }
  function uTx(r) {
    const st = (r.par || []).map((p) => p.t),
      l = r.l.map((l) => (l.n ? l : { ...l, va: st[0]?.l?.[0]?.va || G.chain(r.v).v })),
      x = {
        d: r.d,
        v: r.c,
        l,
        s: 'mani',
        f: r.v,
        p: r.p,
        ...(r.h ? { h: r.h } : {}),
        ...(r.b ? { b: r.b } : {}),
        ...(/gotov|kes/.test(r.np) ? { r: 'kes' } : {}),
      };
    if (!st.length) x.t = sada();
    for (const k of ['j', 'g', 'o', 'r', 't', 'za', 'po', 'pv']) if (st[0]?.[k]) x[k] = st[0][k];
    if (r.hold) {
      x.hold = 1;
      if (r.sug) {
        x.zam = r.sug.t.id;
        x.zamm = r.sug.t.src === 'mejl' ? 'mejl' : r.sug.t.d.slice(0, 7);
        x.n = `Tog dana je upisano ${r.sug.t.v} ${f2(r.sug.a)}`;
      } else x.n = 'Raniji upis nije nađen. Možda je plaćen kešom.';
    }
    return x;
  }
  async function uvezi() {
    const { N } = S.imp,
      P = {},
      mj = [];
    for (const r of N) {
      (P[r.d.slice(0, 7)] ??= {})[r.id] = uTx(r);
      for (const p of r.par || [])
        if (p.t.src === 'mejl') mj.push(p.t.id);
        else (P[p.t.d.slice(0, 7)] ??= {})[p.t.id] = null;
    }
    dlg.close();
    const k = Object.keys(P).sort();
    for (let i = 0; i < k.length; i++) {
      poruka(`Uvozim ${mIme(k[i])} (${i + 1} od ${k.length})…`);
      await patch('mes/' + k[i], { tx: P[k[i]] });
    }
    for (const id of mj) await patch('mejl/' + id, { skip: 1, dup: 'skeniran račun' });
    poruka(`Uvezeno računa: ${N.length}.`);
    setTimeout(() => poruka(''), 6000);
    S.imp = null;
    if (N.some((r) => r.hold)) idi('provera');
  }
  $('#file').onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f || !G) return;
    try {
      const buf = await f.arrayBuffer();
      let s = new TextDecoder('utf-8').decode(buf);
      if (s.includes('\ufffd')) s = new TextDecoder('windows-1250').decode(buf);
      S.imp = upari(citaj(s));
      const { N, vec, los } = S.imp,
        z = N.filter((r) => r.par).length,
        h = N.filter((r) => r.hold).length,
        novih = N.length - z - h,
        nr = new Set(
          N.flatMap((r) =>
            r.l.filter((l) => l.n && G.art(l.n, r.v, l.va)[1] === 'pretpostavka').map((l) => nart(l.n)),
          ),
        ).size;
      dlg.innerHTML = `<h2>Uvoz računa</h2><p class="mut">${esc(f.name)}</p>${[
        [N.length + vec, 'računa u fajlu'],
        [vec, 'već uvezeno, preskačem'],
        [z, 'zamenjuje postojeći upis, sad sa artiklima'],
        [novih, 'novih računa'],
        [h, 'za proveru, ne računaju se dok ne odlučiš'],
        [nr, 'artikala bez pravila, svrstani po prodavnici'],
        [los, 'nečitljivih redova'],
      ]
        .filter((x, i) => x[0] || !i)
        .map((x) => `<div class="li"><div>${x[1]}</div><b>${f0(x[0])}</b></div>`)
        .join(
          '',
        )}<div class="row" style="justify-content:flex-end;margin-top:18px"><button data-zatvori>Odustani</button>${N.length ? '<button class="p" id="uvz">Uvezi</button>' : ''}</div>`;
      $('[data-zatvori]', dlg).onclick = () => dlg.close();
      if (N.length) $('#uvz').onclick = () => uvezi().catch(() => {});
      dlg.showModal();
    } catch (x) {
      poruka(x.message || 'Fajl nije mogao da se pročita.');
    }
  };
  /* ---------- Excel export ---------- */
  async function izvoz() {
    try {
      if (!self.XLSX)
        await new Promise((a, b) => {
          const s = document.createElement('script');
          s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
          s.onload = a;
          s.onerror = () => b(new Error('Biblioteka za Excel nije učitana.'));
          document.head.append(s);
        });
      const X = self.XLSX,
        b = X.utils.book_new(),
        d = (n, r) => X.utils.book_append_sheet(b, X.utils.json_to_sheet(r), n);
      d(
        'Troškovi',
        [...G.L]
          .sort((a, b) => (a.d < b.d ? -1 : 1))
          .map((l) => ({
            Datum: l.d,
            Mesto: l.v,
            Prodavnica: l.c,
            Artikal: l.n || '',
            Količina: l.q ?? '',
            Iznos: l.a,
            'Iznos EUR': l.t.ev || '',
            'Vrsta artikla': vN(l.va),
            'Vrsta troška': kN(l.k),
            Grupa: ['', 'Stalni', 'Promenljivi', 'Jednokratni i godišnji'][l.g],
            'Plaćeno sa': PO[l.t.r || 'tekuci'],
            'Poklon za': l.za ? za1(l.za, l.po) || '' : '',
            Objekat: l.t.o || '',
            Napomena: l.t.n || '',
          })),
      );
      d(
        'Prilivi i prenosi',
        G.T.filter((t) => t.tip).map((t) => ({
          Datum: t.d,
          Opis: t.v,
          Vrsta: t.tip === 'p' ? 'Prenos' : 'Priliv',
          Iznos: t.iz,
          Sa: PO[t.od] || '',
          Na: PO[t.u] || '',
        })),
      );
      d(
        'Vrste troška',
        Object.values(G.vr).map((v) => ({ Naziv: v.n, Grupa: v.g })),
      );
      d(
        'Vrste artikala',
        Object.values(G.av).map((v) => ({ Naziv: v.n, 'Vrsta troška': kN(v.k) })),
      );
      d(
        'Pravila',
        Object.values(sif('pravila')).map((p) => ({ Reč: p.r, 'Vrsta artikla': vN(p.v) })),
      );
      d(
        'Mesta',
        G.mesta.map((m) => ({
          Naziv: m.n,
          'Vrsta artikla': m.v ? vN(m.v) : '',
          'Broj upisa': m.br,
          'U ponudi': m.po ? 'da' : 'ne',
        })),
      );
      d(
        'Prodavnice',
        Object.values(sif('prodavnice')).map((p) => ({ Reč: p.r, Naziv: p.n, 'Vrsta artikla': vN(p.v) })),
      );
      d(
        'Artikli',
        Object.entries(sif('artikli')).map(([k, v]) => ({ Artikal: k, 'Vrsta artikla': vN(v) })),
      );
      d(
        'Obaveze',
        Object.values(G.ob).map((o) => ({
          Naziv: o.n,
          'Iznos RSD': o.iz,
          'Iznos EUR': o.ev || '',
          Kurs: o.val === 'EUR' ? obKurs(o) : '',
          'Plaća se sa': PO[o.r || 'tekuci'],
          Dan: o.dan,
          Mesec: o.mes || 'svaki',
          'Važi od': o.poc || '',
          'Važi do': o.do || '',
        })),
      );
      if (AU().n) {
        d('Servisi auta', [
          ...autoServ().map((x) => ({
            Datum: x.d,
            Km: x.km || '',
            Servis: x.r || '',
            Iznos: x.c,
            Vrsta: 'plaćeno',
            Napomena: x.na || '',
          })),
          ...[0, 1, 2, 3].map((i) => {
            const g = autoSled('s') + i;
            return {
              Datum: g + '.',
              Km: '',
              Servis: autoIme(g),
              Iznos: autoIz('s', g),
              Vrsta: 'procena',
              Napomena: '',
            };
          }),
        ]);
        d('Registracije auta', [
          ...autoReg().map((x) => ({ Datum: x.d, Iznos: x.c, Vrsta: 'plaćeno', Napomena: x.na || '' })),
          ...[0, 1, 2, 3].map((i) => {
            const g = autoSled('r') + i;
            return { Datum: g + '.', Iznos: autoIz('r', g), Vrsta: 'procena', Napomena: '' };
          }),
        ]);
        const ak = autoAku();
        if (ak)
          d(
            'Akumulator',
            ak.Z.map((x, i) => ({
              Datum: x.d,
              Km: x.km || '',
              Iznos: x.c || 0,
              'Trajao meseci': mesB(ak.T[i]),
              Napomena: x.na || '',
            })),
          );
      }
      d(
        'Uređaji',
        Object.entries(G.ur).map(([id, u]) => {
          const k = rokUr(u),
            a = sum(trosUr(id, u), (l) => l.a);
          return {
            Naziv: u.n,
            Model: u.mo || '',
            Kupljeno: u.d || '',
            Prodavnica: u.p || '',
            Cena: u.c ?? '',
            'Rok do': k?.d || '',
            'Vrsta roka': k?.v || '',
            'Posle kupovine': a,
            Ukupno: (u.c || 0) + a,
            Dokumenti: u.z || '',
            Napomena: u.na || '',
          };
        }),
      );
      d(
        'Provere stanja',
        provere().flatMap((x) =>
          x.g.map((g) => ({
            Datum: x.c.d,
            Vreme: x.c.t.slice(11, 16),
            Račun: PO[g.p],
            'Po upisima': Math.round((x.c.g[g.p].st + g.r) * 100) / 100,
            'Stvarno stanje': x.c.g[g.p].st,
            Razlika: g.r,
          })),
        ),
      );
      d(
        'Stanja',
        Object.values(G.rac).map((r) => ({ Račun: r.n, Stanje: r.st, Valuta: r.val, Datum: r.d })),
      );
      X.writeFile(b, 'Money&Expenses ' + danas() + '.xlsx');
    } catch (e) {
      poruka('Izvoz nije uspeo: ' + (e.message || e.code));
    }
  }
  /* ---------- events ---------- */
  $('#bAdd').onclick = () => G && forma();
  $('#bImp').onclick = () =>
    $('#file').onchange({
      target: {
        files: [new File([DEMO.csv], LANG === 'en' ? 'sample_receipts.csv' : 'primer_racuni.csv')],
        value: '',
      },
    });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && S.pk) {
      S.pk = '';
      crtaj();
      $('[data-pk]')?.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (S.pk && !e.target.closest('.mnav')) {
      S.pk = '';
      S.pg = 0;
      if (!e.target.closest('button')) crtaj();
    }
    const b = e.target.closest('button');
    if (!b || !G || dlg.contains(b)) return;
    const D = b.dataset,
      t =
        (D.tx || D.ha || D.hd || D.hz || D.ok || D.hu) && nadji(D.tx || D.ha || D.hd || D.hz || D.ok || D.hu);
    if ('auserv' in D) return formaServ(D.auserv);
    if ('aureg' in D) return formaReg(D.aureg);
    if (D.auruc) return formaRuc(D.auruc);
    if ('aurast' in D) return formaRuc('rast');
    if ('augot' in D) return patch('sif/auto', { upoz: { gotovo: danas() } });
    if ('auaku' in D) return formaAku(D.auaku);
    if ('aukot' in D) {
      const k = autoAku(),
        d = k.od > danas() ? k.od : danas();
      return formaOb('', {
        n: 'Zamena akumulatora',
        dan: +d.slice(8),
        mes: +d.slice(5, 7),
        iz: k.c || '',
        va: 'autoservis',
        kw: 'akumulator',
        poc: danas(),
        do: d.slice(0, 4) + '-12-31',
      });
    }
    if ('aukoc' in D) {
      const u = autoUpoz(),
        d = u.d || danas();
      return formaOb('', {
        n: u.n,
        dan: +d.slice(8),
        mes: +d.slice(5, 7),
        iz: '',
        va: 'autoservis',
        kw: u.kw || '',
        poc: danas(),
        do: d.slice(0, 4) + '-12-31',
      });
    }
    if ('ure' in D) return formaUr(D.ure);
    if ('sfu' in D) {
      S.sf = 'ure';
      S.sva = '';
      return idi('sifarnici');
    }
    if (D.hu && t) return formaUr('', t, () => odbaci(t, 'uređaj'));
    if (D.sf) {
      S.sf = D.sf;
      S.sq = '';
      S.sva = '';
      crtaj();
      return;
    }
    if ('sva' in D) {
      S.sva = D.sva;
      crtaj();
      return;
    }
    if (D.dv) return formaBrisiVrstu(...D.dv.split('|'));
    if (D.sav) return void patch('sif/artvrste', { m: { [D.sav]: { u: null } } });
    if (D.svt) return void patch('sif/vrste', { m: { [D.svt]: { u: null } } });
    if (D.mer) return void upMesto(mesto(D.mer), { n: null });
    if (D.dov) return void patch('sif/artikli', { m: { [D.dov]: null } });
    if (D.pod) {
      if (b.dataset.siguran) patch('sif/prodavnice', { m: { [D.pod]: null } });
      else {
        b.dataset.siguran = 1;
        b.textContent = 'Potvrdi brisanje';
      }
      return;
    }
    if ('nme' in D)
      return formaNaziv(
        'Novo mesto',
        ['Uobičajena vrsta artikla', opsVa('ostalo')],
        (n, v) =>
          n &&
          patch('sif/mesta', { m: { [norm(n)]: { i: n, v: v === 'ostalo' ? null : v, p: 1, x: null } } }),
      );
    if ('nrc' in D)
      return formaNaziv(
        'Nov račun',
        [
          'Grupa i valuta',
          Object.entries(PO)
            .flatMap(([k, n]) =>
              ['RSD', 'EUR']
                .filter((v) =>
                  k === 'devizni' ? v === 'EUR' : k === 'kes' || k === 'tekuci' ? v === 'RSD' : true,
                )
                .map((v) => `<option value="${k}|${v}">${n}, ${v}</option>`),
            )
            .join(''),
        ],
        (n, g) =>
          n &&
          patch('sif/racuni', {
            m: {
              [novId()]: {
                n,
                p: g.split('|')[0],
                val: g.split('|')[1],
                st: null,
                d: null,
                t: null,
                r: Math.max(0, ...Object.values(G.rac).map((r) => r.r || 0)) + 1,
              },
            },
          }),
      );
    if (D.tab) idi(D.tab);
    else if (D.go) idi(D.go);
    else if (D.m) {
      S.m = mAdd(S.m, +D.m);
      crtaj();
    } else if (D.mes) {
      S.m = D.mes;
      S.pk = '';
      S.pg = 0;
      crtaj();
    } else if ('pk' in D) {
      S.pk = S.pk ? '' : 'm';
      S.pg = 0;
      crtaj();
    } else if ('pgg' in D) {
      S.pk = 'g';
      crtaj();
    } else if (D.pgk) {
      S.pg = (S.pg || +S.m.slice(0, 4)) + +D.pgk;
      crtaj();
    } else if (D.pgod) {
      S.pg = +D.pgod;
      S.pk = 'm';
      crtaj();
    } else if (D.kat) {
      idi('troskovi', { fk: D.kat });
    } else if ('vise' in D) {
      S.n += 200;
      crtaj();
    } else if ('svep' in D) {
      S.svep = !S.svep;
      crtaj();
    } else if ('sire' in D) {
      S.sire = !S.sire;
      crtaj();
    } else if ('pz' in D) {
      S.pz = !S.pz;
      crtaj();
    } else if ('novi' in D) {
      S.nov = !S.nov;
      crtaj();
    } else if (D.pro) {
      S.ap.has(D.pro) ? S.ap.delete(D.pro) : S.ap.add(D.pro);
      crtaj();
    } else if (D.ok && t) upisi(t, { pr: null });
    else if (D.ha && t) upisi(t, { hold: null, zam: null, n: null });
    else if (D.hd && t) odbaci(t, 'odbačeno');
    else if (D.hz && t) {
      (t.zamm === 'mejl'
        ? patch('mejl/' + t.zam, { skip: 1, dup: 'zamenjeno' })
        : patch('mes/' + t.zamm, { tx: { [t.zam]: null } })
      ).then(() => upisi(t, { hold: null, zam: null, n: null, t: null }));
    } else if (D.tx && t) forma(t);
    else if (D.plati) {
      const o = obPo(D.plati),
        m = S.m,
        d = m === danas().slice(0, 7) ? danas() : m + '-' + pad(Math.min(o.dan, 28));
      forma(null, {
        d,
        v: o.za ? o.n : o.kw && !norm(o.n).includes(norm(o.kw.split('|')[0])) ? o.kw.split('|')[0] : o.n,
        l: [{ a: zbirna(o) ? '' : o.iz, va: o.va }],
        r: o.r || 'tekuci',
        g: o.mes && !o.za ? 1 : null,
        ...(o.za ? { za: o.za } : {}),
        ...(o.val === 'EUR' ? { ev: o.ev, ku: obKurs(o) } : {}),
      });
    } else if ('ob' in D) formaOb(D.ob);
    else if ('odvoji' in D) {
      const z = planStednje();
      forma(null, { tip: 'p', v: 'Na štednju', iz: z.ods || '', od: 'tekuci', u: 'stednja' });
    } else if ('npok' in D) formaPoklon();
    else if ('obg' in D)
      formaOb('', { dan: +danas().slice(8), iz: '', va: 'racun-ost', mes: +danas().slice(5, 7) });
    else if (D.platig) {
      const o = G.ob[D.platig];
      forma(null, {
        d: danas(),
        v: o.za ? o.n : o.kw && !norm(o.n).includes(norm(o.kw.split('|')[0])) ? o.kw.split('|')[0] : o.n,
        l: [{ a: zbirna(o) ? '' : o.iz, va: o.va }],
        r: o.r || 'tekuci',
        g: o.za ? null : 1,
        ...(o.za ? { za: o.za } : {}),
        ...(o.val === 'EUR' ? { ev: o.ev, ku: obKurs(o) } : {}),
      });
    } else if (D.pres) {
      const [id, m] = D.pres.split('|');
      patch('sif/obaveze', { m: { [id]: { pres: m } } });
    } else if (D.bezp) upisi(nadji(D.bezp), { bezp: 1 });
    else if (D.pred) {
      const t = nadji(D.pred),
        l = G.L.find((l) => l.t === t);
      formaOb('', {
        n: t.v,
        iz: Math.round(sum(t.l || [], (l) => l.a)),
        dan: +t.d.slice(8),
        mes: +t.d.slice(5, 7),
        va: l?.va || 'racun-ost',
        kw: norm(t.v),
        r: t.r,
      });
    } else if ('stanja' in D) formaStanja();
    else if (D.raz) formaRazlika(D.raz);
    else if ('svepr' in D) {
      S.svepr = !S.svepr;
      crtaj();
    } else if ('izvoz' in D) izvoz();
    else if ('prin' in D) formaPriliv('');
    else if ('prpl' in D)
      formaPriliv('', { n: 'Plata', iz: '', svaki: 1, dan: 5, on: true, mes: mAdd(danas().slice(0, 7), 1) });
    else if (D.stiglo) {
      const [id, m] = D.stiglo.split('|');
      formaStanja({ prilivi: { [id]: { st: m } } }, G.op.prilivi?.[id]);
    } else if ('kupi' in D) {
      const a = iznos(S.ka);
      forma(null, { v: S.kn.trim(), l: a > 0 ? [{ a, va: 'ostalo' }] : [], r: 'tekuci', j: 1 });
    } else if (D.prid) formaPriliv(D.prid);
    else if (D.dpr) formaBrisiPravilo(D.dpr);
    else if ('nvt' in D)
      formaNaziv(
        'Nova vrsta troška',
        [
          'Grupa',
          '<option value="pr">Promenljivi</option><option value="st">Stalni</option><option value="jed">Jednokratni</option>',
        ],
        (n, g) => patch('sif/vrste', { m: { [novId()]: { n, g, r: Object.keys(G.vr).length } } }),
      );
    else if ('nva' in D)
      formaNaziv('Nova vrsta artikla', ['Vrsta troška', ops(G.vr, '')], (n, k) =>
        patch('sif/artvrste', { m: { [novId()]: { n, k } } }),
      );
  });
  document.addEventListener('change', (e) => {
    const x = e.target,
      D = x.dataset;
    if (!G || dlg.contains(x)) return;
    if (x.id === 'fk') {
      S.fk = x.value;
      crtaj();
    } else if (['ava', 'aod', 'ado'].includes(x.id)) {
      S[x.id] = x.value;
      crtaj();
    } else if (D.ov != null) patch('sif/artikli', { m: { [D.ov]: x.value } });
    else if (D.men) {
      const m = mesto(D.men),
        n = x.value.trim();
      if (!n) x.value = D.men;
      else if (m && n !== m.n) {
        x.blur();
        preimenuj(m, n);
      }
    } else if (D.mev) {
      const m = mesto(D.mev);
      if (m) upMesto(m, { v: x.value || null });
    } else if (D.mep) {
      const m = mesto(D.mep);
      if (m) upMesto(m, x.checked ? { p: 1, x: null } : { p: null, x: 1 });
    } else if (D.pon && x.value.trim()) patch('sif/prodavnice', { m: { [D.pon]: { n: x.value.trim() } } });
    else if (D.pov) patch('sif/prodavnice', { m: { [D.pov]: { v: x.value } } });
    else if (D.rcn && x.value.trim()) patch('sif/racuni', { m: { [D.rcn]: { n: x.value.trim() } } });
    else if (D.vtn && x.value.trim()) patch('sif/vrste', { m: { [D.vtn]: { n: x.value.trim() } } });
    else if (D.vtg) patch('sif/vrste', { m: { [D.vtg]: { g: x.value } } });
    else if (D.van && x.value.trim()) patch('sif/artvrste', { m: { [D.van]: { n: x.value.trim() } } });
    else if (D.vak) patch('sif/artvrste', { m: { [D.vak]: { k: x.value } } });
    else if (D.prion)
      patch('sif/opste', {
        prilivi: {
          [D.prion]: {
            on: x.checked,
            mes: ((p) =>
              p.mes && (p.svaki || p.mes >= danas().slice(0, 7)) ? p.mes : mAdd(danas().slice(0, 7), 1))(
              G.op.prilivi[D.prion],
            ),
          },
        },
      });
    else if (x.id === 'kd') {
      S.kd = x.value;
      crtaj();
    } else if (['stp', 'stc', 'stm'].includes(x.id)) {
      const v = x.value.trim() ? iznos(x.value) : 0;
      if (v >= 0)
        patch('sif/opste', {
          [{ stp: 'stPlata', stc: 'stPct', stm: 'stCilj' }[x.id]]:
            x.id === 'stc' ? Math.min(90, v) : v || null,
        });
    } else if (x.id === 'sto') patch('sif/opste', { stOn: x.checked });
    else if (x.id === 'kr') {
      const v = iznos(x.value);
      if (v >= 0) patch('sif/opste', { rezerva: v });
    }
  });
  let kas;
  document.addEventListener('input', (e) => {
    const k = { fq: 'q', aq: 'aq', sq: 'sq', kn: 'kn', ka: 'ka' }[e.target.id];
    if (!k) return;
    S[k] = e.target.value;
    clearTimeout(kas);
    kas = setTimeout(crtaj, 180);
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'fpo') {
      e.preventDefault();
      const r = norm($('#por').value),
        v = $('#pov').value,
        n = $('#pon').value.trim();
      if (r && n)
        patch('sif/prodavnice', {
          m: {
            [novId()]: { r: r.length < 4 ? r + ' ' : r, n, v, ...(/-ost$|^ostalo$/.test(v) ? {} : { s: 1 }) },
          },
        }).then(() => {
          document.activeElement.blur?.();
          osvezi();
        });
    }
    if (e.target.id === 'fpr') {
      e.preventDefault();
      const r = $('#prr').value;
      if (r.trim()) patch('sif/pravila', { m: { [novId()]: { r: norm(r), v: $('#prv').value } } });
    }
  });
  addEventListener('hashchange', () => {
    const h = location.hash.slice(1);
    if (V[h] && h !== S.tab) idi(h);
  });

  /* ---------- start ---------- */
  const start = async (z) => {
    if (z?.m) {
      S.m = z.m;
      S.fk = z.fk || '';
      S.q = z.q || '';
      S.aq = z.aq || '';
    }
    const h = location.hash.slice(1);
    if (V[h]) S.tab = h;
    db = demoBaza(DEMO.st);
    const tm = setTimeout(
      () => poruka('Podaci još nisu stigli. Proveri internet; stranica nastavlja da pokušava.'),
      10000,
    );

    for (const k of ['mes', 'mejl', 'sif'])
      db.collection(k).onSnapshot(
        (s) => {
          S[k] = Object.fromEntries(s.docs.map((d) => [d.id, d.data()]));
          if (!s.metadata.fromCache || s.size) S.ok[k] = 1;
          if (
            !s.metadata.fromCache &&
            ['mes', 'mejl', 'sif'].every((x) => S.ok[x]) &&
            /Učitavam|još nisu/.test($('#msg').textContent)
          ) {
            clearTimeout(tm);
            poruka('');
          }
          osvezi();
        },
        (e) => {
          clearTimeout(tm);
          poruka('Veza sa podacima je prekinuta. Osveži stranicu.');
        },
      );
  };
  start();
}
