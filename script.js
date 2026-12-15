// Stack Mode rules, per building:
//   canOverlap       - may be placed on top of another object
//   canBeOverlapped  - other objects may be placed on top of it
// Placing or moving A onto B is allowed only if A.canOverlap && B.canBeOverlapped.
//
// Layer rules, per building:
//   w / h   - footprint on the grid (width / depth)
//   height  - how tall it is. A structure occupies z .. z + height, where z is the height of its
//             underside (0 = on the ground). Stacking raises z; see placementSupport().

/**
 * @typedef Building
 * @prop {string} name
 * @prop {number} supplyCost
 * @prop {number} monetaryCost
 * @prop {string} costType
 * @prop {number} w
 * @prop {number} h
 * @prop {number} height
 * @prop {boolean} canOverlap
 * @prop {boolean} canBeOverlapped
 */

const COST_TYPE = {
    MONETARY: "MONETARY",
    SUPPLY: "SUPPLY"
}

const BUILDING_CATEGORIES = {
    CORE: "Core Setup",
    WALLS_AND_BARRIERS: "Walls & Barriers",
    PREFABS_AND_HEAVY_STRUCTURES: "Prefabs & Heavy Structures",
	WEAPONS: "Weapon Emplacements",
}

const BUILDING_TYPES = {
    BARBED_WIRE: "BARBED_WIRE",
    BREMER: "BREMER",
    BUNKER: "BUNKER",
    CIWS: "CWIS",
    DOOR: "DOOR",
    DRILL: "DRILL",
    FOB_CENTER: "FOB_CENTER",
    HESCO_SMALL: "HESCO_SMALL",
    HESCO_TALL: "HESCO_TALL",
    HESCO_WALL: "HESCO_WALL",
    MORTAR: "MORTAR",
    INDIRECT_SHELTER: "INDIRECT_SHELTER",
    RECON_TOWER: "RECON_TOWER",
    REFUEL_STATION: "REFUEL_STATION",
    TALON: "TALON",
    TANK_TRAP: "TANK_TRAP",
    WOODEN_STEP: "WOODEN_STEP",
    SANDBAG: "SANDBAG",
	STINGRAY:"STINGRAY",
	MG_M2:"MG_M2",
	REPAIR_STATION:"REPAIR_STATION",
	GATE:"GATE",
}

/** @type {Object.<string, Building>} */
const BUILDABLES = {
    [BUILDING_TYPES.FOB_CENTER]: { name: 'FOB', supplyCost: 0, monetaryCost: 7500, costType: COST_TYPE.MONETARY, w: 3, h: 3, height: 1, canOverlap: false, canBeOverlapped: false },
    [BUILDING_TYPES.BREMER]: { name: 'Bremer Wall', supplyCost: 27, w: 1, h: 1, height: 3, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.HESCO_SMALL]: { name: 'Hesco Block (Small)', supplyCost: 13, w: 1, h: 1, height: 1, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.HESCO_TALL]: { name: 'Hesco Block (Large)', supplyCost: 19, w: 1, h: 1, height: 2, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.HESCO_WALL]: { name: 'Hesco Wall', supplyCost: 61, w: 4, h: 1, height: 2, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.TANK_TRAP]: { name: 'Hedgehog', supplyCost: 19, w: 1, h: 1, height: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.BARBED_WIRE]: { name: 'Barbed Wire', supplyCost: 7, w: 1, h: 2, height: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.DOOR]: { name: 'Door', supplyCost: 65, w: 1, h: 1, height: 2, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.WOODEN_STEP]: { name: 'Wooden Step', supplyCost: 13, w: 1, h: 1, height: 0.25, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.SANDBAG]: { name: 'Sandbag', supplyCost: 13, w: 1, h: 2, height: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.INDIRECT_SHELTER]: { name: 'Indirect Fire Shelter', supplyCost: 161, w: 5, h: 5, height: 2, canOverlap: false, canBeOverlapped: true },
    [BUILDING_TYPES.BUNKER]: { name: 'Bunker', supplyCost: 161, w: 4, h: 4, height: 2, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.RECON_TOWER]: { name: 'Recon Tower', supplyCost: 161, w: 4, h: 4, height: 4, canOverlap: false, canBeOverlapped: true },
    [BUILDING_TYPES.MORTAR]: { name: 'Mortar Emplacement', supplyCost: 481, w: 3, h: 3, height: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.DRILL]: { name: 'Oil Drill', supplyCost: 2201, w: 3, h: 4, height: 8, canOverlap: false, canBeOverlapped: false },
    [BUILDING_TYPES.REFUEL_STATION]: { name: 'Refuel Station', supplyCost: 161, w: 2, h: 2, height: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.TALON]: { name: 'Talon 9K-SAM', supplyCost: 521, w: 2, h: 2, height: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.CIWS]: { name: 'Vanguard CIWS', supplyCost: 961, w: 4, h: 4, height: 3, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.STINGRAY]: { name: 'Stingray', supplyCost: 521, w: 3, h: 3, height: 1, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.MG_M2]: { name: '.50 Cal', supplyCost: 521, w: 1, h: 1, height: 1, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.REPAIR_STATION]: { name: 'Repair Station', supplyCost: 161, w: 2, h: 2, height: 1, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.GATE]: { name: 'Gate', supplyCost: 161, w: 4, h: 1, height: 2, canOverlap: false, canBeOverlapped: false },
};

const BUILDINGS_BY_CATEGORY = {
    [BUILDING_CATEGORIES.CORE]: [BUILDING_TYPES.FOB_CENTER],
    [BUILDING_CATEGORIES.WALLS_AND_BARRIERS]: [
        BUILDING_TYPES.BREMER, BUILDING_TYPES.HESCO_WALL,
        BUILDING_TYPES.HESCO_TALL, BUILDING_TYPES.HESCO_SMALL,
        BUILDING_TYPES.TANK_TRAP, BUILDING_TYPES.BARBED_WIRE,
        BUILDING_TYPES.DOOR, BUILDING_TYPES.GATE,
		BUILDING_TYPES.WOODEN_STEP, BUILDING_TYPES.SANDBAG
    ],
    [BUILDING_CATEGORIES.PREFABS_AND_HEAVY_STRUCTURES]: [
        BUILDING_TYPES.INDIRECT_SHELTER, BUILDING_TYPES.BUNKER,
        BUILDING_TYPES.RECON_TOWER,BUILDING_TYPES.DRILL, 
		BUILDING_TYPES.REFUEL_STATION, BUILDING_TYPES.REPAIR_STATION
    ],
	[BUILDING_CATEGORIES.WEAPONS]: [
		BUILDING_TYPES.MORTAR, BUILDING_TYPES.TALON,
		BUILDING_TYPES.STINGRAY, BUILDING_TYPES.MG_M2, BUILDING_TYPES.CIWS
    ]
}


const GRID_SIZE = 30;
const COLS = 150;
const ROWS = 135;

let currentTool = null;
let currentMode = 'select';
let snapMode = true;
let currentRotation = 0;
let structures = [];
let selectedStructures = [];
let isMarquee = false;
let marqueeStartX = 0, marqueeStartY = 0, marqueeEndX = 0, marqueeEndY = 0;
let marqueeScreenX = 0, marqueeScreenY = 0;
let marqueeAdditive = false;
let isDraggingGroup = false, groupMoved = false, groupClicked = null;
let groupStartX = 0, groupStartY = 0, groupDx = 0, groupDy = 0;
let groupScreenX = 0, groupScreenY = 0;
let groupOrigins = [];
let groupCarried = [];

let mouseCanvasX = 0;
let mouseCanvasY = 0;
let isMouseOverCanvas = false;

let scale = 1;
let panX = 0;
let panY = 0;
let isMouseDown = false;
let lastMouseX = 0;
let lastMouseY = 0;

let canvas;
let ctx;

window.onload = () => {
    canvas = document.getElementById('fobCanvas')
    ctx = canvas.getContext('2d');
    setupListeners();
    renderUI();
    renderLayerButtons();
    loadSavedLayout();
    updateStats();
    // Initialize with default tool (Forward Base)
    selectTool(BUILDING_TYPES.FOB_CENTER, document.querySelector('[data-id="FOB_CENTER"]'));
    resizeCanvas();
}

// ---- Persistence: the current layout is kept in localStorage ----
const STORAGE_KEY = 'wardogs-fob-designer-layout-v1';

function saveLayout() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(structures)); } catch (e) { /* storage blocked or full */ }
}

const NAME_STORAGE_KEY = 'wardogs-fob-designer-name-v1';

function getBlueprintName() {
    const el = document.getElementById('blueprint-name');
    return el ? el.value.trim() : '';
}

function setBlueprintName(name) {
    const el = document.getElementById('blueprint-name');
    if (el) el.value = typeof name === 'string' ? name.slice(0, 40) : '';
    saveBlueprintName();
}

function saveBlueprintName() {
    try { localStorage.setItem(NAME_STORAGE_KEY, getBlueprintName()); } catch (e) { /* storage blocked */ }
}

function onBlueprintNameInput() { saveBlueprintName(); }

function loadSavedName() {
    try {
        const name = localStorage.getItem(NAME_STORAGE_KEY);
        const el = document.getElementById('blueprint-name');
        if (el && typeof name === 'string') el.value = name.slice(0, 40);
    } catch (e) { /* ignore */ }
}

function loadSavedLayout() {
    loadSavedName();
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;
        const valid = parsed.filter(o => o && BUILDABLES[o.type] &&
            Number.isFinite(o.x) && Number.isFinite(o.y));
        structures = withHeights(valid);
        selectedStructures = [];
    } catch (e) { /* missing or broken save: start empty */ }
}

window.addEventListener('pagehide', saveLayout);

