// js/contextMenu.js
// Extends the Windows 11 context menu to support View and Sort submenus connected to the grid system.

function initContextMenu() {
    const desktop = document.getElementById('desktop');
    let ctxMenu = document.getElementById('win-context-menu');
    
    if (!ctxMenu) {
        ctxMenu = document.createElement('div');
        ctxMenu.id = 'win-context-menu';
        ctxMenu.className = 'position-absolute d-none shadow-lg rounded p-1 win-glass z-max text-white';
        ctxMenu.style.width = '260px';
        ctxMenu.style.zIndex = '1050';
        
        ctxMenu.innerHTML = `
            <ul class="list-unstyled mb-0 m-0 p-1 text-sm">
                <li class="context-item px-3 py-2 rounded d-flex justify-content-between align-items-center" id="ctx-view-parent">
                    <span>👁️ View</span>
                    <span>&gt;</span>
                    <ul class="submenu list-unstyled mb-0 p-1 rounded win-glass shadow-lg position-absolute" style="left: 100%; top: 0; width: 200px; z-index: 1100;">
                        <li class="context-item px-3 py-2 rounded d-flex justify-content-between align-items-center" id="ctx-toggle-snap">
                            <span>Snap icons to grid</span>
                            <span class="chk-icon" style="font-weight: bold; color: var(--win-accent);">✓</span>
                        </li>
                        <li class="context-item px-3 py-2 rounded" id="ctx-align-grid">Align icons to grid</li>
                    </ul>
                </li>
                <li class="context-item px-3 py-2 rounded d-flex justify-content-between align-items-center" id="ctx-sort-parent">
                    <span>⚡ Sort by</span>
                    <span>&gt;</span>
                    <ul class="submenu list-unstyled mb-0 p-1 rounded win-glass shadow-lg position-absolute" style="left: 100%; top: 0; width: 160px; z-index: 1100;">
                        <li class="context-item px-3 py-2 rounded" id="ctx-sort-name">Name</li>
                        <li class="context-item px-3 py-2 rounded" id="ctx-sort-type">Type</li>
                        <li class="context-item px-3 py-2 rounded" id="ctx-sort-date">Date modified</li>
                    </ul>
                </li>
                <li class="context-item px-3 py-2 rounded" id="ctx-refresh">↻ Refresh</li>
                <li class="context-item px-3 py-2 rounded d-flex justify-content-between align-items-center" id="ctx-new-parent">
                    <span>➕ New</span>
                    <span>&gt;</span>
                    <ul class="submenu list-unstyled mb-0 p-1 rounded win-glass shadow-lg position-absolute" style="left: 100%; top: 0; width: 180px; z-index: 1100;">
                        <li class="context-item px-3 py-2 rounded" id="ctx-new-folder">📁 Folder</li>
                        <li class="context-item px-3 py-2 rounded" id="ctx-new-file">📄 Text Document</li>
                    </ul>
                </li>
                <li><hr class="dropdown-divider my-1 border-secondary"></li>
                <li class="context-item px-3 py-2 rounded" id="ctx-personalize">🎨 Personalize</li>
                <li class="context-item px-3 py-2 rounded" id="ctx-display">⚙️ Display settings</li>
                <li><hr class="dropdown-divider my-1 border-secondary"></li>
                <li class="context-item px-3 py-2 rounded" id="ctx-about">ℹ️ About this portfolio</li>
            </ul>
        `;
        document.body.appendChild(ctxMenu);
    }

    // Icon Context Menu Container
    let iconCtxMenu = document.getElementById('win-icon-context-menu');
    if (!iconCtxMenu) {
        iconCtxMenu = document.createElement('div');
        iconCtxMenu.id = 'win-icon-context-menu';
        iconCtxMenu.className = 'position-absolute d-none shadow-lg rounded p-1 win-glass z-max text-white';
        iconCtxMenu.style.width = '180px';
        iconCtxMenu.style.zIndex = '1050';
        document.body.appendChild(iconCtxMenu);
    }

    function showIconContextMenu(clientX, clientY, iconEl) {
        // Hide standard context menu
        ctxMenu.classList.add('d-none');
        
        const isCustom = iconEl.dataset.custom === 'true';
        const customType = iconEl.dataset.customType;
        const label = iconEl.dataset.label;
        const id = iconEl.id;

        iconCtxMenu.innerHTML = `
            <ul class="list-unstyled mb-0 m-0 p-1 text-sm">
                <li class="context-item px-3 py-2 rounded fw-bold" id="ctx-icon-open">📂 Open</li>
                ${isCustom ? `
                <li><hr class="dropdown-divider my-1 border-secondary"></li>
                <li class="context-item px-3 py-2 rounded text-danger" id="ctx-icon-delete">🗑️ Delete</li>
                ` : ''}
            </ul>
        `;

        iconCtxMenu.classList.remove('d-none');
        if (window.keybindings) window.keybindings.registerPanel('icon-context-menu', () => iconCtxMenu.classList.add('d-none'));

        let posX = clientX;
        let posY = clientY;
        const menuWidth = 180;
        const menuHeight = iconCtxMenu.offsetHeight || 100;
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;

        if (posX + menuWidth > windowWidth) posX = windowWidth - menuWidth - 5;
        if (posY + menuHeight > windowHeight) posY = windowHeight - menuHeight - 5;

        iconCtxMenu.style.left = `${posX}px`;
        iconCtxMenu.style.top = `${posY}px`;

        // Wire up actions
        iconCtxMenu.querySelector('#ctx-icon-open').onclick = () => {
            iconCtxMenu.classList.add('d-none');
            iconEl.dispatchEvent(new Event('dblclick'));
        };

        if (isCustom) {
            iconCtxMenu.querySelector('#ctx-icon-delete').onclick = async () => {
                iconCtxMenu.classList.add('d-none');
                
                if (await confirm(`Delete "${label}"? This action cannot be undone.`, 'Delete Desktop Item')) {
                    iconEl.remove();
                    
                    const customIcons = JSON.parse(localStorage.getItem('portfolio_custom_icons') || '[]');
                    const updated = customIcons.filter(item => item.id !== id);
                    localStorage.setItem('portfolio_custom_icons', JSON.stringify(updated));

                    const savedPos = JSON.parse(localStorage.getItem('portfolio_desktop_positions') || '{}');
                    delete savedPos[id];
                    localStorage.setItem('portfolio_desktop_positions', JSON.stringify(savedPos));

                    if (customType === 'file' && window.portfolioData && window.portfolioData.blog) {
                        window.portfolioData.blog = window.portfolioData.blog.filter(n => n.title !== label || !n.isCustom);
                        if (window.portfolioStorage && window.portfolioStorage.saveProfile) {
                            window.portfolioStorage.saveProfile(window.portfolioData);
                        }
                    }

                    if (window.iconGrid && window.iconGrid.alignAllIconsToGrid) {
                        window.iconGrid.alignAllIconsToGrid();
                    }
                    
                    if (window.showToast) {
                        window.showToast({ icon: '🗑️', title: 'Deleted', message: `"${label}" was deleted.` });
                    }
                }
            };
        }
    }

    function showContextMenu(clientX, clientY) {
        // Hide old context menu if it exists
        const oldCtx = document.getElementById('context-menu');
        if(oldCtx) oldCtx.classList.add('d-none');
        
        ctxMenu.classList.remove('d-none');
        if (window.keybindings) window.keybindings.registerPanel('context-menu', () => ctxMenu.classList.add('d-none'));

        // Update grid snap checkmark state
        const chk = document.querySelector('#ctx-toggle-snap .chk-icon');
        if (chk && window.iconGrid) {
            const isSnapOn = window.iconGrid.getSnapToGrid();
            chk.style.visibility = isSnapOn ? 'visible' : 'hidden';
        }

        let posX = clientX;
        let posY = clientY;

        const menuWidth = 260;
        const menuHeight = ctxMenu.offsetHeight || 250;
        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;

        if (posX + menuWidth > windowWidth) posX = windowWidth - menuWidth - 5;
        if (posY + menuHeight > windowHeight) posY = windowHeight - menuHeight - 5;

        ctxMenu.style.left = `${posX}px`;
        ctxMenu.style.top = `${posY}px`;
    }

    desktop.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        const targetIcon = e.target.closest('.desktop-icon');
        if (targetIcon) {
            showIconContextMenu(e.clientX, e.clientY, targetIcon);
        } else {
            if (iconCtxMenu) iconCtxMenu.classList.add('d-none');
            showContextMenu(e.clientX, e.clientY);
        }
    });

    // Touch Long-Press Support for Context Menu
    let desktopTouchTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;

    desktop.addEventListener('touchstart', (e) => {
        if (e.target === desktop || e.target.classList.contains('desktop-icons-container')) {
            const touch = e.touches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;

            if (desktopTouchTimer) clearTimeout(desktopTouchTimer);

            desktopTouchTimer = setTimeout(() => {
                if (navigator.vibrate) navigator.vibrate(50);
                showContextMenu(touchStartX, touchStartY);
                desktopTouchTimer = null;
            }, 500);
        }
    }, { passive: true });

    desktop.addEventListener('touchmove', (e) => {
        if (desktopTouchTimer) {
            const touch = e.touches[0];
            const dx = Math.abs(touch.clientX - touchStartX);
            const dy = Math.abs(touch.clientY - touchStartY);
            if (dx > 8 || dy > 8) {
                clearTimeout(desktopTouchTimer);
                desktopTouchTimer = null;
            }
        }
    }, { passive: true });

    desktop.addEventListener('touchend', () => {
        if (desktopTouchTimer) {
            clearTimeout(desktopTouchTimer);
            desktopTouchTimer = null;
        }
    });

    desktop.addEventListener('touchcancel', () => {
        if (desktopTouchTimer) {
            clearTimeout(desktopTouchTimer);
            desktopTouchTimer = null;
        }
    });

    document.addEventListener('click', (e) => {
        if (ctxMenu && !ctxMenu.contains(e.target)) {
            ctxMenu.classList.add('d-none');
            if (window.keybindings) window.keybindings.unregisterPanel('context-menu');
        }
        if (iconCtxMenu && !iconCtxMenu.contains(e.target)) {
            iconCtxMenu.classList.add('d-none');
            if (window.keybindings) window.keybindings.unregisterPanel('icon-context-menu');
        }
    });

    // Actions - Refresh
    const refreshBtn = ctxMenu.querySelector('#ctx-refresh');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            if (ctxMenu) {
                ctxMenu.classList.add('d-none');
                if (window.keybindings) window.keybindings.unregisterPanel('context-menu');
            }
            if (window.iconGrid && window.iconGrid.refreshDesktop) {
                window.iconGrid.refreshDesktop();
            }
        });
    }
    
    // Actions - View Submenu
    const toggleSnapBtn = ctxMenu.querySelector('#ctx-toggle-snap');
    if (toggleSnapBtn) {
        toggleSnapBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.iconGrid) {
                window.iconGrid.toggleSnapToGrid();
                const chk = toggleSnapBtn.querySelector('.chk-icon');
                if (chk) {
                    chk.style.visibility = window.iconGrid.getSnapToGrid() ? 'visible' : 'hidden';
                }
            }
            ctxMenu.classList.add('d-none');
        });
    }

    const alignGridBtn = ctxMenu.querySelector('#ctx-align-grid');
    if (alignGridBtn) {
        alignGridBtn.addEventListener('click', () => {
            if (window.iconGrid) {
                window.iconGrid.alignAllIconsToGrid();
            }
            ctxMenu.classList.add('d-none');
        });
    }

    // Actions - Sort by Submenu
    const sortNameBtn = ctxMenu.querySelector('#ctx-sort-name');
    if (sortNameBtn) {
        sortNameBtn.addEventListener('click', () => {
            if (window.iconGrid) window.iconGrid.sortIcons('name');
            ctxMenu.classList.add('d-none');
        });
    }

    const sortTypeBtn = ctxMenu.querySelector('#ctx-sort-type');
    if (sortTypeBtn) {
        sortTypeBtn.addEventListener('click', () => {
            if (window.iconGrid) window.iconGrid.sortIcons('type');
            ctxMenu.classList.add('d-none');
        });
    }

    const sortDateBtn = ctxMenu.querySelector('#ctx-sort-date');
    if (sortDateBtn) {
        sortDateBtn.addEventListener('click', () => {
            if (window.iconGrid) window.iconGrid.sortIcons('date');
            ctxMenu.classList.add('d-none');
        });
    }

    // Actions - Personalization / Display / About
    const personalizeBtn = ctxMenu.querySelector('#ctx-personalize');
    if (personalizeBtn) {
        personalizeBtn.addEventListener('click', () => {
            if (window.wm && window.apps['personalize']) {
                const app = window.apps['personalize'];
                window.wm.openWindow({
                    id: 'personalize', title: app.title, icon: app.icon,
                    contentHTML: app.html, width: app.width, height: app.height, init: app.init
                });
            }
            ctxMenu.classList.add('d-none');
        });
    }

    // Actions - New Folder
    const newFolderBtn = ctxMenu.querySelector('#ctx-new-folder');
    if (newFolderBtn) {
        newFolderBtn.addEventListener('click', async () => {
            ctxMenu.classList.add('d-none');
            const name = await prompt("Enter folder name:", "New Folder", "New Folder");
            if (name && name.trim()) {
                if (window.iconGrid && window.iconGrid.createDynamicIcon) {
                    window.iconGrid.createDynamicIcon({
                        label: name.trim(),
                        type: 'folder'
                    });
                }
            }
        });
    }

    // Actions - New Text Document
    const newFileBtn = ctxMenu.querySelector('#ctx-new-file');
    if (newFileBtn) {
        newFileBtn.addEventListener('click', async () => {
            ctxMenu.classList.add('d-none');
            const name = await prompt("Enter file name:", "New Text Document.txt", "New Text Document");
            if (name && name.trim()) {
                let filename = name.trim();
                if (!filename.endsWith('.txt')) {
                    filename += '.txt';
                }
                if (window.iconGrid && window.iconGrid.createDynamicIcon) {
                    window.iconGrid.createDynamicIcon({
                        label: filename,
                        type: 'file'
                    });
                }
            }
        });
    }

    const displayBtn = ctxMenu.querySelector('#ctx-display');
    if (displayBtn) {
        displayBtn.addEventListener('click', () => {
            const app = document.querySelector('[data-app="about"]');
            if (app) app.dispatchEvent(new Event('dblclick'));
            ctxMenu.classList.add('d-none');
        });
    }

    const aboutBtn = ctxMenu.querySelector('#ctx-about');
    if (aboutBtn) {
        aboutBtn.addEventListener('click', () => {
            if (window.showToast) {
                window.showToast({ icon: 'ℹ️', title: 'About Portfolio', message: 'Windows 11 Portfolio built with Vanilla JS, HTML, CSS.', duration: 5000 });
            }
            ctxMenu.classList.add('d-none');
        });
    }
}

document.addEventListener('DOMContentLoaded', initContextMenu);
