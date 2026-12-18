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
    [BUILDING_TYPES.FOB_CENTER]: { name: 'FOB', supplyCost: 0, monetaryCost: 7500, costType: COST_TYPE.MONETARY, w: 3, h: 3, height: 9, canOverlap: false, canBeOverlapped: false },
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
    [BUILDING_TYPES.DRILL]: { name: 'Oil Drill', supplyCost: 2201, w: 3, h: 4, height: 10, canOverlap: false, canBeOverlapped: false },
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

let mouseScreenX = 0, mouseScreenY = 0;
let mouseButtons = 0, mouseShift = false;   // last known button and Shift state, so a held button keeps acting while the camera moves   // last mouse position on the canvas, in screen pixels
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
    overlayCanvas = document.getElementById('overlayCanvas');
    octx = overlayCanvas ? overlayCanvas.getContext('2d') : null;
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
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(structures)); } catch (e) { console.error("saveLayout: Storage blocked or full", e); }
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
    try { localStorage.setItem(NAME_STORAGE_KEY, getBlueprintName()); } catch (e) { console.error("saveBlueprintName: Storage blocked", e); }
}

function onBlueprintNameInput() { saveBlueprintName(); }

function loadSavedName() {
    try {
        const name = localStorage.getItem(NAME_STORAGE_KEY);
        const el = document.getElementById('blueprint-name');
        if (el && typeof name === 'string') el.value = name.slice(0, 40);
    } catch (e) { console.warn("loadSavedName: Unable to load saved name"); }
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
    } catch (e) { console.warn("loadSavedLayout: Missing or broken save: start empty", e); }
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
    if (overlayCanvas) { overlayCanvas.width = canvas.width; overlayCanvas.height = canvas.height; }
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

// ---- Rotating a group ----
// R turns the whole selection 90 degrees clockwise around one pivot, the centre of the selection's footprint, and
// turns every member by 90 degrees as well, so the group keeps its shape. Footprints are axis-aligned boxes, so
// a group always turns in 90 degree steps. With Snap on (and a group that sits on the grid) the pivot is moved by
// at most half a tile so that every member lands exactly on the grid. The pivot is remembered between presses, so
// four presses in a row bring the group back exactly where it started.
let rotationPivot = null;
function groupStamp(group) {
    return group.map(st => st.x + ',' + st.y + ',' + (st.rotation || 0)).join(';');
}
function rotateSelectionGroup() {
    const group = selectedStructures.slice();
    const saved = group.map(st => ({ st: st, x: st.x, y: st.y, z: st.z || 0, rot: st.rotation || 0 }));
    const origins = selectionOrigins();                  // what rests on the group is worked out from where it is now
    const carried = carriedFlags(group);

    let pivot;
    if (rotationPivot && rotationPivot.stamp === groupStamp(group) && rotationPivot.members.length === group.length &&
        group.every((st, i) => st === rotationPivot.members[i])) {
        pivot = rotationPivot;                           // pressing R again: keep turning around the same point
    } else {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        group.forEach(st => {
            const b = getStructureBounds(st);
            x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h);
        });
        let px = (x0 + x1) / 2, py = (y0 + y1) / 2;
        const onGrid = group.every(st => Math.abs(st.x - Math.round(st.x)) < 1e-6 && Math.abs(st.y - Math.round(st.y)) < 1e-6);
        // a 90 degree turn keeps the grid only around a tile corner or a tile centre, not around a tile edge
        if (snapMode && onGrid && Math.abs(((px * 2) % 2) - ((py * 2) % 2)) > 1e-6) py += 0.5;
        pivot = { x: px, y: py };
    }

    // every member's centre turns clockwise around the pivot, and the member's own rotation goes up by 90
    const rel = group.map(st => { const b = getStructureBounds(st); return { dx: b.x + b.w / 2 - pivot.x, dy: b.y + b.h / 2 - pivot.y }; });
    group.forEach((st, i) => {
        st.rotation = ((st.rotation || 0) + 90) % 360;
        const nb = getStructureBounds(st);               // its footprint after the turn
        origins[i].x = pivot.x - rel[i].dy - nb.w / 2;
        origins[i].y = pivot.y + rel[i].dx - nb.h / 2;
    });
    if (tryGroupPlacement(origins, carried, 0, 0)) {
        settleStructures();
        rotationPivot = { x: pivot.x, y: pivot.y, members: group, stamp: groupStamp(group) };
        return true;
    }
    saved.forEach(o => { o.st.x = o.x; o.st.y = o.y; o.st.z = o.z; o.st.rotation = o.rot; });   // blocked: nothing changes
    return false;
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

// ---- Camera keys: W A S D move the view up, left, down and right while held ----
// What a held mouse button does at the cursor's current map position. Used by real mouse moves and by the
// camera keys, so moving the camera with a button held behaves exactly like dragging. Returns false when the
// drag is not one of these (the caller then pans or ignores it).
function dragAction(buttons, shift, clientX, clientY, viaCamera) {
    const leftDrag = buttons === 1 && !shift;
    if (isMarquee && buttons === 1) {
        marqueeEndX = mouseCanvasX;
        marqueeEndY = mouseCanvasY;
        requestOverlayDraw();   // only the selection box changes
    } else if (isDraggingGroup && buttons === 1) {
        // A small movement threshold keeps a plain click from nudging anything; moving the camera is deliberate
        if (!groupMoved && (viaCamera || Math.hypot(clientX - groupScreenX, clientY - groupScreenY) > 4)) groupMoved = true;
        if (groupMoved) {
            let ddx = snapMode ? Math.floor(mouseCanvasX) - Math.floor(groupStartX) : mouseCanvasX - groupStartX;
            let ddy = snapMode ? Math.floor(mouseCanvasY) - Math.floor(groupStartY) : mouseCanvasY - groupStartY;
            moveGroupTo(ddx, ddy);
            requestDraw();
        }
    } else if (leftDrag && currentMode === 'paint' && currentTool !== null) {
        paintTo(mouseCanvasX, mouseCanvasY);
        requestDraw();
    } else if (leftDrag && currentMode === 'erase') {
        eraseAt(mouseCanvasX, mouseCanvasY, true);
        requestDraw();
    } else if (buttons === 2 && !shift && currentMode === 'paint' && rightGesture) {
        if (eraseAt(mouseCanvasX, mouseCanvasY, true)) rightGesture.erased = true;
        if (viaCamera) rightGesture.cameraMoved = true;
        requestDraw();
    } else {
        return false;
    }
    return true;
}

function anyModalOpen() {
    return Array.from(document.querySelectorAll('.modal')).some(m => m.style.display === 'flex');
}

const CAMERA_SPEED = 700;                 // screen pixels per second, the same at every zoom level
const cameraKeys = { w: false, a: false, s: false, d: false };
let cameraFrame = 0, cameraLast = 0;

function stopCamera() {
    cameraKeys.w = cameraKeys.a = cameraKeys.s = cameraKeys.d = false;
}

function cameraStep(now) {
    cameraFrame = 0;
    const dx = (cameraKeys.a ? 1 : 0) - (cameraKeys.d ? 1 : 0);   // the map moves the other way to the camera
    const dy = (cameraKeys.w ? 1 : 0) - (cameraKeys.s ? 1 : 0);
    if (!dx && !dy) return;
    const dt = Math.min(0.05, Math.max(0, (now - cameraLast) / 1000));   // a long pause must not make a jump
    cameraLast = now;
    const len = Math.hypot(dx, dy);                                // the same speed along a diagonal
    panX += dx / len * CAMERA_SPEED * dt;
    panY += dy / len * CAMERA_SPEED * dt;
    // the mouse has not moved on screen, but the map has: keep the cursor's map position (preview, selection box) in step
    if (isMouseOverCanvas) {
        mouseCanvasX = (mouseScreenX - panX) / scale / GRID_SIZE;
        mouseCanvasY = (mouseScreenY - panY) / scale / GRID_SIZE;
        if (isMouseDown) dragAction(mouseButtons, mouseShift, mouseScreenX, mouseScreenY, true);
    }
    draw();
    cameraFrame = requestAnimationFrame(cameraStep);
}