// Emoji shown in front of each building's name in the sidebar
const BUILDING_ICONS = {
    [BUILDING_TYPES.FOB_CENTER]: '🏠',
    [BUILDING_TYPES.BREMER]: '⬜',
    [BUILDING_TYPES.HESCO_SMALL]: '📦',
    [BUILDING_TYPES.HESCO_TALL]: '📦',
    [BUILDING_TYPES.HESCO_WALL]: '📦',
    [BUILDING_TYPES.TANK_TRAP]: '✖️',
    [BUILDING_TYPES.BARBED_WIRE]: '〰️',
    [BUILDING_TYPES.DOOR]: '🚪',
    [BUILDING_TYPES.GATE]: '🚧',
    [BUILDING_TYPES.WOODEN_STEP]: '🟫',
    [BUILDING_TYPES.SANDBAG]: '🟨',
    [BUILDING_TYPES.INDIRECT_SHELTER]: '🛡️',
    [BUILDING_TYPES.BUNKER]: '🛡️',
    [BUILDING_TYPES.RECON_TOWER]: '👁️',
    [BUILDING_TYPES.DRILL]: '🛢️',
    [BUILDING_TYPES.REFUEL_STATION]: '⛽',
    [BUILDING_TYPES.REPAIR_STATION]: '🔧',
    [BUILDING_TYPES.MORTAR]: '💥',
    [BUILDING_TYPES.TALON]: '✈️',
    [BUILDING_TYPES.CIWS]: '✈️',
    [BUILDING_TYPES.STINGRAY]: '🚀',
    [BUILDING_TYPES.MG_M2]: '🔰',
};

function renderUI() {
    const parent = document.getElementById("buildables");
    Object.values(BUILDING_CATEGORIES).forEach((category) => {
        const sectionTitle = document.createElement("div");
        sectionTitle.classList.add("section-title");
        sectionTitle.textContent = category;
        const sectionGrid = document.createElement("div");
        sectionGrid.classList.add("tool-grid");

        BUILDINGS_BY_CATEGORY[category].forEach((building) => {
            const btn = document.createElement("button");
            btn.classList.add("tool-btn");
            btn.dataset.id = building;
            btn.onclick = () => selectTool(building, btn);

            const buildingInfo = BUILDABLES[building];
            const itemCost = buildingInfo.costType && buildingInfo.costType === COST_TYPE.MONETARY ? buildingInfo.monetaryCost + "$" : buildingInfo.supplyCost + " supplies";

            const name = document.createElement("span");
            name.classList.add("tool-name");
            const icon = BUILDING_ICONS[building];
            name.textContent = (icon ? icon + ' ' : '') + buildingInfo.name;
            btn.appendChild(name);
            const cost = document.createElement("span");
            cost.classList.add("tool-cost");
            cost.textContent = itemCost;
            btn.appendChild(cost);
            sectionGrid.appendChild(btn);
        });
        parent.appendChild(sectionTitle);
        parent.appendChild(sectionGrid);
    })
    
}

function resizeCanvas() {
    const container = document.getElementById('canvas-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    if (panX === 0 && panY === 0) {
        resetView();
    } else {
        draw();
    }
}

window.addEventListener('resize', resizeCanvas);

function toggleSnap() {
    snapMode = !snapMode;
    const btn = document.getElementById('btn-snap');
    const status = document.getElementById('snap-status');
    if (snapMode) {
        btn.classList.add('active');
        status.innerText = 'Enabled (Grid)';
        
        let normRot = ((currentRotation % 360) + 360) % 360;
        if (normRot % 90 !== 0) {
            currentRotation = Math.round(normRot / 90) * 90;
        }

        selectedStructures.forEach(st => {
            let r = (((st.rotation || 0) % 360) + 360) % 360;
            st.rotation = (Math.round(r / 90) * 90) % 360;
            st.x = Math.round(st.x);
            st.y = Math.round(st.y);
        });
    } else {
        btn.classList.remove('active');
        status.innerText = 'Disabled (Free)';
    }
    draw();
}

let allowOverlap = true;   // Stack Mode (on by default)

function toggleOverlap() {
    allowOverlap = !allowOverlap;
    const btn = document.getElementById('btn-overlap');
    const status = document.getElementById('overlap-status');
    if (allowOverlap) {
        btn.classList.add('active');
        status.innerText = 'Enabled (Stackable)';
    } else {
        btn.classList.remove('active');
        status.innerText = 'Disabled (No stacking)';
    }
    draw();
}

function getStructureBounds(s) {
    let def = BUILDABLES[s.type];
    let rot = s.rotation || 0;
    let w = def.w || 1;
    let h = def.h || 1;
    let normRot = ((rot % 360) + 360) % 360;
    if (Math.abs(normRot - 90) < 1 || Math.abs(normRot - 270) < 1 || Math.abs(normRot - 135) < 1 || Math.abs(normRot - 225) < 1) {
        return { x: s.x, y: s.y, w: h, h: w };
    }
    return { x: s.x, y: s.y, w: w, h: h };
}

function isWithinBounds(x, y, w, h, b) {
    const eps = 0.01;
    return x >= b.x - eps && (x + w) <= (b.x + b.w + eps) && y >= b.y - eps && (y + h) <= (b.y + b.h + eps);
}

// ---------------------------------------------------------------------------
// Layers and stacking
//   z      - height of a structure's underside (0 = ground); stored on every placed structure
//   height - how tall its type is (BUILDABLES), so it occupies z .. z + height
// A structure may only rest on a flat surface that carries its whole footprint (placementSupport).
// ---------------------------------------------------------------------------
const Z_EPS = 1e-6;
const LAYER_HEIGHT = 2;
const MAX_LAYERS = 5;
const MAX_HEIGHT = LAYER_HEIGHT * MAX_LAYERS;
let viewLayer = MAX_LAYERS;   // layers above this one are hidden; MAX_LAYERS shows everything
let ghostLower = true;       // Layer View: show the layers below the selected one at 15% opacity
const GHOST_ALPHA = 0.15;
let totalHeightTags = false;   // height tags show the top edge (z + height) instead of the lift (+z)

function heightTag(s) {
    const r = v => Math.round(v * 100) / 100;
    return totalHeightTags ? 'H' + r(topOf(s)) : '+' + r(s.z || 0);
}

function toggleTotalHeight() {
    totalHeightTags = !totalHeightTags;
    document.getElementById('btn-total-height').classList.toggle('active', totalHeightTags);
    draw();
}
let layerViewOnly = false;   // Layer View mode: show ONLY the selected layer (viewLayer is then always an exact layer number)

function heightOf(type) { const d = BUILDABLES[type]; return (d && d.height) || 1; }
function topOf(s) { return (s.z || 0) + heightOf(s.type); }
function viewLimit() { return viewLayer >= MAX_LAYERS ? Infinity : viewLayer * LAYER_HEIGHT; }
function isZVisible(z) {
    if (layerViewOnly) return z >= (viewLayer - 1) * LAYER_HEIGHT - Z_EPS && z < viewLayer * LAYER_HEIGHT - Z_EPS;
    return z < viewLimit() - Z_EPS;
}
function isVisible(s) { return isZVisible(s.z || 0); }
// A structure on a layer below the selected one, drawn faintly (Layer View only; not interactive)
function isGhost(s) {
    return layerViewOnly && ghostLower && (s.z || 0) < (viewLayer - 1) * LAYER_HEIGHT - Z_EPS;
}

function rectsIntersect(a, b, buffer = 0) {
    return !(
        (a.x + a.w - buffer) <= b.x ||
        (a.x + buffer) >= (b.x + b.w) ||
        (a.y + a.h - buffer) <= b.y ||
        (a.y + buffer) >= (b.y + b.h)
    );
}

// Is rectangle f completely covered by the union of rects? (f is shrunk by `buffer` first)
function coversRect(f, rects, buffer = 0) {
    const x0 = f.x + buffer, y0 = f.y + buffer, x1 = f.x + f.w - buffer, y1 = f.y + f.h - buffer;
    if (x1 - x0 < 1e-9 || y1 - y0 < 1e-9) return true;
    const xs = [x0, x1], ys = [y0, y1];
    rects.forEach(r => {
        [r.x, r.x + r.w].forEach(v => { if (v > x0 && v < x1) xs.push(v); });
        [r.y, r.y + r.h].forEach(v => { if (v > y0 && v < y1) ys.push(v); });
    });
    xs.sort((a, b) => a - b);
    ys.sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
        if (xs[i + 1] - xs[i] < 1e-9) continue;
        const cx = (xs[i] + xs[i + 1]) / 2;
        for (let j = 0; j < ys.length - 1; j++) {
            if (ys[j + 1] - ys[j] < 1e-9) continue;
            const cy = (ys[j] + ys[j + 1]) / 2;
            if (!rects.some(r => cx > r.x && cx < r.x + r.w && cy > r.y && cy < r.y + r.h)) return false;
        }
    }
    return true;
}

// Where would a building of this type, placed on this footprint, come to rest?
// Returns { ok, z }. skip = structure(s) to ignore (e.g. the ones being moved).
//   - nothing underneath: it stands on the ground (z = 0)
//   - otherwise it rests on the highest surface under it, which must be one flat plane of
//     equal-height structures that carries the ENTIRE footprint, every one of them
//     canBeOverlapped, and the building itself must be canOverlap (Stack Mode on).
//     With Stack Mode off nothing can be stacked.
function placementSupport(x, y, w, h, type, skip = null) {
    if (x < 0 || y < 0 || x + w > COLS || y + h > ROWS) return { ok: false, z: 0 };
    const def = BUILDABLES[type];
    const buffer = snapMode ? 0 : 0.2;
    const F = { x: x, y: y, w: w, h: h };
    const isSkipped = s => skip && (Array.isArray(skip) ? skip.includes(s) : s === skip);
    const fits = z => ({ ok: z + heightOf(type) <= MAX_HEIGHT + Z_EPS, z: z });

    const touching = structures.filter(s => !isSkipped(s) && rectsIntersect(F, getStructureBounds(s), buffer));
    if (touching.length === 0) return fits(0);

    const surface = Math.max(...touching.map(topOf));
    const plane = touching.filter(s => Math.abs(topOf(s) - surface) < Z_EPS);
    if (!coversRect(F, plane.map(getStructureBounds), buffer)) return { ok: false, z: surface };

    const byFlags = allowOverlap && def.canOverlap && plane.every(s => BUILDABLES[s.type].canBeOverlapped);
    if (!byFlags) return { ok: false, z: surface };
    return fits(surface);
}

