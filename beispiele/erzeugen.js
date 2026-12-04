// Erzeugt die Beispiel-Wohnungen als .grundriss.json (Aufruf: node beispiele/erzeugen.js)
// Koordinaten in cm, Wände über ihre Mittellinie. Raumflächen = Mittellinien-Rechteck minus halbe Wandstärken.
const fs = require('fs'), path = require('path');
let n = 0; const uid = () => 'b' + (++n).toString(36).padStart(5, '0');
const PAL = ['#fde68a', '#bfdbfe', '#bbf7d0', '#fecaca', '#ddd6fe', '#fbcfe8', '#c7d2fe', '#fed7aa', '#a5f3fc', '#e5e7eb'];
const DEF = { // Breite, Tiefe, Höhe (3D), Höhe über Boden
  sofa: [220, 90, 85], sofa_l: [260, 180, 85], sessel: [80, 80, 85], couchtisch: [110, 60, 45], tv: [180, 45, 50], regal: [100, 35, 200], pflanze: [50, 50, 120],
  essgruppe: [180, 170, 75], tisch: [140, 80, 75], tisch_rund: [110, 110, 75], stuhl: [45, 50, 90], bett2: [180, 200, 90], bett1: [90, 200, 90], nachttisch: [45, 40, 55],
  schrank: [200, 60, 220], kommode: [120, 45, 85], kuechenzeile: [280, 60, 90], herd: [60, 60, 90], spuele: [80, 60, 90], spuelmaschine: [60, 60, 85], kuehlschrank: [60, 65, 180],
  insel: [180, 90, 90], wc: [38, 60, 80], waschbecken: [60, 45, 85], doppelwt: [140, 50, 85], dusche: [90, 90, 200], badewanne: [170, 75, 58], waschmaschine: [60, 60, 85],
  trockner: [60, 60, 85], schreibtisch: [140, 70, 75], buerostuhl: [60, 60, 100], garderobe: [120, 40, 180], heizkoerper: [100, 12, 60], kasten: [100, 100, 100]
};
const NAMES = { sofa: 'Sofa', sofa_l: 'Ecksofa', sessel: 'Sessel', couchtisch: 'Couchtisch', tv: 'TV-Board', regal: 'Regal', pflanze: 'Pflanze', essgruppe: 'Essgruppe', tisch: 'Tisch',
  tisch_rund: 'Runder Tisch', stuhl: 'Stuhl', bett2: 'Doppelbett', bett1: 'Einzelbett', nachttisch: 'Nachttisch', schrank: 'Kleiderschrank', kommode: 'Kommode', kuechenzeile: 'Küchenzeile',
  herd: 'Herd', spuele: 'Spüle', spuelmaschine: 'Spülmaschine', kuehlschrank: 'Kühlschrank', insel: 'Kochinsel', wc: 'WC', waschbecken: 'Waschbecken', doppelwt: 'Doppelwaschtisch',
  dusche: 'Dusche', badewanne: 'Badewanne', waschmaschine: 'Waschmaschine', trockner: 'Trockner', schreibtisch: 'Schreibtisch', buerostuhl: 'Bürostuhl', garderobe: 'Garderobe',
  heizkoerper: 'Heizkörper', kasten: 'Objekt (frei)' };
const Z0 = { heizkoerper: 15 };
const AW = 36.5, TW = 24, IW = 11.5; // Außenwand, tragende Innenwand, Trennwand

