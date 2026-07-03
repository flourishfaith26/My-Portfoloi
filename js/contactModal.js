// js/contactModal.js

window.contactModal = {
    openEdit: function() {
        const data = window.portfolioData || {};
        const contact = data.contact || {};

        const modal = document.createElement('div');
        modal.className = 'position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center z-max';
        modal.style.background = 'rgba(0,0,0,0.6)';
        modal.style.zIndex = '100000';
        modal.innerHTML = `
            <div class="win-glass shadow-lg rounded p-0 text-white contact-edit-modal" style="width:520px; background: rgba(32,32,32,0.98); border: 1px solid rgba(255,255,255,0.08);">
                <div class="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center">
                    <h6 class="mb-0">✉️ Edit Contact Info</h6>
                    <button class="btn btn-sm btn-link text-white p-0 fs-5" id="cm-close">✕</button>
                </div>
                <div class="p-4 d-flex flex-column gap-3">
                    <div>
                        <label class="form-label text-white-50 small mb-1">Full name</label>
                        <input type="text" id="cm-name" class="form-control win-input text-white" value="${window.utils.escapeHtml(data.name||'')}">
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-1">Title</label>
                        <input type="text" id="cm-title" class="form-control win-input text-white" value="${(data.title||'')}">
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-1">Avatar URL</label>
                        <input type="text" id="cm-avatar" class="form-control win-input text-white" value="${window.utils.escapeHtml(data.avatar||'')}">
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-1">Email</label>
                        <input type="email" id="cm-email" class="form-control win-input text-white" value="${(contact.email||'')}">
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-1">GitHub</label>
                        <input type="text" id="cm-github" class="form-control win-input text-white" value="${window.utils.escapeHtml(contact.github||'')}">
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-1">LinkedIn</label>
                        <input type="text" id="cm-linkedin" class="form-control win-input text-white" value="${window.utils.escapeHtml(contact.linkedin||'')}">
                    </div>
                    <div>
                        <label class="form-label text-white-50 small mb-1">Twitter</label>
                        <input type="text" id="cm-twitter" class="form-control win-input text-white" value="${window.utils.escapeHtml(contact.twitter||'')}">
                    </div>
                </div>
                <div class="p-3 border-top border-secondary d-flex justify-content-end gap-2" style="background: rgba(0,0,0,0.2);">
                    <button class="btn btn-sm btn-outline-light px-4" id="cm-cancel">Cancel</button>
                    <button class="btn btn-sm text-white px-4" id="cm-save" style="background-color: var(--win-accent);">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const close = () => modal.remove();
        modal.querySelector('#cm-close').addEventListener('click', close);
        modal.querySelector('#cm-cancel').addEventListener('click', close);

        modal.querySelector('#cm-save').addEventListener('click', () => {
            const newData = {
                name: modal.querySelector('#cm-name').value.trim(),
                title: modal.querySelector('#cm-title').value.trim(),
                avatar: modal.querySelector('#cm-avatar').value.trim(),
                contact: {
                    email: modal.querySelector('#cm-email').value.trim(),
                    github: modal.querySelector('#cm-github').value.trim(),
                    linkedin: modal.querySelector('#cm-linkedin').value.trim(),
                    twitter: modal.querySelector('#cm-twitter').value.trim()
                }
            };

            if (window.portfolioStorage && window.portfolioStorage.saveProfile) {
                const ok = window.portfolioStorage.saveProfile(newData);
                if (ok) {
                    if (window.showToast) window.showToast({icon:'✅', title:'Profile saved', message:'Contact info updated.'});

                    // Refresh open About and Contact apps if present
                    if (window.wm && window.wm.windows) {
                        ['about','contact'].forEach(id => {
                            const w = window.wm.windows[id];
                            if (w && window.apps && window.apps[id] && typeof window.apps[id].init === 'function') {
                                try { window.apps[id].init(w.winEl, window.portfolioData); } catch(e){}
                            }
                        });
                    }
                } else {
                    if (window.showToast) window.showToast({icon:'❌', title:'Save failed', message:'Could not save profile.'});
                }
            }

            close();
        });
    }
};