// Is an already-placed structure standing legitimately where it is? (geometry only: nothing shares
// its space, and above ground it is carried over its whole footprint)
function restingGeometry(st) {
    const b = getStructureBounds(st);
    if (b.x < 0 || b.y < 0 || b.x + b.w > COLS || b.y + b.h > ROWS) return false;
    const buffer = snapMode ? 0 : 0.2;
    const z = st.z || 0, top = topOf(st);
    if (z < -Z_EPS || top > MAX_HEIGHT + Z_EPS) return false;
    const others = structures.filter(o => o !== st && rectsIntersect(b, getStructureBounds(o), buffer));
    for (const o of others) {
        if (topOf(o) > z + Z_EPS && (o.z || 0) < top - Z_EPS) {
            return false;
        }
    }
    if (z <= Z_EPS) return true;
    const plane = others.filter(o => Math.abs(topOf(o) - z) < Z_EPS);
    return plane.length > 0 && coversRect(b, plane.map(getStructureBounds), buffer);
}

// ---- Moving a selection ----
// A selection moves as one rigid block. Members that rest on something outside the selection decide
// how far the whole block rises or falls; members resting on other members ("carried") just follow.
// `above` = the unselected structures currently resting on that member. They are not obstacles to it
// (a base may slide out from under them; they then fall, see settleStructures).
function selectionOrigins() {
    const buffer = snapMode ? 0 : 0.2;
    return selectedStructures.map(st => {
        const b = getStructureBounds(st), top = topOf(st);
        const above = structures.filter(o => !selectedStructures.includes(o) && (o.z || 0) >= top - Z_EPS &&
            rectsIntersect(b, getStructureBounds(o), buffer));
        return { st: st, x: st.x, y: st.y, z: st.z || 0, above: above };
    });
}

function restoreOrigins(origins) {
    origins.forEach(o => { o.st.x = o.x; o.st.y = o.y; o.st.z = o.z; });
}

function carriedFlags(group) {
    const buffer = snapMode ? 0 : 0.2;
    return group.map(st => {
        const b = getStructureBounds(st), z = st.z || 0;
        return z > Z_EPS && group.some(o => o !== st && topOf(o) <= z + Z_EPS &&
            rectsIntersect(b, getStructureBounds(o), buffer));
    });
}

// Puts the block at its origins + (ddx, ddy) with the structures' current rotations.
// Returns false (leaving the structures in a tentative state) if that is not a valid layout.
function tryGroupPlacement(origins, carried, ddx, ddy) {
    const group = origins.map(o => o.st);
    origins.forEach(o => { o.st.x = o.x + ddx; o.st.y = o.y + ddy; o.st.z = o.z; });

    let delta = null;
    for (let i = 0; i < origins.length; i++) {
        if (carried[i]) continue;
        const b = getStructureBounds(origins[i].st);
        const sup = placementSupport(b.x, b.y, b.w, b.h, origins[i].st.type, group.concat(origins[i].above || []));
        if (!sup.ok) return false;
        const d = sup.z - origins[i].z;
        if (delta === null) delta = d;
        else if (Math.abs(delta - d) > Z_EPS) return false;   // members would end up on different levels
    }
    if (delta === null) delta = 0;
    origins.forEach(o => { o.st.z = o.z + delta; });
    return group.every(restingGeometry);
}

// Anything left without support (its base was removed or moved away) drops to the surface below it
function settleStructures() {
    const buffer = snapMode ? 0 : 0.2;
    [...structures].sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(s => {
        const z = s.z || 0;
        if (z <= Z_EPS) return;
        const b = getStructureBounds(s);
        let floor = 0;
        structures.forEach(o => {
            if (o === s || !rectsIntersect(b, getStructureBounds(o), buffer)) return;
            const t = topOf(o);
            if (t <= z + Z_EPS && t > floor) floor = t;
        });
        if (floor < z - Z_EPS) s.z = floor;
    });
}

// ---- Layer view (the buttons at the bottom right) ----
function layersInUse() {
    let maxTop = 0;
    structures.forEach(s => { maxTop = Math.max(maxTop, topOf(s)); });
    return Math.max(1, Math.min(MAX_LAYERS, Math.ceil(maxTop / LAYER_HEIGHT - 1e-9)));
}

let lastLayerUiKey = '';
function syncLayerUI(inUse) {
    const panel = document.getElementById('layer-controls');
    if (!panel) return;
    const active = Math.min(viewLayer, inUse);
    const key = inUse + ':' + active + ':' + layerViewOnly;
    if (key === lastLayerUiKey) return;
    lastLayerUiKey = key;
    panel.style.display = inUse >= 2 ? 'flex' : 'none';
    panel.querySelectorAll('.layer-btn').forEach(btn => {
        const k = Number(btn.dataset.layer);
        btn.style.display = k <= inUse ? '' : 'none';
        btn.classList.toggle('active', k === active);
        btn.title = layerViewOnly
            ? `Layer ${k} (height ${(k - 1) * LAYER_HEIGHT}-${k * LAYER_HEIGHT}): shows only objects that start in this layer`
            : `Layer ${k} (height ${(k - 1) * LAYER_HEIGHT}-${k * LAYER_HEIGHT}): hides everything that starts at ${k * LAYER_HEIGHT} or higher`;
    });
}

// Pressing a layer hides every structure whose underside is at or above that layer's upper limit.
// The highest layer in use shows everything (and keeps doing so when a taller stack is built later).
function setViewLayer(k) {
    viewLayer = layerViewOnly ? Math.min(k, layersInUse()) : (k >= layersInUse() ? MAX_LAYERS : k);
    selectedStructures = selectedStructures.filter(isVisible);
    draw();
}

// Layer View: when on, only the selected layer's objects are shown (off by default)
function toggleGhostLower() {
    ghostLower = !ghostLower;
    document.getElementById('btn-ghost-lower').classList.toggle('active', ghostLower);
    draw();
}

function syncGhostToggle() {
    const b = document.getElementById('btn-ghost-lower');
    if (b) b.classList.toggle('inactive', !layerViewOnly);
}

function toggleLayerView() {
    const inUse = layersInUse();
    layerViewOnly = !layerViewOnly;
    if (layerViewOnly) viewLayer = Math.min(viewLayer, inUse);          // "show all" becomes the top layer
    else if (viewLayer >= inUse) viewLayer = MAX_LAYERS;                // back to the normal "top button = all"
    const btn = document.getElementById('btn-layerview');
    btn.classList.toggle('active', layerViewOnly);
    document.getElementById('layerview-status').innerText = layerViewOnly ? 'Enabled (This layer only)' : 'Disabled (All layers)';
    selectedStructures = selectedStructures.filter(isVisible);
    lastLayerUiKey = '';
    syncGhostToggle();
    draw();
}

function renderLayerButtons() {
    const panel = document.getElementById('layer-controls');
    for (let k = 1; k <= MAX_LAYERS; k++) {
        const btn = document.createElement('button');
        btn.classList.add('icon-btn', 'layer-btn');
        btn.dataset.layer = String(k);
        btn.textContent = k;
        btn.title = `Layer ${k} (height ${(k - 1) * LAYER_HEIGHT}-${k * LAYER_HEIGHT}): hides everything that starts at ${k * LAYER_HEIGHT} or higher`;
        btn.onclick = () => setViewLayer(k);
        panel.appendChild(btn);
    }
    const title = document.createElement('div');
    title.classList.add('layer-title');
    title.textContent = 'Layer';
    panel.appendChild(title);
}

// Removes only the TOP visible structure under a point. Returns true if something was removed.
// During a drag (drag = true) a cell erases at most once per visit, so sweeping over a stack
// takes off one layer instead of the whole stack; leave the cell and come back for the next.
let lastEraseCell = null;
function eraseAt(gx, gy, drag) {
    const cell = Math.floor(gx) + ',' + Math.floor(gy);
    if (drag && cell === lastEraseCell) return false;
    lastEraseCell = cell;
    const top = getClickedStructure(gx, gy);   // visible-only, highest z first
    if (!top) return false;
    structures = structures.filter(st => st !== top);
    selectedStructures = selectedStructures.filter(st => st !== top);
    settleStructures();
    updateStats();
    return true;
}

// A right-button gesture in Paint mode (see mousedown / mousemove / mouseup)
let rightGesture = null;

let lastTool = null;
let lastPaintX = null, lastPaintY = null;
let lastPlacedX = null, lastPlacedY = null;
                
            

function placeAt(gridX, gridY) {
    if (!BUILDABLES[currentTool]) return false;
    let placeX = snapMode ? Math.floor(gridX) : gridX;
    let placeY = snapMode ? Math.floor(gridY) : gridY;
    let tempObj = { type: currentTool, rotation: currentRotation, x: placeX, y: placeY };
    let b = getStructureBounds(tempObj);
    const sup = placementSupport(b.x, b.y, b.w, b.h, currentTool);
    if (!sup.ok || !isZVisible(sup.z)) return false;   // nothing can be built into a hidden layer
    const placed = { x: placeX, y: placeY, z: sup.z, type: currentTool, rotation: currentRotation };
    structures.push(placed);
    addAutoTopping(placed);
    updateStats();
    return true;
}

