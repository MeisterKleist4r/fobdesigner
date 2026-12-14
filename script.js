// Overlap Mode rules, per building:
//   canOverlap       - may be placed on top of another object
//   canBeOverlapped  - other objects may be placed on top of it
// Placing or moving A onto B is allowed only if A.canOverlap && B.canBeOverlapped.

/**
 * @typedef Building
 * @prop {string} name
 * @prop {number} supplyCost
 * @prop {number} monetaryCost
 * @prop {string} costType
 * @prop {number} w
 * @prop {number} h
 * @prop {boolean} canOverlap
 * @prop {boolean} canBeOverlapped
 */

const COST_TYPE = {
    MONETARY: "MONETARY",
    SUPPLY: "SUPPLY"
}

const BUILDING_CATEGORIES = {
    CORE: "Core Setup",
    WALLS_AND_BARRIERS: "Walls & Barriers (Press R to Rotate)",
    PREFABS_AND_HEAVY_STRUCTURES: "Prefabs & Heavy Structures",
	WEAPONS: "CWIS, Mortars, etc",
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
	STINGRAY:"STINGRAY",
	MG_M2:"MG_M2",
	REPAIR_STATION:"REPAIR_STATION",
	GATE:"GATE",
}

/** @type {Object.<string, Building>} */
const BUILDABLES = {
    [BUILDING_TYPES.FOB_CENTER]: { name: 'FOB', supplyCost: 0, monetaryCost: 7500, costType: COST_TYPE.MONETARY, w: 3, h: 3, canOverlap: false, canBeOverlapped: false },
    [BUILDING_TYPES.BREMER]: { name: 'Bremer Wall', supplyCost: 27, w: 1, h: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.HESCO_SMALL]: { name: 'Hesco Block (Small)', supplyCost: 13, w: 1, h: 1, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.HESCO_TALL]: { name: 'Hesco Block (Large)', supplyCost: 19, w: 1, h: 1, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.HESCO_WALL]: { name: 'Hesco Wall', supplyCost: 61, w: 4, h: 1, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.TANK_TRAP]: { name: 'Hedgehog', supplyCost: 19, w: 1, h: 1, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.BARBED_WIRE]: { name: 'Barbed Wire', supplyCost: 7, w: 1, h: 2, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.DOOR]: { name: 'Access Door', supplyCost: 65, w: 1, h: 1, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.WOODEN_STEP]: { name: 'Wooden Step', supplyCost: 13, w: 1, h: 1, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.INDIRECT_SHELTER]: { name: 'Indirect Fire Shelter', supplyCost: 161, w: 5, h: 5, canOverlap: false, canBeOverlapped: true },
    [BUILDING_TYPES.BUNKER]: { name: 'Combat Bunker', supplyCost: 161, w: 4, h: 4, canOverlap: true, canBeOverlapped: true },
    [BUILDING_TYPES.RECON_TOWER]: { name: 'Recon Tower', supplyCost: 161, w: 4, h: 4, canOverlap: false, canBeOverlapped: true },
    [BUILDING_TYPES.MORTAR]: { name: 'Mortar Emplacement', supplyCost: 481, w: 3, h: 3, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.DRILL]: { name: 'Oil Drill', supplyCost: 2201, w: 3, h: 4, canOverlap: false, canBeOverlapped: false },
    [BUILDING_TYPES.REFUEL_STATION]: { name: 'Refuel Station', supplyCost: 161, w: 2, h: 2, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.TALON]: { name: 'Talon 9K-SAM', supplyCost: 521, w: 2, h: 2, canOverlap: true, canBeOverlapped: false },
    [BUILDING_TYPES.CIWS]: { name: 'Vanguard CIWS', supplyCost: 961, w: 4, h: 4, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.STINGRAY]: { name: 'Stingray', supplyCost: 521, w: 3, h: 3, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.MG_M2]: { name: '.50 Cal', supplyCost: 521, w: 1, h: 1, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.REPAIR_STATION]: { name: 'Repair Station', supplyCost: 161, w: 2, h: 2, canOverlap: true, canBeOverlapped: false },
	[BUILDING_TYPES.GATE]: { name: 'Gate', supplyCost: 161, w: 4, h: 1, canOverlap: false, canBeOverlapped: false },
};

