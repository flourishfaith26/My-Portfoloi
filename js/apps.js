window.apps = {

    // APP 1: FILE EXPLORER (PROJECTS)
    projects: {
        title: "File Explorer — My Projects",
        icon: window.FluentIcons.projects,
        width: 800,
        height: 500,
        html: `
            <div class="d-flex h-100 text-white">
                <div class="p-3 settings-sidebar d-flex flex-column gap-2">
                    <h6 class="mb-3 text-white-50">Categories</h6>
                    <div id="proj-categories" class="d-flex flex-column gap-1"></div>
                </div>
                <div class="flex-grow-1 d-flex flex-column position-relative overflow-hidden">
                    <div class="p-2 border-bottom border-secondary d-flex align-items-center gap-3 bg-win-hover">
                        <span class="small text-white-50">This PC > Portfolio > Projects</span>
                    </div>
                    <div id="proj-grid" class="flex-grow-1 p-3 d-flex flex-wrap align-content-start gap-3 overflow-auto">
                    </div>
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const categories = ['All', ...new Set(data.projects.map(p => p.category))];
            const catContainer = winEl.querySelector('#proj-categories');
            const gridContainer = winEl.querySelector('#proj-grid');
            let currentCat = 'All';

            const renderCategories = () => {
                catContainer.innerHTML = categories.map(cat => `
                    <div class="settings-nav-item ${cat === currentCat ? 'active' : ''}" data-cat="${window.utils.escapeHtml(cat)}">${window.utils.escapeHtml(cat)}</div>
                `).join('');

                catContainer.querySelectorAll('.settings-nav-item').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        currentCat = e.target.getAttribute('data-cat');
                        renderCategories();
                        renderGrid();
                        // close detail panel if open
                        const dp = winEl.querySelector('.project-detail-panel');
                        if (dp) dp.remove();
                    });
                });
            };

            const renderGrid = () => {
                const filtered = currentCat === 'All' ? data.projects : data.projects.filter(p => p.category === currentCat);
                if (filtered.length === 0) {
                    gridContainer.innerHTML = `<div class="text-white-50 w-100 text-center mt-5">No projects found.</div>`;
                    return;
                }

                gridContainer.innerHTML = filtered.map(p => {
                    const thumb = window.utils.safeUrl(p.thumbnail) || '';
                    const safeName = window.utils.escapeHtml(p.name || 'Untitled');
                    const safeCat = window.utils.escapeHtml(p.category || '');
                    return `
                        <div class="folder-card p-2 d-flex flex-column align-items-center text-center folder-card-sm" data-id="${window.utils.escapeHtml(p.id)}">
                            ${thumb ? `<img src="${thumb}" alt="${safeName}" loading="lazy" class="rounded mb-2 thumb-img-sm">` : `<div class="fe-card-icon">📄</div>`}
                            <div class="small fw-bold text-truncate w-100">${safeName}</div>
                            <div class="text-white-50 small-muted">${safeCat}</div>
                        </div>
                    `;
                }).join('');

                gridContainer.querySelectorAll('.folder-card').forEach(card => {
                    card.addEventListener('click', () => showDetail(card.getAttribute('data-id')));
                });
            };

            const showDetail = (id) => {
                const p = data.projects.find(x => x.id === id);
                if (!p) return;
                
                let panel = winEl.querySelector('.project-detail-panel');
                if (!panel) {
                    panel = document.createElement('div');
                    panel.className = 'project-detail-panel position-absolute top-0 end-0 h-100 p-4 d-flex flex-column shadow-lg z-3';
                    gridContainer.parentElement.appendChild(panel);
                }

                panel.innerHTML = `
                    <button class="btn btn-sm btn-outline-light mb-3 align-self-start close-detail">← Back</button>
                    <img src="${p.thumbnail}" loading="lazy" class="w-100 rounded mb-3 project-thumb">
                    <h5>${window.utils.escapeHtml(p.name)}</h5>
                    <div class="mb-3 d-flex flex-wrap gap-1">
                        ${p.tech.map(t => `<span class="badge badge-dim"> ${t}</span>`).join('')}
                    </div>
                    <p class="small text-white-50 flex-grow-1 overflow-y-auto">${window.utils.escapeHtml(p.description)}</p>
                    <div class="d-flex gap-2 mt-3 pt-3 border-top border-secondary">
                        <a href="${p.github}" target="_blank" rel="noopener noreferrer" class="btn btn-sm text-white flex-grow-1 btn-accent">GitHub</a>
                        <a href="${p.demo}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-light flex-grow-1">Live Demo</a>
                    </div>
                `;

                panel.querySelector('.close-detail').addEventListener('click', () => panel.remove());
            };

            renderCategories();
            renderGrid();
        }
    },

    // APP 2: SETTINGS (ABOUT ME)
    about: {
        title: "Settings — About Me",
        icon: window.FluentIcons.about,
        width: 800,
        height: 540,
        html: `
            <div class="d-flex h-100 text-white">
                <div class="p-3 settings-sidebar d-flex flex-column gap-1" id="about-nav">
                    <div class="settings-nav-item active" data-target="profile">👤 Profile</div>
                    <div class="settings-nav-item" data-target="skills">🎯 Skills</div>
                    <div class="settings-nav-item" data-target="experience">💼 Experience</div>
                    <div class="settings-nav-item" data-target="education">🎓 Education</div>
                    <div class="settings-nav-item" data-target="personalize">🎨 Personalization</div>
                </div>
                <div class="flex-grow-1 p-4 overflow-auto" id="about-content">
                    <!-- Dynamic Content -->
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const contentArea = winEl.querySelector('#about-content');
            const navItems = winEl.querySelectorAll('#about-nav .settings-nav-item');

            const renderProfile = () => {
                const avatarSrc = window.utils.safeUrl(data.avatar) || '';
                contentArea.innerHTML = `
                    <div class="d-flex align-items-center gap-4 mb-4 pb-4 border-bottom border-secondary">
                        <img src="${avatarSrc}" alt="Avatar" loading="lazy" class="rounded-circle avatar-lg">
                        <div>
                            <h2 class="mb-1">${window.utils.escapeHtml(data.name || '')}</h2>
                            <h5 class="text-white-50 mb-3">${window.utils.escapeHtml(data.title || '')}</h5>
                            <button class="btn btn-sm text-white btn-accent">Download CV</button>
                        </div>
                    </div>
                    <h4>About</h4>
                    <p class="text-white-50 lh-lg">${window.utils.escapeHtml(data.bio || '')}</p>
                    <div class="mt-4 d-flex gap-3">
                        ${data.contact.github ? `<a href="${window.utils.safeUrl(data.contact.github) || '#'}" target="_blank" rel="noopener noreferrer" class="text-white text-decoration-none p-2 rounded bg-win-hover">GitHub</a>` : ''}
                        ${data.contact.linkedin ? `<a href="${window.utils.safeUrl(data.contact.linkedin) || '#'}" target="_blank" rel="noopener noreferrer" class="text-white text-decoration-none p-2 rounded bg-win-hover">LinkedIn</a>` : ''}
                    </div>
                `;
            };

            const renderSkills = () => {
                contentArea.innerHTML = `
                    <h4 class="mb-4">Skills & Proficiencies</h4>
                    <div class="d-flex flex-column gap-4">
                        ${data.skills.map(cat => `
                            <div>
                                <h6 class="text-white-50 mb-3">${window.utils.escapeHtml(cat.category)}</h6>
                                <div class="row row-cols-2 g-3">
                                    ${cat.items.map(skill => `
                                        <div class="col">
                                            <div class="d-flex justify-content-between small mb-1">
                                                <span>${window.utils.escapeHtml(skill.name)}</span>
                                                <span class="text-white-50">${window.utils.escapeHtml(String(skill.level))}%</span>
                                            </div>
                                            <div class="skill-bar">
                                                <div class="skill-fill" data-target-width="${window.utils.escapeHtml(String(skill.level))}%"></div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;

                // Animate bars
                setTimeout(() => {
                    contentArea.querySelectorAll('.skill-fill').forEach(bar => {
                        bar.style.width = bar.getAttribute('data-target-width');
                    });
                }, 50);
            };

            const renderExperience = () => {
                contentArea.innerHTML = `
                    <h4 class="mb-4">Work Experience</h4>
                    <div class="position-relative ps-4 timeline">
                        ${data.experience.map(exp => `
                            <div class="mb-4 position-relative">
                                <div class="timeline-dot"></div>
                                <h5 class="mb-1">${window.utils.escapeHtml(exp.role)}</h5>
                                <div class="d-flex justify-content-between mb-2">
                                    <span class="text-white-50 fw-bold">${window.utils.escapeHtml(exp.company)}</span>
                                    <span class="small text-accent">${window.utils.escapeHtml(exp.period)}</span>
                                </div>
                                <p class="small text-white-50 mb-2">${window.utils.escapeHtml(exp.description)}</p>
                                <div class="d-flex flex-wrap gap-1">
                                    ${exp.techUsed.map(t => `<span class="badge badge-dim">${window.utils.escapeHtml(t)}</span>`).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;
            };

            const renderEducation = () => {
                contentArea.innerHTML = `
                    <h4 class="mb-4">Education</h4>
                    <div class="d-flex flex-column gap-3">
                        ${data.education.map(ed => `
                            <div class="p-3 rounded card-dim">
                                <h5 class="mb-1">${window.utils.escapeHtml(ed.degree)}</h5>
                                <div class="d-flex justify-content-between text-white-50 mb-2">
                                    <span>${window.utils.escapeHtml(ed.school)}</span>
                                    <span>${window.utils.escapeHtml(String(ed.year))}</span>
                                </div>
                                ${ed.honors ? `<div class="small text-accent">🏆 ${window.utils.escapeHtml(ed.honors)}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                `;
            };

            const views = { profile: renderProfile, skills: renderSkills, experience: renderExperience, education: renderEducation };

            navItems.forEach(item => {
                item.addEventListener('click', (e) => {
                    const target = item.getAttribute('data-target');
                    if (target === 'personalize') {
                        if (window.wm && window.apps['personalize']) {
                            const app = window.apps['personalize'];
                            window.wm.openWindow({
                                id: 'personalize', title: app.title, icon: app.icon,
                                contentHTML: app.html, width: app.width, height: app.height, init: app.init
                            });
                        }
                        return;
                    }

                    navItems.forEach(n => n.classList.remove('active'));
                    item.classList.add('active');
                    if (views[target]) views[target]();
                });
            });

            // Initial render
            renderProfile();
        }
    },

    // APP 3: MAIL (CONTACT)
    contact: {
        title: "Mail — Contact Me",
        icon: window.FluentIcons.contact,
        width: 650,
        height: 500,
        html: `
            <div class="d-flex h-100 text-white">
                <div class="p-3 settings-sidebar d-flex flex-column gap-1">
                    <div class="settings-nav-item active">📥 Inbox</div>
                    <div class="settings-nav-item text-white-50">📤 Sent</div>
                    <div class="settings-nav-item text-white-50">📝 Drafts</div>
                    <div class="mt-auto d-flex flex-column gap-2 border-top border-secondary pt-3">
                        <a href="#" class="text-white text-decoration-none small" id="mail-gh">GitHub</a>
                        <a href="#" class="text-white text-decoration-none small" id="mail-li">LinkedIn</a>
                    </div>
                </div>
                <div class="flex-grow-1 p-4 overflow-auto">
                    <div class="d-flex align-items-center justify-content-between mb-4 border-bottom border-secondary pb-2">
                        <h4 class="mb-0">New Message</h4>
                        <button class="btn btn-sm btn-outline-light" id="btn-edit-contact">✏️ Edit Contact</button>
                    </div>
                    <form id="contact-form">
                        <div class="mb-3">
                            <label class="form-label text-white-50 small mb-1">To:</label>
                            <input type="text" class="form-control win-input" id="mail-to" readonly>
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-white-50 small mb-1">Your Email:</label>
                            <input type="email" class="form-control win-input" required placeholder="name@example.com">
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-white-50 small mb-1">Subject:</label>
                            <input type="text" class="form-control win-input" required placeholder="Opportunity / Hello">
                        </div>
                        <div class="mb-3">
                            <label class="form-label text-white-50 small mb-1">Message:</label>
                            <textarea class="form-control win-input min-h-120" rows="5" required placeholder="Write your message here..."></textarea>
                        </div>
                        <div class="d-flex justify-content-end">
                            <button type="submit" class="btn text-white px-4 btn-accent">Send 🚀</button>
                        </div>
                    </form>
                    <!-- To connect this form to an email service like Formspree or EmailJS:
                         1. Change the <form> action to your endpoint URI.
                         2. Replace this JS logic with an async fetch request. -->
                </div>
            </div>
        `,
        init: function(winEl, data) {
            winEl.querySelector('#mail-to').value = data.contact.email || 'developer@example.com';
            winEl.querySelector('#mail-gh').href = data.contact.github;
            winEl.querySelector('#mail-li').href = data.contact.linkedin;

            const form = winEl.querySelector('#contact-form');
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                // Show Toast Notification
                const toastContainer = document.getElementById('toast-container');
                const toast = document.createElement('div');
                toast.className = 'win-toast p-3 mb-2 d-flex align-items-center gap-3';
                toast.innerHTML = `
                    <div class="fs-4">✅</div>
                    <div>
                        <div class="fw-bold">Message Sent!</div>
                        <div class="small text-white-50">I'll get back to you soon.</div>
                    </div>
                `;
                toastContainer.appendChild(toast);
                
                // Animate in
                setTimeout(() => toast.classList.add('show'), 50);

                // Animate out
                setTimeout(() => {
                    toast.classList.remove('show');
                    setTimeout(() => toast.remove(), 300);
                }, 4000);

                form.reset();
            });

            const editBtn = winEl.querySelector('#btn-edit-contact');
            if (editBtn) editBtn.addEventListener('click', () => {
                if (window.contactModal && typeof window.contactModal.openEdit === 'function') {
                    window.contactModal.openEdit();
                }
            });
        }
    },

    // APP 4: PHOTOS (GALLERY)
    gallery: {
        title: "Photos — Gallery",
        icon: window.FluentIcons.gallery,
        width: 750,
        height: 550,
        html: `
            <div class="h-100 d-flex flex-column text-white position-relative">
                <div class="p-2 border-bottom border-secondary d-flex gap-2 bg-faint">
                    <div class="settings-nav-item active px-3 py-1 mb-0">All Photos</div>
                </div>
                <div class="flex-grow-1 p-3 overflow-auto">
                    <div class="row row-cols-3 g-2" id="gallery-grid"></div>
                </div>

                <!-- Fullscreen Lightbox -->
                <div id="gallery-lightbox" class="lightbox">
                    <div class="d-flex justify-content-end p-3 w-100">
                        <button class="win-control-btn close fs-3 lightbox-close" id="lightbox-close">✕</button>
                    </div>
                    <div class="flex-grow-1 d-flex align-items-center justify-content-between px-4 w-100 position-relative">
                        <button class="btn btn-outline-light rounded-circle fs-4 p-2 d-flex align-items-center justify-content-center shadow lightbox-nav" id="lightbox-prev">←</button>
                        <img src="" class="lightbox-img shadow-lg" id="lightbox-img">
                        <button class="btn btn-outline-light rounded-circle fs-4 p-2 d-flex align-items-center justify-content-center shadow lightbox-nav" id="lightbox-next">→</button>
                    </div>
                    <div class="p-4 text-center text-white fs-5" id="lightbox-caption"></div>
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const grid = winEl.querySelector('#gallery-grid');
            const lightbox = winEl.querySelector('#gallery-lightbox');
            const lbImg = winEl.querySelector('#lightbox-img');
            const lbCaption = winEl.querySelector('#lightbox-caption');
            const btnClose = winEl.querySelector('#lightbox-close');
            const btnPrev = winEl.querySelector('#lightbox-prev');
            const btnNext = winEl.querySelector('#lightbox-next');

            let currentIndex = 0;

            grid.innerHTML = data.gallery.map((img, index) => {
                const src = window.utils.safeUrl(img.src) || '';
                const title = window.utils.escapeHtml(img.caption || '');
                return `
                    <div class="col">
                        <div class="position-relative overflow-hidden rounded">
                            <img src="${src}" loading="lazy" class="gallery-img w-100" data-index="${index}" title="${title}">
                        </div>
                    </div>
                `;
            }).join('');

            const showLightbox = (index) => {
                currentIndex = index;
                const img = data.gallery[currentIndex];
                lbImg.src = img.src;
                lbCaption.textContent = img.caption;
                lightbox.classList.add('show');
            };

            grid.querySelectorAll('.gallery-img').forEach(img => {
                img.addEventListener('click', (e) => {
                    showLightbox(parseInt(e.target.getAttribute('data-index'), 10));
                });
            });

            btnClose.addEventListener('click', () => lightbox.classList.remove('show'));
            btnNext.addEventListener('click', () => showLightbox((currentIndex + 1) % data.gallery.length));
            btnPrev.addEventListener('click', () => showLightbox((currentIndex - 1 + data.gallery.length) % data.gallery.length));
        }
    },

    // APP 5: TERMINAL
    terminal: {
        title: "Windows PowerShell",
        icon: window.FluentIcons.terminal,
        width: 700,
        height: 450,
        html: `
            <div class="terminal-app h-100 p-3 overflow-auto" id="term-container">
                <div id="term-output" class="mb-2"></div>
                <div class="d-flex align-items-center">
                    <span class="text-success me-2">C:\\Portfolio&gt;</span>
                    <input type="text" id="term-input" class="term-input flex-grow-1" autocomplete="off" spellcheck="false">
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const container = winEl.querySelector('#term-container');
            const output = winEl.querySelector('#term-output');
            const input = winEl.querySelector('#term-input');
            let history = [];
            let historyIdx = -1;

            const printLine = (html) => {
                output.innerHTML += `<div>${html}</div>`;
                container.scrollTop = container.scrollHeight;
            };

            // Intro
            printLine(`Microsoft Windows [Version 11.0.22621.1]<br>(c) Microsoft Corporation. All rights reserved.<br><br>Welcome to ${window.utils.escapeHtml(data.name)}'s Terminal.<br>Type <span class="text-info">help</span> for a list of commands.<br>`);

            const commands = {
                help: () => {
                    printLine(`Available commands:`);
                    printLine(`  <span class="text-info">whoami</span>     - Displays profile info`);
                    printLine(`  <span class="text-info">skills</span>     - Lists technical skills`);
                    printLine(`  <span class="text-info">projects</span>   - Lists portfolio projects`);
                    printLine(`  <span class="text-info">experience</span> - Prints work history`);
                    printLine(`  <span class="text-info">clear</span>      - Clears the terminal screen`);
                    printLine(`  <span class="text-info">open [app]</span> - Opens an app (projects, about, contact, gallery, taskmgr, blog)`);
                },
                whoami: () => {
                    printLine(`Name:  ${window.utils.escapeHtml(data.name)}`);
                    printLine(`Title: ${window.utils.escapeHtml(data.title)}`);
                    printLine(`Bio:   ${window.utils.escapeHtml(data.bio)}`);
                },
                skills: () => {
                    data.skills.forEach(cat => {
                        printLine(`<br><span class="text-warning">${window.utils.escapeHtml(cat.category)}</span>`);
                        cat.items.forEach(skill => {
                            const bar = '█'.repeat(Math.floor(skill.level / 5)) + '░'.repeat(20 - Math.floor(skill.level / 5));
                            printLine(`  ${window.utils.escapeHtml(skill.name.padEnd(15))} [${bar}] ${window.utils.escapeHtml(String(skill.level))}%`);
                        });
                    });
                },
                projects: () => {
                    data.projects.forEach(p => {
                        printLine(`- <span class="text-info">${window.utils.escapeHtml(p.name.padEnd(20))}</span> [${window.utils.escapeHtml(p.category)}] : ${p.tech.map(t => window.utils.escapeHtml(t)).join(', ')}`);
                    });
                },
                experience: () => {
                    data.experience.forEach(exp => {
                        printLine(`> <span class="text-success">${window.utils.escapeHtml(exp.role)}</span> at ${window.utils.escapeHtml(exp.company)} (${window.utils.escapeHtml(exp.period)})`);
                    });
                },
                clear: () => {
                    output.innerHTML = '';
                }
            };

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const val = input.value.trim();
                    if (!val) return;

                    printLine(`<span class="text-success">C:\\Portfolio&gt;</span> ${window.utils.escapeHtml(val)}`);
                    history.push(val);
                    historyIdx = history.length;
                    
                    const args = val.toLowerCase().split(' ');
                    const cmd = args[0];

                    if (commands[cmd]) {
                        commands[cmd]();
                    } else if (cmd === 'open' && args[1]) {
                        const app = args[1];
                        if (window.apps[app]) {
                            printLine(`Opening ${window.utils.escapeHtml(app)}...`);
                            window.wm.openWindow({
                                id: app, title: window.apps[app].title, icon: window.apps[app].icon, contentHTML: window.apps[app].html
                            });
                            const newWinEl = document.getElementById(`win-${app}`);
                            if (newWinEl && window.apps[app].init) setTimeout(() => window.apps[app].init(newWinEl, data), 50);
                        } else {
                            printLine(`App '${window.utils.escapeHtml(app)}' not found.`);
                        }
                    } else {
                        printLine(`Command '${window.utils.escapeHtml(cmd)}' not recognized. Type 'help'.`);
                    }

                    input.value = '';
                    container.scrollTop = container.scrollHeight;
                } else if (e.key === 'ArrowUp') {
                    if (historyIdx > 0) {
                        historyIdx--;
                        input.value = history[historyIdx];
                    }
                } else if (e.key === 'ArrowDown') {
                    if (historyIdx < history.length - 1) {
                        historyIdx++;
                        input.value = history[historyIdx];
                    } else {
                        historyIdx = history.length;
                        input.value = '';
                    }
                }
            });

            // Focus input on click
            container.addEventListener('click', () => input.focus());
            setTimeout(() => input.focus(), 100);
        }
    },

    // APP 6: TASK MANAGER
    taskmgr: {
        title: "Task Manager",
        icon: window.FluentIcons.taskmgr,
        width: 750,
        height: 500,
        html: `
            <div class="h-100 d-flex flex-column text-white">
                <div class="d-flex border-bottom border-secondary bg-faint">
                    <div class="tm-tab active" data-tab="processes">Processes</div>
                    <div class="tm-tab" data-tab="performance">Performance</div>
                </div>
                
                <div class="flex-grow-1 overflow-auto position-relative" id="tm-content">
                    <!-- Tab Content -->
                </div>
                
                <div class="p-2 border-top border-secondary d-flex justify-content-between text-white-50 small bg-dim">
                    <span id="tm-uptime">Uptime: 00:00:00</span>
                    <span>Processes: <span id="tm-proc-count">0</span></span>
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const tabs = winEl.querySelectorAll('.tm-tab');
            const content = winEl.querySelector('#tm-content');
            
            // Gather all skills as mock processes
            const allSkills = data.skills.flatMap(cat => cat.items);
            winEl.querySelector('#tm-proc-count').textContent = allSkills.length + 5; // offset

            const renderProcesses = () => {
                content.innerHTML = `
                    <table class="table table-dark table-hover table-borderless m-0" style="background: transparent;">
                        <thead class="table-sticky-header">
                            <tr>
                                <th class="text-white-50 fw-normal">Name</th>
                                <th class="text-white-50 fw-normal text-end">Status</th>
                                <th class="text-white-50 fw-normal text-end" style="width: 25%">CPU</th>
                                <th class="text-white-50 fw-normal text-end" style="width: 25%">Memory</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${allSkills.map(skill => {
                                const cpu = (Math.random() * 5 + 0.1).toFixed(1);
                                const mem = (Math.random() * 50 + 10).toFixed(1);
                                return `
                                    <tr>
                                        <td>
                                            <div class="d-flex align-items-center gap-2">
                                                <span class="fs-5">⚙️</span>
                                                <span>${skill.name} Process</span>
                                            </div>
                                        </td>
                                        <td class="text-end text-success">Running</td>
                                        <td class="text-end">
                                            <div class="d-flex align-items-center justify-content-end gap-2">
                                                <span>${cpu}%</span>
                                                <div class="skill-bar d-inline-block" style="width: 40px; background: rgba(255,255,255,0.1);">
                                                    <div class="skill-fill" style="width: ${cpu * 5}%; background-color: #ffd700;"></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td class="text-end">
                                            <div class="d-flex align-items-center justify-content-end gap-2">
                                                <span>${mem} MB</span>
                                                <div class="skill-bar d-inline-block" style="width: 40px; background: rgba(255,255,255,0.1);">
                                                    <div class="skill-fill" style="width: ${mem}%; background-color: #8a2be2;"></div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                `;
            };

            const renderPerformance = () => {
                content.innerHTML = `
                    <div class="row g-0 h-100">
                        <div class="col-4 border-right border-secondary overflow-auto" style="border-right: 1px solid rgba(255,255,255,0.1);">
                            <div class="p-3 border-bottom border-secondary hover-bg" style="background: rgba(255,255,255,0.05);">
                                <div class="small fw-bold">CPU</div>
                                <div class="text-white-50 small">${data.experience.length} Years Active</div>
                                <div class="perf-graph"></div>
                            </div>
                            <div class="p-3 border-bottom border-secondary">
                                <div class="small fw-bold">Memory</div>
                                <div class="text-white-50 small">${data.projects.length} Projects Complete</div>
                                <div class="perf-graph" style="border-color: #8a2be2; background: linear-gradient(180deg, rgba(138, 43, 226, 0.2) 0%, rgba(138, 43, 226, 0) 100%);"></div>
                            </div>
                            <div class="p-3">
                                <div class="small fw-bold">Disk</div>
                                <div class="text-white-50 small">${allSkills.length} Technologies Mastered</div>
                                <div class="perf-graph" style="border-color: #32cd32; background: linear-gradient(180deg, rgba(50, 205, 50, 0.2) 0%, rgba(50, 205, 50, 0) 100%);"></div>
                            </div>
                        </div>
                        <div class="col-8 p-4">
                            <h4>CPU</h4>
                            <div class="perf-graph" style="height: 200px;"></div>
                            <div class="row mt-4">
                                <div class="col-4">
                                    <div class="text-white-50 small">Utilization</div>
                                    <div class="fs-4">42%</div>
                                </div>
                                <div class="col-4">
                                    <div class="text-white-50 small">Speed</div>
                                    <div class="fs-4">4.20 GHz</div>
                                </div>
                                <div class="col-4">
                                    <div class="text-white-50 small">Logical processors</div>
                                    <div class="fs-4">16</div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            };

            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    if (tab.getAttribute('data-tab') === 'processes') renderProcesses();
                    else renderPerformance();
                });
            });

            renderProcesses();

            // Uptime logic
            let startTime = Date.now();
            const uptimeEl = winEl.querySelector('#tm-uptime');
            setInterval(() => {
                if(!winEl.parentElement) return; // Stop if closed
                const diff = Math.floor((Date.now() - startTime) / 1000);
                const h = String(Math.floor(diff / 3600)).padStart(2, '0');
                const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
                const s = String(diff % 60).padStart(2, '0');
                uptimeEl.textContent = `Uptime: 00:${h}:${m}:${s}`;
            }, 1000);
        }
    },

    // APP 7: NOTEPAD (BLOG)
    blog: {
        title: "Notepad — Dev Notes",
        icon: window.FluentIcons ? window.FluentIcons.blog : '🗒️',
        width: 760,
        height: 520,
        html: `
            <div class="notepad-app np-dark" id="notepad-root">
                <!-- Menu Bar -->
                <div class="notepad-menubar" id="np-menubar">
                    <div style="position:relative;">
                        <button class="notepad-menu-btn" id="np-file-btn">File</button>
                        <div class="np-dropdown" id="np-file-menu">
                            <div class="np-menu-item" id="np-new-note">
                                <span>New Note</span><span class="np-shortcut">Ctrl+N</span>
                            </div>
                            <div class="np-separator"></div>
                            <div class="np-menu-item disabled" id="np-save-note">
                                <span>Save</span><span class="np-shortcut">Ctrl+S</span>
                            </div>
                            <div class="np-separator"></div>
                            <div class="np-menu-item disabled" id="np-delete-note">
                                <span>Delete Note</span><span class="np-shortcut">Ctrl+D</span>
                            </div>
                        </div>
                    </div>
                    <div style="position:relative;">
                        <button class="notepad-menu-btn" id="np-edit-btn">Edit</button>
                        <div class="np-dropdown" id="np-edit-menu">
                            <div class="np-menu-item" id="np-undo">
                                <span>Undo</span><span class="np-shortcut">Ctrl+Z</span>
                            </div>
                            <div class="np-separator"></div>
                            <div class="np-menu-item" id="np-cut">
                                <span>Cut</span><span class="np-shortcut">Ctrl+X</span>
                            </div>
                            <div class="np-menu-item" id="np-copy">
                                <span>Copy</span><span class="np-shortcut">Ctrl+C</span>
                            </div>
                            <div class="np-menu-item" id="np-paste">
                                <span>Paste</span><span class="np-shortcut">Ctrl+V</span>
                            </div>
                            <div class="np-separator"></div>
                            <div class="np-menu-item" id="np-select-all">
                                <span>Select All</span><span class="np-shortcut">Ctrl+A</span>
                            </div>
                        </div>
                    </div>
                    <div style="position:relative;">
                        <button class="notepad-menu-btn" id="np-view-btn">View</button>
                        <div class="np-dropdown" id="np-view-menu" style="min-width:230px;">
                            <div class="np-menu-label">App Theme</div>
                            <div class="np-menu-item" id="np-theme-dark" data-theme="dark">
                                <span class="np-check" id="np-chk-dark">✓</span><span>Dark Mode</span>
                            </div>
                            <div class="np-menu-item" id="np-theme-light" data-theme="light">
                                <span class="np-check" id="np-chk-light" style="visibility:hidden;">✓</span><span>Light Mode</span>
                            </div>
                            <div class="np-menu-item" id="np-theme-system" data-theme="system">
                                <span class="np-check" id="np-chk-system" style="visibility:hidden;">✓</span><span>Sync with System</span>
                            </div>
                            <div class="np-separator"></div>
                            <div class="np-menu-label">Editor</div>
                            <div class="np-menu-item" id="np-word-wrap">
                                <span class="np-check" id="np-chk-wrap" style="visibility:hidden;">✓</span><span>Word Wrap</span><span class="np-shortcut">Alt+Z</span>
                            </div>
                            <div class="np-separator"></div>
                            <div class="np-menu-label">Zoom</div>
                            <div class="np-menu-item" id="np-zoom-in">
                                <span>Zoom In</span><span class="np-shortcut">Ctrl++</span>
                            </div>
                            <div class="np-menu-item" id="np-zoom-out">
                                <span>Zoom Out</span><span class="np-shortcut">Ctrl+-</span>
                            </div>
                            <div class="np-menu-item" id="np-zoom-reset">
                                <span>Reset Zoom</span><span class="np-shortcut">Ctrl+0</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Body: Sidebar + Editor -->
                <div class="notepad-body">
                    <!-- Sidebar -->
                    <div class="np-sidebar">
                        <div class="np-sidebar-header">
                            <span class="np-sidebar-title">Notes</span>
                            <button class="np-new-btn" id="np-sidebar-new" title="New Note">＋</button>
                        </div>
                        <div class="np-search-wrap">
                            <input type="text" class="np-search" id="np-search" placeholder="🔍 Search notes...">
                        </div>
                        <div class="np-note-list" id="np-note-list">
                            <!-- Note items injected here -->
                        </div>
                    </div>

                    <!-- Editor Pane -->
                    <div class="np-editor-pane" id="np-editor-pane">
                        <div class="np-editor-placeholder" id="np-placeholder">
                            <span style="font-size:2rem;">📝</span>
                            <span>Select a note or create a new one</span>
                        </div>
                        <textarea class="np-editor" id="np-editor" spellcheck="true" style="display:none;" placeholder="Start writing..."></textarea>
                    </div>
                </div>

                <!-- Status Bar -->
                <div class="notepad-statusbar" id="np-statusbar">
                    <span class="np-status-item" id="np-status-saved"><span class="np-saved-indicator" id="np-saved-dot"></span>Saved</span>
                    <span class="np-status-item" id="np-status-pos">Ln 1, Col 1</span>
                    <span class="np-status-item" id="np-status-chars">0 chars</span>
                    <span class="np-status-item" id="np-status-encoding">UTF-8</span>
                    <span class="np-status-item" id="np-status-zoom">100%</span>
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const root       = winEl.querySelector('#notepad-root');
            const menubar    = winEl.querySelector('#np-menubar');
            const noteList   = winEl.querySelector('#np-note-list');
            const editor     = winEl.querySelector('#np-editor');
            const placeholder= winEl.querySelector('#np-placeholder');
            const searchInput= winEl.querySelector('#np-search');
            const statusPos  = winEl.querySelector('#np-status-pos');
            const statusChars= winEl.querySelector('#np-status-chars');
            const statusZoom = winEl.querySelector('#np-status-zoom');
            const statusSaved= winEl.querySelector('#np-status-saved');
            const savedDot   = winEl.querySelector('#np-saved-dot');

            // ── State ──────────────────────────────────────────────────────
            // Load persisted Notepad prefs
            let npPrefs = (() => {
                try { return JSON.parse(localStorage.getItem('portfolio_notepad_prefs') || '{}'); } catch(e) { return {}; }
            })();

            let activeIndex  = -1;
            let wordWrap     = npPrefs.wordWrap !== undefined ? npPrefs.wordWrap : true;
            let fontSize     = npPrefs.fontSize || 14;
            let npTheme      = npPrefs.npTheme  || 'dark';
            let unsaved      = false;

            // Merge notes: built-in + any custom desktop-created files
            // Also load any previously saved custom note content from localStorage
            const savedNotes = (() => {
                try { return JSON.parse(localStorage.getItem('portfolio_blog_notes') || '[]'); } catch(e) { return []; }
            })();

            // Merge saved content into data.blog
            data.blog.forEach(note => {
                const saved = savedNotes.find(s => s.title === note.title);
                if (saved) note.content = saved.content;
            });

            // ── Apply Theme ────────────────────────────────────────────────
            function applyNpTheme(theme) {
                npTheme = theme;
                root.classList.remove('np-dark', 'np-light');
                if (theme === 'system') {
                    const sysDark = document.documentElement.classList.contains('theme-light');
                    root.classList.add(sysDark ? 'np-light' : 'np-dark');
                } else {
                    root.classList.add(theme === 'light' ? 'np-light' : 'np-dark');
                }
                // Update checkmarks
                winEl.querySelector('#np-chk-dark').style.visibility   = theme === 'dark'   ? 'visible' : 'hidden';
                winEl.querySelector('#np-chk-light').style.visibility  = theme === 'light'  ? 'visible' : 'hidden';
                winEl.querySelector('#np-chk-system').style.visibility = theme === 'system' ? 'visible' : 'hidden';
                savePrefs();
            }

            // ── Zoom ──────────────────────────────────────────────────────
            function applyZoom(newSize) {
                fontSize = Math.max(10, Math.min(32, newSize));
                editor.style.fontSize = fontSize + 'px';
                statusZoom.textContent = Math.round((fontSize / 14) * 100) + '%';
                savePrefs();
            }

            // ── Word Wrap ─────────────────────────────────────────────────
            function applyWordWrap(on) {
                wordWrap = on;
                editor.wrap = on ? 'soft' : 'off';
                winEl.querySelector('#np-chk-wrap').style.visibility = on ? 'visible' : 'hidden';
                savePrefs();
            }

            // ── Save Prefs ─────────────────────────────────────────────────
            function savePrefs() {
                localStorage.setItem('portfolio_notepad_prefs', JSON.stringify({ wordWrap, fontSize, npTheme }));
            }

            // ── Persist Notes ──────────────────────────────────────────────
            function persistNotes() {
                try {
                    const toSave = data.blog.map(n => ({ title: n.title, content: n.content, isCustom: !!n.isCustom }));
                    localStorage.setItem('portfolio_blog_notes', JSON.stringify(toSave));
                } catch(e) {}
                // Also save custom desktop files
                if (activeIndex >= 0 && data.blog[activeIndex] && data.blog[activeIndex].isCustom) {
                    const note = data.blog[activeIndex];
                    if (window.iconGrid && window.iconGrid.saveCustomFileContent) {
                        window.iconGrid.saveCustomFileContent(note.title, note.content);
                    }
                }
            }

            // ── Status Bar ────────────────────────────────────────────────
            function updateStatus() {
                const text  = editor.value;
                const chars = text.length;
                const pos   = editor.selectionStart || 0;
                const before= text.substring(0, pos);
                const line  = (before.match(/\n/g) || []).length + 1;
                const col   = pos - before.lastIndexOf('\n');
                statusPos.textContent   = `Ln ${line}, Col ${col}`;
                statusChars.textContent = `${chars} chars`;
            }

            function markUnsaved() {
                unsaved = true;
                savedDot.classList.add('unsaved');
                statusSaved.innerHTML = '<span class="np-saved-indicator unsaved" id="np-saved-dot"></span>Unsaved';
            }

            function markSaved() {
                unsaved = false;
                savedDot.classList.remove('unsaved');
                statusSaved.innerHTML = '<span class="np-saved-indicator" id="np-saved-dot"></span>Saved';
            }

            // ── Save current note ─────────────────────────────────────────
            function saveCurrentNote() {
                if (activeIndex < 0 || !data.blog[activeIndex]) return;
                data.blog[activeIndex].content = editor.value;
                persistNotes();
                markSaved();
                if (window.showToast) window.showToast({ icon: '💾', title: 'Saved', message: `"${data.blog[activeIndex].title}" saved.` });
            }

            // ── Render Note List ──────────────────────────────────────────
            function renderList(query) {
                noteList.innerHTML = '';
                const q = (query || '').toLowerCase().trim();
                const filtered = data.blog
                    .map((n, i) => ({ note: n, idx: i }))
                    .filter(({ note }) => !q || note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q));

                if (filtered.length === 0) {
                    noteList.innerHTML = `<div class="np-empty-state"><span>📭</span><span>${q ? 'No results found' : 'No notes yet'}</span></div>`;
                    return;
                }

                filtered.forEach(({ note, idx }) => {
                    const item = document.createElement('div');
                    item.className = 'np-note-item' + (idx === activeIndex ? ' active' : '');
                    item.dataset.idx = idx;
                    const preview = note.content.replace(/^#+\s+/gm, '').replace(/\n/g, ' ').trim().substring(0, 60);
                    item.innerHTML = `
                        <div class="np-note-title">${window.utils ? window.utils.escapeHtml(note.title) : note.title}</div>
                        <div class="np-note-date">${note.date || ''}</div>
                        <div class="np-note-preview">${window.utils ? window.utils.escapeHtml(preview) : preview}</div>
                    `;
                    item.addEventListener('click', () => selectNote(idx));
                    noteList.appendChild(item);
                });
            }

            // ── Select Note ───────────────────────────────────────────────
            function selectNote(idx) {
                if (unsaved && activeIndex >= 0) {
                    data.blog[activeIndex].content = editor.value;
                    persistNotes();
                }
                activeIndex = idx;
                const note  = data.blog[idx];

                placeholder.style.display = 'none';
                editor.style.display      = 'flex';
                editor.value              = note.content || '';
                editor.focus();
                markSaved();
                updateStatus();
                renderList(searchInput.value);

                // Enable save/delete in File menu
                winEl.querySelector('#np-save-note').classList.remove('disabled');
                winEl.querySelector('#np-delete-note').classList.remove('disabled');
            }

            // ── New Note ──────────────────────────────────────────────────
            function createNewNote() {
                const title = prompt('Enter note title:', 'Untitled Note');
                if (!title || !title.trim()) return;
                const trimmed = title.trim();
                if (data.blog.some(n => n.title === trimmed)) {
                    alert(`A note titled "${trimmed}" already exists.`); return;
                }
                const now = new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
                data.blog.unshift({ title: trimmed, date: now, content: '', isCustom: true });
                persistNotes();
                if (window.showToast) window.showToast({ icon: '📝', title: 'Note created', message: `"${trimmed}"` });
                selectNote(0);
            }

            // ── Delete Note ───────────────────────────────────────────────
            function deleteCurrentNote() {
                if (activeIndex < 0 || !data.blog[activeIndex]) return;
                const note = data.blog[activeIndex];
                if (!confirm(`Delete "${note.title}"? This cannot be undone.`)) return;

                // Remove desktop icon if custom
                if (note.isCustom) {
                    const customIcons = JSON.parse(localStorage.getItem('portfolio_custom_icons') || '[]');
                    const updated = customIcons.filter(ic => ic.label !== note.title);
                    localStorage.setItem('portfolio_custom_icons', JSON.stringify(updated));
                    const iconEl = document.querySelector(`.desktop-icon[data-label="${CSS.escape(note.title)}"]`);
                    if (iconEl) iconEl.remove();
                }

                data.blog.splice(activeIndex, 1);
                persistNotes();
                activeIndex = -1;
                editor.style.display      = 'none';
                placeholder.style.display = 'flex';
                winEl.querySelector('#np-save-note').classList.add('disabled');
                winEl.querySelector('#np-delete-note').classList.add('disabled');
                markSaved();
                renderList(searchInput.value);
                if (window.showToast) window.showToast({ icon: '🗑️', title: 'Note deleted', message: note.title });
            }

            // ── Dropdown Logic ────────────────────────────────────────────
            const dropdowns = {
                file: winEl.querySelector('#np-file-menu'),
                edit: winEl.querySelector('#np-edit-menu'),
                view: winEl.querySelector('#np-view-menu'),
            };
            const btns = {
                file: winEl.querySelector('#np-file-btn'),
                edit: winEl.querySelector('#np-edit-btn'),
                view: winEl.querySelector('#np-view-btn'),
            };

            function closeAllDropdowns() {
                Object.values(dropdowns).forEach(d => d.classList.remove('open'));
                Object.values(btns).forEach(b => b.classList.remove('active'));
            }

            function toggleDropdown(name) {
                const wasOpen = dropdowns[name].classList.contains('open');
                closeAllDropdowns();
                if (!wasOpen) {
                    dropdowns[name].classList.add('open');
                    btns[name].classList.add('active');
                }
            }

            btns.file.addEventListener('click', (e) => { e.stopPropagation(); toggleDropdown('file'); });
            btns.edit.addEventListener('click', (e) => { e.stopPropagation(); toggleDropdown('edit'); });
            btns.view.addEventListener('click', (e) => { e.stopPropagation(); toggleDropdown('view'); });

            // Close when clicking outside the menu bar
            document.addEventListener('click', (e) => {
                if (!menubar.contains(e.target)) closeAllDropdowns();
            });

            // ── File Menu Actions ─────────────────────────────────────────
            winEl.querySelector('#np-new-note').addEventListener('click', () => { closeAllDropdowns(); createNewNote(); });
            winEl.querySelector('#np-sidebar-new').addEventListener('click', createNewNote);
            winEl.querySelector('#np-save-note').addEventListener('click', () => { closeAllDropdowns(); saveCurrentNote(); });
            winEl.querySelector('#np-delete-note').addEventListener('click', () => { closeAllDropdowns(); deleteCurrentNote(); });

            // ── Edit Menu Actions ─────────────────────────────────────────
            winEl.querySelector('#np-undo').addEventListener('click', () => {
                closeAllDropdowns();
                editor.focus();
                document.execCommand('undo');
            });
            winEl.querySelector('#np-cut').addEventListener('click', () => {
                closeAllDropdowns();
                editor.focus();
                const sel = editor.value.substring(editor.selectionStart, editor.selectionEnd);
                if (sel) {
                    navigator.clipboard.writeText(sel).catch(() => {});
                    const s = editor.selectionStart, e2 = editor.selectionEnd;
                    editor.value = editor.value.slice(0, s) + editor.value.slice(e2);
                    editor.selectionStart = editor.selectionEnd = s;
                    markUnsaved(); updateStatus();
                }
            });
            winEl.querySelector('#np-copy').addEventListener('click', () => {
                closeAllDropdowns();
                const sel = editor.value.substring(editor.selectionStart, editor.selectionEnd);
                if (sel) navigator.clipboard.writeText(sel).catch(() => {});
            });
            winEl.querySelector('#np-paste').addEventListener('click', () => {
                closeAllDropdowns();
                editor.focus();
                navigator.clipboard.readText().then(text => {
                    const s = editor.selectionStart, e2 = editor.selectionEnd;
                    editor.value = editor.value.slice(0, s) + text + editor.value.slice(e2);
                    editor.selectionStart = editor.selectionEnd = s + text.length;
                    markUnsaved(); updateStatus();
                }).catch(() => {});
            });
            winEl.querySelector('#np-select-all').addEventListener('click', () => {
                closeAllDropdowns();
                editor.focus();
                editor.select();
            });

            // ── View Menu Actions ─────────────────────────────────────────
            ['dark', 'light', 'system'].forEach(theme => {
                winEl.querySelector(`#np-theme-${theme}`).addEventListener('click', () => {
                    closeAllDropdowns();
                    applyNpTheme(theme);
                });
            });
            winEl.querySelector('#np-word-wrap').addEventListener('click', () => {
                closeAllDropdowns();
                applyWordWrap(!wordWrap);
            });
            winEl.querySelector('#np-zoom-in').addEventListener('click',    () => { closeAllDropdowns(); applyZoom(fontSize + 2); });
            winEl.querySelector('#np-zoom-out').addEventListener('click',   () => { closeAllDropdowns(); applyZoom(fontSize - 2); });
            winEl.querySelector('#np-zoom-reset').addEventListener('click', () => { closeAllDropdowns(); applyZoom(14); });

            // ── Editor Events ─────────────────────────────────────────────
            editor.addEventListener('input', () => {
                if (activeIndex >= 0) data.blog[activeIndex].content = editor.value;
                updateStatus();
                markUnsaved();
            });

            editor.addEventListener('keyup', updateStatus);
            editor.addEventListener('click', updateStatus);

            // ── Editor Keyboard Shortcuts ─────────────────────────────────
            editor.addEventListener('keydown', (e) => {
                if (e.ctrlKey || e.metaKey) {
                    if (e.key === 's')        { e.preventDefault(); saveCurrentNote(); }
                    if (e.key === 'n')        { e.preventDefault(); createNewNote(); }
                    if (e.key === 'd')        { e.preventDefault(); deleteCurrentNote(); }
                    if (e.key === '=' || e.key === '+') { e.preventDefault(); applyZoom(fontSize + 2); }
                    if (e.key === '-')        { e.preventDefault(); applyZoom(fontSize - 2); }
                    if (e.key === '0')        { e.preventDefault(); applyZoom(14); }
                }
                if (e.altKey && e.key === 'z') { e.preventDefault(); applyWordWrap(!wordWrap); }
            });

            // ── Search ────────────────────────────────────────────────────
            searchInput.addEventListener('input', () => renderList(searchInput.value));

            // ── Initial Notepad_active_file routing ───────────────────────
            if (window.notepad_active_file) {
                const targetIdx = data.blog.findIndex(n => n.title === window.notepad_active_file);
                if (targetIdx !== -1) activeIndex = targetIdx;
                window.notepad_active_file = null;
            }

            // ── Apply saved prefs ─────────────────────────────────────────
            applyNpTheme(npTheme);
            applyWordWrap(wordWrap);
            applyZoom(fontSize);

            // ── Initial Render ────────────────────────────────────────────
            renderList();

            if (data.blog.length > 0) {
                selectNote(activeIndex >= 0 ? activeIndex : 0);
            }
        }
    },

    
    // APP 8: BROWSER
    browser: {
        title: "Microsoft Edge",
        icon: window.FluentIcons.browser,
        width: 900,
        height: 600,
        html: `
            <div class="d-flex flex-column h-100 bg-white">
                <div class="d-flex align-items-center p-2 border-bottom" style="background: #f3f3f3;">
                    <div class="d-flex gap-2 me-3">
                        <button class="btn btn-sm border-0 fs-5 p-0 text-secondary">🡠</button>
                        <button class="btn btn-sm border-0 fs-5 p-0 text-secondary">🡢</button>
                        <button class="btn btn-sm border-0 fs-5 p-0 text-secondary">↻</button>
                    </div>
                    <div class="flex-grow-1 bg-white rounded-pill border px-3 py-1 text-secondary small d-flex align-items-center gap-2">
                        <span>🔒</span>
                        <span>https://github.com/</span>
                    </div>
                </div>
                <div class="flex-grow-1 position-relative">
                    <iframe src="https://example.com" class="w-100 h-100 border-0"></iframe>
                </div>
            </div>
        `,
        init: function(winEl, data) {}
    }
};