// Buildings that come with a block of small hescos already on their roof, centred (n x n)
const AUTO_TOPPING = {
    [BUILDING_TYPES.RECON_TOWER]: { type: BUILDING_TYPES.HESCO_SMALL, n: 2 },
    [BUILDING_TYPES.INDIRECT_SHELTER]: { type: BUILDING_TYPES.HESCO_SMALL, n: 3 },
};

// An automatic roof hesco is free (part of the building's price) for as long as it still sits on the
// roof of a building that comes with them. Moved elsewhere, fallen, or left without its building, it costs.
function isFreeTopping(s, pool = structures) {
    if (!s.auto) return false;
    return pool.some(base => {
        const rule = AUTO_TOPPING[base.type];
        if (!rule || rule.type !== s.type || Math.abs(topOf(base) - (s.z || 0)) > Z_EPS) return false;
        return isWithinBounds(s.x, s.y, 1, 1, getStructureBounds(base));
    });
}

function addAutoTopping(base) {
    const rule = AUTO_TOPPING[base.type];
    if (!rule) return;
    const b = getStructureBounds(base);
    const ox = b.x + (b.w - rule.n) / 2;
    const oy = b.y + (b.h - rule.n) / 2;
    const keepMode = allowOverlap;
    allowOverlap = true;   // the roof blocks come with the building, whatever Stack Mode is set to
    try {
    for (let j = 0; j < rule.n; j++) {
        for (let i = 0; i < rule.n; i++) {
            const x = ox + i, y = oy + j;
            // use the normal stacking rules, so each block lands on the roof (and is skipped if it can't)
            const sup = placementSupport(x, y, 1, 1, rule.type);
            if (sup.ok) structures.push({ x, y, z: sup.z, type: rule.type, rotation: 0, auto: true });
        }
    }
    } finally {
        allowOverlap = keepMode;
    }
}

// Places along the path from the last painted spot to the current mouse position
function paintTo(gx, gy) {
    let placed = false;
    if (snapMode) {
        let cx = Math.floor(gx), cy = Math.floor(gy);
        let fx = lastPaintX === null ? cx : lastPaintX;
        let fy = lastPaintY === null ? cy : lastPaintY;
        let steps = Math.max(Math.abs(cx - fx), Math.abs(cy - fy), 1);
        let sb = getStructureBounds({ type: currentTool, rotation: currentRotation, x: 0, y: 0 });

        for (let i = 1; i <= steps; i++) {
            let x = Math.round(fx + (cx - fx) * i / steps);
            let y = Math.round(fy + (cy - fy) * i / steps);
            // With stacking on, nothing blocks repeats, so skip a cell while its footprint would still
            // overlap the previous placement (per axis: a 1x4 wall dragged sideways advances 1 tile)
            if (allowOverlap && lastPlacedX !== null &&
                Math.abs(x - lastPlacedX) < sb.w && Math.abs(y - lastPlacedY) < sb.h) continue;
            if (placeAt(x + 0.5, y + 0.5)) { placed = true; lastPlacedX = x; lastPlacedY = y; }
        }

        lastPaintX = cx;
        lastPaintY = cy;
    } else {
        // Free mode: only place once the mouse has moved at least one object-size away
        let fb = getStructureBounds({ type: currentTool, rotation: currentRotation, x: 0, y: 0 });
        if (lastPaintX === null || Math.abs(gx - lastPaintX) >= fb.w || Math.abs(gy - lastPaintY) >= fb.h) {
            placed = placeAt(gx, gy);
            if (placed) { lastPaintX = gx; lastPaintY = gy; }
        }
    }

    return placed;
}

function selectTool(id, element) {
    currentTool = id;
    lastTool = id;
    currentMode = 'paint';   // picking a building from the sidebar always switches to Paint mode
    selectedStructures = [];
    document.querySelectorAll('sidebar .tool-btn').forEach(btn => {
        if (btn.id === 'btn-snap' || btn.id === 'btn-overlap' || btn.id === 'btn-layerview') return;
        btn.classList.remove('active');
    });
    document.getElementById('mode-paint').classList.add('active');
    const toolBtn = element || document.querySelector(`sidebar .tool-btn[data-id="${id}"]`);
    if (toolBtn) toolBtn.classList.add('active');
    draw();
}

function setMode(mode, element) {
    currentMode = mode;
    selectedStructures = [];

    document.querySelectorAll('sidebar .tool-btn').forEach(btn => {
        if (btn.id === 'btn-snap' || btn.id === 'btn-overlap' || btn.id === 'btn-layerview') return;
        if (mode === 'paint' && btn.dataset.id) return;   // keep the chosen building highlighted
        btn.classList.remove('active');
    });
    if (mode === 'paint') {
        if (!currentTool) currentTool = lastTool || BUILDING_TYPES.FOB_CENTER;
        lastTool = currentTool;
        let toolBtn = document.querySelector(`sidebar .tool-btn[data-id="${currentTool}"]`);
        if (toolBtn) toolBtn.classList.add('active');
    } else {
        currentTool = null;
    }
    if (element) element.classList.add('active');
    draw();
}

// ---------------------------------------------------------------------------
// Action history (undo / redo), limited to the most recent HISTORY_LIMIT (20) actions.
// An action is one completed user operation: a click placement, a whole paint or erase drag,
// a whole group-move drag, a key press (rotate / delete / nudge), Clear All, or an import.
// Each action is stored as a snapshot of the layout from just before it.
// ---------------------------------------------------------------------------
const HISTORY_LIMIT = 20;
const NUDGE_MERGE_MS = 700;   // arrow-key presses this close together count as one action
let undoStack = [];
let redoStack = [];
let pendingSnapshot = null;
let pendingKind = null;
let lastActionKind = null;
let lastActionTime = 0;

function takeSnapshot() {
    return {
        data: JSON.stringify(structures),
        sel: selectedStructures.map(st => structures.indexOf(st)).filter(i => i >= 0),
    };
}

function restoreSnapshot(snap) {
    structures = JSON.parse(snap.data);
    selectedStructures = snap.sel.map(i => structures[i]).filter(Boolean);
    saveLayout();
    updateStats();
    lastLayerUiKey = '';
    draw();
}

// Remember the layout before something may change it
function beginAction(kind) {
    if (pendingSnapshot) commitAction();   // never lose an action that hasn't been closed yet
    pendingSnapshot = takeSnapshot();
    pendingKind = kind || null;
}

// If the layout really changed since beginAction(), record it as one undoable action
function commitAction() {
    if (!pendingSnapshot) return;
    const before = pendingSnapshot, kind = pendingKind;
    pendingSnapshot = null;
    pendingKind = null;
    if (before.data === JSON.stringify(structures)) return;   // nothing changed (e.g. a click that only selected)
    saveLayout();
    const now = Date.now();
    redoStack = [];
    if (kind && kind === lastActionKind && now - lastActionTime < NUDGE_MERGE_MS && undoStack.length) {
        lastActionTime = now;   // keep extending the previous action
        return;
    }
    undoStack.push(before);
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
    lastActionKind = kind || null;
    lastActionTime = now;
}

function undo() {
    if (!undoStack.length || isMouseDown) return;
    redoStack.push(takeSnapshot());
    if (redoStack.length > HISTORY_LIMIT) redoStack.shift();
    lastActionKind = null;
    restoreSnapshot(undoStack.pop());
}

function redo() {
    if (!redoStack.length || isMouseDown) return;
    undoStack.push(takeSnapshot());
    if (undoStack.length > HISTORY_LIMIT) undoStack.shift();
    lastActionKind = null;
    restoreSnapshot(redoStack.pop());
}

// ---------------------------------------------------------------------------
// Copy / paste of the selection (Ctrl+C / Ctrl+V). A paste is one undoable action.
// ---------------------------------------------------------------------------
let clipboard = null;   // { items: [{ type, rotation, x, y, z, auto }], w, h }  (positions as they were copied)

function copySelection() {
    if (!selectedStructures.length) return false;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    selectedStructures.forEach(st => {
        const b = getStructureBounds(st);
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h);
    });
    clipboard = {
        x0, y0, w: x1 - x0, h: y1 - y0,
        items: selectedStructures.map(st => ({
            type: st.type, rotation: st.rotation || 0, x: st.x, y: st.y, z: st.z || 0,
            // a roof hesco stays free only if the building it sits on is copied along with it
            auto: !!st.auto && isFreeTopping(st, selectedStructures),
        })),
    };
    return true;
}

// Pastes at the mouse cursor (or beside the original if the cursor is off the canvas).
// The pasted block follows the normal stacking rules, as a rigid group; if the spot is not
// valid it is moved to the nearest spot that is. Returns true if something was pasted.
function pasteClipboard() {
    if (!clipboard || !clipboard.items.length) return false;
    const news = clipboard.items.map(it => {
        const st = { x: it.x, y: it.y, z: it.z, type: it.type, rotation: it.rotation };
        if (it.auto) st.auto = true;
        return st;
    });
    structures.push(...news);
    const origins = news.map(st => ({ st: st, x: st.x, y: st.y, z: st.z, above: [] }));
    const carried = carriedFlags(news);

    const aimX = isMouseOverCanvas ? mouseCanvasX - clipboard.w / 2 : clipboard.x0 + 2;
    const aimY = isMouseOverCanvas ? mouseCanvasY - clipboard.h / 2 : clipboard.y0 + 2;
    const baseDx = (snapMode ? Math.round(aimX) : aimX) - clipboard.x0;
    const baseDy = (snapMode ? Math.round(aimY) : aimY) - clipboard.y0;

    // candidate offsets: the aimed spot first, then rings of spots around it, nearest first
    const R = 10, cands = [[0, 0]];
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx || dy) cands.push([dx, dy]);
    cands.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]));

    for (const [dx, dy] of cands) {
        if (tryGroupPlacement(origins, carried, baseDx + dx, baseDy + dy) && news.every(isVisible)) {
            selectedStructures = news;   // the pasted objects become the selection (the old one is cleared)
            if (news.length === 1) currentRotation = news[0].rotation || 0;
            updateStats();
            draw();
            return true;
        }
    }
    structures = structures.filter(st => !news.includes(st));   // nowhere to put it: leave everything as it was
    draw();
    return false;
}

