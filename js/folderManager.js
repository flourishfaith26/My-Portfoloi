// js/folderManager.js

window.folderManager = {
    startCreateInline: function(grid) {
        if (!window.FE_STATE || window.FE_STATE.currentFolderId !== 'root') {
            if(window.showToast) window.showToast({icon:'ℹ️', title:'Notice', message:'Folders can only be created in the root view for now.'});
            window.feNavigateTo('root');
            return;
        }

        const card = document.createElement('div');
        card.className = 'fe-card';
        card.style.transform = 'scale(0.9)';
        card.style.opacity = '0';
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = 'New folder';
        input.className = 'inline-edit-input mt-2';
        
        card.innerHTML = `
            <div class="fe-card-icon">📁</div>
        `;
        card.appendChild(input);
        
        grid.insertBefore(card, grid.firstChild);
        
        // Animate in
        requestAnimationFrame(() => {
            card.style.transform = 'scale(1)';
            card.style.opacity = '1';
        });
        
        input.focus();
        input.select();
        
        const finish = (save) => {
            if (save) {
                const name = input.value.trim();
                if (name) {
                    const data = window.portfolio_projects_data;
                    if (data.folders.find(f => f.name.toLowerCase() === name.toLowerCase())) {
                        if(window.showToast) window.showToast({icon:'⚠️', title:'Duplicate', message:'Folder name already exists.'});
                        card.remove();
                        return;
                    }
                    
                    const newId = window.projectStorage.generateId('folder');
                    data.folders.push({
                        id: newId,
                        name: name,
                        icon: '📁',
                        color: '#0078D4',
                        createdAt: Date.now(),
                        projectIds: []
                    });
                    window.projectStorage.saveProjects(data);
                    
                    if(window.feRenderGrid) window.feRenderGrid();
                    if(window.showToast) window.showToast({icon: '📁', title: 'Folder created', message: name});
                } else {
                    card.remove();
                }
            } else {
                card.remove();
            }
        };
        
        input.addEventListener('blur', () => finish(true));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                finish(true);
            }
            if (e.key === 'Escape') finish(false);
        });
    }
};

// js/folderModal.js
window.folderModal = {
    openEdit: function(folderId, isNew = false) {
        const data = window.portfolio_projects_data;
        const folder = data.folders.find(f => f.id === folderId);
        if (!folder) return;
        
        const modal = document.createElement('div');
        modal.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center z-max';
        modal.style.background = 'rgba(0,0,0,0.6)';
        modal.style.zIndex = '100000';
        
        const icons = ['📁','📂','💼','🚀','🌐','💡','🔧','🎨','📱','🖥️','🎮','📊','🔬','✨','🛠️','📦','🔑','🌟','💻','🗂️'];
        const colors = ['#0078D4','#8A2BE2','#28A745','#D13438','#FFC107','#1A1A1A','#8B4513'];
        
        modal.innerHTML = `
            <div class="win-glass shadow-lg rounded p-0 text-white" style="width: 450px; background: rgba(32,32,32,0.95); border: 1px solid rgba(255,255,255,0.1);">
                <div class="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center">
                    <h6 class="mb-0">${isNew ? '📁 Customize Folder' : '✏️ Edit Folder'}</h6>
                    <button class="btn btn-sm btn-link text-white text-decoration-none p-0 fs-5" id="fm-close">✕</button>
                </div>
                <div class="p-4 d-flex flex-column gap-4">
                    <div>
                        <label class="form-label text-white-50 small mb-1">Name</label>
                        <input type="text" id="fm-name" class="form-control win-input" value="${folder.name}">
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-2">Icon</label>
                        <div class="d-flex flex-wrap gap-2" id="fm-icons">
                            ${icons.map(ic => `<button class="btn btn-sm fs-5 p-1 fm-icon-btn ${ic === folder.icon ? 'border-primary bg-primary bg-opacity-25' : 'border-0'}" style="width: 40px; height: 40px;" data-icon="${ic}">${ic}</button>`).join('')}
                        </div>
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-2">Color</label>
                        <div class="d-flex flex-wrap gap-2" id="fm-colors">
                            ${colors.map(c => `<div class="fm-color-btn rounded-circle cursor-pointer ${c === folder.color ? 'border border-2 border-white' : ''}" style="width: 30px; height: 30px; background: ${c};" data-color="${c}"></div>`).join('')}
                        </div>
                    </div>
                </div>
                <div class="p-3 border-top border-secondary d-flex justify-content-end gap-2" style="background: rgba(0,0,0,0.2);">
                    <button class="btn btn-sm btn-outline-light px-4" id="fm-cancel">Cancel</button>
                    <button class="btn btn-sm text-white px-4" id="fm-save" style="background-color: var(--win-accent);">${isNew ? 'Create Folder' : 'Save Changes'}</button>
                </div>
            </div>
            <style>
                .fm-icon-btn { transition: all 0.2s; }
                .fm-icon-btn:hover { background: rgba(255,255,255,0.1); }
                .fm-color-btn { transition: transform 0.1s; }
                .fm-color-btn:hover { transform: scale(1.1); }
            </style>
        `;
        
        document.body.appendChild(modal);
        
        let selectedIcon = folder.icon;
        let selectedColor = folder.color;
        
        modal.querySelectorAll('.fm-icon-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                modal.querySelectorAll('.fm-icon-btn').forEach(b => b.className = 'btn btn-sm fs-5 p-1 fm-icon-btn border-0');
                e.currentTarget.className = 'btn btn-sm fs-5 p-1 fm-icon-btn border-primary bg-primary bg-opacity-25';
                selectedIcon = e.currentTarget.getAttribute('data-icon');
            });
        });
        
        modal.querySelectorAll('.fm-color-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                modal.querySelectorAll('.fm-color-btn').forEach(b => b.className = 'fm-color-btn rounded-circle cursor-pointer');
                e.currentTarget.className = 'fm-color-btn rounded-circle cursor-pointer border border-2 border-white';
                selectedColor = e.currentTarget.getAttribute('data-color');
            });
        });
        
        const close = () => modal.remove();
        
        modal.querySelector('#fm-close').onclick = close;
        modal.querySelector('#fm-cancel').onclick = close;
        
        modal.querySelector('#fm-save').onclick = () => {
            const newName = modal.querySelector('#fm-name').value.trim();
            if(!newName) return;
            
            // Check duplicate
            const exists = data.folders.find(f => f.name.toLowerCase() === newName.toLowerCase() && f.id !== folderId);
            if (exists) {
                if(window.showToast) window.showToast({icon:'⚠️', title:'Duplicate', message:'Folder name already exists.'});
                return;
            }
            
            folder.name = newName;
            folder.icon = selectedIcon;
            folder.color = selectedColor;
            
            window.projectStorage.saveProjects(data);
            if(window.feRenderGrid) window.feRenderGrid();
            
            if(window.showToast) window.showToast({icon: folder.icon, title: isNew ? 'Folder created' : 'Changes saved', message: folder.name});
            
            close();
        };
    }
};