window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || (e.target && e.target.isContentEditable)) return;   // typing, e.g. the FOB name
    if (e.ctrlKey || e.metaKey || e.altKey) return;                                                 // leave Ctrl+S, Ctrl+D, ... alone
    const k = e.key.toLowerCase();
    if (!(k in cameraKeys) || k.length !== 1) return;
    if (anyModalOpen()) return;                                                                      // the Export / Import or Export Image window is open
    e.preventDefault();
    cameraKeys[k] = true;
    if (!cameraFrame && typeof requestAnimationFrame === 'function') {
        cameraLast = performance.now();
        cameraFrame = requestAnimationFrame(cameraStep);
    }
});
window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k in cameraKeys && k.length === 1) cameraKeys[k] = false;
});
window.addEventListener('blur', stopCamera);                          // the window lost focus: a key-up may never arrive
document.addEventListener('focusin', (e) => {                         // clicking into the FOB name (or any text field) stops the camera
    const tag = e.target && e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') stopCamera();
});

// Runs before the main key handler below: Ctrl+Z / Ctrl+Y, Ctrl+C / Ctrl+V, and bracket the layout-changing keys
window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || anyModalOpen()) return;   // leave the browser's own undo alone while typing; nothing acts behind a window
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
    if (tag === 'TEXTAREA' || tag === 'INPUT' || anyModalOpen()) return;   // don't act while typing (e.g. blueprint box) or behind a window

    if ((e.key === 'r' || e.key === 'R') && selectedStructures.length > 1) {
        rotateSelectionGroup();   // several selected: turn them together around their common centre
        draw();
    } else if (e.key === 'r' || e.key === 'R') {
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
        mouseButtons = e.buttons; mouseShift = e.shiftKey;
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
        mouseScreenX = mouseX;
        mouseScreenY = mouseY;
        mouseButtons = e.buttons;
        mouseShift = e.shiftKey;

        // Show a move cursor over anything that can be grabbed
        canvas.style.cursor = (currentMode === 'select' && !e.shiftKey &&
            selectedStructures.some(st => pointInStructure(st, mouseCanvasX, mouseCanvasY))) ? 'move' : '';

        if (!isMouseDown) {
            requestOverlayDraw();   // only the placement preview moves
            return;
        }

        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;

        if (!dragAction(e.buttons, e.shiftKey, e.clientX, e.clientY, false)) {
            // right or middle drag, Shift drag, or any drag outside Select and Paint: pan the map
            if (e.buttons === 2 || e.buttons === 4 || e.shiftKey || currentMode !== 'select') {
                panX += dx;
                panY += dy;
                requestDraw();
            }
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

        requestDraw();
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
    mouseButtons = e.buttons;
    lastEraseCell = null;
    if (rightGesture && e.button === 2) {
        const moved = rightGesture.cameraMoved || Math.hypot(e.clientX - rightGesture.x, e.clientY - rightGesture.y) > 4;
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
        const dragged = Math.hypot(e.clientX - marqueeScreenX, e.clientY - marqueeScreenY) > 4 ||
            Math.hypot(marqueeEndX - marqueeStartX, marqueeEndY - marqueeStartY) * GRID_SIZE * scale > 4;   // the camera can move the box without the mouse moving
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

// Canvas drawings for the buildings below. Each one draws into a rw x rh pixel footprint (GRID_SIZE px per tile),
// with the origin at the top-left corner; drawStructure() has already moved and rotated the canvas.
// Buildings that are not in this table (walls, hescos, door, step, wire, sandbag, .50 cal) are drawn in drawStructure().
const BUILDING_DRAWINGS = (() => {
    const T = BUILDING_TYPES, TAU = Math.PI * 2;
    const P = {};

    const frame = (c, rw, rh, base, edge, bw) => {
        c.fillStyle = base; c.fillRect(2, 2, rw - 4, rh - 4);
        c.strokeStyle = edge; c.lineWidth = bw; c.strokeRect(4, 4, rw - 8, rh - 8);
    };
    const bolts = (c, rw, rh, m, col) => {   // four bolts, one fill
        c.fillStyle = col; c.beginPath();
        c.moveTo(m + 1.8, m); c.arc(m, m, 1.8, 0, TAU);
        c.moveTo(rw - m + 1.8, m); c.arc(rw - m, m, 1.8, 0, TAU);
        c.moveTo(m + 1.8, rh - m); c.arc(m, rh - m, 1.8, 0, TAU);
        c.moveTo(rw - m + 1.8, rh - m); c.arc(rw - m, rh - m, 1.8, 0, TAU);
        c.fill();
    };
    const line = (c, x1, y1, x2, y2) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };

    // ---- wrench: plain vector shapes, no cached images ----
    // Drawn in the wrench's own units (origin at its centre, turned 45 degrees): one stroke for the outline, one fill,
    // one fill for the cut-outs (painted in the colour of the panel behind) and one stroke for the cut-outs' inner edge.
    function wrench(c, cx, cy, scale, fill, edge, bg) {
        const u = 1 / scale;                                   // one drawing pixel, in wrench units
        c.save();
        c.translate(cx, cy); c.scale(scale, scale); c.rotate(-Math.PI / 4);
        // outline: the same three shapes, each grown by 1 px (growing every part grows their union exactly), in the edge colour
        c.beginPath();
        c.rect(-14, -3.4 - u, 28, 6.8 + 2 * u);   // the handle's ends lie inside the two round ends, so a plain rectangle gives the same shape
        c.moveTo(-7.5 + u, 0); c.arc(-17, 0, 9.5 + u, 0, TAU);
        c.moveTo(28 + u, 0); c.arc(17.5, 0, 10.5 + u, 0, TAU);
        c.fillStyle = edge; c.fill();
        // the wrench itself
        c.beginPath();
        c.rect(-14, -3.4, 28, 6.8);
        c.moveTo(-7.5, 0); c.arc(-17, 0, 9.5, 0, TAU);
        c.moveTo(28, 0); c.arc(17.5, 0, 10.5, 0, TAU);
        c.fillStyle = fill; c.fill();
        // cut-outs (the ring hole and the open jaw) cleared in the colour of the panel behind
        c.beginPath();
        c.moveTo(-12.4, 0); c.arc(-17, 0, 4.6, 0, TAU);
        c.rect(18, -4.6, 14, 9.2);
        c.fillStyle = bg; c.fill();
        // 1 px edge just inside the cut-outs: a ring round the hole and three strips along the jaw, in one fill
        c.beginPath();
        c.moveTo(-12.4, 0); c.arc(-17, 0, 4.6, 0, TAU);
        c.moveTo(-17 + 4.6 - u, 0); c.arc(-17, 0, 4.6 - u, 0, TAU);
        c.rect(18, -4.6, 10.5, u); c.rect(18, 4.6 - u, 10.5, u); c.rect(18, -4.6 + u, u, 9.2 - 2 * u);   // the end strip sits between the other two so even-odd never cancels a corner
        c.fillStyle = edge; c.fill('evenodd');
        c.restore();
    }

    // FOB 3x3: command post with a flag
    P[T.FOB_CENTER] = (c, rw, rh) => {
        frame(c, rw, rh, '#7c2d12', '#f97316', 3);
        c.fillStyle = '#9a3412'; c.fillRect(10, 10, rw - 20, rh - 20);
        c.strokeStyle = '#fb923c'; c.lineWidth = 1; c.strokeRect(12, 12, rw - 24, rh - 24);
        bolts(c, rw, rh, 17, '#fdba74');
        c.strokeStyle = '#ffedd5'; c.lineWidth = 2; line(c, rw / 2 - 10, 24, rw / 2 - 10, rh - 24);
        c.fillStyle = '#f97316'; c.strokeStyle = '#431407'; c.lineWidth = 1.5; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(rw / 2 - 9, 25); c.lineTo(rw / 2 + 18, 34); c.lineTo(rw / 2 - 9, 43); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#ffedd5'; c.fillRect(rw / 2 - 18, rh - 28, 16, 4);
    };

    // Hedgehog 1x1: three crossed steel beams, slate fill with a dark outline around the whole cross.
    // Each pass is one path of three turned rectangles (same winding, so the crossings fill solid): two fills in total.
    const BEAM_COS = [1, 0.5, -0.5], BEAM_SIN = [0, 0.8660254037844386, 0.8660254037844386];
    const beams = (c, grow, col) => {
        const hw = 12.5 + grow, hh = 2.5 + grow;
        c.beginPath();
        for (let i = 0; i < 3; i++) {
            const co = BEAM_COS[i], si = BEAM_SIN[i];
            c.moveTo(-hw * co + hh * si, -hw * si - hh * co);
            c.lineTo(hw * co + hh * si, hw * si - hh * co);
            c.lineTo(hw * co - hh * si, hw * si + hh * co);
            c.lineTo(-hw * co - hh * si, -hw * si + hh * co);
            c.closePath();
        }
        c.fillStyle = col; c.fill();
    };
    P[T.TANK_TRAP] = (c, rw, rh) => {
        c.translate(rw / 2, rh / 2);
        beams(c, 1.2, '#334155');   // dark outline: the same beams, slightly bigger, drawn first
        beams(c, 0, '#64748b');     // slate fill on top, so crossings stay clean
    };

    // Gate 4x1: two leaves between two posts
    P[T.GATE] = (c, rw, rh) => {
        c.fillStyle = '#1e293b'; c.fillRect(2, 2, rw - 4, rh - 4);
        c.strokeStyle = '#e2e8f0'; c.lineWidth = 2; c.strokeRect(2, 2, rw - 4, rh - 4);
        const half = rw / 2, lw = half - 3 - 14;
        c.strokeStyle = '#38bdf8'; c.lineWidth = 1.5;
        c.strokeRect(14, 7, lw, rh - 14); c.strokeRect(half + 3, 7, lw, rh - 14);
        c.strokeStyle = 'rgba(56,189,248,0.45)'; c.lineWidth = 1;   // the four braces in one stroke
        c.beginPath();
        c.moveTo(14, 7); c.lineTo(half - 3, rh - 7); c.moveTo(14, rh - 7); c.lineTo(half - 3, 7);
        c.moveTo(half + 3, 7); c.lineTo(rw - 14, rh - 7); c.moveTo(half + 3, rh - 7); c.lineTo(rw - 14, 7);
        c.stroke();
        c.strokeStyle = '#020617'; c.lineWidth = 2; line(c, half, 5, half, rh - 5);
        const py = (rh - 8) / 2;   // the two posts
        c.fillStyle = '#38bdf8'; c.fillRect(4, py, 8, 8); c.fillRect(rw - 12, py, 8, 8);
        c.strokeStyle = '#0c4a6e'; c.lineWidth = 1.5; c.strokeRect(4, py, 8, 8); c.strokeRect(rw - 12, py, 8, 8);
    };

    // Indirect fire shelter 5x5: the bunker's layout in the shelter's blues (no vents); a blue-edged rectangle on each of the four edges
    P[T.INDIRECT_SHELTER] = (c, rw, rh) => {
        c.fillStyle = '#0f172a'; c.fillRect(2, 2, rw - 4, rh - 4);
        c.strokeStyle = '#0284c7'; c.lineWidth = 3; c.strokeRect(4, 4, rw - 8, rh - 8);
        c.fillStyle = '#1e3a5f'; c.fillRect(10, 10, rw - 20, rh - 20);
        // the four blue rectangles, one grid square long, centred on each edge (the 3rd of the 5 squares): one path, one fill, one stroke
        c.beginPath();
        c.rect(2 * GRID_SIZE, 2, GRID_SIZE, 8); c.rect(2 * GRID_SIZE, rh - 10, GRID_SIZE, 8);
        c.rect(2, 2 * GRID_SIZE, 8, GRID_SIZE); c.rect(rw - 10, 2 * GRID_SIZE, 8, GRID_SIZE);
        c.fillStyle = '#020617'; c.fill();
        c.strokeStyle = '#38bdf8'; c.lineWidth = 1; c.stroke();
    };

    // Recon tower 4x4: the bunker's layout in teal (border, inner panel, vents, entrance) plus the app's cross and circle
    P[T.RECON_TOWER] = (c, rw, rh) => {
        c.fillStyle = '#042f2e'; c.fillRect(2, 2, rw - 4, rh - 4);
        c.strokeStyle = '#2dd4bf'; c.lineWidth = 3; c.strokeRect(4, 4, rw - 8, rh - 8);
        c.fillStyle = '#115e59'; c.fillRect(10, 10, rw - 20, rh - 20);
        // cross and circle, as in the drawing currently in the app
        c.beginPath(); c.moveTo(4, 4); c.lineTo(rw - 4, rh - 4); c.moveTo(rw - 4, 4); c.lineTo(4, rh - 4);
        c.strokeStyle = '#14b8a6'; c.lineWidth = 1.5; c.stroke();
        c.fillStyle = '#0f766e'; c.beginPath(); c.arc(rw / 2, rh / 2, rw / 5, 0, TAU); c.fill();
        c.strokeStyle = '#5eead4'; c.stroke();
        // vents (each one half the length of its side, all three in one fill) and entrance, as on the bunker
        c.fillStyle = '#021f1e';
        c.beginPath(); c.rect(rw / 4, 4, rw / 2, 6); c.rect(4, rh / 4, 6, rh / 2); c.rect(rw - 10, rh / 4, 6, rh / 2); c.fill();
        c.fillStyle = '#090d16'; c.fillRect(GRID_SIZE, rh - 10, GRID_SIZE, 8);   // entrance on the 2nd grid square, same blue as the bunker's
        c.strokeStyle = '#38bdf8'; c.lineWidth = 1; c.strokeRect(GRID_SIZE, rh - 10, GRID_SIZE, 8);
    };

    // Bunker 4x4: the three vents are half of their side
    P[T.BUNKER] = (c, rw, rh) => {
        c.fillStyle = '#1e293b'; c.fillRect(2, 2, rw - 4, rh - 4);
        c.strokeStyle = '#64748b'; c.lineWidth = 3; c.strokeRect(4, 4, rw - 8, rh - 8);
        c.fillStyle = '#334155'; c.fillRect(10, 10, rw - 20, rh - 20);
        c.fillStyle = '#090d16'; c.fillRect(2 * GRID_SIZE, rh - 10, GRID_SIZE, 8);   // entrance lines up with the 3rd grid square
        c.strokeStyle = '#38bdf8'; c.lineWidth = 1; c.strokeRect(2 * GRID_SIZE, rh - 10, GRID_SIZE, 8);
        c.fillStyle = '#0f172a';
        c.beginPath(); c.rect(rw / 4, 4, rw / 2, 6); c.rect(4, rh / 4, 6, rh / 2); c.rect(rw - 10, rh / 4, 6, rh / 2); c.fill();   // the three vents
    };

    // Mortar 3x3: pivot circle inside a ring of sandbags (drawn like the sandbag: yellow band, darker yellow edge)
    // The ring is one circle path stroked twice (dark edge across the whole band, then the lighter band on top); the grey pad is one fill.
    const ring = (c, cx, cy) => {
        const outer = 31, band = 10 * 2 / 3, mid = outer - band / 2;                 // band is two thirds of the sandbag's width (about 6.7 px)
        c.fillStyle = '#334155'; c.beginPath(); c.arc(cx, cy, outer - band, 0, TAU); c.fill();   // pad inside the ring
        c.beginPath(); c.arc(cx, cy, mid, 0, TAU);
        c.strokeStyle = '#ca9a04'; c.lineWidth = band; c.stroke();
        c.strokeStyle = '#facc15'; c.lineWidth = band - 3; c.stroke();               // leaves a 1.5 px dark edge each side
    };
    P[T.MORTAR] = (c, rw, rh) => {
        frame(c, rw, rh, '#1e293b', '#f59e0b', 2);
        const cx = rw / 2, cy = rh / 2;
        ring(c, cx, cy);
        c.fillStyle = '#64748b'; c.strokeStyle = '#cbd5e1'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, 6, 0, TAU); c.fill(); c.stroke();
    };

    // Oil drill 3x4: derrick over a pipe, barrels, hazard stripes
    P[T.DRILL] = (c, rw, rh) => {
        frame(c, rw, rh, '#18181b', '#f97316', 2);
        c.fillStyle = '#27272a'; c.fillRect(8, 8, rw - 16, rh - 16);
        const dx = rw / 2, dy = 46;
        c.fillStyle = '#18181b'; c.fillRect(dx - 22, dy - 22, 44, 44);
        c.strokeStyle = '#fb923c'; c.lineWidth = 2; c.strokeRect(dx - 22, dy - 22, 44, 44);
        c.strokeStyle = '#c2410c'; c.lineWidth = 1;   // both diagonals in one stroke
        c.beginPath(); c.moveTo(dx - 22, dy - 22); c.lineTo(dx + 22, dy + 22); c.moveTo(dx + 22, dy - 22); c.lineTo(dx - 22, dy + 22); c.stroke();
        c.fillStyle = '#c2410c'; c.beginPath(); c.arc(dx, dy, 10, 0, TAU); c.fill();
        c.strokeStyle = '#fdba74'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#18181b'; c.beginPath(); c.arc(dx, dy, 3.5, 0, TAU); c.fill();
        c.fillStyle = '#fed7aa'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('DRILL', rw / 2, rh - 38);   // part of the drawing, so it turns with the drill
        c.save(); c.beginPath(); c.rect(8, rh - 22, rw - 16, 14); c.clip();
        c.fillStyle = '#f97316'; c.fillRect(8, rh - 22, rw - 16, 14);
        c.fillStyle = '#18181b';
        c.beginPath();   // all hazard stripes in one fill
        for (let x = 0; x < rw + 14; x += 12) { c.moveTo(x, rh - 8); c.lineTo(x + 6, rh - 8); c.lineTo(x + 6 + 14, rh - 22); c.lineTo(x + 14, rh - 22); c.closePath(); }
        c.fill();
        c.restore();
        c.strokeStyle = '#f97316'; c.lineWidth = 1; c.strokeRect(8, rh - 22, rw - 16, 14);
    };

    // Refuel station 2x2: tank, pump and hose
    P[T.REFUEL_STATION] = (c, rw, rh) => {
        frame(c, rw, rh, '#0c4a6e', '#38bdf8', 2);
        c.fillStyle = '#0369a1'; c.beginPath(); c.roundRect(8, 8, rw - 16, 24, 9); c.fill();
        c.strokeStyle = '#7dd3fc'; c.lineWidth = 1.5; c.stroke();
        c.strokeStyle = 'rgba(125,211,252,0.5)'; c.lineWidth = 1;   // both tank ribs in one stroke
        c.beginPath(); c.moveTo(21, 9); c.lineTo(21, 31); c.moveTo(rw - 21, 9); c.lineTo(rw - 21, 31); c.stroke();
        const x = rw / 2, y = 20;
        c.fillStyle = '#e0f2fe';   // the drop: triangle and circle in one fill (same winding, so they merge)
        c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 4.2, y - 0.5); c.lineTo(x - 4.2, y - 0.5); c.closePath();
        c.moveTo(x + 4.4, y + 1.5); c.arc(x, y + 1.5, 4.4, 0, TAU); c.fill();
        c.fillStyle = '#082f49'; c.fillRect(rw - 22, 36, 14, 16);
        c.strokeStyle = '#38bdf8'; c.lineWidth = 1.5; c.strokeRect(rw - 22, 36, 14, 16);
        c.fillStyle = '#7dd3fc'; c.fillRect(rw - 19, 39, 8, 5);
        c.strokeStyle = '#e0f2fe'; c.lineWidth = 2; c.beginPath(); c.moveTo(rw - 22, 46); c.quadraticCurveTo(rw - 32, 58, 16, 50); c.stroke();
        c.fillStyle = '#e0f2fe'; c.fillRect(10, 47, 6, 5);
    };

    // Repair station 2x2: red panel with a wrench
    P[T.REPAIR_STATION] = (c, rw, rh) => {
        frame(c, rw, rh, '#7f1d1d', '#f87171', 2);
        c.fillStyle = '#b91c1c'; c.fillRect(8, 8, rw - 16, rh - 16);
        c.strokeStyle = '#fca5a5'; c.lineWidth = 1; c.strokeRect(8, 8, rw - 16, rh - 16);
        wrench(c, rw / 2, rh / 2, 0.62, '#e2e8f0', '#450a0a', '#b91c1c');
    };

    // Talon 2x2: the two bars in one fill
    P[T.TALON] = (c, rw, rh) => {
        c.fillStyle = '#7f1d1d'; c.fillRect(2, 2, rw - 4, rh - 4);
        c.strokeStyle = '#f87171'; c.lineWidth = 2; c.strokeRect(4, 4, rw - 8, rh - 8);
        c.fillStyle = '#ef4444'; c.beginPath(); c.rect(8, 8, 10, rh - 16); c.rect(rw - 18, 8, 10, rh - 16); c.fill();
    };

    // Vanguard CIWS 4x4: turret ring with a barrel, a wide mount with a smaller rectangle below it, and a radome
    P[T.CIWS] = (c, rw, rh) => {
        frame(c, rw, rh, '#0b2a33', '#22d3ee', 2);
        const cx = rw / 2, cy = rh / 2;
        c.fillStyle = '#155e75'; c.beginPath(); c.arc(cx, cy, 40, 0, TAU); c.fill();
        c.strokeStyle = '#67e8f9'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#cffafe'; c.fillRect(cx - 2.5, cy - 40, 5, 28);   // the barrel: its tip ends at the edge of the ring
        c.fillStyle = '#164e63'; c.fillRect(cx - 23, cy - 14, 46, 28); c.fillRect(cx - 15, cy + 14, 30, 12);   // mount and the smaller rectangle below it
        c.strokeStyle = '#67e8f9'; c.lineWidth = 2; c.strokeRect(cx - 23, cy - 14, 46, 28); c.strokeRect(cx - 15, cy + 14, 30, 12);
        c.fillStyle = '#cffafe'; c.beginPath(); c.arc(cx, cy, 13, 0, TAU); c.fill();   // radome, centred on the mount
        c.strokeStyle = '#0e7490'; c.lineWidth = 2; c.stroke();
    };

    // Stingray 3x3: the approved mortar design, recoloured (grey parts tan, frame red)
    P[T.STINGRAY] = (c, rw, rh) => {
        c.fillStyle = '#1e293b'; c.fillRect(2, 2, rw - 4, rh - 4);
        c.strokeStyle = '#ef4444'; c.lineWidth = 2; c.strokeRect(4, 4, rw - 8, rh - 8);   // red frame (yellow on the mortar)
        const cx = rw / 2, cy = rh / 2;
        ring(c, cx, cy);                                                              // same ring as the mortar
        c.fillStyle = '#c2a278'; c.strokeStyle = '#ef4444'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, 6, 0, TAU); c.fill(); c.stroke();   // tan pivot, red outline
    };

    return P;
})();