// Runs before the main key handler below: Ctrl+Z / Ctrl+Y, Ctrl+C / Ctrl+V, and bracket the layout-changing keys
window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;   // leave the browser's own undo alone while typing
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
    if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); return; }
    if (mod && k === 'c' && !e.shiftKey) { e.preventDefault(); copySelection(); return; }
    if (mod && k === 'v' && !e.shiftKey) {
        e.preventDefault();
        beginAction();
        pasteClipboard();
        commitAction();
        return;
    }
    if (mod || e.altKey) return;
    const nudge = e.key.startsWith('Arrow');
    if (nudge || k === 'r' || e.key === 'Delete' || e.key === 'Backspace') {
        beginAction(nudge ? 'nudge' : null);
        setTimeout(() => commitAction(), 0);   // after the main handler has run
    }
});

window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;   // don't act while typing (e.g. blueprint box)

    if (e.key === 'r' || e.key === 'R') {
        let step = snapMode ? 90 : 45;
        currentRotation = (currentRotation + step) % 360;
        if (selectedStructures.length) {
            const origins = selectionOrigins();
            const carried = carriedFlags(selectedStructures);
            const oldRots = selectedStructures.map(st => st.rotation || 0);
            selectedStructures.forEach((st, i) => { st.rotation = (oldRots[i] + step) % 360; });
            if (tryGroupPlacement(origins, carried, 0, 0)) {
                settleStructures();
            } else {
                restoreOrigins(origins);
                selectedStructures.forEach((st, i) => { st.rotation = oldRots[i]; });
                currentRotation = (currentRotation - step + 360) % 360;
            }
        }
        draw();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedStructures.length) {
        const doomed = new Set(selectedStructures);
        structures = structures.filter(st => !doomed.has(st));
        selectedStructures = [];
        settleStructures();
        updateStats();
        draw();
    } else if (selectedStructures.length && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        let step = snapMode ? 1 : 0.25;
        let dx = 0, dy = 0;
        if (e.key === 'ArrowUp') dy = -step;
        if (e.key === 'ArrowDown') dy = step;
        if (e.key === 'ArrowLeft') dx = -step;
        if (e.key === 'ArrowRight') dx = step;

        // Move the whole selection as one block; if any member would be blocked, nothing moves
        const origins = selectionOrigins();
        if (tryGroupPlacement(origins, carriedFlags(selectedStructures), dx, dy)) {
            bringSelectionToFront();
            settleStructures();
        } else {
            restoreOrigins(origins);
        }
        draw();
    }
});

function setupListeners () {
    canvas.addEventListener('mouseenter', () => { isMouseOverCanvas = true; });
    canvas.addEventListener('mouseleave', () => { 
        isMouseOverCanvas = false; 
        draw(); 
    });

    canvas.addEventListener('mousedown', (e) => {
        beginAction();
        isMouseDown = true;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;

        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const worldX = (mouseX - panX) / scale;
        const worldY = (mouseY - panY) / scale;
        
        let gridX = worldX / GRID_SIZE;
        let gridY = worldY / GRID_SIZE;

        if (e.button === 2) {
            e.preventDefault();
            if (currentMode === 'paint') {
                // In Paint mode the right button demolishes, just like left-drag in Demolish mode
                // (Shift+right-drag pans instead)
                if (!e.shiftKey) {
                    rightGesture = { x: e.clientX, y: e.clientY, erased: false };
                    rightGesture.erased = eraseAt(gridX, gridY);
                    draw();
                }
                return;
            }
            let clicked = getClickedStructure(gridX, gridY);
            if (clicked) {
                structures = structures.filter(s => s !== clicked);
                selectedStructures = selectedStructures.filter(st => st !== clicked);
                settleStructures();
                updateStats();
            } else {
                setMode('select', document.getElementById('mode-select'));
                selectedStructures = [];
            }
            draw();
            return;
        }

        if (currentMode === 'erase') {
            eraseAt(gridX, gridY);
            draw();
            return;
        }

        if (e.button === 0) {
            if (currentMode === 'select') {
                // Shift+drag pans. Otherwise: pressing on a structure grabs it (and the rest of
                // the selection if it is part of it) to move; pressing on empty ground draws a box.
                if (!e.shiftKey) {
                    const additive = e.ctrlKey || e.metaKey;
                    const grabbed = additive ? null :
                        (selectedStructures.find(st => pointInStructure(st, gridX, gridY)) ||
                            getClickedStructure(gridX, gridY));
                    if (grabbed) {
                        if (!selectedStructures.includes(grabbed)) selectedStructures = [grabbed];
                        isDraggingGroup = true;
                        groupMoved = false;
                        groupClicked = grabbed;

                        groupStartX = gridX;
                        groupStartY = gridY;
                        groupDx = 0;
                        groupDy = 0;
                        groupScreenX = e.clientX;
                        groupScreenY = e.clientY;
                        groupOrigins = selectionOrigins();
                        groupCarried = carriedFlags(selectedStructures);

                        draw();
                    } else {
                        isMarquee = true;
                        marqueeAdditive = additive;
                        marqueeStartX = marqueeEndX = gridX;
                        marqueeStartY = marqueeEndY = gridY;
                        marqueeScreenX = e.clientX;
                        marqueeScreenY = e.clientY;
                    }
                }
            } else if (currentTool !== null && !e.shiftKey && (currentMode === 'build' || currentMode === 'paint')) {
                selectedStructures = [];
                if (currentMode === 'paint') {
                    lastPaintX = lastPaintY = lastPlacedX = lastPlacedY = null;
                    if (paintTo(gridX, gridY)) draw();
                } else if (placeAt(gridX, gridY)) {
                    draw();
                }
            }
        }
    });

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const worldX = (mouseX - panX) / scale;
        const worldY = (mouseY - panY) / scale;
        
        mouseCanvasX = worldX / GRID_SIZE;
        mouseCanvasY = worldY / GRID_SIZE;

        // Show a move cursor over anything that can be grabbed
        canvas.style.cursor = (currentMode === 'select' && !e.shiftKey &&
            selectedStructures.some(st => pointInStructure(st, mouseCanvasX, mouseCanvasY))) ? 'move' : '';

        if (!isMouseDown) {
            draw();
            return;
        }

        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        const leftDrag = e.buttons === 1 && !e.shiftKey;

        if (isMarquee && e.buttons === 1) {
            marqueeEndX = mouseCanvasX;
            marqueeEndY = mouseCanvasY;
            draw();
        } else if (isDraggingGroup && e.buttons === 1) {
            // A small movement threshold keeps a plain click from nudging anything
            if (!groupMoved && Math.hypot(e.clientX - groupScreenX, e.clientY - groupScreenY) > 4) groupMoved = true;
            if (groupMoved) {
                let ddx = snapMode ? Math.floor(mouseCanvasX) - Math.floor(groupStartX) : mouseCanvasX - groupStartX;
                let ddy = snapMode ? Math.floor(mouseCanvasY) - Math.floor(groupStartY) : mouseCanvasY - groupStartY;
                moveGroupTo(ddx, ddy);
                draw();
            }
        } else if (leftDrag && currentMode === 'paint' && currentTool !== null) {
            paintTo(mouseCanvasX, mouseCanvasY);
            draw();
        } else if (leftDrag && currentMode === 'erase') {
            eraseAt(mouseCanvasX, mouseCanvasY, true);
            draw();
        } else if (e.buttons === 2 && !e.shiftKey && currentMode === 'paint' && rightGesture) {
            if (eraseAt(mouseCanvasX, mouseCanvasY, true)) rightGesture.erased = true;
            draw();
        } else if (e.buttons === 2 || e.buttons === 4 || e.shiftKey || currentMode !== 'select') {
            panX += dx;
            panY += dy;
            draw();
        }

        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
    });

    canvas.addEventListener('contextmenu', e => e.preventDefault());

    canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        const zoomFactor = 1.1;
        let oldScale = scale;
        if (e.deltaY < 0) {
            scale *= zoomFactor;
        } else {
            scale /= zoomFactor;
        }
        scale = Math.max(0.2, Math.min(3.0, scale));

        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        panX = mouseX - (mouseX - panX) * (scale / oldScale);
        panY = mouseY - (mouseY - panY) * (scale / oldScale);

        draw();
    }, { passive: false });
}


function getLayerPriority(type) {
    if (type === BUILDING_TYPES.DOOR) return 2;
    if (type === BUILDING_TYPES.HESCO_SMALL || type === BUILDING_TYPES.HESCO_TALL || type === BUILDING_TYPES.HESCO_WALL) return 1;
    return 0;
}

// Whatever was just moved is the one that ended up on top of anything it overlaps
function bringSelectionToFront() {
    if (!selectedStructures.length) return;
    const chosen = new Set(selectedStructures);
    structures = [...structures.filter(st => !chosen.has(st)), ...structures.filter(st => chosen.has(st))];
}

function pointInStructure(st, gx, gy) {
    let b = getStructureBounds(st);
    return gx >= b.x && gx < b.x + b.w && gy >= b.y && gy < b.y + b.h;
}