const BUILDINGS_BY_CATEGORY = {
    [BUILDING_CATEGORIES.CORE]: [BUILDING_TYPES.FOB_CENTER],
    [BUILDING_CATEGORIES.WALLS_AND_BARRIERS]: [
        BUILDING_TYPES.BREMER, BUILDING_TYPES.HESCO_WALL,
        BUILDING_TYPES.HESCO_TALL, BUILDING_TYPES.HESCO_SMALL,
        BUILDING_TYPES.TANK_TRAP, BUILDING_TYPES.BARBED_WIRE,
        BUILDING_TYPES.DOOR, BUILDING_TYPES.GATE,
		BUILDING_TYPES.WOODEN_STEP
    ],
    [BUILDING_CATEGORIES.PREFABS_AND_HEAVY_STRUCTURES]: [
        BUILDING_TYPES.INDIRECT_SHELTER, BUILDING_TYPES.BUNKER,
        BUILDING_TYPES.RECON_TOWER,BUILDING_TYPES.DRILL, 
		BUILDING_TYPES.REFUEL_STATION, BUILDING_TYPES.REPAIR_STATION
    ],
	[BUILDING_CATEGORIES.WEAPONS]: [
		BUILDING_TYPES.MORTAR, BUILDING_TYPES.TALON,
		BUILDING_TYPES.MG_M2, BUILDING_TYPES.CIWS
    ]
}

const STACKABLE_TOP_TYPES = [BUILDING_TYPES.HESCO_SMALL, BUILDING_TYPES.HESCO_TALL, BUILDING_TYPES.HESCO_WALL, BUILDING_TYPES.DOOR];
const STACKABLE_BASE_TYPES = [BUILDING_TYPES.RECON_TOWER, BUILDING_TYPES.INDIRECT_SHELTER, BUILDING_TYPES.BUNKER];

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
    // Initialize with default tool (Forward Base)
    selectTool(BUILDING_TYPES.FOB_CENTER, document.querySelector('[data-id="FOB_CENTER"]'));
    resizeCanvas();
}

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
            name.textContent = buildingInfo.name;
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

let allowOverlap = false;

