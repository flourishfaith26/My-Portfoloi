function initSnapLayouts() {
    const snapPanel = document.createElement('div');
    snapPanel.id = 'snap-layouts-panel';
    snapPanel.className = 'position-absolute win-glass shadow-lg rounded p-2 d-none z-max d-flex flex-wrap gap-2';
    snapPanel.style.width = '240px';
    snapPanel.style.zIndex = '1100';
    
    // Create 6 layout options (SVG diagrams)
    const layouts = [
        { id: 'half-left', html: '<div class="w-50 h-100 bg-primary rounded-start"></div><div class="w-50 h-100 bg-secondary rounded-end opacity-50"></div>' },
        { id: 'half-right', html: '<div class="w-50 h-100 bg-secondary rounded-start opacity-50"></div><div class="w-50 h-100 bg-primary rounded-end"></div>' },
        { id: 'third-left', html: '<div class="w-33 h-100 bg-primary rounded-start" style="width: 33%"></div><div class="w-66 h-100 bg-secondary rounded-end opacity-50" style="width: 67%"></div>' },
        { id: 'center', html: '<div class="w-25 h-100 bg-secondary rounded-start opacity-50" style="width: 25%"></div><div class="w-50 h-100 bg-primary" style="width: 50%"></div><div class="w-25 h-100 bg-secondary rounded-end opacity-50" style="width: 25%"></div>' },
        { id: 'quad-tl', html: '<div class="w-50 h-50 bg-primary rounded-start" style="position:absolute;top:0;left:0"></div><div class="w-100 h-100 bg-secondary rounded opacity-50"></div>' },
        { id: 'quad-tr', html: '<div class="w-50 h-50 bg-primary rounded-end" style="position:absolute;top:0;right:0"></div><div class="w-100 h-100 bg-secondary rounded opacity-50"></div>' }
    ];

    snapPanel.innerHTML = layouts.map(l => `
        <div class="snap-option position-relative border border-secondary rounded hover-bg" data-layout="${l.id}" style="width: 68px; height: 48px; cursor: pointer; overflow: hidden; padding: 2px;">
            <div class="w-100 h-100 d-flex position-relative gap-1">
                ${l.html}
            </div>
        </div>
    `).join('');

    document.body.appendChild(snapPanel);

    let hoverTimeout = null;
    let activeWindowId = null;

    document.addEventListener('mouseover', (e) => {
        const maxBtn = e.target.closest('.win-control-btn.maximize');
        if (maxBtn) {
            const winEl = maxBtn.closest('.win-window');
            if (!winEl) return;
            activeWindowId = winEl.id.replace('win-', '');
            
            clearTimeout(hoverTimeout);
            hoverTimeout = setTimeout(() => {
                const rect = maxBtn.getBoundingClientRect();
                snapPanel.style.top = `${rect.bottom + 5}px`;
                snapPanel.style.left = `${rect.left - 100}px`;
                snapPanel.classList.remove('d-none');
            }, 500);
        } else if (!snapPanel.contains(e.target) && !e.target.closest('.win-control-btn.maximize')) {
            clearTimeout(hoverTimeout);
            snapPanel.classList.add('d-none');
        }
    });

    document.addEventListener('mouseout', (e) => {
        if (e.target.closest('.win-control-btn.maximize')) {
            clearTimeout(hoverTimeout);
        }
    });

    snapPanel.querySelectorAll('.snap-option').forEach(opt => {
        opt.addEventListener('click', (e) => {
            const layout = opt.getAttribute('data-layout');
            if (window.wm && activeWindowId) {
                const win = window.wm.windows[activeWindowId];
                if (win) {
                    if (win.state !== 'maximized' && win.state !== 'snapped') {
                        win.prevState = { left: win.winEl.style.left, top: win.winEl.style.top, width: win.winEl.style.width, height: win.winEl.style.height };
                    }
                    win.state = 'snapped';
                    win.winEl.style.borderRadius = '0';
                    
                    if (layout === 'half-left') {
                        win.winEl.style.left = '0'; win.winEl.style.top = '0';
                        win.winEl.style.width = '50%'; win.winEl.style.height = '100%';
                    } else if (layout === 'half-right') {
                        win.winEl.style.left = '50%'; win.winEl.style.top = '0';
                        win.winEl.style.width = '50%'; win.winEl.style.height = '100%';
                    } else if (layout === 'third-left') {
                        win.winEl.style.left = '0'; win.winEl.style.top = '0';
                        win.winEl.style.width = '33.33%'; win.winEl.style.height = '100%';
                    } else if (layout === 'center') {
                        win.winEl.style.left = '25%'; win.winEl.style.top = '0';
                        win.winEl.style.width = '50%'; win.winEl.style.height = '100%';
                    } else if (layout === 'quad-tl') {
                        win.winEl.style.left = '0'; win.winEl.style.top = '0';
                        win.winEl.style.width = '50%'; win.winEl.style.height = '50%';
                    } else if (layout === 'quad-tr') {
                        win.winEl.style.left = '50%'; win.winEl.style.top = '0';
                        win.winEl.style.width = '50%'; win.winEl.style.height = '50%';
                    }
                }
            }
            snapPanel.classList.add('d-none');
        });
    });
}

document.addEventListener('DOMContentLoaded', initSnapLayouts);
