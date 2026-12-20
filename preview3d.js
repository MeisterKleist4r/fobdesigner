// ---------------------------------------------------------------------------
// 3D Preview: every structure as a plain block (footprint x height), in an isometric (orthographic) view
// you can orbit. Self-contained WebGL, no libraries, works offline.
// Reads the app's own data: structures, BUILDABLES, getStructureBounds, heightOf, fobAreaRect, layerOfStructure.
// ---------------------------------------------------------------------------

const V3_ISO_YAW = 45;                       // the classic isometric angles
const V3_ISO_PITCH = 35.264;
const V3_MIN_PITCH = 3, V3_MAX_PITCH = 89;
const V3_BG = [0.043, 0.051, 0.071];         // #0b0d12, like the image export
const V3_GROUND = [0.086, 0.098, 0.133];     // #161922, the app's grid background
const V3_GRID = [0.157, 0.184, 0.247];       // #282f3f
const V3_GRID_MAJOR = [0.231, 0.278, 0.361]; // #3b475c
const V3_FOB_LINE = [0.392, 0.455, 0.545];   // #64748b
const V3_GROUND_FADE = 8;                     // the ground's rim fades into the background over this many tiles
const V3_EDGE_FACTOR = 0.55;                 // block outlines are the block colour, darker
const V3_ROUND_SIDES = 32;                   // how many flat faces make up a round part
const V3_LIGHT = [0.42, 0.8, 0.3];           // fixed in the world, so the shading stays put while you orbit

const V3_COLORS = (() => {
    const T = BUILDING_TYPES;
    return {
        [T.FOB_CENTER]: '#c2410c', [T.BREMER]: '#78716c', [T.HESCO_SMALL]: '#b4730a', [T.HESCO_TALL]: '#b4730a',
        [T.HESCO_WALL]: '#b4730a', [T.TANK_TRAP]: '#64748b', [T.BARBED_WIRE]: '#94a3b8', [T.DOOR]: '#38bdf8',
        [T.GATE]: '#38bdf8', [T.WOODEN_STEP]: '#c08457', [T.SANDBAG]: '#b59a68', [T.INDIRECT_SHELTER]: '#0369a1',
        [T.BUNKER]: '#475569', [T.RECON_TOWER]: '#0d9488', [T.DRILL]: '#f97316', [T.REFUEL_STATION]: '#0891b2',
        [T.REPAIR_STATION]: '#dc2626', [T.MORTAR]: '#ca8a04', [T.TALON]: '#e11d48', [T.STINGRAY]: '#a8946a',
        [T.MG_M2]: '#dc2626', [T.CIWS]: '#0891b2'
    };
})();

// The hedgehog: three bars of 0.125 x 0.125 x 1 at right angles through the middle of the 1 x 1 x 1 cube, the whole thing turned so the
// cube's diagonal stands upright. Then all three bars slope the same way and each rests on one end, and it is raised until those ends touch the ground.
function v3Hedgehog() {
    const k = 1 / Math.sqrt(3), c = k, sn = Math.sqrt(2) * k, ax = [1 / Math.SQRT2, -1 / Math.SQRT2, 0];   // turn (1,1,1) to straight up (height is the third value)
    const m = [];
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
        const kk = ax[r] * ax[q];
        const cross = [[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]][r][q];
        m.push((r === q ? c : 0) + (1 - c) * kk + sn * cross);
    }
    const about = [0.5, 0.5, 0.5], t = 0.0625;
    const bars = [
        { x: [0, 1], d: [0.5 - t, 0.5 + t], y: [0.5 - t, 0.5 + t] },
        { x: [0.5 - t, 0.5 + t], d: [0, 1], y: [0.5 - t, 0.5 + t] },
        { x: [0.5 - t, 0.5 + t], d: [0.5 - t, 0.5 + t], y: [0, 1] }
    ];
    let low = Infinity;                                       // the lowest corner of any bar, before lifting
    bars.forEach(p => [0, 1].forEach(a => [0, 1].forEach(b => [0, 1].forEach(e => {
        const q = [(a ? p.x[1] : p.x[0]) - about[0], (b ? p.d[1] : p.d[0]) - about[1], (e ? p.y[1] : p.y[0]) - about[2]];
        low = Math.min(low, about[2] + m[6] * q[0] + m[7] * q[1] + m[8] * q[2]);
    }))));
    return bars.map(p => Object.assign({ orient: { m, about, lift: -low } }, p));
}