function toggleOverlap() {
    allowOverlap = !allowOverlap;
    const btn = document.getElementById('btn-overlap');
    const status = document.getElementById('overlap-status');
    if (allowOverlap) {
        btn.classList.add('active');
        status.innerText = 'Enabled (Stackable)';
    } else {
        btn.classList.remove('active');
        status.innerText = 'Disabled (No overlap)';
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

// Overlap Mode: may a structure of type topType sit on one of type baseType?
function canStack(topType, baseType) {
    const top = BUILDABLES[topType], base = BUILDABLES[baseType];
    return !!(top && base && top.canOverlap && base.canBeOverlapped);
}

// True if something at (x,y,w,h,type) collides with structure s (stacking exceptions included)
function conflictsWith(x, y, w, h, type, s) {
    let buffer = snapMode ? 0 : 0.2;
    let b = getStructureBounds(s);
    let intersects = !(
        (x + w - buffer) <= b.x ||
        (x + buffer) >= (b.x + b.w) ||
        (y + h - buffer) <= b.y ||
        (y + buffer) >= (b.y + b.h)
    );
    if (!intersects) return false;

    if (type === BUILDING_TYPES.DOOR && (s.type === BUILDING_TYPES.HESCO_SMALL || s.type === BUILDING_TYPES.HESCO_TALL || s.type === BUILDING_TYPES.WOODEN_STEP)) {
        if (Math.abs(s.x - x) < 0.5 && Math.abs(s.y - y) < 0.5 && Math.abs(b.w - w) < 0.1 && Math.abs(b.h - h) < 0.1) {
            return false;
        }
    }

    if (type === BUILDING_TYPES.DOOR && s.type === BUILDING_TYPES.HESCO_WALL && isWithinBounds(x, y, w, h, b)) {
        return false;
    }

    if (STACKABLE_TOP_TYPES.includes(type) && STACKABLE_BASE_TYPES.includes(s.type)) {
        if (isWithinBounds(x, y, w, h, b)) {
            return false;
        }
    }

    // Overlap Mode: any overlap is fine as long as the placed object may sit on this one
    if (allowOverlap && canStack(type, s.type)) return false;

    return true;
}

// excludeObj may be a single structure or an array of structures to ignore
function checkOverlap(x, y, w, h, type, excludeObj = null) {
    if (x < 0 || y < 0 || x + w > COLS || y + h > ROWS) return true;

    return structures.some(s => {
        if (Array.isArray(excludeObj) ? excludeObj.includes(s) : s === excludeObj) return false;
        return conflictsWith(x, y, w, h, type, s);
    });
}

// Validates the current selection in its tentative position/rotation as one group.
// Each member must fit the grid and clear everything outside the selection; with
// checkPairs (rotation) members must also not collide with each other.
function selectionLayoutValid(checkPairs) {
    for (const st of selectedStructures) {
        let b = getStructureBounds(st);
        if (checkOverlap(b.x, b.y, b.w, b.h, st.type, selectedStructures)) return false;
    }
    if (checkPairs && !allowOverlap) {
        for (let i = 0; i < selectedStructures.length; i++) {
            for (let j = i + 1; j < selectedStructures.length; j++) {
                let a = selectedStructures[i], c = selectedStructures[j];
                let ab = getStructureBounds(a), cb = getStructureBounds(c);
                if (conflictsWith(ab.x, ab.y, ab.w, ab.h, a.type, c) &&
                    conflictsWith(cb.x, cb.y, cb.w, cb.h, c.type, a)) return false;
            }
        }
    }
    return true;
}

// Removes every structure under a point. Returns true if anything was removed.
function eraseAt(gx, gy) {
    const before = structures.length;
    structures = structures.filter(st => {
        const b = getStructureBounds(st);
        return !(gx >= b.x && gx < b.x + b.w && gy >= b.y && gy < b.y + b.h);
    });
    selectedStructures = selectedStructures.filter(st => structures.includes(st));
    if (structures.length !== before) updateStats();
    return structures.length !== before;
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
    if (checkOverlap(b.x, b.y, b.w, b.h, currentTool)) return false;
    structures.push({ x: placeX, y: placeY, type: currentTool, rotation: currentRotation });
    updateStats();
    return true;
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
        let spacing = Math.max(sb.w, sb.h);

        for (let i = 1; i <= steps; i++) {
            let x = Math.round(fx + (cx - fx) * i / steps);
            let y = Math.round(fy + (cy - fy) * i / steps);
            // With overlap on, nothing blocks repeats, so space placements one footprint apart
            if (allowOverlap && lastPlacedX !== null &&
                Math.max(Math.abs(x - lastPlacedX), Math.abs(y - lastPlacedY)) < spacing) continue;
            if (placeAt(x + 0.5, y + 0.5)) { placed = true; lastPlacedX = x; lastPlacedY = y; }
        }

        lastPaintX = cx;
        lastPaintY = cy;
    } else {
        // Free mode: only place once the mouse has moved at least one object-size away
        let def = BUILDABLES[currentTool];
        let spacing = Math.max(def.w || 1, def.h || 1);
        if (lastPaintX === null || Math.hypot(gx - lastPaintX, gy - lastPaintY) >= spacing) {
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
        if (btn.id === 'btn-snap' || btn.id === 'btn-overlap') return;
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
        if (btn.id === 'btn-snap' || btn.id === 'btn-overlap') return;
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

window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT') return;   // don't act while typing (e.g. blueprint box)

    if (e.key === 'r' || e.key === 'R') {
        let step = snapMode ? 90 : 45;
        currentRotation = (currentRotation + step) % 360;
        if (selectedStructures.length) {
            let oldRots = selectedStructures.map(st => st.rotation || 0);
            selectedStructures.forEach((st, i) => { st.rotation = (oldRots[i] + step) % 360; });
            if (!selectionLayoutValid(true)) {
                selectedStructures.forEach((st, i) => { st.rotation = oldRots[i]; });
                currentRotation = (currentRotation - step + 360) % 360;
            }
        }
        draw();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedStructures.length) {
        const doomed = new Set(selectedStructures);
        structures = structures.filter(st => !doomed.has(st));
        selectedStructures = [];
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

        // Move the whole selection; if any member would be blocked, nothing moves
        selectedStructures.forEach(st => { st.x += dx; st.y += dy; });
        if (!selectionLayoutValid(false)) {
            selectedStructures.forEach(st => { st.x -= dx; st.y -= dy; });
        } else {
            bringSelectionToFront();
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
                        groupOrigins = selectedStructures.map(st => ({ st: st, x: st.x, y: st.y }));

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
            eraseAt(mouseCanvasX, mouseCanvasY);
            draw();
        } else if (e.buttons === 2 && !e.shiftKey && currentMode === 'paint' && rightGesture) {
            if (eraseAt(mouseCanvasX, mouseCanvasY)) rightGesture.erased = true;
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
    groupOrigins.forEach(o => { o.st.x = o.x + ddx; o.st.y = o.y + ddy; });
    return selectionLayoutValid(false);
}
function moveGroupTo(ddx, ddy) {
    if (tryGroupDelta(ddx, ddy)) { groupDx = ddx; groupDy = ddy; return; }
    if (ddx !== groupDx && tryGroupDelta(ddx, groupDy)) { groupDx = ddx; return; }
    if (ddy !== groupDy && tryGroupDelta(groupDx, ddy)) { groupDy = ddy; return; }
    tryGroupDelta(groupDx, groupDy);
}

function getClickedStructure(gridX, gridY) {
    let matches = structures.filter(s => {
        let b = getStructureBounds(s);
        return gridX >= b.x && gridX < b.x + b.w && gridY >= b.y && gridY < b.y + b.h;
    });

    if (matches.length === 0) return null;

    matches.reverse();   // later in the list = drawn on top, so it wins ties
    matches.sort((a, b) => getLayerPriority(b.type) - getLayerPriority(a.type));

    return matches[0];
}

window.addEventListener('mouseup', (e) => {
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
        }
        isDraggingGroup = false;
        groupClicked = null;
        groupOrigins = [];
        draw();
    }
    if (isMarquee) {
        const dragged = Math.hypot(e.clientX - marqueeScreenX, e.clientY - marqueeScreenY) > 4;
        if (dragged) {
            const x0 = Math.min(marqueeStartX, marqueeEndX), x1 = Math.max(marqueeStartX, marqueeEndX);
            const y0 = Math.min(marqueeStartY, marqueeEndY), y1 = Math.max(marqueeStartY, marqueeEndY);
            const hits = structures.filter(st => {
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
});

function zoomIn() { scale = Math.min(3.0, scale * 1.2); draw(); }
function zoomOut() { scale = Math.max(0.2, scale / 1.2); draw(); }
function resetView() {
    scale = 0.5;
    panX = (canvas.width - COLS * GRID_SIZE * scale) / 2;
    panY = (canvas.height - ROWS * GRID_SIZE * scale) / 2;
    draw();
}

function isStackedOnBase(s) {
    if (!STACKABLE_TOP_TYPES.includes(s.type)) return false;
    let b = getStructureBounds(s);
    return structures.some(other => {
        if (other === s || !STACKABLE_BASE_TYPES.includes(other.type)) return false;
        let ob = getStructureBounds(other);
        return isWithinBounds(b.x, b.y, b.w, b.h, ob);
    });
}

function drawStructure(s, alpha = 1.0) {
    ctx.save();
    
    let isStackedDoor = (s.type === BUILDING_TYPES.DOOR && structures.some(other => other !== s && Math.abs(other.x - s.x) < 0.1 && Math.abs(other.y - s.y) < 0.1 && (other.type === BUILDING_TYPES.HESCO_SMALL || other.type === BUILDING_TYPES.HESCO_TALL || other.type === BUILDING_TYPES.WOODEN_STEP)) ||
        (s.type === BUILDING_TYPES.DOOR && structures.some(other => other !== s && other.type === BUILDING_TYPES.HESCO_SMALL && isWithinBounds(s.x, s.y, 1, 1, getStructureBounds(other)))));
    if (isStackedDoor) {
        ctx.globalAlpha = alpha * 0.6;
    } else if (isStackedOnBase(s)) {
        ctx.globalAlpha = alpha * (s.type === BUILDING_TYPES.DOOR ? 0.65 : 0.8);
    } else {
        ctx.globalAlpha = alpha;
    }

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

        case BUILDING_TYPES.REFUEL_STATION:
            ctx.fillStyle = '#0369a1';
            ctx.fillRect(2, 2, rw - 4, rh - 4);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1;
            for(let i = 6; i < rw; i += 8) {
                ctx.beginPath(); ctx.moveTo(i, 2); ctx.lineTo(i, rh - 2); ctx.stroke();
            }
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
    ctx.translate(actualCenterX, actualCenterY);
    ctx.rotate(-rot * Math.PI / 180);

    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (s.type === BUILDING_TYPES.FOB_CENTER) {
        ctx.fillStyle = '#ffedd5';
        ctx.fillText('FOB', 0, 0);
    } else if (s.type === BUILDING_TYPES.BREMER) {
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 8px sans-serif';
        ctx.fillText('BREMER', 0, 0);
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

    ctx.restore();
    ctx.restore();
}

function draw() {
    if (!ctx) return;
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

    const selectedSet = new Set(selectedStructures);
    let sortedStructures = [...structures].sort((a, b) => getLayerPriority(a.type) - getLayerPriority(b.type));

    sortedStructures.forEach(s => {
        drawStructure(s, 1.0);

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
                drawStructure(tempObj, 0.5);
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
}

function updateStats() {
    let totalCost = 0;

    structures.forEach(s => {
        let def = BUILDABLES[s.type];
        if (def) {
            totalCost += def.supplyCost;
        }
    });

    document.getElementById('stat-materials').innerText = totalCost;
    document.getElementById('stat-count').innerText = structures.length;
}

function clearGrid() {
    if (confirm("Are you sure you want to clear your FOB layout?")) {
        structures = [];
        selectedStructures = [];
        updateStats();
        draw();
    }
}

function openExportModal() {
    const data = JSON.stringify(structures, null, 2);
    document.getElementById('blueprintCode').value = data;
    document.getElementById('exportModal').style.display = 'flex';
}

function closeExportModal() {
    document.getElementById('exportModal').style.display = 'none';
}

function importBlueprint() {
    try {
        const parsed = JSON.parse(document.getElementById('blueprintCode').value);
        if (Array.isArray(parsed)) {
            structures = parsed;
            selectedStructures = [];
            updateStats();
            draw();
            closeExportModal();
        } else {
            alert('Invalid blueprint format.');
        }
    } catch (err) {
        alert('Error parsing JSON blueprint code.');
    }
}
