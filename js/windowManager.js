class WindowManager {
    constructor() {
        this.windows = {}; // Registry: { id: { winEl, taskbarEl, state } }
        this.desktop = document.getElementById('desktop');
        this.taskbarApps = document.getElementById('taskbar-apps');
        this.snapPreview = document.getElementById('snap-preview');
        this.zIndexCounter = 100;
        
        this.minWidth = 400;
        this.minHeight = 300;
        
        // Interaction state
        this.activeAction = null; // 'drag' or resize direction like 'e', 'se'
        this.activeId = null;
        this.startX = 0;
        this.startY = 0;
        this.startRect = null;
        this.desktopRect = null;

        this._bindGlobalEvents();
    }

    openWindow(config) {
        const { id } = config;
        
        // Record last opened timestamp for date sorting
        if (id) {
            localStorage.setItem('portfolio_last_opened_' + id, Date.now().toString());
        }
        
        // If window exists, check its state
        if (this.windows[id]) {
            const win = this.windows[id];
            if (win.state === 'minimized') {
                this.restoreWindow(id);
            } else if (win.winEl.classList.contains('focused')) {
                this.minimizeWindow(id);
            } else {
                this.focusWindow(id);
            }
            return;
        }

        // Create new window
        this.createWindow(config);
    }

    createWindow(config) {
        const { id, title, icon, contentHTML, width = 720, height = 480 } = config;

        // --- Create Window DOM ---
        const winEl = document.createElement('div');
        winEl.className = 'win-window win-glass';
        winEl.id = `win-${id}`;
        winEl.style.width = `${width}px`;
        winEl.style.height = `${height}px`;
        winEl.style.zIndex = ++this.zIndexCounter;

        // Center on desktop
        const dRect = this.desktop.getBoundingClientRect();
        const startX = Math.max(0, (dRect.width - width) / 2);
        const startY = Math.max(0, (dRect.height - height) / 2 - 24); // slightly higher
        winEl.style.left = `${startX}px`;
        winEl.style.top = `${startY}px`;

        winEl.innerHTML = `
            <!-- Resize Handles -->
            <div class="resize-handle resize-n" data-resize="n"></div>
            <div class="resize-handle resize-s" data-resize="s"></div>
            <div class="resize-handle resize-e" data-resize="e"></div>
            <div class="resize-handle resize-w" data-resize="w"></div>
            <div class="resize-handle resize-nw" data-resize="nw"></div>
            <div class="resize-handle resize-ne" data-resize="ne"></div>
            <div class="resize-handle resize-sw" data-resize="sw"></div>
            <div class="resize-handle resize-se" data-resize="se"></div>

            <div class="win-titlebar">
                <div class="win-titlebar-icon">${icon}</div>
                <div class="win-titlebar-text">${title}</div>
                <div class="win-controls">
                    <button class="win-control-btn minimize" title="Minimize">─</button>
                    <button class="win-control-btn maximize" title="Maximize">□</button>
                    <button class="win-control-btn close" title="Close">✕</button>
                </div>
            </div>
            <div class="win-content">
                ${contentHTML || ''}
            </div>
        `;

        this.desktop.appendChild(winEl);

        // --- Call Init if provided ---
        if (config.init) {
            // Slight delay to ensure DOM is ready
            setTimeout(() => config.init(winEl, window.portfolioData), 10);
        }

        // --- Create Taskbar Icon ---
        let taskbarEl = document.querySelector(`.pinned-app[data-app="${id}"]`);
        let isPinned = !!taskbarEl;
        
        if (!taskbarEl) {
            taskbarEl = document.createElement('div');
            taskbarEl.className = 'taskbar-btn taskbar-icon is-active is-open';
            taskbarEl.setAttribute('data-app', id);
            taskbarEl.innerHTML = `<div class="fs-4">${icon}</div><div class="app-dot"></div>`;
            this.taskbarApps.appendChild(taskbarEl);
            
            // Add custom tooltip
            const customTooltip = document.querySelector('.win-tooltip');
            let tooltipTimeout;
            taskbarEl.addEventListener('mouseenter', (e) => {
                tooltipTimeout = setTimeout(() => {
                    if (customTooltip) {
                        customTooltip.textContent = title;
                        const rect = taskbarEl.getBoundingClientRect();
                        customTooltip.style.left = `${rect.left + rect.width / 2}px`;
                        customTooltip.style.top = `${rect.top - 36}px`;
                        customTooltip.classList.add('show');
                    }
                }, 500);
            });
            taskbarEl.addEventListener('mouseleave', () => {
                clearTimeout(tooltipTimeout);
                if (customTooltip) customTooltip.classList.remove('show');
            });
            taskbarEl.addEventListener('click', () => {
                clearTimeout(tooltipTimeout);
                if (customTooltip) customTooltip.classList.remove('show');
            });
        } else {
            taskbarEl.classList.add('is-open', 'is-active');
        }

        // --- Register ---
        this.windows[id] = {
            winEl,
            taskbarEl,
            isPinned,
            state: 'open',
            prevState: null // stores bounds before maximize
        };

        // --- Event Listeners ---
        const titlebar = winEl.querySelector('.win-titlebar');
        const minBtn = winEl.querySelector('.minimize');
        const maxBtn = winEl.querySelector('.maximize');
        const closeBtn = winEl.querySelector('.close');

        // Focus
        winEl.addEventListener('mousedown', () => this.focusWindow(id));

        // Controls
        minBtn.addEventListener('mousedown', (e) => e.stopPropagation()); // prevent drag start
        minBtn.addEventListener('click', () => this.minimizeWindow(id));
        
        maxBtn.addEventListener('mousedown', (e) => e.stopPropagation());
        maxBtn.addEventListener('click', () => this.toggleMaximize(id));
        
        closeBtn.addEventListener('mousedown', (e) => e.stopPropagation());
        closeBtn.addEventListener('click', () => this.closeWindow(id));

        titlebar.addEventListener('dblclick', () => this.toggleMaximize(id));

        // Drag start
        titlebar.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return; // Only left click for drag
            if (e.target.closest('.win-controls')) return; // ignore buttons
            if (this.windows[id].state === 'maximized') return; // cannot drag maximized
            this._startAction(e, 'drag', id);
        });

        // Context Menu
        titlebar.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.focusWindow(id);
            if (window.showTitlebarContextMenu) {
                window.showTitlebarContextMenu(e, id, this.windows[id].state);
            }
        });

        // Resize start
        winEl.querySelectorAll('.resize-handle').forEach(handle => {
            handle.addEventListener('mousedown', (e) => {
                if (this.windows[id].state === 'maximized') return;
                this._startAction(e, handle.getAttribute('data-resize'), id);
            });
        });

        // Taskbar interaction
        taskbarEl.addEventListener('click', () => {
            const win = this.windows[id];
            if (win.state === 'minimized') {
                this.restoreWindow(id);
            } else if (winEl.classList.contains('focused')) {
                this.minimizeWindow(id);
            } else {
                this.focusWindow(id);
            }
        });

        // Trigger open animation
        requestAnimationFrame(() => {
            winEl.classList.add('open');
            this.focusWindow(id);
        });
    }

    focusWindow(id) {
        Object.keys(this.windows).forEach(wid => {
            const w = this.windows[wid];
            w.winEl.classList.remove('focused');
            if(w.state !== 'minimized') {
                if (w.isPinned) {
                    w.taskbarEl.classList.remove('is-active');
                } else {
                    w.taskbarEl.classList.remove('active-app', 'minimized-app');
                    w.taskbarEl.classList.add('active-app');
                }
            }
        });

        const win = this.windows[id];
        if (win && win.state !== 'minimized') {
            win.winEl.style.zIndex = ++this.zIndexCounter;
            win.winEl.classList.add('focused');
            if (win.isPinned) win.taskbarEl.classList.add('is-active');
        }
    }

    closeWindow(id) {
        const win = this.windows[id];
        if (!win) return;

        win.winEl.classList.remove('open');
        setTimeout(() => {
            win.winEl.remove();
            if (win.isPinned) {
                win.taskbarEl.classList.remove('is-open', 'is-active', 'minimized-app');
            } else {
                win.taskbarEl.remove();
            }
            delete this.windows[id];
        }, 200); // match CSS transition
    }

    minimizeWindow(id) {
        const win = this.windows[id];
        if (!win) return;

        win.state = 'minimized';
        win.winEl.classList.remove('focused');
        win.winEl.classList.remove('open');
        
        // Calculate transform to taskbar icon
        const taskbarRect = win.taskbarEl.getBoundingClientRect();
        const winRect = win.winEl.getBoundingClientRect();
        
        const tx = taskbarRect.left + (taskbarRect.width/2) - (winRect.left + winRect.width/2);
        const ty = taskbarRect.top - winRect.top;
        
        win.winEl.style.transform = `translate(${tx}px, ${ty}px) scale(0.1)`;
        win.winEl.classList.add('minimized');
        
        if (win.isPinned) {
            win.taskbarEl.classList.remove('is-active');
            win.taskbarEl.classList.add('minimized-app');
        } else {
            win.taskbarEl.classList.remove('active-app');
            win.taskbarEl.classList.add('minimized-app');
        }
    }

    restoreWindow(id) {
        const win = this.windows[id];
        if (!win) return;

        win.state = 'open';
        win.winEl.style.transform = ''; // Clear inline transform
        win.winEl.classList.remove('minimized');
        
        requestAnimationFrame(() => {
            win.winEl.classList.add('open');
            win.taskbarEl.classList.remove('minimized-app');
            if (win.isPinned) {
                win.taskbarEl.classList.add('is-active');
            } else {
                win.taskbarEl.classList.add('active-app');
            }
            this.focusWindow(id);
        });
    }

    toggleMaximize(id) {
        const win = this.windows[id];
        if (!win) return;

        if (win.state === 'maximized') {
            // Restore bounds
            const b = win.prevState;
            win.winEl.style.left = b.left;
            win.winEl.style.top = b.top;
            win.winEl.style.width = b.width;
            win.winEl.style.height = b.height;
            win.winEl.style.borderRadius = 'var(--win-radius)';
            win.state = 'open';
        } else {
            // Save bounds
            win.prevState = {
                left: win.winEl.style.left,
                top: win.winEl.style.top,
                width: win.winEl.style.width,
                height: win.winEl.style.height
            };
            
            // Maximize
            win.winEl.style.left = '0px';
            win.winEl.style.top = '0px';
            win.winEl.style.width = '100%';
            win.winEl.style.height = '100%';
            win.winEl.style.borderRadius = '0px';
            win.state = 'maximized';
        }
    }

    // --- Interaction Logic ---
    _startAction(e, action, id) {
        e.preventDefault();
        this.focusWindow(id);
        
        this.activeAction = action;
        this.activeId = id;
        
        // For touch support, check touches
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        this.startX = clientX;
        this.startY = clientY;
        
        const winEl = this.windows[id].winEl;
        this.startRect = {
            left: parseInt(winEl.style.left, 10) || 0,
            top: parseInt(winEl.style.top, 10) || 0,
            width: winEl.offsetWidth,
            height: winEl.offsetHeight
        };
        
        this.desktopRect = this.desktop.getBoundingClientRect();
        
        // Add moving class for iframe cursor fix if needed in future
        document.body.style.cursor = window.getComputedStyle(e.target).cursor;
    }

    _bindGlobalEvents() {
        let ticking = false;
        const onMove = (e) => {
            if (!this.activeAction || !this.activeId) return;

            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;

            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const dx = clientX - this.startX;
                    const dy = clientY - this.startY;
                    const winEl = this.windows[this.activeId].winEl;

                    if (this.activeAction === 'drag') {
                        let newLeft = this.startRect.left + dx;
                        let newTop = this.startRect.top + dy;
                        
                        // Constrain dragging bounds
                        newTop = Math.max(0, newTop); 
                        newTop = Math.min(newTop, this.desktopRect.height - 40);
                        newLeft = Math.max(-this.startRect.width + 100, newLeft);
                        newLeft = Math.min(newLeft, this.desktopRect.width - 100);

                        winEl.style.left = `${newLeft}px`;
                        winEl.style.top = `${newTop}px`;

                        this._handleSnapPreview(clientX, clientY);
                    } else {
                        let { left, top, width, height } = this.startRect;

                        if (this.activeAction.includes('e')) width += dx;
                        if (this.activeAction.includes('s')) height += dy;
                        if (this.activeAction.includes('w')) {
                            width -= dx;
                            left += dx;
                        }
                        if (this.activeAction.includes('n')) {
                            height -= dy;
                            top += dy;
                        }

                        if (width < this.minWidth) {
                            if (this.activeAction.includes('w')) left -= (this.minWidth - width);
                            width = this.minWidth;
                        }
                        if (height < this.minHeight) {
                            if (this.activeAction.includes('n')) top -= (this.minHeight - height);
                            height = this.minHeight;
                        }
                        
                        if (top < 0) {
                            height += top;
                            top = 0;
                        }

                        winEl.style.left = `${left}px`;
                        winEl.style.top = `${top}px`;
                        winEl.style.width = `${width}px`;
                        winEl.style.height = `${height}px`;
                    }
                    ticking = false;
                });
                ticking = true;
            }
        };

        const onUp = (e) => {
            if (!this.activeAction) return;

            if (this.activeAction === 'drag') {
                const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
                const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
                this._commitSnap(clientX, clientY);
            }

            this.activeAction = null;
            this.activeId = null;
            document.body.style.cursor = 'default';
        };

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onUp);

        // Global Keyboard Hooks
        document.addEventListener('keydown', (e) => {
            const activeId = Object.keys(this.windows).find(id => this.windows[id].winEl.classList.contains('focused') && this.windows[id].state !== 'minimized');
            
            // Alt + F4
            if (e.altKey && e.key === 'F4') {
                e.preventDefault();
                if (activeId) this.closeWindow(activeId);
            }

            // Win Key (Meta) combos
            if (e.metaKey) {
                if (e.key === 'd' || e.key === 'm') {
                    e.preventDefault();
                    Object.keys(this.windows).forEach(id => this.minimizeWindow(id));
                }
                else if (e.key === 'e') {
                    e.preventDefault();
                    const el = document.querySelector('[data-app="projects"]');
                    if(el) el.dispatchEvent(new Event('dblclick'));
                }
                else if (e.key === 'i') {
                    e.preventDefault();
                    const el = document.querySelector('[data-app="about"]');
                    if(el) el.dispatchEvent(new Event('dblclick'));
                }
                else if (activeId) {
                    if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        if (this.windows[activeId].state !== 'maximized') this.toggleMaximize(activeId);
                        if(window.showToast) window.showToast({icon: '⊞', title: 'Window Snapped', message: 'Maximized', duration: 1500});
                    }
                    else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        if (this.windows[activeId].state === 'maximized') this.toggleMaximize(activeId);
                        else this.minimizeWindow(activeId);
                    }
                    else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const win = this.windows[activeId];
                        win.prevState = { left: win.winEl.style.left, top: win.winEl.style.top, width: win.winEl.style.width, height: win.winEl.style.height };
                        win.winEl.style.left = '0'; win.winEl.style.top = '0';
                        win.winEl.style.width = '50%'; win.winEl.style.height = '100%';
                        win.state = 'open';
                        if(window.showToast) window.showToast({icon: '⊞', title: 'Window Snapped', message: 'Left Half', duration: 1500});
                    }
                    else if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        const win = this.windows[activeId];
                        win.prevState = { left: win.winEl.style.left, top: win.winEl.style.top, width: win.winEl.style.width, height: win.winEl.style.height };
                        win.winEl.style.left = '50%'; win.winEl.style.top = '0';
                        win.winEl.style.width = '50%'; win.winEl.style.height = '100%';
                        win.state = 'open';
                        if(window.showToast) window.showToast({icon: '⊞', title: 'Window Snapped', message: 'Right Half', duration: 1500});
                    }
                }
            }
            // Ctrl + Alt + T
            if (e.ctrlKey && e.altKey && (e.key === 't' || e.key === 'T')) {
                e.preventDefault();
                const el = document.querySelector('[data-app="terminal"]');
                if(el) el.dispatchEvent(new Event('dblclick'));
            }
        });
    }

    _handleSnapPreview(x, y) {
        const threshold = 20;
        const width = this.desktopRect.width;
        const height = this.desktopRect.height;

        this.snapPreview.className = 'position-absolute'; // reset

        if (y <= threshold) {
            // Maximize preview
            this.snapPreview.style.left = '0';
            this.snapPreview.style.top = '0';
            this.snapPreview.style.width = '100%';
            this.snapPreview.style.height = '100%';
            this.snapPreview.classList.add('d-block');
        } else if (x <= threshold) {
            // Left snap preview
            this.snapPreview.style.left = '0';
            this.snapPreview.style.top = '0';
            this.snapPreview.style.width = '50%';
            this.snapPreview.style.height = '100%';
            this.snapPreview.classList.add('d-block');
        } else if (x >= width - threshold) {
            // Right snap preview
            this.snapPreview.style.left = '50%';
            this.snapPreview.style.top = '0';
            this.snapPreview.style.width = '50%';
            this.snapPreview.style.height = '100%';
            this.snapPreview.classList.add('d-block');
        } else {
            this.snapPreview.classList.add('d-none');
        }
    }

    _commitSnap(x, y) {
        const threshold = 20;
        const width = this.desktopRect.width;
        const win = this.windows[this.activeId];
        
        if (!win || this.snapPreview.classList.contains('d-none')) {
            this.snapPreview.className = 'position-absolute d-none';
            return;
        }

        this.snapPreview.className = 'position-absolute d-none';

        if (y <= threshold) {
            this.toggleMaximize(this.activeId); // this will save prev state and maximize
        } else if (x <= threshold) {
            win.prevState = {
                left: win.winEl.style.left, top: win.winEl.style.top,
                width: win.winEl.style.width, height: win.winEl.style.height
            };
            win.winEl.style.left = '0';
            win.winEl.style.top = '0';
            win.winEl.style.width = '50%';
            win.winEl.style.height = '100%';
            win.state = 'snapped';
            win.winEl.style.borderRadius = '0';
        } else if (x >= width - threshold) {
            win.prevState = {
                left: win.winEl.style.left, top: win.winEl.style.top,
                width: win.winEl.style.width, height: win.winEl.style.height
            };
            win.winEl.style.left = '50%';
            win.winEl.style.top = '0';
            win.winEl.style.width = '50%';
            win.winEl.style.height = '100%';
            win.state = 'snapped';
            win.winEl.style.borderRadius = '0';
        }
    }

    toggleTaskView() {
        const overlay = document.getElementById('task-view-overlay');
        const grid = document.getElementById('task-view-grid');
        if (overlay.classList.contains('d-none')) {
            overlay.classList.remove('d-none');
            overlay.classList.add('d-flex');
            if (window.keybindings) window.keybindings.registerPanel('task-view', () => this.toggleTaskView());
            
            grid.innerHTML = '';
            Object.keys(this.windows).forEach(id => {
                const w = this.windows[id];
                const card = document.createElement('div');
                card.className = 'win-glass rounded p-3 text-center cursor-pointer hover-bg shadow-sm';
                card.style.width = '200px';
                const titleText = w.winEl.querySelector('.win-titlebar-text').textContent;
                const iconHtml = w.winEl.querySelector('.win-titlebar-icon').innerHTML;
                card.innerHTML = `<div class="fs-1 mb-2">${iconHtml}</div><div class="small fw-bold text-truncate">${titleText}</div>`;
                card.onclick = () => {
                    this.toggleTaskView();
                    if (w.state === 'minimized') this.restoreWindow(id);
                    else this.focusWindow(id);
                };
                grid.appendChild(card);
            });
        } else {
            overlay.classList.add('d-none');
            overlay.classList.remove('d-flex');
            if (window.keybindings) window.keybindings.unregisterPanel('task-view');
        }
    }

    handleAltTab(shiftKey) {
        const overlay = document.getElementById('alt-tab-overlay');
        const grid = document.getElementById('alt-tab-grid');
        
        const openWindows = Object.keys(this.windows);
        if (openWindows.length === 0) return;

        if (overlay.classList.contains('d-none')) {
            overlay.classList.remove('d-none');
            overlay.classList.add('d-flex');
            this.altTabIndex = 0;
            
            grid.innerHTML = '';
            openWindows.forEach((id, idx) => {
                const w = this.windows[id];
                const card = document.createElement('div');
                card.className = `win-glass rounded p-3 text-center ${idx===0 ? 'bg-primary' : ''}`;
                card.style.width = '160px';
                const titleText = w.winEl.querySelector('.win-titlebar-text').textContent;
                const iconHtml = w.winEl.querySelector('.win-titlebar-icon').innerHTML;
                card.innerHTML = `<div class="fs-2 mb-2">${iconHtml}</div><div class="small fw-bold text-truncate">${titleText}</div>`;
                grid.appendChild(card);
            });
        }

        const cards = grid.children;
        if (cards.length > 0) {
            cards[this.altTabIndex].classList.remove('bg-primary');
            if (shiftKey) {
                this.altTabIndex = (this.altTabIndex - 1 + cards.length) % cards.length;
            } else {
                this.altTabIndex = (this.altTabIndex + 1) % cards.length;
            }
            cards[this.altTabIndex].classList.add('bg-primary');
        }
    }

    closeAltTab() {
        const overlay = document.getElementById('alt-tab-overlay');
        if (!overlay.classList.contains('d-none')) {
            overlay.classList.add('d-none');
            overlay.classList.remove('d-flex');
            const openWindows = Object.keys(this.windows);
            if (openWindows.length > 0 && this.altTabIndex !== undefined) {
                const targetId = openWindows[this.altTabIndex];
                const win = this.windows[targetId];
                if (win.state === 'minimized') this.restoreWindow(targetId);
                else this.focusWindow(targetId);
            }
        }
    }
}

window.toggleTaskView = () => window.wm.toggleTaskView();
window.handleAltTab = (shift) => window.wm.handleAltTab(shift);
window.closeAltTab = () => window.wm.closeAltTab();