// Upright text drawn on top of a building (it never turns with the building). dy moves it from the centre of the footprint.
const BUILDING_LABELS = {
    [BUILDING_TYPES.HESCO_TALL]:       { text: 'TALL',     color: '#fef08a', font: 'bold 10px sans-serif' },
    [BUILDING_TYPES.WOODEN_STEP]:      { text: 'STEP',     color: '#fef3c7', font: 'bold 8px sans-serif' },
    [BUILDING_TYPES.INDIRECT_SHELTER]: { text: 'SHELTER',  color: '#38bdf8', font: 'bold 10px sans-serif' },
    [BUILDING_TYPES.BUNKER]:           { text: 'BUNKER',   color: '#f1f5f9', font: 'bold 10px sans-serif' },
    [BUILDING_TYPES.RECON_TOWER]:      { text: 'RECON',    color: '#ccfbf1', font: 'bold 10px sans-serif' },
    [BUILDING_TYPES.MORTAR]:           { text: 'MORTAR',   color: '#fef3c7', font: 'bold 7px sans-serif', dy: 13 },   // under the pivot circle
    [BUILDING_TYPES.STINGRAY]:         { text: 'STINGRAY', color: '#ead9b8', font: 'bold 7px sans-serif', dy: 13 },
    [BUILDING_TYPES.TALON]:            { text: 'TALON',    color: '#fecaca', font: 'bold 10px sans-serif' },
    [BUILDING_TYPES.CIWS]:             { text: 'CIWS',     color: '#cffafe', font: 'bold 10px sans-serif', dy: 49 }    // under the turret ring
};

