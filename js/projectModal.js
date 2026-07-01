// js/projectModal.js

window.projectModal = {
    openNew: function(defaultFolderId = 'folder_default') {
        const defaultProj = {
            name: '',
            description: '',
            thumbnail: '',
            thumbnailType: 'emoji',
            thumbnailValue: '🌐',
            tech: [],
            category: 'Web',
            github: '',
            demo: '',
            status: 'completed',
            featured: false,
            folderId: defaultFolderId === 'root' ? 'folder_default' : defaultFolderId
        };
        this._renderModal(defaultProj, true);
    },

    openEdit: function(projectId) {
        const data = window.portfolio_projects_data;
        const proj = data.projects.find(p => p.id === projectId);
        if (!proj) return;
        // Deep copy
        this._renderModal(JSON.parse(JSON.stringify(proj)), false, projectId);
    },

    _renderModal: function(projData, isNew, projectId = null) {
        const data = window.portfolio_projects_data;
        const folders = data.folders;
        
        const modal = document.createElement('div');
        modal.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center z-max';
        modal.style.background = 'rgba(0,0,0,0.6)';
        modal.style.zIndex = '100000';
        
        modal.innerHTML = `
            <div class="win-glass shadow-lg rounded p-0 text-white d-flex flex-column win-panel-lg">
                <!-- Header -->
                    <div class="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center cursor-move" id="pm-header">
                    <h6 class="mb-0">${isNew ? '➕ New Project' : '✏️ Edit Project — ' + window.utils.escapeHtml(projData.name)}</h6>
                    <button class="btn btn-sm btn-link text-white text-decoration-none p-0 fs-5" id="pm-close">✕</button>
                </div>
                
                <!-- Body -->
                <div class="p-4 flex-grow-1 overflow-auto d-flex flex-column gap-3">
                    
                    <!-- Thumbnail -->
                    <div>
                        <label class="form-label text-white-50 small fw-bold mb-2">THUMBNAIL</label>
                        <div class="d-flex gap-3">
                            <div id="pm-thumb-preview" class="rounded d-flex justify-content-center align-items-center bg-dark border border-secondary project-thumb-preview">
                                    ${projData.thumbnailType === 'emoji' ? `<div class="display-3">${window.utils.escapeHtml(projData.thumbnailValue)}</div>` : `<img src="${window.utils.safeUrl(projData.thumbnail)}" class="w-100 h-100 project-thumb-lg">`} 
                                </div>
                            <div class="d-flex flex-column gap-2 justify-content-center">
                                <div class="d-flex gap-2">
                                    <button class="btn btn-sm btn-outline-light" id="pm-btn-upload">📤 Upload Image</button>
                                    <button class="btn btn-sm btn-outline-light" id="pm-btn-url">🔗 Image URL</button>
                                </div>
                                <button class="btn btn-sm btn-outline-light w-100" id="pm-btn-emoji">😀 Choose Emoji</button>
                                <input type="file" id="pm-file-input" class="d-none" accept="image/jpeg, image/png, image/webp, image/gif">
                            </div>
                        </div>
                    </div>

                    <!-- Name -->
                    <div>
                        <label class="form-label text-white-50 small fw-bold mb-1">PROJECT NAME *</label>
                        <input type="text" id="pm-name" class="form-control win-input text-white" value="${window.utils.escapeHtml(projData.name)}" placeholder="My Awesome Project">
                        <div class="text-danger small mt-1 d-none" id="pm-name-error">Project name is required</div>
                    </div>

                    <!-- Description -->
                    <div>
                        <label class="form-label text-white-50 small fw-bold mb-1">DESCRIPTION</label>
                        <div class="position-relative">
                            <textarea id="pm-desc" class="form-control win-input text-white" rows="3" maxlength="300">${window.utils.escapeHtml(projData.description)}</textarea>
                            <div class="position-absolute bottom-0 end-0 p-2 text-white-50 small" id="pm-desc-count">0 / 300</div>
                        </div>
                    </div>

                    <!-- Tech Stack -->
                    <div>
                        <label class="form-label text-white-50 small fw-bold mb-1">TECH STACK</label>
                        <div class="form-control win-input d-flex flex-wrap gap-1 p-1" id="pm-tech-container" style="cursor: text; min-height: 38px;">
                            <!-- Tags go here -->
                            <input type="text" id="pm-tech-input" class="border-0 text-white bg-transparent outline-none flex-grow-1" placeholder="+ Add tech">
                        </div>
                        <div class="position-relative">
                            <div id="pm-tech-suggestions" class="position-absolute w-100 win-glass shadow rounded d-none z-max flex-column" style="max-height: 150px; overflow-y: auto;"></div>
                        </div>
                    </div>

                    <!-- Category & Status -->
                    <div class="row g-3">
                        <div class="col-6">
                            <label class="form-label text-white-50 small fw-bold mb-1">CATEGORY</label>
                            <select id="pm-category" class="form-select win-input text-white">
                                <option value="Web">Web</option>
                                <option value="Mobile">Mobile</option>
                                <option value="Open Source">Open Source</option>
                                <option value="Design">Design</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div class="col-6">
                            <label class="form-label text-white-50 small fw-bold mb-1">STATUS</label>
                            <select id="pm-status" class="form-select win-input text-white">
                                <option value="completed">Completed</option>
                                <option value="in-progress">In Progress</option>
                                <option value="archived">Archived</option>
                            </select>
                        </div>
                    </div>

                    <!-- Links -->
                    <div>
                        <label class="form-label text-white-50 small fw-bold mb-1">GITHUB URL</label>
                        <div class="d-flex gap-2">
                            <input type="text" id="pm-github" class="form-control win-input text-white" value="${projData.github}" placeholder="https://github.com/..." style="flex:1;">
                            <button class="btn btn-sm btn-outline-light" id="pm-import-github">Import</button>
                        </div>
                        <div class="text-danger small mt-1 d-none" id="pm-gh-error">Must be a valid GitHub URL</div>

                        <div id="pm-gh-meta" class="mt-2 d-none">
                            <div class="small text-white-50">⭐ Stars: <span id="pm-gh-stars">0</span> • Updated: <span id="pm-gh-updated"></span></div>
                            <div id="pm-gh-readme" class="mt-2 win-glass p-2 rounded readme-preview"></div>
                        </div>
                    </div>
                    <div>
                        <label class="form-label text-white-50 small fw-bold mb-1">LIVE DEMO URL</label>
                        <input type="text" id="pm-demo" class="form-control win-input text-white" value="${projData.demo}" placeholder="https://...">
                        <div class="text-danger small mt-1 d-none" id="pm-demo-error">Must be a valid URL starting with https://</div>
                    </div>

                    <!-- Folder & Featured -->
                    <div class="mt-2">
                        <label class="form-label text-white-50 small fw-bold mb-1">SAVE TO FOLDER</label>
                        <select id="pm-folder" class="form-select win-input text-white mb-3">
                            ${folders.map(f => `<option value="${window.utils.escapeHtml(f.id)}">${window.utils.escapeHtml(f.name)}</option>`).join('')}
                        </select>
                        
                        <div class="form-check">
                            <input class="form-check-input" type="checkbox" id="pm-featured" ${projData.featured ? 'checked' : ''}>
                            <label class="form-check-label text-white" for="pm-featured">⭐ Feature this project (shows on desktop/home)</label>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="p-3 border-top border-secondary d-flex justify-content-between align-items-center bg-dim">
                    <div>
                        ${!isNew ? `<button class="btn btn-sm text-white px-3 btn-delete" id="pm-delete">🗑️ Delete Project</button>` : '<div></div>'}
                    </div>
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-light px-4" id="pm-cancel">Cancel</button>
                        <button class="btn btn-sm text-white px-4 btn-accent" id="pm-save" disabled>${isNew ? '➕ Add Project' : 'Save Changes'}</button>
                    </div>
                </div>
            </div>
            
            <!-- Emoji Picker Overlay (hidden) -->
            <div id="pm-emoji-picker" class="position-absolute d-none win-glass shadow-lg rounded p-3 z-max" style="background: rgba(32,32,32,0.98); border: 1px solid rgba(255,255,255,0.2);">
                <div class="d-flex flex-wrap gap-2" style="width: 260px;">
                    ${['🌐','💻','📱','🎮','🚀','🌟','🔧','🎨','📊','🔬','💡','🛠️','📦','🔑','✨','🗂️','🖥️','🖨️','⌨️','🖱️','📡','🔒','💾','🎯'].map(e => `<button class="btn btn-sm fs-4 p-1 border-0 pm-emoji-btn">${e}</button>`).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);

        // -- Initialization & State --
        const state = { ...projData };
        state.tech = [...projData.tech];

        // -- Elements --
        const btnSave = modal.querySelector('#pm-save');
        const inName = modal.querySelector('#pm-name');
        const nameError = modal.querySelector('#pm-name-error');
        const inDesc = modal.querySelector('#pm-desc');
        const descCount = modal.querySelector('#pm-desc-count');
        const inCat = modal.querySelector('#pm-category');
        const inStatus = modal.querySelector('#pm-status');
        const inGh = modal.querySelector('#pm-github');
        const ghError = modal.querySelector('#pm-gh-error');
        const inDemo = modal.querySelector('#pm-demo');
        const demoError = modal.querySelector('#pm-demo-error');
        const btnImportGh = modal.querySelector('#pm-import-github');
        const ghMeta = modal.querySelector('#pm-gh-meta');
        const ghStars = modal.querySelector('#pm-gh-stars');
        const ghUpdated = modal.querySelector('#pm-gh-updated');
        const ghReadme = modal.querySelector('#pm-gh-readme');
        const inFolder = modal.querySelector('#pm-folder');
        const inFeatured = modal.querySelector('#pm-featured');
        
        inCat.value = state.category;
        inStatus.value = state.status;
        inFolder.value = state.folderId;

        // -- Validation --
        const validate = () => {
            let valid = true;
            
            const n = inName.value.trim();
            if (!n || n.length < 2 || n.length > 60) {
                nameError.classList.remove('d-none');
                nameError.textContent = !n ? 'Project name is required' : 'Name must be 2-60 characters';
                valid = false;
            } else {
                nameError.classList.add('d-none');
            }
            
            const g = inGh.value.trim();
            if (g && !g.startsWith('https://github.com/')) {
                ghError.classList.remove('d-none');
                valid = false;
            } else {
                ghError.classList.add('d-none');
            }
            
            const d = inDemo.value.trim();
            if (d && !d.startsWith('https://')) {
                demoError.classList.remove('d-none');
                valid = false;
            } else {
                demoError.classList.add('d-none');
            }
            
            btnSave.disabled = !valid;
            return valid;
        };
        
        inName.addEventListener('input', validate);
        inGh.addEventListener('input', validate);
        inDemo.addEventListener('input', validate);
        validate(); // initial check

        // Description counter
        inDesc.addEventListener('input', () => {
            descCount.textContent = `${inDesc.value.length} / 300`;
        });
        inDesc.dispatchEvent(new Event('input'));

        // -- Tech Tags --
        const techContainer = modal.querySelector('#pm-tech-container');
        const techInput = modal.querySelector('#pm-tech-input');
        const techSuggestions = modal.querySelector('#pm-tech-suggestions');
        const suggestionsList = ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Vue', 'Angular', 'Svelte', 'Node.js', 'Express', 'Python', 'Django', 'Flask', 'PHP', 'Laravel', 'Ruby', 'Rails', 'Java', 'Spring', 'C#', '.NET', 'Go', 'Rust', 'Swift', 'Kotlin', 'Flutter', 'React Native', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Firebase', 'Supabase', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Git', 'Figma', 'Bootstrap', 'Tailwind', 'SASS', 'GraphQL', 'REST API'];

        const renderTags = () => {
            // remove existing tags
            techContainer.querySelectorAll('.pm-tag').forEach(el => el.remove());
            
            state.tech.forEach((t, i) => {
                const tag = document.createElement('div');
                tag.className = 'pm-tag badge bg-secondary d-flex align-items-center gap-1';
                tag.innerHTML = `${window.utils.escapeHtml(t)} <span class="cursor-pointer fw-bold text-white-50 ms-1 pm-tag-del" data-idx="${i}">✕</span>`;
                techContainer.insertBefore(tag, techInput);
            });
            
            techContainer.querySelectorAll('.pm-tag-del').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(e.currentTarget.getAttribute('data-idx'));
                    state.tech.splice(idx, 1);
                    renderTags();
                });
            });
        };
        renderTags();

        techContainer.addEventListener('click', () => techInput.focus());

        techInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                const val = techInput.value.trim();
                if (val && state.tech.length < 10 && val.length <= 20 && !state.tech.includes(val)) {
                    state.tech.push(val);
                    techInput.value = '';
                    renderTags();
                    techSuggestions.classList.add('d-none');
                }
            } else if (e.key === 'Backspace' && !techInput.value && state.tech.length > 0) {
                state.tech.pop();
                renderTags();
            }
        });

        techInput.addEventListener('input', () => {
            const val = techInput.value.trim().toLowerCase();
            if (!val) {
                techSuggestions.classList.add('d-none');
                return;
            }
            
            const matches = suggestionsList.filter(s => s.toLowerCase().includes(val) && !state.tech.includes(s));
                if (matches.length > 0) {
                techSuggestions.innerHTML = matches.map(m => {
                    const lower = m.toLowerCase();
                    const idx = lower.indexOf(val);
                    let html = window.utils.escapeHtml(m);
                    if (idx >= 0) {
                        const before = window.utils.escapeHtml(m.slice(0, idx));
                        const match = window.utils.escapeHtml(m.slice(idx, idx + val.length));
                        const after = window.utils.escapeHtml(m.slice(idx + val.length));
                        html = `${before}<strong>${match}</strong>${after}`;
                    }
                    return `<div class="p-2 cursor-pointer hover-bg text-white pm-sug-item">${html}</div>`;
                }).join('');
                
                techSuggestions.querySelectorAll('.pm-sug-item').forEach((item, i) => {
                    item.addEventListener('click', () => {
                        state.tech.push(matches[i]);
                        techInput.value = '';
                        renderTags();
                        techSuggestions.classList.add('d-none');
                    });
                });
                
                techSuggestions.classList.remove('d-none');
            } else {
                techSuggestions.classList.add('d-none');
            }
        });
        
        // Hide suggestions on outside click
        document.addEventListener('click', (e) => {
            if (!techContainer.contains(e.target) && !techSuggestions.contains(e.target)) {
                techSuggestions.classList.add('d-none');
            }
        });

        // -- Import from GitHub --
        if (btnImportGh) {
            btnImportGh.addEventListener('click', async () => {
                const url = inGh.value.trim();
                if (!url) {
                    if(window.showToast) window.showToast({icon:'⚠️', title:'No URL', message:'Paste a GitHub repository URL first.'});
                    return;
                }

                btnImportGh.disabled = true;
                const originalLabel = btnImportGh.textContent;
                btnImportGh.textContent = 'Importing…';
                try {
                    if (!window.projectManager || !window.projectManager.fetchGithubRepo) throw new Error('Import helper not available');
                    const info = await window.projectManager.fetchGithubRepo(url);

                    if (info) {
                        if (!inName.value) inName.value = info.name || '';
                        if (!inDesc.value) inDesc.value = info.description || '';

                        if ((!state.tech || state.tech.length === 0) && info.languages && info.languages.length > 0) {
                            state.tech = info.languages.slice(0, 6);
                            renderTags();
                        }

                        state._importedGithub = info;
                        ghMeta.classList.remove('d-none');
                        ghStars.textContent = info.stars || 0;
                        ghUpdated.textContent = info.updatedAt ? new Date(info.updatedAt).toLocaleString() : '';
                        ghReadme.innerHTML = (window.utils && window.utils.sanitizeHtml) ? window.utils.sanitizeHtml(info.readmeHtml || '<div class="small text-white-50">No README available</div>') : (info.readmeHtml || '<div class="small text-white-50">No README available</div>');
                        validate();
                        if(window.showToast) window.showToast({icon:'✅', title:'Imported', message:'Repository data fetched'});
                    }
                } catch (err) {
                    if(window.showToast) window.showToast({icon:'❌', title:'Import failed', message: err.message || 'Could not import from GitHub.'});
                } finally {
                    btnImportGh.disabled = false;
                    btnImportGh.textContent = originalLabel;
                }
            });

            inGh.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    btnImportGh.click();
                }
            });
        }

        // -- Thumbnail --
        const thumbPreview = modal.querySelector('#pm-thumb-preview');
        const btnUpload = modal.querySelector('#pm-btn-upload');
        const fileInput = modal.querySelector('#pm-file-input');
        const btnUrl = modal.querySelector('#pm-btn-url');
        const btnEmoji = modal.querySelector('#pm-btn-emoji');
        const emojiPicker = modal.querySelector('#pm-emoji-picker');

        const updateThumbPreview = () => {
            if (state.thumbnailType === 'emoji') {
                thumbPreview.innerHTML = `<div class="display-3">${window.utils.escapeHtml(state.thumbnailValue)}</div>`;
            } else {
                const src = window.utils.safeUrl(state.thumbnail) || '';
                thumbPreview.innerHTML = `<img src="${src}" class="w-100 h-100" style="object-fit: cover;">`;
            }
        };

        btnUpload.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (file.size > 2 * 1024 * 1024) {
                if(window.showToast) window.showToast({icon:'⚠️', title:'File too large', message:'Maximum 2MB allowed.'});
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => {
                state.thumbnailType = 'base64';
                state.thumbnail = ev.target.result;
                updateThumbPreview();
            };
            reader.readAsDataURL(file);
        });

        btnUrl.addEventListener('click', () => {
            const url = prompt('Enter image URL:');
            if (url) {
                const img = new Image();
                img.onload = () => {
                    state.thumbnailType = 'url';
                    state.thumbnail = url;
                    updateThumbPreview();
                };
                img.onerror = () => {
                    if(window.showToast) window.showToast({icon:'❌', title:'Error', message:'Could not load image from that URL.'});
                };
                img.src = url;
            }
        });

        btnEmoji.addEventListener('click', (e) => {
            const rect = btnEmoji.getBoundingClientRect();
            emojiPicker.style.top = `${rect.bottom + 5}px`;
            emojiPicker.style.left = `${rect.left}px`;
            emojiPicker.classList.toggle('d-none');
        });

        emojiPicker.querySelectorAll('.pm-emoji-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                state.thumbnailType = 'emoji';
                state.thumbnailValue = e.target.textContent;
                updateThumbPreview();
                emojiPicker.classList.add('d-none');
            });
        });

        // -- Actions --
        const close = () => modal.remove();
        modal.querySelector('#pm-close').addEventListener('click', close);
        modal.querySelector('#pm-cancel').addEventListener('click', close);
        
        const delBtn = modal.querySelector('#pm-delete');
        if (delBtn) {
            delBtn.addEventListener('click', () => {
                if(window.projectManager) window.projectManager.deleteItems([projectId]);
                close();
            });
        }

        btnSave.addEventListener('click', () => {
            if (!validate()) return;
            
            state.name = inName.value.trim();
            state.description = inDesc.value.trim();
            state.category = inCat.value;
            state.status = inStatus.value;
            state.github = inGh.value.trim();
            state.demo = inDemo.value.trim();
            state.folderId = inFolder.value;
            state.featured = inFeatured.checked;
            if (state._importedGithub) {
                state.githubMeta = state._importedGithub;
                delete state._importedGithub;
            }
            
            if (isNew) {
                state.id = window.projectStorage.generateId('proj');
                state.createdAt = Date.now();
                state.updatedAt = Date.now();
                
                data.projects.push(state);
                const targetFolder = data.folders.find(f => f.id === state.folderId);
                if (targetFolder) targetFolder.projectIds.push(state.id);
                
                window.projectStorage.saveProjects(data);
                if(window.showToast) window.showToast({icon: '✅', title: 'Project added', message: state.name});
                
                // Auto select
                if (window.FE_STATE && window.FE_STATE.currentFolderId === state.folderId) {
                    window.FE_STATE.selectedIds.clear();
                    window.FE_STATE.selectedIds.add(state.id);
                }
            } else {
                state.updatedAt = Date.now();
                const idx = data.projects.findIndex(p => p.id === projectId);
                if (idx > -1) {
                    // Check if moved to different folder
                    const oldProj = data.projects[idx];
                    if (oldProj.folderId !== state.folderId) {
                        const oldFolder = data.folders.find(f => f.id === oldProj.folderId);
                        if (oldFolder) oldFolder.projectIds = oldFolder.projectIds.filter(id => id !== projectId);
                        
                        const targetFolder = data.folders.find(f => f.id === state.folderId);
                        if (targetFolder) targetFolder.projectIds.push(projectId);
                    }
                    data.projects[idx] = state;
                }
                
                window.projectStorage.saveProjects(data);
                if(window.showToast) window.showToast({icon: '✅', title: 'Changes saved', message: state.name});
            }
            
            if(window.feRenderGrid) window.feRenderGrid();
            close();
        });

        // -- Drag titlebar --
        const titlebar = modal.querySelector('#pm-header');
        let isDragging = false;
        let startX, startY;
        
        titlebar.addEventListener('mousedown', (e) => {
            if(e.target.closest('button')) return;
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
        });
        
        document.addEventListener('mousemove', (e) => {
            if(!isDragging) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;
            startX = e.clientX;
            startY = e.clientY;
            
            const winEl = titlebar.parentElement;
            // Handle translate logic
            const transform = winEl.style.transform;
            let currentX = 0, currentY = 0;
            if (transform.includes('translate')) {
                 const match = transform.match(/translate\(([^px]+)px,\s*([^px]+)px\)/);
                 if (match) {
                     currentX = parseFloat(match[1]);
                     currentY = parseFloat(match[2]);
                 }
            }
            winEl.style.transform = `translate(${currentX + dx}px, ${currentY + dy}px)`;
        });
        
        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
    }
};
