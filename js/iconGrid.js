// js/iconGrid.js
// Rebuilds the desktop icon drag-and-drop system for a Windows 11 Pro grid-snapped experience.

(function() {
    const GRID = {
        CELL_WIDTH: 90,     // px — width of each grid cell
        CELL_HEIGHT: 100,   // px — height of each grid cell (icon + label)
        PADDING_TOP: 12,    // px — gap from top of desktop
        PADDING_LEFT: 12,   // px — gap from left edge
        PADDING_RIGHT: 12,  // px — gap from right edge
        TASKBAR_HEIGHT: 48, // px — taskbar height to exclude from bottom
        COLUMNS: null,      // calculated dynamically
        ROWS: null          // calculated dynamically
    };

    let gridState = []; // gridState[col][row] = iconId | null
    let snapToGrid = true; // snap to grid preference

    // Drag and drop state
    let dragClone = null;
    let dragIconId = null;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let dragSourceCol = null;
    let dragSourceRow = null;
    let currentHoverCell = { col: null, row: null };
    let cellHighlight = null;

    let dragPendingTimer = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let isDragging = false;
    const DRAG_THRESHOLD = 6; // px — must move this much to start dragging

    // Touch specific state
    let touchDragTimer = null;

    // Calculate grid columns and rows based on current viewport
    function calculateGrid() {
        const desktopW = window.innerWidth;
        const desktopH = window.innerHeight - GRID.TASKBAR_HEIGHT;

        const usableW = desktopW - GRID.PADDING_LEFT - GRID.PADDING_RIGHT;
        const usableH = desktopH - GRID.PADDING_TOP;

        GRID.COLUMNS = Math.max(1, Math.floor(usableW / GRID.CELL_WIDTH));
        GRID.ROWS = Math.max(1, Math.floor(usableH / GRID.CELL_HEIGHT));
    }

    function initGridState() {
        gridState = [];
        for (let col = 0; col < GRID.COLUMNS; col++) {
            gridState[col] = [];
            for (let row = 0; row < GRID.ROWS; row++) {
                gridState[col][row] = null;
            }
        }
    }

    function isCellEmpty(col, row) {
        if (col < 0 || col >= GRID.COLUMNS) return false;
        if (row < 0 || row >= GRID.ROWS) return false;
        return gridState[col][row] === null;
    }

    function placeIconInCell(iconId, col, row) {
        if (col >= 0 && col < GRID.COLUMNS && row >= 0 && row < GRID.ROWS) {
            gridState[col][row] = iconId;
        }
    }

    function removeIconFromCell(iconId) {
        for (let col = 0; col < GRID.COLUMNS; col++) {
            for (let row = 0; row < GRID.ROWS; row++) {
                if (gridState[col][row] === iconId) {
                    gridState[col][row] = null;
                    return { col, row };
                }
            }
        }
        return null;
    }

    function findIconCell(iconId) {
        for (let col = 0; col < GRID.COLUMNS; col++) {
            for (let row = 0; row < GRID.ROWS; row++) {
                if (gridState[col][row] === iconId) {
                    return { col, row };
                }
            }
        }
        return null;
    }

    // Convert cell coordinates to absolute left/top pixels within #desktop
    function getCellPixelPosition(col, row) {
        // Center the 80px width icon inside the 90px width cell
        return {
            x: GRID.PADDING_LEFT + (col * GRID.CELL_WIDTH) + (GRID.CELL_WIDTH - 80) / 2,
            y: GRID.PADDING_TOP + (row * GRID.CELL_HEIGHT)
        };
    }

    function placeIconAtCell(iconEl, col, row) {
        const { x, y } = getCellPixelPosition(col, row);
        iconEl.style.left = x + 'px';
        iconEl.style.top = y + 'px';
        iconEl.dataset.col = col;
        iconEl.dataset.row = row;
    }

    // Create a 1:1 scale clone for cursor tracking
    function createDragClone(iconEl) {
        const clone = iconEl.cloneNode(true);
        clone.id = 'drag-clone';
        clone.classList.remove('selected', 'dragging');
        clone.classList.add('drag-clone');

        delete clone.dataset.col;
        delete clone.dataset.row;

        clone.style.cssText = `
            position: fixed;
            z-index: 9999;
            pointer-events: none;
            opacity: 1;
            transition: none;
            transform: scale(1.08);
            filter: drop-shadow(0 8px 16px rgba(0,0,0,0.5));
            will-change: transform, left, top;
        `;

        document.body.appendChild(clone);
        return clone;
    }

    function moveDragClone(mouseX, mouseY) {
        if (!dragClone) return;
        dragClone.style.left = (mouseX - dragOffsetX) + 'px';
        const cloneY = mouseY - dragOffsetY;
        
        // Exclude taskbar area for clone position bounds
        const maxCloneY = window.innerHeight - GRID.TASKBAR_HEIGHT - 100;
        dragClone.style.top = Math.min(cloneY, maxCloneY) + 'px';
    }

    function destroyDragClone() {
        if (dragClone) {
            dragClone.remove();
            dragClone = null;
        }
    }

    // Convert pixel cursor position to grid cell
    function pixelToCell(mouseX, mouseY) {
        const desktop = document.getElementById('desktop');
        const rect = desktop.getBoundingClientRect();

        const relX = mouseX - rect.left - GRID.PADDING_LEFT;
        const relY = mouseY - rect.top - GRID.PADDING_TOP;

        const col = Math.floor(relX / GRID.CELL_WIDTH);
        const row = Math.floor(relY / GRID.CELL_HEIGHT);

        return {
            col: Math.max(0, Math.min(col, GRID.COLUMNS - 1)),
            row: Math.max(0, Math.min(row, GRID.ROWS - 1))
        };
    }

    function updateCellHighlight(cell) {
        if (!cellHighlight) return;

        if (!snapToGrid) {
            cellHighlight.style.opacity = '0';
            return;
        }

        const { col, row } = cell;

        // Check if cell is valid drop target
        const isEmpty = isCellEmpty(col, row);
        const isSourceCell = (col === dragSourceCol && row === dragSourceRow);
        const isValid = isEmpty || isSourceCell;

        // Position highlight over the hovered cell
        const { x, y } = getCellPixelPosition(col, row);
        cellHighlight.style.left = (x - 4) + 'px';
        cellHighlight.style.top = (y - 4) + 'px';
        cellHighlight.style.width = (GRID.CELL_WIDTH - 10) + 'px';
        cellHighlight.style.height = (GRID.CELL_HEIGHT - 8) + 'px';
        cellHighlight.style.opacity = '1';

        // Color: blue = valid, red = occupied
        cellHighlight.className = 'grid-cell-highlight ' + (isValid ? 'valid' : 'invalid');
    }

    // Drag Start - Mousedown on icon
    function onIconMouseDown(e) {
        if (e.button !== 0) return; // Only left-click

        const iconEl = e.currentTarget;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        isDragging = false;

        // Detect dragging threshold on mousemove
        function onMouseMoveWhilePending(moveEvent) {
            const dx = Math.abs(moveEvent.clientX - dragStartX);
            const dy = Math.abs(moveEvent.clientY - dragStartY);

            if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
                isDragging = true;
                document.removeEventListener('mousemove', onMouseMoveWhilePending);
                document.removeEventListener('mouseup', onMouseUpWhilePending);
                startDrag(moveEvent, iconEl);
            }
        }

        function onMouseUpWhilePending() {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMoveWhilePending);
            document.removeEventListener('mouseup', onMouseUpWhilePending);
        }

        document.addEventListener('mousemove', onMouseMoveWhilePending);
        document.addEventListener('mouseup', onMouseUpWhilePending);
    }

    function startDrag(e, iconEl) {
        dragIconId = iconEl.id;
        dragSourceCol = parseInt(iconEl.dataset.col);
        dragSourceRow = parseInt(iconEl.dataset.row);

        const rect = iconEl.getBoundingClientRect();
        dragOffsetX = e.clientX - rect.left;
        dragOffsetY = e.clientY - rect.top;

        // Ghost the original
        iconEl.classList.add('dragging');

        // Create the floating clone
        dragClone = createDragClone(iconEl);
        dragClone.style.left = (e.clientX - dragOffsetX) + 'px';
        dragClone.style.top = (e.clientY - dragOffsetY) + 'px';

        // Create cell highlight element inside #desktop
        cellHighlight = document.createElement('div');
        cellHighlight.className = 'grid-cell-highlight';
        document.getElementById('desktop').appendChild(cellHighlight);

        // Add body class to disable text selection and enforce grabbing cursor
        document.body.classList.add('is-dragging-icon');

        // Bind move and up to document
        document.addEventListener('mousemove', onDragMouseMove);
        document.addEventListener('mouseup', onDragMouseUp);
    }

    // Drag Move - Mousemove during drag
    function onDragMouseMove(e) {
        if (!dragClone) return;

        moveDragClone(e.clientX, e.clientY);

        const cell = pixelToCell(e.clientX, e.clientY);

        if (cell.col !== currentHoverCell.col || cell.row !== currentHoverCell.row) {
            currentHoverCell = cell;
            updateCellHighlight(cell);
        }
    }

    // Drag End - Mouseup
    function onDragMouseUp(e) {
        if (!dragClone) {
            document.removeEventListener('mousemove', onDragMouseMove);
            document.removeEventListener('mouseup', onDragMouseUp);
            return;
        }

        const iconEl = document.getElementById(dragIconId);

        if (snapToGrid) {
            const targetCell = pixelToCell(e.clientX, e.clientY);
            const { col, row } = targetCell;

            const isEmpty = isCellEmpty(col, row);
            const isSourceCell = (col === dragSourceCol && row === dragSourceRow);

            if (isSourceCell) {
                snapIconBack(iconEl);
            } else if (isEmpty) {
                moveIconToCell(iconEl, dragSourceCol, dragSourceRow, col, row);
            } else {
                // Swapping behavior
                const occupantId = gridState[col][row];
                const occupantEl = document.getElementById(occupantId);

                if (occupantEl) {
                    swapIcons(iconEl, occupantEl, dragSourceCol, dragSourceRow, col, row);
                } else {
                    moveIconToCell(iconEl, dragSourceCol, dragSourceRow, col, row);
                }
            }
        } else {
            // Free position placement without snapping
            const desktopRect = document.getElementById('desktop').getBoundingClientRect();
            const x = e.clientX - dragOffsetX;
            const y = e.clientY - dragOffsetY;
            const relX = x - desktopRect.left;
            const relY = y - desktopRect.top;

            const maxX = desktopRect.width - 80 - GRID.PADDING_RIGHT;
            const maxY = desktopRect.height - 100 - GRID.TASKBAR_HEIGHT;
            let finalX = Math.max(GRID.PADDING_LEFT, Math.min(relX, maxX));
            let finalY = Math.max(GRID.PADDING_TOP, Math.min(relY, maxY));

            // Collision detection & spiral correction
            const iconW = 80;
            const iconH = 100;
            const freePos = findNearestFreePosition(finalX, finalY, iconW, iconH);
            finalX = freePos.x;
            finalY = freePos.y;

            iconEl.style.left = finalX + 'px';
            iconEl.style.top = finalY + 'px';

            const approxCol = Math.max(0, Math.min(Math.round((finalX - GRID.PADDING_LEFT) / GRID.CELL_WIDTH), GRID.COLUMNS - 1));
            const approxRow = Math.max(0, Math.min(Math.round((finalY - GRID.PADDING_TOP) / GRID.CELL_HEIGHT), GRID.ROWS - 1));
            iconEl.dataset.col = approxCol;
            iconEl.dataset.row = approxRow;

            removeIconFromCell(dragIconId);
            placeIconInCell(dragIconId, approxCol, approxRow);

            // Animate clone to final position
            dragClone.style.transition = 'left 150ms ease, top 150ms ease, transform 150ms ease';
            dragClone.style.left = (desktopRect.left + finalX) + 'px';
            dragClone.style.top = (desktopRect.top + finalY) + 'px';
            dragClone.style.transform = 'scale(1)';

            setTimeout(() => {
                iconEl.classList.remove('dragging');
                destroyDragClone();
            }, 150);

            saveIconPositions();
        }

        finishDrag(iconEl);
    }

    function snapIconBack(iconEl) {
        const { x, y } = getCellPixelPosition(dragSourceCol, dragSourceRow);
        const desktop = document.getElementById('desktop').getBoundingClientRect();

        dragClone.style.transition = 'left 200ms ease, top 200ms ease';
        dragClone.style.left = (desktop.left + x) + 'px';
        dragClone.style.top = (desktop.top + y) + 'px';

        setTimeout(() => {
            destroyDragClone();
            iconEl.classList.remove('dragging');
        }, 200);
    }

    function moveIconToCell(iconEl, fromCol, fromRow, toCol, toRow) {
        gridState[fromCol][fromRow] = null;
        gridState[toCol][toRow] = dragIconId;

        placeIconAtCell(iconEl, toCol, toRow);

        const { x, y } = getCellPixelPosition(toCol, toRow);
        const desktop = document.getElementById('desktop').getBoundingClientRect();

        dragClone.style.transition = 'left 150ms ease, top 150ms ease, transform 150ms ease';
        dragClone.style.left = (desktop.left + x) + 'px';
        dragClone.style.top = (desktop.top + y) + 'px';
        dragClone.style.transform = 'scale(1)';

        setTimeout(() => {
            iconEl.classList.remove('dragging');
            destroyDragClone();
        }, 150);

        saveIconPositions();
    }

    function swapIcons(draggedEl, occupantEl, fromCol, fromRow, toCol, toRow) {
        gridState[fromCol][fromRow] = occupantEl.id;
        gridState[toCol][toRow] = draggedEl.id;

        occupantEl.style.transition = 'left 200ms ease, top 200ms ease';
        placeIconAtCell(occupantEl, fromCol, fromRow);

        const { x, y } = getCellPixelPosition(toCol, toRow);
        const desktop = document.getElementById('desktop').getBoundingClientRect();

        dragClone.style.transition = 'left 150ms ease, top 150ms ease, transform 150ms ease';
        dragClone.style.left = (desktop.left + x) + 'px';
        dragClone.style.top = (desktop.top + y) + 'px';
        dragClone.style.transform = 'scale(1)';

        setTimeout(() => {
            draggedEl.classList.remove('dragging');
            placeIconAtCell(draggedEl, toCol, toRow);
            destroyDragClone();

            setTimeout(() => {
                occupantEl.style.transition = '';
            }, 200);
        }, 150);

        saveIconPositions();
    }

    function finishDrag(iconEl) {
        document.body.classList.remove('is-dragging-icon');
        document.removeEventListener('mousemove', onDragMouseMove);
        document.removeEventListener('mouseup', onDragMouseUp);

        if (cellHighlight) {
            cellHighlight.remove();
            cellHighlight = null;
        }

        currentHoverCell = { col: null, row: null };
        dragIconId = null;
        dragSourceCol = null;
        dragSourceRow = null;
    }

    // Spiral collision resolution search for free position mode
    function findNearestFreePosition(x, y, iconW, iconH) {
        const icons = document.querySelectorAll(`.desktop-icon:not(#${dragIconId})`);
        const maxAttempts = 50;
        let attempts = 0;
        let offsetX = 0;
        let offsetY = 0;
        const step = 15;

        let angle = 0;

        while (attempts < maxAttempts) {
            const testX = x + offsetX;
            const testY = y + offsetY;
            let hasCollision = false;

            for (let i = 0; i < icons.length; i++) {
                const other = icons[i];
                const otherX = parseFloat(other.style.left) || 0;
                const otherY = parseFloat(other.style.top) || 0;

                if (testX < otherX + iconW && testX + iconW > otherX &&
                    testY < otherY + iconH && testY + iconH > otherY) {
                    hasCollision = true;
                    break;
                }
            }

            if (!hasCollision) {
                return { x: testX, y: testY };
            }

            attempts++;
            const radius = step * Math.sqrt(attempts);
            angle += 0.5;
            offsetX = radius * Math.cos(angle);
            offsetY = radius * Math.sin(angle);
        }

        return { x, y };
    }

    // BFS search to find the nearest empty grid cell
    function findNearestEmptyCell(startCol, startRow) {
        const queue = [{ col: startCol, row: startRow }];
        const visited = new Set();

        while (queue.length > 0) {
            const { col, row } = queue.shift();
            const key = `${col},${row}`;

            if (visited.has(key)) continue;
            visited.add(key);

            if (col >= 0 && col < GRID.COLUMNS && row >= 0 && row < GRID.ROWS) {
                if (isCellEmpty(col, row)) {
                    return { col, row };
                }
            }

            queue.push({ col: col + 1, row });
            queue.push({ col, row: row + 1 });
            queue.push({ col: col - 1, row });
            queue.push({ col, row: row - 1 });
        }

        // Fallback
        for (let c = 0; c < GRID.COLUMNS; c++) {
            for (let r = 0; r < GRID.ROWS; r++) {
                if (isCellEmpty(c, r)) {
                    return { col: c, row: r };
                }
            }
        }
        return { col: 0, row: 0 };
    }

    // Touch Support - mirror mouse dragging
    function onIconTouchStart(e) {
        if (e.touches.length !== 1) return;
        const touch = e.touches[0];

        dragStartX = touch.clientX;
        dragStartY = touch.clientY;

        const iconEl = e.currentTarget;

        // Long press holds (500ms) on mobile/tablet indicate drag intent
        touchDragTimer = setTimeout(() => {
            startDrag({ clientX: touch.clientX, clientY: touch.clientY }, iconEl);
            if (navigator.vibrate) navigator.vibrate(50);
        }, 500);
    }

    function onIconTouchMove(e) {
        if (e.touches.length !== 1) return;
        const touch = e.touches[0];

        const dx = Math.abs(touch.clientX - dragStartX);
        const dy = Math.abs(touch.clientY - dragStartY);

        if (dx > 8 || dy > 8) {
            clearTimeout(touchDragTimer); // Cancel drag hold if moved too early
        }

        if (dragClone) {
            e.preventDefault(); // Disable default page scrolling while dragging
            moveDragClone(touch.clientX, touch.clientY);

            const cell = pixelToCell(touch.clientX, touch.clientY);
            updateCellHighlight(cell);
        }
    }

    function onIconTouchEnd(e) {
        clearTimeout(touchDragTimer);

        if (dragClone) {
            const touch = e.changedTouches[0];
            onDragMouseUp({ clientX: touch.clientX, clientY: touch.clientY });
        }
    }

    // Persistence
    function saveIconPositions() {
        const positions = {};

        document.querySelectorAll('.desktop-icon').forEach(icon => {
            positions[icon.id] = {
                col: parseInt(icon.dataset.col),
                row: parseInt(icon.dataset.row),
                left: icon.style.left,
                top: icon.style.top
            };
        });

        localStorage.setItem('portfolio_icon_positions', JSON.stringify(positions));
    }

    function restoreIconPositions() {
        const raw = localStorage.getItem('portfolio_icon_positions');
        if (!raw) return assignDefaultPositions();

        try {
            const positions = JSON.parse(raw);
            let needsReset = false;

            for (const [iconId, pos] of Object.entries(positions)) {
                if (pos.col < 0 || pos.col >= GRID.COLUMNS ||
                    pos.row < 0 || pos.row >= GRID.ROWS) {
                    needsReset = true;
                    break;
                }
            }

            if (needsReset) {
                return assignDefaultPositions(); // Recalculate default placement for new screen sizes
            }

            const seen = new Set();
            for (const [iconId, pos] of Object.entries(positions)) {
                const key = `${pos.col},${pos.row}`;
                if (seen.has(key)) {
                    console.warn('[Grid] Position collision detected in save. Resetting.');
                    return assignDefaultPositions();
                }
                seen.add(key);
            }

            initGridState();

            for (const [iconId, pos] of Object.entries(positions)) {
                const iconEl = document.getElementById(iconId);
                if (!iconEl) continue;

                if (snapToGrid) {
                    placeIconAtCell(iconEl, pos.col, pos.row);
                    placeIconInCell(iconId, pos.col, pos.row);
                } else {
                    iconEl.style.left = pos.left || '';
                    iconEl.style.top = pos.top || '';
                    iconEl.dataset.col = pos.col;
                    iconEl.dataset.row = pos.row;
                    placeIconInCell(iconId, pos.col, pos.row);
                }
            }
        } catch (err) {
            console.warn('[Grid] Failed to restore positions:', err);
            assignDefaultPositions();
        }
    }

    function assignDefaultPositions() {
        initGridState();

        const icons = document.querySelectorAll('.desktop-icon');
        let col = 0;
        let row = 0;

        icons.forEach(icon => {
            while (!isCellEmpty(col, row)) {
                row++;
                if (row >= GRID.ROWS) {
                    row = 0;
                    col++;
                }
            }

            placeIconAtCell(icon, col, row);
            placeIconInCell(icon.id, col, row);

            row++;
            if (row >= GRID.ROWS) {
                row = 0;
                col++;
            }
        });

        saveIconPositions();
    }

    // View Menu: Snap all floaters back to cells
    function alignAllIconsToGrid() {
        initGridState();

        const icons = Array.from(document.querySelectorAll('.desktop-icon'));

        // Sort icons left-to-right, top-to-bottom
        icons.sort((a, b) => {
            const aRect = a.getBoundingClientRect();
            const bRect = b.getBoundingClientRect();
            if (Math.abs(aRect.left - bRect.left) > GRID.CELL_WIDTH) {
                return aRect.left - bRect.left;
            }
            return aRect.top - bRect.top;
        });

        icons.forEach(icon => {
            const rect = icon.getBoundingClientRect();
            const desktop = document.getElementById('desktop').getBoundingClientRect();
            const relX = rect.left - desktop.left;
            const relY = rect.top - desktop.top;

            let col = Math.round((relX - GRID.PADDING_LEFT) / GRID.CELL_WIDTH);
            let row = Math.round((relY - GRID.PADDING_TOP) / GRID.CELL_HEIGHT);

            col = Math.max(0, Math.min(col, GRID.COLUMNS - 1));
            row = Math.max(0, Math.min(row, GRID.ROWS - 1));

            if (!isCellEmpty(col, row)) {
                const nearest = findNearestEmptyCell(col, row);
                col = nearest.col;
                row = nearest.row;
            }

            icon.style.transition = 'left 300ms ease, top 300ms ease';
            placeIconAtCell(icon, col, row);
            placeIconInCell(icon.id, col, row);

            setTimeout(() => {
                icon.style.transition = '';
            }, 300);
        });

        saveIconPositions();
        if (window.showToast) {
            window.showToast({ icon: '⊞', title: 'Icons aligned', message: 'All icons snapped to grid.' });
        }
    }

    // Sort Menu Actions
    function sortIcons(by) {
        const icons = Array.from(document.querySelectorAll('.desktop-icon'));
        initGridState();

        icons.sort((a, b) => {
            if (by === 'name') {
                const nameA = a.querySelector('.icon-label').textContent.trim();
                const nameB = b.querySelector('.icon-label').textContent.trim();
                return nameA.localeCompare(nameB);
            }
            if (by === 'type') {
                // Group by simple mapping
                const getAppPriority = (app) => {
                    const id = app.dataset.app || '';
                    if (id === 'projects') return 1; // Explorer first
                    if (id === 'about' || id === 'taskmgr' || id === 'terminal') return 2; // Settings/tools
                    return 3; // Others
                };
                return getAppPriority(a) - getAppPriority(b) || a.dataset.app.localeCompare(b.dataset.app);
            }
            if (by === 'date') {
                const timeA = parseInt(localStorage.getItem('portfolio_last_opened_' + a.dataset.app) || '0');
                const timeB = parseInt(localStorage.getItem('portfolio_last_opened_' + b.dataset.app) || '0');
                return timeB - timeA; // Most recently opened first
            }
            return 0;
        });

        let col = 0;
        let row = 0;

        icons.forEach(icon => {
            icon.style.transition = 'left 300ms ease, top 300ms ease';
            placeIconAtCell(icon, col, row);
            placeIconInCell(icon.id, col, row);

            row++;
            if (row >= GRID.ROWS) {
                row = 0;
                col++;
            }

            setTimeout(() => {
                icon.style.transition = '';
            }, 300);
        });

        saveIconPositions();
        if (window.showToast) {
            window.showToast({ icon: '📊', title: 'Icons Sorted', message: `Arranged by ${by}.` });
        }
    }

    function toggleSnapToGrid() {
        snapToGrid = !snapToGrid;
        localStorage.setItem('portfolio_snap_grid', snapToGrid ? 'true' : 'false');
        if (snapToGrid) {
            alignAllIconsToGrid();
        } else {
            if (window.showToast) {
                window.showToast({ icon: '⊞', title: 'Grid Snap', message: 'Snap to grid is now OFF.' });
            }
        }
    }

    function getSnapToGrid() {
        return snapToGrid;
    }

    // Initialize the desktop icon grid system
    function init() {
        // Load snap preference
        const savedSnap = localStorage.getItem('portfolio_snap_grid');
        snapToGrid = savedSnap !== 'false'; // default true

        // Load custom icons from localStorage and append to DOM
        const customIcons = JSON.parse(localStorage.getItem('portfolio_custom_icons') || '[]');
        const container = document.querySelector('.desktop-icons-container');
        if (container) {
            customIcons.forEach(icon => {
                const id = icon.id;
                const label = icon.label;
                const type = icon.type;
                
                if (document.getElementById(id)) return;
                
                const iconEl = document.createElement('div');
                iconEl.className = 'desktop-icon text-center p-2 rounded';
                iconEl.id = id;
                iconEl.setAttribute('role', 'button');
                iconEl.setAttribute('tabindex', '0');
                iconEl.dataset.app = type === 'folder' ? 'projects' : 'blog';
                iconEl.dataset.custom = 'true';
                iconEl.dataset.customType = type;
                iconEl.dataset.label = label;
                
                const iconSvg = type === 'folder' ? window.FluentIcons['projects'] : window.FluentIcons['blog'];
                iconEl.innerHTML = `
                    <div class="icon-img d-flex align-items-center justify-content-center">${iconSvg}</div>
                    <div class="icon-label text-shadow small text-white">${label}</div>
                `;
                
                container.appendChild(iconEl);
                
                // If file, add to blog data list so Notepad sees it
                if (type === 'file') {
                    if (window.portfolioData && window.portfolioData.blog) {
                        const exists = window.portfolioData.blog.some(n => n.title === label);
                        if (!exists) {
                            window.portfolioData.blog.push({
                                title: label,
                                date: new Date().toLocaleDateString(),
                                content: icon.content || 'This is a new text document. Type here...',
                                isCustom: true,
                                isDesktopFile: true
                            });
                        }
                    }
                }
            });
        }

        calculateGrid();
        initGridState();

        const desktop = document.getElementById('desktop');
        const desktopIcons = document.querySelectorAll('.desktop-icon');

        // Add correct IDs if not present in HTML
        desktopIcons.forEach(icon => {
            const appId = icon.getAttribute('data-app');
            if (appId && !icon.id) {
                icon.id = `icon-${appId}`;
            }
            
            // Re-apply base structure and role attributes
            icon.setAttribute('role', 'button');
            icon.setAttribute('tabindex', '0');

            // Prevent image/label from blocking drops or intercepting drags
            const imgEl = icon.querySelector('.icon-img') || icon.querySelector('.icon-image');
            if (imgEl) imgEl.style.pointerEvents = 'none';
            
            const labelEl = icon.querySelector('.icon-label');
            if (labelEl) labelEl.style.pointerEvents = 'none';

            // Click/Select Handler
            icon.addEventListener('click', (e) => {
                if (isDragging) return;
                desktopIcons.forEach(i => i.classList.remove('selected'));
                icon.classList.add('selected');
            });

            // Double Click Handler
            icon.addEventListener('dblclick', (e) => {
                if (isDragging) return;
                const appId = icon.getAttribute('data-app');
                const isCustom = icon.dataset.custom === 'true';
                const customType = icon.dataset.customType;
                const label = icon.dataset.label;

                if (isCustom && customType === 'file') {
                    // Notepad active file routing
                    const winBlog = document.getElementById('win-blog');
                    if (winBlog) {
                        winBlog.querySelectorAll('.note-item').forEach(item => {
                            const titleEl = item.querySelector('.fw-bold');
                            if (titleEl && titleEl.textContent.trim() === label) {
                                item.click();
                            }
                        });
                        window.wm.focusWindow('blog');
                        if (winBlog.classList.contains('minimized')) {
                            window.wm.restoreWindow('blog');
                        }
                    } else {
                        window.notepad_active_file = label;
                        const appConfig = window.apps['blog'];
                        window.wm.openWindow({
                            id: 'blog', title: appConfig.title, icon: appConfig.icon,
                            contentHTML: appConfig.html, width: appConfig.width || 720, height: appConfig.height || 480,
                            init: appConfig.init
                        });
                    }
                } else {
                    // Default launch
                    if (appId && window.wm && window.apps[appId]) {
                        const appConfig = window.apps[appId];
                        window.wm.openWindow({
                            id: appId, title: appConfig.title, icon: appConfig.icon,
                            contentHTML: appConfig.html, width: appConfig.width || 720, height: appConfig.height || 480,
                            init: appConfig.init
                        });
                    }
                    if (isCustom && customType === 'folder' && window.showToast) {
                        window.showToast({ icon: '📁', title: label, message: 'Opened folder. This folder is empty.' });
                    }
                }
                icon.classList.remove('selected');
            });

            // Mouse Drag Listeners
            icon.addEventListener('mousedown', onIconMouseDown);

            // Touch Drag Listeners
            icon.addEventListener('touchstart', onIconTouchStart, { passive: true });
            icon.addEventListener('touchmove', onIconTouchMove, { passive: false });
            icon.addEventListener('touchend', onIconTouchEnd);
        });

        // Restore saved grid positions
        restoreIconPositions();

        // Handle viewport resizing
        window.addEventListener('resize', () => {
            calculateGrid();
            
            // Re-validate positions on resize: rebuild state but don't reset unless out of bounds
            const positions = {};
            let needsReassign = false;

            document.querySelectorAll('.desktop-icon').forEach(icon => {
                const col = parseInt(icon.dataset.col);
                const row = parseInt(icon.dataset.row);
                if (col >= GRID.COLUMNS || row >= GRID.ROWS) {
                    needsReassign = true;
                }
                positions[icon.id] = { col, row };
            });

            if (needsReassign) {
                assignDefaultPositions();
            } else {
                // Rebuild grid state matrix cleanly
                initGridState();
                for (const [iconId, pos] of Object.entries(positions)) {
                    placeIconInCell(iconId, pos.col, pos.row);
                    const iconEl = document.getElementById(iconId);
                    if (iconEl) {
                        if (snapToGrid) {
                            placeIconAtCell(iconEl, pos.col, pos.row);
                        } else {
                            // keep raw positions but update cell indexes
                            placeIconInCell(iconId, pos.col, pos.row);
                        }
                    }
                }
            }
        });

        // Click desktop background to deselect
        desktop.addEventListener('mousedown', (e) => {
            if (e.target === desktop || e.target.classList.contains('desktop-icons-container')) {
                document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            }
        });
    }

    function createDynamicIcon({ label, type }) {
        let foundCell = null;
        for (let col = 0; col < GRID.COLUMNS; col++) {
            for (let row = 0; row < GRID.ROWS; row++) {
                if (isCellEmpty(col, row)) {
                    foundCell = { col, row };
                    break;
                }
            }
            if (foundCell) break;
        }
        
        if (!foundCell) {
            if (window.showToast) {
                window.showToast({ icon: '⚠️', title: 'Desktop Full', message: 'No empty space on the desktop to create new items.' });
            }
            return;
        }
        
        const { col, row } = foundCell;
        const id = `icon-custom-${Date.now()}`;
        const appId = type === 'folder' ? 'projects' : 'blog';
        
        const iconEl = document.createElement('div');
        iconEl.className = 'desktop-icon text-center p-2 rounded';
        iconEl.id = id;
        iconEl.setAttribute('role', 'button');
        iconEl.setAttribute('tabindex', '0');
        iconEl.dataset.app = appId;
        iconEl.dataset.custom = 'true';
        iconEl.dataset.customType = type;
        iconEl.dataset.label = label;
        
        const iconSvg = type === 'folder' ? window.FluentIcons['projects'] : window.FluentIcons['blog'];
        iconEl.innerHTML = `
            <div class="icon-img d-flex align-items-center justify-content-center">${iconSvg}</div>
            <div class="icon-label text-shadow small text-white">${label}</div>
        `;
        
        const container = document.querySelector('.desktop-icons-container');
        if (container) container.appendChild(iconEl);
        
        iconEl.querySelector('.icon-img').style.pointerEvents = 'none';
        iconEl.querySelector('.icon-label').style.pointerEvents = 'none';
        
        iconEl.addEventListener('click', (e) => {
            if (isDragging) return;
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            iconEl.classList.add('selected');
        });
        
        iconEl.addEventListener('dblclick', (e) => {
            if (isDragging) return;
            iconEl.classList.remove('selected');
            
            if (type === 'file') {
                const winBlog = document.getElementById('win-blog');
                if (winBlog) {
                    let found = false;
                    winBlog.querySelectorAll('.note-item').forEach(item => {
                        const titleEl = item.querySelector('.fw-bold');
                        if (titleEl && titleEl.textContent.trim() === label) {
                            item.click();
                            found = true;
                        }
                    });
                    window.wm.focusWindow('blog');
                    if (winBlog.classList.contains('minimized')) {
                        window.wm.restoreWindow('blog');
                    }
                } else {
                    window.notepad_active_file = label;
                    const appConfig = window.apps['blog'];
                    window.wm.openWindow({
                        id: 'blog', title: appConfig.title, icon: appConfig.icon,
                        contentHTML: appConfig.html, width: appConfig.width || 720, height: appConfig.height || 480,
                        init: appConfig.init
                    });
                }
            } else if (type === 'folder') {
                const appConfig = window.apps['projects'];
                window.wm.openWindow({
                    id: 'projects', title: appConfig.title, icon: appConfig.icon,
                    contentHTML: appConfig.html, width: appConfig.width || 900, height: appConfig.height || 600,
                    init: appConfig.init
                });
                if (window.showToast) {
                    window.showToast({ icon: '📁', title: label, message: 'Opened folder. This folder is empty.' });
                }
            }
        });
        
        iconEl.addEventListener('mousedown', onIconMouseDown);
        iconEl.addEventListener('touchstart', onIconTouchStart, { passive: true });
        iconEl.addEventListener('touchmove', onIconTouchMove, { passive: false });
        iconEl.addEventListener('touchend', onIconTouchEnd);
        
        placeIconAtCell(iconEl, col, row);
        placeIconInCell(id, col, row);
        
        const customIcons = JSON.parse(localStorage.getItem('portfolio_custom_icons') || '[]');
        customIcons.push({
            id: id,
            label: label,
            type: type,
            content: type === 'file' ? 'This is a new text document. Type here...' : ''
        });
        localStorage.setItem('portfolio_custom_icons', JSON.stringify(customIcons));
        
        if (type === 'file') {
            if (window.portfolioData && window.portfolioData.blog) {
                const exists = window.portfolioData.blog.some(n => n.title === label);
                if (!exists) {
                    window.portfolioData.blog.push({
                        title: label,
                        date: new Date().toLocaleDateString(),
                        content: 'This is a new text document. Type here...',
                        isCustom: true,
                        isDesktopFile: true
                    });
                }
            }
        }
        
        saveIconPositions();
        
        if (window.showToast) {
            window.showToast({ icon: type === 'folder' ? '📁' : '📄', title: 'Item Created', message: `"${label}" created on the desktop.` });
        }
    }

    function saveCustomFileContent(title, content) {
        const customIcons = JSON.parse(localStorage.getItem('portfolio_custom_icons') || '[]');
        const icon = customIcons.find(i => i.label === title);
        if (icon) {
            icon.content = content;
            localStorage.setItem('portfolio_custom_icons', JSON.stringify(customIcons));
        }
    }

    // Windows 11 desktop refresh simulation
    function refreshDesktop() {
        // Deselect all desktop icons
        document.querySelectorAll('.desktop-icon').forEach(icon => {
            icon.classList.remove('selected');
        });

        // Blur any focused element
        if (document.activeElement && document.activeElement !== document.body) {
            document.activeElement.blur();
        }

        // Apply cursor spinner to body
        document.body.classList.add('desktop-refreshing');

        // Apply flicker animation to desktop icons
        const icons = document.querySelectorAll('.desktop-icon');
        icons.forEach(icon => {
            // Force reflow to allow re-triggering the animation if clicked repeatedly
            icon.classList.remove('refresh-flicker');
            void icon.offsetWidth; 
            icon.classList.add('refresh-flicker');
        });

        // Re-read icon positions and restore alignment silently
        restoreIconPositions();

        // Clear states after animation completes
        setTimeout(() => {
            document.body.classList.remove('desktop-refreshing');
            icons.forEach(icon => {
                icon.classList.remove('refresh-flicker');
            });
        }, 500);
    }

    // Expose APIs globally
    window.iconGrid = {
        init: init,
        alignAllIconsToGrid: alignAllIconsToGrid,
        sortIcons: sortIcons,
        toggleSnapToGrid: toggleSnapToGrid,
        getSnapToGrid: getSnapToGrid,
        createDynamicIcon: createDynamicIcon,
        saveCustomFileContent: saveCustomFileContent,
        refreshDesktop: refreshDesktop
    };

})();