function drawStructure(s, alpha = 1.0) {
    ctx.save();
    
    ctx.globalAlpha = alpha;

    let def = BUILDABLES[s.type];
    let rot = s.rotation || 0;
    let w = def.w || 1;
    let h = def.h || 1;
    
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

    const custom = BUILDING_DRAWINGS[s.type];
    if (custom) {
        custom(ctx, rw, rh);   // anything it changes (transform, font, line style) is undone by the restore after the drawing
    } else switch (s.type) {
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
            ctx.beginPath();   // outline and cross in one stroke
            ctx.rect(3, 3, rw - 6, rh - 6);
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
            // the style is set once for all four blocks; plain fillRect/strokeRect are faster than path fills for rectangles
            const cw = rw / 4;
            ctx.fillStyle = '#854d0e';
            for (let i = 0; i < 4; i++) ctx.fillRect(i * cw + 1, 1, cw - 2, rh - 2);
            ctx.fillStyle = '#a16207';
            for (let i = 0; i < 4; i++) ctx.fillRect(i * cw + 2, 2, cw - 4, rh - 4);
            ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) ctx.strokeRect(i * cw + 2, 2, cw - 4, rh - 4);
            break;
        }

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

        default:
            ctx.fillStyle = '#ff21e1';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#390ec3';
            ctx.lineWidth = 2;
            ctx.strokeRect(4, 4, rw - 8, rh - 8);
            break;
    }
    ctx.restore();

    // Upright text labels. They need no save, translate or restore of their own: the unrotated frame is back here,
    // and the final restore of this function resets font and colours. Buildings without a label skip all of it.
    const lab = BUILDING_LABELS[s.type];
    if (lab) {
        ctx.font = lab.font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = lab.color;
        ctx.fillText(lab.text, footCX, footCY + (lab.dy || 0));
    } else if (s.type === BUILDING_TYPES.MG_M2) {
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        // sits in the wider base part of the triangle, wherever the triangle points
        const ang = rot * Math.PI / 180;
        ctx.fillText('.50', footCX - 4 * Math.sin(ang), footCY + 4 * Math.cos(ang));
    }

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