// Positions the dragged group at origin + (ddx, ddy). If that is blocked it slides
// along one axis if possible, otherwise it stays at the last valid offset.
function tryGroupDelta(ddx, ddy) {
    return tryGroupPlacement(groupOrigins, groupCarried, ddx, ddy);
}
function moveGroupTo(ddx, ddy) {
    if (tryGroupDelta(ddx, ddy)) { groupDx = ddx; groupDy = ddy; return; }
    if (ddx !== groupDx && tryGroupDelta(ddx, groupDy)) { groupDx = ddx; return; }
    if (ddy !== groupDy && tryGroupDelta(groupDx, ddy)) { groupDy = ddy; return; }
    if (!tryGroupDelta(groupDx, groupDy)) restoreOrigins(groupOrigins);
}

function getClickedStructure(gridX, gridY) {
    let matches = structures.filter(s => isVisible(s) && pointInStructure(s, gridX, gridY));

    if (matches.length === 0) return null;

    matches.reverse();   // later in the list = drawn on top, so it wins ties
    matches.sort((a, b) => ((b.z || 0) - (a.z || 0)) || (getLayerPriority(b.type) - getLayerPriority(a.type)));   // highest layer first

    return matches[0];
}

window.addEventListener('mouseup', (e) => {
    lastEraseCell = null;
    if (rightGesture && e.button === 2) {
        const moved = Math.hypot(e.clientX - rightGesture.x, e.clientY - rightGesture.y) > 4;
        const erasedSomething = rightGesture.erased;
        rightGesture = null;
        if (!erasedSomething && !moved) setMode('select', document.getElementById('mode-select'));
        draw();
    }
    if (isDraggingGroup) {
        if (!groupMoved && groupClicked) {
            // plain click on a structure: select just that one
            selectedStructures = [groupClicked];
            currentRotation = groupClicked.rotation || 0;
        } else if (groupMoved) {
            bringSelectionToFront();
            settleStructures();
        }
        isDraggingGroup = false;
        groupClicked = null;
        groupOrigins = [];
        groupCarried = [];
        draw();
    }
    if (isMarquee) {
        const dragged = Math.hypot(e.clientX - marqueeScreenX, e.clientY - marqueeScreenY) > 4;
        if (dragged) {
            const x0 = Math.min(marqueeStartX, marqueeEndX), x1 = Math.max(marqueeStartX, marqueeEndX);
            const y0 = Math.min(marqueeStartY, marqueeEndY), y1 = Math.max(marqueeStartY, marqueeEndY);
            const hits = structures.filter(st => {
                if (!isVisible(st)) return false;
                const b = getStructureBounds(st);
                return b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0;
            });
            selectedStructures = marqueeAdditive
                ? [...new Set([...selectedStructures, ...hits])]
                : hits;
        } else {
            // plain click: select the top structure under the cursor (Ctrl/Cmd toggles it)
            const clicked = getClickedStructure(marqueeStartX, marqueeStartY);
            if (clicked) {
                if (marqueeAdditive) {
                    selectedStructures = selectedStructures.includes(clicked)
                        ? selectedStructures.filter(st => st !== clicked)
                        : [...selectedStructures, clicked];
                } else {
                    selectedStructures = [clicked];
                }
                if (selectedStructures.length === 1) currentRotation = selectedStructures[0].rotation || 0;
            } else if (!marqueeAdditive) {
                selectedStructures = [];
            }
        }
        isMarquee = false;
        draw();
    }
    isMouseDown = false;
    commitAction();
});

function zoomIn() { scale = Math.min(3.0, scale * 1.2); draw(); }
function zoomOut() { scale = Math.max(0.2, scale / 1.2); draw(); }
function resetView() {
    scale = 0.5;
    panX = (canvas.width - COLS * GRID_SIZE * scale) / 2;
    panY = (canvas.height - ROWS * GRID_SIZE * scale) / 2;
    draw();
}

