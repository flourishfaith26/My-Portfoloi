// js/projectContextMenu.js

window.feContextMenu = {
    init: function(winEl, grid, feState) {
        this.winEl = winEl;
        this.grid = grid;
        this.feState = feState;
        
        // Custom Context Menu Container
        this.menu = document.createElement('div');
        this.menu.className = 'position-absolute d-none shadow-lg rounded p-1 win-glass z-max';
        this.menu.style.minWidth = '200px';
        this.menu.style.background = 'rgba(32,32,32,0.95)';
        this.menu.style.border = '1px solid rgba(255,255,255,0.1)';
        document.body.appendChild(this.menu);
        
        this.style = document.createElement('style');
        this.style.innerHTML = `
            .fe-ctx-item { cursor: pointer; padding: 6px 16px; border-radius: 4px; display: flex; align-items: center; justify-content: space-between; font-size: 0.9rem; color: #fff; text-decoration: none; }
            .fe-ctx-item:hover:not(.disabled) { background: rgba(255,255,255,0.1); }
            .fe-ctx-item.disabled { opacity: 0.4; cursor: default; }
            .fe-ctx-separator { height: 1px; background: rgba(255,255,255,0.1); margin: 4px 8px; }
            .fe-ctx-submenu-parent { position: relative; }
            .fe-ctx-submenu { position: absolute; left: 100%; top: 0; display: none; min-width: 150px; background: rgba(32,32,32,0.95); border: 1px solid rgba(255,255,255,0.1); border-radius: 4px; padding: 4px; }
            .fe-ctx-submenu-parent:hover > .fe-ctx-submenu { display: block; }
        `;
        document.head.appendChild(this.style);

        this.grid.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const card = e.target.closest('.fe-card');
            
            if (!card) {
                // Right click on empty desktop area inside File Explorer
                this.feState.selectedIds.clear();
                if(window.feRenderGrid) window.feRenderGrid();
                this.showDesktopMenu(e.clientX, e.clientY);
            } else {
                // Right click on card
                const id = card.getAttribute('data-id');
                const type = card.getAttribute('data-type');
                
                if (!this.feState.selectedIds.has(id)) {
                    this.feState.selectedIds.clear();
                    this.feState.selectedIds.add(id);
                    if(window.feRenderGrid) window.feRenderGrid();
                }
                
                if (type === 'folder') {
                    this.showFolderMenu(e.clientX, e.clientY, id);
                } else {
                    this.showProjectMenu(e.clientX, e.clientY, id);
                }
            }
        });
        
        document.addEventListener('click', () => {
            this.hide();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.hide();
        });
        
        // Intercept native context menu on the whole winEl to prevent default if needed
        this.winEl.addEventListener('contextmenu', (e) => {
            if (e.target.closest('.fe-container') && !e.target.closest('#fe-grid')) {
                e.preventDefault();
            }
        });
    },
    
    hide: function() {
        this.menu.classList.add('d-none');
        this.menu.innerHTML = '';
    },
    
    positionMenu: function(x, y) {
        this.menu.classList.remove('d-none');
        
        // Adjust for screen bounds
        const rect = this.menu.getBoundingClientRect();
        let newX = x;
        let newY = y;
        
        if (x + rect.width > window.innerWidth) newX = window.innerWidth - rect.width - 5;
        if (y + rect.height > window.innerHeight) newY = window.innerHeight - rect.height - 5;
        
        this.menu.style.left = `${newX}px`;
        this.menu.style.top = `${newY}px`;
    },
    
    showDesktopMenu: function(x, y) {
        const canPaste = this.feState.clipboard && this.feState.clipboard.ids && this.feState.clipboard.ids.length > 0;
        
        this.menu.innerHTML = `
            <div class="fe-ctx-item" id="ctx-new-proj"><span>➕ New project</span></div>
            <div class="fe-ctx-item" id="ctx-new-folder"><span>📁 New folder</span></div>
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item fe-ctx-submenu-parent">
                <span>🔃 Sort by</span><span>▶</span>
                <div class="fe-ctx-submenu shadow-lg">
                    <div class="fe-ctx-item" data-sort="name">Name</div>
                    <div class="fe-ctx-item" data-sort="createdAt">Date Added</div>
                    <div class="fe-ctx-item" data-sort="updatedAt">Date Updated</div>
                    <div class="fe-ctx-item" data-sort="status">Status</div>
                </div>
            </div>
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item ${!canPaste ? 'disabled' : ''}" id="ctx-paste"><span>📋 Paste</span><span class="text-white-50">Ctrl+V</span></div>
            <div class="fe-ctx-item" id="ctx-refresh"><span>🔄 Refresh</span></div>
        `;
        
        this.positionMenu(x, y);
        
        this.menu.querySelector('#ctx-new-proj').onclick = () => {
            if(window.projectModal) window.projectModal.openNew(this.feState.currentFolderId);
        };
        this.menu.querySelector('#ctx-new-folder').onclick = () => {
            if(window.folderManager) window.folderManager.startCreateInline(this.grid);
        };
        this.menu.querySelectorAll('.fe-ctx-submenu .fe-ctx-item').forEach(el => {
            el.onclick = () => {
                this.feState.sortBy = el.getAttribute('data-sort');
                if(window.feRenderGrid) window.feRenderGrid();
            };
        });
        if (canPaste) {
            this.menu.querySelector('#ctx-paste').onclick = () => {
                if(window.projectManager) window.projectManager.paste(this.feState.currentFolderId);
            };
        }
        this.menu.querySelector('#ctx-refresh').onclick = () => {
            if(window.feRenderGrid) window.feRenderGrid();
        };
    },
    
    showFolderMenu: function(x, y, id) {
        const isDefault = (id === 'folder_default');
        this.menu.innerHTML = `
            <div class="fe-ctx-item fw-bold" id="ctx-open"><span>📂 Open</span></div>
            ${!isDefault ? `
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item" id="ctx-cut"><span>✂️ Cut</span><span class="text-white-50">Ctrl+X</span></div>
            <div class="fe-ctx-item" id="ctx-copy"><span>📋 Copy</span><span class="text-white-50">Ctrl+C</span></div>
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item" id="ctx-rename"><span>✏️ Rename</span><span class="text-white-50">F2</span></div>
            <div class="fe-ctx-item" id="ctx-props"><span>⚙️ Properties</span></div>
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item text-danger" id="ctx-delete"><span>🗑️ Delete</span><span class="text-white-50">Del</span></div>
            ` : `
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item" id="ctx-props"><span>⚙️ Properties</span></div>
            `}
        `;
        
        this.positionMenu(x, y);
        
        const selIds = Array.from(this.feState.selectedIds);
        
        this.menu.querySelector('#ctx-open').onclick = () => {
            if (window.feNavigateTo) window.feNavigateTo(id);
        };
        this.menu.querySelector('#ctx-props').onclick = () => {
            if(window.folderModal) window.folderModal.openEdit(id);
        };
        
        if (!isDefault) {
            this.menu.querySelector('#ctx-cut').onclick = () => {
                if(window.projectManager) window.projectManager.cut(selIds);
            };
            this.menu.querySelector('#ctx-copy').onclick = () => {
                if(window.projectManager) window.projectManager.copy(selIds);
            };
            this.menu.querySelector('#ctx-rename').onclick = () => {
                if(window.projectManager) window.projectManager.startRenameInline(id, this.grid);
            };
            this.menu.querySelector('#ctx-delete').onclick = () => {
                if(window.projectManager) window.projectManager.deleteItems(selIds);
            };
        }
    },
    
    showProjectMenu: function(x, y, id) {
        const data = window.portfolio_projects_data;
        const proj = data.projects.find(p => p.id === id);
        if (!proj) return;
        
        // Find other folders
        const otherFolders = data.folders.filter(f => f.id !== proj.folderId);
        let moveMenuHtml = '';
        if (otherFolders.length > 0) {
            moveMenuHtml = `
                <div class="fe-ctx-item fe-ctx-submenu-parent">
                    <span>📁 Move to folder</span><span>▶</span>
                    <div class="fe-ctx-submenu shadow-lg">
                        ${otherFolders.map(f => `<div class="fe-ctx-item" data-folder="${f.id}">${f.name}</div>`).join('')}
                    </div>
                </div>
            `;
        } else {
            moveMenuHtml = `<div class="fe-ctx-item disabled"><span>📁 Move to folder</span></div>`;
        }
        
        this.menu.innerHTML = `
            <div class="fe-ctx-item fw-bold" id="ctx-open"><span>🔗 Open</span></div>
            ${proj.demo ? `<div class="fe-ctx-item" id="ctx-demo"><span>🌐 Open demo</span></div>` : ''}
            ${proj.github ? `<div class="fe-ctx-item" id="ctx-gh"><span>📂 Open on GitHub</span></div>` : ''}
            ${proj.projectFile ? `<div class="fe-ctx-item" id="ctx-open-file"><span>📄 Open file</span></div><div class="fe-ctx-item text-danger" id="ctx-remove-file"><span>🗑️ Remove attachment</span></div>` : `<div class="fe-ctx-item" id="ctx-attach-file"><span>📎 Attach file</span></div>`}
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item" id="ctx-cut"><span>✂️ Cut</span><span class="text-white-50">Ctrl+X</span></div>
            <div class="fe-ctx-item" id="ctx-copy"><span>📋 Copy</span><span class="text-white-50">Ctrl+C</span></div>
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item" id="ctx-rename"><span>✏️ Rename</span><span class="text-white-50">F2</span></div>
            <div class="fe-ctx-item" id="ctx-props"><span>⚙️ Properties</span></div>
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item" id="ctx-feature"><span>⭐ ${proj.featured ? 'Unfeature' : 'Feature'}</span></div>
            ${moveMenuHtml}
            <div class="fe-ctx-separator"></div>
            <div class="fe-ctx-item text-danger" id="ctx-delete"><span>🗑️ Delete</span><span class="text-white-50">Del</span></div>
        `;
        
        this.positionMenu(x, y);
        
        const selIds = Array.from(this.feState.selectedIds);
        
        this.menu.querySelector('#ctx-open').onclick = () => {
            if(window.projectManager) window.projectManager.showDetail(id, this.winEl);
        };
        if(proj.demo) this.menu.querySelector('#ctx-demo').onclick = () => {
            try { const u = new URL(proj.demo); window.open(u.href, '_blank', 'noopener'); } catch (e) { console.warn('Invalid demo url'); }
        };
        if(proj.github) this.menu.querySelector('#ctx-gh').onclick = () => {
            try { const u = new URL(proj.github); window.open(u.href, '_blank', 'noopener'); } catch (e) { console.warn('Invalid github url'); }
        };
        if (proj.projectFile) {
            const openFileEl = this.menu.querySelector('#ctx-open-file');
            if (openFileEl) openFileEl.onclick = () => { if (window.projectManager) window.projectManager.openProjectFile(proj); };
            const removeEl = this.menu.querySelector('#ctx-remove-file');
            if (removeEl) removeEl.onclick = () => { if (window.projectManager) window.projectManager.removeProjectFile(id, this.winEl); };
        } else {
            const attachEl = this.menu.querySelector('#ctx-attach-file');
            if (attachEl) attachEl.onclick = () => { if (window.projectManager) window.projectManager.openProjectFilePrompt(id); };
        }
        
        this.menu.querySelector('#ctx-cut').onclick = () => {
            if(window.projectManager) window.projectManager.cut(selIds);
        };
        this.menu.querySelector('#ctx-copy').onclick = () => {
            if(window.projectManager) window.projectManager.copy(selIds);
        };
        this.menu.querySelector('#ctx-rename').onclick = () => {
            if(window.projectManager) window.projectManager.startRenameInline(id, this.grid);
        };
        this.menu.querySelector('#ctx-props').onclick = () => {
            if(window.projectModal) window.projectModal.openEdit(id);
        };
        this.menu.querySelector('#ctx-feature').onclick = () => {
            proj.featured = !proj.featured;
            window.projectStorage.saveProjects(data);
            if(window.feRenderGrid) window.feRenderGrid();
        };
        
        this.menu.querySelectorAll('.fe-ctx-submenu .fe-ctx-item').forEach(el => {
            el.onclick = () => {
                const targetFolderId = el.getAttribute('data-folder');
                if(window.projectManager) window.projectManager.moveProjects(selIds, targetFolderId);
            };
        });
        
        this.menu.querySelector('#ctx-delete').onclick = () => {
            if(window.projectManager) window.projectManager.deleteItems(selIds);
        };
    }
};