// ---- overlay layer: placement preview, selection outlines and the selection box ----
// These change on every mouse move, while the buildings underneath do not. They live on a second transparent canvas on
// top, so a mouse move repaints only this small layer and the buildings are left alone.
let overlayCanvas = null, octx = null;
function drawOverlay() {
    const target = octx || ctx;                      // without an overlay canvas, draw on top of the main one as before
    if (!target) return;
    if (octx) octx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    const mainCtx = ctx;
    ctx = target;                                    // drawStructure and the helpers below draw on the global ctx
    try {
        ctx.save();
        ctx.translate(panX, panY);
        ctx.scale(scale, scale);

        // outline of every selected structure that is on screen and not hidden by a layer
        if (selectedStructures.length) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2.5;
            for (const s of selectedStructures) {
                if (!(isVisible(s) || isGhost(s))) continue;
                const b = getStructureBounds(s);
                ctx.strokeRect(b.x * GRID_SIZE - 1, b.y * GRID_SIZE - 1, b.w * GRID_SIZE + 2, b.h * GRID_SIZE + 2);
            }
        }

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
    } finally {
        ctx = mainCtx;
    }
}

// Repaints only the overlay (once per screen frame). Falls back to a full repaint when there is no overlay canvas.
let overlayQueued = false;
function requestOverlayDraw() {
    if (!octx || typeof requestAnimationFrame !== 'function') { requestDraw(); return; }
    if (overlayQueued || drawQueued) return;         // a full repaint already includes the overlay
    overlayQueued = true;
    requestAnimationFrame(() => { overlayQueued = false; drawOverlay(); });
}

// Mouse and wheel events can arrive many times per screen frame; this repaints once per frame instead of once per event.
let drawQueued = false;
function requestDraw() {
    if (typeof requestAnimationFrame !== 'function') { draw(); return; }
    if (drawQueued) return;
    drawQueued = true;
    requestAnimationFrame(() => { drawQueued = false; draw(); });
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

    // Visible part of the grid in world units; lines and structures outside it are not drawn
    const viewX0 = -panX / scale, viewX1 = (canvas.width - panX) / scale;
    const viewY0 = -panY / scale, viewY1 = (canvas.height - panY) / scale;
    const gx0 = Math.max(0, Math.floor(viewX0 / GRID_SIZE)), gx1 = Math.min(COLS, Math.ceil(viewX1 / GRID_SIZE));
    const gy0 = Math.max(0, Math.floor(viewY0 / GRID_SIZE)), gy1 = Math.min(ROWS, Math.ceil(viewY1 / GRID_SIZE));
    const gridPath = (step) => {   // all lines of one style as a single path: one stroke call instead of hundreds
        ctx.beginPath();
        for (let x = Math.ceil(gx0 / step) * step; x <= gx1; x += step) { ctx.moveTo(x * GRID_SIZE, gy0 * GRID_SIZE); ctx.lineTo(x * GRID_SIZE, gy1 * GRID_SIZE); }
        for (let y = Math.ceil(gy0 / step) * step; y <= gy1; y += step) { ctx.moveTo(gx0 * GRID_SIZE, y * GRID_SIZE); ctx.lineTo(gx1 * GRID_SIZE, y * GRID_SIZE); }
        ctx.stroke();
    };

    // Grid lines
    ctx.strokeStyle = '#282f3f';
    ctx.lineWidth = 1;
    gridPath(1);

    // Major markers every 5 cells
    ctx.strokeStyle = '#3b475c';
    ctx.lineWidth = 1.5;
    gridPath(5);

    // Outer boundary
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(0, 0, COLS * GRID_SIZE, ROWS * GRID_SIZE);

    // Dashed 81x81 tile outline around each FOB, with the FOB in the centre (drawn under everything)
    structures.filter(st => st.type === BUILDING_TYPES.FOB_CENTER && isVisible(st)).forEach(fob => {
        const area = fobAreaRect(fob);
        const left = area.x * GRID_SIZE;
        const top = area.y * GRID_SIZE;
        ctx.save();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
        ctx.lineWidth = 2 / scale;                       // same thickness on screen at any zoom
        ctx.setLineDash([12 / scale, 8 / scale]);
        ctx.strokeRect(left, top, FOB_AREA_TILES * GRID_SIZE, FOB_AREA_TILES * GRID_SIZE);
        ctx.restore();
    });

    // lowest layer first, then doors over walls over the rest; hidden layers are skipped
    let sortedStructures = structures.filter(s => isVisible(s) || isGhost(s))
        .sort((a, b) => ((a.z || 0) - (b.z || 0)) || (getLayerPriority(a.type) - getLayerPriority(b.type)));

    const cullX0 = viewX0 / GRID_SIZE - 2, cullX1 = viewX1 / GRID_SIZE + 2, cullY0 = viewY0 / GRID_SIZE - 2, cullY1 = viewY1 / GRID_SIZE + 2;
    sortedStructures.forEach(s => {
        const cb = getStructureBounds(s);   // skip structures that are completely off screen
        if (cb.x + cb.w < cullX0 || cb.x > cullX1 || cb.y + cb.h < cullY0 || cb.y > cullY1) return;
        drawStructure(s, isGhost(s) ? GHOST_ALPHA : 1.0);
    });

    ctx.restore();
    syncLayerUI(layersUsed);
    drawOverlay();
}

