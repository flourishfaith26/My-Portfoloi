// js/personalization.js

const defaultThemeState = {
    wallpaper: {
        type: 'gradient',
        value: 'linear-gradient(135deg, #0a0a2e 0%, #1a1a6e 30%, #0078D4 60%, #00b4d8 100%)',
        fit: 'cover',
        slideshow: { images: [], interval: 300000, shuffle: false, currentIndex: 0 }
    },
    colors: {
        accent: '#0078D4',
        accentAuto: false,
        accentOn: { taskbar: true, titleBars: true, windowGlow: false },
        transparency: true,
        blurIntensity: 20,
        mode: 'dark',
        windowsMode: 'dark',
        appMode: 'dark',
        highContrast: null
    },
    theme: 'win11-dark',
    fonts: {
        family: 'Segoe UI Variable',
        scale: 100,
        weight: 'regular'
    },
    effects: {
        animations: true,
        windowAnimations: true,
        taskbarAnimations: true,
        shadows: 'normal',
        borderRadius: 8,
        scrollbar: 'auto-hide'
    },
    lockScreen: {
        type: 'picture',
        clockStyle: 'large',
        notifications: true
    },
    savedThemes: []
};

window.themeState = JSON.parse(JSON.stringify(defaultThemeState));

window.applyTheme = function(state) {
    if (!state) return;
    const root = document.documentElement;
    
    // Remove early theme style block to allow inline dynamic modifications
    const earlyStyle = document.getElementById('early-theme-style');
    if (earlyStyle) earlyStyle.remove();
    
    // --- Wallpaper ---
    const desktop = document.getElementById('desktop');
    const lockscreen = document.getElementById('lock-screen');
    const setBg = (el) => {
        if (!el) return;
        if (state.wallpaper.type === 'solid') {
            el.style.backgroundImage = 'none';
            el.style.backgroundColor = state.wallpaper.value;
        } else if (state.wallpaper.type === 'gradient') {
            el.style.backgroundImage = state.wallpaper.value;
            el.style.backgroundColor = 'transparent';
        } else if (state.wallpaper.type === 'picture' || state.wallpaper.type === 'slideshow') {
            el.style.backgroundImage = `url('${state.wallpaper.value}')`;
            el.style.backgroundSize = state.wallpaper.fit || 'cover';
        }
    };
    setBg(desktop);
    setBg(lockscreen);
    
    // --- Colors ---
    root.style.setProperty('--win-accent', state.colors.accent);
    
    if (state.colors.transparency) {
        root.style.setProperty('--win-blur', `${state.colors.blurIntensity}px`);
        root.style.setProperty('--win-taskbar-bg', state.colors.windowsMode === 'light' ? 'rgba(243,243,243,0.85)' : 'rgba(32,32,32,0.85)');
        root.style.setProperty('--win-window-bg', state.colors.appMode === 'light' ? 'rgba(255,255,255,0.9)' : 'rgba(32,32,32,0.9)');
    } else {
        root.style.setProperty('--win-blur', '0px');
        root.style.setProperty('--win-taskbar-bg', state.colors.windowsMode === 'light' ? '#f3f3f3' : '#202020');
        root.style.setProperty('--win-window-bg', state.colors.appMode === 'light' ? '#ffffff' : '#202020');
    }

    if (state.colors.mode === 'light' || state.colors.appMode === 'light') {
        root.style.setProperty('--win-text', '#000000');
        root.style.setProperty('--win-text-secondary', 'rgba(0,0,0,0.7)');
        root.style.setProperty('--win-border', 'rgba(0,0,0,0.1)');
        root.style.setProperty('--win-hover', 'rgba(0,0,0,0.05)');
        root.style.setProperty('--win-bg-hover', 'rgba(0,0,0,0.05)');
        root.style.setProperty('--win-bg-active', 'rgba(0,0,0,0.1)');
        root.style.setProperty('--win-input-bg', 'rgba(255,255,255,0.6)');
        document.documentElement.classList.add('theme-light');
    } else {
        root.style.setProperty('--win-text', '#ffffff');
        root.style.setProperty('--win-text-secondary', 'rgba(255,255,255,0.7)');
        root.style.setProperty('--win-border', 'rgba(255,255,255,0.1)');
        root.style.setProperty('--win-hover', 'rgba(255,255,255,0.08)');
        root.style.setProperty('--win-bg-hover', 'rgba(255,255,255,0.08)');
        root.style.setProperty('--win-bg-active', 'rgba(255,255,255,0.12)');
        root.style.setProperty('--win-input-bg', 'rgba(0,0,0,0.4)');
        document.documentElement.classList.remove('theme-light');
    }

    if (state.colors.highContrast) {
        const hc = state.colors.highContrast;
        if (hc === 'aquatic') { root.style.setProperty('--win-window-bg', '#000000'); root.style.setProperty('--win-text', '#00ffff'); }
        // etc
    }

    // --- Fonts ---
    let fontName = state.fonts.family;
    if (fontName !== 'Segoe UI Variable') {
        const fontId = `gfont-${fontName.replace(/\s+/g, '')}`;
        if (!document.getElementById(fontId)) {
            const link = document.createElement('link');
            link.id = fontId;
            link.rel = 'stylesheet';
            link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, '+')}:wght@300;400;500;700&display=swap`;
            document.head.appendChild(link);
        }
        root.style.setProperty('--win-font', `'${fontName}', sans-serif`);
    } else {
        root.style.setProperty('--win-font', `'Segoe UI Variable', 'Segoe UI', sans-serif`);
    }
    root.style.fontSize = `${state.fonts.scale}%`;

    // --- Effects ---
    if (!state.effects.animations) {
        document.documentElement.classList.add('reduce-motion');
    } else {
        document.documentElement.classList.remove('reduce-motion');
    }
    root.style.setProperty('--win-radius', `${state.effects.borderRadius}px`);

    let shadowMap = { 'none': 'none', 'subtle': '0 4px 12px rgba(0,0,0,0.15)', 'normal': '0 8px 32px rgba(0,0,0,0.3)', 'strong': '0 16px 48px rgba(0,0,0,0.5)' };
    root.style.setProperty('--win-shadow', shadowMap[state.effects.shadows] || shadowMap['normal']);

    if (window.initGithubContributions) {
        window.initGithubContributions();
    }
};

window.saveTheme = function() {
    try {
        localStorage.setItem('portfolio_theme', JSON.stringify(window.themeState));
    } catch(e) {
        console.error("Failed to save theme to localStorage:", e);
        if (e.name === 'QuotaExceededError') {
            alert("Error: The image is too large to save. Try picking a smaller image.");
        }
    }
    window.applyTheme(window.themeState);
};

window.loadTheme = function() {
    const saved = localStorage.getItem('portfolio_theme');
    if (saved) {
        try {
            window.themeState = { ...defaultThemeState, ...JSON.parse(saved) };
        } catch(e) {
            console.error("Failed to load theme");
        }
    }
    window.applyTheme(window.themeState);
};

window.resetTheme = function() {
    window.themeState = JSON.parse(JSON.stringify(defaultThemeState));
    window.saveTheme();
};

// Auto load
window.loadTheme();

// --- Personalize App UI Registration ---
window.apps = window.apps || {};
window.apps['personalize'] = {
    title: "Settings — Personalization",
    icon: '🎨',
    width: 860,
    height: 580,
    html: `
        <div class="d-flex h-100 text-white" id="personalize-app">
            <div class="p-3 d-flex flex-column gap-1" style="width: 220px; background: rgba(0,0,0,0.2); border-right: 1px solid var(--win-border);">
                <h6 class="mb-3 px-2 text-white-50">Personalization</h6>
                <div class="settings-nav-item active" data-target="background">🖼️ Background</div>
                <div class="settings-nav-item" data-target="colors">🎨 Colors</div>
                <div class="settings-nav-item" data-target="themes">🌑 Themes</div>
                <div class="settings-nav-item" data-target="lockscreen">🔒 Lock screen</div>
                <div class="settings-nav-item" data-target="fonts">🖋️ Fonts</div>
                <div class="settings-nav-item" data-target="effects">✨ Effects</div>
            </div>
            <div class="flex-grow-1 d-flex flex-column overflow-hidden position-relative">
                <!-- Live Preview Bar -->
                <div class="p-4 pb-0">
                    <div class="position-relative overflow-hidden rounded shadow-sm d-flex align-items-end justify-content-center" id="pers-live-preview" style="height: 120px; border: 1px solid var(--win-border); background-size: cover; background-position: center;">
                        <div class="w-100 position-absolute bottom-0" style="height: 18%; background: var(--win-taskbar-bg); backdrop-filter: blur(10px); border-top: 1px solid var(--win-border); display: flex; align-items: center; justify-content: center;">
                            <div style="width: 8px; height: 3px; background: var(--win-accent); border-radius: 2px;"></div>
                        </div>
                        <div class="position-absolute shadow-sm" style="width: 120px; height: 80px; left: 20%; top: 20px; background: var(--win-window-bg); border-radius: var(--win-radius); border: 1px solid var(--win-border); backdrop-filter: blur(10px);"></div>
                    </div>
                    <div class="text-center mt-2 small text-white-50" id="pers-theme-label">Windows 11 Custom</div>
                </div>
                
                <!-- Content -->
                <div class="flex-grow-1 p-4 overflow-auto position-relative" id="pers-content-container"></div>
                
                <div class="p-3 border-top d-flex justify-content-end" style="border-color: var(--win-border);">
                    <button class="btn btn-sm btn-outline-danger" id="pers-reset-btn">Restore defaults</button>
                </div>
            </div>
        </div>
    `,
    init: function(winEl) {
        const navItems = winEl.querySelectorAll('.settings-nav-item');
        const container = winEl.querySelector('#pers-content-container');
        const preview = winEl.querySelector('#pers-live-preview');
        
        const updateLivePreview = () => {
            const st = window.themeState;
            if (st.wallpaper.type === 'gradient') {
                preview.style.backgroundImage = st.wallpaper.value;
                preview.style.backgroundColor = 'transparent';
            } else if (st.wallpaper.type === 'solid') {
                preview.style.backgroundImage = 'none';
                preview.style.backgroundColor = st.wallpaper.value;
            }
        };

        const renderBackground = () => {
            const st = window.themeState;
            container.innerHTML = `
                <h4 class="mb-4">Personalize your background</h4>
                <div class="mb-4">
                    <label class="form-label text-white-50 small mb-2">Background Type</label>
                    <select class="form-select win-input w-50" id="bg-type">
                        <option value="picture" ${st.wallpaper.type === 'picture' ? 'selected' : ''}>Picture</option>
                        <option value="solid" ${st.wallpaper.type === 'solid' ? 'selected' : ''}>Solid Color</option>
                        <option value="gradient" ${st.wallpaper.type === 'gradient' ? 'selected' : ''}>Gradient (Built-in)</option>
                        <option value="slideshow" ${st.wallpaper.type === 'slideshow' ? 'selected' : ''}>Slideshow</option>
                    </select>
                </div>
                <div id="bg-content-area" class="row row-cols-4 g-3"></div>
            `;
            
            const area = container.querySelector('#bg-content-area');
            const typeSel = container.querySelector('#bg-type');
            
            const renderOptions = () => {
                if (typeSel.value === 'gradient') {
                    const grads = [
                        {l: 'Bloom', v: 'linear-gradient(135deg, #0a0a2e 0%, #1a1a6e 30%, #0078D4 60%, #00b4d8 100%)'},
                        {l: 'Sunrise', v: 'linear-gradient(160deg, #0d0221 0%, #3a0ca3 30%, #f72585 65%, #ff9e00 100%)'},
                        {l: 'Forest', v: 'linear-gradient(135deg, #0d1b0e 0%, #1b4332 40%, #40916c 75%, #95d5b2 100%)'},
                        {l: 'Midnight', v: 'linear-gradient(135deg, #050510 0%, #1e0338 40%, #4a0e8f 70%, #7209b7 100%)'}
                    ];
                    area.innerHTML = grads.map(g => `
                        <div class="col">
                            <div class="wallpaper-thumb ${st.wallpaper.value === g.v ? 'selected' : ''}" style="background: ${g.v}; border-radius: 8px; cursor: pointer;" data-val="${g.v}"></div>
                            <div class="small text-center mt-1 text-white-50">${g.l}</div>
                        </div>
                    `).join('');
                } else if (typeSel.value === 'solid') {
                    const colors = ['#000000', '#1a1a1a', '#0078D4', '#7209B7', '#40916C', '#E63946'];
                    area.innerHTML = colors.map(c => `
                        <div class="col">
                            <div class="wallpaper-thumb ${st.wallpaper.value === c ? 'selected' : ''}" style="background: ${c}; border-radius: 8px; cursor: pointer;" data-val="${c}"></div>
                        </div>
                    `).join('');
                } else if (typeSel.value === 'picture') {
                    const pics = [
                        {l: 'Abstract Blue', v: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2560'},
                        {l: 'Mountain Peak', v: 'https://images.unsplash.com/photo-1506744626753-140161eb3d48?q=80&w=2560'},
                        {l: 'Deep Space', v: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2560'},
                        {l: 'Neon City', v: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2560'},
                        {l: 'Minimal Dark', v: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=2560'},
                        {l: 'Ocean Sunset', v: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2560'}
                    ];
                    let picHTML = pics.map(p => `
                        <div class="col">
                            <div class="wallpaper-thumb ${st.wallpaper.value === p.v ? 'selected' : ''}" style="background: url('${p.v}') center/cover; border-radius: 8px; cursor: pointer; height: 100px;" data-val="${p.v}"></div>
                            <div class="small text-center mt-1 text-white-50">${p.l}</div>
                        </div>
                    `).join('');

                    area.innerHTML = `
                        <div class="col-12 mb-3">
                            <label class="btn btn-outline-light btn-sm w-50">
                                Browse custom photos...
                                <input type="file" class="d-none" accept="image/*" id="bg-upload">
                            </label>
                        </div>
                        ${picHTML}
                    `;
                    container.querySelector('#bg-upload').addEventListener('change', e => {
                        const file = e.target.files[0];
                        if (file) {
                            const reader = new FileReader();
                            reader.onload = ev => {
                                const img = new Image();
                                img.onload = () => {
                                    const canvas = document.createElement('canvas');
                                    let w = img.width, h = img.height;
                                    // Limit size to max 1280 width to guarantee it survives localStorage quota limits
                                    if (w > 1280) {
                                        h = Math.round((1280 / w) * h);
                                        w = 1280;
                                    }
                                    canvas.width = w; canvas.height = h;
                                    const ctx = canvas.getContext('2d');
                                    ctx.drawImage(img, 0, 0, w, h);
                                    
                                    window.themeState.wallpaper.type = 'picture';
                                    window.themeState.wallpaper.value = canvas.toDataURL('image/jpeg', 0.6);
                                    window.saveTheme();
                                    updateLivePreview();
                                };
                                img.src = ev.target.result;
                            };
                            reader.readAsDataURL(file);
                        }
                    });
                } else if (typeSel.value === 'slideshow') {
                    area.innerHTML = `
                        <div class="col-12 mb-3">
                            <label class="btn btn-outline-light btn-sm w-50">
                                Add images for Slideshow
                                <input type="file" class="d-none" accept="image/*" multiple id="bg-upload-multi">
                            </label>
                            <div class="small text-white-50 mt-2">${st.wallpaper.slideshow.images.length} images currently loaded</div>
                        </div>
                    `;
                    container.querySelector('#bg-upload-multi').addEventListener('change', e => {
                        const files = Array.from(e.target.files);
                        if (files.length > 0) {
                            Promise.all(files.map(f => new Promise(res => {
                                const r = new FileReader();
                                r.onload = ev => {
                                    const img = new Image();
                                    img.onload = () => {
                                        const canvas = document.createElement('canvas');
                                        let w = img.width, h = img.height;
                                        if (w > 1920) {
                                            h = Math.round((1920 / w) * h);
                                            w = 1920;
                                        }
                                        canvas.width = w; canvas.height = h;
                                        const ctx = canvas.getContext('2d');
                                        ctx.drawImage(img, 0, 0, w, h);
                                        res(canvas.toDataURL('image/jpeg', 0.85));
                                    };
                                    img.src = ev.target.result;
                                };
                                r.readAsDataURL(f);
                            }))).then(base64s => {
                                window.themeState.wallpaper.slideshow.images = base64s;
                                window.themeState.wallpaper.slideshow.currentIndex = 0;
                                window.themeState.wallpaper.type = 'slideshow';
                                window.themeState.wallpaper.value = base64s[0];
                                window.saveTheme();
                                updateLivePreview();
                                renderOptions();
                            });
                        }
                    });
                }
                
                area.querySelectorAll('.wallpaper-thumb').forEach(t => {
                    t.addEventListener('click', (e) => {
                        window.themeState.wallpaper.type = typeSel.value;
                        window.themeState.wallpaper.value = e.target.getAttribute('data-val');
                        window.saveTheme();
                        updateLivePreview();
                        renderOptions();
                    });
                });
            };
            
            typeSel.addEventListener('change', () => {
                window.themeState.wallpaper.type = typeSel.value;
                if (typeSel.value === 'solid') window.themeState.wallpaper.value = '#000000';
                else if (typeSel.value === 'gradient') window.themeState.wallpaper.value = 'linear-gradient(135deg, #0a0a2e 0%, #1a1a6e 30%, #0078D4 60%, #00b4d8 100%)';
                // keep previous value for picture/slideshow
                window.saveTheme();
                updateLivePreview();
                renderOptions();
            });
            renderOptions();
        };

        const renderColors = () => {
            const accents = ['#FFB900', '#F7630C', '#D13438', '#FF4343', '#E74856', '#C30052', '#BF0077', '#9A0089', '#744DA9', '#107C10', '#0078D4', '#0091FF', '#4CC9F0', '#2DC653', '#40916C', '#7209B7', '#F72585'];
            let accentHTML = `<div class="mb-4"><label class="form-label text-white-50 small mb-2">Accent color</label><div class="d-flex flex-wrap gap-2">`;
            accents.forEach(c => {
                accentHTML += `<div class="wallpaper-thumb ${window.themeState.colors.accent === c ? 'selected' : ''}" style="background: ${c}; width: 36px; height: 36px; border-radius: 4px; border-width: 2px;" data-acc="${c}"></div>`;
            });
            accentHTML += `</div></div>`;

            container.innerHTML = `
                <h4 class="mb-4">Colors</h4>
                ${accentHTML}
                <div class="mb-4 d-flex justify-content-between align-items-center">
                    <div>
                        <div class="fw-bold">Transparency effects</div>
                        <div class="small text-white-50">Windows and taskbar appear translucent</div>
                    </div>
                    <div class="form-check form-switch fs-4">
                        <input class="form-check-input" type="checkbox" id="transparency-toggle" ${window.themeState.colors.transparency ? 'checked' : ''}>
                    </div>
                </div>

                <div class="mb-4">
                    <label class="form-label text-white-50 small mb-2">Choose your color mode</label>
                    <select class="form-select win-input w-50" id="color-mode">
                        <option value="dark" ${window.themeState.colors.mode === 'dark' ? 'selected' : ''}>Dark</option>
                        <option value="light" ${window.themeState.colors.mode === 'light' ? 'selected' : ''}>Light</option>
                    </select>
                </div>
            `;
            
            container.querySelectorAll('.wallpaper-thumb').forEach(btn => {
                btn.addEventListener('click', e => {
                    window.themeState.colors.accent = e.target.getAttribute('data-acc');
                    window.saveTheme();
                    updateLivePreview();
                    renderColors();
                });
            });

            container.querySelector('#transparency-toggle').addEventListener('change', (e) => {
                window.themeState.colors.transparency = e.target.checked;
                window.saveTheme();
                updateLivePreview();
            });

            container.querySelector('#color-mode').addEventListener('change', (e) => {
                window.themeState.colors.mode = e.target.value;
                window.themeState.colors.appMode = e.target.value;
                window.themeState.colors.windowsMode = e.target.value;
                window.saveTheme();
                updateLivePreview();
            });
        };

        const renderThemes = () => {
            container.innerHTML = `
                <h4 class="mb-4">Themes</h4>
                <div class="row row-cols-3 g-3" id="themes-grid"></div>
            `;
            const themes = [
                { id: 'win11-dark', name: 'Windows 11 Dark', bg: 'linear-gradient(135deg, #0a0a2e 0%, #1a1a6e 30%, #0078D4 60%, #00b4d8 100%)', acc: '#0078D4', mode: 'dark', blur: true },
                { id: 'win11-light', name: 'Windows 11 Light', bg: 'linear-gradient(160deg, #03045e 0%, #0096c7 45%, #90e0ef 80%, #caf0f8 100%)', acc: '#0078D4', mode: 'light', blur: true },
                { id: 'dev-dark', name: 'Developer Dark', bg: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)', acc: '#2DC653', mode: 'dark', blur: false },
                { id: 'cyberpunk', name: 'Neon Cyberpunk', bg: 'linear-gradient(135deg, #0d0221 0%, #0a0a2e 30%, #7209b7 60%, #f72585 85%)', acc: '#F72585', mode: 'dark', blur: true },
                { id: 'midnight', name: 'Midnight Purple', bg: 'linear-gradient(135deg, #050510 0%, #1e0338 40%, #4a0e8f 70%, #7209b7 100%)', acc: '#7209B7', mode: 'dark', blur: true },
                { id: 'sunrise', name: 'Sunrise Warm', bg: 'linear-gradient(160deg, #0d0221 0%, #3a0ca3 30%, #f72585 65%, #ff9e00 100%)', acc: '#FF8C00', mode: 'dark', blur: true }
            ];

            container.querySelector('#themes-grid').innerHTML = themes.map(t => `
                <div class="col">
                    <div class="wallpaper-thumb ${window.themeState.theme === t.id ? 'selected' : ''}" style="background: ${t.bg}; height: 120px;" data-id="${t.id}"></div>
                    <div class="text-center mt-2 small text-white-50">${t.name}</div>
                </div>
            `).join('');

            container.querySelectorAll('.wallpaper-thumb').forEach(thumb => {
                thumb.addEventListener('click', (e) => {
                    const t = themes.find(x => x.id === e.target.getAttribute('data-id'));
                    if(t) {
                        window.themeState.theme = t.id;
                        window.themeState.wallpaper.type = 'gradient';
                        window.themeState.wallpaper.value = t.bg;
                        window.themeState.colors.accent = t.acc;
                        window.themeState.colors.mode = t.mode;
                        window.themeState.colors.appMode = t.mode;
                        window.themeState.colors.windowsMode = t.mode;
                        window.themeState.colors.transparency = t.blur;
                        if(t.id === 'dev-dark') window.themeState.fonts.family = 'JetBrains Mono';
                        else window.themeState.fonts.family = 'Segoe UI Variable';
                        window.saveTheme();
                        updateLivePreview();
                        renderThemes();
                    }
                });
            });
        };

        const renderFonts = () => {
            container.innerHTML = `
                <h4 class="mb-4">Fonts</h4>
                <div class="mb-4">
                    <label class="form-label text-white-50 small mb-2">System font</label>
                    <select class="form-select win-input w-50" id="font-select">
                        <option value="Segoe UI Variable" ${window.themeState.fonts.family === 'Segoe UI Variable' ? 'selected' : ''}>Segoe UI (Default)</option>
                        <option value="Inter" ${window.themeState.fonts.family === 'Inter' ? 'selected' : ''}>Inter</option>
                        <option value="Roboto" ${window.themeState.fonts.family === 'Roboto' ? 'selected' : ''}>Roboto</option>
                        <option value="JetBrains Mono" ${window.themeState.fonts.family === 'JetBrains Mono' ? 'selected' : ''}>JetBrains Mono</option>
                        <option value="DM Sans" ${window.themeState.fonts.family === 'DM Sans' ? 'selected' : ''}>DM Sans</option>
                        <option value="Syne" ${window.themeState.fonts.family === 'Syne' ? 'selected' : ''}>Syne</option>
                    </select>
                </div>
                <div class="mb-4">
                    <label class="form-label text-white-50 small mb-2">Text size scale (%)</label>
                    <div class="d-flex align-items-center gap-3">
                        <input type="range" class="form-range flex-grow-1" id="font-scale" min="80" max="130" step="5" value="${window.themeState.fonts.scale}">
                        <span id="scale-val" style="width:40px;">${window.themeState.fonts.scale}%</span>
                    </div>
                </div>
                <div class="p-4 rounded mt-4" style="background: var(--win-bg-hover);">
                    <h5>The quick brown fox jumps over the lazy dog</h5>
                    <p class="mb-0 text-white-50">1234567890 !@#$%^&*()</p>
                </div>
            `;

            container.querySelector('#font-select').addEventListener('change', e => {
                window.themeState.fonts.family = e.target.value;
                window.saveTheme();
            });

            container.querySelector('#font-scale').addEventListener('input', e => {
                container.querySelector('#scale-val').innerText = e.target.value + '%';
                window.themeState.fonts.scale = e.target.value;
                window.applyTheme(window.themeState);
            });
            container.querySelector('#font-scale').addEventListener('change', () => window.saveTheme());
        };

        const renderEffects = () => {
            container.innerHTML = `
                <h4 class="mb-4">Effects</h4>
                
                <div class="mb-4 d-flex justify-content-between align-items-center">
                    <div>
                        <div class="fw-bold">Animation effects</div>
                        <div class="small text-white-50">Enable smooth transitions and UI animations</div>
                    </div>
                    <div class="form-check form-switch fs-4">
                        <input class="form-check-input" type="checkbox" id="anim-toggle" ${window.themeState.effects.animations ? 'checked' : ''}>
                    </div>
                </div>

                <div class="mb-4">
                    <label class="form-label text-white-50 small mb-2">Corner radius (pixels)</label>
                    <div class="d-flex align-items-center gap-3">
                        <input type="range" class="form-range flex-grow-1" id="radius-slider" min="0" max="24" value="${window.themeState.effects.borderRadius}">
                        <span id="radius-val" style="width:30px;">${window.themeState.effects.borderRadius}</span>
                    </div>
                </div>

                <div class="mb-4">
                    <label class="form-label text-white-50 small mb-2">Window shadows</label>
                    <select class="form-select win-input w-50" id="shadow-select">
                        <option value="none" ${window.themeState.effects.shadows === 'none' ? 'selected' : ''}>None</option>
                        <option value="subtle" ${window.themeState.effects.shadows === 'subtle' ? 'selected' : ''}>Subtle</option>
                        <option value="normal" ${window.themeState.effects.shadows === 'normal' ? 'selected' : ''}>Normal</option>
                        <option value="strong" ${window.themeState.effects.shadows === 'strong' ? 'selected' : ''}>Strong</option>
                    </select>
                </div>
            `;

            container.querySelector('#anim-toggle').addEventListener('change', e => {
                window.themeState.effects.animations = e.target.checked;
                window.saveTheme();
            });

            container.querySelector('#radius-slider').addEventListener('input', e => {
                container.querySelector('#radius-val').innerText = e.target.value;
                window.themeState.effects.borderRadius = e.target.value;
                window.applyTheme(window.themeState);
            });
            container.querySelector('#radius-slider').addEventListener('change', () => window.saveTheme());

            container.querySelector('#shadow-select').addEventListener('change', e => {
                window.themeState.effects.shadows = e.target.value;
                window.saveTheme();
            });
        };

        const renderLockscreen = () => {
            container.innerHTML = `
                <h4 class="mb-4">Lock screen</h4>
                <div class="mb-4">
                    <label class="form-label text-white-50 small mb-2">Clock style</label>
                    <select class="form-select win-input w-50" id="clock-style">
                        <option value="large" ${window.themeState.lockScreen.clockStyle === 'large' ? 'selected' : ''}>Large (Default)</option>
                        <option value="small" ${window.themeState.lockScreen.clockStyle === 'small' ? 'selected' : ''}>Small</option>
                        <option value="hidden" ${window.themeState.lockScreen.clockStyle === 'hidden' ? 'selected' : ''}>Hidden</option>
                    </select>
                </div>
                <div class="mb-4 d-flex justify-content-between align-items-center">
                    <div>
                        <div class="fw-bold">Show notifications on lock screen</div>
                    </div>
                    <div class="form-check form-switch fs-4">
                        <input class="form-check-input" type="checkbox" id="ls-notif-toggle" ${window.themeState.lockScreen.notifications ? 'checked' : ''}>
                    </div>
                </div>
                <div class="p-3 mt-4 rounded d-flex flex-column align-items-center justify-content-center text-center" style="height: 150px; background: url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400') center/cover; position: relative; overflow: hidden;">
                    <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.3); border-radius: inherit;"></div>
                    <div style="z-index: 1;">
                        <h2 id="ls-preview-clock" class="fw-bold" style="font-size: ${window.themeState.lockScreen.clockStyle === 'large' ? '2.5rem' : (window.themeState.lockScreen.clockStyle === 'small' ? '1.5rem' : '0')}; display: ${window.themeState.lockScreen.clockStyle === 'hidden' ? 'none' : 'block'};">10:42</h2>
                        <div class="mt-2 ${window.themeState.lockScreen.notifications ? '' : 'd-none'}" id="ls-preview-notif">
                            <span class="badge bg-danger">1 new message</span>
                        </div>
                    </div>
                </div>
            `;
            container.querySelector('#clock-style').addEventListener('change', e => {
                window.themeState.lockScreen.clockStyle = e.target.value;
                window.saveTheme();
                renderLockscreen();
            });
            container.querySelector('#ls-notif-toggle').addEventListener('change', e => {
                window.themeState.lockScreen.notifications = e.target.checked;
                window.saveTheme();
                renderLockscreen();
            });
        };

        const views = { background: renderBackground, colors: renderColors, themes: renderThemes, fonts: renderFonts, effects: renderEffects, lockscreen: renderLockscreen };

        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                navItems.forEach(n => n.classList.remove('active'));
                item.classList.add('active');
                if (views[item.getAttribute('data-target')]) views[item.getAttribute('data-target')]();
                else container.innerHTML = '<div class="text-white-50">Coming soon</div>';
            });
        });

        winEl.querySelector('#pers-reset-btn').addEventListener('click', () => {
            if(confirm("Restore default settings?")) {
                window.resetTheme();
                updateLivePreview();
                navItems[0].click();
            }
        });

        updateLivePreview();
        renderBackground();
    }
};
