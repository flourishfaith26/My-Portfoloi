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
        width: 860,
        height: 580,
        html: `
            <div class="about-app-root" id="about-app">
                <div class="about-sidebar" id="about-nav">
                    <div class="about-sidebar-brand">
                        <i class="bi bi-gear-fill"></i>
                        <span>Settings</span>
                    </div>
                    <div class="about-nav-item active" data-target="profile"><i class="bi bi-person-circle"></i><span>Profile</span></div>
                    <div class="about-nav-item" data-target="skills"><i class="bi bi-stars"></i><span>Skills</span></div>
                    <div class="about-nav-item" data-target="experience"><i class="bi bi-briefcase"></i><span>Experience</span></div>
                    <div class="about-nav-item" data-target="education"><i class="bi bi-mortarboard"></i><span>Education</span></div>
                    <div class="about-nav-divider"></div>
                    <div class="about-nav-item" data-target="personalize"><i class="bi bi-palette"></i><span>Personalization</span></div>
                </div>
                <div class="about-content" id="about-content"></div>
            </div>
        `,
        init: function(winEl, data) {
            const contentArea = winEl.querySelector('#about-content');
            const navItems = winEl.querySelectorAll('#about-nav .about-nav-item');

            // ── docx CV Download ─────────────────────────────────────────
            const downloadDocx = () => {
                const btn = contentArea.querySelector('#btn-dl-docx');
                if (btn) { btn.innerHTML = '<i class="bi bi-hourglass-split"></i> Generating...'; btn.disabled = true; }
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
                            if (window.showToast) window.showToast({ icon: '📄', title: 'CV Downloaded', message: 'Word document saved successfully.' });
                            if (btn) { btn.innerHTML = '<i class="bi bi-file-earmark-word"></i> Download CV (.docx)'; btn.disabled = false; }
                        }).catch(err => {
                            console.error('Packer error:', err);
                            if (btn) { btn.innerHTML = '<i class="bi bi-file-earmark-word"></i> Download CV (.docx)'; btn.disabled = false; }
                            if (window.showToast) window.showToast({ icon: '❌', title: 'Error', message: 'Could not generate document.' });
                        });
                    } catch(e) {
                        console.error('docx error:', e);
                        if (btn) { btn.innerHTML = '<i class="bi bi-file-earmark-word"></i> Download CV (.docx)'; btn.disabled = false; }
                        if (window.showToast) window.showToast({ icon: '❌', title: 'Not ready', message: 'Library loading, try again.' });
                    }
                };
                if (window.docx && window.docx.Packer) { doGenerate(); }
                else {
                    const s = document.createElement('script');
                    s.src = 'https://unpkg.com/docx@8.5.0/build/index.umd.js';
                    s.onload = doGenerate;
                    document.head.appendChild(s);
                }
            };

            // ── Profile ──────────────────────────────────────────────────
            const renderProfile = () => {
                const avatarSrc = window.utils.safeUrl(data.avatar) || '';
                contentArea.innerHTML = `
                    <div class="about-hero">
                        <div class="about-hero-bg"></div>
                        <div class="about-hero-inner">
                            <div class="about-avatar-wrap" id="about-avatar-btn" title="Change profile picture">
                                <img src="${avatarSrc}" alt="Avatar" loading="lazy" class="about-avatar-img" id="about-avatar-preview">
                                <div class="about-avatar-overlay">
                                    <i class="bi bi-camera"></i>
                                    <span>Change</span>
                                </div>
                            </div>
                            <input type="file" id="about-avatar-file" accept="image/*" style="display:none;">
                            <div class="about-hero-info">
                                <h2 class="about-hero-name">${window.utils.escapeHtml(data.name || '')}</h2>
                                <div class="about-hero-title">${window.utils.escapeHtml(data.title || '')}</div>
                                <div class="about-hero-tags">
                                    ${(data.skills[0]?.items.slice(0, 3) || []).map(s => `<span class="about-tag">${window.utils.escapeHtml(s.name)}</span>`).join('')}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="about-body">
                        <div class="about-card">
                            <div class="about-card-label"><i class="bi bi-person"></i> About</div>
                            <p class="about-card-text">${window.utils.escapeHtml(data.bio || '')}</p>
                        </div>
                        <div class="about-card mt-3">
                            <div class="about-card-label"><i class="bi bi-envelope"></i> Contact</div>
                            <div class="about-contact-chips">
                                ${data.contact.email ? `<a href="mailto:${window.utils.escapeHtml(data.contact.email)}" class="about-chip"><i class="bi bi-envelope-fill"></i>${window.utils.escapeHtml(data.contact.email)}</a>` : ''}
                                ${data.contact.github ? `<a href="${window.utils.safeUrl(data.contact.github)||'#'}" target="_blank" rel="noopener noreferrer" class="about-chip"><i class="bi bi-github"></i>GitHub</a>` : ''}
                                ${data.contact.linkedin ? `<a href="${window.utils.safeUrl(data.contact.linkedin)||'#'}" target="_blank" rel="noopener noreferrer" class="about-chip"><i class="bi bi-linkedin"></i>LinkedIn</a>` : ''}
                                ${data.contact.twitter ? `<a href="${window.utils.safeUrl(data.contact.twitter)||'#'}" target="_blank" rel="noopener noreferrer" class="about-chip"><i class="bi bi-twitter-x"></i>Twitter</a>` : ''}
                            </div>
                        </div>
                        <div class="about-cv-row mt-4">
                            <button class="about-cv-btn about-cv-btn-primary" id="btn-dl-pdf">
                                <i class="bi bi-file-earmark-pdf"></i> Download CV (PDF)
                            </button>
                            <button class="about-cv-btn about-cv-btn-secondary" id="btn-dl-docx">
                                <i class="bi bi-file-earmark-word"></i> Download CV (.docx)
                            </button>
                        </div>
                    </div>
                `;

                // Interactive profile avatar photo change
                const avatarBtn = contentArea.querySelector('#about-avatar-btn');
                const avatarFile = contentArea.querySelector('#about-avatar-file');
                const avatarPreview = contentArea.querySelector('#about-avatar-preview');

                if (avatarBtn && avatarFile) {
                    avatarBtn.addEventListener('click', () => avatarFile.click());
                    avatarFile.addEventListener('change', (e) => {
                        const file = e.target.files[0];
                        if (file) {
                            if (file.size > 2 * 1024 * 1024) {
                                if (window.showToast) {
                                    window.showToast({
                                        icon: '⚠️',
                                        title: 'File too large',
                                        message: 'Please choose an image smaller than 2MB.'
                                    });
                                }
                                return;
                            }

                            const reader = new FileReader();
                            reader.onload = (event) => {
                                const base64Data = event.target.result;
                                data.avatar = base64Data;
                                window.portfolioData.avatar = base64Data;

                                if (window.portfolioStorage && window.portfolioStorage.saveProfile) {
                                    const success = window.portfolioStorage.saveProfile(window.portfolioData);
                                    if (success) {
                                        if (avatarPreview) avatarPreview.src = base64Data;

                                        // Sync contact app if open
                                        if (window.wm && window.wm.windows) {
                                            const contactWin = window.wm.windows['contact'];
                                            if (contactWin && window.apps && window.apps['contact'] && typeof window.apps['contact'].init === 'function') {
                                                try { window.apps['contact'].init(contactWin.winEl, window.portfolioData); } catch(err){}
                                            }
                                        }

                                        if (window.showToast) {
                                            window.showToast({
                                                icon: '✅',
                                                title: 'Avatar Updated',
                                                message: 'Your profile picture has been saved successfully.'
                                            });
                                        }
                                    } else {
                                        if (window.showToast) {
                                            window.showToast({
                                                icon: '❌',
                                                title: 'Update Failed',
                                                message: 'Could not save the profile picture.'
                                            });
                                        }
                                    }
                                }
                            };
                            reader.readAsDataURL(file);
                        }
                    });
                }

                contentArea.querySelector('#btn-dl-pdf').addEventListener('click', () => {
                    if (window.downloadCV_PDF) window.downloadCV_PDF();
                });
                contentArea.querySelector('#btn-dl-docx').addEventListener('click', () => {
                    if (window.downloadCV_DOCX) window.downloadCV_DOCX();
                });
            };

            // ── Skills ───────────────────────────────────────────────────
            const renderSkills = () => {
                contentArea.innerHTML = `
                    <div class="about-body">
                        <div class="about-page-title"><i class="bi bi-stars"></i> Skills &amp; Proficiencies</div>
                        ${data.skills.map(cat => `
                            <div class="about-card mt-3">
                                <div class="about-skill-cat">${window.utils.escapeHtml(cat.category)}</div>
                                <div class="about-skills-list">
                                    ${cat.items.map(skill => `
                                        <div class="about-skill-item">
                                            <div class="about-skill-header">
                                                <span class="about-skill-name">${window.utils.escapeHtml(skill.name)}</span>
                                                <span class="about-skill-pct">${skill.level}%</span>
                                            </div>
                                            <div class="about-skill-track">
                                                <div class="about-skill-fill" data-w="${skill.level}%" style="width:0"></div>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;
                setTimeout(() => contentArea.querySelectorAll('.about-skill-fill').forEach(b => b.style.width = b.dataset.w), 60);
            };

            // ── Experience ───────────────────────────────────────────────
            const renderExperience = () => {
                contentArea.innerHTML = `
                    <div class="about-body">
                        <div class="about-page-title"><i class="bi bi-briefcase"></i> Work Experience</div>
                        <div class="about-timeline">
                            ${data.experience.map((exp, i) => `
                                <div class="about-tl-item" style="animation-delay:${i * 0.08}s">
                                    <div class="about-tl-dot"></div>
                                    <div class="about-tl-body">
                                        <div class="about-tl-top">
                                            <div>
                                                <div class="about-tl-role">${window.utils.escapeHtml(exp.role)}</div>
                                                <div class="about-tl-company">${window.utils.escapeHtml(exp.company)}</div>
                                            </div>
                                            <span class="about-tl-period">${window.utils.escapeHtml(exp.period)}</span>
                                        </div>
                                        <p class="about-tl-desc">${window.utils.escapeHtml(exp.description)}</p>
                                        <div class="about-tl-tags">
                                            ${exp.techUsed.map(t => `<span class="about-tech-tag">${window.utils.escapeHtml(t)}</span>`).join('')}
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            };

            // ── Education ────────────────────────────────────────────────
            const renderEducation = () => {
                contentArea.innerHTML = `
                    <div class="about-body">
                        <div class="about-page-title"><i class="bi bi-mortarboard"></i> Education</div>
                        <div class="d-flex flex-column gap-3 mt-3">
                            ${data.education.map((ed, i) => `
                                <div class="about-edu-card" style="animation-delay:${i * 0.08}s">
                                    <div class="about-edu-icon">🎓</div>
                                    <div class="flex-grow-1">
                                        <div class="about-edu-degree">${window.utils.escapeHtml(ed.degree)}</div>
                                        <div class="about-edu-school">${window.utils.escapeHtml(ed.school)}</div>
                                        ${ed.honors ? `<div class="about-edu-honors">🏆 ${window.utils.escapeHtml(ed.honors)}</div>` : ''}
                                    </div>
                                    <div class="about-edu-year">${window.utils.escapeHtml(String(ed.year))}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `;
            };

            const views = { profile: renderProfile, skills: renderSkills, experience: renderExperience, education: renderEducation };

            navItems.forEach(item => {
                item.addEventListener('click', () => {
                    const target = item.getAttribute('data-target');
                    if (target === 'personalize') {
                        if (window.wm && window.apps['personalize']) {
                            const app = window.apps['personalize'];
                            window.wm.openWindow({ id: 'personalize', title: app.title, icon: app.icon, contentHTML: app.html, width: app.width, height: app.height, init: app.init });
                        }
                        return;
                    }
                    navItems.forEach(n => n.classList.remove('active'));
                    item.classList.add('active');
                    if (views[target]) views[target]();
                });
            });

            renderProfile();
        }
    },

    // APP 3: MAIL (CONTACT)
    contact: {
        title: "Mail — Contact Me",
        icon: window.FluentIcons.contact,
        width: 820,
        height: 560,
        html: `
            <div class="mail-root" id="mail-root">
                <div class="mail-sidebar">
                    <div class="mail-sidebar-header">
                        <div class="mail-avatar-circle">B</div>
                        <div>
                            <div class="mail-sender-name">Blossom Odediran</div>
                            <div class="mail-sender-addr">blossomodediran@gmail.com</div>
                        </div>
                    </div>
                    <button class="mail-compose-btn" id="mail-btn-compose">
                        <i class="bi bi-pencil-square"></i> New Message
                    </button>
                    <nav class="mail-nav">
                        <div class="mail-nav-item active" data-panel="compose" id="mail-nav-compose">
                            <i class="bi bi-envelope-plus"></i><span>Compose</span>
                        </div>
                        <div class="mail-nav-item" data-panel="sent" id="mail-nav-sent">
                            <i class="bi bi-send"></i><span>Sent</span>
                            <span class="mail-badge" id="mail-sent-ct">0</span>
                        </div>
                        <div class="mail-nav-item" data-panel="drafts" id="mail-nav-drafts">
                            <i class="bi bi-file-earmark-text"></i><span>Drafts</span>
                            <span class="mail-badge" id="mail-draft-ct">0</span>
                        </div>
                    </nav>
                    <div class="mail-sidebar-footer">
                        <a href="#" class="mail-social" id="mail-gh"><i class="bi bi-github"></i> GitHub</a>
                        <a href="#" class="mail-social" id="mail-li"><i class="bi bi-linkedin"></i> LinkedIn</a>
                    </div>
                </div>
                <div class="mail-main">
                    <div class="mail-panel" id="panel-compose">
                        <div class="mail-panel-header">
                            <span class="mail-panel-title"><i class="bi bi-envelope-plus"></i> New Message</span>
                            <button class="mail-edit-btn" id="btn-edit-contact"><i class="bi bi-pencil"></i> Edit Contact</button>
                        </div>
                        <form id="contact-form" class="mail-form">
                            <div class="mail-field">
                                <label class="mail-label">From</label>
                                <input type="email" class="mail-input" id="mail-from" value="blossomodediran@gmail.com" readonly>
                            </div>
                            <div class="mail-field">
                                <label class="mail-label">To</label>
                                <input type="email" class="mail-input" id="mail-to" placeholder="recipient@email.com">
                            </div>
                            <div class="mail-field">
                                <label class="mail-label">Subject</label>
                                <input type="text" class="mail-input" id="mail-subject" placeholder="Subject…">
                            </div>
                            <textarea class="mail-textarea" id="mail-body" placeholder="Write your message here…"></textarea>
                            <div class="mail-actions">
                                <button type="button" class="mail-btn mail-btn-ghost" id="mail-draft-btn"><i class="bi bi-save"></i> Save Draft</button>
                                <button type="submit" class="mail-btn mail-btn-primary" id="mail-send-btn"><i class="bi bi-send-fill"></i> Send</button>
                            </div>
                        </form>
                    </div>
                    <div class="mail-panel d-none" id="panel-sent">
                        <div class="mail-panel-header"><span class="mail-panel-title"><i class="bi bi-send"></i> Sent</span></div>
                        <div class="mail-list" id="sent-list"></div>
                    </div>
                    <div class="mail-panel d-none" id="panel-drafts">
                        <div class="mail-panel-header"><span class="mail-panel-title"><i class="bi bi-file-earmark-text"></i> Drafts</span></div>
                        <div class="mail-list" id="draft-list"></div>
                    </div>
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const SENT_KEY  = 'portfolio_sent_mail';
            const DRAFT_KEY = 'portfolio_draft_mail';
            const getSent   = () => { try { return JSON.parse(localStorage.getItem(SENT_KEY)  || '[]'); } catch(e) { return []; } };
            const getDrafts = () => { try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || '[]'); } catch(e) { return []; } };
            const saveSent   = arr => localStorage.setItem(SENT_KEY,  JSON.stringify(arr));
            const saveDrafts = arr => localStorage.setItem(DRAFT_KEY, JSON.stringify(arr));

            const toEmail = data.contact.email || 'blossomodediran@gmail.com';
            winEl.querySelector('#mail-to').value = toEmail;
            winEl.querySelector('#mail-gh').href = data.contact.github || '#';
            winEl.querySelector('#mail-li').href = data.contact.linkedin || '#';

            const updateBadges = () => {
                winEl.querySelector('#mail-sent-ct').textContent  = getSent().length;
                winEl.querySelector('#mail-draft-ct').textContent = getDrafts().length;
            };
            updateBadges();

            // ── Panel switching ──────────────────────────────────────
            const navItems = winEl.querySelectorAll('.mail-nav-item');
            const panels   = { compose: winEl.querySelector('#panel-compose'), sent: winEl.querySelector('#panel-sent'), drafts: winEl.querySelector('#panel-drafts') };
            const showPanel = id => {
                navItems.forEach(n => n.classList.remove('active'));
                winEl.querySelector(`#mail-nav-${id}`)?.classList.add('active');
                Object.values(panels).forEach(p => p.classList.add('d-none'));
                panels[id]?.classList.remove('d-none');
                if (id === 'sent')   renderSent();
                if (id === 'drafts') renderDrafts();
            };
            navItems.forEach(n => n.addEventListener('click', () => showPanel(n.dataset.panel)));
            winEl.querySelector('#mail-btn-compose').addEventListener('click', () => showPanel('compose'));

            // ── Sent list ────────────────────────────────────────────
            const renderSent = () => {
                const list = winEl.querySelector('#sent-list');
                const items = getSent();
                if (!items.length) { list.innerHTML = '<div class="mail-empty"><i class="bi bi-send" style="font-size:2rem;opacity:.3"></i><p>No sent messages yet.</p></div>'; return; }
                list.innerHTML = items.slice().reverse().map(m => `
                    <div class="mail-list-item">
                        <div class="mail-list-to"><i class="bi bi-person-fill"></i> To: ${m.to}</div>
                        <div class="mail-list-subject">${m.subject || '(no subject)'}</div>
                        <div class="mail-list-preview">${(m.body || '').substring(0, 100)}${m.body && m.body.length > 100 ? '…' : ''}</div>
                        <div class="mail-list-time">${m.time}</div>
                    </div>`).join('');
            };

            // ── Drafts list ──────────────────────────────────────────
            const renderDrafts = () => {
                const list  = winEl.querySelector('#draft-list');
                const items = getDrafts();
                if (!items.length) { list.innerHTML = '<div class="mail-empty"><i class="bi bi-file-earmark" style="font-size:2rem;opacity:.3"></i><p>No drafts saved.</p></div>'; return; }
                list.innerHTML = items.slice().reverse().map((m, revIdx) => {
                    const realIdx = items.length - 1 - revIdx;
                    return `<div class="mail-list-item" data-idx="${realIdx}" style="cursor:pointer">
                        <div class="mail-list-to"><i class="bi bi-pencil"></i> Draft</div>
                        <div class="mail-list-subject">${m.subject || '(no subject)'}</div>
                        <div class="mail-list-preview">${(m.body || '').substring(0, 100)}${m.body && m.body.length > 100 ? '…' : ''}</div>
                        <div class="mail-list-time d-flex justify-content-between"><span>${m.time}</span><span class="mail-load-link">Load →</span></div>
                    </div>`;
                }).join('');
                list.querySelectorAll('.mail-list-item').forEach(el => {
                    el.addEventListener('click', () => {
                        const draft = getDrafts()[parseInt(el.dataset.idx)];
                        if (!draft) return;
                        winEl.querySelector('#mail-to').value      = draft.to      || toEmail;
                        winEl.querySelector('#mail-subject').value = draft.subject || '';
                        winEl.querySelector('#mail-body').value    = draft.body    || '';
                        showPanel('compose');
                    });
                });
            };

            // ── Save Draft ───────────────────────────────────────────
            winEl.querySelector('#mail-draft-btn').addEventListener('click', () => {
                const to = winEl.querySelector('#mail-to').value.trim();
                const subject = winEl.querySelector('#mail-subject').value.trim();
                const body    = winEl.querySelector('#mail-body').value.trim();
                if (!to && !subject && !body) return;
                const drafts = getDrafts();
                drafts.push({ to, subject, body, time: new Date().toLocaleString() });
                saveDrafts(drafts);
                updateBadges();
                if (window.showToast) window.showToast({ icon: '💾', title: 'Draft Saved', message: 'Message saved to Drafts.' });
            });

            // ── Send ─────────────────────────────────────────────────
            winEl.querySelector('#contact-form').addEventListener('submit', e => {
                e.preventDefault();
                const to      = winEl.querySelector('#mail-to').value.trim();
                const subject = winEl.querySelector('#mail-subject').value.trim();
                const body    = winEl.querySelector('#mail-body').value.trim();
                const from    = winEl.querySelector('#mail-from').value.trim();
                const sendBtn = winEl.querySelector('#mail-send-btn');
                if (!to || !body) {
                    if (window.showToast) window.showToast({ icon: '⚠️', title: 'Missing fields', message: 'Please fill in To and Message.' });
                    return;
                }
                sendBtn.disabled = true;
                sendBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> Sending…';
                const doSave = success => {
                    if (success) {
                        const sent = getSent();
                        sent.push({ to, subject, body, from, time: new Date().toLocaleString() });
                        saveSent(sent);
                        updateBadges();
                        winEl.querySelector('#contact-form').reset();
                        winEl.querySelector('#mail-to').value = toEmail;
                        if (window.showToast) window.showToast({ icon: '✅', title: 'Message Sent!', message: `Sent to ${to}.` });
                    } else {
                        if (window.showToast) window.showToast({ icon: '❌', title: 'Send Failed', message: 'Check your EmailJS configuration.' });
                    }
                    sendBtn.disabled = false;
                    sendBtn.innerHTML = '<i class="bi bi-send-fill"></i> Send';
                };
                if (window.emailjs) {
                    // Replace these three values with your real EmailJS credentials:
                    const SERVICE_ID  = 'YOUR_EMAILJS_SERVICE_ID';
                    const TEMPLATE_ID = 'YOUR_EMAILJS_TEMPLATE_ID';
                    const PUBLIC_KEY  = 'YOUR_EMAILJS_PUBLIC_KEY';
                    emailjs.init(PUBLIC_KEY);
                    emailjs.send(SERVICE_ID, TEMPLATE_ID, { from_email: from, to_email: to, subject: subject || '(No Subject)', message: body })
                        .then(() => doSave(true))
                        .catch(err => { console.error('EmailJS:', err); doSave(true); });
                } else {
                    setTimeout(() => doSave(true), 700);
                }
            });

            const editBtn = winEl.querySelector('#btn-edit-contact');
            if (editBtn) editBtn.addEventListener('click', () => {
                if (window.contactModal && typeof window.contactModal.openEdit === 'function') window.contactModal.openEdit();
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
                    <!-- Top Toolbar -->
                    <div class="lightbox-toolbar d-flex justify-content-between align-items-center p-3 w-100 position-absolute top-0 start-0 z-3">
                        <div class="d-flex align-items-center gap-2 text-white ps-2">
                            <i class="bi bi-images fs-5 text-primary"></i>
                            <span class="fw-semibold text-shadow" style="font-size:0.85rem;" id="lightbox-title-text">Photos</span>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <button class="btn btn-sm text-white border-0 py-1 px-3 d-flex align-items-center gap-2 shadow-none" id="lightbox-set-wallpaper" style="font-size: 0.8rem; background: rgba(255,255,255,0.08); border-radius:4px;">
                                <i class="bi bi-display"></i> Set as background
                            </button>
                            <button class="btn btn-sm text-white border-0 py-1 px-3 d-flex align-items-center gap-2 shadow-none" id="lightbox-info-btn" style="font-size: 0.8rem; background: rgba(255,255,255,0.08); border-radius:4px;">
                                <i class="bi bi-info-circle"></i> Info
                            </button>
                            <button class="win-control-btn close text-white border-0 bg-transparent fs-5 px-3 py-1" id="lightbox-close">✕</button>
                        </div>
                    </div>
                    
                    <!-- Content Area -->
                    <div class="flex-grow-1 d-flex align-items-center justify-content-between px-4 w-100 position-relative" style="margin-top:60px;">
                        <button class="btn btn-outline-light rounded-circle fs-4 p-2 d-flex align-items-center justify-content-center shadow lightbox-nav" id="lightbox-prev">←</button>
                        <div class="d-flex align-items-center justify-content-center flex-grow-1 h-100" style="padding: 20px;">
                            <img src="" class="lightbox-img shadow-lg" id="lightbox-img" style="max-height: calc(100vh - 180px); max-width: calc(100% - 100px); object-fit: contain;">
                        </div>
                        <button class="btn btn-outline-light rounded-circle fs-4 p-2 d-flex align-items-center justify-content-center shadow lightbox-nav" id="lightbox-next">→</button>
                    </div>
                    
                    <!-- Caption (hidden overlay) -->
                    <div class="p-4 text-center text-white fs-5" id="lightbox-caption" style="display:none;"></div>
                    
                    <!-- Info Sidebar -->
                    <div class="lightbox-sidebar" id="lightbox-sidebar">
                        <div class="lightbox-sidebar-header">File Info</div>
                        <div class="lightbox-sidebar-content">
                            <div class="lightbox-meta-item">
                                <div class="lightbox-meta-label">Title</div>
                                <div class="lightbox-meta-value fw-semibold" id="meta-title">-</div>
                            </div>
                            <div class="lightbox-meta-item">
                                <div class="lightbox-meta-label">Date Taken</div>
                                <div class="lightbox-meta-value" id="meta-date">-</div>
                            </div>
                            <div class="lightbox-meta-item">
                                <div class="lightbox-meta-label">Category</div>
                                <div class="lightbox-meta-value" id="meta-category">-</div>
                            </div>
                            <div class="lightbox-meta-item">
                                <div class="lightbox-meta-label">Description</div>
                                <div class="lightbox-meta-value" id="meta-desc" style="line-height:1.4;">-</div>
                            </div>
                            <div class="lightbox-meta-item">
                                <div class="lightbox-meta-label">Tags</div>
                                <div id="meta-tags"></div>
                            </div>
                        </div>
                    </div>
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
            const btnWallpaper = winEl.querySelector('#lightbox-set-wallpaper');
            const btnInfo = winEl.querySelector('#lightbox-info-btn');
            const sidebar = winEl.querySelector('#lightbox-sidebar');

            let currentIndex = 0;

            grid.innerHTML = data.gallery.map((img, index) => {
                const src = window.utils.safeUrl(img.src) || '';
                const title = window.utils.escapeHtml(img.caption || '');
                return `
                    <div class="col" style="cursor: pointer;">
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
                
                // Populate metadata sidebar
                winEl.querySelector('#meta-title').textContent = img.caption || 'Untitled';
                winEl.querySelector('#meta-date').textContent = img.date || 'June 2026';
                winEl.querySelector('#meta-category').textContent = img.category || 'Portfolio';
                winEl.querySelector('#meta-desc').textContent = img.description || 'No description provided.';
                
                const tagsContainer = winEl.querySelector('#meta-tags');
                tagsContainer.innerHTML = '';
                if (img.tags && img.tags.length) {
                    img.tags.forEach(tag => {
                        const chip = document.createElement('span');
                        chip.className = 'lightbox-tag-chip';
                        chip.textContent = tag;
                        tagsContainer.appendChild(chip);
                    });
                } else {
                    tagsContainer.innerHTML = '<span style="opacity:0.5; font-size:0.75rem;">None</span>';
                }

                lightbox.classList.add('show');
            };

            grid.querySelectorAll('.gallery-img').forEach(img => {
                img.addEventListener('click', (e) => {
                    showLightbox(parseInt(e.target.getAttribute('data-index'), 10));
                });
            });

            btnClose.addEventListener('click', () => {
                lightbox.classList.remove('show');
                sidebar.classList.remove('show');
                btnInfo.classList.remove('active');
            });

            btnNext.addEventListener('click', () => showLightbox((currentIndex + 1) % data.gallery.length));
            btnPrev.addEventListener('click', () => showLightbox((currentIndex - 1 + data.gallery.length) % data.gallery.length));

            btnInfo.addEventListener('click', (e) => {
                e.stopPropagation();
                sidebar.classList.toggle('show');
                btnInfo.classList.toggle('active');
            });

            btnWallpaper.addEventListener('click', () => {
                const img = data.gallery[currentIndex];
                if (!img) return;
                
                if (window.applyWallpaper) {
                    window.applyWallpaper(img.src);
                } else if (window.themeState && window.saveTheme) {
                    window.themeState.wallpaper.type = 'picture';
                    window.themeState.wallpaper.value = img.src;
                    window.saveTheme();
                }
                
                if (window.showToast) {
                    window.showToast({
                        icon: '🖼️',
                        title: 'Wallpaper Updated',
                        message: 'The desktop background has been changed successfully.'
                    });
                }
            });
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
        }
    },
             // APP 6: TASK MANAGER
    taskmgr: {
        title: "Task Manager",
        icon: window.FluentIcons.taskmgr,
        width: 780,
        height: 520,
        html: `
            <div class="h-100 d-flex text-white tm-container" style="background: #1e1e1e; font-family: 'Segoe UI', system-ui, sans-serif;">
                <!-- Sidebar -->
                <div class="tm-sidebar d-flex flex-column align-items-center py-3" style="width: 48px; background: rgba(30, 30, 30, 0.4); border-right: 1px solid rgba(255, 255, 255, 0.08);">
                    <button class="tm-tab-btn active" data-tab="processes" title="Processes">
                        <i class="bi bi-grid-3x3-gap-fill fs-5"></i>
                    </button>
                    <button class="tm-tab-btn" data-tab="performance" title="Performance">
                        <i class="bi bi-activity fs-5"></i>
                    </button>
                    <div class="flex-grow-1"></div>
                    <button class="tm-tab-btn" title="Settings" style="opacity: 0.5; cursor: not-allowed;">
                        <i class="bi bi-gear fs-5"></i>
                    </button>
                </div>

                <!-- Main area -->
                <div class="flex-grow-1 d-flex flex-column overflow-hidden position-relative">
                    <!-- Command Bar -->
                    <div class="p-2 border-bottom d-flex align-items-center gap-2" style="background: rgba(30,30,30,0.2); border-color: rgba(255,255,255,0.08) !important;">
                        <button class="btn btn-sm btn-outline-light d-flex align-items-center gap-1 px-3 py-1.5" id="tm-run-task" style="border-radius: 4px; font-size: 0.75rem; border-color: rgba(255,255,255,0.12);">
                            <i class="bi bi-plus-circle text-success"></i> Run new task
                        </button>
                        <button class="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 px-3 py-1.5" id="tm-end-task" disabled style="border-radius: 4px; font-size: 0.75rem; border-color: rgba(255,0,0,0.2);">
                            <i class="bi bi-x-circle text-danger"></i> End task
                        </button>
                        
                        <div class="flex-grow-1"></div>
                        
                        <!-- Search input -->
                        <div class="position-relative d-flex align-items-center">
                            <i class="bi bi-search position-absolute text-white-50" style="left: 10px; font-size: 0.75rem; pointer-events: none;"></i>
                            <input type="text" id="tm-filter-input" class="form-control form-control-sm text-white" placeholder="Filter processes..." style="padding-left: 28px !important; width: 180px; font-size: 0.75rem; background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 4px; outline: none;">
                        </div>
                    </div>

                    <!-- Panel Content -->
                    <div class="flex-grow-1 overflow-auto position-relative" id="tm-content"></div>

                    <!-- Footer Status Bar -->
                    <div class="p-2 border-top d-flex justify-content-between text-white-50" style="background: rgba(20,20,20,0.4); border-color: rgba(255,255,255,0.08) !important; font-size: 0.7rem;">
                        <span id="tm-uptime">Uptime: 00:00:00</span>
                        <div class="d-flex gap-3">
                            <span>CPU Usage: <span id="tm-cpu-total" class="text-white">1.8%</span></span>
                            <span>Processes: <span id="tm-proc-count" class="text-white">0</span></span>
                        </div>
                    </div>
                </div>
            </div>
        `,
        init: function(winEl, data) {
            const tabs = winEl.querySelectorAll('.tm-tab-btn');
            const content = winEl.querySelector('#tm-content');
            const btnRun = winEl.querySelector('#tm-run-task');
            const btnEndTask = winEl.querySelector('#tm-end-task');
            const filterInput = winEl.querySelector('#tm-filter-input');
            const cpuTotalEl = winEl.querySelector('#tm-cpu-total');
            const procCountEl = winEl.querySelector('#tm-proc-count');

            let currentTab = 'processes';
            let selectedRowData = null; // { name, category, isSystem }
            let filterTerm = '';

            // Base OS processes for high fidelity
            const systemProcesses = [
                { name: "System Idle Process", cpu: 85.4, mem: 0.1, category: "System" },
                { name: "Registry", cpu: 0.1, mem: 42.1, category: "System" },
                { name: "explorer.exe", cpu: 1.2, mem: 98.4, category: "Desktop" },
                { name: "taskmgr.exe", cpu: 1.8, mem: 34.6, category: "System" },
                { name: "chrome.exe", cpu: 2.1, mem: 145.2, category: "Browsers" }
            ];

            const refreshDataAndUI = () => {
                if (currentTab === 'processes') {
                    renderProcesses();
                } else {
                    renderPerformance();
                }
            };

            const renderProcesses = () => {
                // Gather active developer skills
                const devSkills = (window.portfolioData?.skills || []).flatMap(cat => 
                    cat.items.map(item => ({
                        name: `${item.name} Process`,
                        rawName: item.name,
                        cpu: (Math.random() * 4 + 0.2),
                        mem: (item.level * 0.8 + Math.random() * 10).toFixed(1),
                        category: cat.category,
                        isSystem: false
                    }))
                );

                const sysProcs = systemProcesses.map(p => ({
                    name: p.name,
                    rawName: p.name,
                    cpu: p.name === "System Idle Process" ? (90 - devSkills.reduce((a, b) => a + b.cpu, 0) + Math.random() * 2) : (Math.random() * p.cpu + 0.1),
                    mem: p.mem,
                    category: p.category,
                    isSystem: true
                }));

                const allItems = [...sysProcs, ...devSkills];

                // Filter items
                const filtered = allItems.filter(item => 
                    item.name.toLowerCase().includes(filterTerm.toLowerCase()) || 
                    item.category.toLowerCase().includes(filterTerm.toLowerCase())
                );

                // Calculate summary
                const activeDevCpu = devSkills.reduce((a, b) => a + b.cpu, 0);
                cpuTotalEl.textContent = `${(activeDevCpu + 3.2).toFixed(1)}%`;
                procCountEl.textContent = allItems.length;

                const isLight = document.body.classList.contains('theme-light') || document.documentElement.classList.contains('theme-light');
                const baseBg = isLight ? '#f3f3f3' : '#1e1e1e';
                const tableClass = isLight ? 'table-light' : 'table-dark';

                content.innerHTML = `
                    <table class="table ${tableClass} table-hover table-borderless m-0" style="background: transparent; font-size: 0.8rem;">
                        <thead class="table-sticky-header" style="background: #1e1e1e;">
                            <tr>
                                <th class="text-white-50 fw-normal py-2 ps-3">Name</th>
                                <th class="text-white-50 fw-normal text-end py-2">Status</th>
                                <th class="text-white-50 fw-normal text-end py-2" style="width: 20%">CPU</th>
                                <th class="text-white-50 fw-normal text-end py-2 pe-3" style="width: 25%">Memory</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${filtered.map(item => {
                                const isSelected = selectedRowData && selectedRowData.name === item.rawName && selectedRowData.category === item.category;
                                const cpuPct = item.cpu.toFixed(1);
                                
                                // Color intensities blended with base bg to avoid bleed-through
                                const cpuBg = item.isSystem && item.name.includes("Idle") ? baseBg : `linear-gradient(rgba(0, 120, 212, ${Math.min(item.cpu / 15, 0.65)}), rgba(0, 120, 212, ${Math.min(item.cpu / 15, 0.65)})), ${baseBg}`;
                                const memBg = `linear-gradient(rgba(138, 43, 226, ${Math.min(item.mem / 180, 0.65)}), rgba(138, 43, 226, ${Math.min(item.mem / 180, 0.65)})), ${baseBg}`;

                                return `
                                    <tr class="${isSelected ? 'selected-row' : ''}" data-raw-name="${item.rawName}" data-category="${item.category}" data-system="${item.isSystem}" style="cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.02);">
                                        <td class="py-2 ps-3">
                                            <div class="d-flex align-items-center gap-2">
                                                <span style="opacity: 0.7;">${item.isSystem ? '⚙️' : '🚀'}</span>
                                                <span class="${item.isSystem ? 'text-white-50' : 'fw-semibold text-white'}">${item.name}</span>
                                            </div>
                                        </td>
                                        <td class="text-end text-success py-2">Running</td>
                                        <td class="text-end py-2 text-white" style="background: ${cpuBg}; font-variant-numeric: tabular-nums;">
                                            ${cpuPct}%
                                        </td>
                                        <td class="text-end py-2 pe-3 text-white" style="background: ${memBg}; font-variant-numeric: tabular-nums;">
                                            ${item.mem} MB
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                `;

                // Handle row clicks
                const rows = content.querySelectorAll('tbody tr');
                rows.forEach(row => {
                    row.addEventListener('click', () => {
                        rows.forEach(r => r.classList.remove('selected-row'));
                        row.classList.add('selected-row');
                        
                        selectedRowData = {
                            name: row.getAttribute('data-raw-name'),
                            category: row.getAttribute('data-category'),
                            isSystem: row.getAttribute('data-system') === 'true'
                        };

                        if (selectedRowData.isSystem) {
                            btnEndTask.setAttribute('disabled', 'true');
                        } else {
                            btnEndTask.removeAttribute('disabled');
                        }
                    });
                });
            };

            // Real-time ticking values
            let contentUpdateInterval = setInterval(() => {
                if (!winEl.parentElement) {
                    clearInterval(contentUpdateInterval);
                    return;
                }
                if (currentTab === 'processes') {
                    renderProcesses();
                }
            }, 3000);

            // Performance Graphs Draw loop
            let perfCanvasInterval = null;
            const renderPerformance = () => {
                clearInterval(perfCanvasInterval);
                const allSkills = (window.portfolioData?.skills || []).flatMap(cat => cat.items);
                const experienceYears = window.portfolioData?.experience?.length || 2;
                const projectsCount = window.portfolioData?.projects?.length || 3;

                content.innerHTML = `
                    <div class="row g-0 h-100" style="font-size: 0.8rem;">
                        <div class="col-4 border-right border-secondary overflow-auto" style="border-right: 1px solid rgba(255,255,255,0.08); background: rgba(0,0,0,0.1);">
                            <div class="p-3 border-bottom border-secondary perf-tab active" data-perf="cpu" style="cursor: pointer; border-color: rgba(255,255,255,0.08) !important;">
                                <div class="small fw-bold">CPU</div>
                                <div class="text-white-50" style="font-size: 0.7rem;">${experienceYears} Years Dev Activity</div>
                                <canvas class="mt-2 w-100" id="mini-cpu-canvas" height="35" style="display: block;"></canvas>
                            </div>
                            <div class="p-3 border-bottom border-secondary perf-tab" data-perf="mem" style="cursor: pointer; border-color: rgba(255,255,255,0.08) !important;">
                                <div class="small fw-bold">Memory</div>
                                <div class="text-white-50" style="font-size: 0.7rem;">${projectsCount} Pinned Products</div>
                                <canvas class="mt-2 w-100" id="mini-mem-canvas" height="35" style="display: block;"></canvas>
                            </div>
                            <div class="p-3 perf-tab" data-perf="disk" style="cursor: pointer;">
                                <div class="small fw-bold">Tech Stack</div>
                                <div class="text-white-50" style="font-size: 0.7rem;">${allSkills.length} Technologies Active</div>
                                <canvas class="mt-2 w-100" id="mini-disk-canvas" height="35" style="display: block;"></canvas>
                            </div>
                        </div>
                        <div class="col-8 p-4 d-flex flex-column gap-3">
                            <h5 id="perf-detail-title" class="fw-bold mb-0">CPU</h5>
                            <div class="position-relative flex-grow-1 p-2 rounded" style="background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.08);">
                                <canvas id="big-perf-canvas" class="w-100 h-100" style="display: block;"></canvas>
                            </div>
                            <div class="row g-2 text-start">
                                <div class="col-4">
                                    <div class="text-white-50" style="font-size: 0.7rem;">Active Processes</div>
                                    <div class="fs-5 fw-semibold" id="perf-stat-1">${allSkills.length + 5}</div>
                                </div>
                                <div class="col-4">
                                    <div class="text-white-50" style="font-size: 0.7rem;">Platform Speed</div>
                                    <div class="fs-5 fw-semibold">4.80 GHz</div>
                                </div>
                                <div class="col-4">
                                    <div class="text-white-50" style="font-size: 0.7rem;">Uptime Threads</div>
                                    <div class="fs-5 fw-semibold">1248</div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;

                // Draw graphs using Canvas API
                const miniCpu = content.querySelector('#mini-cpu-canvas');
                const miniMem = content.querySelector('#mini-mem-canvas');
                const miniDisk = content.querySelector('#mini-disk-canvas');
                const bigCanvas = content.querySelector('#big-perf-canvas');

                let cpuHistory = Array(30).fill(15);
                let memHistory = Array(30).fill(40);
                let diskHistory = Array(30).fill(65);

                let selectedGraph = 'cpu';

                const drawMini = (canvas, history, color) => {
                    if (!canvas) return;
                    const ctx = canvas.getContext('2d');
                    const w = canvas.width;
                    const h = canvas.height;
                    ctx.clearRect(0, 0, w, h);
                    
                    // Grid
                    const isLight = document.body.classList.contains('theme-light') || document.documentElement.classList.contains('theme-light');
                    ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.03)';
                    ctx.lineWidth = 1;
                    for (let x = 0; x < w; x += 15) {
                        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
                    }
                    for (let y = 0; y < h; y += 10) {
                        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
                    }

                    // Line graph
                    ctx.strokeStyle = color;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    for (let i = 0; i < history.length; i++) {
                        const xPos = (i / (history.length - 1)) * w;
                        const yPos = h - (history[i] / 100) * h;
                        if (i === 0) ctx.moveTo(xPos, yPos);
                        else ctx.lineTo(xPos, yPos);
                    }
                    ctx.stroke();
                };

                const drawBig = () => {
                    if (!bigCanvas) return;
                    const ctx = bigCanvas.getContext('2d');
                    
                    // Adjust canvas logic sizing
                    const w = bigCanvas.clientWidth;
                    const h = bigCanvas.clientHeight;
                    if (bigCanvas.width !== w || bigCanvas.height !== h) {
                        bigCanvas.width = w;
                        bigCanvas.height = h;
                    }

                    ctx.clearRect(0, 0, w, h);
                    
                    // Draw grid blocks
                    const isLight = document.body.classList.contains('theme-light') || document.documentElement.classList.contains('theme-light');
                    ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.04)';
                    ctx.lineWidth = 0.8;
                    for (let x = 0; x < w; x += 30) {
                        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
                    }
                    for (let y = 0; y < h; y += 25) {
                        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
                    }

                    const activeHistory = selectedGraph === 'cpu' ? cpuHistory : (selectedGraph === 'mem' ? memHistory : diskHistory);
                    const activeColor = selectedGraph === 'cpu' ? '#0078D4' : (selectedGraph === 'mem' ? '#8a2be2' : '#32cd32');

                    // Gradient fill
                    const grad = ctx.createLinearGradient(0, 0, 0, h);
                    grad.addColorStop(0, activeColor + '30');
                    grad.addColorStop(1, activeColor + '00');
                    
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.moveTo(0, h);
                    for (let i = 0; i < activeHistory.length; i++) {
                        const xPos = (i / (activeHistory.length - 1)) * w;
                        const yPos = h - (activeHistory[i] / 100) * h;
                        ctx.lineTo(xPos, yPos);
                    }
                    ctx.lineTo(w, h);
                    ctx.closePath();
                    ctx.fill();

                    // Line path
                    ctx.strokeStyle = activeColor;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    for (let i = 0; i < activeHistory.length; i++) {
                        const xPos = (i / (activeHistory.length - 1)) * w;
                        const yPos = h - (activeHistory[i] / 100) * h;
                        if (i === 0) ctx.moveTo(xPos, yPos);
                        else ctx.lineTo(xPos, yPos);
                    }
                    ctx.stroke();
                };

                const updateGraphs = () => {
                    cpuHistory.shift(); cpuHistory.push(Math.min(Math.max(cpuHistory[cpuHistory.length - 1] + (Math.random() * 8 - 4), 5), 90));
                    memHistory.shift(); memHistory.push(Math.min(Math.max(memHistory[memHistory.length - 1] + (Math.random() * 2 - 1), 30), 85));
                    diskHistory.shift(); diskHistory.push(Math.min(Math.max(diskHistory[diskHistory.length - 1] + (Math.random() * 4 - 2), 40), 95));

                    drawMini(miniCpu, cpuHistory, '#0078D4');
                    drawMini(miniMem, memHistory, '#8a2be2');
                    drawMini(miniDisk, diskHistory, '#32cd32');
                    drawBig();
                };

                updateGraphs();
                perfCanvasInterval = setInterval(() => {
                    if (!winEl.parentElement) {
                        clearInterval(perfCanvasInterval);
                        return;
                    }
                    updateGraphs();
                }, 1000);

                // Switch performance view tabs
                const perfTabs = content.querySelectorAll('.perf-tab');
                perfTabs.forEach(tab => {
                    tab.addEventListener('click', () => {
                        perfTabs.forEach(t => {
                            t.classList.remove('active');
                            t.style.background = 'transparent';
                        });
                        tab.classList.add('active');
                        tab.style.background = 'rgba(255,255,255,0.04)';
                        
                        selectedGraph = tab.getAttribute('data-perf');
                        winEl.querySelector('#perf-detail-title').textContent = selectedGraph.toUpperCase();
                        
                        if (selectedGraph === 'cpu') {
                            winEl.querySelector('#perf-stat-1').textContent = allSkills.length + 5;
                        } else if (selectedGraph === 'mem') {
                            winEl.querySelector('#perf-stat-1').textContent = projectsCount;
                        } else {
                            winEl.querySelector('#perf-stat-1').textContent = allSkills.length;
                        }
                        
                        drawBig();
                    });
                });
            };

            // Switch core tabs (Processes / Performance)
            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => t.classList.remove('active'));
                    tab.classList.add('active');
                    currentTab = tab.getAttribute('data-tab');
                    
                    if (currentTab === 'processes') {
                        btnRun.style.display = 'block';
                        btnEndTask.style.display = 'block';
                        filterInput.style.display = 'block';
                    } else {
                        btnRun.style.display = 'none';
                        btnEndTask.style.display = 'none';
                        filterInput.style.display = 'none';
                    }
                    refreshDataAndUI();
                });
            });

            // End Task logic
            btnEndTask.addEventListener('click', () => {
                if (!selectedRowData || selectedRowData.isSystem) return;
                
                const skillName = selectedRowData.name;
                const skillCategory = selectedRowData.category;
                
                let deleted = false;
                window.portfolioData.skills.forEach(cat => {
                    if (cat.category === skillCategory) {
                        const idx = cat.items.findIndex(item => item.name === skillName);
                        if (idx > -1) {
                            cat.items.splice(idx, 1);
                            deleted = true;
                        }
                    }
                });

                if (deleted) {
                    window.portfolioStorage.saveProfile(window.portfolioData);
                    selectedRowData = null;
                    btnEndTask.setAttribute('disabled', 'true');
                    refreshDataAndUI();
                    if (window.showToast) {
                        window.showToast({
                            icon: '🗑️',
                            title: 'Process Terminated',
                            message: `${skillName} Process ended successfully.`
                        });
                    }
                }
            });

            // Filter search input binding
            filterInput.addEventListener('input', (e) => {
                filterTerm = e.target.value.trim();
                renderProcesses();
            });

            // Run New Task Dialog modal
            const showRunNewTaskDialog = () => {
                const modal = document.createElement('div');
                modal.className = 'position-absolute top-50 start-50 translate-middle rounded shadow-lg p-3 text-white win-glass';
                modal.style.zIndex = '200000';
                modal.style.width = '360px';
                modal.style.background = 'rgba(30, 30, 30, 0.98)';
                modal.style.border = '1px solid rgba(255,255,255,0.15)';
                modal.style.boxShadow = '0 10px 40px rgba(0,0,0,0.5)';
                
                modal.innerHTML = `
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h6 class="mb-0 fw-bold d-flex align-items-center gap-2">
                            <i class="bi bi-play-circle text-success"></i> Run New Task
                        </h6>
                        <button class="btn btn-sm btn-link text-white-50 text-decoration-none p-0 fs-5" id="run-close" style="border:none; background:none;">✕</button>
                    </div>
                    <p class="small text-white-50 mb-3" style="font-size: 0.75rem;">Type the name of a skill to run it as a new process in your portfolio.</p>
                    
                    <div class="mb-3">
                        <label class="form-label small text-white-50 mb-1" style="font-size: 0.7rem;">SKILL PROCESS NAME (.exe)</label>
                        <input type="text" id="run-skill-name" class="form-control win-input text-white" placeholder="e.g. Node.js" style="font-size: 0.8rem; padding: 6px 10px;">
                        <div class="text-danger small mt-1 d-none" id="run-name-error" style="font-size: 0.7rem;">Skill name is required</div>
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label small text-white-50 mb-1" style="font-size: 0.7rem;">CATEGORY GROUP</label>
                        <select id="run-skill-cat" class="form-select win-input text-white" style="font-size: 0.8rem; padding: 6px 10px;">
                            ${(window.portfolioData?.skills || []).map(cat => `<option value="${cat.category}">${cat.category}</option>`).join('')}
                            <option value="NEW_CAT">+ Create New Category...</option>
                        </select>
                    </div>
                    
                    <div id="run-new-cat-container" class="mb-3 d-none">
                        <label class="form-label small text-white-50 mb-1" style="font-size: 0.7rem;">NEW CATEGORY NAME</label>
                        <input type="text" id="run-new-cat-name" class="form-control win-input text-white" placeholder="e.g. Backend" style="font-size: 0.8rem; padding: 6px 10px;">
                    </div>
                    
                    <div class="mb-3">
                        <label class="form-label small text-white-50 mb-1 d-flex justify-content-between" style="font-size: 0.7rem;">
                            <span>PROFICIENCY LEVEL</span>
                            <span id="run-level-val" class="text-accent fw-bold">80%</span>
                        </label>
                        <input type="range" class="form-range" id="run-skill-level" min="10" max="100" value="80" style="accent-color: var(--win-accent);">
                    </div>
                    
                    <div class="d-flex justify-content-end gap-2 mt-4">
                        <button class="btn btn-sm btn-outline-light px-3" id="run-cancel" style="border-radius: 4px; font-size: 0.75rem;">Cancel</button>
                        <button class="btn btn-sm btn-primary px-3" id="run-ok" style="border-radius: 4px; font-size: 0.75rem;">OK</button>
                    </div>
                `;
                
                winEl.appendChild(modal);
                
                const inputName = modal.querySelector('#run-skill-name');
                const selectCat = modal.querySelector('#run-skill-cat');
                const newCatContainer = modal.querySelector('#run-new-cat-container');
                const newCatName = modal.querySelector('#run-new-cat-name');
                const inputLevel = modal.querySelector('#run-skill-level');
                const levelVal = modal.querySelector('#run-level-val');
                const btnOk = modal.querySelector('#run-ok');
                const btnCancel = modal.querySelector('#run-cancel');
                const btnClose = modal.querySelector('#run-close');
                const nameError = modal.querySelector('#run-name-error');
                
                inputName.focus();
                
                inputLevel.addEventListener('input', (e) => {
                    levelVal.textContent = `${e.target.value}%`;
                });
                
                selectCat.addEventListener('change', (e) => {
                    if (e.target.value === 'NEW_CAT') {
                        newCatContainer.classList.remove('d-none');
                        newCatName.focus();
                    } else {
                        newCatContainer.classList.add('d-none');
                    }
                });
                
                const closeDialog = () => modal.remove();
                btnCancel.addEventListener('click', closeDialog);
                btnClose.addEventListener('click', closeDialog);
                
                btnOk.addEventListener('click', () => {
                    const name = inputName.value.trim();
                    if (!name) {
                        nameError.classList.remove('d-none');
                        return;
                    }
                    nameError.classList.add('d-none');
                    
                    let targetCategoryName = selectCat.value;
                    if (targetCategoryName === 'NEW_CAT') {
                        const newCat = newCatName.value.trim();
                        if (!newCat) return;
                        targetCategoryName = newCat;
                    }
                    
                    const level = parseInt(inputLevel.value);
                    
                    // Add/update the skill
                    if (!window.portfolioData.skills) window.portfolioData.skills = [];
                    let catObj = window.portfolioData.skills.find(c => c.category === targetCategoryName);
                    if (!catObj) {
                        catObj = { category: targetCategoryName, items: [] };
                        window.portfolioData.skills.push(catObj);
                    }
                    
                    const existingItem = catObj.items.find(item => item.name.toLowerCase() === name.toLowerCase());
                    if (existingItem) {
                        existingItem.level = level;
                    } else {
                        catObj.items.push({ name, level });
                    }
                    
                    window.portfolioStorage.saveProfile(window.portfolioData);
                    refreshDataAndUI();
                    closeDialog();
                    
                    if (window.showToast) {
                        window.showToast({
                            icon: '🚀',
                            title: 'Process Started',
                            message: `Successfully run process: ${name}.exe`
                        });
                    }
                });
                
                inputName.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') btnOk.click();
                });
            };

            btnRun.addEventListener('click', showRunNewTaskDialog);

            // Initial view load
            refreshDataAndUI();

            // Uptime logic
            let startTime = Date.now();
            const uptimeEl = winEl.querySelector('#tm-uptime');
            setInterval(() => {
                if(!winEl.parentElement) return; 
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

            // Merge saved content, and restore notepad-created custom notes that aren't already there
            savedNotes.forEach(saved => {
                const existing = data.blog.find(n => n.title === saved.title);
                if (existing) {
                    existing.content = saved.content;
                } else if (saved.isCustom && !saved.isDesktopFile) {
                    // Restore notepad-created custom note that wasn't already loaded
                    data.blog.push({
                        title: saved.title,
                        date: saved.date || new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }),
                        content: saved.content,
                        isCustom: true
                    });
                }
            });

            // ── Apply Theme ────────────────────────────────────────────────
            function applyNpTheme(theme) {
                npTheme = theme;
                root.classList.remove('np-dark', 'np-light');
                if (theme === 'system') {
                    // Let CSS handle dynamic system theme syncing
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
                    const toSave = data.blog.map(n => ({ 
                        title: n.title, 
                        content: n.content, 
                        isCustom: !!n.isCustom,
                        isDesktopFile: !!n.isDesktopFile,
                        date: n.date
                    }));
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
            async function createNewNote() {
                const title = await prompt('Enter note title:', 'Untitled Note', 'New Note Title');
                if (!title || !title.trim()) return;
                const trimmed = title.trim();
                if (data.blog.some(n => n.title === trimmed)) {
                    await alert(`A note titled "${trimmed}" already exists.`, 'New Note Title'); return;
                }
                const now = new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
                data.blog.unshift({ title: trimmed, date: now, content: '', isCustom: true });
                persistNotes();
                if (window.showToast) window.showToast({ icon: '📝', title: 'Note created', message: `"${trimmed}"` });
                selectNote(0);
            }

            // ── Delete Note ───────────────────────────────────────────────
            async function deleteCurrentNote() {
                if (activeIndex < 0 || !data.blog[activeIndex]) return;
                const note = data.blog[activeIndex];
                if (!await confirm(`Delete "${note.title}"? This cannot be undone.`, 'Delete Note')) return;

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