const FOB_AREA_TILES = 81;   // side of the dashed outline drawn around the FOB
// The dashed outline around a FOB, in tiles, with the FOB in its centre
function fobAreaRect(fob) {
    const fb = getStructureBounds(fob), half = FOB_AREA_TILES / 2;
    return { x: fb.x + fb.w / 2 - half, y: fb.y + fb.h / 2 - half, w: FOB_AREA_TILES, h: FOB_AREA_TILES };
}
const SUPPLIES_PER_PALLET = 1800;
const FOB_SUPPLIES = 1250;   // supplies the FOB provides; only the pallet maths subtracts it, the header total does not
const PALLETS_PER_URAL = 2;

// Pallets and trips needed for a build supplies total: the FOB supplies part of it, a Lakota carries one pallet, a Ural two
function logistics(total) {
    const pallets = Math.ceil(Math.max(0, total - FOB_SUPPLIES) / SUPPLIES_PER_PALLET);
    return { pallets, lakota: pallets, ural: Math.ceil(pallets / PALLETS_PER_URAL) };
}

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

// Total supplies and one row per building type (count and supply cost) for a list of structures.
// Free roof hescos count as 0. Rows are ordered by count, then name. Used by the header dropdowns and the image export.
function summarize(list) {
    let total = 0;
    const byName = {};
    list.forEach(s => {
        const def = BUILDABLES[s.type];
        if (!def) return;
        const cost = isFreeTopping(s) ? 0 : def.supplyCost;
        total += cost;
        const r = byName[def.name] || (byName[def.name] = { name: def.name, count: 0, cost: 0 });
        r.count++;
        r.cost += cost;
    });
    const rows = Object.values(byName).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    return { total, rows };
}

function updateStats() {
    const { total: totalCost, rows } = summarize(structures);

    document.getElementById('stat-materials').innerText = totalCost;
    document.getElementById('stat-count').innerText = structures.length;

    // Build supplies dropdown
    const { pallets, lakota, ural } = logistics(totalCost);
    const supplies = document.getElementById('supplies-menu');
    supplies.textContent = '';
    menuRow(supplies, 'Supplied by FOB:', FOB_SUPPLIES);
    menuRow(supplies, 'Pallets required:', pallets);
    menuRow(supplies, 'Trips with Lakota:', lakota);
    menuRow(supplies, 'Trips with Ural:', ural);

    // Structures dropdown: every placed type with its count
    const list = document.getElementById('structures-menu');
    list.textContent = '';
    if (rows.length === 0) menuRow(list, 'No structures placed').classList.add('empty');
    rows.forEach(r => menuRow(list, r.name, r.count, r.cost));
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

// ---------------------------------------------------------------------------
// Export as image
//   A PNG of the base: dark background with the grid, the blueprint name centred over the map, and optionally the total
//   supplies and a list of every structure. Drawn offscreen with the game's own drawing code.
//   "Every layer separately" makes one image per layer in use; they all share one size, scale and map area.
// ---------------------------------------------------------------------------
const IMG_TILE_PX = 40;       // pixels per tile, unless the base is so large that the image would exceed IMG_MAX_SIDE
const IMG_MAX_SIDE = 6000;    // longest side of an exported image, in pixels
const IMG_MARGIN_TILES = 3;   // empty tiles around the outermost structures
const IMG_PAD = 24;
const IMG_HEADER_H = 64;          // room for the title and the total supplies
const IMG_HEADER_H_PALLETS = 80;  // taller when the pallets and trips line is added under the total
const IMG_BRAND_NAME = 'WD BLUEPRINTER';   // top left of every image, with the app icon
const IMG_ICON_PX = 30;
const IMG_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

// The layer a structure belongs to: the one its underside is in (the same rule Layer View uses)
function layerOfStructure(s) { return Math.floor(((s.z || 0) + Z_EPS) / LAYER_HEIGHT) + 1; }

function imageLayers() {
    return [...new Set(structures.map(layerOfStructure))].sort((a, b) => a - b);
}

function imageTitle(layer) {
    const name = getBlueprintName() || 'Unnamed FOB';
    return layer ? name + ' - Layer ' + layer : name;
}

// Map area in whole tiles: everything placed (all layers) plus a margin, kept inside the grid
function imageBounds(withFob) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const grow = r => { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); };
    structures.forEach(s => {
        grow(getStructureBounds(s));
        if (withFob && s.type === BUILDING_TYPES.FOB_CENTER) grow(fobAreaRect(s));
    });
    x0 = Math.max(0, Math.floor(x0 - IMG_MARGIN_TILES));
    y0 = Math.max(0, Math.floor(y0 - IMG_MARGIN_TILES));
    x1 = Math.min(COLS, Math.ceil(x1 + IMG_MARGIN_TILES));
    y1 = Math.min(ROWS, Math.ceil(y1 + IMG_MARGIN_TILES));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// Works out one layout for all the images of an export, so that they have the same size and scale