// Shapes that are more than one block. Each part is a box in the unrotated footprint, in tiles:
//   x: across the width, d: across the depth, y: height above where the building stands.
//   round: true makes the part an upright cylinder inscribed in that box (a circle when the box is square);
//   round: 'x' or 'd' lays it on its side, running along the width or the depth; sides: n sets how many faces it has;
//   tilt: { about: 'x' | 'd', deg } turns a round part about its middle (positive: the +depth / +width side rises);
//   dome: true makes the part the top half of an ellipsoid: a round dome that is as wide as the part's x and d, and as tall as its y range;
//   top: { x, d } makes the part a tapered block: the part's own x and d are its bottom, and `top` is the size and place of its top;
//   orient: { m, about, lift } turns a box by any 3D rotation m (rows of a 3 x 3 matrix, in the order width, depth, height)
//   about the point `about`, then raises it by `lift`; see v3Hedgehog.
// Anything not listed here is one box: the whole footprint, as tall as its height.
const V3_SHAPES = {
    // 1 x 1 base plate, half a tile tall, with a 1 x 0.5 wall rising from its north edge (the top of the map) up to 3
    [BUILDING_TYPES.BREMER]: [
        { x: [0, 1], d: [0, 1], y: [0, 0.5] },
        { x: [0, 1], d: [0, 0.5], y: [0.5, 3] }
    ],
    // The footprint is 2 wide and 0.5 deep: a 2 long, 0.33 thick, 1 tall bag wall, centred across the depth
    [BUILDING_TYPES.SANDBAG]: [
        { x: [0, 2], d: [0.085, 0.415], y: [0, 1] }
    ],
    // The footprint is 4 wide and 1 deep: two sandbag walls (2 long, 0.33 thick) end to end, centred across the depth, 2 tall
    [BUILDING_TYPES.GATE]: [
        { x: [0, 2], d: [0.335, 0.665], y: [0, 2] },
        { x: [2, 4], d: [0.335, 0.665], y: [0, 2] }
    ],
    // A flat round pad, 3 across and 1 tall
    [BUILDING_TYPES.MORTAR]: [{ round: true, x: [0, 3], d: [0, 3], y: [0, 1] }],
    [BUILDING_TYPES.STINGRAY]: [{ round: true, x: [0, 3], d: [0, 3], y: [0, 1] }],
    // Hedgehog: three bars, 0.125 x 0.125 x 1, crossing at their middles at right angles, stood on three ends
    [BUILDING_TYPES.TANK_TRAP]: v3Hedgehog(),
    // The oil drill (3 wide, 4 deep, 10 tall): a base plate, and a tower that tapers from 1.5 x 1.5 to 1 x 1 at the very top,
    // centred on the north 3 x 3 of the plate
    [BUILDING_TYPES.DRILL]: [
        { x: [0, 3], d: [0, 4], y: [0, 1] },
        { x: [0.75, 2.25], d: [0.75, 2.25], y: [1, 10], top: { x: [1, 2], d: [1, 2] } }
    ],
    // The Vanguard CIWS (4 x 4, 3 tall): a 2 x 2 x 1 base in the middle, a round tower (diameter 1) on it that ends in a dome, a barrel (diameter 0.25, 1 long)
    // pointing north from the tower at height 2, and a 1 x 0.5 x 1 box against the base's south side, centred on it
    [BUILDING_TYPES.CIWS]: [
        { x: [1, 3], d: [1, 3], y: [0, 1] },
        { round: true, x: [1.5, 2.5], d: [1.5, 2.5], y: [1, 2.5] },
        { dome: true, x: [1.5, 2.5], d: [1.5, 2.5], y: [2.5, 3] },
        { round: 'd', sides: 12, x: [1.875, 2.125], d: [0.5, 1.5], y: [1.875, 2.125] },
        { x: [1.5, 2.5], d: [3, 3.5], y: [0, 1] }
    ],
    // The .50 cal (1 x 1, 1 tall): a thin 0.125 x 0.125 x 0.75 post in the middle, and on top of it a 0.25 x 0.5 x 0.25 gun body running south from the post's
    // north side, and a 0.125 x 0.5 x 0.125 barrel running north from the post's south side
    [BUILDING_TYPES.MG_M2]: [
        { x: [0.4375, 0.5625], d: [0.4375, 0.5625], y: [0, 0.75] },
        { x: [0.375, 0.625], d: [0.4375, 0.9375], y: [0.75, 1] },
        { x: [0.4375, 0.5625], d: [-0.0625, 0.4375], y: [0.8125, 0.9375] }
    ],
    // The FOB (3 x 3, 9 tall): a base plate, a 0.25 x 0.25 pole in the middle (8.5 tall from the ground, so 7.5 above the plate), and a dish on the pole's south side near the top,
    // a disc 1 across and 0.125 thick, standing on edge and tilted back 30 degrees so it looks up. Its highest point is exactly 9.
    [BUILDING_TYPES.FOB_CENTER]: [
        { x: [0, 3], d: [0, 3], y: [0, 1] },
        { x: [1.375, 1.625], d: [1.375, 1.625], y: [1, 8.5] },
        { round: 'd', sides: 24, x: [1, 2], d: [1.61, 1.735], y: [8.0356, 9.0356], tilt: { about: 'x', deg: 30 } }
    ],
    // The footprint is 1 wide and 2 deep: 8 coils (discs 1 across and 1 tall, on their sides, each 0.125 thick) along the depth,
    // each followed by a 0.125 gap, so the wire starts on a coil at the north end and ends on a gap at the south end
    [BUILDING_TYPES.BARBED_WIRE]: Array.from({ length: 8 }, (_, i) => (
        { round: 'd', sides: 16, x: [0, 1], d: [i * 0.25, i * 0.25 + 0.125], y: [0, 1] }
    ))
};

function v3Rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255); }
function v3Mix(a, b, t) { return a.map((v, i) => v + (b[i] - v) * t); }