function drawStructure(s, alpha = 1.0) {
    ctx.save();
    
    ctx.globalAlpha = alpha;

    let def = BUILDABLES[s.type];
    let rot = s.rotation || 0;
    let w = def.w || 1;
    let h = def.h || 1;
    let px = s.x * GRID_SIZE;
    let py = s.y * GRID_SIZE;
    
    let rw = w * GRID_SIZE;
    let rh = h * GRID_SIZE;

    // Rotate about the centre of the structure's rotated footprint (the same box
    // getStructureBounds uses for collisions), so the drawing lands exactly on its hitbox.
    let fb = getStructureBounds(s);
    let footCX = (fb.x + fb.w / 2) * GRID_SIZE;
    let footCY = (fb.y + fb.h / 2) * GRID_SIZE;

    ctx.save();

    ctx.translate(footCX, footCY);
    ctx.rotate(rot * Math.PI / 180);

    ctx.translate(-rw / 2, -rh / 2);

    switch (s.type) {
        case BUILDING_TYPES.FOB_CENTER:
            ctx.fillStyle = '#9a3412';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 3;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            break;

        case BUILDING_TYPES.BREMER:
            ctx.fillStyle = '#334155';
            ctx.fillRect(1, 1, rw - 2, rh - 2);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(2, 2, rw - 4, (rh / 2) - 1);
            ctx.fillStyle = '#475569';
            ctx.fillRect(2, rh / 2, rw - 4, (rh / 2) - 2);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(4, 3); ctx.lineTo(rw - 4, 3);
            ctx.stroke();
            break;

        case BUILDING_TYPES.HESCO_SMALL:
            ctx.fillStyle = '#a16207';
            ctx.fillRect(1, 1, rw - 2, rh - 2);
            ctx.fillStyle = '#ca8a04';
            ctx.fillRect(3, 3, rw - 6, rh - 6);
            ctx.strokeStyle = '#713f12';
            ctx.lineWidth = 1;
            ctx.strokeRect(3, 3, rw - 6, rh - 6);
            ctx.beginPath();
            ctx.moveTo(3, 3); ctx.lineTo(rw - 3, rh - 3);
            ctx.moveTo(rw - 3, 3); ctx.lineTo(3, rh - 3);
            ctx.stroke();
            break;

        case BUILDING_TYPES.HESCO_TALL:
            ctx.fillStyle = '#854d0e';
            ctx.fillRect(1, 1, rw - 2, rh - 2);
            ctx.fillStyle = '#a16207';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#ca8a04';
            ctx.lineWidth = 2;
            ctx.strokeRect(2, 2, rw - 4, rh - 4);
            break;

        case BUILDING_TYPES.HESCO_WALL: {
            // four Hesco (Large) blocks in a row
            const cw = rw / 4;
            for (let i = 0; i < 4; i++) {
                const bx = i * cw;
                ctx.fillStyle = '#854d0e';
                ctx.fillRect(bx + 1, 1, cw - 2, rh - 2);
                ctx.fillStyle = '#a16207';
                ctx.fillRect(bx + 2, 2, cw - 4, rh - 4);
                ctx.strokeStyle = '#ca8a04';
                ctx.lineWidth = 2;
                ctx.strokeRect(bx + 2, 2, cw - 4, rh - 4);
            }
            break;
        }

        case BUILDING_TYPES.TANK_TRAP:
            // Turn the cross 45 degrees about the middle of its tile (not the tile's corner),
            // so the drawing stays centred on its hit box.
            ctx.save();
            ctx.translate(rw / 2, rh / 2);
            ctx.rotate((45 * Math.PI) / 180);
            ctx.translate(-rw / 2, -rh / 2);
            ctx.fillStyle = '#742406';
            ctx.fillRect(rw/2 - 2, 2, 4, rh - 4);
            ctx.fillRect(2, rh/2 - 2, rw - 4, 4);
            ctx.fillStyle = '#F35920';
            ctx.beginPath();
            ctx.arc(rw/2, rh/2, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            break;

        case BUILDING_TYPES.BARBED_WIRE:
            ctx.fillStyle = '#64748b';
            ctx.fillRect(1, 1, rw - 2, rh - 2);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for(let i = 4; i < rh - 4; i += 8) {
                ctx.arc(rw/2, i + 4, 4, 0, Math.PI * 2);
            }
            ctx.stroke();
            break;

        case BUILDING_TYPES.DOOR:
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 2;
            ctx.strokeRect(2, 2, rw - 4, rh - 4);
            
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(6, 6, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#38bdf8';
            ctx.stroke();

            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(6, 6);
            ctx.lineTo(rw - 4, 6);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(6, 6, rw - 10, 0, Math.PI / 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
            ctx.stroke();
            break;

        case BUILDING_TYPES.SANDBAG: {
            // a yellow bar, a third of a grid square thick, running the full length of both squares
            const bar = GRID_SIZE / 3;
            ctx.fillStyle = '#facc15';
            ctx.fillRect((rw - bar) / 2, 0, bar, rh);
            ctx.strokeStyle = '#ca9a04';   // slightly darker yellow
            ctx.lineWidth = 1.5;
            ctx.strokeRect((rw - bar) / 2 + 0.75, 0.75, bar - 1.5, rh - 1.5);
            break;
        }

        case BUILDING_TYPES.WOODEN_STEP:
            ctx.fillStyle = '#78350f';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            ctx.fillStyle = '#d97706';
            ctx.fillRect(6, rh/2 - 3, rw - 12, 6);
            break;

        case BUILDING_TYPES.INDIRECT_SHELTER:
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#0284c7';
            ctx.lineWidth = 3;
            ctx.strokeRect(5, 5, rw - 10, rh - 10);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(10, 10, rw - 20, rh - 20);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;
            ctx.strokeRect(12, 12, rw - 24, rh - 24);

            ctx.fillStyle = '#020617';
            let cellW = rw / 5;
            let cellH = rh / 5;
            ctx.fillRect(2 * cellW, 0, cellW, cellH);
            ctx.fillRect(2 * cellW, 4 * cellH, cellW, cellH);
            ctx.fillRect(0, 2 * cellH, cellW, cellH);
            ctx.fillRect(4 * cellW, 2 * cellH, cellW, cellH);
            break;

        case BUILDING_TYPES.BUNKER:
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 3;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            ctx.fillStyle = '#334155';
            ctx.fillRect(10, 10, rw - 20, rh - 20);
            
            ctx.fillStyle = '#090d16';
            ctx.fillRect(rw / 2 - GRID_SIZE / 2, rh - 10, GRID_SIZE, 8);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;
            ctx.strokeRect(rw / 2 - GRID_SIZE / 2, rh - 10, GRID_SIZE, 8);

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(rw/2 - 6, 4, 12, 6);
            ctx.fillRect(4, rh/2 - 6, 6, 12);
            ctx.fillRect(rw - 10, rh/2 - 6, 6, 12);
            break;

        case BUILDING_TYPES.RECON_TOWER:
            ctx.fillStyle = '#042f2e';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            
            ctx.beginPath();
            ctx.moveTo(4, 4); ctx.lineTo(rw - 4, rh - 4);
            ctx.moveTo(rw - 4, 4); ctx.lineTo(4, rh - 4);
            ctx.strokeStyle = '#14b8a6';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            let unit = rw / 4;
            ctx.fillStyle = '#022f2e';
            ctx.fillRect(0, unit, unit, unit);
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, unit, unit, unit);
            for (let ly = unit + 4; ly < unit * 2 - 4; ly += 5) {
                ctx.beginPath(); ctx.moveTo(4, ly); ctx.lineTo(unit - 4, ly); ctx.stroke();
            }

            ctx.fillStyle = '#0f766e';
            ctx.beginPath();
            ctx.arc(rw/2, rh/2, rw/5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#5eead4';
            ctx.stroke();
            break;

        case BUILDING_TYPES.MORTAR:
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.arc(rw/2, rh/2, rw/3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#b45309';
            ctx.beginPath();
            ctx.arc(rw/2, rh/2, 6, 0, Math.PI * 2);
            ctx.fill();
            break;

        case BUILDING_TYPES.DRILL:
            ctx.fillStyle = '#18181b';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            ctx.fillStyle = '#27272a';
            ctx.fillRect(8, 8, rw - 16, rh - 16);
            ctx.fillStyle = '#c2410c';
            ctx.beginPath();
            ctx.arc(rw/2, rh/2, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ea580c';
            ctx.lineWidth = 2;
            ctx.stroke();
            break;

        case BUILDING_TYPES.STINGRAY:   // lavender version of the mortar
            ctx.fillStyle = '#b8a6e6';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#7c5cc4';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            ctx.fillStyle = '#9d88dc';
            ctx.beginPath();
            ctx.arc(rw / 2, rh / 2, rw / 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#6a4bb5';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#5b3fa8';
            ctx.beginPath();
            ctx.arc(rw / 2, rh / 2, 6, 0, Math.PI * 2);
            ctx.fill();
            break;

        case BUILDING_TYPES.REFUEL_STATION:
        case BUILDING_TYPES.REPAIR_STATION: {
            const repair = s.type === BUILDING_TYPES.REPAIR_STATION;   // same look as the refuel station, in red
            ctx.fillStyle = repair ? '#b91c1c' : '#0369a1';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = repair ? '#f87171' : '#38bdf8';
            ctx.lineWidth = 1;
            for(let i = 6; i < rw; i += 8) {
                ctx.beginPath(); ctx.moveTo(i, 2); ctx.lineTo(i, rh - 2); ctx.stroke();
            }
            break;
        }

        case BUILDING_TYPES.GATE: {
            // white gate, blue stripe down the middle, small square post (1/4 of a grid square) at each end
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            const post = GRID_SIZE / 4;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(2 + post, rh / 2);
            ctx.lineTo(rw - 2 - post, rh / 2);
            ctx.stroke();
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(2, (rh - post) / 2, post, post);
            ctx.fillRect(rw - 2 - post, (rh - post) / 2, post, post);
            break;
        }

        case BUILDING_TYPES.MG_M2:   // red triangle pointing up
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.moveTo(rw / 2, 3);
            ctx.lineTo(rw - 3, rh - 3);
            ctx.lineTo(3, rh - 3);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#7f1d1d';
            ctx.lineWidth = 2;
            ctx.lineJoin = 'round';
            ctx.stroke();
            break;

        case BUILDING_TYPES.TALON:
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#f87171';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(8, 8, 10, rh - 16);
            ctx.fillRect(rw - 18, 8, 10, rh - 16);
            break;

        case BUILDING_TYPES.CIWS:
            ctx.fillStyle = '#1D7D93';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            ctx.fillStyle = '#19798F';
            ctx.beginPath();
            ctx.arc(rw/2, rh/2, 12, 0, Math.PI * 2);
            ctx.fill();
            break;

        default:
            ctx.fillStyle = '#ff21e1';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#390ec3';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            break;
    }
    ctx.restore();

    // Draw upright text labels
    ctx.save();
    let actualCenterX = footCX;
    let actualCenterY = footCY;
    ctx.translate(actualCenterX, actualCenterY);   // the world frame is already unrotated here, so text stays upright

    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (s.type === BUILDING_TYPES.FOB_CENTER) {
        ctx.fillStyle = '#ffedd5';
        ctx.fillText('FOB', 0, 0);
    } else if (s.type === BUILDING_TYPES.HESCO_TALL) {
        ctx.fillStyle = '#fef08a';
        ctx.fillText('TALL', 0, 0);
    } else if (s.type === BUILDING_TYPES.WOODEN_STEP) {
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 8px sans-serif';
        ctx.fillText('STEP', 0, 0);
    } else if (s.type === BUILDING_TYPES.INDIRECT_SHELTER) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillText('SHELTER', 0, 0);
    } else if (s.type === BUILDING_TYPES.BUNKER) {
        ctx.fillStyle = '#f1f5f9';
        ctx.fillText('BUNKER', 0, 0);
    } else if (s.type === BUILDING_TYPES.RECON_TOWER) {
        ctx.fillStyle = '#ccfbf1';
        ctx.fillText('RECON', 0, 0);
    } else if (s.type === BUILDING_TYPES.MORTAR) {
        ctx.fillStyle = '#fef3c7';
        ctx.fillText('MORTAR', 0, 0);
    } else if (s.type === BUILDING_TYPES.STINGRAY) {
        ctx.fillStyle = '#1e1b3a';
        ctx.fillText('STINGRAY', 0, 0);
    } else if (s.type === BUILDING_TYPES.MG_M2) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px sans-serif';
        // sits in the wider base part of the triangle, wherever the triangle points
        const ang = rot * Math.PI / 180;
        ctx.fillText('.50', -4 * Math.sin(ang), 4 * Math.cos(ang));
    } else if (s.type === BUILDING_TYPES.REFUEL_STATION) {
        ctx.fillStyle = '#e0f2fe';
        ctx.fillText('REFUEL', 0, 0);
    } else if (s.type === BUILDING_TYPES.REPAIR_STATION) {
        ctx.fillStyle = '#fee2e2';
        ctx.fillText('REPAIR', 0, 0);
    } else if (s.type === BUILDING_TYPES.DRILL) {
        ctx.fillStyle = '#fed7aa';
        ctx.fillText('OIL DRILL', 0, 0);
    } else if (s.type === BUILDING_TYPES.TALON) {
        ctx.fillStyle = '#fecaca';
        ctx.fillText('9K-SAM', 0, 0);
    } else if (s.type === BUILDING_TYPES.CIWS) {
        ctx.fillStyle = '#dcfce7';
        ctx.fillText('CIWS', 0, 0);
    }

    ctx.restore();   // end of the upright-label state; back to plain map coordinates

    // Raised structures get a pale outline and a small height tag ("+z", or "Htop" in Total Height mode)
    const lift = s.z || 0;
    if (lift > Z_EPS) {
        const ex = fb.x * GRID_SIZE, ey = fb.y * GRID_SIZE;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(ex + 0.5, ey + 0.5, fb.w * GRID_SIZE - 1, fb.h * GRID_SIZE - 1);
        const tag = heightTag(s);
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(ex + 1, ey + 1, ctx.measureText(tag).width + 4, 11);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(tag, ex + 3, ey + 2);
    }

    ctx.restore();
}

function draw() {
    if (!ctx) return;
    const layersUsed = layersInUse();
    if (layerViewOnly) viewLayer = Math.max(1, Math.min(viewLayer, layersUsed));   // the selected layer can't be above the tallest stack
    else if (viewLayer >= layersUsed) viewLayer = MAX_LAYERS;   // nothing above the view any more: show everything
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(scale, scale);

    // High contrast grid background
    ctx.fillStyle = '#161922';
    ctx.fillRect(0, 0, COLS * GRID_SIZE, ROWS * GRID_SIZE);

    // Grid lines
    ctx.strokeStyle = '#282f3f';
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * GRID_SIZE, 0);
        ctx.lineTo(x * GRID_SIZE, ROWS * GRID_SIZE);
        ctx.stroke();
    }
    
    for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * GRID_SIZE);
        ctx.lineTo(COLS * GRID_SIZE, y * GRID_SIZE);
        ctx.stroke();
    }

    // Major markers every 5 cells
    ctx.strokeStyle = '#3b475c';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= COLS; x += 5) {
        ctx.beginPath();
        ctx.moveTo(x * GRID_SIZE, 0);
        ctx.lineTo(x * GRID_SIZE, ROWS * GRID_SIZE);
        ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y += 5) {
        ctx.beginPath();
        ctx.moveTo(0, y * GRID_SIZE);
        ctx.lineTo(COLS * GRID_SIZE, y * GRID_SIZE);
        ctx.stroke();
    }

    // Outer boundary
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 0, COLS * GRID_SIZE, ROWS * GRID_SIZE);

    // Dashed 81x81 tile outline around each FOB, with the FOB in the centre (drawn under everything)
    structures.filter(st => st.type === BUILDING_TYPES.FOB_CENTER && isVisible(st)).forEach(fob => {
        const fb = getStructureBounds(fob);
        const half = FOB_AREA_TILES / 2;
        const left = (fb.x + fb.w / 2 - half) * GRID_SIZE;
        const top = (fb.y + fb.h / 2 - half) * GRID_SIZE;
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
        ctx.lineWidth = 2 / scale;                       // same thickness on screen at any zoom
        ctx.setLineDash([12 / scale, 8 / scale]);
        ctx.strokeRect(left, top, FOB_AREA_TILES * GRID_SIZE, FOB_AREA_TILES * GRID_SIZE);
        ctx.restore();
    });

    const selectedSet = new Set(selectedStructures);
    // lowest layer first, then doors over walls over the rest; hidden layers are skipped
    let sortedStructures = structures.filter(s => isVisible(s) || isGhost(s))
        .sort((a, b) => ((a.z || 0) - (b.z || 0)) || (getLayerPriority(a.type) - getLayerPriority(b.type)));

    sortedStructures.forEach(s => {
        drawStructure(s, isGhost(s) ? GHOST_ALPHA : 1.0);

        if (selectedSet.has(s)) {
            let b = getStructureBounds(s);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(b.x * GRID_SIZE - 1, b.y * GRID_SIZE - 1, b.w * GRID_SIZE + 2, b.h * GRID_SIZE + 2);
        }
    });

    // Preview placement only when actively in build mode with a valid tool selected
    if (isMouseOverCanvas && (currentMode === 'build' || currentMode === 'paint') && currentTool !== null) {
        let def = BUILDABLES[currentTool];
        if (def) {
            let px = snapMode ? Math.floor(mouseCanvasX) : mouseCanvasX;
            let py = snapMode ? Math.floor(mouseCanvasY) : mouseCanvasY;
            let tempObj = { type: currentTool, rotation: currentRotation, x: px, y: py };
            let b = getStructureBounds(tempObj);
            if (b.x >= 0 && b.x + b.w <= COLS && b.y >= 0 && b.y + b.h <= ROWS) {
                const sup = placementSupport(b.x, b.y, b.w, b.h, currentTool);
                tempObj.z = sup.ok ? sup.z : 0;
                drawStructure(tempObj, 0.5);
                if (!sup.ok || !isZVisible(sup.z)) {
                    // red outline: it cannot be placed here
                    ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(b.x * GRID_SIZE, b.y * GRID_SIZE, b.w * GRID_SIZE, b.h * GRID_SIZE);
                }
            }
        }
    }

    if (isMarquee) {
        const mx = Math.min(marqueeStartX, marqueeEndX) * GRID_SIZE;
        const my = Math.min(marqueeStartY, marqueeEndY) * GRID_SIZE;
        const mw = Math.abs(marqueeEndX - marqueeStartX) * GRID_SIZE;
        const mh = Math.abs(marqueeEndY - marqueeStartY) * GRID_SIZE;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5 / scale;
        ctx.setLineDash([6 / scale, 4 / scale]);
        ctx.strokeRect(mx, my, mw, mh);
        ctx.setLineDash([]);
    }

    ctx.restore();
    syncLayerUI(layersUsed);
}

