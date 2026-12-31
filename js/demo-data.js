/* ---------- made-up data, generated relative to today ---------- */
function demoPodaci(L) {
  const en = L === 'en',
    t = (s, e) => (en ? e : s),
    pd = (n) => String(n).padStart(2, '0'),
    D = new Date(),
    ds = (d) => d.getFullYear() + '-' + pd(d.getMonth() + 1) + '-' + pd(d.getDate()),
    dn = ds(D),
    m0 = dn.slice(0, 7),
    mm = (k) => {
      const d = new Date(D.getFullYear(), D.getMonth() + k, 1);
      return d.getFullYear() + '-' + pd(d.getMonth() + 1);
    },
    mb = (k) => +mm(k).slice(5);
  let x = 20260;
  const R = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648,
    iz = (a, b) => a + Math.floor(R() * (b - a + 1)),
    el = (a) => a[Math.floor(R() * a.length)],
    kr = (k) => new Date(+mm(k).slice(0, 4), +mm(k).slice(5), 0).getDate();
  const V = {
    hrana: ['Hrana', 'Groceries', 'pr'],
    rucak: ['Ručak i restorani', 'Eating out', 'pr'],
    rezije: ['Režije', 'Utilities', 'st'],
    kredit: ['Kredit', 'Loan', 'st'],
    pretplate: ['Članarine i pretplate', 'Memberships and subscriptions', 'st'],
    osig: ['Osiguranje i porezi', 'Insurance and taxes', 'st'],
    auto: ['Auto', 'Car', 'pr'],
    apoteka: ['Apoteka', 'Pharmacy', 'pr'],
    kozmetika: ['Kozmetika i higijena', 'Personal care', 'pr'],
    domac: ['Domaćinstvo', 'Household', 'pr'],
    odeca: ['Odeća i obuća', 'Clothes and shoes', 'pr'],
    kultura: ['Kultura i zabava', 'Culture and leisure', 'pr'],
    tehnika: ['Tehnika', 'Electronics', 'jed'],
    ostalo: ['Ostalo', 'Other', 'pr'],
    pokloni: ['Pokloni', 'Gifts', 'jed'],
  };
  const A = {
    jabuke: ['Jabuke', 'Apples', 'hrana'],
    banane: ['Banane', 'Bananas', 'hrana'],
    povrce: ['Povrće', 'Vegetables', 'hrana'],
    hleb: ['Hleb i peciva', 'Bread', 'hrana'],
    mleko: ['Mlečni proizvodi', 'Dairy', 'hrana'],
    meso: ['Meso i riba', 'Meat and fish', 'hrana'],
    kafa: ['Kafa i čaj', 'Coffee and tea', 'hrana'],
    slatkisi: ['Slatkiši', 'Sweets', 'hrana'],
    sok: ['Sokovi i voda', 'Drinks', 'hrana'],
    'hrana-ost': ['Hrana – nerazvrstano', 'Groceries – unsorted', 'hrana'],
    dostava: ['Dostava hrane', 'Food delivery', 'rucak'],
    restoran: ['Restorani i kafići', 'Restaurants and cafés', 'rucak'],
    struja: ['Struja', 'Electricity', 'rezije'],
    komunalije: ['Komunalije', 'Building utilities', 'rezije'],
    telefon: ['Telefon i internet', 'Phone and internet', 'rezije'],
    'racun-ost': ['Ostali računi', 'Other bills', 'rezije'],
    rata: ['Rata kredita', 'Loan instalment', 'kredit'],
    pretplata: ['Pretplate', 'Subscriptions', 'pretplate'],
    teretana: ['Teretana', 'Gym', 'pretplate'],
    softver: ['Softver', 'Software', 'pretplate'],
    osigstana: ['Osiguranje stana', 'Home insurance', 'osig'],
    porez: ['Porez na imovinu', 'Property tax', 'osig'],
    gorivo: ['Gorivo', 'Fuel', 'auto'],
    parking: ['Parking', 'Parking', 'auto'],
    autoservis: ['Servis i delovi', 'Car service', 'auto'],
    registracija: ['Registracija', 'Car registration', 'auto'],
    lek: ['Lekovi', 'Medicine', 'apoteka'],
    suplement: ['Vitamini', 'Vitamins', 'apoteka'],
    kosa: ['Nega kose', 'Hair care', 'kozmetika'],
    nega: ['Nega kože', 'Skin care', 'kozmetika'],
    'nega-ost': ['Kozmetika – nerazvrstano', 'Personal care – unsorted', 'kozmetika'],
    ciscenje: ['Sredstva za čišćenje', 'Cleaning products', 'domac'],
    papir: ['Papirna galanterija', 'Paper products', 'domac'],
    odeca: ['Odeća i obuća', 'Clothes and shoes', 'odeca'],
    knjiga: ['Knjige', 'Books', 'kultura'],
    karte: ['Karte i ulaznice', 'Tickets', 'kultura'],
    elektronika: ['Računari i elektronika', 'Computers and electronics', 'tehnika'],
    poklon: ['Pokloni', 'Gifts', 'pokloni'],
    'kes-neras': ['Neraspoređen keš', 'Unassigned cash', 'ostalo'],
    neras: ['Neraspoređeno', 'Unassigned', 'ostalo'],
    ostalo: ['Nerazvrstano', 'Unsorted', 'ostalo'],
  };
  const mapa = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v], i) => [k, f(v, i)]));
  const P = [
    ['Jabuka Ajdared kg', 'Apples Idared kg', 'jabuke', 140],
    ['Jabuka Greni Smit kg', 'Apples Granny Smith kg', 'jabuke', 175],
    ['Banana kg', 'Bananas kg', 'banane', 180],
    ['Paradajz kg', 'Tomatoes kg', 'povrce', 260],
    ['Krastavac kg', 'Cucumber kg', 'povrce', 190],
    ['Spanać baby 125g', 'Baby spinach 125g', 'povrce', 150],
    ['Hleb integralni 400g', 'Wholemeal bread 400g', 'hleb', 120],
    ['Kajzerica 4 kom', 'Bread rolls 4 pcs', 'hleb', 95],
    ['Mleko 1l', 'Milk 1l', 'mleko', 165],
    ['Jogurt 1kg', 'Yoghurt 1kg', 'mleko', 210],
    ['Sir gauda 300g', 'Gouda cheese 300g', 'mleko', 420],
    ['Piletina file 500g', 'Chicken fillet 500g', 'meso', 560],
    ['Losos 250g', 'Salmon 250g', 'meso', 890],
    ['Kafa espreso 250g', 'Espresso coffee 250g', 'kafa', 620],
    ['Čaj nana', 'Mint tea', 'kafa', 130],
    ['Čokolada 100g', 'Chocolate 100g', 'slatkisi', 240],
    ['Sok od narandže 1l', 'Orange juice 1l', 'sok', 230],
    ['Voda mineralna 1.5l', 'Mineral water 1.5l', 'sok', 75],
  ];
  const DR = [
      ['Šampon 400ml', 'Shampoo 400ml', 'kosa', 450],
      ['Krema za lice 50ml', 'Face cream 50ml', 'nega', 980],
      ['Deterdžent 1l', 'Detergent 1l', 'ciscenje', 390],
      ['Toalet papir 8/1', 'Toilet paper 8 pack', 'papir', 520],
      ['Maramice 100 kom', 'Tissues 100 pcs', 'papir', 160],
    ],
    AP = [
      ['Vitamin C 60 tbl', 'Vitamin C 60 tabs', 'suplement', 890],
      ['Magnezijum 30 kes', 'Magnesium 30 sachets', 'suplement', 760],
      ['Paracetamol 500mg', 'Paracetamol 500mg', 'lek', 240],
      ['Sprej za nos', 'Nasal spray', 'lek', 520],
    ];
  const pr = {};
  let n = 0;
  const pravilo = (r, v) => (pr['p' + ++n] = { r, v });
  (en
    ? [
        ['appl', 'jabuke'],
        ['banan', 'banane'],
        ['tomato', 'povrce'],
        ['cucumber', 'povrce'],
        ['spinach', 'povrce'],
        ['bread', 'hleb'],
        ['milk', 'mleko'],
        ['yoghurt', 'mleko'],
        ['gouda', 'mleko'],
        ['cheese', 'mleko'],
        ['chicken', 'meso'],
        ['salmon', 'meso'],
        ['coffee', 'kafa'],
        ['tea', 'kafa'],
        ['chocolate', 'slatkisi'],
        ['juice', 'sok'],
        ['mineral water', 'sok'],
        ['shampoo', 'kosa'],
        ['face cream', 'nega'],
        ['detergent', 'ciscenje'],
        ['toilet paper', 'papir'],
        ['tissue', 'papir'],
        ['vitamin', 'suplement'],
        ['magnesium', 'suplement'],
        ['paracetamol', 'lek'],
        ['nasal spray', 'lek'],
      ]
    : [
        ['jabuk', 'jabuke'],
        ['banan', 'banane'],
        ['paradajz', 'povrce'],
        ['krastav', 'povrce'],
        ['spanac', 'povrce'],
        ['hleb', 'hleb'],
        ['kajzeric', 'hleb'],
        ['mleko', 'mleko'],
        ['jogurt', 'mleko'],
        ['sir ', 'mleko'],
        ['pilet', 'meso'],
        ['losos', 'meso'],
        ['kafa', 'kafa'],
        ['caj', 'kafa'],
        ['cokolad', 'slatkisi'],
        ['sok', 'sok'],
        ['voda', 'sok'],
        ['sampon', 'kosa'],
        ['krema za lice', 'nega'],
        ['deterdzent', 'ciscenje'],
        ['toalet papir', 'papir'],
        ['maramic', 'papir'],
        ['vitamin', 'suplement'],
        ['magnezijum', 'suplement'],
        ['paracetamol', 'lek'],
        ['sprej za nos', 'lek'],
      ]
  ).forEach((a) => pravilo(...a));
  const LI = 'Market Lipa',
    DU = 'Super Dunav',
    IR = t('Drogerija Iris', 'Iris Drugstore'),
    NA = t('Apoteka Nana', 'Nana Pharmacy'),
    PU = t('Pumpa Put', 'Put Fuel'),
    pro = {};
  [
    [LI, 'hrana-ost'],
    [DU, 'hrana-ost'],
    [IR, 'nega-ost'],
    [NA, 'lek'],
    [PU, 'gorivo'],
  ].forEach(([a, v], i) => (pro['s' + i] = { r: a.toLowerCase(), n: a, v }));
  const mes = {},
    upis = (d, o) => {
      if (d > dn || (d === dn && o.h > pd(D.getHours()) + ':' + pd(D.getMinutes()))) return;
      (mes[d.slice(0, 7)] ??= { tx: {} }).tx['d' + ++n] = { d, ...o };
    },
    dan = (k, d) => mm(k) + '-' + pd(Math.min(d, kr(k)));
  const racun = (d, v, S, c) => {
    const u = new Set(),
      l = [];
    for (let i = 0; i < c; i++) {
      const p = el(S);
      if (u.has(p)) continue;
      u.add(p);
      const kg = / kg$/.test(p[0]),
        q = kg ? iz(5, 18) / 10 : 1;
      l.push({ a: Math.round(p[3] * q * (0.92 + R() * 0.16) * 100) / 100, n: t(p[0], p[1]), q });
    }
    upis(d, { v, f: v, l, s: 'mani', h: pd(iz(9, 19)) + ':' + pd(iz(0, 59)) });
  };
  const OB = {
      kredit: [t('Rata kredita', 'Loan instalment'), 24500, 23, 'rata'],
      kom: [t('Komunalije', 'Building utilities'), 9800, 15, 'komunalije'],
      struja: [t('Struja', 'Electricity'), 4200, 7, 'struja'],
      tel: [t('Telefon i internet', 'Phone and internet'), 3900, 10, 'telefon'],
      ter: [t('Teretana', 'Gym'), 3500, 3, 'teretana'],
      film: [t('Filmovi i serije', 'Streaming'), 990, 12, 'pretplata'],
    },
    GO = {
      soft: [t('Kancelarijski softver', 'Office software'), 10900, 9, 'softver', 1],
      reg: [t('Registracija auta', 'Car registration'), 28400, 17, 'registracija', 2, 'r'],
      por: [t('Porez na imovinu', 'Property tax'), 9400, 20, 'porez', 3],
      serv: [t('Servis auta', 'Car service'), 36500, 12, 'autoservis', 5, 's'],
      osig: [t('Osiguranje stana', 'Home insurance'), 7800, 21, 'osigstana', 7],
    };
  /* gifts: id, name, year of birth, day, months from now, amount */
  const PK = [
    ['mia', 'Mia', 2012, 14, 1, 6000],
    ['otac', t('Tata', 'Dad'), 1956, 8, 4, 8000],
    ['sara', 'Sara', 1988, 22, 8, 7000],
  ];
  for (let k = -12; k <= 0; k++) {
    for (const [id, o] of Object.entries(OB))
      upis(dan(k, o[2]), {
        v: o[0],
        l: [{ a: id === 'struja' ? iz(3300, 5600) : id === 'kom' ? iz(9300, 10900) : o[1], va: o[3] }],
        s: id === 'struja' || id === 'kom' ? 'mejl' : 'ob',
      });
    for (const o of Object.values(GO))
      if ((mb(k) + 12 - mb(0)) % 12 === o[4] % 12 && k < 0)
        upis(dan(k, o[2]), { v: o[0], l: [{ a: Math.round(o[1] * 0.96), va: o[3] }], s: 'rucno', g: 1 });
    upis(dan(k, 5), { v: t('Plata', 'Salary'), tip: 'u', pl: 1, iz: 158000, r: 'tekuci', s: 'rucno' });
    if (k < 0 || D.getDate() >= 6) {
      upis(dan(k, 6), {
        v: t('Na štednju', 'To savings'),
        tip: 'p',
        iz: k % 3 ? 15000 : 20000,
        od: 'tekuci',
        u: 'stednja',
        s: 'rucno',
      });
    }
    if ([-10, -7, -4].includes(k))
      upis(dan(k, 16), {
        v: t('Sa štednje', 'From savings'),
        tip: 'p',
        iz: [25000, 30000, 20000][(-k - 4) / 3],
        od: 'stednja',
        u: 'tekuci',
        s: 'rucno',
      });
    for (const p of PK)
      if ((mb(k) + 12 - mb(0)) % 12 === p[4] % 12 && k < 0)
        upis(dan(k, p[3] - 2), {
          v: t('Poklon – ', 'Gift – ') + p[1],
          l: [{ a: Math.round(p[5] * 0.9), va: 'poklon' }],
          s: 'rucno',
          za: p[0],
        });
    for (let i = 0; i < 8; i++) racun(dan(k, 1 + i * 4 - (i > 6 ? 1 : 0)), R() < 0.6 ? LI : DU, P, iz(4, 9));
    for (let i = 0; i < 6; i++)
      upis(dan(k, iz(1, 28)), {
        v:
          t('Dostava – ', 'Delivery – ') +
          el(
            t(
              ['Picerija Oro', 'Roštilj Dren', 'Azijska kuhinja'],
              ['Oro Pizza', 'Dren Grill', 'Asian Kitchen'],
            ),
          ),
        l: [{ a: iz(850, 1750), va: 'dostava' }],
        s: 'mejl',
      });
    for (let i = 0; i < 2; i++)
      upis(dan(k, iz(4, 27)), {
        v: t('Kafe Terasa', 'Terrace Café'),
        l: [{ a: iz(500, 1900), va: 'restoran' }],
        r: 'kes',
        s: 'rucno',
      });
    for (const d of [6, 21]) upis(dan(k, d), { v: PU, l: [{ a: iz(4800, 6400), va: 'gorivo' }], s: 'mani' });
    for (let i = 0; i < 3; i++)
      upis(dan(k, iz(1, 28)), {
        v: t('Parking servis', 'City parking'),
        l: [{ a: el([60, 110, 220]), va: 'parking' }],
        s: 'mejl',
      });
    racun(dan(k, iz(8, 12)), IR, DR, 4);
    racun(dan(k, iz(16, 26)), NA, AP, 2);
    if (k % 2)
      upis(dan(k, iz(5, 25)), {
        v: t('Butik Lana', 'Lana Boutique'),
        l: [{ a: iz(3900, 8900), va: 'odeca' }],
        s: 'rucno',
      });
    upis(dan(k, iz(3, 26)), {
      v: t('Knjižara Strana', 'Strana Books'),
      l: [{ a: iz(900, 2400), va: 'knjiga' }],
      s: 'rucno',
    });
    if (k % 3 === 0)
      upis(dan(k, iz(9, 24)), {
        v: t('Pozorište', 'Theatre'),
        l: [{ a: iz(1200, 3000), va: 'karte' }],
        s: 'mejl',
      });
  }
  const kt = 'd' + (n + 1) + '|0';
  upis(dan(-4, 14), {
    v: t('Tehno centar – telefon', 'Tehno Centre – phone'),
    l: [{ a: 52900, va: 'elektronika' }],
    s: 'rucno',
    j: 1,
  });
  const ks = 'd' + (n + 1) + '|0';
  upis(dan(-9, 18), {
    v: t('Tehno centar – usisivač', 'Tehno Centre – vacuum cleaner'),
    l: [{ a: 27900, va: 'elektronika' }],
    s: 'rucno',
    j: 1,
  });
  /* devices: purchases and later costs */
  [-10, -7, -4, -1].forEach((k) =>
    upis(dan(k, 17), {
      v: t('Tehno centar – filteri za vodu', 'Tehno Centre – water filters'),
      l: [{ a: k < -5 ? 1890 : 2150, va: 'ciscenje' }],
      s: 'rucno',
    }),
  );
  upis(dan(-6, 20), {
    v: t('Servis veš mašine', 'Washing machine repair'),
    l: [{ a: 7800, va: 'elektronika' }],
    s: 'rucno',
    j: 1,
  });
  const kv = ds(new Date(D.getFullYear() - 2, D.getMonth(), D.getDate() + 19)),
    TC = t('Tehno centar', 'Tehno Centre');
  upis(dan(-10, 11), {
    v: t('Domen za blog', 'Blog domain'),
    l: [{ a: 1900, va: 'softver' }],
    s: 'mejl',
    g: 1,
  });
  const pre = (k) => ds(new Date(D.getFullYear(), D.getMonth(), D.getDate() - k)),
    cs = [];
  upis(pre(2), { v: LI, l: [{ a: 2140, va: 'hrana-ost' }], s: 'rucno' });
  const red = (d, h, v, p, q, a) => {
    const [y, m, g] = d.split('-');
    cs.push(
      ['Promet prodaja', +g + '.' + +m + '.' + y + '. ' + h, v, v, p, (a / q).toFixed(2), q, a.toFixed(2)]
        .map((s) => '"' + s + '"')
        .join(','),
    );
  };
  const C = [
    [
      pre(2),
      '18:12:40',
      LI,
      [
        [P[0], 1.2, 168],
        [P[11], 1, 560],
        [P[12], 1, 890],
        [P[13], 1, 522],
      ],
    ],
    [
      pre(1),
      '17:35:10',
      DU,
      [
        [P[2], 1.1, 198],
        [P[8], 2, 330],
        [P[6], 1, 120],
        [['Humus 200g', 'Hummus 200g'], 1, 285],
      ],
    ],
    [
      pre(1),
      '17:58:02',
      IR,
      [
        [DR[0], 1, 450],
        [['Sunđer za kupanje', 'Bath sponge'], 1, 190],
      ],
    ],
    [pre(0), '08:20:33', NA, [[AP[1], 1, 760]]],
  ];
  for (const [d, h, v, l] of C) for (const [p, q, a] of l) red(d, h, v, t(p[0], p[1]), q, a);
  const sad = dn + 'T' + pd(D.getHours()) + ':' + pd(D.getMinutes()) + ':' + pd(D.getSeconds()),
    rac = (n, p, val, st, r) => ({ n, p, val, st, r, d: dn, t: sad });
  upis(pre(2), { v: t('Poklon kartica', 'Gift card'), l: [{ a: 3500, va: 'poklon' }], s: 'rucno', za: 'ng' });
  /* balance checks: one from two weeks ago that matches, and one today with a difference of 1,250 */
  const ps = (x, d, q) => x.d > d || (x.d === d && (x.h ? x.d + 'T' + x.h : x.t || '') > q),
    uc = (d1, q1, d2, q2) =>
      [
        ...Object.values(mes).flatMap((m) => Object.values(m.tx)),
        { d: pre(3), l: [{ a: 1200 }], t: sad },
      ].reduce(
        (s, x) =>
          !ps(x, d1, q1) || ps(x, d2, q2) || (x.r || 'tekuci') !== 'tekuci'
            ? s
            : s +
              (x.tip === 'u'
                ? x.iz
                : x.tip === 'p'
                  ? x.u === 'tekuci'
                    ? x.iz
                    : x.od === 'tekuci'
                      ? -x.iz
                      : 0
                  : -x.l.reduce((a, l) => a + l.a, 0)),
        0,
      ),
    z2 = (v) => Math.round(v * 100) / 100;
  const d1 = pre(14),
    q1 = d1 + 'T19:30:00',
    d0 = pre(29),
    q0 = d0 + 'T18:10:00',
    s2 = 88400 + 21700,
    s1 = z2(s2 + 1250 - uc(d1, q1, dn, sad)),
    s0 = z2(s1 - uc(d0, q0, d1, q1));
  /* car: invented model; the last service and registration match the recorded costs */
  const sd = dan(-7, 12),
    rd = dan(-10, 17),
    gd = (d, k) => +d.slice(0, 4) - k + d.slice(4),
    sg = +sd.slice(0, 4),
    god = (n) => t(n * 15 + '.000 km ili ' + n + '. godina', n * 15 + ',000 km or year ' + n),
    cn = (sr, eg, a) => ({ n: t(sr, eg), a, g: sg }),
    os = { fu: 1, ul: 1, fk: 1 },
    rad = { 1: 1.1, 2: 1.8, 3: 1.3, 4: 1.8, 5: 1.1, 6: 2.2, 7: 1.1, 8: 1.8 },
    cen = {
      fu: cn('Filter ulja', 'Oil filter', 2400),
      ul: cn('Motorno ulje', 'Engine oil', 8600),
      fk: cn('Filter klime', 'Cabin filter', 3900),
      kt: cn('Kočna tečnost', 'Brake fluid', 2100),
      fv: cn('Filter vazduha', 'Air filter', 4300),
      sv: cn('Svećice', 'Spark plugs', 15800),
      rad: cn('Rad', 'Labour', 5400),
    },
    auto = {
      n: t('Gradski auto', 'City car'),
      mo: '1.2',
      d: gd(sd, 4),
      rast: 4,
      cen,
      plan: Object.fromEntries(
        Object.entries(rad).map(([n, h]) => [
          n,
          {
            r: god(+n),
            l: {
              ...os,
              ...(n % 2 ? {} : { kt: 1 }),
              ...(n % 4 ? {} : { fv: 1 }),
              ...(n == 6 ? { sv: 1 } : {}),
              rad: h,
            },
          },
        ]),
      ),
      serv: Object.fromEntries(
        [
          [0, Math.round(36500 * 0.96), 33400],
          [1, 27100, 25100],
          [2, 28900, 16300],
          [3, 22300, 8200],
        ].map(([k, c, km]) => [
          's' + k,
          {
            d: gd(sd, k),
            c,
            km,
            r: god(4 - k),
            ...(k
              ? {}
              : {
                  st: [
                    [cen.fu.n, 2400],
                    [cen.ul.n, 8600],
                    [cen.fk.n, 3900],
                    [cen.kt.n, 2100],
                    [cen.fv.n, 4300],
                    [cen.rad.n, 9720],
                    [t('Metlice brisača', 'Wiper blades'), 4020],
                  ].map(([n, a]) => ({ n, a })),
                  na: t('zamenjene i metlice brisača', 'wiper blades replaced too'),
                }),
          },
        ]),
      ),
      reg: Object.fromEntries(
        [Math.round(28400 * 0.96), 25300, 23100, 21900, 20500].map((c, k) => [
          +rd.slice(0, 4) - k,
          { d: gd(rd, k), c },
        ]),
      ),
      aku: { a1: { d: dan(-20, 9), km: 18900, c: 13900, na: t('sa ugradnjom', 'including fitting') } },
      upoz: {
        n: t('Zamena prednjih guma', 'Front tyre replacement'),
        t: t('prednje gume zameniti za najviše 6000 km', 'replace front tyres within 6000 km'),
        od: sd,
        km: 39400,
        kw: t('gume', 'tyres'),
      },
    };
  const prov = {
    p1: { d: d1, t: q1, g: { tekuci: { st: s1, pst: s0, pd: d0, pt: q0 } } },
    p2: { d: dn, t: sad, g: { tekuci: { st: s2, pst: s1, pd: d1, pt: q1 } } },
  };
  return {
    csv:
      '"Tip računa","Datum","Naziv kompanije","Mesto","Naziv artikla","Cena","Količina","Ukupan iznos"\n' +
      cs.join('\n'),
    st: {
      ...Object.fromEntries(Object.entries(mes).map(([k, v]) => ['mes/' + k, v])),
      'mejl/a1': {
        d: pre(1),
        v: t('Online prodavnica', 'Online shop'),
        skip: 1,
        n: t('Porudžbina 48213, iznos nije u mejlu', 'Order 48213, amount missing from the email'),
        s: 'mejl',
        t: sad,
      },
      'mejl/a2': {
        d: pre(3),
        v: t('Popravka obuće', 'Shoe repair'),
        l: [{ a: 1200, va: 'ostalo' }],
        pr: 1,
        s: 'mejl',
        t: sad,
      },
      'sif/vrste': { m: mapa(V, (v, i) => ({ n: t(v[0], v[1]), g: v[2], r: i })) },
      'sif/artvrste': { m: mapa(A, (v) => ({ n: t(v[0], v[1]), k: v[2] })) },
      'sif/pravila': { m: pr },
      'sif/artikli': { m: {} },
      'sif/prodavnice': { m: pro },
      'sif/obaveze': {
        m: {
          ...mapa(OB, (o) => ({ n: o[0], iz: o[1], dan: o[2], va: o[3], kw: o[0].toLowerCase() })),
          ...mapa(GO, (o) => ({
            n: o[0],
            iz: o[1],
            dan: o[2],
            va: o[3],
            kw: o[0].toLowerCase(),
            mes: mb(o[4]),
            ...(o[5] && { vo: o[5] }),
          })),
          ...Object.fromEntries(
            PK.map((p) => [
              'g_' + p[0],
              {
                n: t('Poklon: ', 'Gift: ') + p[1],
                ime: p[1],
                za: p[0],
                rg: p[2],
                mes: mb(p[4]),
                dan: p[3],
                iz: p[5],
                va: 'poklon',
                kw: 'gift ' + p[0],
              },
            ]),
          ),
          g_ng: {
            n: t('Praznični pokloni', 'Holiday gifts'),
            ime: t('Praznici, svi', 'Holidays, everyone'),
            za: 'ng',
            mes: mb(0),
            dan: 28,
            iz: 9000,
            va: 'poklon',
            kw: 'gift ng',
          },
          kurs1: {
            n: t('Online kurs', 'Online course'),
            val: 'EUR',
            ev: 9.99,
            iz: 1169,
            dan: 28,
            va: 'pretplata',
            r: 'devizni',
            kw: 'online',
            do: mm(-3),
          },
          kurs2: {
            n: t('Online kurs', 'Online course'),
            val: 'EUR',
            ev: 12.5,
            iz: 1463,
            dan: 28,
            va: 'pretplata',
            r: 'devizni',
            kw: 'online',
            poc: mm(-2),
          },
        },
      },
      'sif/provere': { m: prov },
      'sif/auto': auto,
      'sif/uredjaji': {
        m: {
          u1: {
            n: t('Aparat za kafu', 'Coffee machine'),
            mo: 'Aroma 200',
            d: kv,
            p: TC,
            c: 38900,
            z: 'https://example.com/',
          },
          u2: {
            n: t('Usisivač', 'Vacuum cleaner'),
            mo: 'Vento S',
            d: dan(-9, 18),
            p: TC,
            c: 27900,
            ku: ks,
            z: 'https://example.com/',
          },
          u3: { n: t('Telefon', 'Phone'), mo: 'Nova 5', d: dan(-4, 14), p: TC, c: 52900, ku: kt },
          u4: {
            n: t('Bokal za vodu', 'Water jug'),
            d: dan(-14, 8),
            p: TC,
            c: 3400,
            r: t('filteri za vodu', 'water filters'),
          },
          u5: {
            n: t('Veš mašina', 'Washing machine'),
            mo: 'Lavanda 8',
            d: dan(-40, 3),
            p: TC,
            c: 46500,
            r: t('servis veš', 'washing machine repair'),
            z: 'https://example.com/',
          },
          u6: {
            n: t('Klima', 'Air conditioner'),
            mo: 'Polar 12',
            d: dan(-8, 2),
            p: TC,
            c: 49900,
            g: dan(52, 2),
            z: 'https://example.com/',
          },
        },
      },
      'sif/racuni': {
        m: {
          a: rac(t('Tekući račun 1', 'Current account 1'), 'tekuci', 'RSD', 88400, 1),
          b: rac(t('Tekući račun 2', 'Current account 2'), 'tekuci', 'RSD', 21700, 2),
          k: rac(t('Keš', 'Cash'), 'kes', 'RSD', 9500, 3),
          s: rac(t('Štednja', 'Savings'), 'stednja', 'EUR', 2150, 4),
          dv: rac(t('Devizni račun', 'Foreign currency account'), 'devizni', 'EUR', 420, 5),
        },
      },
      'sif/opste': {
        kurs: 117,
        punoOd: mm(-12),
        xlDo: '2000-01-01',
        rezerva: 30000,
        prilivi: {
          plata: {
            n: t('Plata', 'Salary'),
            iz: 158000,
            svaki: 1,
            dan: 5,
            on: true,
            mes: D.getDate() < 5 ? m0 : mm(1),
          },
        },
      },
    },
  };
}
/* in-memory database: changes last until the page is reloaded */
function demoBaza(st) {
  const subs = [],
    ob = (x) => x && typeof x === 'object' && !Array.isArray(x),
    sp = (a, b) => {
      const o = { ...a };
      for (const k in b) o[k] = ob(b[k]) ? sp(ob(o[k]) ? o[k] : {}, b[k]) : b[k];
      return o;
    },
    kl = (x) => JSON.parse(JSON.stringify(x));
  const slika = (c) => {
      const docs = Object.keys(st)
        .filter((p) => p.startsWith(c + '/'))
        .map((p) => ({ id: p.slice(c.length + 1), data: () => st[p] }));
      return { docs, size: docs.length, metadata: { fromCache: false } };
    },
    javi = (p) => setTimeout(() => subs.forEach((s) => p.startsWith(s.c + '/') && s.f(slika(s.c))), 0);
  return {
    doc: (p) => ({
      get: async () => ({ exists: !!st[p], data: () => st[p], metadata: { fromCache: false } }),
      set: async (d) => {
        st[p] = kl(d);
        javi(p);
      },
      update: async (d) => {
        st[p] = sp(st[p] || {}, kl(d));
        javi(p);
      },
    }),
    collection: (c) => ({
      onSnapshot: (f) => {
        subs.push({ c, f });
        setTimeout(() => f(slika(c)), 0);
      },
    }),
  };
}
