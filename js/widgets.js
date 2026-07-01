function initWidgets() {
    const widgetsPanel = document.createElement('div');
    widgetsPanel.id = 'widgets-panel';
    widgetsPanel.className = 'position-fixed h-100 win-glass shadow-lg z-3 p-4 text-white d-flex flex-column gap-3 overflow-auto';
    widgetsPanel.style.cssText = 'width: 380px; left: 0; top: 0; transform: translateX(-100%); transition: transform 0.25s cubic-bezier(0.1, 0.9, 0.2, 1); padding-bottom: 70px !important;';
    
    // Calendar Widget
    const now = new Date();
    const calWidget = `
        <div class="p-3 rounded" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);">
            <h6 class="mb-2 fw-bold">Calendar</h6>
            <div class="text-white-50 small mb-2">${now.toLocaleString('default', { month: 'long' })} ${now.getFullYear()}</div>
            <div class="d-grid gap-1 text-center small" style="grid-template-columns: repeat(7, 1fr);">
                ${['S','M','T','W','T','F','S'].map(d => `<div class="text-white-50">${d}</div>`).join('')}
                ${Array.from({length: 31}, (_, i) => `<div class="p-1 rounded ${i+1 === now.getDate() ? 'bg-primary' : ''}">${i+1}</div>`).join('')}
            </div>
        </div>
    `;

    // Weather Widget
    const weatherWidget = `
        <div class="p-3 rounded" style="background: linear-gradient(135deg, #0078D4 0%, #00b4d8 100%); border: 1px solid rgba(255,255,255,0.2);">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <h6 class="mb-0 fw-bold">Lagos</h6>
                    <div class="fs-1 fw-bold">32°C</div>
                    <div class="small">Partly Cloudy</div>
                </div>
                <div class="fs-1">🌤️</div>
            </div>
        </div>
    `;

    // Stats Widget
    const statsWidget = `
        <div class="p-3 rounded" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);">
            <h6 class="mb-3 fw-bold">GitHub Contributions</h6>
            <div class="d-flex flex-wrap gap-1">
                ${Array.from({length: 60}, () => `<div class="rounded-1" style="width: 12px; height: 12px; background: rgba(57, 211, 83, ${Math.random()});"></div>`).join('')}
            </div>
        </div>
    `;

    const tips = ["Use Win + L to lock screen", "Hover over the maximize button to snap windows", "Press Win + Tab for Task View", "Double-click desktop icons to open"];
    const tipWidget = `
        <div class="p-3 rounded" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);">
            <h6 class="mb-2 fw-bold text-warning">💡 Quick Tip</h6>
            <div class="small text-white-50" id="quick-tip-text">${tips[0]}</div>
        </div>
    `;

    widgetsPanel.innerHTML = `
        <h4 class="mb-2">Widgets</h4>
        ${calWidget}
        ${weatherWidget}
        ${statsWidget}
        ${tipWidget}
    `;

    document.body.appendChild(widgetsPanel);

    setInterval(() => {
        const el = document.getElementById('quick-tip-text');
        if(el) el.textContent = tips[Math.floor(Math.random() * tips.length)];
    }, 10000);

    window.toggleWidgets = function() {
        const isClosed = widgetsPanel.style.transform === 'translateX(-100%)';
        if (isClosed) {
            widgetsPanel.style.transform = 'translateX(0%)';
            if (window.keybindings) window.keybindings.registerPanel('widgets', window.toggleWidgets);
        } else {
            widgetsPanel.style.transform = 'translateX(-100%)';
            if (window.keybindings) window.keybindings.unregisterPanel('widgets');
        }
    };

    document.addEventListener('click', (e) => {
        const isClosed = widgetsPanel.style.transform === 'translateX(-100%)';
        if (!isClosed && !widgetsPanel.contains(e.target) && !e.target.closest('#taskbar-widgets-btn')) {
            window.toggleWidgets();
        }
    });
}

document.addEventListener('DOMContentLoaded', initWidgets);