const FOB_AREA_TILES = 81;   // side of the dashed outline drawn around the FOB
const SUPPLIES_PER_PALLET = 1800;
const PALLETS_PER_URAL = 2;

function menuRow(menu, label, value, sub) {
    const li = document.createElement('li');
    const a = document.createElement('span');
    a.textContent = label;
    li.appendChild(a);
    if (value !== undefined) {
        const b = document.createElement('span');
        const v = document.createElement('span');
        v.className = 'stat-value';
        v.textContent = value;
        b.appendChild(v);
        if (sub !== undefined) {   // e.g. the supply cost, in a quiet colour after the amount
            const c = document.createElement('span');
            c.className = 'stat-sub';
            c.textContent = ' (' + sub + ')';
            b.appendChild(c);
        }
        li.appendChild(b);
    }
    menu.appendChild(li);
    return li;
}

function updateStats() {
    let totalCost = 0;
    const counts = {};
    const costs = {};

    structures.forEach(s => {
        let def = BUILDABLES[s.type];
        if (def) {
            const cost = isFreeTopping(s) ? 0 : def.supplyCost;
            totalCost += cost;
            counts[def.name] = (counts[def.name] || 0) + 1;
            costs[def.name] = (costs[def.name] || 0) + cost;
        }
    });

    document.getElementById('stat-materials').innerText = totalCost;
    document.getElementById('stat-count').innerText = structures.length;

    // Build supplies dropdown
    const pallets = Math.ceil(totalCost / SUPPLIES_PER_PALLET);
    const supplies = document.getElementById('supplies-menu');
    supplies.textContent = '';
    menuRow(supplies, 'Pallets required:', pallets);
    menuRow(supplies, 'Trips with Lakota:', pallets);
    menuRow(supplies, 'Trips with Ural:', Math.ceil(pallets / PALLETS_PER_URAL));

    // Structures dropdown: every placed type with its count
    const list = document.getElementById('structures-menu');
    list.textContent = '';
    const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
    if (names.length === 0) menuRow(list, 'No structures placed').classList.add('empty');
    names.forEach(n => menuRow(list, n, counts[n], costs[n]));
}

function toggleStatDropdown(id, e) {
    if (e) e.stopPropagation();
    document.querySelectorAll('.stat-dropdown').forEach(dd => {
        const open = dd.id === id && !dd.classList.contains('open');
        dd.classList.toggle('open', open);
        dd.querySelector('.stat-toggle').setAttribute('aria-expanded', open);
    });
}

function closeStatDropdowns() {
    document.querySelectorAll('.stat-dropdown.open').forEach(dd => {
        dd.classList.remove('open');
        dd.querySelector('.stat-toggle').setAttribute('aria-expanded', false);
    });
}
document.addEventListener('mousedown', e => { if (!e.target.closest('.stat-dropdown')) closeStatDropdowns(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeStatDropdowns(); });

// Info button: shows or hides the keyboard shortcut overlay
function setInfoPanel(open) {
    const panel = document.getElementById('info-panel');
    const btn = document.getElementById('btn-info');
    if (!panel || !btn) return;
    panel.style.display = open ? 'block' : 'none';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function toggleInfoPanel(event) {
    if (event) event.stopPropagation();
    const panel = document.getElementById('info-panel');
    setInfoPanel(panel.style.display === 'none');
}

document.addEventListener('mousedown', e => { if (!e.target.closest('#info-corner')) setInfoPanel(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setInfoPanel(false); });

function clearGrid() {
    if (confirm("Are you sure you want to clear your FOB layout?")) {
        beginAction();
        structures = [];
        selectedStructures = [];
        updateStats();
        draw();
        commitAction();
    }
}

function openExportModal() {
    const data = JSON.stringify({ name: getBlueprintName(), structures: structures }, null, 2);
    document.getElementById('blueprintCode').value = data;
    document.getElementById('exportModal').style.display = 'flex';
}

function closeExportModal() {
    document.getElementById('exportModal').style.display = 'none';
}

// Blueprints saved before layers existed have no z: rebuild the stacking from the placement order
function withHeights(list) {
    if (list.every(s => typeof s.z === 'number')) return list;
    const previous = structures, keepOverlap = allowOverlap;
    const placed = [];
    structures = placed;
    allowOverlap = true;
    try {
        list.forEach(s => {
            if (typeof s.z !== 'number') {
                const b = getStructureBounds(s);
                const sup = placementSupport(b.x, b.y, b.w, b.h, s.type);
                s.z = sup.ok ? sup.z : 0;
            }
            placed.push(s);
        });
    } finally {
        structures = previous;
        allowOverlap = keepOverlap;
    }
    return placed;
}

// Loads blueprint JSON text (pasted or read from a file). Returns true when it was loaded.
function loadBlueprintText(text) {
    try {
        const parsed = JSON.parse(text);
        // New format: { name, structures }. Older blueprints are a plain list of structures.
        const list = Array.isArray(parsed) ? parsed
            : (parsed && Array.isArray(parsed.structures) ? parsed.structures : null);
        if (!list) { alert('Invalid blueprint format.'); return false; }
        // Keep only entries the designer knows how to place and draw
        const valid = list.filter(o => o && BUILDABLES[o.type] && Number.isFinite(o.x) && Number.isFinite(o.y));
        beginAction();
        if (!Array.isArray(parsed)) setBlueprintName(parsed.name);
        structures = withHeights(valid);
        selectedStructures = [];
        updateStats();
        draw();
        commitAction();
        closeExportModal();
        return true;
    } catch (err) {
        alert('Error parsing JSON blueprint code.');
        return false;
    }
}

function importBlueprint() {
    loadBlueprintText(document.getElementById('blueprintCode').value);
}

// Download the current blueprint as a .json file named after the blueprint
function downloadBlueprint() {
    const data = JSON.stringify({ name: getBlueprintName(), structures: structures }, null, 2);
    const base = getBlueprintName().replace(/[\\/:*?"<>|\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().replace(/^\.+/, '') || 'wardogs-fob';
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = base + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Pick a .json file and load it straight away
function chooseBlueprintFile() {
    const input = document.getElementById('blueprintFile');
    input.value = '';   // so picking the same file twice still fires
    input.click();
}

function onBlueprintFileChosen(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => loadBlueprintText(String(reader.result));
    reader.onerror = () => alert('Could not read that file.');
    reader.readAsText(file);
}
