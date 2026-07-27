// js/projectManager.js

window.projectManager = {
    deleteItems: function(ids) {
        if (!ids || ids.length === 0) return;
        
        const data = window.portfolio_projects_data;
        const count = ids.length;
        
        let isFolderWithProjects = false;
        let folderWithProjectsName = '';
        let projectsInFolderCount = 0;
        
        if (count === 1 && ids[0].startsWith('folder_')) {
            const folder = data.folders.find(f => f.id === ids[0]);
            if (folder && folder.projectIds.length > 0) {
                isFolderWithProjects = true;
                folderWithProjectsName = folder.name;
                projectsInFolderCount = folder.projectIds.length;
            }
        }
        
        const msg = isFolderWithProjects ? `Delete "${folderWithProjectsName}"?` : (count === 1 ? `Delete "${data.projects.find(p=>p.id===ids[0])?.name || data.folders.find(f=>f.id===ids[0])?.name}"?` : `Delete ${count} items?`);
        
        let detailMsgHtml = '';
        if (isFolderWithProjects) {
            detailMsgHtml = `
                <div class="mb-3">This folder contains ${projectsInFolderCount} projects. Choose what to do:</div>
                <div class="form-check mb-2">
                    <input class="form-check-input" type="radio" name="folderDeleteAction" id="fda-move" value="move">
                    <label class="form-check-label" for="fda-move">Move projects to "All Projects" folder</label>
                </div>
                <div class="form-check mb-3">
                    <input class="form-check-input" type="radio" name="folderDeleteAction" id="fda-delete" value="delete" checked>
                    <label class="form-check-label" for="fda-delete">Delete folder AND all projects inside</label>
                </div>
                <div class="text-warning small">⚠️ Deleting all projects cannot be undone.</div>
            `;
        } else {
            detailMsgHtml = count === 1 ? 'This item will be permanently removed. This action cannot be undone.' : 'These items will be permanently removed. This action cannot be undone.';
        }
        
        // Custom Win11 Dialog
        const dialog = document.createElement('div');
        dialog.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center z-max';
        dialog.style.background = 'rgba(0,0,0,0.5)';
        dialog.style.zIndex = '99999';
        dialog.innerHTML = `
            <div class="win-glass shadow-lg rounded p-0 text-white win-panel-md">
                <div class="p-3 border-bottom border-secondary d-flex align-items-center gap-2">
                    <span class="fs-5 text-danger">🗑️</span>
                    <h6 class="mb-0">${msg}</h6>
                </div>
                <div class="p-4 text-white-50 small" id="delete-details">
                    ${detailMsgHtml}
                </div>
                <div class="p-3 border-top border-secondary d-flex justify-content-end gap-2 bg-dim">
                    <button class="btn btn-sm btn-outline-light px-4" id="btn-cancel">Cancel</button>
                    <button class="btn btn-sm text-white px-4 btn-delete" id="btn-confirm">🗑️ Delete</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(dialog);
        
        const btnCancel = dialog.querySelector('#btn-cancel');
        const btnConfirm = dialog.querySelector('#btn-confirm');
        
        btnConfirm.focus();
        
        const close = () => dialog.remove();
        
        btnCancel.addEventListener('click', close);
        dialog.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') close();
        });
        
        btnConfirm.addEventListener('click', () => {
            let action = 'delete';
            if (isFolderWithProjects) {
                const checked = dialog.querySelector('input[name="folderDeleteAction"]:checked');
                if (checked) action = checked.value;
            }
            
            // Perform delete
            const backup = JSON.stringify(data); // for undo
            
            ids.forEach(id => {
                // Find and remove from DOM with animation
                const card = document.querySelector(`.fe-card[data-id="${id}"]`);
                if (card) {
                    card.style.transform = 'scale(0.9)';
                    card.style.opacity = '0';
                    setTimeout(() => card.remove(), 200);
                }
                
                if (id.startsWith('proj_')) {
                    const idx = data.projects.findIndex(p => p.id === id);
                    if (idx > -1) {
                        const proj = data.projects[idx];
                        // remove from folder
                        const folder = data.folders.find(f => f.id === proj.folderId);
                        if (folder) folder.projectIds = folder.projectIds.filter(pid => pid !== id);
                        data.projects.splice(idx, 1);
                    }
                } else if (id.startsWith('folder_')) {
                    const idx = data.folders.findIndex(f => f.id === id);
                    if (idx > -1) {
                        const folder = data.folders[idx];
                        
                        if (action === 'move') {
                            const defaultFolder = data.folders.find(f => f.id === 'folder_default') || data.folders[0];
                            if (defaultFolder && defaultFolder.id !== folder.id) {
                                folder.projectIds.forEach(pid => {
                                    const proj = data.projects.find(p => p.id === pid);
                                    if (proj) {
                                        proj.folderId = defaultFolder.id;
                                        defaultFolder.projectIds.push(pid);
                                    }
                                });
                            }
                        } else {
                            // Cascade delete projects
                            folder.projectIds.forEach(pid => {
                                const pIdx = data.projects.findIndex(p => p.id === pid);
                                if(pIdx > -1) data.projects.splice(pIdx, 1);
                            });
                        }
                        
                        data.folders.splice(idx, 1);
                    }
                }
            });
            
            window.projectStorage.saveProjects(data);
            window.portfolio_projects_data = data;
            
            // Unselect
            if(window.feRenderGrid) {
                // Need to clear selectedIds
                setTimeout(() => {
                    // It's handled by feRenderGrid recreating the DOM but we need to reset the set.
                    // Instead of exposing the set directly, we'll just trigger render.
                    // selectedIds might still have them, but they won't render.
                    window.feRenderGrid();
                }, 200);
            }
            
            close();
            
            // Show Undo Toast
            this.showUndoToast(count, backup);
        });
    },
    
    showUndoToast: function(count, backupJson) {
        if (!window.showToast) return;
        const toastContainer = document.getElementById('toast-container');
        if (!toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = 'win-toast p-3 mb-2 d-flex align-items-center gap-3 show';
        toast.innerHTML = `
            <div class="fs-4">🗑️</div>
            <div class="flex-grow-1">
                <div class="fw-bold">${count} item(s) deleted</div>
            </div>
            <button class="btn btn-sm btn-outline-light" id="btn-undo">Undo</button>
        `;
        toastContainer.appendChild(toast);
        
        let timeout = setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 5000);
        
        toast.querySelector('#btn-undo').addEventListener('click', () => {
            clearTimeout(timeout);
            const data = JSON.parse(backupJson);
            window.projectStorage.saveProjects(data);
            window.portfolio_projects_data = data;
            if(window.feRenderGrid) window.feRenderGrid();
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
            
            // Show restored toast
            window.showToast({icon: '↩️', title: 'Restored', message: `Restored ${count} item(s)`});
        });
    },

    copy: function(ids) {
        if(window.FE_STATE) {
            window.FE_STATE.clipboard = { type: 'copy', ids };
            window.feRenderGrid(); // to update visual states if needed
            window.showToast({icon: '📋', title: 'Copied', message: `${ids.length} item(s) copied`});
        }
    },

    cut: function(ids) {
        if(window.FE_STATE) {
            window.FE_STATE.clipboard = { type: 'cut', ids };
            window.feRenderGrid();
            window.showToast({icon: '✂️', title: 'Cut', message: `${ids.length} item(s) cut`});
        }
    },

    paste: function(targetFolderId) {
        if(!window.FE_STATE || !window.FE_STATE.clipboard) return;
        
        const { type, ids } = window.FE_STATE.clipboard;
        const data = window.portfolio_projects_data;
        const targetFolder = data.folders.find(f => f.id === targetFolderId);
        
        if (!targetFolder && targetFolderId !== 'root') return;
        
        let pastedCount = 0;
        
        ids.forEach(id => {
            if (id.startsWith('proj_')) {
                const proj = data.projects.find(p => p.id === id);
                if (!proj) return;
                
                if (type === 'cut') {
                    // Remove from old folder
                    const oldFolder = data.folders.find(f => f.id === proj.folderId);
                    if (oldFolder) oldFolder.projectIds = oldFolder.projectIds.filter(pid => pid !== id);
                    
                    // Add to new
                    proj.folderId = targetFolderId;
                    if(targetFolder) targetFolder.projectIds.push(id);
                    pastedCount++;
                } else if (type === 'copy') {
                    // Create copy
                    const newProj = JSON.parse(JSON.stringify(proj));
                    newProj.id = window.projectStorage.generateId('proj');
                    newProj.name = `${newProj.name} (copy)`;
                    newProj.folderId = targetFolderId;
                    newProj.createdAt = Date.now();
                    newProj.updatedAt = Date.now();
                    
                    data.projects.push(newProj);
                    if(targetFolder) targetFolder.projectIds.push(newProj.id);
                    pastedCount++;
                }
            } else if (id.startsWith('folder_')) {
                // Folder logic (only allow if targetFolderId === 'root', folders can't be in folders based on current schema)
                if (targetFolderId === 'root') {
                     // Can't move folder to root if it's already in root. Copy is allowed.
                     if (type === 'copy') {
                         const folder = data.folders.find(f => f.id === id);
                         if(folder) {
                             const newFolder = JSON.parse(JSON.stringify(folder));
                             newFolder.id = window.projectStorage.generateId('folder');
                             newFolder.name = `${newFolder.name} (copy)`;
                             newFolder.projectIds = []; // Don't deep copy projects for simplicity
                             newFolder.createdAt = Date.now();
                             data.folders.push(newFolder);
                             pastedCount++;
                         }
                     }
                }
            }
        });
        
        if (pastedCount > 0) {
            window.projectStorage.saveProjects(data);
            if (type === 'cut') window.FE_STATE.clipboard = null;
            if (window.feRenderGrid) window.feRenderGrid();
            window.showToast({icon: '📋', title: 'Pasted', message: `${pastedCount} item(s) pasted`});
        }
    },

    moveProjects: function(projectIds, targetFolderId) {
        const data = window.portfolio_projects_data;
        const targetFolder = data.folders.find(f => f.id === targetFolderId);
        if (!targetFolder) return;

        let moved = 0;
        projectIds.forEach(id => {
            const proj = data.projects.find(p => p.id === id);
            if (proj && proj.folderId !== targetFolderId) {
                // Remove from old
                const oldFolder = data.folders.find(f => f.id === proj.folderId);
                if (oldFolder) oldFolder.projectIds = oldFolder.projectIds.filter(pid => pid !== id);
                
                // Add to new
                proj.folderId = targetFolderId;
                targetFolder.projectIds.push(id);
                moved++;
            }
        });

        if (moved > 0) {
            window.projectStorage.saveProjects(data);
            if (window.feRenderGrid) window.feRenderGrid();
            window.showToast({icon: '📁', title: 'Moved', message: `Moved ${moved} project(s)`});
        }
    },

    startRenameInline: function(id, grid) {
        const card = grid.querySelector(`.fe-card[data-id="${id}"]`);
        if (!card) return;
        
        const nameEl = card.querySelector('.fe-card-name');
        const oldName = nameEl.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = oldName;
        input.className = 'inline-edit-input';
        
        nameEl.innerHTML = '';
        nameEl.appendChild(input);
        input.focus();
        input.select();
        
        const finish = (save) => {
            if (save) {
                const newName = input.value.trim();
                if (newName && newName !== oldName) {
                    const data = window.portfolio_projects_data;
                    const item = id.startsWith('proj_') ? data.projects.find(p => p.id === id) : data.folders.find(f => f.id === id);
                    if (item) {
                        item.name = newName;
                        if(id.startsWith('proj_')) item.updatedAt = Date.now();
                        window.projectStorage.saveProjects(data);
                    }
                }
            }
            if (window.feRenderGrid) window.feRenderGrid();
        };
        
        input.addEventListener('blur', () => finish(true));
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') finish(true);
            if (e.key === 'Escape') finish(false);
        });
    },

    showDetail: function(id, winEl) {
        const data = window.portfolio_projects_data;
        const p = data.projects.find(x => x.id === id);
        if (!p) return;
        
        const panel = winEl.querySelector('#fe-detail-panel');
        const content = winEl.querySelector('#fe-detail-content');
        
        const readmeHtml = p.githubMeta && p.githubMeta.readmeHtml ? p.githubMeta.readmeHtml : '';

        const safeName = window.utils.escapeHtml(p.name);
        const safeCategory = window.utils.escapeHtml(p.category);
        const safeStatus = window.utils.escapeHtml(p.status || 'No status');
        const safeDesc = window.utils.escapeHtml(p.description || 'No description provided.');
        
        content.innerHTML = `
            <div class="project-details-grid container-fluid p-0">
                <div class="row g-4">
                    <!-- Left Column: Media & Stats -->
                    <div class="col-lg-5">
                        <div class="project-img-container mb-3">
                            ${p.thumbnailType === 'emoji' ? 
                              `<div class="project-emoji-display">${window.utils.escapeHtml(p.thumbnailValue)}</div>` : 
                              `<img src="${window.utils.escapeHtml(p.thumbnail)}" alt="${safeName}">`
                            }
                        </div>
                        
                        <div class="project-stats-card d-flex flex-column gap-2 mb-3">
                            <div class="d-flex align-items-center justify-content-between">
                                <span class="text-white-50 small">Category</span>
                                <span class="badge project-stats-badge badge-category px-2 py-1">${safeCategory}</span>
                            </div>
                            <div class="d-flex align-items-center justify-content-between border-top border-secondary pt-2">
                                <span class="text-white-50 small">Status</span>
                                <span class="badge project-stats-badge badge-status-${(p.status || 'default').toLowerCase()} px-2 py-1">${safeStatus}</span>
                            </div>
                            ${p.githubMeta ? `
                            <div class="d-flex align-items-center justify-content-between border-top border-secondary pt-2">
                                <span class="text-white-50 small">GitHub Stars</span>
                                <span class="text-warning small"><i class="bi bi-star-fill me-1"></i>${p.githubMeta.stars || 0}</span>
                            </div>
                            <div class="d-flex align-items-center justify-content-between border-top border-secondary pt-2">
                                <span class="text-white-50 small">Last Updated</span>
                                <span class="text-white-50 small text-end">${p.githubMeta.updatedAt ? new Date(p.githubMeta.updatedAt).toLocaleDateString() : ''}</span>
                            </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Right Column: Info & Action Buttons -->
                    <div class="col-lg-7 d-flex flex-column">
                        <h2 class="h3 fw-bold text-white mb-2">${safeName}</h2>
                        
                        <div class="mb-4 d-flex flex-wrap gap-2">
                            ${p.tech.map(t => `<span class="project-badge-pill">${window.utils.escapeHtml(t)}</span>`).join('')}
                        </div>

                        <div class="text-white-50 mb-4" style="line-height: 1.6; font-size: 1rem;">
                            ${safeDesc}
                        </div>

                        <!-- Action Buttons -->
                        <div class="d-flex flex-wrap gap-2 mt-auto pt-3 border-top border-secondary">
                            ${p.github ? `
                            <a href="${window.utils.escapeHtml(p.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary d-flex align-items-center justify-content-center gap-2 px-4 py-2 flex-grow-1" style="border-radius: 8px; font-weight: 500;">
                                <i class="bi bi-github"></i> GitHub
                            </a>` : ''}
                            ${p.demo ? `
                            <a href="${window.utils.escapeHtml(p.demo)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light d-flex align-items-center justify-content-center gap-2 px-4 py-2 flex-grow-1" style="border-radius: 8px; font-weight: 500;">
                                <i class="bi bi-box-arrow-up-right"></i> Live Demo
                            </a>` : ''}
                            <button class="btn btn-outline-info d-flex align-items-center justify-content-center gap-2 px-4 py-2 flex-grow-1 fe-detail-linkedin" style="border-radius: 8px; font-weight: 500;">
                                <i class="bi bi-linkedin"></i> Share to LinkedIn
                            </button>
                            ${p.projectFile ? `
                            <button class="btn btn-outline-light d-flex align-items-center justify-content-center gap-2 px-3 py-2" id="fe-detail-openfile" style="border-radius: 8px;">
                                <i class="bi bi-file-earmark-text"></i> Open File
                            </button>
                            <button class="btn btn-outline-danger d-flex align-items-center justify-content-center gap-2 px-3 py-2" id="fe-detail-removefile" style="border-radius: 8px;">
                                Remove
                            </button>` : ''}
                        </div>
                    </div>
                </div>

                <!-- Full Width Readme Area -->
                ${readmeHtml ? `
                <div class="project-readme-container mt-4">
                    <div class="readme-title-bar d-flex align-items-center gap-2">
                        <i class="bi bi-file-earmark-code"></i> README.md
                    </div>
                    <div class="readme-content-preview readme-preview">
                        ${readmeHtml}
                    </div>
                </div>
                ` : ''}
            </div>
        `;
        
        // Setup Tab switching UI details
        const tabDetails = winEl.querySelector('#fe-tab-details');
        const tabTitle = winEl.querySelector('#fe-tab-details-title');
        
        if (tabDetails && tabTitle) {
            tabTitle.textContent = p.name;
            tabDetails.style.display = 'flex';
            if (winEl.switchExplorerTab) {
                winEl.switchExplorerTab('details');
            }
        }
        
        // Setup button handlers
        winEl.querySelector('#fe-detail-back').onclick = () => {
            if (winEl.switchExplorerTab) {
                winEl.switchExplorerTab('grid');
            } else {
                panel.style.transform = 'translateX(100%)';
            }
        };
        winEl.querySelector('#fe-detail-edit').onclick = () => {
            if(window.projectModal) window.projectModal.openEdit(id);
        };
        
        const openFileBtn = winEl.querySelector('#fe-detail-openfile');
        if (openFileBtn) openFileBtn.addEventListener('click', () => this.openProjectFile(p));
        const removeFileBtn = winEl.querySelector('#fe-detail-removefile');
        if (removeFileBtn) removeFileBtn.addEventListener('click', () => {
            this.removeProjectFile(p.id, winEl);
        });
        
        const linkedinBtn = winEl.querySelector('.fe-detail-linkedin');
        if (linkedinBtn) {
            linkedinBtn.addEventListener('click', () => {
                if (window.openLinkedInShareApp) {
                    window.openLinkedInShareApp(p);
                } else {
                    if (window.showToast) {
                        window.showToast({ icon: '⚠️', title: 'LinkedIn Assistant', message: 'LinkedIn Sharing Assistant is not fully loaded yet.' });
                    }
                }
            });
        }
        
        winEl.querySelector('#fe-detail-delete').onclick = () => {
            this.deleteItems([id]);
            if (winEl.switchExplorerTab) {
                winEl.switchExplorerTab('grid');
                if (tabDetails) tabDetails.style.display = 'none';
            } else {
                panel.style.transform = 'translateX(100%)';
            }
        };
    }
,

    // Fetch GitHub repository metadata (name, description, languages, stars, updated, README HTML)
    fetchGithubRepo: async function(githubUrl) {
        const parsed = this._parseGithubUrl(githubUrl);
        if (!parsed) throw new Error('Invalid GitHub URL');
        const { owner, repo } = parsed;

        const base = `https://api.github.com/repos/${owner}/${repo}`;
        const headers = { 'Accept': 'application/vnd.github.v3+json' };

        // Repo info
        const repoResp = await fetch(base, { headers });
        if (!repoResp.ok) {
            throw new Error('Repository not found or GitHub API rate limited');
        }
        const repoJson = await repoResp.json();

        // Languages
        let languages = [];
        try {
            const langResp = await fetch(`${base}/languages`, { headers });
            if (langResp.ok) {
                const langJson = await langResp.json();
                languages = Object.keys(langJson).sort((a,b) => (langJson[b]||0) - (langJson[a]||0));
            }
        } catch (e) {
            // ignore
        }

        // README (try HTML render via API, fallback to raw)
        let readmeHtml = '';
        try {
            const readmeResp = await fetch(`${base}/readme`, { headers: { 'Accept': 'application/vnd.github.v3.html' } });
            if (readmeResp.ok) {
                readmeHtml = await readmeResp.text();
            } else {
                // fallback to raw on common branches
                const branches = ['main', 'master'];
                for (const br of branches) {
                    try {
                            const rawResp = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${br}/README.md`);
                        if (rawResp.ok) {
                            const md = await rawResp.text();
                            readmeHtml = `<pre class="small text-white-50 pre-wrap">${md}</pre>`;
                            break;
                        }
                    } catch (e) { /* continue */ }
                }
            }
        } catch (e) {
            // ignore
        }

        return {
            name: repoJson.name || `${owner}/${repo}`,
            description: repoJson.description || '',
            languages: languages,
            stars: repoJson.stargazers_count || 0,
            updatedAt: repoJson.updated_at || repoJson.pushed_at || '',
            readmeHtml: (window.utils && window.utils.sanitizeHtml) ? window.utils.sanitizeHtml(readmeHtml) : readmeHtml
        };
    },

    _parseGithubUrl: function(url) {
        if (!url) return null;
        try {
            url = url.trim();
            // Match typical GitHub URL patterns
            let m = url.match(/github\.com[:\/]*([^\/]+)\/([^\/]+)(?:\.git)?/i);
            if (m) return { owner: m[1], repo: m[2].replace(/\.git$/i, '') };
            // owner/repo
            m = url.match(/^([^\/\s]+)\/([^\/\s]+)$/);
            if (m) return { owner: m[1], repo: m[2] };
        } catch (e) {}
        return null;
    }
,

    // Prompt to attach or open a project file (URL or local upload)
    openProjectFilePrompt: function(projectId) {
        const data = window.portfolio_projects_data;
        const proj = data.projects.find(p => p.id === projectId);
        if (!proj) return;

        const modal = document.createElement('div');
        modal.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center z-max';
        modal.style.background = 'rgba(0,0,0,0.6)';
        modal.style.zIndex = '100000';
        modal.innerHTML = `
            <div class="win-glass shadow-lg rounded p-0 text-white win-panel-lg">
                <div class="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center">
                    <h6 class="mb-0">📎 Attach / Open Project File — ${proj.name}</h6>
                    <button class="btn btn-sm btn-link text-white p-0 fs-5" id="pf-close">✕</button>
                </div>
                <div class="p-4 d-flex flex-column gap-3">
                    <div>
                        <label class="form-label text-white-50 small mb-1">Attach Local File</label>
                        <div class="d-flex gap-2 align-items-center">
                            <label class="btn btn-sm btn-outline-light">Choose file<input type="file" id="pf-file-input" class="d-none"></label>
                            <div id="pf-file-name" class="small text-white-50">${proj.projectFile ? (proj.projectFile.name || '') : 'No file attached'}</div>
                        </div>
                    </div>

                    <div>
                        <label class="form-label text-white-50 small mb-1">Or enter file URL</label>
                        <div class="d-flex gap-2">
                            <input type="text" id="pf-url" class="form-control win-input text-white" placeholder="https://example.com/file.pdf" value="${proj.projectFile && proj.projectFile.type === 'url' ? proj.projectFile.value : ''}">
                            <button class="btn btn-sm btn-outline-light" id="pf-attach-url">Attach</button>
                        </div>
                    </div>

                    <div class="text-white-50 small">Attached files are saved in localStorage and may increase storage usage. Use URLs for large files.</div>
                </div>
                <div class="p-3 border-top border-secondary d-flex justify-content-end gap-2 bg-dim">
                    <button class="btn btn-sm btn-outline-light px-4" id="pf-cancel">Cancel</button>
                    ${proj.projectFile ? `<button class="btn btn-sm btn-danger px-3" id="pf-remove">Remove</button>` : ''}
                    <button class="btn btn-sm text-white px-4 btn-accent" id="pf-save">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const close = () => modal.remove();
        modal.querySelector('#pf-close').addEventListener('click', close);
        modal.querySelector('#pf-cancel').addEventListener('click', close);

        const fileInput = modal.querySelector('#pf-file-input');
        const fileNameEl = modal.querySelector('#pf-file-name');
        const urlInput = modal.querySelector('#pf-url');
        const attachUrlBtn = modal.querySelector('#pf-attach-url');
        const saveBtn = modal.querySelector('#pf-save');

        let attached = proj.projectFile ? JSON.parse(JSON.stringify(proj.projectFile)) : null;

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) {
                if (window.showToast) window.showToast({icon:'⚠️', title:'File too large', message:'Maximum 5MB recommended.'});
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => {
                attached = { type: 'base64', name: file.name, value: ev.target.result };
                fileNameEl.textContent = file.name;
            };
            reader.readAsDataURL(file);
        });

        attachUrlBtn.addEventListener('click', () => {
            const u = urlInput.value.trim();
            if (!u) return;
            attached = { type: 'url', name: u.split('/').pop() || u, value: u };
            fileNameEl.textContent = attached.name;
            if (window.showToast) window.showToast({icon:'✅', title:'URL attached', message: attached.name});
        });

        saveBtn.addEventListener('click', () => {
            if (!attached) {
                if (window.showToast) window.showToast({icon:'⚠️', title:'No file', message:'Attach a file or URL first.'});
                return;
            }

            proj.projectFile = attached;
            proj.updatedAt = Date.now();
            window.projectStorage.saveProjects(data);
            if (window.feRenderGrid) window.feRenderGrid();
            if (window.showToast) window.showToast({icon:'✅', title:'File attached', message: attached.name});
            close();
        });

        const removeBtn = modal.querySelector('#pf-remove');
        if (removeBtn) removeBtn.addEventListener('click', () => {
            const name = (proj.projectFile && proj.projectFile.name) || (attached && attached.name) || 'file';
            proj.projectFile = null;
            proj.updatedAt = Date.now();
            window.projectStorage.saveProjects(data);
            if (window.feRenderGrid) window.feRenderGrid();
            if (window.showToast) window.showToast({icon:'🗑️', title:'Attachment removed', message: name});
            close();
        });
    },

    openProjectFile: function(proj) {
        if (!proj || !proj.projectFile) return;
        const f = proj.projectFile;
        if (f.type === 'url') {
            // Open external links safely
            try {
                const url = new URL(f.value);
                window.open(url.href, '_blank', 'noopener');
            } catch (e) {
                console.warn('Invalid URL passed to external open:', f.value);
            }
            return;
        }
        if (f.type === 'base64') {
            try {
                // Open base64 in new tab (works for images/pdf in browsers)
                // Open blank window handle safely
                const win = window.open('', '_blank', 'noopener');
                const safeTitle = window.utils ? window.utils.escapeHtml(f.name || 'file') : (f.name || 'file');
                const safeSrc = window.utils ? window.utils.safeUrl(f.value) : f.value;
                win.document.write(`<title>${safeTitle}</title><iframe src="${safeSrc}" style="width:100%;height:100%;border:none;"></iframe>`);
                win.document.close();
            } catch (e) {
                // fallback to download
                const a = document.createElement('a');
                a.href = f.value;
                a.download = f.name || 'file';
                document.body.appendChild(a);
                a.click();
                a.remove();
            }
            return;
        }
    },

    removeProjectFile: function(projectId, winEl) {
        const data = window.portfolio_projects_data;
        const proj = data.projects.find(p => p.id === projectId);
        if (!proj || !proj.projectFile) return;

        const name = proj.projectFile.name || 'file';
        proj.projectFile = null;
        proj.updatedAt = Date.now();
        window.projectStorage.saveProjects(data);

        if (window.feRenderGrid) window.feRenderGrid();
        if (window.showToast) window.showToast({icon:'🗑️', title:'Attachment removed', message: name});

        // Refresh detail panel if provided
        if (winEl && typeof this.showDetail === 'function') {
            try { this.showDetail(projectId, winEl); } catch (e) { /* ignore */ }
        }
    },
};
