function initWidgets() {
    const widgetsPanel = document.createElement('div');
    widgetsPanel.id = 'widgets-panel';
    widgetsPanel.className = 'position-fixed h-100 win-glass shadow-lg p-4 text-white d-flex flex-column gap-3 overflow-auto';
    widgetsPanel.style.cssText = 'width: 380px; left: 0; top: 0; transform: translateX(-100%); transition: transform 0.25s cubic-bezier(0.1, 0.9, 0.2, 1); padding-bottom: 70px !important; z-index: 1050;';
    
    widgetsPanel.innerHTML = `
        <h4 class="mb-2 fw-bold">Widgets</h4>
        <div id="calendar-widget-container"></div>
        <div id="weather-widget-container"></div>
        <div id="github-widget-container"></div>
        <div id="tip-widget-container"></div>
    `;

    document.body.appendChild(widgetsPanel);

    // Initialize widgets
    initInteractiveCalendar();
    initDynamicWeather();
    window.initGithubContributions = initGithubContributions;
    window.initGithubContributions();
    initQuickTips();

    // Toggle widgets visibility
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

    // Close widgets panel on outside click
    document.addEventListener('click', (e) => {
        const isClosed = widgetsPanel.style.transform === 'translateX(-100%)';
        if (!isClosed && !widgetsPanel.contains(e.target) && !e.target.closest('#taskbar-widgets-btn')) {
            window.toggleWidgets();
        }
    });

    // --- Interactive Calendar ---
    function initInteractiveCalendar() {
        const container = document.getElementById('calendar-widget-container');
        if (!container) return;

        let currentCalendarDate = new Date();

        function renderCal(date) {
            const year = date.getFullYear();
            const month = date.getMonth();

            const firstDayIndex = new Date(year, month, 1).getDay(); // Day of week (0-6) of 1st day
            const lastDay = new Date(year, month + 1, 0).getDate(); // Total days in current month
            const prevLastDay = new Date(year, month, 0).getDate(); // Total days in previous month

            let daysHtml = '';

            // 1. Previous month padding
            for (let i = firstDayIndex; i > 0; i--) {
                daysHtml += `<div class="p-1 text-white-50" style="opacity: 0.3; font-size: 0.8rem;">${prevLastDay - i + 1}</div>`;
            }

            // 2. Current month days
            const today = new Date();
            for (let i = 1; i <= lastDay; i++) {
                const isToday = today.getDate() === i && today.getMonth() === month && today.getFullYear() === year;
                daysHtml += `<div class="p-1 rounded day-cell cursor-pointer hover-bg d-flex align-items-center justify-content-center ${isToday ? 'bg-primary text-white fw-bold' : ''}" style="transition: background 0.15s; font-size: 0.8rem; aspect-ratio: 1; border-radius: 4px;">${i}</div>`;
            }

            // 3. Next month padding
            const totalCells = firstDayIndex + lastDay;
            const nextPadding = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
            for (let i = 1; i <= nextPadding; i++) {
                daysHtml += `<div class="p-1 text-white-50" style="opacity: 0.3; font-size: 0.8rem;">${i}</div>`;
            }

            const monthName = date.toLocaleString('default', { month: 'long' });

            container.innerHTML = `
                <div class="p-3 rounded" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h6 class="mb-0 fw-bold" style="font-size: 0.9rem;">Calendar</h6>
                        <div class="d-flex align-items-center gap-1">
                            <button id="cal-prev-btn" class="btn btn-sm text-white border-0 shadow-none p-1 hover-bg rounded" title="Previous Month" style="background: transparent; font-size: 0.8rem; line-height: 1;">&lt;</button>
                            <button id="cal-next-btn" class="btn btn-sm text-white border-0 shadow-none p-1 hover-bg rounded" title="Next Month" style="background: transparent; font-size: 0.8rem; line-height: 1;">&gt;</button>
                        </div>
                    </div>
                    <div class="text-white fw-semibold mb-2" style="font-size: 0.85rem;">${monthName} ${year}</div>
                    <div class="d-grid gap-1 text-center" style="grid-template-columns: repeat(7, 1fr);">
                        ${['S','M','T','W','T','F','S'].map(d => `<div class="text-white-50 fw-bold" style="font-size: 0.75rem;">${d}</div>`).join('')}
                        ${daysHtml}
                    </div>
                </div>
            `;

            // Bind click handlers to pagination buttons
            document.getElementById('cal-prev-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                currentCalendarDate.setDate(1);
                currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
                renderCal(currentCalendarDate);
            });
            document.getElementById('cal-next-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                currentCalendarDate.setDate(1);
                currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
                renderCal(currentCalendarDate);
            });
        }

        renderCal(currentCalendarDate);
    }

    // --- Dynamic Weather Logic (Open-Meteo API) ---
    function initDynamicWeather() {
        const container = document.getElementById('weather-widget-container');
        if (!container) return;

        // Default: Lagos
        let lat = 6.5244;
        let lon = 3.3792;
        let locationName = "Lagos";

        const wmoCodes = {
            0: { desc: "Clear Sky", emoji: "☀️" },
            1: { desc: "Mainly Clear", emoji: "🌤️" },
            2: { desc: "Partly Cloudy", emoji: "⛅" },
            3: { desc: "Overcast", emoji: "☁️" },
            45: { desc: "Foggy", emoji: "🌫️" },
            48: { desc: "Depositing Rime Fog", emoji: "🌫️" },
            51: { desc: "Light Drizzle", emoji: "🌧️" },
            53: { desc: "Moderate Drizzle", emoji: "🌧️" },
            55: { desc: "Dense Drizzle", emoji: "🌧️" },
            61: { desc: "Slight Rain", emoji: "🌧️" },
            63: { desc: "Moderate Rain", emoji: "🌧️" },
            65: { desc: "Heavy Rain", emoji: "🌧️" },
            71: { desc: "Slight Snow", emoji: "❄️" },
            73: { desc: "Moderate Snow", emoji: "❄️" },
            75: { desc: "Heavy Snow", emoji: "❄️" },
            80: { desc: "Slight Rain Showers", emoji: "🌧️" },
            81: { desc: "Moderate Rain Showers", emoji: "🌧️" },
            82: { desc: "Violent Rain Showers", emoji: "⛈️" },
            95: { desc: "Thunderstorm", emoji: "⛈️" }
        };

        function updateWeatherUI(temp, code) {
            const weather = wmoCodes[code] || { desc: "Partly Cloudy", emoji: "⛅" };

            // Update Widgets panel weather card
            container.innerHTML = `
                <div class="p-3 rounded" style="background: linear-gradient(135deg, #0078D4 0%, #00b4d8 100%); border: 1px solid rgba(255,255,255,0.2); box-shadow: 0 4px 15px rgba(0, 120, 212, 0.25);">
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <h6 class="mb-0 fw-bold" style="font-size: 0.9rem;">${locationName}</h6>
                            <div class="fs-1 fw-bold">${Math.round(temp)}°C</div>
                            <div class="small">${weather.desc}</div>
                        </div>
                        <div class="fs-1">${weather.emoji}</div>
                    </div>
                </div>
            `;

            // Update taskbar widgets button (weather widget)
            const tbWidgetsBtn = document.getElementById('taskbar-widgets-btn');
            if (tbWidgetsBtn) {
                const tbIcon = tbWidgetsBtn.querySelector('.weather-icon');
                const tbTemp = tbWidgetsBtn.querySelector('.weather-temp');
                const tbText = tbWidgetsBtn.querySelector('.weather-text');

                if (tbIcon) tbIcon.textContent = weather.emoji;
                if (tbTemp) tbTemp.textContent = `${Math.round(temp)}°C`;
                if (tbText) tbText.textContent = weather.desc;
            }
        }

        async function fetchWeather() {
            try {
                const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                if (!res.ok) throw new Error("Weather request failed");
                const data = await res.json();
                if (data && data.current_weather) {
                    updateWeatherUI(data.current_weather.temperature, data.current_weather.weathercode);
                }
            } catch (err) {
                console.warn("[Weather] Live fetch failed, using fallback:", err);
                updateWeatherUI(32, 2); // Lagos 32°C Partly Cloudy fallback
            }
        }

        // Try getting geolocation
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    lat = pos.coords.latitude;
                    lon = pos.coords.longitude;

                    try {
                        const geo = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`);
                        if (geo.ok) {
                            const geoData = await geo.json();
                            locationName = geoData.address.city || geoData.address.town || geoData.address.county || "My Location";
                        } else {
                            locationName = "My Location";
                        }
                    } catch (e) {
                        locationName = "My Location";
                    }

                    fetchWeather();
                },
                (err) => {
                    console.log("[Weather] Location access denied/failed. Defaulting to Lagos.");
                    fetchWeather();
                },
                { timeout: 5000 }
            );
        } else {
            fetchWeather();
        }

        // Refresh weather data every 30 minutes
        setInterval(fetchWeather, 30 * 60 * 1000);
    }

    // --- GitHub Contributions Widget ---
    async function initGithubContributions() {
        const container = document.getElementById('github-widget-container');
        if (!container) return;

        let username = "flourishfaith26";
        const githubUrl = window.portfolioData?.contact?.github;
        if (githubUrl) {
            const parts = githubUrl.replace(/\/$/, '').split('/');
            const lastPart = parts[parts.length - 1];
            if (lastPart && lastPart !== 'github.com' && lastPart !== 'www.github.com') {
                username = lastPart;
            }
        }

        const accentHex = (window.themeState?.colors?.accent || "#0078D4").replace("#", "");

        container.innerHTML = `
            <div class="p-3 rounded" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6 class="mb-0 fw-bold" style="font-size: 0.9rem;">GitHub Contributions</h6>
                    <a href="https://github.com/${username}" target="_blank" class="small text-decoration-none text-accent" style="font-size: 0.75rem;">@${username}</a>
                </div>
                <div class="github-chart-wrap text-center py-2" style="background: rgba(0,0,0,0.15); border-radius: 6px; border: 1px solid rgba(255,255,255,0.02); min-height: 110px; display: flex; align-items: center; justify-content: center;">
                    <img src="https://ghchart.rshah.org/${accentHex}/${username}" alt="${username}'s GitHub Contributions" style="width: 95%; height: auto; display: block; border-radius: 4px; pointer-events: none;" onerror="this.src='https://ghchart.rshah.org/${accentHex}/flourishfaith26'; this.onerror=null;">
                </div>
            </div>
        `;

        const chartWrap = container.querySelector('.github-chart-wrap');
        const targetUrl = `https://ghchart.rshah.org/${accentHex}/${username}`;
        try {
            const res = await fetch(`https://corsproxy.io/?${encodeURIComponent(targetUrl)}`);
            if (!res.ok) throw new Error("CORS request failed");
            const svgText = await res.text();
            if (svgText && svgText.includes('<svg')) {
                chartWrap.innerHTML = svgText;
                const svgEl = chartWrap.querySelector('svg');
                if (svgEl) {
                    svgEl.removeAttribute('width');
                    svgEl.removeAttribute('height');
                    svgEl.style.width = '95%';
                    svgEl.style.height = 'auto';
                    svgEl.style.display = 'block';
                    svgEl.style.margin = '0 auto';
                }
            }
        } catch (err) {
            console.warn("[GitHub Contributions] CORS fetch failed, falling back to image:", err);
        }
    }

    // --- Quick Tips Widget ---
    function initQuickTips() {
        const container = document.getElementById('tip-widget-container');
        if (!container) return;

        const tips = [
            "Use Win + L to lock screen",
            "Hover over the maximize button to snap windows",
            "Press Win + Tab for Task View",
            "Double-click desktop icons to open apps"
        ];

        container.innerHTML = `
            <div class="p-3 rounded" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);">
                <h6 class="mb-2 fw-bold text-warning" style="font-size: 0.9rem;">💡 Quick Tip</h6>
                <div class="small text-white-50" id="quick-tip-text" style="font-size: 0.8rem;">${tips[0]}</div>
            </div>
        `;

        setInterval(() => {
            const el = document.getElementById('quick-tip-text');
            if (el) el.textContent = tips[Math.floor(Math.random() * tips.length)];
        }, 10000);
    }
}

document.addEventListener('DOMContentLoaded', initWidgets);
