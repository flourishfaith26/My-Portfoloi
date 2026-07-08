function initPortfolio() {


    // --- DOM Elements ---
    const lockScreen = document.getElementById('lock-screen');
    const lockTime = document.getElementById('lock-time');
    const lockDate = document.getElementById('lock-date');
    
    const taskbarTime = document.getElementById('taskbar-time');
    const taskbarDate = document.getElementById('taskbar-date');
    
    const startBtn = document.getElementById('start-btn');
    const startMenu = document.getElementById('start-menu');
    
    const desktop = document.getElementById('desktop');
    const contextMenu = document.getElementById('context-menu');
    const desktopIcons = document.querySelectorAll('.desktop-icon');

    const actionCenter = document.getElementById('action-center');
    const wallpaperModal = document.getElementById('wallpaper-modal');
    const searchInput = document.getElementById('start-search-input');
    const searchResults = document.getElementById('search-results');
    const startPinned = document.getElementById('start-pinned');
    const taskbarSearchInput = document.getElementById('taskbar-search-input');
    const taskbarSearchContainer = document.getElementById('taskbar-search');

    // Instantiate WindowManager
    if (!window.wm) {
        window.wm = new WindowManager();
    }

    // --- Dynamic Fluent Icon Injection ---
    if (window.FluentIcons) {
        // 1. Desktop Icons
        document.querySelectorAll('.desktop-icon[data-app]').forEach(icon => {
            const appId = icon.getAttribute('data-app');
            const imgEl = icon.querySelector('.icon-img');
            if (imgEl && window.FluentIcons[appId]) {
                imgEl.innerHTML = window.FluentIcons[appId];
                imgEl.className = 'icon-img d-flex align-items-center justify-content-center';
            }
        });

        // 2. Taskbar Pinned Icons
        document.querySelectorAll('.pinned-app[data-app]').forEach(icon => {
            const appId = icon.getAttribute('data-app');
            const divEl = icon.querySelector('div.fs-5');
            if (divEl && window.FluentIcons[appId]) {
                divEl.innerHTML = window.FluentIcons[appId];
                divEl.className = 'd-flex align-items-center justify-content-center';
            }
        });

        // 3. Start Menu Pinned Icons
        document.querySelectorAll('.start-icon[data-app]').forEach(icon => {
            const appId = icon.getAttribute('data-app');
            const divEl = icon.querySelector('div.fs-2');
            if (divEl && window.FluentIcons[appId]) {
                divEl.innerHTML = window.FluentIcons[appId];
                divEl.className = 'd-flex align-items-center justify-content-center mb-1';
            }
        });

        // 4. Start Menu Recommended Icons (edge, folder, mail)
        document.querySelectorAll('.rec-item[data-app]').forEach(icon => {
            const appId = icon.getAttribute('data-app');
            const divEl = icon.querySelector('div.fs-3');
            if (divEl && window.FluentIcons[appId]) {
                divEl.innerHTML = window.FluentIcons[appId];
                divEl.className = 'd-flex align-items-center justify-content-center me-3';
            }
        });
    }

    // --- Console Easter Egg ---
    console.log(`
%c===========================================
%c   WINDOWS 11 DEVELOPER PORTFOLIO
%c===========================================
%c Built by ${window.portfolioData.name}
%c Contact: ${window.portfolioData.contact.email}
%c GitHub:  ${window.portfolioData.contact.github}
%c===========================================
    `, 'color: #0078D4; font-weight: bold;', 'color: white; font-weight: bold;', 'color: #0078D4; font-weight: bold;', 'color: #00ff00;', 'color: #00ff00;', 'color: #00ff00;', 'color: #0078D4; font-weight: bold;');

    // --- Boot Screen Logic ---
    const bootScreen = document.getElementById('boot-screen');
    setTimeout(() => {
        if(bootScreen) {
            bootScreen.style.opacity = '0';
            setTimeout(() => {
                bootScreen.remove();
                window.showToast({ icon: '👋', title: 'Welcome!', message: 'Double-click any icon to open an app.' });
            }, 200);
        }
    }, 150);

    // --- Global Toast API ---
    window.showToast = function({ icon, title, message, duration = 4000 }) {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }

        // Determine matching Windows 11 app attribution based on toast contents
        let appName = "System Notification";
        let appIcon = "⚙️";
        const titleLower = title.toLowerCase();
        const msgLower = message.toLowerCase();

        if (titleLower.includes("window") || msgLower.includes("window") || titleLower.includes("snap")) {
            appName = "Desktop Manager";
            appIcon = "🪟";
        } else if (titleLower.includes("screenshot") || msgLower.includes("screenshot")) {
            appName = "Snipping Tool";
            appIcon = "📸";
        } else if (titleLower.includes("download") || msgLower.includes("download") || titleLower.includes("edge")) {
            appName = "Microsoft Edge";
            appIcon = "🌐";
        } else if (titleLower.includes("focus")) {
            appName = "Settings";
            appIcon = "⚙️";
        } else if (titleLower.includes("network") || titleLower.includes("wifi") || msgLower.includes("network") || msgLower.includes("wifi")) {
            appName = "Network Settings";
            appIcon = "📶";
        } else if (titleLower.includes("power") || titleLower.includes("battery") || msgLower.includes("power") || msgLower.includes("battery")) {
            appName = "Power Settings";
            appIcon = "🔋";
        } else if (titleLower.includes("folder") || titleLower.includes("item") || titleLower.includes("custom file") || titleLower.includes("copied") || titleLower.includes("cut") || titleLower.includes("pasted") || titleLower.includes("moved")) {
            appName = "File Explorer";
            appIcon = "📁";
        } else if (titleLower.includes("saved") || titleLower.includes("note") || msgLower.includes("saved") || msgLower.includes("note")) {
            appName = "Notepad";
            appIcon = "🗒️";
        } else if (titleLower.includes("accessibility")) {
            appName = "Ease of Access";
            appIcon = "♿";
        } else if (titleLower.includes("welcome")) {
            appName = "Tips";
            appIcon = "👋";
        }

        const toast = document.createElement('div');
        toast.className = 'win-toast win-glass';
        toast.innerHTML = `
            <div class="win-toast-header">
                <div class="win-toast-app-info">
                    <span class="win-toast-app-icon">${appIcon}</span>
                    <span class="win-toast-app-name">${appName}</span>
                    <span class="win-toast-dot">&bull;</span>
                    <span class="win-toast-time">just now</span>
                </div>
                <button class="win-toast-close-btn" aria-label="Close">
                    <i class="bi bi-x-lg" style="font-size: 10px; font-weight: bold; display: block;"></i>
                </button>
            </div>
            <div class="win-toast-body">
                <div class="win-toast-content-icon">${icon}</div>
                <div class="win-toast-content-text">
                    <div class="win-toast-title">${title}</div>
                    <div class="win-toast-message">${message}</div>
                </div>
            </div>
        `;
        container.insertBefore(toast, container.firstChild); // stack top

        requestAnimationFrame(() => {
            requestAnimationFrame(() => toast.classList.add('show'));
        });

        let dismissTimeout = null;
        const dismiss = () => {
            toast.classList.add('hiding');
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        };

        const startTimer = () => {
            if (duration > 0) {
                dismissTimeout = setTimeout(dismiss, duration);
            }
        };

        const stopTimer = () => {
            if (dismissTimeout) {
                clearTimeout(dismissTimeout);
                dismissTimeout = null;
            }
        };

        // Close button click handling specifically
        const closeBtn = toast.querySelector('.win-toast-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                dismiss();
            });
        }

        // Tap/click dismiss fallback (exclude close btn clicks)
        toast.addEventListener('click', (e) => {
            if (!closeBtn || !closeBtn.contains(e.target)) {
                dismiss();
            }
        });

        // Pause auto-dismiss on hover
        toast.addEventListener('mouseenter', stopTimer);
        toast.addEventListener('mouseleave', startTimer);

        // Start initial auto-dismiss timer
        startTimer();
    };

    // --- Clock Logic ---
    function updateClock() {
        const now = new Date();
        
        // Time format: HH:MM (12-hour with AM/PM for taskbar, 24h or 12h for lock screen)
        let hours = now.getHours();
        let minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        
        hours = hours % 12;
        hours = hours ? hours : 12; // the hour '0' should be '12'
        minutes = minutes < 10 ? '0' + minutes : minutes;
        
        const timeStrTaskbar = `${hours}:${minutes} ${ampm}`;
        const timeStrLock = `${hours}:${minutes}`;

        // Date format
        const optionsLock = { weekday: 'long', month: 'long', day: 'numeric' };
        const dateStrLock = now.toLocaleDateString(undefined, optionsLock);
        
        const optionsTaskbar = { month: 'numeric', day: 'numeric', year: 'numeric' };
        const dateStrTaskbar = now.toLocaleDateString(undefined, optionsTaskbar);

        // Update DOM
        if(lockTime) lockTime.textContent = timeStrLock;
        if(lockDate) lockDate.textContent = dateStrLock;
        if(taskbarTime) taskbarTime.textContent = timeStrTaskbar;
        if(taskbarDate) taskbarDate.textContent = dateStrTaskbar;
    }

    // Initialize clock and set interval
    updateClock();
    setInterval(updateClock, 1000);

    // --- Lock Screen Logic ---
    lockScreen.addEventListener('click', () => {
        lockScreen.classList.add('unlocked');
        // Keep z-index high during transition, then reset to fallback CSS z-index
        setTimeout(() => {
            if (lockScreen.classList.contains('unlocked')) {
                lockScreen.style.zIndex = '';
            }
        }, 600);
    });

    // --- Start Menu Logic ---
    function toggleStartMenu() {
        const isClosed = !startMenu.classList.contains('show');
        if (isClosed) {
            startMenu.style.display = 'flex';
            // Trigger reflow for animation
            void startMenu.offsetWidth;
            startMenu.classList.remove('d-none');
            startMenu.classList.add('show');
            startBtn.classList.add('active');
            
            if (window.keybindings) window.keybindings.registerPanel('start-menu', toggleStartMenu);
            
            // Auto focus search after animation
            setTimeout(() => {
                const searchInput = document.getElementById('start-search-input');
                if(searchInput) searchInput.focus();
            }, 300);
            
        } else {
            startMenu.classList.remove('show');
            startBtn.classList.remove('active');
            if (window.keybindings) window.keybindings.unregisterPanel('start-menu');
            document.getElementById('power-menu').classList.add('d-none');
            
            // Reset searches on close
            if (searchInput) {
                searchInput.value = '';
                const event = new Event('input', { bubbles: true });
                searchInput.dispatchEvent(event);
            }
            if (taskbarSearchInput) {
                taskbarSearchInput.value = '';
            }
            
            // Wait for animation to finish before hiding
            setTimeout(() => {
                if (!startMenu.classList.contains('show')) {
                    startMenu.style.display = 'none';
                    startMenu.classList.add('d-none');
                }
            }, 300);
        }
    }

    startBtn.addEventListener('click', toggleStartMenu);

    function toggleActionCenter() {
        const isClosed = !actionCenter.classList.contains('show');
        if (isClosed) {
            actionCenter.style.display = 'flex';
            void actionCenter.offsetWidth; // Trigger reflow
            actionCenter.classList.remove('d-none');
            actionCenter.classList.add('show');
            if (window.keybindings) window.keybindings.registerPanel('action-center', toggleActionCenter);
        } else {
            actionCenter.classList.remove('show');
            setTimeout(() => {
                if (!actionCenter.classList.contains('show')) {
                    actionCenter.style.display = 'none';
                    actionCenter.classList.add('d-none');
                }
            }, 250);
            if (window.keybindings) window.keybindings.unregisterPanel('action-center');
        }
    }

    document.addEventListener('click', (e) => {
        // Close Start Menu
        const startClosed = startMenu.classList.contains('d-none');
        if (!startClosed && !startMenu.contains(e.target) && !startBtn.contains(e.target) && (!taskbarSearchContainer || !taskbarSearchContainer.contains(e.target))) {
            toggleStartMenu();
        }
        
        // Close Action Center
        const acOpen = actionCenter.classList.contains('show');
        if (acOpen && !actionCenter.contains(e.target) && !e.target.closest('.taskbar-right') && !e.target.closest('#taskbar-clock-container') && !e.target.closest('.sys-clock')) {
            toggleActionCenter();
        }
    });

    // Start Menu Search Logic
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            if (taskbarSearchInput) {
                taskbarSearchInput.value = e.target.value;
            }
            const query = e.target.value.toLowerCase();
            const startScroll = document.getElementById('start-content-scroll');
            if (query.trim() === '') {
                searchResults.classList.add('d-none');
                startScroll.classList.remove('d-none');
            } else {
                startScroll.classList.add('d-none');
                searchResults.classList.remove('d-none');
                
                const allApps = [
                    { id: 'projects', name: 'File Explorer', icon: '📁' },
                    { id: 'about', name: 'Settings', icon: '⚙️' },
                    { id: 'terminal', name: 'Terminal', icon: '💻' },
                    { id: 'contact', name: 'Mail', icon: '📧' },
                    { id: 'gallery', name: 'Photos', icon: '🖼️' },
                    { id: 'taskmgr', name: 'Task Manager', icon: '📊' },
                    { id: 'blog', name: 'Notepad', icon: '🗒️' },
                    { id: 'browser', name: 'Edge', icon: '🌐' }
                ];
                
                const filtered = allApps.filter(app => app.name.toLowerCase().includes(query));
                
                if (filtered.length > 0) {
                    searchResults.innerHTML = filtered.map(app => `
                        <div class="d-flex align-items-center gap-3 p-2 rounded hover-bg cursor-pointer search-result-item" data-app="${app.id}">
                            <div class="fs-4 d-flex align-items-center justify-content-center">${window.FluentIcons[app.id] || app.icon}</div>
                            <div class="fw-bold">${app.name}</div>
                        </div>
                    `).join('');
                    
                    searchResults.querySelectorAll('.search-result-item').forEach(item => {
                        item.addEventListener('click', () => {
                            toggleStartMenu();
                            const appId = item.getAttribute('data-app');
                            if (window.wm && window.apps[appId]) {
                                const appConfig = window.apps[appId];
                                window.wm.openWindow({
                                    id: appId, title: appConfig.title, icon: appConfig.icon,
                                    contentHTML: appConfig.html, width: appConfig.width || 720, height: appConfig.height || 480,
                                    init: appConfig.init
                                });
                            }
                        });
                    });
                } else {
                    searchResults.innerHTML = `<div class="text-center text-white-50 mt-4">No results for '${query}'</div>`;
                }
            }
        });
        
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const firstResult = searchResults.querySelector('.search-result-item');
                if (firstResult) firstResult.click();
            }
        });
    }

    // Taskbar Search Bar Logic
    if (taskbarSearchInput && searchInput) {
        taskbarSearchInput.addEventListener('click', (e) => {
            e.stopPropagation();
            const isClosed = !startMenu.classList.contains('show');
            if (isClosed) {
                toggleStartMenu();
            }
            setTimeout(() => {
                searchInput.focus();
            }, 100);
        });

        taskbarSearchInput.addEventListener('input', (e) => {
            e.stopPropagation();
            const query = e.target.value;
            const isClosed = !startMenu.classList.contains('show');
            if (isClosed) {
                toggleStartMenu();
            }
            searchInput.value = query;
            const event = new Event('input', { bubbles: true });
            searchInput.dispatchEvent(event);
            searchInput.focus();
        });
    }

    if (taskbarSearchContainer && searchInput) {
        taskbarSearchContainer.addEventListener('click', (e) => {
            if (e.target.closest('.mic-icon')) {
                e.stopPropagation();
                window.showToast({
                    icon: '🎙️',
                    title: 'Voice Search',
                    message: 'Listening for voice search query... (Simulated)'
                });
                return;
            }
            
            e.stopPropagation();
            const isClosed = !startMenu.classList.contains('show');
            if (isClosed) {
                toggleStartMenu();
            }
            setTimeout(() => {
                searchInput.focus();
            }, 100);
        });
    }

    // Theme shortcuts
    document.addEventListener('keydown', (e) => {
        // Alt + W (Cycle Wallpapers) - simplify to opening personalize for now
        // Alt + T (Cycle Themes)
        // Win + I (Settings)
        if (e.key.toLowerCase() === 'i' && e.metaKey) {
            e.preventDefault();
            const app = window.apps['about'];
            window.wm.openWindow({ id: 'about', title: app.title, icon: app.icon, contentHTML: app.html, width: app.width, height: app.height, init: app.init });
        }
        if (e.key.toLowerCase() === 't' && e.altKey) {
            e.preventDefault();
            const app = window.apps['personalize'];
            window.wm.openWindow({ id: 'personalize', title: app.title, icon: app.icon, contentHTML: app.html, width: app.width, height: app.height, init: app.init });
        }
    });

    // Quick Settings Actions
    document.getElementById('qs-personalize')?.addEventListener('click', () => {
        if(window.wm && window.apps['personalize']) {
            const app = window.apps['personalize'];
            window.wm.openWindow({
                id: 'personalize', title: app.title, icon: app.icon,
                contentHTML: app.html, width: app.width, height: app.height, init: app.init
            });
            toggleActionCenter(); // close action center
        }
    });

    // Power Menu Logic
    const powerBtn = document.getElementById('start-power-btn');
    const powerMenu = document.getElementById('power-menu');
    if (powerBtn && powerMenu) {
        powerBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            powerMenu.classList.toggle('d-none');
        });
        document.addEventListener('click', (e) => {
            if (!powerMenu.contains(e.target) && !powerBtn.contains(e.target)) {
                powerMenu.classList.add('d-none');
            }
        });

        document.getElementById('btn-sleep').addEventListener('click', () => {
            toggleStartMenu();
            if (lockScreen) {
                lockScreen.classList.remove('unlocked');
                lockScreen.style.zIndex = '999999';
            }
        });

        document.getElementById('btn-restart').addEventListener('click', () => {
            toggleStartMenu();
            const shutdownScreen = document.createElement('div');
            shutdownScreen.className = 'position-fixed top-0 start-0 w-100 h-100 bg-black z-max d-flex flex-column align-items-center justify-content-center text-white';
            shutdownScreen.style.zIndex = '99999';
            shutdownScreen.innerHTML = '<div class="loader-spinner mb-4"></div><div>Restarting...</div>';
            document.body.appendChild(shutdownScreen);
            setTimeout(() => location.reload(), 2000);
        });

        document.getElementById('btn-shutdown').addEventListener('click', () => {
            toggleStartMenu();
            const shutdownScreen = document.createElement('div');
            shutdownScreen.className = 'position-fixed top-0 start-0 w-100 h-100 bg-black z-max d-flex flex-column align-items-center justify-content-center text-white';
            shutdownScreen.style.zIndex = '99999';
            shutdownScreen.innerHTML = '<div class="loader-spinner mb-4"></div><div>Shutting down...</div>';
            document.body.appendChild(shutdownScreen);
            setTimeout(() => {
                shutdownScreen.innerHTML = '';
            }, 2000);
        });
    }

    // Start Menu App Clicks
    document.querySelectorAll('.start-icon, .rec-item').forEach(icon => {
        icon.addEventListener('click', () => {
            const appId = icon.getAttribute('data-app');
            if (appId && window.wm && window.apps[appId]) {
                const appConfig = window.apps[appId];
                window.wm.openWindow({
                    id: appId, title: appConfig.title, icon: appConfig.icon,
                    contentHTML: appConfig.html, width: appConfig.width || 720, height: appConfig.height || 480,
                    init: appConfig.init
                });
                toggleStartMenu();
            }
        });
    });

    // Taskbar Pinned App Clicks & Tooltips
    const customTooltip = document.createElement('div');
    customTooltip.className = 'win-tooltip';
    document.body.appendChild(customTooltip);
    let tooltipTimeout;

    document.querySelectorAll('.pinned-app, .taskbar-btn').forEach(icon => {
        const title = icon.getAttribute('title');
        if (title) {
            icon.removeAttribute('title'); // Disable native tooltip
            icon.addEventListener('mouseenter', (e) => {
                tooltipTimeout = setTimeout(() => {
                    customTooltip.textContent = title;
                    const rect = icon.getBoundingClientRect();
                    customTooltip.style.left = `${rect.left + rect.width / 2}px`;
                    customTooltip.style.top = `${rect.top - 36}px`;
                    customTooltip.classList.add('show');
                }, 500);
            });
            icon.addEventListener('mouseleave', () => {
                clearTimeout(tooltipTimeout);
                customTooltip.classList.remove('show');
            });
            icon.addEventListener('click', () => {
                clearTimeout(tooltipTimeout);
                customTooltip.classList.remove('show');
            });
        }

        if (icon.classList.contains('pinned-app')) {
            icon.addEventListener('click', () => {
                const appId = icon.getAttribute('data-app');
                if (appId && window.wm && window.apps[appId]) {
                    window.wm.openWindow({
                        id: appId, title: window.apps[appId].title, icon: window.apps[appId].icon,
                        contentHTML: window.apps[appId].html, width: window.apps[appId].width || 720, height: window.apps[appId].height || 480,
                        init: window.apps[appId].init
                    });
                }
            });

            // Right click context menu
            icon.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                const appId = icon.getAttribute('data-app');
                const win = window.wm.windows[appId];
                
                let menu = document.getElementById('taskbar-context-menu');
                if (!menu) {
                    menu = document.createElement('div');
                    menu.id = 'taskbar-context-menu';
                    menu.className = 'win-context-menu d-none';
                    document.body.appendChild(menu);
                }
                
                menu.innerHTML = `
                    <div class="ctx-item" id="ctx-tb-open">
                        <span class="ctx-icon">▶</span><span class="ctx-text">Open</span>
                    </div>
                    <div class="ctx-item" id="ctx-tb-unpin">
                        <span class="ctx-icon">📌</span><span class="ctx-text">Unpin from taskbar</span>
                    </div>
                    ${win && win.state !== 'minimized' && win.state !== 'closed' ? `
                    <div class="ctx-divider"></div>
                    <div class="ctx-item text-danger" id="ctx-tb-close">
                        <span class="ctx-icon">✕</span><span class="ctx-text">Close window</span>
                    </div>
                    ` : ''}
                `;
                
                menu.classList.remove('d-none');
                menu.style.left = `${e.clientX}px`;
                menu.style.top = `${e.clientY - menu.offsetHeight - 10}px`; // Above taskbar
                
                const hideMenu = () => {
                    menu.classList.add('d-none');
                    document.removeEventListener('click', hideMenu);
                };
                setTimeout(() => document.addEventListener('click', hideMenu), 10);
                
                document.getElementById('ctx-tb-open').onclick = () => icon.click();
                document.getElementById('ctx-tb-unpin').onclick = () => icon.remove();
                if(document.getElementById('ctx-tb-close')) {
                    document.getElementById('ctx-tb-close').onclick = () => window.wm.closeWindow(appId);
                }
            });
        }
    });

    // --- System Tray Interactions ---
    const trayWifi = document.getElementById('tray-wifi');
    if (trayWifi) trayWifi.addEventListener('click', () => window.showToast({ icon: '📶', title: 'Network', message: 'Connected to Portfolio Network' }));

    const trayBattery = document.getElementById('tray-battery');
    if (trayBattery) trayBattery.addEventListener('click', () => window.showToast({ icon: '🔋', title: 'Power', message: 'Battery at 87% (Plugged in)' }));

    const trayFocus = document.getElementById('tray-focus');
    let focusAssistOn = false;
    if (trayFocus) {
        trayFocus.addEventListener('click', () => {
            focusAssistOn = !focusAssistOn;
            if (focusAssistOn) {
                trayFocus.classList.add('text-primary');
                window.showToast({ icon: '🌙', title: 'Focus Assist', message: 'Focus Assist On — notifications paused' });
            } else {
                trayFocus.classList.remove('text-primary');
                window.showToast({ icon: '☀️', title: 'Focus Assist', message: 'Focus Assist Off' });
            }
        });
    }

    const trayBell = document.getElementById('tray-bell');
    if (trayBell) {
        trayBell.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleActionCenter();
        });
    }

    // Override showToast to respect Focus Assist
    const originalShowToast = window.showToast;
    window.showToast = function(options) {
        if (focusAssistOn) return; // Suppress
        if (originalShowToast) originalShowToast(options);
    };

    // --- Initialize Desktop Snapping Grid System ---
    if (window.iconGrid && typeof window.iconGrid.init === 'function') {
        window.iconGrid.init();
    }

    // --- Titlebar Context Menu ---
    window.showTitlebarContextMenu = function(e, id, state) {
        let menu = document.getElementById('titlebar-context-menu');
        if (!menu) {
            menu = document.createElement('div');
            menu.id = 'titlebar-context-menu';
            menu.className = 'win-context-menu d-none';
            document.body.appendChild(menu);
        }
        
        menu.innerHTML = `
            <div class="ctx-item ${state === 'open' ? 'disabled' : ''}" id="ctx-restore">
                <span class="ctx-icon">↩</span><span class="ctx-text">Restore</span>
            </div>
            <div class="ctx-item" id="ctx-move">
                <span class="ctx-icon">←</span><span class="ctx-text">Move</span>
            </div>
            <div class="ctx-item" id="ctx-size">
                <span class="ctx-icon">↔</span><span class="ctx-text">Size</span>
            </div>
            <div class="ctx-item" id="ctx-minimize">
                <span class="ctx-icon">–</span><span class="ctx-text">Minimize</span>
            </div>
            <div class="ctx-item ${state === 'maximized' ? 'disabled' : ''}" id="ctx-maximize">
                <span class="ctx-icon">□</span><span class="ctx-text">Maximize</span>
            </div>
            <div class="ctx-divider"></div>
            <div class="ctx-item text-danger" id="ctx-close">
                <span class="ctx-icon">✕</span><span class="ctx-text">Close</span><span class="ctx-shortcut">Alt+F4</span>
            </div>
        `;
        
        menu.classList.remove('d-none');
        menu.style.left = `${e.clientX}px`;
        menu.style.top = `${e.clientY}px`;
        
        // Hide on click anywhere
        const hideMenu = () => {
            menu.classList.add('d-none');
            document.removeEventListener('click', hideMenu);
        };
        setTimeout(() => document.addEventListener('click', hideMenu), 10);
        
        // Handlers
        document.getElementById('ctx-restore').onclick = () => { if(state !== 'open') window.wm.toggleMaximize(id); };
        document.getElementById('ctx-minimize').onclick = () => window.wm.minimizeWindow(id);
        document.getElementById('ctx-maximize').onclick = () => { if(state !== 'maximized') window.wm.toggleMaximize(id); };
        document.getElementById('ctx-close').onclick = () => window.wm.closeWindow(id);
    };

    const clockContainer = document.querySelector('.sys-clock').parentElement;
    clockContainer.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleActionCenter();
    });

    // --- Notification Center Logic ---
    const notifList = document.getElementById('notification-list');
    const clearNotifsBtn = document.getElementById('clear-notifs');

    function updateNotificationState() {
        if (!notifList) return;
        const cards = notifList.querySelectorAll('.notif-card');
        if (cards.length === 0) {
            if (clearNotifsBtn) clearNotifsBtn.style.setProperty('display', 'none', 'important');
            if (!notifList.querySelector('.empty-state')) {
                notifList.innerHTML = '<div class="text-white-50 small text-center mt-4 empty-state">No new notifications</div>';
            }
        } else {
            if (clearNotifsBtn) clearNotifsBtn.style.setProperty('display', 'block', 'important');
        }
    }

    function bindNotificationCloses() {
        if (!notifList) return;
        notifList.querySelectorAll('.notif-close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const card = btn.closest('.notif-card');
                if (card) {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.remove();
                        updateNotificationState();
                    }, 250);
                }
            });
        });
    }

    if (clearNotifsBtn) {
        clearNotifsBtn.addEventListener('click', () => {
            const cards = notifList.querySelectorAll('.notif-card');
            if (cards.length > 0) {
                cards.forEach(card => {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                });
                setTimeout(() => {
                    notifList.innerHTML = '';
                    updateNotificationState();
                }, 250);
            } else {
                updateNotificationState();
            }
        });
    }

    bindNotificationCloses();
    updateNotificationState();

    // --- Centralized CV Export Logic ---
    window.downloadCV_PDF = function() {
        const data = window.portfolioData;
        if (!data) return;

        window.showToast({ icon: '📥', title: 'Downloading CV (PDF)', message: 'Generating document...' });

        const doGenerate = () => {
            try {
                const tempDiv = document.createElement('div');
                tempDiv.style.padding = '40px';
                tempDiv.style.color = '#333333';
                tempDiv.style.fontFamily = "'Segoe UI', Roboto, sans-serif";
                tempDiv.style.backgroundColor = '#ffffff';
                tempDiv.style.fontSize = '12px';
                tempDiv.style.lineHeight = '1.5';
                
                tempDiv.innerHTML = `
                    <div style="text-align: center; border-bottom: 2px solid #0078D4; padding-bottom: 12px; margin-bottom: 20px;">
                        <h1 style="margin: 0; font-size: 26px; color: #111111; font-weight: 700; letter-spacing: 0.5px;">${data.name || 'Odeiran Blosson T.'}</h1>
                        <div style="font-size: 14px; color: #0078D4; font-weight: 600; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px;">${data.title || 'Frontend Developer'}</div>
                        <div style="font-size: 11px; color: #666666; margin-top: 8px;">
                            ${data.contact.email ? `✉ ${data.contact.email}` : ''} 
                            ${data.contact.linkedin ? ` | 🔗 ${data.contact.linkedin.replace('https://', '')}` : ''}
                            ${data.contact.github ? ` | 💻 ${data.contact.github.replace('https://', '')}` : ''}
                        </div>
                    </div>

                    <div style="margin-bottom: 18px;">
                        <h2 style="font-size: 13px; color: #0078D4; margin: 0 0 6px 0; border-bottom: 1px solid #e0e0e0; padding-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px;">Professional Summary</h2>
                        <p style="margin: 0; text-align: justify; font-size: 11.5px; color: #444444;">${data.bio || ''}</p>
                    </div>

                    <div style="margin-bottom: 18px;">
                        <h2 style="font-size: 13px; color: #0078D4; margin: 0 0 8px 0; border-bottom: 1px solid #e0e0e0; padding-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px;">Key Skills</h2>
                        <div style="display: flex; flex-direction: column; gap: 4px;">
                            ${(data.skills || []).map(cat => `
                                <div style="font-size: 11.5px;">
                                    <strong style="color: #111111;">${cat.category}:</strong> 
                                    <span style="color: #444444;">${cat.items.map(s => `${s.name} (${s.level}%)`).join(', ')}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div style="margin-bottom: 18px;">
                        <h2 style="font-size: 13px; color: #0078D4; margin: 0 0 8px 0; border-bottom: 1px solid #e0e0e0; padding-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px;">Work Experience</h2>
                        ${(data.experience || []).map(exp => `
                            <div style="margin-bottom: 10px;">
                                <div style="display: flex; justify-content: space-between; align-items: baseline;">
                                    <span style="font-size: 12px; font-weight: 700; color: #111111;">${exp.role}</span>
                                    <span style="font-size: 11px; color: #666666; font-weight: 600;">${exp.period}</span>
                                </div>
                                <div style="font-size: 11px; color: #0078D4; font-weight: 600; margin-bottom: 3px;">${exp.company}</div>
                                <p style="margin: 0 0 4px 0; font-size: 11px; color: #444444; text-align: justify;">${exp.description}</p>
                                ${exp.techUsed && exp.techUsed.length ? `<div style="font-size: 10px; color: #666666; font-style: italic;"><strong>Technologies used:</strong> ${exp.techUsed.join(', ')}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>

                    <div style="margin-bottom: 18px;">
                        <h2 style="font-size: 13px; color: #0078D4; margin: 0 0 8px 0; border-bottom: 1px solid #e0e0e0; padding-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px;">Education</h2>
                        ${(data.education || []).map(ed => `
                            <div style="margin-bottom: 6px; display: flex; justify-content: space-between; align-items: baseline;">
                                <div>
                                    <span style="font-size: 12px; font-weight: 700; color: #111111;">${ed.degree}</span>
                                    <div style="font-size: 11px; color: #0078D4; font-weight: 600;">${ed.school}</div>
                                </div>
                                <span style="font-size: 11px; color: #666666; font-weight: 600;">${ed.year}</span>
                            </div>
                        `).join('')}
                    </div>

                    ${data.projects && data.projects.length ? `
                    <div style="margin-bottom: 10px;">
                        <h2 style="font-size: 13px; color: #0078D4; margin: 0 0 8px 0; border-bottom: 1px solid #e0e0e0; padding-bottom: 3px; text-transform: uppercase; letter-spacing: 0.5px;">Key Projects</h2>
                        ${data.projects.map(proj => `
                            <div style="margin-bottom: 8px;">
                                <div style="font-size: 12px; font-weight: 700; color: #111111;">${proj.name}</div>
                                <p style="margin: 0 0 2px 0; font-size: 11px; color: #444444;">${proj.description}</p>
                                ${proj.tech && proj.tech.length ? `<div style="font-size: 10px; color: #666666; font-style: italic;"><strong>Technologies:</strong> ${proj.tech.join(', ')}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                    ` : ''}
                `;

                const opt = {
                    margin:       15,
                    filename:     `${(data.name || 'CV').replace(/\s+/g, '_')}_CV.pdf`,
                    image:        { type: 'jpeg', quality: 0.98 },
                    html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
                    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };

                html2pdf().set(opt).from(tempDiv).save().then(() => {
                    window.showToast({ icon: '✅', title: 'CV Downloaded', message: 'PDF document saved successfully.' });
                }).catch(err => {
                    console.error("PDF generation failed:", err);
                    window.showToast({ icon: '❌', title: 'Error', message: 'Could not generate PDF.' });
                });

            } catch (e) {
                console.error("PDF generation failed:", e);
            }
        };

        if (window.html2pdf) {
            doGenerate();
        } else {
            const s = document.createElement('script');
            s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
            s.onload = doGenerate;
            s.onerror = () => {
                window.showToast({ icon: '❌', title: 'Download failed', message: 'Could not load PDF library.' });
            };
            document.head.appendChild(s);
        }
    };

    window.downloadCV_DOCX = function() {
        const data = window.portfolioData;
        if (!data) return;

        window.showToast({ icon: '📥', title: 'Downloading CV (.docx)', message: 'Generating document...' });

        const doGenerate = () => {
            try {
                const { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle } = window.docx;
                const sectionTitle = (text) => new Paragraph({
                    children: [new TextRun({ text, bold: true, size: 26, color: '0078D4' })],
                    spacing: { before: 300, after: 100 },
                    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '0078D4' } }
                });
                const body = [];
                body.push(new Paragraph({ children: [new TextRun({ text: data.name || '', bold: true, size: 52 })], alignment: AlignmentType.CENTER }));
                body.push(new Paragraph({ children: [new TextRun({ text: data.title || '', size: 28, color: '555555' })], alignment: AlignmentType.CENTER, spacing: { after: 80 } }));
                if (data.contact) {
                    const contacts = [data.contact.email, data.contact.github, data.contact.linkedin].filter(Boolean);
                    body.push(new Paragraph({ children: [new TextRun({ text: contacts.join(' | '), size: 20, color: '777777' })], alignment: AlignmentType.CENTER, spacing: { after: 200 } }));
                }
                body.push(sectionTitle('ABOUT'));
                body.push(new Paragraph({ children: [new TextRun({ text: data.bio || '', size: 22 })], spacing: { after: 200 } }));
                body.push(sectionTitle('SKILLS'));
                (data.skills || []).forEach(cat => {
                    body.push(new Paragraph({ children: [new TextRun({ text: cat.category, bold: true, size: 22 })], spacing: { before: 100 } }));
                    body.push(new Paragraph({ children: [new TextRun({ text: cat.items.map(s => `${s.name} (${s.level}%)`).join('  ·  '), size: 20, color: '444444' })], spacing: { after: 80 } }));
                });
                body.push(sectionTitle('EXPERIENCE'));
                (data.experience || []).forEach(exp => {
                    body.push(new Paragraph({ children: [new TextRun({ text: exp.role, bold: true, size: 24 })], spacing: { before: 120 } }));
                    body.push(new Paragraph({ children: [new TextRun({ text: `${exp.company}  |  ${exp.period}`, size: 20, color: '0078D4' })] }));
                    body.push(new Paragraph({ children: [new TextRun({ text: exp.description, size: 20, color: '555555' })], spacing: { after: 100 } }));
                    if (exp.techUsed && exp.techUsed.length) body.push(new Paragraph({ children: [new TextRun({ text: 'Tech: ' + exp.techUsed.join(', '), size: 18, italics: true, color: '777777' })], spacing: { after: 80 } }));
                });
                body.push(sectionTitle('EDUCATION'));
                (data.education || []).forEach(ed => {
                    body.push(new Paragraph({ children: [new TextRun({ text: ed.degree, bold: true, size: 24 })], spacing: { before: 120 } }));
                    body.push(new Paragraph({ children: [new TextRun({ text: `${ed.school}  |  ${ed.year}`, size: 20, color: '0078D4' })] }));
                    if (ed.honors) body.push(new Paragraph({ children: [new TextRun({ text: '🏆 ' + ed.honors, size: 20, color: '555555' })], spacing: { after: 80 } }));
                });
                if (data.projects && data.projects.length) {
                    body.push(sectionTitle('PROJECTS'));
                    data.projects.forEach(proj => {
                        body.push(new Paragraph({ children: [new TextRun({ text: proj.name, bold: true, size: 24 })], spacing: { before: 120 } }));
                        body.push(new Paragraph({ children: [new TextRun({ text: proj.description, size: 20, color: '555555' })] }));
                        if (proj.tech && proj.tech.length) body.push(new Paragraph({ children: [new TextRun({ text: 'Technologies: ' + proj.tech.join(', '), size: 18, italics: true, color: '777777' })], spacing: { after: 80 } }));
                    });
                }
                const doc = new Document({ sections: [{ properties: {}, children: body }] });
                Packer.toBlob(doc).then(blob => {
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url; a.download = `${(data.name || 'CV').replace(/\s+/g, '_')}_CV.docx`; a.click();
                    URL.revokeObjectURL(url);
                    window.showToast({ icon: '✅', title: 'CV Downloaded', message: 'Word document saved successfully.' });
                }).catch(err => {
                    console.error('Packer error:', err);
                    window.showToast({ icon: '❌', title: 'Error', message: 'Could not generate document.' });
                });
            } catch(e) {
                console.error('docx error:', e);
                window.showToast({ icon: '❌', title: 'Error', message: 'Could not generate document.' });
            }
        };

        if (window.docx && window.docx.Packer) {
            doGenerate();
        } else {
            const s = document.createElement('script');
            s.src = 'https://unpkg.com/docx@8.5.0/build/index.umd.js';
            s.onload = doGenerate;
            s.onerror = () => {
                window.showToast({ icon: '❌', title: 'Download failed', message: 'Could not load DOCX library.' });
            };
            document.head.appendChild(s);
        }
    };

    // --- Quick Settings Actions ---
    document.getElementById('qs-cv').addEventListener('click', (e) => {
        e.stopPropagation();
        window.showToast({
            icon: '📥',
            title: 'Download CV',
            message: `Select a format to download the curriculum vitae:<br>
                <div class="mt-2 d-flex gap-2" style="pointer-events: auto;">
                    <button id="toast-dl-pdf" class="btn btn-sm btn-primary" style="font-size: 0.72rem; padding: 4px 10px; border-radius: 4px; border: none; background: var(--win-accent); color: white;">Download PDF</button>
                    <button id="toast-dl-docx" class="btn btn-sm btn-secondary" style="font-size: 0.72rem; padding: 4px 10px; border-radius: 4px; border: 1px solid var(--win-border); background: var(--win-bg-hover); color: var(--win-text);">Download DOCX</button>
                </div>
            `,
            duration: 8000
        });

        setTimeout(() => {
            const pdfBtn = document.getElementById('toast-dl-pdf');
            const docxBtn = document.getElementById('toast-dl-docx');
            
            if (pdfBtn) {
                pdfBtn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    window.downloadCV_PDF();
                    const toastEl = pdfBtn.closest('.win-toast');
                    if (toastEl) {
                        toastEl.classList.add('hiding');
                        toastEl.classList.remove('show');
                        setTimeout(() => toastEl.remove(), 400);
                    }
                });
            }
            if (docxBtn) {
                docxBtn.addEventListener('click', (ev) => {
                    ev.stopPropagation();
                    window.downloadCV_DOCX();
                    const toastEl = docxBtn.closest('.win-toast');
                    if (toastEl) {
                        toastEl.classList.add('hiding');
                        toastEl.classList.remove('show');
                        setTimeout(() => toastEl.remove(), 400);
                    }
                });
            }
        }, 50);
    });

    document.getElementById('qs-github').addEventListener('click', () => {
        try { const u = new URL(window.portfolioData.contact.github); window.open(u.href, '_blank', 'noopener'); } catch (e) { console.warn('Invalid github url'); }
    });
    document.getElementById('qs-linkedin').addEventListener('click', () => {
        try { const u = new URL(window.portfolioData.contact.linkedin); window.open(u.href, '_blank', 'noopener'); } catch (e) { console.warn('Invalid linkedin url'); }
    });
    
    let fontSizeIncreased = false;
    document.getElementById('qs-a11y').addEventListener('click', () => {
        fontSizeIncreased = !fontSizeIncreased;
        document.body.style.fontSize = fontSizeIncreased ? '1.1rem' : '1rem';
        window.showToast({ icon: '♿', title: 'Accessibility', message: `Font size ${fontSizeIncreased ? 'increased' : 'reset'}.` });
        updateQuickSettingsVisuals();
    });

    document.getElementById('qs-personalize').addEventListener('click', () => {
        const app = window.apps['personalize'];
        if (app && window.wm) {
            window.wm.openWindow({ id: 'personalize', title: app.title, icon: app.icon, contentHTML: app.html, width: app.width, height: app.height, init: app.init });
            toggleActionCenter();
        }
    });

    // --- Quick Settings Visual State Manager ---
    function updateQuickSettingsVisuals() {
        const themeBtn = document.getElementById('qs-theme');
        if (themeBtn) {
            if (window.themeState && window.themeState.colors) {
                currentTheme = window.themeState.colors.mode;
            }
            const isDark = currentTheme === 'dark';
            if (isDark) {
                themeBtn.classList.add('active');
                themeBtn.innerHTML = '<i class="bi bi-moon-fill fs-4"></i>';
                themeBtn.title = 'Switch to Light Theme';
            } else {
                themeBtn.classList.remove('active');
                themeBtn.innerHTML = '<i class="bi bi-sun-fill fs-4"></i>';
                themeBtn.title = 'Switch to Dark Theme';
            }
        }

        const a11yBtn = document.getElementById('qs-a11y');
        if (a11yBtn) {
            if (fontSizeIncreased) {
                a11yBtn.classList.add('active');
            } else {
                a11yBtn.classList.remove('active');
            }
        }
    }

    // --- Theme Logic ---
    let currentTheme = (window.themeState && window.themeState.colors) ? window.themeState.colors.mode : 'dark';
    
    function applyTheme(theme) {
        currentTheme = theme;
        if (window.themeState && window.saveTheme) {
            window.themeState.colors.mode = theme;
            window.themeState.colors.appMode = theme;
            window.themeState.colors.windowsMode = theme;
            window.saveTheme();
        } else {
            if (theme === 'light') {
                document.body.classList.add('theme-light');
                document.body.classList.remove('theme-dark');
                document.documentElement.classList.add('theme-light');
            } else {
                document.body.classList.add('theme-dark');
                document.body.classList.remove('theme-light');
                document.documentElement.classList.remove('theme-light');
            }
            localStorage.setItem('portfolio_theme', theme);
        }
        updateQuickSettingsVisuals();
    }
    applyTheme(currentTheme);

    document.getElementById('qs-theme').addEventListener('click', () => {
        applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
        window.showToast({
            icon: currentTheme === 'dark' ? '🌙' : '☀️',
            title: 'Theme Changed',
            message: `${currentTheme === 'dark' ? 'Dark' : 'Light'} mode is now active.`,
            duration: 2000
        });
    });

    // --- Wallpaper Logic ---
    const wallpaperKey = 'portfolio_wallpaper';
    const wallpapers = [
        'assets/wallpaper.jpg',
        'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1920&q=80',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1920&q=80',
        'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1920&q=80',
        'https://images.unsplash.com/photo-1518655048521-f130df041f66?auto=format&fit=crop&w=1920&q=80',
        'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1920&q=80'
    ];
    
    function applyWallpaper(url) {
        desktop.style.backgroundImage = `url('${url}')`;
        lockScreen.style.backgroundImage = `url('${url}')`;
        localStorage.setItem(wallpaperKey, url);
        
        // Synchronize with personalization themeState if loaded
        if (window.themeState && window.themeState.wallpaper) {
            window.themeState.wallpaper.type = 'picture';
            window.themeState.wallpaper.value = url;
            if (window.saveTheme) {
                window.saveTheme();
            }
        }
    }
    window.applyWallpaper = applyWallpaper;
    
    // Check if personalization themeState contains a saved custom wallpaper first
    let savedBg = wallpapers[0];
    const savedThemeRaw = localStorage.getItem('portfolio_theme');
    if (savedThemeRaw) {
        try {
            const parsed = JSON.parse(savedThemeRaw);
            if (parsed && parsed.wallpaper && parsed.wallpaper.value) {
                savedBg = parsed.wallpaper.value;
            }
        } catch (e) {}
    } else {
        const legacyBg = localStorage.getItem(wallpaperKey);
        if (legacyBg) savedBg = legacyBg;
    }
    applyWallpaper(savedBg);

    const grid = document.getElementById('wallpaper-grid');
    if (grid) {
        wallpapers.forEach(url => {
            const div = document.createElement('div');
            div.className = 'col';
            div.innerHTML = `<div class="wallpaper-thumb ${url === (savedBg || wallpapers[0]) ? 'selected' : ''}" style="background-image: url('${url}')"></div>`;
            div.addEventListener('click', () => {
                grid.querySelectorAll('.wallpaper-thumb').forEach(t => t.classList.remove('selected'));
                div.querySelector('.wallpaper-thumb').classList.add('selected');
                applyWallpaper(url);
                wallpaperModal.classList.add('d-none');
            });
            grid.appendChild(div);
        });
    }

    document.getElementById('close-wallpaper').addEventListener('click', () => wallpaperModal.classList.add('d-none'));

}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
    initPortfolio();
}