// ---------------------------------------------------------------------------
// Geometry. World axes: x = tile column, z = tile row, y = height. One height unit is one tile.
// Triangles carry (position, normal, colour); lines carry (position, colour) and are drawn unlit.
// ---------------------------------------------------------------------------
function buildScene3d(list, opts) {
    const tris = [], lines = [];
    const quad = (p0, p1, p2, p3, n, c) => [p0, p1, p2, p0, p2, p3].forEach(p => tris.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2]));
    const seg = (a, b, c) => lines.push(a[0], a[1], a[2], 0, 0, 0, c[0], c[1], c[2], b[0], b[1], b[2], 0, 0, 0, c[0], c[1], c[2]);

    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity, maxY = 0;
    const gap = 0.02;                          // a hair of space, so touching blocks don't fight over the same face

    list.forEach(s => {
        const def = BUILDABLES[s.type], b = getStructureBounds(s);
        const W = def.w || 1, H = def.h || 1;
        const base = s.z || 0;
        const parts = V3_SHAPES[s.type] || [{ x: [0, W], d: [0, H], y: [0, heightOf(s.type)] }];
        minX = Math.min(minX, b.x); minZ = Math.min(minZ, b.y); maxX = Math.max(maxX, b.x + b.w); maxZ = Math.max(maxZ, b.y + b.h);

        // Turn the parts about the centre of the rotated footprint, the way the 2D drawing does
        const rad = (s.rotation || 0) * Math.PI / 180;
        const cs = Math.round(Math.cos(rad) * 1e9) / 1e9, sn = Math.round(Math.sin(rad) * 1e9) / 1e9;
        const cx = b.x + b.w / 2, cz = b.y + b.h / 2;
        const toWorld = (u, v) => [cx + (u - W / 2) * cs - (v - H / 2) * sn, cz + (u - W / 2) * sn + (v - H / 2) * cs];
        const dirWorld = (u, v) => [u * cs - v * sn, u * sn + v * cs];

        let col = v3Rgb(V3_COLORS[s.type] || '#94a3b8');
        const edge = col.map(v => v * V3_EDGE_FACTOR);

        // A cylinder with smooth sides, flat ends and outline rings. Its circle is inscribed in two of the part's three ranges
        // (an ellipse if they differ) and it runs along the third: the height for an upright one, the width ('x') or the depth ('d')
        // for one lying on its side.
        const addCylinder = part => {
            const axis = part.round === true ? 'y' : part.round, N = part.sides || V3_ROUND_SIDES;
            const range = { u: part.x, v: part.d, y: [base + part.y[0], base + part.y[1]] };
            const [ka, kb, kl] = axis === 'y' ? ['u', 'v', 'y'] : axis === 'x' ? ['v', 'y', 'u'] : ['u', 'y', 'v'];
            const ca = (range[ka][0] + range[ka][1]) / 2, cb = (range[kb][0] + range[kb][1]) / 2;
            const ra = (range[ka][1] - range[ka][0]) / 2, rb = (range[kb][1] - range[kb][0]) / 2;
            // a point or a direction, given by its values along the circle's two axes and along the cylinder's length
            const place = (va, vb, vl) => { const o = { u: 0, v: 0, y: 0 }; o[ka] = va; o[kb] = vb; o[kl] = vl; return o; };
            // An optional tilt, turning the whole cylinder about its own middle: about 'x' the +depth side rises, about 'd' the +width side rises
            const tilt = part.tilt, mid = { u: (part.x[0] + part.x[1]) / 2, v: (part.d[0] + part.d[1]) / 2, y: (range.y[0] + range.y[1]) / 2 };
            const tiltBy = (o, point) => {
                if (!tilt) return o;
                const [k1, k2] = tilt.about === 'x' ? ['v', 'y'] : ['u', 'y'], r = tilt.deg * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
                const a = o[k1] - (point ? mid[k1] : 0), b = o[k2] - (point ? mid[k2] : 0);
                o[k1] = a * c - b * sn + (point ? mid[k1] : 0);
                o[k2] = a * sn + b * c + (point ? mid[k2] : 0);
                return o;
            };
            const pos = (va, vb, vl) => { const o = tiltBy(place(va, vb, vl), true), w = toWorld(o.u, o.v); return [w[0], o.y, w[1]]; };
            const dir = (va, vb, vl) => { const o = tiltBy(place(va, vb, vl), false), w = dirWorld(o.u, o.v); return [w[0], o.y, w[1]]; };
            const vert = (p, n) => tris.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2]);
            const l0 = range[kl][0], l1 = range[kl][1];
            const ring = [], nrm = [];
            for (let i = 0; i < N; i++) {
                const t = 2 * Math.PI * i / N, c = Math.cos(t), sn2 = Math.sin(t), l = Math.hypot(c / ra, sn2 / rb);
                ring.push([ca + ra * c, cb + rb * sn2]);
                nrm.push([c / ra / l, sn2 / rb / l]);
            }
            const centre0 = pos(ca, cb, l0), centre1 = pos(ca, cb, l1), back = dir(0, 0, -1), front = dir(0, 0, 1);
            for (let i = 0; i < N; i++) {
                const j = (i + 1) % N, A = ring[i], B = ring[j];
                const p0i = pos(A[0], A[1], l0), p0j = pos(B[0], B[1], l0), p1i = pos(A[0], A[1], l1), p1j = pos(B[0], B[1], l1);
                const ni = dir(nrm[i][0], nrm[i][1], 0), nj = dir(nrm[j][0], nrm[j][1], 0);
                vert(p0i, ni); vert(p0j, nj); vert(p1j, nj);
                vert(p0i, ni); vert(p1j, nj); vert(p1i, ni);
                vert(centre1, front); vert(p1i, front); vert(p1j, front);                 // the end that faces +length
                if (axis !== 'y') { vert(centre0, back); vert(p0i, back); vert(p0j, back); }   // an upright one's underside is never seen
                seg(p1i, p1j, edge);
                seg(p0i, p0j, edge);
            }
        };

        // A dome: the top half of an ellipsoid, sitting on a circle (or ellipse) inscribed in the part's x and d ranges, as tall as its y range
        const addDome = (part, y0, y1) => {
            const N = part.sides || V3_ROUND_SIDES, R = 8;
            const cu = (part.x[0] + part.x[1]) / 2, cv = (part.d[0] + part.d[1]) / 2, ru = (part.x[1] - part.x[0]) / 2, rv = (part.d[1] - part.d[0]) / 2, hh = y1 - y0;
            const at = (i, k) => {                       // i: around, k: 0 at the rim .. R at the very top
                const t = 2 * Math.PI * i / N, ph = (Math.PI / 2) * k / R, c = Math.cos(t) * Math.cos(ph), sn2 = Math.sin(t) * Math.cos(ph), up = Math.sin(ph);
                const w = toWorld(cu + ru * c, cv + rv * sn2), nl = Math.hypot(c / ru, up / hh, sn2 / rv);
                const d = dirWorld(c / ru / nl, sn2 / rv / nl);
                return { p: [w[0], y0 + hh * up, w[1]], n: [d[0], up / hh / nl, d[1]] };
            };
            const vert = v => tris.push(v.p[0], v.p[1], v.p[2], v.n[0], v.n[1], v.n[2], col[0], col[1], col[2]);
            for (let i = 0; i < N; i++) {
                const j = (i + 1) % N;
                for (let k = 0; k < R; k++) {
                    const a = at(i, k), b = at(j, k), c2 = at(j, k + 1), d2 = at(i, k + 1);
                    vert(a); vert(b); vert(c2);
                    if (k < R - 1) { vert(a); vert(c2); vert(d2); }
                }
                seg(at(i, 0).p, at(j, 0).p, edge);
            }
        };

        // A tapered block (a frustum): a rectangle at the bottom and another at the top, flat top, four sloped sides, each shaded by the way it faces
        const addFrustum = (part, y0, y1) => {
            const rect = (x, d, yy, shrink) => {
                const u0 = x[0] + (shrink && x[0] <= 0 ? gap : 0), u1 = x[1] - (shrink && x[1] >= W ? gap : 0);
                const v0 = d[0] + (shrink && d[0] <= 0 ? gap : 0), v1 = d[1] - (shrink && d[1] >= H ? gap : 0);
                return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(q => { const w = toWorld(q[0], q[1]); return [w[0], yy, w[1]]; });
            };
            const bot = rect(part.x, part.d, y0, true), top = rect(part.top.x, part.top.d, y1, false);
            const mid = [0, 1, 2].map(i => (bot[0][i] + bot[2][i] + top[0][i] + top[2][i]) / 4);
            quad(top[0], top[1], top[2], top[3], [0, 1, 0], col);
            for (let i = 0; i < 4; i++) {
                const j = (i + 1) % 4, a = bot[i], b = bot[j], t = top[i];
                const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [t[0] - a[0], t[1] - a[1], t[2] - a[2]];
                let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
                const l = Math.hypot(n[0], n[1], n[2]) || 1;
                n = n.map(v => v / l);
                const c = [0, 1, 2].map(k => (bot[i][k] + bot[j][k] + top[i][k] + top[j][k]) / 4 - mid[k]);
                if (n[0] * c[0] + n[1] * c[1] + n[2] * c[2] < 0) n = n.map(v => -v);         // face outward
                quad(bot[i], bot[j], top[j], top[i], n, col);
                seg(bot[i], bot[j], edge); seg(top[i], top[j], edge); seg(bot[i], top[i], edge);
            }
        };

        // A box turned by any rotation: its 8 corners are turned about a point, then lifted. All six faces are drawn,
        // since a turned box can show a face that points a little downward.
        const addOriented = part => {
            const { m, about, lift } = part.orient;
            const turn = (u, v, y) => {
                const q = [u - about[0], v - about[1], y - about[2]];
                return [0, 1, 2].map(r => about[r] + m[r * 3] * q[0] + m[r * 3 + 1] * q[1] + m[r * 3 + 2] * q[2]);
            };
            const corner = (iu, iv, iy) => {
                const t = turn(iu ? part.x[1] : part.x[0], iv ? part.d[1] : part.d[0], iy ? part.y[1] : part.y[0]), w = toWorld(t[0], t[1]);
                return [w[0], base + lift + t[2], w[1]];
            };
            const normal = (u, v, y) => { const t = [0, 1, 2].map(r => m[r * 3] * u + m[r * 3 + 1] * v + m[r * 3 + 2] * y), w = dirWorld(t[0], t[1]); return [w[0], t[2], w[1]]; };
            const faces = [
                [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], normal(-1, 0, 0)], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1], normal(1, 0, 0)],
                [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], normal(0, -1, 0)], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], normal(0, 1, 0)],
                [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], normal(0, 0, -1)], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], normal(0, 0, 1)]
            ];
            faces.forEach(f => { const p = f.slice(0, 4).map(c => corner(c[0], c[1], c[2])); quad(p[0], p[1], p[2], p[3], f[4], col); });
            for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {                       // the 12 edges
                seg(corner(0, a, b), corner(1, a, b), edge); seg(corner(a, 0, b), corner(a, 1, b), edge); seg(corner(a, b, 0), corner(a, b, 1), edge);
            }
        };

        parts.forEach(part => {
            if (part.orient) { addOriented(part); return; }
            const y0 = base + part.y[0], y1 = base + part.y[1];
            maxY = Math.max(maxY, y1);
            if (part.top) { addFrustum(part, y0, y1); return; }
            if (part.dome) { addDome(part, y0, y1); return; }
            if (part.round) { addCylinder(part); return; }
            // the hair of space only goes on the sides that are on the footprint's edge, so thin parts keep their true thickness
            const u0 = part.x[0] + (part.x[0] <= 0 ? gap : 0), u1 = part.x[1] - (part.x[1] >= W ? gap : 0);
            const v0 = part.d[0] + (part.d[0] <= 0 ? gap : 0), v1 = part.d[1] - (part.d[1] >= H ? gap : 0);
            const c = [toWorld(u0, v0), toWorld(u1, v0), toWorld(u1, v1), toWorld(u0, v1)];
            const out = [dirWorld(0, -1), dirWorld(1, 0), dirWorld(0, 1), dirWorld(-1, 0)];   // the way each side faces
            quad([c[0][0], y1, c[0][1]], [c[1][0], y1, c[1][1]], [c[2][0], y1, c[2][1]], [c[3][0], y1, c[3][1]], [0, 1, 0], col);   // top
            for (let i = 0; i < 4; i++) {
                const p = c[i], q = c[(i + 1) % 4], n = out[i];
                quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [n[0], 0, n[1]], col);   // sides (the underside is never seen)
                seg([p[0], y0, p[1]], [q[0], y0, q[1]], edge);      // bottom ring
                seg([p[0], y1, p[1]], [q[0], y1, q[1]], edge);      // top ring
                seg([p[0], y0, p[1]], [p[0], y1, p[1]], edge);      // uprights
            }
        });
    });

    // The FOB's dashed build area (only when asked for, and there is a FOB)
    let fobRect = null;
    if (opts.fobOutline) {
        const fob = list.find(s => s.type === BUILDING_TYPES.FOB_CENTER);
        if (fob) fobRect = fobAreaRect(fob);
    }

    // What the camera frames: the structures (and the FOB outline when shown), not the whole ground
    let fx0 = minX, fx1 = maxX, fz0 = minZ, fz1 = maxZ;
    if (!isFinite(fx0)) { fx0 = COLS / 2 - 5; fx1 = COLS / 2 + 5; fz0 = ROWS / 2 - 5; fz1 = ROWS / 2 + 5; }
    if (fobRect) { fx0 = Math.min(fx0, fobRect.x); fz0 = Math.min(fz0, fobRect.y); fx1 = Math.max(fx1, fobRect.x + fobRect.w); fz1 = Math.max(fz1, fobRect.y + fobRect.h); }

    // Ground: the base plus a margin, never smaller than 24 x 24 tiles and never outside the grid. It fades into the background towards its edges
    let gx0 = minX, gx1 = maxX, gz0 = minZ, gz1 = maxZ;
    if (!isFinite(gx0)) { gx0 = COLS / 2 - 12; gx1 = COLS / 2 + 12; gz0 = ROWS / 2 - 12; gz1 = ROWS / 2 + 12; }
    if (fobRect) { gx0 = Math.min(gx0, fobRect.x); gz0 = Math.min(gz0, fobRect.y); gx1 = Math.max(gx1, fobRect.x + fobRect.w); gz1 = Math.max(gz1, fobRect.y + fobRect.h); }
    const m = 10;
    gx0 = Math.floor(gx0 - m); gz0 = Math.floor(gz0 - m); gx1 = Math.ceil(gx1 + m); gz1 = Math.ceil(gz1 + m);
    const padTo = (lo, hi, size) => { const need = size - (hi - lo); return need > 0 ? [lo - Math.floor(need / 2), hi + Math.ceil(need / 2)] : [lo, hi]; };
    [gx0, gx1] = padTo(gx0, gx1, 24); [gz0, gz1] = padTo(gz0, gz1, 24);
    gx0 = Math.max(0, gx0); gz0 = Math.max(0, gz0); gx1 = Math.min(COLS, gx1); gz1 = Math.min(ROWS, gz1);

    // The ground is one flat rectangle; its floor, grid and fading rim are all drawn by the ground shader (V3_GROUND_FRAG)
    const ground = [];
    [[gx0, gz0], [gx0, gz1], [gx1, gz1], [gx0, gz0], [gx1, gz1], [gx1, gz0]].forEach(p => ground.push(p[0], 0, p[1], 0, 1, 0, 0, 0, 0));
    const gl = [];
    const gline = (a, b, c, y = 0.001) => gl.push(a[0], y, a[1], 0, 0, 0, c[0], c[1], c[2], b[0], y, b[1], 0, 0, 0, c[0], c[1], c[2]);
    if (fobRect) {
        const r = fobRect, dash = 1;
        const side = (ax, az, bx, bz) => {
            const len = Math.hypot(bx - ax, bz - az), n = Math.floor(len / dash);
            for (let i = 0; i < n; i += 2) {
                const t0 = i * dash / len, t1 = Math.min((i + 1) * dash, len) / len;
                gline([ax + (bx - ax) * t0, az + (bz - az) * t0], [ax + (bx - ax) * t1, az + (bz - az) * t1], V3_FOB_LINE, 0.02);   // a little above the grid lines it runs along
            }
        };
        side(r.x, r.y, r.x + r.w, r.y); side(r.x + r.w, r.y, r.x + r.w, r.y + r.h);
        side(r.x + r.w, r.y + r.h, r.x, r.y + r.h); side(r.x, r.y + r.h, r.x, r.y);
    }

    return {
        tris: new Float32Array(tris), ground: new Float32Array(ground), groundLines: new Float32Array(gl), lines: new Float32Array(lines),
        // what the camera looks at, and how big the base is
        centre: [(fx0 + fx1) / 2, Math.min(maxY, 6) / 2, (fz0 + fz1) / 2],
        radius: Math.max(Math.hypot(fx1 - fx0, fz1 - fz0) / 2, maxY * 0.8, 6) + 3,
        count: list.length,
        bounds: [gx0, gz0, gx1, gz1]
    };
}

