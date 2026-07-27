const keybindings = {
    stack: [], 
    konamiCode: ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'],
    konamiIndex: 0,
    
    registerPanel: function(id, closeFn) {
        this.stack = this.stack.filter(p => p.id !== id);
        this.stack.push({ id, closeFn });
    },
    
    unregisterPanel: function(id) {
        this.stack = this.stack.filter(p => p.id !== id);
    },
    
    closeTopPanel: function() {
        if (this.stack.length > 0) {
            const panel = this.stack.pop();
            panel.closeFn();
            return true;
        }
        return false;
    }
};

window.keybindings = keybindings;

document.addEventListener('keydown', (e) => {
    // Escape
    if (e.key === 'Escape') {
        const closed = window.keybindings.closeTopPanel();
        if (closed) { e.preventDefault(); return; }
    }

    // Windows / Meta key bindings
    if (e.metaKey) {
        if (e.key === 'Meta') {
            e.preventDefault();
            const startBtn = document.getElementById('start-btn');
            if (startBtn) startBtn.click();
        }
        else if (e.key.toLowerCase() === 'w') {
            e.preventDefault();
            if (window.toggleWidgets) window.toggleWidgets();
        }
        else if (e.key === 'Tab') {
            e.preventDefault();
            if (window.toggleTaskView) window.toggleTaskView();
        }
        else if (e.key.toLowerCase() === 'l') {
            e.preventDefault();
            const lockScreen = document.getElementById('lock-screen');
            if (lockScreen) {
                lockScreen.classList.remove('unlocked');
                lockScreen.style.zIndex = '999999';
            }
        }
        else if (e.key.toLowerCase() === 'd') {
            e.preventDefault();
            if (window.wm) {
                const openCount = Object.values(window.wm.windows).filter(w => w.state !== 'minimized').length;
                if (openCount > 0) {
                    Object.keys(window.wm.windows).forEach(id => window.wm.minimizeWindow(id));
                } else {
                    Object.keys(window.wm.windows).forEach(id => window.wm.restoreWindow(id));
                }
            }
        }
        else if (e.key.toLowerCase() === 'e') {
            e.preventDefault();
            if (window.wm && window.apps['projects']) window.wm.openWindow({id:'projects', ...window.apps['projects']});
        }
        else if (e.key.toLowerCase() === 'i') {
            e.preventDefault();
            if (window.wm && window.apps['about']) window.wm.openWindow({id:'about', ...window.apps['about']});
        }
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (window.wm && window.wm.activeId) window.wm.toggleMaximize(window.wm.activeId);
        }
        else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (window.wm && window.wm.activeId) {
                const win = window.wm.windows[window.wm.activeId];
                if (win.state === 'maximized') window.wm.toggleMaximize(window.wm.activeId);
                else window.wm.minimizeWindow(window.wm.activeId);
            }
        }
        else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (window.wm && window.wm.activeId) {
                const win = window.wm.windows[window.wm.activeId];
                win.winEl.style.left = '0'; win.winEl.style.top = '0';
                win.winEl.style.width = '50%'; win.winEl.style.height = '100%';
                win.state = 'snapped'; win.winEl.style.borderRadius = '0';
            }
        }
        else if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (window.wm && window.wm.activeId) {
                const win = window.wm.windows[window.wm.activeId];
                win.winEl.style.left = '50%'; win.winEl.style.top = '0';
                win.winEl.style.width = '50%'; win.winEl.style.height = '100%';
                win.state = 'snapped'; win.winEl.style.borderRadius = '0';
            }
        }
    }

    // F5 Desktop Refresh
    if (e.key === 'F5') {
        e.preventDefault();
        if (window.iconGrid && window.iconGrid.refreshDesktop) {
            window.iconGrid.refreshDesktop();
        }
    }

    // Ctrl + Alt + T
    if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        if (window.wm && window.apps['terminal']) window.wm.openWindow({id:'terminal', ...window.apps['terminal']});
    }

    // Alt + F4
    if (e.altKey && e.key === 'F4') {
        e.preventDefault();
        if (window.wm && window.wm.activeId) window.wm.closeWindow(window.wm.activeId);
    }

    // Alt + Tab
    if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        if (window.handleAltTab) window.handleAltTab(e.shiftKey);
    }

    // PrintScreen
    if (e.key === 'PrintScreen') {
        e.preventDefault();
        if (window.showToast) window.showToast({ icon: '📸', title: 'Screenshot Saved', message: 'Screenshot copied to clipboard.' });
    }

    // Konami Code
    if (e.key === keybindings.konamiCode[keybindings.konamiIndex]) {
        keybindings.konamiIndex++;
        if (keybindings.konamiIndex === keybindings.konamiCode.length) {
            keybindings.konamiIndex = 0;
            triggerBSOD();
        }
    } else {
        keybindings.konamiIndex = 0;
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'Alt') {
        if (window.closeAltTab) window.closeAltTab();
    }
});

function triggerBSOD() {
    let bsod = document.getElementById('bsod');
    if (!bsod) {
        bsod = document.createElement('div');
        bsod.id = 'bsod';
        bsod.innerHTML = `
            <div class="fs-1 mb-4">:(</div>
            <div class="fs-3 mb-4">Your portfolio ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.</div>
            <div class="mb-4">100% complete</div>
            <div class="small">
                For more information about this issue and possible fixes, visit https://windows.com/stopcode<br><br>
                If you call a support person, give them this info:<br>
                Stop code: HIRE_THIS_DEVELOPER_IMMEDIATELY
            </div>
        `;
        document.body.appendChild(bsod);
    }
    bsod.classList.add('show');
    setTimeout(() => {
        bsod.classList.remove('show');
    }, 3000);
}
