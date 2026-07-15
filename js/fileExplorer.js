// js/fileExplorer.js

window.apps = window.apps || {};

// File Explorer State
const FE_STATE = {
    currentFolderId: 'root', // 'root' shows folders, or specific folderId
    selectedIds: new Set(),
    clipboard: null, // { type: 'cut'|'copy', ids: [] }
    sortBy: 'name',
    sortOrder: 'asc',
    viewMode: 'grid',
    history: ['root'],
    historyIndex: 0
};

// Expose explorer state globally for other modules (folderManager, context menu)
window.FE_STATE = FE_STATE;

// Main App Definition
window.apps.projects = {
    title: "File Explorer — My Projects",
    icon: '<i class="bi bi-folder-fill text-warning"></i>',
    width: 900,
    height: 600,
    html: `
        <div class="d-flex flex-column h-100 text-white position-relative fe-container">
            <!-- Tabs Bar -->
            <div class="fe-tabs-bar" role="tablist">
                <button class="fe-tab active" id="fe-tab-grid" role="tab" aria-selected="true" aria-controls="fe-main-grid-view">
                    <span class="fe-tab-icon">📁</span>
                    <span class="fe-tab-title">All Projects</span>
                </button>
                <button class="fe-tab" id="fe-tab-details" role="tab" aria-selected="false" aria-controls="fe-detail-panel" style="display: none;">
                    <span class="fe-tab-icon">📄</span>
                    <span class="fe-tab-title" id="fe-tab-details-title">Project Details</span>
                    <span class="fe-tab-close" id="fe-tab-details-close" title="Close Details tab" aria-label="Close Details tab">✕</span>
                </button>
            </div>

            <!-- Tab Content Panel 1: Explorer Main Grid View -->
            <div id="fe-main-grid-view" class="fe-tab-panel flex-grow-1 d-flex flex-column" role="tabpanel" aria-labelledby="fe-tab-grid">
                <!-- Toolbar -->
                <div class="p-2 border-bottom border-secondary d-flex align-items-center gap-2 bg-win-hover">
                    <button class="fe-nav-btn text-white" id="fe-back" disabled title="Back"><i class="bi bi-arrow-left"></i></button>
                    <button class="fe-nav-btn text-white" id="fe-forward" disabled title="Forward"><i class="bi bi-arrow-right"></i></button>
                    <button class="fe-nav-btn text-white" id="fe-up" disabled title="Up"><i class="bi bi-arrow-up"></i></button>
                    
                    <div class="mx-1 fe-sep"></div>
                    
                    <button class="btn btn-sm text-white fe-action-btn" id="fe-new-folder" title="Create a new folder"><i class="bi bi-folder-plus me-1 text-warning"></i> New Folder</button>
                    <button class="btn btn-sm text-white fe-action-btn" id="fe-new-project" title="Create a new project"><i class="bi bi-plus-circle me-1 text-accent"></i> New Project</button>
                    <button class="btn btn-sm text-white fe-action-btn disabled-btn" id="fe-edit" title="Edit selected item" disabled><i class="bi bi-pencil me-1"></i> Edit</button>
                    <button class="btn btn-sm text-white fe-action-btn disabled-btn" id="fe-delete" title="Delete selected items" disabled><i class="bi bi-trash me-1"></i> Delete</button>
                    
                    <div class="flex-grow-1"></div>
                    
                    <div class="position-relative d-flex align-items-center">
                        <i class="bi bi-search position-absolute text-white-50" style="left: 10px; font-size: 0.8rem; pointer-events: none;"></i>
                        <input type="text" id="fe-search" class="form-control form-control-sm win-input fe-search text-white" placeholder="Search..." style="padding-left: 28px !important;">
                    </div>
                    <button class="btn btn-sm text-white fe-action-btn" id="fe-view-toggle" title="Toggle View"><i class="bi bi-grid-3x3-gap"></i></button>
                </div>
                
                <!-- Sort and Filter -->
                <div class="p-2 border-bottom border-secondary d-flex align-items-center gap-3 text-white-50 small bg-dim">
                    <div class="d-flex align-items-center gap-2">
                        <span>Sort:</span>
                        <select id="fe-sort-by" class="form-select form-select-sm win-input text-white fe-select-sm">
                            <option value="name">Name</option>
                            <option value="createdAt">Date Added</option>
                            <option value="updatedAt">Date Updated</option>
                            <option value="status">Status</option>
                        </select>
                        <button id="fe-sort-order" class="btn btn-sm text-white p-1 fe-btn-60">↑ A-Z</button>
                    </div>
                    <div class="mx-1 fe-sep"></div>
                    <div class="d-flex align-items-center gap-2">
                        <span>Status:</span>
                        <select id="fe-filter-status" class="form-select form-select-sm win-input text-white fe-select-narrow">
                            <option value="all">All</option>
                            <option value="completed">Completed</option>
                            <option value="in-progress">In Progress</option>
                            <option value="archived">Archived</option>
                        </select>
                    </div>
                </div>
                
                <!-- Breadcrumb -->
                <div class="p-2 d-flex align-items-center gap-2 small border-bottom border-secondary bg-dim-light" id="fe-breadcrumb">
                </div>
                
                <!-- Grid Area -->
                <div id="fe-grid" class="flex-grow-1 p-3 d-flex flex-wrap align-content-start gap-3 overflow-auto position-relative user-select-none no-outline" tabindex="0">
                </div>
            </div>
            
            <!-- Tab Content Panel 2: Detail Panel (full view tab, replaces grid view when active) -->
            <div id="fe-detail-panel" class="fe-tab-panel flex-grow-1 p-4 d-none flex-column overflow-auto position-relative fe-detail-panel-tab" role="tabpanel" aria-labelledby="fe-tab-details" style="background: rgba(26,26,26,0.95);">
                <!-- Detail Panel Header (Control row) -->
                <div class="d-flex justify-content-between align-items-center mb-4 border-bottom border-secondary pb-3">
                    <button class="btn btn-sm btn-link text-white text-decoration-none px-0 d-flex align-items-center gap-1 hover-underline" id="fe-detail-back">
                        ← Back
                    </button>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-light" id="fe-detail-edit">✏️ Edit</button>
                        <button class="btn btn-sm btn-outline-danger" id="fe-detail-delete">🗑️ Delete</button>
                    </div>
                </div>
                <div id="fe-detail-content" class="flex-grow-1 d-flex flex-column gap-3"></div>
            </div>
        </div>
    `,
    init: function(winEl, configData) {
        // Ensure global data is loaded
        const data = window.projectStorage.loadProjects();
        window.portfolio_projects_data = data; // store globally for easier access
        
        // Restore state if available
        const savedState = localStorage.getItem('portfolio_explorer_state');
        if (savedState) {
            try {
                Object.assign(FE_STATE, JSON.parse(savedState));
            } catch(e){}
        }

        const grid = winEl.querySelector('#fe-grid');
        const breadcrumb = winEl.querySelector('#fe-breadcrumb');
        const searchInput = winEl.querySelector('#fe-search');
        
        // Buttons
        const btnBack = winEl.querySelector('#fe-back');
        const btnForward = winEl.querySelector('#fe-forward');
        const btnUp = winEl.querySelector('#fe-up');
        const btnNewFolder = winEl.querySelector('#fe-new-folder');
        const btnNewProject = winEl.querySelector('#fe-new-project');
        const btnEdit = winEl.querySelector('#fe-edit');
        const btnDelete = winEl.querySelector('#fe-delete');
        
        // Selects
        const sortSelect = winEl.querySelector('#fe-sort-by');
        const sortOrderBtn = winEl.querySelector('#fe-sort-order');
        const filterStatus = winEl.querySelector('#fe-filter-status');
        
        sortSelect.value = FE_STATE.sortBy;
        filterStatus.value = 'all'; // reset filter on load
        updateSortOrderBtn();

        // Tab elements
        const tabGrid = winEl.querySelector('#fe-tab-grid');
        const tabDetails = winEl.querySelector('#fe-tab-details');
        const tabDetailsTitle = winEl.querySelector('#fe-tab-details-title');
        const btnTabClose = winEl.querySelector('#fe-tab-details-close');
        
        const mainGridView = winEl.querySelector('#fe-main-grid-view');
        const detailPanelView = winEl.querySelector('#fe-detail-panel');

        // Expose switch function on winEl so projectManager can call it
        winEl.switchExplorerTab = function(tabId) {
            if (tabId === 'grid') {
                tabGrid.classList.add('active');
                tabGrid.setAttribute('aria-selected', 'true');
                tabDetails.classList.remove('active');
                tabDetails.setAttribute('aria-selected', 'false');
                
                mainGridView.classList.remove('d-none');
                detailPanelView.classList.add('d-none');
                detailPanelView.classList.remove('d-flex');
                
                // Focus grid for keyboard accessibility
                grid.focus();
            } else if (tabId === 'details') {
                tabDetails.classList.add('active');
                tabDetails.setAttribute('aria-selected', 'true');
                tabGrid.classList.remove('active');
                tabGrid.setAttribute('aria-selected', 'false');
                
                mainGridView.classList.add('d-none');
                detailPanelView.classList.remove('d-none');
                detailPanelView.classList.add('d-flex');
                
                // Focus details view/back button for keyboard accessibility
                const backBtn = detailPanelView.querySelector('#fe-detail-back');
                if (backBtn) backBtn.focus();
            }
        };

        // Tab Event Listeners
        tabGrid.addEventListener('click', () => {
            winEl.switchExplorerTab('grid');
        });
        
        tabDetails.addEventListener('click', () => {
            winEl.switchExplorerTab('details');
        });
        
        btnTabClose.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent switching tab when closing
            winEl.switchExplorerTab('grid');
            tabDetails.style.display = 'none';
        });

        // Accessible Keyboard tab navigation (Left/Right Arrows)
        const tabs = [tabGrid, tabDetails];
        tabs.forEach((tab, index) => {
            tab.addEventListener('keydown', (e) => {
                let targetTab = null;
                if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    const nextIndex = (index + 1) % tabs.length;
                    if (tabs[nextIndex].style.display !== 'none') {
                        targetTab = tabs[nextIndex];
                    }
                } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prevIndex = (index - 1 + tabs.length) % tabs.length;
                    if (tabs[prevIndex].style.display !== 'none') {
                        targetTab = tabs[prevIndex];
                    }
                } else if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    tab.click();
                }
                
                if (targetTab) {
                    targetTab.focus();
                    targetTab.click();
                }
            });
        });

        // Keydown listener for details view escape exit
        detailPanelView.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                winEl.switchExplorerTab('grid');
            }
        });

        function saveState() {
            localStorage.setItem('portfolio_explorer_state', JSON.stringify({
                currentFolderId: FE_STATE.currentFolderId,
                sortBy: FE_STATE.sortBy,
                sortOrder: FE_STATE.sortOrder,
                viewMode: FE_STATE.viewMode
            }));
        }

        function updateSortOrderBtn() {
            sortOrderBtn.textContent = FE_STATE.sortOrder === 'asc' ? '↑ A-Z' : '↓ Z-A';
            if(FE_STATE.sortBy.includes('Date')) {
                 sortOrderBtn.textContent = FE_STATE.sortOrder === 'asc' ? '↑ Old' : '↓ New';
            }
        }

        // Expose render function to global for cross-module calls
        window.feRenderGrid = function() {
            const data = window.portfolio_projects_data;
            grid.innerHTML = '';
            
            let items = [];
            
            if (FE_STATE.currentFolderId === 'root') {
                // Show all folders
                items = data.folders.map(f => ({ type: 'folder', ...f }));
            } else {
                // Show projects in current folder
                const folder = data.folders.find(f => f.id === FE_STATE.currentFolderId);
                if (!folder) {
                    FE_STATE.currentFolderId = 'root';
                    saveState();
                    return window.feRenderGrid();
                }
                items = data.projects.filter(p => folder.projectIds.includes(p.id)).map(p => ({ type: 'project', ...p }));
            }
            
            // Search Filtering
            const searchTerm = searchInput.value.toLowerCase();
            if (searchTerm) {
                items = items.filter(item => {
                    const searchable = item.type === 'folder' ? item.name : `${item.name} ${item.description || ''} ${(item.tech||[]).join(' ')}`;
                    return searchable.toLowerCase().includes(searchTerm);
                });
            }
            
            // Status Filtering
            if (filterStatus.value !== 'all' && FE_STATE.currentFolderId !== 'root') {
                items = items.filter(item => item.status === filterStatus.value);
            }
            
            // Sorting
            items.sort((a, b) => {
                let valA = a[FE_STATE.sortBy];
                let valB = b[FE_STATE.sortBy];
                if (typeof valA === 'string') valA = valA.toLowerCase();
                if (typeof valB === 'string') valB = valB.toLowerCase();
                
                if (valA < valB) return FE_STATE.sortOrder === 'asc' ? -1 : 1;
                if (valA > valB) return FE_STATE.sortOrder === 'asc' ? 1 : -1;
                return 0;
            });
            
            if (items.length === 0) {
                let emptyHTML = '';
                if (searchTerm) {
                    emptyHTML = `
                        <div class="fe-empty-state-card mx-auto mt-5">
                            <i class="bi bi-search display-4 text-white-50 mb-3 d-block"></i>
                            <h6 class="fw-semibold text-white">No results found</h6>
                            <p class="small text-white-50 mb-0">No folders or projects match "${window.utils.escapeHtml(searchInput.value)}"</p>
                        </div>
                    `;
                } else if (FE_STATE.currentFolderId === 'root') {
                    emptyHTML = `
                        <div class="fe-empty-state-card mx-auto mt-5">
                            <i class="bi bi-folder-plus display-4 text-white-50 mb-3 d-block"></i>
                            <h6 class="fw-semibold text-white">Create a folder</h6>
                            <p class="small text-white-50 mb-3">Organize your development projects into folders</p>
                            <button class="btn btn-sm btn-primary px-3 rounded-pill" onclick="document.getElementById('fe-new-folder').click()">New Folder</button>
                        </div>
                    `;
                } else {
                    emptyHTML = `
                        <div class="fe-empty-state-card mx-auto mt-5">
                            <i class="bi bi-folder display-4 text-white-50 mb-3 d-block"></i>
                            <h6 class="fw-semibold text-white">This folder is empty</h6>
                            <p class="small text-white-50 mb-3">Add a project to display your coding work here</p>
                            <button class="btn btn-sm btn-primary px-3 rounded-pill" onclick="document.getElementById('fe-new-project').click()">Add Project</button>
                        </div>
                    `;
                }
                grid.innerHTML = `<div class="w-100 d-flex justify-content-center">${emptyHTML}</div>`;
            } else {
                items.forEach(item => {
                    const card = document.createElement('div');
                    card.className = `fe-card ${FE_STATE.selectedIds.has(item.id) ? 'selected' : ''}`;
                    card.setAttribute('data-id', item.id);
                    card.setAttribute('data-type', item.type);
                    card.setAttribute('draggable', 'true');
                    
                    if (FE_STATE.clipboard && FE_STATE.clipboard.type === 'cut' && FE_STATE.clipboard.ids.includes(item.id)) {
                        card.classList.add('cut-item');
                    }
                    
                    // Highlight search and escape HTML safely
                    let displayHTML = window.utils.escapeHtml(item.name);
                    if (searchTerm) {
                        const escapedTerm = searchTerm.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
                        const regex = new RegExp(`(${escapedTerm})`, 'gi');
                        displayHTML = displayHTML.replace(regex, '<span class="search-highlight">$1</span>');
                    }
                    
                    if (item.type === 'folder') {
                        const projCount = item.projectIds ? item.projectIds.length : 0;
                        const safeName = window.utils.escapeHtml(item.name);
                        const isDefault = (item.id === 'folder_default');
                        const folderColor = window.utils.escapeHtml(item.color) || '#ffd166';
                        card.innerHTML = `
                            <div class="fe-card-icon" style="color: ${folderColor};">
                                <i class="bi bi-folder-fill display-5"></i>
                            </div>
                            <div class="fe-card-name" title="${safeName}">${displayHTML}</div>
                            <div class="fe-card-badge">${projCount} items</div>
                            <div class="fe-card-color-strip" style="background: ${folderColor};"></div>
                            ${!isDefault ? `
                            <div class="fe-card-actions">
                                <button class="btn btn-sm btn-outline-light fe-card-edit" title="Edit"><i class="bi bi-pencil"></i></button>
                                <button class="btn btn-sm btn-outline-danger fe-card-delete" title="Delete"><i class="bi bi-trash"></i></button>
                            </div>
                            ` : ''}
                        `;
                    } else {
                        let thumbHtml = '';
                        if (item.thumbnailType === 'emoji') {
                            thumbHtml = `
                                <div class="fe-card-icon text-primary bg-win-hover">
                                    <span class="display-6">${window.utils.escapeHtml(item.thumbnailValue || '🌐')}</span>
                                </div>
                            `;
                        } else {
                            thumbHtml = `<img src="${item.thumbnail || ''}" class="fe-card-img" alt="thumbnail" onerror="this.src=''; this.style.display='none';">`;
                        }
                        
                        const safeName = window.utils.escapeHtml(item.name);
                        card.innerHTML = `
                            ${thumbHtml}
                            <div class="fe-card-name" title="${safeName}">${displayHTML}</div>
                            ${item.status ? `<div class="fe-card-badge fe-status-${item.status.toLowerCase()}">${window.utils.escapeHtml(item.status)}</div>` : ''}
                            <div class="fe-card-actions">
                                <button class="btn btn-sm btn-outline-light fe-card-edit" title="Edit"><i class="bi bi-pencil"></i></button>
                                <button class="btn btn-sm btn-outline-danger fe-card-delete" title="Delete"><i class="bi bi-trash"></i></button>
                            </div>
                        `;
                    }
                    
                    // Events
                    card.addEventListener('mousedown', (e) => {
                        if (e.button !== 0 && e.button !== 2) return; // Only left/right click

                        // Right click - select if not selected (update DOM directly)
                        if (e.button === 2) {
                            if (!FE_STATE.selectedIds.has(item.id)) {
                                FE_STATE.selectedIds.clear();
                                FE_STATE.selectedIds.add(item.id);
                                grid.querySelectorAll('.fe-card.selected').forEach(c => c.classList.remove('selected'));
                                card.classList.add('selected');
                                updateToolbar();
                            }
                            return;
                        }

                        // Left click selection logic (update classes directly so dblclick can still fire)
                        if (e.ctrlKey) {
                            if (FE_STATE.selectedIds.has(item.id)) {
                                FE_STATE.selectedIds.delete(item.id);
                                card.classList.remove('selected');
                            } else {
                                FE_STATE.selectedIds.add(item.id);
                                card.classList.add('selected');
                            }
                        } else if (e.shiftKey) {
                            FE_STATE.selectedIds.add(item.id);
                            card.classList.add('selected');
                        } else {
                            // Clear previous selection visuals
                            FE_STATE.selectedIds.clear();
                            FE_STATE.selectedIds.add(item.id);
                            grid.querySelectorAll('.fe-card.selected').forEach(c => c.classList.remove('selected'));
                            card.classList.add('selected');
                        }

                        updateToolbar();
                    });
                    
                    // Double-click to open folders or projects (single-click selects via mousedown)
                    card.addEventListener('dblclick', (e) => {
                        e.stopPropagation();
                        // Ignore double-clicks on action buttons
                        if (e.target.closest('.fe-card-actions') || e.target.closest('.fe-card-edit') || e.target.closest('.fe-card-delete')) return;
                        if (item.type === 'folder') {
                            navigate(item.id);
                        } else {
                            window.projectManager.showDetail(item.id, winEl);
                        }
                    });

                    // Drag & Drop
                    card.addEventListener('dragstart', (e) => {
                        if (!FE_STATE.selectedIds.has(item.id)) {
                            FE_STATE.selectedIds.clear();
                            FE_STATE.selectedIds.add(item.id);
                            window.feRenderGrid();
                        }
                        e.dataTransfer.setData('text/plain', JSON.stringify({
                            ids: Array.from(FE_STATE.selectedIds),
                            type: item.type
                        }));
                        e.dataTransfer.effectAllowed = 'move';
                        setTimeout(() => card.style.opacity = '0.5', 0);
                    });
                    
                    card.addEventListener('dragend', () => {
                        card.style.opacity = '1';
                        grid.querySelectorAll('.fe-card').forEach(c => c.classList.remove('drag-over-folder'));
                    });
                    
                    if (item.type === 'folder') {
                        card.addEventListener('dragover', (e) => {
                            e.preventDefault();
                            if(!FE_STATE.selectedIds.has(item.id)) {
                                card.classList.add('drag-over-folder');
                            }
                        });
                        card.addEventListener('dragleave', () => {
                            card.classList.remove('drag-over-folder');
                        });
                        card.addEventListener('drop', (e) => {
                            e.preventDefault();
                            card.classList.remove('drag-over-folder');
                            try {
                                const dragData = JSON.parse(e.dataTransfer.getData('text/plain'));
                                if (dragData.type === 'project' && !dragData.ids.includes(item.id)) {
                                    window.projectManager.moveProjects(dragData.ids, item.id);
                                }
                            } catch(err){}
                        });
                    }
                    
                    // Action button handlers (Edit / Delete)
                    const editBtn = card.querySelector('.fe-card-edit');
                    const delBtn = card.querySelector('.fe-card-delete');
                    if (editBtn) {
                        editBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            if (item.type === 'folder') {
                                if (window.folderModal) window.folderModal.openEdit(item.id);
                            } else {
                                if (window.projectModal) window.projectModal.openEdit(item.id);
                            }
                        });
                    }
                    if (delBtn) {
                        delBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            if (window.projectManager) window.projectManager.deleteItems([item.id]);
                        });
                    }

                    grid.appendChild(card);
                });
            }
            
            updateToolbar();
            renderBreadcrumb();
        };

        function navigate(folderId) {
            // Cut off forward history
            FE_STATE.history = FE_STATE.history.slice(0, FE_STATE.historyIndex + 1);
            FE_STATE.history.push(folderId);
            FE_STATE.historyIndex++;
            FE_STATE.currentFolderId = folderId;
            FE_STATE.selectedIds.clear();
            saveState();
            window.feRenderGrid();
        }

        function navigateBack() {
            if (FE_STATE.historyIndex > 0) {
                FE_STATE.historyIndex--;
                FE_STATE.currentFolderId = FE_STATE.history[FE_STATE.historyIndex];
                FE_STATE.selectedIds.clear();
                saveState();
                window.feRenderGrid();
            }
        }

        function navigateForward() {
            if (FE_STATE.historyIndex < FE_STATE.history.length - 1) {
                FE_STATE.historyIndex++;
                FE_STATE.currentFolderId = FE_STATE.history[FE_STATE.historyIndex];
                FE_STATE.selectedIds.clear();
                saveState();
                window.feRenderGrid();
            }
        }

        function navigateUp() {
            if (FE_STATE.currentFolderId !== 'root') {
                navigate('root');
            }
        }

        function renderBreadcrumb() {
            btnBack.disabled = FE_STATE.historyIndex === 0;
            btnForward.disabled = FE_STATE.historyIndex === FE_STATE.history.length - 1;
            btnUp.disabled = FE_STATE.currentFolderId === 'root';

            let html = `<span class="cursor-pointer fe-breadcrumb-item text-white-50" onclick="window.feNavigateTo('root')"><i class="bi bi-folder-fill me-1" style="color: #ffd166;"></i> Portfolio</span>`;
            
            if (FE_STATE.currentFolderId !== 'root') {
                const folder = window.portfolio_projects_data.folders.find(f => f.id === FE_STATE.currentFolderId);
                if (folder) {
                    html += ` <i class="bi bi-chevron-right text-white-50 mx-1" style="font-size: 0.7rem;"></i> <span class="cursor-default fe-breadcrumb-item text-white fw-semibold">${window.utils.escapeHtml(folder.name)}</span>`;
                }
            }
            breadcrumb.innerHTML = html;
        }

        window.feNavigateTo = function(id) {
            if (id !== FE_STATE.currentFolderId) {
                navigate(id);
            }
        };

        function updateToolbar() {
            const count = FE_STATE.selectedIds.size;
            let hasDefaultFolder = false;
            if (count > 0) {
                const ids = Array.from(FE_STATE.selectedIds);
                if (ids.includes('folder_default')) {
                    hasDefaultFolder = true;
                }
            }

            if (count === 1 && !hasDefaultFolder) {
                btnEdit.classList.remove('disabled-btn');
                btnEdit.disabled = false;
            } else {
                btnEdit.classList.add('disabled-btn');
                btnEdit.disabled = true;
            }
            
            if (count > 0 && !hasDefaultFolder) {
                btnDelete.classList.remove('disabled-btn');
                btnDelete.disabled = false;
                btnDelete.textContent = `🗑️ Delete (${count})`;
            } else {
                btnDelete.classList.add('disabled-btn');
                btnDelete.disabled = true;
                btnDelete.textContent = '🗑️ Delete';
            }
        }

        // Global deselect when clicking grid empty space
        grid.addEventListener('mousedown', (e) => {
            if (e.target === grid) {
                FE_STATE.selectedIds.clear();
                window.feRenderGrid();
            }
        });

        // Search
        searchInput.addEventListener('input', () => {
            window.feRenderGrid();
        });

        // Sort/Filter
        sortSelect.addEventListener('change', (e) => {
            FE_STATE.sortBy = e.target.value;
            saveState();
            window.feRenderGrid();
        });
        
        sortOrderBtn.addEventListener('click', () => {
            FE_STATE.sortOrder = FE_STATE.sortOrder === 'asc' ? 'desc' : 'asc';
            updateSortOrderBtn();
            saveState();
            window.feRenderGrid();
        });
        
        filterStatus.addEventListener('change', () => {
            window.feRenderGrid();
        });

        // Navigation bindings
        btnBack.addEventListener('click', navigateBack);
        btnForward.addEventListener('click', navigateForward);
        btnUp.addEventListener('click', navigateUp);

        // Action Bindings (Connect to Managers)
        btnNewFolder.addEventListener('click', () => {
            if (window.folderManager) window.folderManager.startCreateInline(grid);
        });

        btnNewProject.addEventListener('click', () => {
            if (window.projectModal) window.projectModal.openNew(FE_STATE.currentFolderId);
        });
        
        btnEdit.addEventListener('click', () => {
            if (FE_STATE.selectedIds.size === 1) {
                const id = Array.from(FE_STATE.selectedIds)[0];
                const item = grid.querySelector(`[data-id="${id}"]`);
                if (item) {
                    const type = item.getAttribute('data-type');
                    if (type === 'folder') {
                        if (window.folderModal) window.folderModal.openEdit(id);
                    } else {
                        if (window.projectModal) window.projectModal.openEdit(id);
                    }
                }
            }
        });

        btnDelete.addEventListener('click', () => {
            if (FE_STATE.selectedIds.size > 0) {
                const ids = Array.from(FE_STATE.selectedIds);
                if (window.projectManager) window.projectManager.deleteItems(ids);
            }
        });

        // Keyboard Shortcuts
        grid.addEventListener('keydown', (e) => {
            if (e.key === 'Delete') {
                if (FE_STATE.selectedIds.size > 0 && window.projectManager) {
                    window.projectManager.deleteItems(Array.from(FE_STATE.selectedIds));
                }
            } else if (e.key === 'a' && e.ctrlKey) {
                e.preventDefault();
                grid.querySelectorAll('.fe-card').forEach(c => FE_STATE.selectedIds.add(c.getAttribute('data-id')));
                window.feRenderGrid();
            } else if (e.key === 'c' && e.ctrlKey) {
                if (FE_STATE.selectedIds.size > 0 && window.projectManager) {
                    window.projectManager.copy(Array.from(FE_STATE.selectedIds));
                }
            } else if (e.key === 'x' && e.ctrlKey) {
                if (FE_STATE.selectedIds.size > 0 && window.projectManager) {
                    window.projectManager.cut(Array.from(FE_STATE.selectedIds));
                }
            } else if (e.key === 'v' && e.ctrlKey) {
                if (window.projectManager) {
                    window.projectManager.paste(FE_STATE.currentFolderId);
                }
            } else if (e.key === 'n' && e.ctrlKey) {
                e.preventDefault();
                if (e.shiftKey) {
                    if (window.folderManager) window.folderManager.startCreateInline(grid);
                } else {
                    if (window.projectModal) window.projectModal.openNew(FE_STATE.currentFolderId);
                }
            } else if (e.key === 'f' && e.ctrlKey) {
                e.preventDefault();
                searchInput.focus();
            } else if (e.key === 'F2') {
                if (FE_STATE.selectedIds.size === 1) {
                    const id = Array.from(FE_STATE.selectedIds)[0];
                    if (window.projectManager) window.projectManager.startRenameInline(id, grid);
                }
            } else if (e.key === 'Escape') {
                FE_STATE.selectedIds.clear();
                window.feRenderGrid();
            }
        });

        // Initialize Context Menu
        if (window.feContextMenu) {
            window.feContextMenu.init(winEl, grid, FE_STATE);
        }

        // Initial Render
        window.feRenderGrid();
        grid.focus();
    }
};