// ---------------------------------------------------------------------------
// Matrices (column-major, as WebGL wants them)
// ---------------------------------------------------------------------------
function v3LookAt(eye, target, up) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const f = norm(sub(target, eye)), s = norm(cross(f, up)), u = cross(s, f);
    return {
        m: [s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1],
        right: s, up: u, forward: f
    };
}
function v3Ortho(halfW, halfH, near, far) {
    return [1 / halfW, 0, 0, 0, 0, 1 / halfH, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1];
}
function v3Mul(a, b) {
    const o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return o;
}

// ---------------------------------------------------------------------------
// The viewer
// ---------------------------------------------------------------------------
const view3d = { gl: null, prog: null, bufs: {}, scene: null, yaw: V3_ISO_YAW, pitch: V3_ISO_PITCH, zoom: 1, target: [0, 0, 0], baseHalf: 20, dirty: false, drag: null, wired: false };

const V3_VERT = `
attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor;
uniform mat4 uVP; uniform vec3 uLight; uniform float uLit;
varying vec3 vColor;
void main() {
    float shade = 0.45 + 0.55 * max(dot(aNormal, uLight), 0.0);   // the normals are unit length (zero for lines, which are unlit)
    vColor = aColor * mix(1.0, shade, uLit);
    gl_Position = uVP * vec4(aPos, 1.0);
}`;
const V3_FRAG = 'precision mediump float; varying vec3 vColor; void main() { gl_FragColor = vec4(vColor, 1.0); }';

