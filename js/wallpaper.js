const wallpapers = [
  'linear-gradient(135deg, #0a0a2e 0%, #1a1a6e 30%, #0078D4 60%, #00b4d8 100%)',
  'linear-gradient(160deg, #0d0221 0%, #3a0ca3 30%, #f72585 65%, #ff9e00 100%)',
  'linear-gradient(135deg, #0d1b0e 0%, #1b4332 40%, #40916c 75%, #95d5b2 100%)',
  'linear-gradient(135deg, #1a0533 0%, #6a0572 35%, #e63946 65%, #f4a261 100%)',
  'linear-gradient(135deg, #050510 0%, #1e0338 40%, #4a0e8f 70%, #7209b7 100%)',
  'linear-gradient(160deg, #03045e 0%, #0096c7 45%, #90e0ef 80%, #caf0f8 100%)',
  'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
  'linear-gradient(135deg, #0d0221 0%, #0a0a2e 30%, #7209b7 60%, #f72585 85%, #ff9e00 100%)'
];

window.wallpapersData = wallpapers;

function initWallpaper() {
    const savedBg = localStorage.getItem('portfolio_wallpaper') || wallpapers[0];
    const desktop = document.getElementById('desktop');
    const lockScreen = document.getElementById('lock-screen');
    const grid = document.getElementById('wallpaper-grid');
    
    function applyWallpaper(bg) {
        desktop.style.background = bg;
        lockScreen.style.background = bg;
        localStorage.setItem('portfolio_wallpaper', bg);
    }

    applyWallpaper(savedBg);

    if (grid) {
        grid.innerHTML = '';
        wallpapers.forEach((bg, idx) => {
            const div = document.createElement('div');
            div.className = 'col';
            div.innerHTML = `<div class="wallpaper-thumb ${bg === savedBg ? 'selected' : ''}" style="background: ${bg}; width: 80px; height: 50px; border-radius: 6px; position: relative;"></div>`;
            div.addEventListener('click', () => {
                grid.querySelectorAll('.wallpaper-thumb').forEach(t => t.classList.remove('selected'));
                div.querySelector('.wallpaper-thumb').classList.add('selected');
                applyWallpaper(bg);
            });
            grid.appendChild(div);
        });
    }
}

document.addEventListener('DOMContentLoaded', initWallpaper);