function planImages(opts) {
    if (!structures.length) return null;
    const bounds = imageBounds(opts.fob);
    const layers = opts.perLayer ? imageLayers() : [null];
    const jobs = layers.map(k => {
        const shown = k === null ? structures : structures.filter(s => layerOfStructure(s) === k);
        return { layer: k, title: imageTitle(k), shown, summary: summarize(shown) };
    });

    const m = document.createElement('canvas').getContext('2d');
    const width = (font, text) => { m.font = font; return m.measureText(text).width; };
    const F = { title: '700 30px ' + IMG_FONT, label: '600 15px ' + IMG_FONT, cost: '700 30px ' + IMG_FONT,
                palletLabel: '500 15px ' + IMG_FONT, palletValue: '700 15px ' + IMG_FONT,
                head: '700 13px ' + IMG_FONT, row: '500 16px ' + IMG_FONT, rowBold: '700 16px ' + IMG_FONT };

    // Pallets and trips are for the whole base, whichever layer an image shows
    const lg = logistics(summarize(structures).total);
    const palletItems = opts.pallets ? [['Pallets needed', lg.pallets], ['Trips with Lakota', lg.lakota], ['Trips with Ural', lg.ural]] : [];
    const palletPrefix = j => (j.layer !== null ? 'Whole base:  ' : '');
    const palletWidth = j => palletItems.length ? width(F.palletLabel, palletPrefix(j)) + palletItems.reduce((t, [l, v], i) => t + (i ? 22 : 0) + width(F.palletLabel, l) + 6 + width(F.palletValue, String(v)), 0) : 0;
    const brandW = IMG_ICON_PX + 10 + width(F.cost, IMG_BRAND_NAME);   // icon and app name at the top left
    const headerParts = [];   // per image: the title's width and the width of what sits at the top right
    let nameW = width(F.head, 'STRUCTURES'), countW = 0, costW = 0, listRows = 0;
    jobs.forEach(j => {
        const costBlockW = opts.cost ? width(F.label, 'Build supplies') + 10 + width(F.cost, String(j.summary.total)) : 0;
        const rightW = Math.max(costBlockW, palletWidth(j));
        headerParts.push({ titleW: width(F.title, j.title), rightW });
        const rows = j.summary.rows.concat([{ name: 'Total', count: j.shown.length, cost: j.summary.total }]);
        listRows = Math.max(listRows, rows.length);
        rows.forEach(r => {
            nameW = Math.max(nameW, width(F.rowBold, r.name));
            countW = Math.max(countW, width(F.rowBold, String(r.count)));
            costW = Math.max(costW, width(F.row, '(' + r.cost + ')'));
        });
    });
    if (!opts.cost) costW = 0;
    const list = opts.list ? {
        nameW, countW, costW,
        w: Math.ceil(16 + nameW + 28 + countW + (costW ? 12 + costW : 0) + 16),
        h: 40 + listRows * 28 + 12
    } : null;

    const gap = 24;
    const fixedW = IMG_PAD * 2 + (list ? gap + list.w : 0);
    const headerH = opts.pallets ? IMG_HEADER_H_PALLETS : IMG_HEADER_H;
    const px = Math.max(4, Math.floor(Math.min(IMG_TILE_PX, (opts.maxSide - fixedW) / bounds.w, (opts.maxSide - IMG_PAD * 2 - headerH) / bounds.h)));
    const mapW = bounds.w * px, mapH = bounds.h * px;
    // The title is centred over the map (but never starts left of the margin); the header must leave room for it and for the top right block
    // (and the title never runs into the app name at the top left)
    const titleCentre = p => Math.max(mapW / 2, brandW + 32 + p.titleW / 2);   // distance of the title's centre from the left margin
    const headerW = Math.max(...headerParts.map(p => titleCentre(p) + p.titleW / 2 + (p.rightW ? 48 + p.rightW : 0)));
    const W = Math.ceil(Math.max(IMG_PAD * 2 + mapW + (list ? gap + list.w : 0), IMG_PAD * 2 + headerW));
    const H = Math.ceil(IMG_PAD * 2 + headerH + Math.max(mapH, list ? list.h : 0));
    return { opts, bounds, jobs, list, F, px, mapW, mapH, gap, W, H, palletItems, headerH, brandW };
}

// The app icon from the header: a blueprint sheet with a grid, tilted 15 degrees to the left
function drawAppIcon(g, x, y, size) {
    const sheet = new Path2D('M3 3h20l6 6v20H3z'), flap = new Path2D('M23 3v6h6z');
    g.save();
    g.translate(x, y);
    g.scale(size / 32, size / 32);
    g.translate(16, 16);
    g.rotate(-15 * Math.PI / 180);
    g.scale(0.93, 0.93);
    g.translate(-16, -16);
    g.fillStyle = '#1e4fa3';
    g.fill(sheet);
    g.save();
    g.clip(sheet);
    g.strokeStyle = 'rgba(147, 197, 253, 0.65)';
    g.lineWidth = 0.7;
    g.beginPath();
    [9.5, 16, 22.5].forEach(v => { g.moveTo(v, 3); g.lineTo(v, 29); g.moveTo(3, v); g.lineTo(29, v); });
    g.stroke();
    g.restore();
    g.strokeStyle = '#93c5fd';
    g.lineWidth = 1.6;
    g.lineJoin = 'round';
    g.stroke(sheet);
    g.fillStyle = '#3b78d1';
    g.fill(flap);
    g.stroke(flap);
    g.restore();
}