function plan(name, W, H, opt = {}) {
  const walls = [], rooms = [], openings = [], items = [], texts = [];
  const wall = (x1, y1, x2, y2, t) => { const w = { id: uid(), x1, y1, x2, y2, t }; walls.push(w); return w; };
  // Außenwände im Uhrzeigersinn
  const outer = [wall(0, 0, W, 0, AW), wall(W, 0, W, H, AW), wall(W, H, 0, H, AW), wall(0, H, 0, 0, AW)];
  const findWall = (x, y) => walls.find(w => {
    const ex = w.x2 - w.x1, ey = w.y2 - w.y1, L2 = ex * ex + ey * ey, t = ((x - w.x1) * ex + (y - w.y1) * ey) / L2;
    return t > 0 && t < 1 && Math.hypot(w.x1 + ex * t - x, w.y1 + ey * t - y) < 0.5;
  });
  // Wandstärke der Wand, die eine Rechteckseite begrenzt
  const sideT = (axis, c, a, b) => {
    const w = walls.find(w => axis === 'y' ? (Math.abs(w.y1 - c) < .5 && Math.abs(w.y2 - c) < .5 && Math.min(w.x1, w.x2) < b - 1 && Math.max(w.x1, w.x2) > a + 1)
      : (Math.abs(w.x1 - c) < .5 && Math.abs(w.x2 - c) < .5 && Math.min(w.y1, w.y2) < b - 1 && Math.max(w.y1, w.y2) > a + 1));
    return w ? w.t : 0;
  };
  const api = {
    walls, outer,
    w: wall,
    room(name, x0, y0, x1, y1, o = {}) {
      const tT = sideT('y', y0, x0, x1), tB = sideT('y', y1, x0, x1), tL = sideT('x', x0, y0, y1), tR = sideT('x', x1, y0, y1);
      const r = { minX: x0 + tL / 2, minY: y0 + tT / 2, maxX: x1 - tR / 2, maxY: y1 - tB / 2 };
      const R = o.pts ? o.pts : [{ x: r.minX, y: r.minY }, { x: r.maxX, y: r.minY }, { x: r.maxX, y: r.maxY }, { x: r.minX, y: r.maxY }];
      const pts = R.map(p => ({ x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 }));
      rooms.push({ id: uid(), name, pts, seed: { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, color: o.color || PAL[rooms.length % PAL.length], factor: o.factor ?? 100, free: false });
      return r; // Innenmaße für die Möblierung
    },
    // Öffnung an Punkt (x,y) auf einer Wand; into = Punkt im Raum, in den die Tür aufschlägt
    op(type, x, y, w, o = {}) {
      const W_ = findWall(x, y); if (!W_) throw new Error(`${name}: keine Wand bei ${x},${y}`);
      const L = Math.hypot(W_.x2 - W_.x1, W_.y2 - W_.y1), ux = (W_.x2 - W_.x1) / L, uy = (W_.y2 - W_.y1) / L, d = (x - W_.x1) * ux + (y - W_.y1) * uy;
      const op = { id: uid(), type, wallId: W_.id, d: Math.round(d * 10) / 10, w };
      if (type === 'door') { const nx = -uy, ny = ux, t = o.into || [x + nx, y + ny]; op.side = Math.sign((t[0] - x) * nx + (t[1] - y) * ny) || 1; op.flip = !!o.flip; }
      if (o.oh) op.oh = o.oh; if (o.sill != null) op.sill = o.sill;
      openings.push(op); return op;
    },
    // Möbel: (x,y) = Mittelpunkt
    it(kind, x, y, rot = 0, o = {}) {
      const d = DEF[kind]; items.push({ id: uid(), kind, label: o.label || NAMES[kind], x: Math.round(x), y: Math.round(y), w: o.w || d[0], h: o.h || d[1], rot, hz: o.hz || d[2], z: o.z ?? (Z0[kind] || 0) });
    },
    text(t, x, y, size = 24) { texts.push({ id: uid(), x, y, text: t, size }); },
    build(extra = {}) {
      const fl = { id: uid(), name: opt.floor || 'Erdgeschoss', h: opt.h || 250, slab: 20, roof: opt.roof || { type: 'none', pitch: 35, dir: 'x', ov: 40, eave: null },
        walls, rooms, openings, items, texts, dims: [], bg: null };
      return { version: 2, id: uid() + 'proj', name, grid: 10, floors: [fl], cur: 0, images: {},
        opts: { wallT: 24, autoWalls: true, doorW: 88.5, winW: 120, openW: 100, snapGrid: true, snapObj: true, showGrid: true, showDims: true, showBelow: true, autoDims: false },
        meta: Object.assign({ addr: '', client: '', author: '', north: 0, showNorth: true }, extra.meta || {}) };
    }
  };
  return api;
}

const out = [];

/* ---------- 1) 2 Zimmer, ca. 43 m² ---------- */
{
  const p = plan('Beispiel 1 – 2-Zimmer-Wohnung', 780, 640);
  p.w(0, 360, 780, 360, IW); p.w(450, 0, 450, 360, IW); p.w(260, 360, 260, 640, IW); p.w(520, 360, 520, 640, IW);
  const wo = p.room('Wohnzimmer', 0, 0, 450, 360), sz = p.room('Schlafzimmer', 450, 0, 780, 360), ku = p.room('Küche', 0, 360, 260, 640),
    fl = p.room('Flur', 260, 360, 520, 640, { color: '#e5e7eb' }), ba = p.room('Bad', 520, 360, 780, 640, { color: '#a5f3fc' });
  p.op('door', 390, 640, 101, { into: [390, 500] }); p.op('door', 395, 360, 88.5, { into: [395, 200] }); p.op('door', 260, 585, 88.5, { into: [130, 585] });
  p.op('door', 520, 500, 76, { into: [650, 500] }); p.op('door', 450, 290, 88.5, { into: [600, 290] });
  p.op('window', 225, 0, 150); p.op('window', 0, 180, 100); p.op('window', 615, 0, 120); p.op('window', 780, 180, 100); p.op('window', 0, 500, 100); p.op('window', 780, 500, 60);
  p.it('sofa', wo.minX + 160, wo.maxY - 55, 180); p.it('couchtisch', wo.minX + 160, wo.maxY - 160); p.it('tv', wo.minX + 160, wo.minY + 23); p.it('regal', wo.maxX - 18, wo.minY + 90, 90); p.it('pflanze', wo.minX + 30, wo.minY + 30);
  p.it('bett2', sz.minX + 150, sz.minY + 100); p.it('nachttisch', sz.minX + 35, sz.minY + 20); p.it('schrank', sz.maxX - 30, sz.maxY - 110, 270, { w: 180 });
  p.it('kuechenzeile', ku.minX + 30, ku.minY + 130, 90, { w: 240 }); p.it('tisch_rund', ku.maxX - 60, ku.minY + 65, 0, { w: 90, h: 90 });
  p.it('garderobe', fl.minX + 70, fl.minY + 20, 0, { w: 100 });
  p.it('dusche', ba.maxX - 45, ba.minY + 45); p.it('wc', ba.maxX - 30, ba.maxY - 45, 270); p.it('waschbecken', ba.minX + 70, ba.minY + 23); p.it('waschmaschine', ba.minX + 40, ba.maxY - 30);
  out.push(['beispiel-1-2-zimmer-43qm', p.build({ meta: { addr: 'Musterstraße 1, 12345 Musterstadt' } })]);
}

/* ---------- 2) 3 Zimmer, ca. 64 m², mit Balkon ---------- */
{
  const p = plan('Beispiel 2 – 3-Zimmer-Wohnung mit Balkon', 960, 760);
  p.w(380, 0, 380, 760, TW); p.w(600, 0, 600, 760, TW); p.w(0, 440, 380, 440, IW); p.w(380, 260, 600, 260, IW); p.w(600, 380, 960, 380, IW);
  const wo = p.room('Wohnzimmer', 0, 0, 380, 440), ku = p.room('Küche', 0, 440, 380, 760), ba = p.room('Bad', 380, 0, 600, 260, { color: '#a5f3fc' }),
    fl = p.room('Flur', 380, 260, 600, 760, { color: '#e5e7eb' }), sz = p.room('Schlafzimmer', 600, 0, 960, 380), kz = p.room('Kinderzimmer', 600, 380, 960, 760);
  p.room('Balkon', -200, 40, 0, 400, { factor: 25, color: '#e5e7eb', pts: [{ x: -170, y: 60 }, { x: -18.25, y: 60 }, { x: -18.25, y: 380 }, { x: -170, y: 380 }] });
  p.op('door', 490, 760, 101, { into: [490, 600] }); p.op('door', 380, 350, 88.5, { into: [200, 350] }); p.op('door', 380, 600, 88.5, { into: [200, 600] });
  p.op('door', 500, 260, 76, { into: [500, 400] }); p.op('door', 600, 320, 88.5, { into: [780, 320] }); p.op('door', 600, 560, 88.5, { into: [780, 560] });
  p.op('window', 190, 0, 150); p.op('window', 0, 220, 250); p.op('window', 0, 600, 100); p.op('window', 190, 760, 120); p.op('window', 490, 0, 60);
  p.op('window', 780, 0, 120); p.op('window', 960, 190, 100); p.op('window', 960, 570, 120); p.op('window', 780, 760, 100);
  p.it('sofa_l', wo.minX + 140, wo.maxY - 100, 180); p.it('couchtisch', wo.minX + 170, wo.maxY - 220); p.it('tv', wo.minX + 160, wo.minY + 23); p.it('pflanze', wo.maxX - 30, wo.minY + 30);
  p.it('kuechenzeile', ku.minX + 160, ku.maxY - 30, 180); p.it('kuehlschrank', ku.maxX - 33, ku.maxY - 30, 180); p.it('essgruppe', ku.minX + 150, ku.minY + 100);
  p.it('badewanne', ba.minX + 104, ba.minY + 38, 0, { w: 170 }); p.it('wc', ba.maxX - 30, ba.maxY - 50, 270); p.it('waschbecken', ba.minX + 30, ba.maxY - 60, 90);
  p.it('garderobe', fl.minX + 20, fl.maxY - 120, 90, { w: 120 }); p.it('waschmaschine', fl.minX + 30, fl.minY + 30); p.it('regal', fl.maxX - 18, fl.minY + 160, 270);
  p.it('bett2', sz.minX + 160, sz.minY + 100); p.it('nachttisch', sz.minX + 45, sz.minY + 20); p.it('nachttisch', sz.minX + 275, sz.minY + 20); p.it('schrank', sz.maxX - 110, sz.maxY - 30, 180);
  p.it('bett1', kz.maxX - 45, kz.maxY - 100); p.it('schreibtisch', kz.minX + 100, kz.maxY - 35, 180, { w: 120 }); p.it('buerostuhl', kz.minX + 100, kz.maxY - 95); p.it('regal', kz.minX + 70, kz.minY + 18);
  out.push(['beispiel-2-3-zimmer-64qm', p.build({ meta: { addr: 'Musterstraße 2, 12345 Musterstadt' } })]);
}

/* ---------- 3) 4 Zimmer, ca. 77 m² ---------- */
{
  const p = plan('Beispiel 3 – 4-Zimmer-Wohnung', 1140, 780);
  p.w(440, 0, 440, 780, TW); p.w(0, 480, 440, 480, IW); p.w(440, 370, 1140, 370, IW); p.w(440, 500, 1140, 500, IW);
  p.w(760, 0, 760, 370, IW); p.w(760, 500, 760, 780, IW); p.w(980, 500, 980, 780, IW);
  const wo = p.room('Wohnzimmer', 0, 0, 440, 480), ku = p.room('Küche', 0, 480, 440, 780), sz = p.room('Schlafzimmer', 440, 0, 760, 370),
    k1 = p.room('Kinderzimmer', 760, 0, 1140, 370), fl = p.room('Flur', 440, 370, 1140, 500, { color: '#e5e7eb' }), k2 = p.room('Gästezimmer', 440, 500, 760, 780),
    ba = p.room('Bad', 760, 500, 980, 780, { color: '#a5f3fc' }), ab = p.room('Abstellraum', 980, 500, 1140, 780, { color: '#e5e7eb' });
  p.op('door', 1140, 435, 101, { into: [1000, 435] }); p.op('door', 440, 425, 88.5, { into: [220, 425] }); p.op('opening', 220, 480, 140);
  p.op('door', 600, 370, 88.5, { into: [600, 200] }); p.op('door', 950, 370, 88.5, { into: [950, 200] }); p.op('door', 600, 500, 88.5, { into: [600, 650] });
  p.op('door', 870, 500, 76, { into: [870, 650] }); p.op('door', 1060, 500, 76, { into: [1060, 650] });
  p.op('window', 220, 0, 200); p.op('window', 0, 240, 150); p.op('window', 0, 630, 100); p.op('window', 220, 780, 120); p.op('window', 600, 0, 120);
  p.op('window', 950, 0, 150); p.op('window', 1140, 185, 100); p.op('window', 600, 780, 100); p.op('window', 870, 780, 60);
  p.it('sofa', wo.minX + 140, wo.maxY - 55, 180); p.it('sessel', wo.maxX - 60, wo.maxY - 240, 270); p.it('couchtisch', wo.minX + 140, wo.maxY - 160); p.it('tv', wo.minX + 140, wo.minY + 23);
  p.it('regal', wo.maxX - 18, wo.minY + 100, 90); p.it('pflanze', wo.minX + 30, wo.minY + 30);
  p.it('kuechenzeile', ku.minX + 30, ku.minY + 160, 90, { w: 260 }); p.it('kuehlschrank', ku.maxX - 33, ku.maxY - 30, 180); p.it('essgruppe', ku.maxX - 170, ku.minY + 120, 0, { w: 160, h: 160 });
  p.it('bett2', sz.minX + 150, sz.minY + 100); p.it('nachttisch', sz.minX + 35, sz.minY + 20); p.it('schrank', sz.maxX - 30, sz.maxY - 120, 270, { w: 160 });
  p.it('bett1', k1.maxX - 45, k1.minY + 100); p.it('schreibtisch', k1.minX + 80, k1.minY + 35, 0, { w: 120 }); p.it('buerostuhl', k1.minX + 80, k1.minY + 95, 180); p.it('kommode', k1.minX + 80, k1.maxY - 23, 180, { w: 100 });
  p.it('bett1', k2.minX + 45, k2.maxY - 100); p.it('kommode', k2.maxX - 23, k2.minY + 80, 270, { w: 100 });
  p.it('dusche', ba.minX + 45, ba.maxY - 45); p.it('wc', ba.maxX - 30, ba.maxY - 50, 270); p.it('waschbecken', ba.maxX - 23, ba.minY + 75, 270);
  p.it('waschmaschine', ab.minX + 32, ab.maxY - 30); p.it('trockner', ab.maxX - 32, ab.maxY - 30); p.it('garderobe', fl.maxX - 200, fl.minY + 20, 0, { w: 140 });
  out.push(['beispiel-3-4-zimmer-77qm', p.build({ meta: { addr: 'Musterstraße 3, 12345 Musterstadt' } })]);
}

/* ---------- 4) 5 Zimmer, ca. 91 m², mit Balkon ---------- */
{
  const p = plan('Beispiel 4 – 5-Zimmer-Wohnung mit Balkon', 1300, 800);
  p.w(460, 0, 460, 800, TW); p.w(0, 480, 460, 480, IW); p.w(460, 380, 1300, 380, IW); p.w(460, 510, 1300, 510, IW);
  p.w(800, 0, 800, 380, IW); p.w(1060, 0, 1060, 380, IW); p.w(780, 510, 780, 800, IW); p.w(1020, 510, 1020, 800, IW); p.w(1160, 510, 1160, 800, IW);
  const wo = p.room('Wohnzimmer', 0, 0, 460, 480), ku = p.room('Küche', 0, 480, 460, 800), sz = p.room('Schlafzimmer', 460, 0, 800, 380),
    k1 = p.room('Kinderzimmer', 800, 0, 1060, 380), az = p.room('Arbeitszimmer', 1060, 0, 1300, 380), fl = p.room('Flur', 460, 380, 1300, 510, { color: '#e5e7eb' }),
    k2 = p.room('Kinderzimmer 2', 460, 510, 780, 800), ba = p.room('Bad', 780, 510, 1020, 800, { color: '#a5f3fc' }), wc = p.room('Gäste-WC', 1020, 510, 1160, 800, { color: '#a5f3fc' }),
    ab = p.room('Abstellraum', 1160, 510, 1300, 800, { color: '#e5e7eb' });
  p.room('Balkon', 60, -150, 400, 0, { factor: 25, color: '#e5e7eb', pts: [{ x: 60, y: -150 }, { x: 400, y: -150 }, { x: 400, y: -18.25 }, { x: 60, y: -18.25 }] });
  p.op('door', 1300, 445, 101, { into: [1150, 445] }); p.op('door', 460, 430, 88.5, { into: [230, 430] }); p.op('opening', 230, 480, 140);
  p.op('door', 630, 380, 88.5, { into: [630, 200] }); p.op('door', 930, 380, 88.5, { into: [930, 200] }); p.op('door', 1180, 380, 88.5, { into: [1180, 200] });
  p.op('door', 620, 510, 88.5, { into: [620, 650] }); p.op('door', 900, 510, 76, { into: [900, 650] }); p.op('door', 1090, 510, 63.5, { into: [1090, 650] }); p.op('door', 1230, 510, 63.5, { into: [1230, 650] });
  p.op('window', 230, 0, 250); p.op('window', 0, 240, 150); p.op('window', 0, 640, 100); p.op('window', 230, 800, 150); p.op('window', 630, 0, 150);
  p.op('window', 930, 0, 120); p.op('window', 1180, 0, 100); p.op('window', 1300, 190, 100); p.op('window', 620, 800, 120); p.op('window', 900, 800, 80); p.op('window', 1090, 800, 60);
  p.it('sofa_l', wo.minX + 140, wo.maxY - 100, 180); p.it('couchtisch', wo.minX + 170, wo.maxY - 220); p.it('tv', wo.maxX - 23, wo.maxY - 180, 270); p.it('pflanze', wo.maxX - 30, wo.minY + 30); p.it('regal', wo.minX + 18, wo.minY + 100, 90);
  p.it('kuechenzeile', ku.minX + 150, ku.maxY - 30, 180); p.it('insel', ku.minX + 150, ku.minY + 140); p.it('kuehlschrank', ku.maxX - 33, ku.maxY - 30, 180); p.it('tisch', ku.maxX - 90, ku.minY + 90, 90, { w: 120 });
  p.it('bett2', sz.minX + 160, sz.minY + 100); p.it('nachttisch', sz.minX + 45, sz.minY + 20); p.it('nachttisch', sz.minX + 275, sz.minY + 20); p.it('schrank', sz.maxX - 30, sz.maxY - 110, 270, { w: 160 });
  p.it('bett1', k1.maxX - 45, k1.minY + 100); p.it('schreibtisch', k1.minX + 70, k1.minY + 35, 0, { w: 110 }); p.it('buerostuhl', k1.minX + 70, k1.minY + 95, 180);
  p.it('schreibtisch', az.minX + 80, az.minY + 35, 0, { w: 140 }); p.it('buerostuhl', az.minX + 80, az.minY + 95, 180); p.it('regal', az.maxX - 18, az.maxY - 90, 270); p.it('regal', az.maxX - 18, az.maxY - 190, 270);
  p.it('bett1', k2.minX + 45, k2.maxY - 100); p.it('kommode', k2.maxX - 23, k2.maxY - 80, 270, { w: 100 }); p.it('schreibtisch', k2.maxX - 80, k2.minY + 35, 0, { w: 110 });
  p.it('badewanne', ba.minX + 38, ba.maxY - 88, 90, { w: 170 }); p.it('doppelwt', ba.maxX - 25, ba.maxY - 85, 270, { w: 130 }); p.it('waschmaschine', ba.maxX - 32, ba.minY + 32);
  p.it('wc', wc.minX + 64, wc.maxY - 32, 180); p.it('waschbecken', wc.minX + 64, wc.minY + 30, 0, { w: 50, h: 35 });
  p.it('regal', ab.minX + 68, ab.maxY - 18, 180, { w: 100 }); p.it('garderobe', fl.maxX - 250, fl.minY + 20, 0, { w: 150 });
  out.push(['beispiel-4-5-zimmer-91qm', p.build({ meta: { addr: 'Musterstraße 4, 12345 Musterstadt' } })]);
}

/* ---------- 5) 6 Zimmer im Dachgeschoss, ca. 100 m² Wohnfläche, Dachschräge an der langen Nordwand ---------- */
{
  const p = plan('Beispiel 5 – 6-Zimmer-Dachgeschosswohnung', 1420, 850,
    { floor: 'Dachgeschoss', h: 250 });
  p.w(480, 0, 480, 850, TW); p.w(0, 520, 480, 520, IW); p.w(480, 440, 1420, 440, IW); p.w(480, 570, 1420, 570, IW);
  p.w(820, 0, 820, 440, IW); p.w(1120, 0, 1120, 440, IW); p.w(800, 570, 800, 850, IW); p.w(1080, 570, 1080, 850, IW); p.w(1300, 570, 1300, 850, IW);
  // Dachschräge: lange Außenwand oben (Kniestock 1,00 m, 45°), Schräge zeigt nach innen
  p.outer[0].slope = { knee: 100, pitch: 45, side: 1 };
  const wo = p.room('Wohnzimmer', 0, 0, 480, 520), ku = p.room('Küche', 0, 520, 480, 850), sz = p.room('Schlafzimmer', 480, 0, 820, 440),
    k1 = p.room('Kinderzimmer 1', 820, 0, 1120, 440), k2 = p.room('Kinderzimmer 2', 1120, 0, 1420, 440), fl = p.room('Flur', 480, 440, 1420, 570, { color: '#e5e7eb' }),
    k3 = p.room('Kinderzimmer 3', 480, 570, 800, 850), az = p.room('Arbeitszimmer', 800, 570, 1080, 850), ba = p.room('Bad', 1080, 570, 1300, 850, { color: '#a5f3fc' }),
    hw = p.room('Hauswirtschaftsraum', 1300, 570, 1420, 850, { color: '#e5e7eb' });
  p.op('door', 1420, 505, 101, { into: [1300, 505] }); p.op('door', 480, 480, 88.5, { into: [240, 480] }); p.op('opening', 240, 520, 140);
  p.op('door', 650, 440, 88.5, { into: [650, 220] }); p.op('door', 970, 440, 88.5, { into: [970, 220] }); p.op('door', 1270, 440, 88.5, { into: [1270, 220] });
  p.op('door', 640, 570, 88.5, { into: [640, 720] }); p.op('door', 940, 570, 88.5, { into: [940, 720] }); p.op('door', 1190, 570, 76, { into: [1190, 720] }); p.op('door', 1360, 570, 63.5, { into: [1360, 720] });
  // Fenster nur in Giebel- und Traufwand ohne Schräge; Räume an der Schräge bekommen Dachflächenfenster (als Hinweis beschriftet)
  p.op('window', 0, 260, 150); p.op('window', 0, 700, 100); p.op('window', 240, 850, 150); p.op('window', 1420, 220, 120);
  p.op('window', 640, 850, 120); p.op('window', 940, 850, 100); p.op('window', 1190, 850, 60);
  p.text('Dachfenster', 240, 90, 18); p.text('Dachfenster', 650, 90, 18); p.text('Dachfenster', 970, 90, 18);
  p.it('sofa', wo.minX + 200, wo.maxY - 55, 180, { w: 240 }); p.it('sessel', wo.maxX - 60, wo.maxY - 150, 270); p.it('couchtisch', wo.minX + 200, wo.maxY - 165);
  p.it('tv', wo.minX + 23, wo.maxY - 220, 90); p.it('pflanze', wo.minX + 30, wo.maxY - 30); p.it('regal', wo.maxX - 18, wo.minY + 200, 270, { hz: 120 });
  p.it('kuechenzeile', ku.minX + 30, ku.minY + 170, 90, { w: 280 }); p.it('kuehlschrank', ku.maxX - 33, ku.maxY - 30, 180); p.it('essgruppe', ku.maxX - 170, ku.minY + 120, 0, { w: 180, h: 170 });
  p.it('bett2', sz.minX + 160, sz.maxY - 110, 180); p.it('nachttisch', sz.minX + 45, sz.maxY - 20); p.it('nachttisch', sz.minX + 275, sz.maxY - 20); p.it('kommode', sz.minX + 160, sz.minY + 30, 0, { w: 140, hz: 80 });
  p.it('bett1', k1.minX + 45, k1.maxY - 100); p.it('schreibtisch', k1.maxX - 70, k1.maxY - 90, 270, { w: 120 }); p.it('regal', k1.minX + 140, k1.minY + 18, 0, { hz: 90 });
  p.it('bett1', k2.maxX - 45, k2.maxY - 100); p.it('schreibtisch', k2.minX + 35, k2.maxY - 90, 90, { w: 120 }); p.it('kommode', k2.minX + 120, k2.minY + 25, 0, { w: 100, hz: 80 });
  p.it('bett1', k3.minX + 45, k3.maxY - 100); p.it('schrank', k3.maxX - 30, k3.maxY - 110, 270, { w: 150 }); p.it('schreibtisch', k3.maxX - 80, k3.minY + 35, 0, { w: 110 });
  p.it('schreibtisch', az.minX + 80, az.maxY - 35, 180, { w: 140 }); p.it('buerostuhl', az.minX + 80, az.maxY - 95); p.it('regal', az.maxX - 18, az.minY + 90, 270); p.it('sessel', az.maxX - 50, az.maxY - 50, 225);
  p.it('dusche', ba.minX + 45, ba.maxY - 45); p.it('badewanne', ba.maxX - 38, ba.maxY - 98, 90, { w: 170 }); p.it('wc', ba.minX + 30, ba.minY + 80, 90); p.it('waschbecken', ba.minX + 120, ba.minY + 23);
  p.it('waschmaschine', hw.minX + 50, hw.maxY - 32); p.it('trockner', hw.minX + 50, hw.maxY - 95); p.it('garderobe', fl.maxX - 230, fl.minY + 20, 0, { w: 150 });
  out.push(['beispiel-5-6-zimmer-dachgeschoss-99qm', p.build({ meta: { addr: 'Musterstraße 5, 12345 Musterstadt' } })]);
}

for (const [file, doc] of out) fs.writeFileSync(path.join(__dirname, file + '.grundriss.json'), JSON.stringify(doc, null, 1), 'utf8');
console.log(out.map(o => o[0]).join('\n'));
