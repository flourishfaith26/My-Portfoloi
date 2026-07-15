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

function getHexLuminance(hex) {
    let c = hex.substring(1);
    if (c.length === 3) {
        c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    }
    const rgb = parseInt(c, 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    return (0.299 * r + 0.587 * g + 0.114 * b);
}

function isColorLight(colorStr) {
    if (colorStr.startsWith('#')) {
        return getHexLuminance(colorStr) > 145;
    }
    if (colorStr.startsWith('rgb')) {
        const parts = colorStr.match(/\d+/g);
        if (parts && parts.length >= 3) {
            const r = parseInt(parts[0]);
            const g = parseInt(parts[1]);
            const b = parseInt(parts[2]);
            return (0.299 * r + 0.587 * g + 0.114 * b) > 145;
        }
    }
    return false;
}

window.checkWallpaperBrightness = function(wallpaperVal, callback) {
    if (!wallpaperVal) {
        callback(false);
        return;
    }
    
    const cleanUrl = wallpaperVal.replace(/^url\(['"]?/, '').replace(/['"]?\)$/, '').trim();
    
    // Check if solid color
    if (cleanUrl.startsWith('#') || cleanUrl.startsWith('rgb')) {
        callback(isColorLight(cleanUrl));
        return;
    }
    
    // Check if gradient
    if (cleanUrl.includes('gradient')) {
        const hexes = cleanUrl.match(/#[0-9a-fA-F]{3,8}/g) || [];
        if (hexes.length > 0) {
            let totalLuminance = 0;
            hexes.forEach(hex => {
                totalLuminance += getHexLuminance(hex);
            });
            const avgLuminance = totalLuminance / hexes.length;
            callback(avgLuminance > 145);
        } else {
            callback(false);
        }
        return;
    }
    
    // Known bright keywords check (including default Unsplash IDs for Abstract Blue, Ocean Sunset, Mountain Peak, Workspace, and Pastel)
    const brightKeywords = ['1518655048521', '1618005182384', '1614850523459', '1507525428034', '1506744626753', 'light', 'white', 'bright'];
    if (brightKeywords.some(keyword => cleanUrl.includes(keyword))) {
        callback(true);
        return;
    }

    // Try canvas analysis
    const img = new Image();
    img.crossOrigin = "anonymous";
    if (cleanUrl.startsWith('http')) {
        img.src = cleanUrl + (cleanUrl.includes('?') ? '&' : '?') + 'cors=1';
    } else {
        img.src = cleanUrl;
    }
    
    img.onload = function() {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = 10;
            canvas.height = 10;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, 10, 10);
            const imgData = ctx.getImageData(0, 0, 10, 10);
            const data = imgData.data;
            
            let totalLuminance = 0;
            let count = 0;
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i+1];
                const b = data[i+2];
                const a = data[i+3];
                if (a > 50) {
                    totalLuminance += (0.299 * r + 0.587 * g + 0.114 * b);
                    count++;
                }
            }
            const avgLuminance = count > 0 ? (totalLuminance / count) : 0;
            callback(avgLuminance > 145);
        } catch (e) {
            console.warn("Canvas brightness check tainted/failed, falling back");
            callback(false);
        }
    };
    img.onerror = function() {
        callback(false);
    };
};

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
    
    if (state.wallpaper && window.checkWallpaperBrightness) {
        window.checkWallpaperBrightness(state.wallpaper.value, (isLight) => {
            if (desktop) {
                if (isLight) {
                    desktop.classList.add('wallpaper-light');
                } else {
                    desktop.classList.remove('wallpaper-light');
                }
            }
        });
    }
    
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
        document.body.classList.add('theme-light');
        document.body.classList.remove('theme-dark');
    } else {
        root.style.setProperty('--win-text', '#ffffff');
        root.style.setProperty('--win-text-secondary', 'rgba(255,255,255,0.7)');
        root.style.setProperty('--win-border', 'rgba(255,255,255,0.1)');
        root.style.setProperty('--win-hover', 'rgba(255,255,255,0.08)');
        root.style.setProperty('--win-bg-hover', 'rgba(255,255,255,0.08)');
        root.style.setProperty('--win-bg-active', 'rgba(255,255,255,0.12)');
        root.style.setProperty('--win-input-bg', 'rgba(0,0,0,0.4)');
        document.documentElement.classList.remove('theme-light');
        document.body.classList.add('theme-dark');
        document.body.classList.remove('theme-light');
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

window.saveTheme = async function() {
    try {
        localStorage.setItem('portfolio_theme', JSON.stringify(window.themeState));
    } catch(e) {
        console.error("Failed to save theme to localStorage:", e);
        if (e.name === 'QuotaExceededError') {
            await alert("Error: The image is too large to save. Try picking a smaller image.");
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
    width: 920,
    height: 640,
    html: `
        <div class="pers-app-root" id="personalize-app">
            <div class="pers-sidebar">
                <div class="pers-sidebar-brand"><i class="bi bi-palette-fill"></i><span>Personalization</span></div>
                <div class="pers-nav-item active" data-target="background"><i class="bi bi-image"></i><span>Background</span></div>
                <div class="pers-nav-item" data-target="colors"><i class="bi bi-palette2"></i><span>Colors</span></div>
                <div class="pers-nav-item" data-target="themes"><i class="bi bi-moon-stars"></i><span>Themes</span></div>
                <div class="pers-nav-item" data-target="lockscreen"><i class="bi bi-lock"></i><span>Lock screen</span></div>
                <div class="pers-nav-item" data-target="fonts"><i class="bi bi-fonts"></i><span>Fonts</span></div>
                <div class="pers-nav-item" data-target="effects"><i class="bi bi-stars"></i><span>Effects</span></div>
                <div class="pers-sidebar-spacer"></div>
                <button class="pers-reset-btn" id="pers-reset-btn"><i class="bi bi-arrow-counterclockwise"></i> Restore defaults</button>
            </div>
            <div class="pers-main-area">
                <div class="pers-preview-bar">
                    <div class="pers-preview-screen" id="pers-live-preview">
                        <div class="pers-preview-win-mock"></div>
                        <div class="pers-preview-taskbar-mock"><div class="pers-preview-accent-dot" id="pers-accent-dot"></div></div>
                    </div>
                    <div class="pers-preview-label">Live Preview</div>
                </div>
                <div class="pers-content" id="pers-content-area"></div>
            </div>
        </div>
        <style>
        .pers-app-root{display:flex;height:100%;background:rgba(28,28,35,0.97);color:#fff;font-family:var(--win-font,'Segoe UI Variable',sans-serif);overflow:hidden;border-radius:8px}
        .pers-sidebar{width:210px;min-width:210px;background:rgba(20,20,27,0.9);border-right:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;padding:16px 0;gap:2px}
        .pers-sidebar-brand{display:flex;align-items:center;gap:10px;padding:8px 18px 14px;font-weight:600;font-size:1rem;color:#fff;border-bottom:1px solid rgba(255,255,255,0.07);margin-bottom:8px}
        .pers-sidebar-brand i{font-size:1.2rem;color:var(--win-accent,#0078D4)}
        .pers-nav-item{display:flex;align-items:center;gap:10px;padding:9px 18px;cursor:pointer;border-radius:6px;margin:0 8px;transition:background .15s;font-size:.9rem;color:rgba(255,255,255,0.75)}
        .pers-nav-item:hover{background:rgba(255,255,255,0.07);color:#fff}
        .pers-nav-item.active{background:rgba(0,120,212,0.2);color:#fff;font-weight:500}
        .pers-nav-item.active i{color:var(--win-accent,#0078D4)}
        .pers-sidebar-spacer{flex:1}
        .pers-reset-btn{margin:0 10px 10px;padding:8px 12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:rgba(255,255,255,0.7);border-radius:6px;cursor:pointer;font-size:.82rem;transition:all .15s}
        .pers-reset-btn:hover{background:rgba(255,80,80,0.15);border-color:rgba(255,80,80,0.3);color:#ff6b6b}
        .pers-main-area{flex:1;display:flex;flex-direction:column;overflow:hidden}
        .pers-preview-bar{display:flex;align-items:center;gap:14px;padding:14px 20px;border-bottom:1px solid rgba(255,255,255,0.07);background:rgba(0,0,0,0.2)}
        .pers-preview-screen{width:120px;height:70px;border-radius:6px;overflow:hidden;border:2px solid rgba(255,255,255,0.15);position:relative;background:linear-gradient(135deg,#0a0a2e,#0078D4);flex-shrink:0}
        .pers-preview-win-mock{position:absolute;top:8px;left:8px;right:8px;height:30px;background:rgba(32,32,40,0.85);border-radius:4px;border:1px solid rgba(255,255,255,0.1)}
        .pers-preview-taskbar-mock{position:absolute;bottom:0;left:0;right:0;height:16px;background:rgba(20,20,28,0.85);display:flex;align-items:center;padding:0 6px;gap:4px}
        .pers-preview-accent-dot{width:8px;height:8px;border-radius:50%;background:var(--win-accent,#0078D4)}
        .pers-preview-label{font-size:.75rem;color:rgba(255,255,255,0.4)}
        .pers-content{flex:1;overflow-y:auto;padding:20px 24px}
        .pers-content::-webkit-scrollbar{width:6px}.pers-content::-webkit-scrollbar-track{background:transparent}.pers-content::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:3px}
        .pers-section-header{font-size:.75rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:rgba(255,255,255,0.35);margin-bottom:10px}
        .pers-card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.07);border-radius:8px;overflow:hidden;margin-bottom:14px}
        .pers-card-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 16px}
        .pers-divider{border:none;border-top:1px solid rgba(255,255,255,0.06);margin:0}
        .pers-row-info{flex:1}
        .pers-row-title{font-size:.9rem;font-weight:500;color:#fff}
        .pers-row-desc{font-size:.78rem;color:rgba(255,255,255,0.45);margin-top:2px}
        .pers-select{background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.12);color:#fff;padding:6px 10px;border-radius:6px;font-size:.85rem;cursor:pointer;outline:none}
        .pers-select:focus{border-color:var(--win-accent,#0078D4)}
        .pers-select option{background:#1c1c23;color:#fff}
        .pers-toggle{position:relative;display:inline-block;width:44px;height:24px;flex-shrink:0;cursor:pointer}
        .pers-toggle input{opacity:0;width:0;height:0}
        .pers-toggle-track{position:absolute;inset:0;background:rgba(255,255,255,0.15);border-radius:12px;transition:background .2s}
        .pers-toggle input:checked+.pers-toggle-track{background:var(--win-accent,#0078D4)}
        .pers-toggle-thumb{position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 1px 4px rgba(0,0,0,0.3)}
        .pers-toggle input:checked+.pers-toggle-track .pers-toggle-thumb{transform:translateX(20px)}
        .pers-slider{-webkit-appearance:none;width:100%;height:4px;border-radius:2px;background:rgba(255,255,255,0.15);outline:none;cursor:pointer}
        .pers-slider::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:var(--win-accent,#0078D4);cursor:pointer;border:2px solid #fff}
        .pers-slider-val{font-size:.82rem;color:rgba(255,255,255,0.6);white-space:nowrap;min-width:36px;text-align:right}
        /* Background grid */
        .pers-type-tabs{display:flex;gap:8px;margin-bottom:14px}
        .pers-type-tab{padding:6px 14px;border-radius:20px;font-size:.82rem;cursor:pointer;border:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.6);background:rgba(255,255,255,0.04);transition:all .15s}
        .pers-type-tab.active,.pers-type-tab:hover{background:rgba(0,120,212,0.2);border-color:var(--win-accent,#0078D4);color:#fff}
        .pers-wp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;margin-top:10px}
        .pers-wp-item{cursor:pointer;border-radius:8px;overflow:hidden;border:2px solid transparent;transition:all .15s}
        .pers-wp-item:hover,.pers-wp-item.active{border-color:var(--win-accent,#0078D4);transform:scale(1.04)}
        .pers-wp-thumb{width:100%;height:68px;border-radius:5px}
        .pers-wp-label{font-size:.72rem;text-align:center;padding:4px 2px;color:rgba(255,255,255,0.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .pers-browse-label{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border:1px dashed rgba(255,255,255,0.2);border-radius:6px;cursor:pointer;font-size:.84rem;color:rgba(255,255,255,0.6);transition:all .15s;margin-bottom:10px}
        .pers-browse-label:hover{border-color:var(--win-accent,#0078D4);color:#fff;background:rgba(0,120,212,0.1)}
        /* Accent grid */
        .pers-accent-grid{display:flex;flex-wrap:wrap;gap:8px;padding:14px 16px}
        .pers-accent-swatch{width:34px;height:34px;border-radius:6px;cursor:pointer;border:2px solid transparent;display:flex;align-items:center;justify-content:center;font-size:.9rem;transition:all .15s}
        .pers-accent-swatch:hover,.pers-accent-swatch.active{border-color:#fff;transform:scale(1.1)}
        /* Themes grid */
        .pers-theme-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:10px}
        .pers-theme-card{border-radius:8px;overflow:hidden;cursor:pointer;border:2px solid rgba(255,255,255,0.08);transition:all .15s;position:relative}
        .pers-theme-card:hover,.pers-theme-card.active{border-color:var(--win-accent,#0078D4)}
        .pers-theme-preview{height:80px;display:flex;flex-direction:column;justify-content:flex-end;padding:6px}
        .pers-theme-win-mock{flex:1;background:rgba(255,255,255,0.12);border-radius:3px;margin-bottom:4px}
        .pers-theme-bar{height:10px;border-radius:2px}
        .pers-theme-name{font-size:.78rem;text-align:center;padding:6px 4px;background:rgba(0,0,0,0.3);color:rgba(255,255,255,0.8)}
        .pers-theme-check{position:absolute;top:6px;right:6px;color:var(--win-accent,#0078D4);font-size:.9rem;background:rgba(0,0,0,0.6);border-radius:50%;padding:2px}
        /* Lock screen preview */
        .pers-lock-preview{border-radius:8px;height:130px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:16px}
        .pers-lock-clock{font-size:2.2rem;font-weight:300;letter-spacing:.05em;color:#fff;line-height:1}
        .pers-lock-date{font-size:.82rem;color:rgba(255,255,255,0.7);margin-top:4px}
        /* Font preview */
        .pers-font-preview{padding:14px 16px;font-size:1.05rem;line-height:1.6;color:rgba(255,255,255,0.85)}
        /* Confirm dialog */
        .pers-confirm-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:99999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)}
        .pers-confirm-box{background:#1e1e28;border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:24px 28px;min-width:320px;max-width:400px;box-shadow:0 24px 64px rgba(0,0,0,0.6)}
        .pers-confirm-preview{width:100%;height:80px;border-radius:6px;margin-bottom:16px;border:1px solid rgba(255,255,255,0.1)}
        .pers-confirm-title{font-weight:600;margin-bottom:6px}
        .pers-confirm-desc{font-size:.85rem;color:rgba(255,255,255,0.5);margin-bottom:20px}
        .pers-confirm-btns{display:flex;gap:10px;justify-content:flex-end}
        .pers-confirm-btns button{padding:8px 18px;border-radius:6px;font-size:.88rem;cursor:pointer;border:none;transition:all .15s}
        .pers-btn-cancel{background:rgba(255,255,255,0.08);color:rgba(255,255,255,0.75)}
        .pers-btn-cancel:hover{background:rgba(255,255,255,0.14)}
        .pers-btn-apply{background:var(--win-accent,#0078D4);color:#fff}
        .pers-btn-apply:hover{opacity:.88}
        /* --- Light Mode styles --- */
        .theme-light .pers-app-root{background:rgba(243,243,248,0.98);color:#000}
        .theme-light .pers-sidebar{background:rgba(228,228,235,0.95);border-right:1px solid rgba(0,0,0,0.08)}
        .theme-light .pers-sidebar-brand{color:#000;border-bottom:1px solid rgba(0,0,0,0.07)}
        .theme-light .pers-nav-item{color:rgba(0,0,0,0.75)}
        .theme-light .pers-nav-item:hover{background:rgba(0,0,0,0.05);color:#000}
        .theme-light .pers-nav-item.active{background:rgba(0,120,212,0.15);color:#000;font-weight:500}
        .theme-light .pers-reset-btn{background:rgba(0,0,0,0.04);border:1px solid rgba(0,0,0,0.1);color:rgba(0,0,0,0.7)}
        .theme-light .pers-reset-btn:hover{background:rgba(255,80,80,0.1);border-color:rgba(255,80,80,0.2);color:#e85c5c}
        .theme-light .pers-preview-bar{border-bottom:1px solid rgba(0,0,0,0.07);background:rgba(255,255,255,0.4)}
        .theme-light .pers-preview-label{color:rgba(0,0,0,0.45)}
        .theme-light .pers-content::-webkit-scrollbar-thumb{background:rgba(0,0,0,0.15)}
        .theme-light .pers-section-header{color:rgba(0,0,0,0.4)}
        .theme-light .pers-card{background:rgba(255,255,255,0.65);border:1px solid rgba(0,0,0,0.08)}
        .theme-light .pers-divider{border-top:1px solid rgba(0,0,0,0.06)}
        .theme-light .pers-row-title{color:#000}
        .theme-light .pers-row-desc{color:rgba(0,0,0,0.5)}
        .theme-light .pers-select{background:rgba(255,255,255,0.85);border:1px solid rgba(0,0,0,0.15);color:#000}
        .theme-light .pers-select option{background:#ffffff;color:#000}
        .theme-light .pers-toggle-track{background:rgba(0,0,0,0.15)}
        .theme-light .pers-toggle-thumb{background:#fff;box-shadow:0 1px 4px rgba(0,0,0,0.2)}
        .theme-light .pers-slider{background:rgba(0,0,0,0.12)}
        .theme-light .pers-slider-val{color:rgba(0,0,0,0.6)}
        .theme-light .pers-type-tab{border:1px solid rgba(0,0,0,0.12);color:rgba(0,0,0,0.6);background:rgba(255,255,255,0.6)}
        .theme-light .pers-type-tab.active,.theme-light .pers-type-tab:hover{background:rgba(0,120,212,0.15);border-color:var(--win-accent,#0078D4);color:#000}
        .theme-light .pers-wp-label{color:rgba(0,0,0,0.65)}
        .theme-light .pers-browse-label{border:1px dashed rgba(0,0,0,0.2);color:rgba(0,0,0,0.65)}
        .theme-light .pers-browse-label:hover{border-color:var(--win-accent,#0078D4);color:#000;background:rgba(0,120,212,0.06)}
        .theme-light .pers-accent-swatch:hover,.theme-light .pers-accent-swatch.active{border-color:#000}
        .theme-light .pers-theme-card{border:2px solid rgba(0,0,0,0.08)}
        .theme-light .pers-theme-name{background:rgba(255,255,255,0.85);color:rgba(0,0,0,0.8)}
        .theme-light .pers-font-preview{color:rgba(0,0,0,0.8)}
        .theme-light .pers-confirm-box{background:#ffffff;border:1px solid rgba(0,0,0,0.15);box-shadow:0 24px 64px rgba(0,0,0,0.2)}
        .theme-light .pers-confirm-title{color:#000}
        .theme-light .pers-confirm-desc{color:rgba(0,0,0,0.6)}
        .theme-light .pers-btn-cancel{background:rgba(0,0,0,0.05);color:rgba(0,0,0,0.7)}
        .theme-light .pers-btn-cancel:hover{background:rgba(0,0,0,0.1)}
        </style>
    `,
    init(winEl) {
        const container  = winEl.querySelector('#pers-content-area');
        const navItems   = winEl.querySelectorAll('.pers-nav-item');
        const livePreview = winEl.querySelector('#pers-live-preview');
        const accentDot   = winEl.querySelector('#pers-accent-dot');

        // â”€â”€ Live preview updater â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const updateLivePreview = () => {
            const st = window.themeState;
            if (st.wallpaper.type === 'solid') {
                livePreview.style.backgroundImage = 'none';
                livePreview.style.backgroundColor = st.wallpaper.value;
            } else if (st.wallpaper.type === 'gradient') {
                livePreview.style.backgroundImage = st.wallpaper.value;
                livePreview.style.backgroundColor = '';
            } else {
                livePreview.style.backgroundImage = `url('${st.wallpaper.value}')`;
                livePreview.style.backgroundSize = 'cover';
                livePreview.style.backgroundColor = '';
            }
            accentDot.style.background = st.colors.accent;
            winEl.querySelector('.pers-preview-win-mock').style.background =
                st.colors.appMode === 'light' ? 'rgba(240,240,244,0.9)' : 'rgba(32,32,40,0.85)';
        };

        // â”€â”€ Wallpaper confirmation dialog â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const confirmWallpaper = (name, cssBackground, onApply) => {
            const overlay = document.createElement('div');
            overlay.className = 'pers-confirm-overlay';
            overlay.innerHTML = `
                <div class="pers-confirm-box">
                    <div class="pers-confirm-preview" id="wp-conf-prev"></div>
                    <div class="pers-confirm-title">Apply wallpaper?</div>
                    <div class="pers-confirm-desc">"${name}" will be set as your desktop background.</div>
                    <div class="pers-confirm-btns">
                        <button class="pers-btn-cancel">Cancel</button>
                        <button class="pers-btn-apply">Apply</button>
                    </div>
                </div>`;
            overlay.querySelector('#wp-conf-prev').style.background = cssBackground;
            overlay.querySelector('.pers-btn-cancel').onclick = () => overlay.remove();
            overlay.querySelector('.pers-btn-apply').onclick  = () => { onApply(); overlay.remove(); };
            document.body.appendChild(overlay);
        };

        // â”€â”€ Background â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const renderBackground = () => {
            const st = window.themeState;
            container.innerHTML = `
                <div class="pers-section-header">Wallpaper type</div>
                <div class="pers-type-tabs">
                    <div class="pers-type-tab ${st.wallpaper.type==='gradient'  ?'active':''}" data-type="gradient">Gradient</div>
                    <div class="pers-type-tab ${st.wallpaper.type==='solid'     ?'active':''}" data-type="solid">Solid color</div>
                    <div class="pers-type-tab ${st.wallpaper.type==='picture'   ?'active':''}" data-type="picture">Picture</div>
                    <div class="pers-type-tab ${st.wallpaper.type==='slideshow' ?'active':''}" data-type="slideshow">Slideshow</div>
                </div>
                <div class="pers-section-header">Choose a background</div>
                <div id="pers-wp-options"></div>`;

            const area = container.querySelector('#pers-wp-options');
            let currentType = st.wallpaper.type;

            const renderOptions = () => {
                area.innerHTML = '';
                area.className = 'pers-wp-grid';
                if (currentType === 'gradient') {
                    const grads = [
                        {l:'Bloom',    v:'linear-gradient(135deg,#0a0a2e 0%,#1a1a6e 30%,#0078D4 60%,#00b4d8 100%)'},
                        {l:'Sunrise',  v:'linear-gradient(160deg,#0d0221 0%,#3a0ca3 30%,#f72585 65%,#ff9e00 100%)'},
                        {l:'Forest',   v:'linear-gradient(135deg,#0d1b0e 0%,#1b4332 40%,#40916c 75%,#95d5b2 100%)'},
                        {l:'Midnight', v:'linear-gradient(135deg,#050510 0%,#1e0338 40%,#4a0e8f 70%,#7209b7 100%)'},
                        {l:'Aurora',   v:'linear-gradient(135deg,#001524 0%,#15616d 40%,#78290f 80%,#ff7d00 100%)'},
                        {l:'Ember',    v:'linear-gradient(135deg,#03071e 0%,#370617 30%,#e85d04 70%,#faa307 100%)'},
                    ];
                    area.innerHTML = grads.map(g=>`<div class="pers-wp-item ${st.wallpaper.value===g.v?'active':''}" data-val="${encodeURIComponent(g.v)}" title="${g.l}"><div class="pers-wp-thumb" style="background:${g.v}"></div><div class="pers-wp-label">${g.l}</div></div>`).join('');
                } else if (currentType === 'solid') {
                    const cols = ['#000000','#1a1a1a','#0d1b2a','#0078D4','#7209B7','#40916C','#E63946','#3a0ca3','#f3722c','#264653'];
                    area.innerHTML = cols.map(c=>`<div class="pers-wp-item ${st.wallpaper.value===c?'active':''}" data-val="${c}" title="${c}"><div class="pers-wp-thumb" style="background:${c}"></div></div>`).join('');
                } else if (currentType === 'picture') {
                    const pics = [
                        {l:'Abstract Blue', v:'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200'},
                        {l:'Mountain Peak', v:'https://images.unsplash.com/photo-1506744626753-140161eb3d48?q=80&w=1200'},
                        {l:'Deep Space',    v:'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200'},
                        {l:'Neon City',     v:'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1200'},
                        {l:'Minimal Dark',  v:'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=1200'},
                        {l:'Ocean Sunset',  v:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200'},
                    ];
                    area.innerHTML = `<label class="pers-browse-label"><i class="bi bi-folder2-open"></i> Browse photos...<input type="file" accept="image/*" class="d-none" id="bg-file-input"></label>`
                        + pics.map(p=>`<div class="pers-wp-item ${st.wallpaper.value===p.v?'active':''}" data-val="${encodeURIComponent(p.v)}" title="${p.l}"><div class="pers-wp-thumb" style="background:url('${p.v}') center/cover"></div><div class="pers-wp-label">${p.l}</div></div>`).join('');
                    area.querySelector('#bg-file-input').addEventListener('change', e => {
                        const file = e.target.files[0]; if (!file) return;
                        const rdr = new FileReader();
                        rdr.onload = ev => {
                            const img = new Image();
                            img.onload = () => {
                                const c = document.createElement('canvas');
                                let w = img.width, h = img.height;
                                if (w > 1280) { h = Math.round(1280/w*h); w = 1280; }
                                c.width = w; c.height = h;
                                c.getContext('2d').drawImage(img,0,0,w,h);
                                const url = c.toDataURL('image/jpeg',0.7);
                                confirmWallpaper('Custom Photo',`url('${url}') center/cover`, () => {
                                    window.themeState.wallpaper.type = 'picture';
                                    window.themeState.wallpaper.value = url;
                                    window.saveTheme(); updateLivePreview(); renderOptions();
                                });
                            };
                            img.src = ev.target.result;
                        };
                        rdr.readAsDataURL(file);
                    });
                } else if (currentType === 'slideshow') {
                    area.innerHTML = `<label class="pers-browse-label"><i class="bi bi-images"></i> Add slideshow images...<input type="file" accept="image/*" multiple class="d-none" id="bg-slide-input"></label><div style="font-size:.8rem;color:rgba(255,255,255,0.4);margin-top:6px">${st.wallpaper.slideshow.images.length} image(s) loaded</div>`;
                    area.querySelector('#bg-slide-input').addEventListener('change', e => {
                        const files = Array.from(e.target.files); if (!files.length) return;
                        Promise.all(files.map(f=>new Promise(res=>{
                            const r=new FileReader();
                            r.onload=ev=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');let w=img.width,h=img.height;if(w>1920){h=Math.round(1920/w*h);w=1920;}c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);res(c.toDataURL('image/jpeg',0.8));};img.src=ev.target.result;};
                            r.readAsDataURL(f);
                        }))).then(imgs => {
                            confirmWallpaper('Slideshow',`url('${imgs[0]}') center/cover`, () => {
                                window.themeState.wallpaper.slideshow.images = imgs;
                                window.themeState.wallpaper.slideshow.currentIndex = 0;
                                window.themeState.wallpaper.type = 'slideshow';
                                window.themeState.wallpaper.value = imgs[0];
                                window.saveTheme(); updateLivePreview(); renderOptions();
                            });
                        });
                    });
                }
                // Click to confirm & apply any preset
                area.querySelectorAll('.pers-wp-item[data-val]').forEach(el => {
                    el.addEventListener('click', () => {
                        const val = decodeURIComponent(el.getAttribute('data-val'));
                        const thumb = el.querySelector('.pers-wp-thumb');
                        confirmWallpaper(el.title||val, thumb ? thumb.style.background : val, () => {
                            window.themeState.wallpaper.type  = currentType;
                            window.themeState.wallpaper.value = val;
                            window.saveTheme(); updateLivePreview(); renderOptions();
                        });
                    });
                });
            };

            // Tab switching
            container.querySelectorAll('.pers-type-tab').forEach(tab => {
                tab.addEventListener('click', () => {
                    container.querySelectorAll('.pers-type-tab').forEach(t=>t.classList.remove('active'));
                    tab.classList.add('active');
                    currentType = tab.dataset.type;
                    window.themeState.wallpaper.type = currentType;
                    if (currentType==='solid')    window.themeState.wallpaper.value='#000000';
                    if (currentType==='gradient')  window.themeState.wallpaper.value='linear-gradient(135deg,#0a0a2e 0%,#1a1a6e 30%,#0078D4 60%,#00b4d8 100%)';
                    window.saveTheme(); updateLivePreview(); renderOptions();
                });
            });
            renderOptions();
        };

        // â”€â”€ Colors â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const renderColors = () => {
            const ACCENTS=['#FFB900','#F7630C','#D13438','#FF4343','#E74856','#C30052','#BF0077','#9A0089','#744DA9','#107C10','#0078D4','#0091FF','#4CC9F0','#2DC653','#40916C','#7209B7','#F72585'];
            container.innerHTML=`
                <div class="pers-section-header">Accent color</div>
                <div class="pers-card">
                    <div class="pers-accent-grid">${ACCENTS.map(c=>`<div class="pers-accent-swatch ${window.themeState.colors.accent===c?'active':''}" style="background:${c}" data-c="${c}" title="${c}">${window.themeState.colors.accent===c?'<i class="bi bi-check-lg"></i>':''}</div>`).join('')}</div>
                </div>
                <div class="pers-section-header mt-3">Appearance</div>
                <div class="pers-card">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Transparency effects</div><div class="pers-row-desc">Windows and surfaces appear translucent</div></div>
                        <label class="pers-toggle"><input type="checkbox" id="transparency-toggle" ${window.themeState.colors.transparency?'checked':''}><span class="pers-toggle-track"><span class="pers-toggle-thumb"></span></span></label>
                    </div>
                    <hr class="pers-divider">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Color mode</div><div class="pers-row-desc">Choose light or dark for apps and surfaces</div></div>
                        <select class="pers-select" id="color-mode">
                            <option value="dark"  ${window.themeState.colors.mode==='dark' ?'selected':''}>Dark</option>
                            <option value="light" ${window.themeState.colors.mode==='light'?'selected':''}>Light</option>
                        </select>
                    </div>
                </div>`;
            container.querySelectorAll('.pers-accent-swatch').forEach(sw=>{
                sw.addEventListener('click',()=>{window.themeState.colors.accent=sw.dataset.c;window.saveTheme();updateLivePreview();renderColors();});
            });
            container.querySelector('#transparency-toggle').addEventListener('change',e=>{window.themeState.colors.transparency=e.target.checked;window.saveTheme();});
            container.querySelector('#color-mode').addEventListener('change',e=>{window.themeState.colors.mode=window.themeState.colors.appMode=window.themeState.colors.windowsMode=e.target.value;window.saveTheme();});
        };

        // â”€â”€ Themes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const renderThemes = () => {
            const T=[
                {id:'win11-dark', name:'Windows 11 Dark', bg:'linear-gradient(135deg,#0a0a2e,#0078D4)', acc:'#0078D4',mode:'dark'},
                {id:'win11-light',name:'Windows 11 Light',bg:'linear-gradient(160deg,#0096c7,#caf0f8)', acc:'#0078D4',mode:'light'},
                {id:'dev-dark',   name:'Developer Dark',  bg:'linear-gradient(135deg,#1a1a1a,#2d2d2d)', acc:'#2DC653',mode:'dark'},
                {id:'cyberpunk',  name:'Neon Cyberpunk',  bg:'linear-gradient(135deg,#0d0221,#f72585)',  acc:'#F72585',mode:'dark'},
                {id:'midnight',   name:'Midnight Purple', bg:'linear-gradient(135deg,#050510,#7209b7)',  acc:'#7209B7',mode:'dark'},
                {id:'sunrise',    name:'Sunrise Warm',    bg:'linear-gradient(160deg,#0d0221,#ff9e00)',  acc:'#FF8C00',mode:'dark'},
            ];
            container.innerHTML=`<div class="pers-section-header">Windows themes</div><div class="pers-theme-grid">${T.map(t=>`<div class="pers-theme-card ${window.themeState.theme===t.id?'active':''}" data-id="${t.id}"><div class="pers-theme-preview" style="background:${t.bg}"><div class="pers-theme-win-mock"></div><div class="pers-theme-bar" style="background:${t.acc}55"></div></div><div class="pers-theme-name">${t.name}</div>${window.themeState.theme===t.id?'<div class="pers-theme-check"><i class="bi bi-check-circle-fill"></i></div>':''}</div>`).join('')}</div>`;
            container.querySelectorAll('.pers-theme-card').forEach(card=>{
                card.addEventListener('click',()=>{
                    const t=T.find(x=>x.id===card.dataset.id); if(!t) return;
                    window.themeState.theme=t.id;
                    window.themeState.wallpaper.type='gradient';
                    window.themeState.wallpaper.value=t.bg;
                    window.themeState.colors.accent=t.acc;
                    window.themeState.colors.mode=window.themeState.colors.appMode=window.themeState.colors.windowsMode=t.mode;
                    window.themeState.colors.transparency=true;
                    window.saveTheme(); updateLivePreview(); renderThemes();
                });
            });
        };

        // â”€â”€ Lock screen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const renderLockscreen = () => {
            container.innerHTML=`
                <div class="pers-section-header">Lock screen</div>
                <div class="pers-card">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Clock style</div><div class="pers-row-desc">Size of the clock on the lock screen</div></div>
                        <select class="pers-select" id="clock-style">
                            <option value="large"  ${window.themeState.lockScreen.clockStyle==='large' ?'selected':''}>Large (default)</option>
                            <option value="small"  ${window.themeState.lockScreen.clockStyle==='small' ?'selected':''}>Small</option>
                            <option value="hidden" ${window.themeState.lockScreen.clockStyle==='hidden'?'selected':''}>Hidden</option>
                        </select>
                    </div>
                    <hr class="pers-divider">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Notifications on lock screen</div><div class="pers-row-desc">Show app notifications when locked</div></div>
                        <label class="pers-toggle"><input type="checkbox" id="ls-notif-toggle" ${window.themeState.lockScreen.notifications?'checked':''}><span class="pers-toggle-track"><span class="pers-toggle-thumb"></span></span></label>
                    </div>
                </div>
                <div class="pers-section-header mt-3">Preview</div>
                <div class="pers-card">
                    <div class="pers-lock-preview" style="background:linear-gradient(135deg,#0a0a2e,#0078D4);">
                        <div class="pers-lock-clock" style="display:${window.themeState.lockScreen.clockStyle==='hidden'?'none':'block'};font-size:${window.themeState.lockScreen.clockStyle==='small'?'1.4rem':'2.2rem'}">10:42</div>
                        <div class="pers-lock-date">Thursday, July 3, 2026</div>
                        ${window.themeState.lockScreen.notifications?'<div class="mt-2"><span class="badge bg-danger">1 notification</span></div>':''}
                    </div>
                </div>`;
            container.querySelector('#clock-style').addEventListener('change',e=>{window.themeState.lockScreen.clockStyle=e.target.value;window.saveTheme();renderLockscreen();});
            container.querySelector('#ls-notif-toggle').addEventListener('change',e=>{window.themeState.lockScreen.notifications=e.target.checked;window.saveTheme();renderLockscreen();});
        };

        // â”€â”€ Fonts â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const renderFonts = () => {
            container.innerHTML=`
                <div class="pers-section-header">System font</div>
                <div class="pers-card">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Font family</div><div class="pers-row-desc">Applied to all windows and surfaces</div></div>
                        <select class="pers-select" id="font-select">
                            <option value="Segoe UI Variable" ${window.themeState.fonts.family==='Segoe UI Variable'?'selected':''}>Segoe UI (Default)</option>
                            <option value="Inter"             ${window.themeState.fonts.family==='Inter'?'selected':''}>Inter</option>
                            <option value="Roboto"            ${window.themeState.fonts.family==='Roboto'?'selected':''}>Roboto</option>
                            <option value="JetBrains Mono"    ${window.themeState.fonts.family==='JetBrains Mono'?'selected':''}>JetBrains Mono</option>
                            <option value="DM Sans"           ${window.themeState.fonts.family==='DM Sans'?'selected':''}>DM Sans</option>
                            <option value="Syne"              ${window.themeState.fonts.family==='Syne'?'selected':''}>Syne</option>
                        </select>
                    </div>
                    <hr class="pers-divider">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Text size</div><div class="pers-row-desc">Scale text across the interface</div></div>
                        <div class="d-flex align-items-center gap-3" style="min-width:180px">
                            <input type="range" class="pers-slider" id="font-scale" min="80" max="130" step="5" value="${window.themeState.fonts.scale}">
                            <span class="pers-slider-val" id="scale-label">${window.themeState.fonts.scale}%</span>
                        </div>
                    </div>
                </div>
                <div class="pers-section-header mt-3">Preview</div>
                <div class="pers-card"><div class="pers-font-preview">The quick brown fox jumps over the lazy dog<br><span style="opacity:.5;font-size:.85em">ABCDEFGHIJ  0123456789  !@#$%^&*()</span></div></div>`;
            container.querySelector('#font-select').addEventListener('change',e=>{window.themeState.fonts.family=e.target.value;window.saveTheme();});
            const s=container.querySelector('#font-scale');
            s.addEventListener('input',e=>{container.querySelector('#scale-label').textContent=e.target.value+'%';window.themeState.fonts.scale=e.target.value;window.applyTheme(window.themeState);});
            s.addEventListener('change',()=>window.saveTheme());
        };

        // â”€â”€ Effects â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const renderEffects = () => {
            container.innerHTML=`
                <div class="pers-section-header">Visual effects</div>
                <div class="pers-card">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Animation effects</div><div class="pers-row-desc">Smooth transitions and UI animations</div></div>
                        <label class="pers-toggle"><input type="checkbox" id="anim-toggle" ${window.themeState.effects.animations?'checked':''}><span class="pers-toggle-track"><span class="pers-toggle-thumb"></span></span></label>
                    </div>
                    <hr class="pers-divider">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Corner radius</div><div class="pers-row-desc">Roundness of window corners</div></div>
                        <div class="d-flex align-items-center gap-3" style="min-width:180px">
                            <input type="range" class="pers-slider" id="radius-slider" min="0" max="24" value="${window.themeState.effects.borderRadius}">
                            <span class="pers-slider-val" id="radius-label">${window.themeState.effects.borderRadius}px</span>
                        </div>
                    </div>
                    <hr class="pers-divider">
                    <div class="pers-card-row">
                        <div class="pers-row-info"><div class="pers-row-title">Window shadows</div><div class="pers-row-desc">Depth effect under open windows</div></div>
                        <select class="pers-select" id="shadow-sel">
                            <option value="none"   ${window.themeState.effects.shadows==='none'  ?'selected':''}>None</option>
                            <option value="subtle" ${window.themeState.effects.shadows==='subtle'?'selected':''}>Subtle</option>
                            <option value="normal" ${window.themeState.effects.shadows==='normal'?'selected':''}>Normal</option>
                            <option value="strong" ${window.themeState.effects.shadows==='strong'?'selected':''}>Strong</option>
                        </select>
                    </div>
                </div>`;
            container.querySelector('#anim-toggle').addEventListener('change',e=>{window.themeState.effects.animations=e.target.checked;window.saveTheme();});
            const r=container.querySelector('#radius-slider');
            r.addEventListener('input',e=>{container.querySelector('#radius-label').textContent=e.target.value+'px';window.themeState.effects.borderRadius=e.target.value;window.applyTheme(window.themeState);});
            r.addEventListener('change',()=>window.saveTheme());
            container.querySelector('#shadow-sel').addEventListener('change',e=>{window.themeState.effects.shadows=e.target.value;window.saveTheme();});
        };

        // â”€â”€ Nav routing â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const views = { background:renderBackground, colors:renderColors, themes:renderThemes, lockscreen:renderLockscreen, fonts:renderFonts, effects:renderEffects };
        navItems.forEach(item=>{
            item.addEventListener('click',()=>{
                navItems.forEach(n=>n.classList.remove('active'));
                item.classList.add('active');
                const fn = views[item.getAttribute('data-target')];
                if (fn) fn(); else container.innerHTML = '<div style="color:rgba(255,255,255,0.4);padding:20px">Coming soon</div>';
            });
        });

        winEl.querySelector('#pers-reset-btn').addEventListener('click',async ()=>{
            if (await confirm('Restore all personalization settings to default?')) {
                window.resetTheme(); updateLivePreview(); navItems[0].click();
            }
        });

        updateLivePreview();
        renderBackground();
    }
};