// The ground: floor, grid and fading rim in one shader, so the grid is smooth at any angle. Lines drawn as 1 pixel GL lines snap to whole
// pixel rows, which makes squares at a low angle come out 4, 4, 5, 4, 4, 5 pixels tall; here every line is placed exactly.
const V3_GROUND_VERT = `
attribute vec3 aPos;
uniform mat4 uVP;
varying vec2 vXZ;
void main() { vXZ = aPos.xz; gl_Position = uVP * vec4(aPos, 1.0); }`;
const V3_GROUND_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vXZ;
uniform vec2 uPx;      // how far one screen pixel reaches along the ground: in tiles along x, and along z
uniform vec4 uBox;     // the ground's edges: x0, z0, x1, z1
uniform float uFade;   // the rim fades out over this many tiles
uniform vec3 uGround; uniform vec3 uBg; uniform vec3 uGrid; uniform vec3 uMajor;

// How much of a pixel a 1 pixel wide line covers; lines repeat every 'step' tiles. Cells under 2 pixels wide would only shimmer,
// so they give way to the average cover.
float lineCover(float c, float px, float step) {
    float w = px / step;                                   // cells per pixel
    float d = abs(fract(c / step - 0.5) - 0.5);            // distance to the nearest line, in cells
    float cover = 1.0 - clamp(d / w, 0.0, 1.0);
    return mix(cover, min(w, 1.0), smoothstep(0.3, 0.6, w));
}
void main() {
    float minor = max(lineCover(vXZ.x, uPx.x, 1.0), lineCover(vXZ.y, uPx.y, 1.0));
    float major = max(lineCover(vXZ.x, uPx.x, 5.0), lineCover(vXZ.y, uPx.y, 5.0));
    vec3 c = mix(uGround, uGrid, minor);
    c = mix(c, uMajor, major);
    float e = min(min(vXZ.x - uBox.x, uBox.z - vXZ.x), min(vXZ.y - uBox.y, uBox.w - vXZ.y));
    gl_FragColor = vec4(mix(uBg, c, smoothstep(0.0, uFade, e)), 1.0);
}`;

function v3Compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
}

function v3Init(canvas) {
    const gl = canvas.getContext('webgl', { antialias: true }) || canvas.getContext('experimental-webgl');
    if (!gl) return false;
    const link = (vs, fs) => {
        const p = gl.createProgram();
        gl.attachShader(p, v3Compile(gl, gl.VERTEX_SHADER, vs));
        gl.attachShader(p, v3Compile(gl, gl.FRAGMENT_SHADER, fs));
        ['aPos', 'aNormal', 'aColor'].forEach((name, i) => gl.bindAttribLocation(p, i, name));   // the same slots in both programs
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        return p;
    };
    const prog = link(V3_VERT, V3_FRAG), gprog = link(V3_GROUND_VERT, V3_GROUND_FRAG);
    view3d.gl = gl; view3d.prog = prog; view3d.gprog = gprog;
    const gu = n => gl.getUniformLocation(gprog, n);
    view3d.gloc = { vp: gu('uVP'), px: gu('uPx'), box: gu('uBox'), fade: gu('uFade'), ground: gu('uGround'), bg: gu('uBg'), grid: gu('uGrid'), major: gu('uMajor') };
    view3d.loc = {
        pos: gl.getAttribLocation(prog, 'aPos'), normal: gl.getAttribLocation(prog, 'aNormal'), color: gl.getAttribLocation(prog, 'aColor'),
        vp: gl.getUniformLocation(prog, 'uVP'), light: gl.getUniformLocation(prog, 'uLight'), lit: gl.getUniformLocation(prog, 'uLit')
    };
    ['tris', 'ground', 'groundLines', 'lines'].forEach(k => { view3d.bufs[k] = { buf: gl.createBuffer(), n: 0 }; });
    return true;
}

function v3Upload(key, data) {
    const gl = view3d.gl, b = view3d.bufs[key];
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    b.n = data.length / 9;
}

function v3Draw(key, mode, lit) {
    const gl = view3d.gl, b = view3d.bufs[key], L = view3d.loc;
    if (!b.n) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
    [[L.pos, 0], [L.normal, 3], [L.color, 6]].forEach(a => { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], 3, gl.FLOAT, false, 36, a[1] * 4); });
    gl.uniform1f(L.lit, lit);
    gl.drawArrays(mode, 0, b.n);
}

// The ground quad: only its positions are used
function v3DrawGround() {
    const gl = view3d.gl, b = view3d.bufs.ground;
    gl.bindBuffer(gl.ARRAY_BUFFER, b.buf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0);
    gl.drawArrays(gl.TRIANGLES, 0, b.n);
}

// The camera: orbit around the target at the current yaw and pitch, orthographic, zoom scales the view size
function v3Camera(canvas) {
    const yaw = view3d.yaw * Math.PI / 180, pitch = view3d.pitch * Math.PI / 180, D = 2000;
    const dir = [Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw)];
    const t = view3d.target, eye = [t[0] + dir[0] * D, t[1] + dir[1] * D, t[2] + dir[2] * D];
    const look = v3LookAt(eye, t, [0, 1, 0]);
    const halfH = view3d.baseHalf / view3d.zoom, halfW = halfH * canvas.width / canvas.height;
    return { vp: v3Mul(v3Ortho(halfW, halfH, D - 1500, D + 1500), look.m), look, halfH };
}

function v3Render() {
    view3d.dirty = false;
    const gl = view3d.gl, canvas = gl.canvas;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(V3_BG[0], V3_BG[1], V3_BG[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    const cam = v3Camera(canvas), L = view3d.loc, G = view3d.gloc, vp = new Float32Array(cam.vp);
    gl.useProgram(view3d.prog);
    gl.uniformMatrix4fv(L.vp, false, vp);
    const l = Math.hypot(...V3_LIGHT);
    gl.uniform3f(L.light, V3_LIGHT[0] / l, V3_LIGHT[1] / l, V3_LIGHT[2] / l);

    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);                                  // fills sit slightly behind their own outlines
    // The ground. One screen pixel reaches this far along the ground (the view is orthographic, so it is the same everywhere):
    // the screen position is a fixed 2 x 2 map of (x, z), and this is its inverse.
    const ax = cam.vp[0] * 0.5 * canvas.width, az = cam.vp[8] * 0.5 * canvas.width, bx = -cam.vp[1] * 0.5 * canvas.height, bz = -cam.vp[9] * 0.5 * canvas.height;
    const det = Math.max(Math.abs(ax * bz - az * bx), 1e-6);
    gl.useProgram(view3d.gprog);
    gl.uniformMatrix4fv(G.vp, false, vp);
    gl.uniform2f(G.px, (Math.abs(bz) + Math.abs(az)) / det, (Math.abs(bx) + Math.abs(ax)) / det);
    gl.uniform4fv(G.box, view3d.scene.bounds);
    gl.uniform1f(G.fade, V3_GROUND_FADE);
    gl.uniform3fv(G.ground, V3_GROUND); gl.uniform3fv(G.bg, V3_BG); gl.uniform3fv(G.grid, V3_GRID); gl.uniform3fv(G.major, V3_GRID_MAJOR);
    v3DrawGround();
    gl.useProgram(view3d.prog);
    v3Draw('tris', gl.TRIANGLES, 1);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    v3Draw('groundLines', gl.LINES, 0);
    v3Draw('lines', gl.LINES, 0);
}

// Slides the view over the ground: `right` and `ahead` are in screen heights (1 = the full height of the picture).
// "Ahead" follows the way the camera looks, flattened onto the floor.
function v3Slide(right, ahead) {
    const cam = v3Camera(document.getElementById('v3-canvas')), L = cam.look, size = 2 * cam.halfH;
    const fwd = [L.forward[0], 0, L.forward[2]], fl = Math.hypot(fwd[0], fwd[2]) || 1;
    const k = 1 / Math.max(Math.sin(view3d.pitch * Math.PI / 180), 0.15);   // looking along the floor stretches the depth
    for (let i = 0; i < 3; i++) view3d.target[i] += (L.right[i] * right + (fwd[i] / fl) * ahead * k) * size;
}

const V3_MOVE_SPEED = 1.2;                           // W A S D: screen heights per second, the same at every zoom
const V3_TURN_SPEED = 90;                            // Q and E: degrees per second
const v3Keys = { w: false, a: false, s: false, d: false, q: false, e: false };
let v3KeyFrame = 0, v3KeyLast = 0;

function v3StopKeys() {
    Object.keys(v3Keys).forEach(k => { v3Keys[k] = false; });
    if (v3KeyFrame) cancelAnimationFrame(v3KeyFrame);
    v3KeyFrame = 0;
}

function v3KeyTick(now) {
    const dt = Math.min((now - v3KeyLast) / 1000, 0.05);
    v3KeyLast = now;
    const right = (v3Keys.d ? 1 : 0) - (v3Keys.a ? 1 : 0), ahead = (v3Keys.w ? 1 : 0) - (v3Keys.s ? 1 : 0);
    const turn = (v3Keys.e ? 1 : 0) - (v3Keys.q ? 1 : 0);   // Q and E turn the opposite way to the left and right arrows
    if (!right && !ahead && !turn) { v3KeyFrame = 0; return; }
    if (right || ahead) {
        const n = Math.hypot(right, ahead);          // diagonals are no faster
        v3Slide(right / n * V3_MOVE_SPEED * dt, ahead / n * V3_MOVE_SPEED * dt);
    }
    if (turn) view3d.yaw = (view3d.yaw + turn * V3_TURN_SPEED * dt) % 360;
    v3Request();
    v3KeyFrame = requestAnimationFrame(v3KeyTick);
}

function v3Request() {
    if (view3d.dirty || !view3d.gl) return;
    view3d.dirty = true;
    requestAnimationFrame(() => { if (view3d.gl && document.getElementById('view3dModal').style.display === 'flex') v3Render(); else view3d.dirty = false; });
}

function v3Fit() {
    const s = view3d.scene;
    view3d.target = s.centre.slice();
    view3d.baseHalf = s.radius * 0.95;   // the base fits the shorter side of the view, even looking straight down
    view3d.zoom = 1;
}

// The current view drawn again at the given width (the canvas keeps its aspect), as a plain 2D canvas.
// The buffer is read straight after drawing, then the canvas goes back to its own size.
function v3Capture(width) {
    const canvas = view3d.gl.canvas, w0 = canvas.width, h0 = canvas.height;
    const h = Math.max(1, Math.round(width * h0 / w0));
    canvas.width = width; canvas.height = h;
    v3Render();
    const out = document.createElement('canvas');
    out.width = width; out.height = h;
    out.getContext('2d').drawImage(canvas, 0, 0);
    canvas.width = w0; canvas.height = h0;
    v3Request();
    return out;
}

// The layers shown in the 3D window (none hidden: every layer)
function v3VisibleStructures() {
    return structures.filter(s => !v3HiddenLayers.has(layerOfStructure(s)));
}

function resetView3d() {
    view3d.yaw = V3_ISO_YAW; view3d.pitch = V3_ISO_PITCH;
    v3Fit();
    v3Request();
}

function view3dOptions() {
    return { fobOutline: document.getElementById('v3-fob').checked };
}

// One checkbox per layer that has something on it, in one row; with a single layer there is nothing to choose, so no row.
// A layer the user switched off stays off for as long as it exists.
const v3HiddenLayers = new Set();
function syncLayerChecks3d() {
    const layers = [...new Set(structures.map(layerOfStructure))].sort((a, b) => a - b);
    [...v3HiddenLayers].forEach(l => { if (!layers.includes(l)) v3HiddenLayers.delete(l); });
    const row = document.getElementById('v3-layer-row');
    row.textContent = '';
    row.style.display = layers.length > 1 ? 'flex' : 'none';
    if (layers.length < 2) return;
    layers.forEach(l => {
        const label = document.createElement('label');
        label.className = 'check-row';
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = !v3HiddenLayers.has(l);
        box.onchange = () => { if (box.checked) v3HiddenLayers.delete(l); else v3HiddenLayers.add(l); rebuildScene3d(); };
        label.append(box, ' Layer ' + l);
        row.appendChild(label);
    });
}

// Rebuilds the blocks. The camera stays where it is, so switching a layer or the FOB outline doesn't throw the view away;
// only opening the preview (opening = true) re-reads which layers exist and frames the whole base.
function rebuildScene3d(opening = false) {
    if (opening) syncLayerChecks3d();
    const opts = view3dOptions();
    const list = v3VisibleStructures();
    view3d.scene = buildScene3d(list, opts);
    ['tris', 'ground', 'groundLines', 'lines'].forEach(k => v3Upload(k, view3d.scene[k]));
    if (opening) v3Fit();
    v3Request();
}

// The canvas fills its stage, at the screen's pixel density, and follows the window as it is resized
function v3Resize() {
    const canvas = document.getElementById('v3-canvas'), r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    v3Request();
}

function openView3d() {
    const canvas = document.getElementById('v3-canvas');
    if (!view3d.gl) {
        let ok = false;
        try { ok = v3Init(canvas); } catch (err) { console.error("openView3d: Error opening 3D view", err); }
        if (!ok) { showNotice('3D preview not available', 'The 3D preview needs WebGL, which this browser does not offer.'); return; }
        wireView3d(canvas);
    }
    document.getElementById('view3dModal').style.display = 'flex';
    v3Resize();
    rebuildScene3d(true);
}

function closeView3d() {
    v3StopKeys();
    document.getElementById('view3dModal').style.display = 'none';
}

function wireView3d(canvas) {
    if (view3d.wired) return;
    view3d.wired = true;
    const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };

    new ResizeObserver(v3Resize).observe(canvas);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('pointerdown', e => {
        canvas.setPointerCapture(e.pointerId);
        view3d.drag = { pan: e.button === 2 || e.button === 1 || e.shiftKey, p: pos(e) };
    });
    canvas.addEventListener('pointermove', e => {
        const d = view3d.drag;
        if (!d) return;
        const p = pos(e), dx = p[0] - d.p[0], dy = p[1] - d.p[1];
        d.p = p;
        if (d.pan) {
            v3Slide(-dx / canvas.height, dy / canvas.height);    // the ground follows the pointer
        } else {
            view3d.yaw = (view3d.yaw - dx * 0.4) % 360;
            view3d.pitch = Math.min(V3_MAX_PITCH, Math.max(V3_MIN_PITCH, view3d.pitch + dy * 0.3));
        }
        v3Request();
    });
    const end = e => { view3d.drag = null; if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('dblclick', resetView3d);
    canvas.addEventListener('wheel', e => {
        e.preventDefault();
        view3d.zoom = Math.min(12, Math.max(0.25, view3d.zoom * Math.exp(-e.deltaY * 0.0015)));
        v3Request();
    }, { passive: false });

    document.addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k in v3Keys) v3Keys[k] = false; });
    window.addEventListener('blur', v3StopKeys);

    document.addEventListener('keydown', e => {
        if (document.getElementById('view3dModal').style.display !== 'flex') return;
        if (document.getElementById('imageModal').style.display === 'flex') return;   // the image window on top has the keys
        if (e.key === 'Escape') { closeView3d(); return; }
        const key = e.key.toLowerCase();
        if (key in v3Keys && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            v3Keys[key] = true;
            if (!v3KeyFrame) { v3KeyLast = performance.now(); v3KeyFrame = requestAnimationFrame(v3KeyTick); }
            return;
        }
        const step = e.shiftKey ? 15 : 5;
        if (e.key === 'ArrowLeft') view3d.yaw = (view3d.yaw + step) % 360;
        else if (e.key === 'ArrowRight') view3d.yaw = (view3d.yaw - step) % 360;
        else if (e.key === 'ArrowUp') view3d.pitch = Math.min(V3_MAX_PITCH, view3d.pitch + step);
        else if (e.key === 'ArrowDown') view3d.pitch = Math.max(V3_MIN_PITCH, view3d.pitch - step);
        else return;
        e.preventDefault();
        v3Request();
    });
}