function renderImage(job, plan) {
    const { opts, bounds, list, F, px, mapW, mapH, palletItems } = plan;
    const out = document.createElement('canvas');
    out.width = plan.W;
    out.height = plan.H;
    const g = out.getContext('2d');
    g.fillStyle = '#0b0d12';
    g.fillRect(0, 0, plan.W, plan.H);

    // Title centred over the map, total supplies at the top right
    g.textBaseline = 'alphabetic';
    g.textAlign = 'center';
    g.font = F.title;
    g.fillStyle = '#f8fafc';
    const titleW = g.measureText(job.title).width;
    g.fillText(job.title, IMG_PAD + Math.max(mapW / 2, plan.brandW + 32 + titleW / 2), IMG_PAD + 32);

    // The app icon (the header's tilted blueprint sheet) and name at the top left
    drawAppIcon(g, IMG_PAD, IMG_PAD + 6, IMG_ICON_PX);
    g.textAlign = 'left';
    g.font = F.cost;   // same size and baseline as the build supplies number
    g.fillStyle = '#d97706';
    g.fillText(IMG_BRAND_NAME, IMG_PAD + IMG_ICON_PX + 10, IMG_PAD + 32);
    g.textAlign = 'center';
    if (opts.cost) {
        g.textAlign = 'right';
        g.font = F.cost;
        g.fillStyle = '#d97706';
        g.fillText(String(job.summary.total), plan.W - IMG_PAD, IMG_PAD + 32);
        const numW = g.measureText(String(job.summary.total)).width;
        g.font = F.label;
        g.fillStyle = '#94a3b8';
        g.fillText('Build supplies', plan.W - IMG_PAD - numW - 10, IMG_PAD + 32);
    }

    if (palletItems.length) {   // under the total supplies, or alone at the top right when that is off
        const y = IMG_PAD + (opts.cost ? 58 : 32);
        let x = plan.W - IMG_PAD;
        g.textAlign = 'right';
        for (let i = palletItems.length - 1; i >= 0; i--) {
            const [label, value] = palletItems[i];
            g.font = F.palletValue;
            g.fillStyle = '#f8fafc';
            g.fillText(String(value), x, y);
            x -= g.measureText(String(value)).width + 6;
            g.font = F.palletLabel;
            g.fillStyle = '#94a3b8';
            g.fillText(label, x, y);
            x -= g.measureText(label).width + (i ? 22 : 0);
        }
        if (job.layer !== null) {
            g.fillStyle = '#94a3b8';
            g.fillText('Whole base:  ', x, y);
        }
    }

    // The map: background and grid like the app, then the structures through the game's own drawing code
    const mx = IMG_PAD, my = IMG_PAD + plan.headerH;
    const s = px / GRID_SIZE;
    g.save();
    g.beginPath();
    g.rect(mx, my, mapW, mapH);
    g.clip();
    g.translate(mx, my);
    g.scale(s, s);
    g.translate(-bounds.x * GRID_SIZE, -bounds.y * GRID_SIZE);
    g.fillStyle = '#161922';
    g.fillRect(bounds.x * GRID_SIZE, bounds.y * GRID_SIZE, bounds.w * GRID_SIZE, bounds.h * GRID_SIZE);
    const gridPath = step => {
        g.beginPath();
        for (let x = Math.ceil(bounds.x / step) * step; x <= bounds.x + bounds.w; x += step) { g.moveTo(x * GRID_SIZE, bounds.y * GRID_SIZE); g.lineTo(x * GRID_SIZE, (bounds.y + bounds.h) * GRID_SIZE); }
        for (let y = Math.ceil(bounds.y / step) * step; y <= bounds.y + bounds.h; y += step) { g.moveTo(bounds.x * GRID_SIZE, y * GRID_SIZE); g.lineTo((bounds.x + bounds.w) * GRID_SIZE, y * GRID_SIZE); }
        g.stroke();
    };
    g.strokeStyle = '#282f3f'; g.lineWidth = 1; gridPath(1);
    g.strokeStyle = '#3b475c'; g.lineWidth = 1.5; gridPath(5);
    g.strokeStyle = '#64748b'; g.lineWidth = 2.5; g.strokeRect(0, 0, COLS * GRID_SIZE, ROWS * GRID_SIZE);

    if (opts.fob) {
        job.shown.filter(st => st.type === BUILDING_TYPES.FOB_CENTER).forEach(fob => {
            const a = fobAreaRect(fob);
            g.save();
            g.strokeStyle = 'rgba(245, 158, 11, 0.75)';
            g.lineWidth = 2 / s;
            g.setLineDash([12 / s, 8 / s]);
            g.strokeRect(a.x * GRID_SIZE, a.y * GRID_SIZE, a.w * GRID_SIZE, a.h * GRID_SIZE);
            g.restore();
        });
    }

    // One image per layer shows that layer, with the layers below it faint when the app's "lower layers" option is on
    const ghost = job.layer !== null && ghostLower;
    const drawn = structures.filter(st => job.layer === null || layerOfStructure(st) === job.layer || (ghost && layerOfStructure(st) < job.layer))
        .sort((a, b) => ((a.z || 0) - (b.z || 0)) || (getLayerPriority(a.type) - getLayerPriority(b.type)));
    const mainCtx = ctx;
    ctx = g;                                   // drawStructure draws on the global ctx
    try {
        drawn.forEach(st => drawStructure(st, job.layer !== null && layerOfStructure(st) < job.layer ? GHOST_ALPHA : 1.0));
    } finally {
        ctx = mainCtx;
    }
    g.restore();
    g.strokeStyle = '#334155';
    g.lineWidth = 1;
    g.strokeRect(mx - 0.5, my - 0.5, mapW + 1, mapH + 1);

    // The list of structures
    if (list) {
        const lx = mx + mapW + plan.gap, ly = my;
        g.fillStyle = '#12151c';
        g.fillRect(lx, ly, list.w, list.h);
        g.strokeStyle = '#2a3142';
        g.strokeRect(lx + 0.5, ly + 0.5, list.w - 1, list.h - 1);
        g.textBaseline = 'alphabetic';
        g.textAlign = 'left';
        g.font = F.head;
        g.fillStyle = '#94a3b8';
        g.fillText('STRUCTURES', lx + 16, ly + 26);
        const costRight = lx + list.w - 16;
        const countRight = costRight - (list.costW ? list.costW + 12 : 0);
        const rows = job.summary.rows;
        let y = ly + 40;
        const line = (r, bold) => {
            y += 28;
            g.textAlign = 'left';
            g.font = bold ? F.rowBold : F.row;
            g.fillStyle = bold ? '#f8fafc' : '#e2e8f0';
            g.fillText(r.name, lx + 16, y - 8);
            g.textAlign = 'right';
            g.font = F.rowBold;
            g.fillStyle = '#d97706';
            g.fillText(String(r.count), countRight, y - 8);
            if (list.costW) {
                g.font = F.row;
                g.fillStyle = '#94a3b8';
                g.fillText('(' + r.cost + ')', costRight, y - 8);
            }
        };
        rows.forEach(r => line(r, false));
        g.strokeStyle = '#2a3142';
        g.beginPath(); g.moveTo(lx + 16, y + 10.5); g.lineTo(lx + list.w - 16, y + 10.5); g.stroke();
        y += 8;
        line({ name: 'Total', count: job.shown.length, cost: job.summary.total }, true);
    }
    return out;
}

// ---- The Export Image window ----
function imageOptions(maxSide) {
    return {
        cost: document.getElementById('img-cost').checked,
        list: document.getElementById('img-list').checked,
        pallets: document.getElementById('img-pallets').checked,
        fob: document.getElementById('img-fob').checked,
        perLayer: document.getElementById('img-layers').checked && imageLayers().length > 1,
        maxSide: maxSide || IMG_MAX_SIDE
    };
}

function openImageModal() {
    document.getElementById('imageModal').style.display = 'flex';
    refreshImagePreview();
}

function closeImageModal() {
    document.getElementById('imageModal').style.display = 'none';
}

function refreshImagePreview() {
    const layersBox = document.getElementById('img-layers');
    const multiple = imageLayers().length > 1;
    layersBox.disabled = !multiple;
    document.getElementById('img-layers-note').textContent = multiple ? '' : (structures.length ? ' (only one layer in use)' : '');
    const info = document.getElementById('img-info');
    const preview = document.getElementById('img-preview');
    const button = document.getElementById('img-download');
    const pc = preview.getContext('2d');
    pc.fillStyle = '#0b0d12';
    pc.fillRect(0, 0, preview.width, preview.height);   // the preview is always the same size; the image is fitted inside it
    const plan = planImages(imageOptions());
    if (!plan) {
        info.textContent = 'Nothing to export yet. Place some structures first.';
        button.disabled = true;
        return;
    }
    button.disabled = false;
    const n = plan.jobs.length;
    info.textContent = (n > 1 ? n + ' images (layers ' + plan.jobs.map(j => j.layer).join(', ') + '), each ' : '') + plan.W + ' × ' + plan.H + ' px';
    const full = renderImage(plan.jobs[0], plan);
    const fit = Math.min(preview.width / plan.W, preview.height / plan.H);
    const pw = Math.round(plan.W * fit), ph = Math.round(plan.H * fit);
    pc.imageSmoothingQuality = 'high';
    pc.drawImage(full, Math.round((preview.width - pw) / 2), Math.round((preview.height - ph) / 2), pw, ph);
}

async function downloadBlueprintImages() {
    const plan = planImages(imageOptions());
    if (!plan) return;
    const button = document.getElementById('img-download');
    button.disabled = true;
    try {
        for (let i = 0; i < plan.jobs.length; i++) {
            const job = plan.jobs[i];
            const blob = await new Promise(res => renderImage(job, plan).toBlob(res, 'image/png'));
            if (!blob) { alert('The image could not be created. The base may be too large.'); break; }
            saveBlob(blob, fileBaseName() + (job.layer ? ' - Layer ' + job.layer : '') + '.png');
            if (i < plan.jobs.length - 1) await new Promise(r => setTimeout(r, 400));   // browsers ask before allowing a burst of downloads
        }
        closeImageModal();
    } finally {
        button.disabled = false;
    }
}

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && document.getElementById('imageModal').style.display === 'flex') closeImageModal();
});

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
    } catch (e) {
        alert('Error parsing JSON blueprint code.');
        console.error("loadBlueprintText: Error parsing JSON blueprint code", e);
        return false;
    }
}

function importBlueprint() {
    loadBlueprintText(document.getElementById('blueprintCode').value);
}

// The blueprint's name made safe to use as a file name
function fileBaseName() {
    return getBlueprintName().replace(/[\\/:*?"<>|\x00-\x1f]/g, '').replace(/\s+/g, ' ').trim().replace(/^\.+/, '') || 'wardogs-fob';
}

function saveBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Download the current blueprint as a .json file named after the blueprint
function downloadBlueprint() {
    const data = JSON.stringify({ name: getBlueprintName(), structures: structures }, null, 2);
    saveBlob(new Blob([data], { type: 'application/json' }), fileBaseName() + '.json');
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
