// Utility helpers for safer DOM insertions
window.utils = window.utils || {};

(function(exports){
    // Escape HTML to prevent basic XSS when inserting untrusted strings into innerHTML
    function escapeHtml(str) {
        if (str === undefined || str === null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Safe set innerHTML for small trusted templates that include escaped values
    function setSafeInnerHTML(el, html) {
        if (!el) return;
        el.innerHTML = html;
    }

    // Validate and normalize URLs. Allows http(s) and data:image/* and relative URLs.
    function safeUrl(url) {
        if (!url) return '';
        try {
            // Trim and handle relative URLs
            const trimmed = String(url).trim();
            // Allow data URLs for images and common document types (pdf)
            if (/^data:(image|application)\//i.test(trimmed)) return trimmed;
            const u = new URL(trimmed, location.href);
            if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
            return '';
        } catch (e) {
            return '';
        }
    }

    // Very small HTML sanitizer: remove script/iframe tags and on* attributes and javascript: URIs
    function sanitizeHtml(html) {
        if (!html) return '';
        let s = String(html);
        // Remove script tags
        s = s.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
        // Remove iframe tags
        s = s.replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '');
        // Remove event handlers like onclick="..."
        s = s.replace(/ on\w+=\"[^"]*\"/gi, '');
        s = s.replace(/ on\w+=\'[^']*\'/gi, '');
        // Remove javascript: URIs in href/src attributes
        s = s.replace(/(href|src)\s*=\s*\"javascript:[^\"]*\"/gi, '$1="#"');
        s = s.replace(/(href|src)\s*=\s*\'javascript:[^\']*\'/gi, "$1='#'");
        return s;
    }

    function showCustomDialog({ type, title, message, defaultValue = '', placeholder = '' }) {
        return new Promise(resolve => {
            const overlay = document.createElement('div');
            overlay.className = 'win-dialog-overlay';
            overlay.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.45); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); display:flex; align-items:center; justify-content:center; z-index:999999; opacity:0; transition:opacity 0.15s ease;';

            const dialog = document.createElement('div');
            dialog.className = 'win-dialog win-glass';
            dialog.style.cssText = 'width:400px; max-width:90vw; background:var(--win-window-bg); border:1px solid var(--win-border); box-shadow:var(--win-shadow); border-radius:var(--win-radius, 8px); overflow:hidden; color:var(--win-text); font-family:var(--win-font, sans-serif); transform:scale(0.9); transition:transform 0.15s cubic-bezier(0.1, 0.9, 0.2, 1);';

            let iconHtml = 'ℹ️';
            if (type === 'alert') iconHtml = '⚠️';
            if (type === 'confirm') iconHtml = '❓';
            if (type === 'prompt') iconHtml = '💬';

            let inputHtml = '';
            if (type === 'prompt') {
                inputHtml = `
                    <div class="mt-3">
                        <input type="text" id="win-dialog-input" class="form-control win-input" value="${escapeHtml(defaultValue)}" placeholder="${escapeHtml(placeholder)}" style="background:var(--win-input-bg); border:1px solid var(--win-border); color:var(--win-text) !important; border-radius:6px; padding:6px 12px; width:100%; outline:none; font-size:0.85rem;" autocomplete="off">
                    </div>
                `;
            }

            let buttonsHtml = '';
            if (type === 'alert') {
                buttonsHtml = `<button class="btn btn-sm text-white btn-accent px-4" id="win-dialog-ok" style="background:var(--win-accent); border:none; border-radius:6px; padding:6px 16px; font-size:0.85rem;">OK</button>`;
            } else {
                buttonsHtml = `
                    <button class="btn btn-sm btn-outline-light px-4" id="win-dialog-cancel" style="border:1px solid var(--win-border); color:var(--win-text) !important; background:transparent; border-radius:6px; padding:6px 16px; font-size:0.85rem;">Cancel</button>
                    <button class="btn btn-sm text-white btn-accent px-4" id="win-dialog-ok" style="background:var(--win-accent); border:none; border-radius:6px; padding:6px 16px; font-size:0.85rem;">OK</button>
                `;
            }

            dialog.innerHTML = `
                <div class="p-3 border-bottom d-flex justify-content-between align-items-center" style="border-color:var(--win-border) !important; background:rgba(0,0,0,0.05); user-select:none;">
                    <div class="d-flex align-items-center gap-2">
                        <span style="font-size:1.1rem;">${iconHtml}</span>
                        <span class="fw-semibold" style="font-size:0.85rem;">${escapeHtml(title)}</span>
                    </div>
                    <button class="btn btn-sm text-white p-0 fs-5 line-height-1" id="win-dialog-close" style="background:transparent; border:none; outline:none; opacity:0.7;">✕</button>
                </div>
                <div class="p-4">
                    <div style="line-height:1.5; font-size:0.85rem; word-break:break-word;">${escapeHtml(message)}</div>
                    ${inputHtml}
                </div>
                <div class="p-3 d-flex justify-content-end gap-2" style="background:rgba(0,0,0,0.08); border-top:1px solid var(--win-border);">
                    ${buttonsHtml}
                </div>
            `;

            overlay.appendChild(dialog);
            document.body.appendChild(overlay);

            requestAnimationFrame(() => {
                overlay.style.opacity = '1';
                dialog.style.transform = 'scale(1)';
            });

            if (type === 'prompt') {
                const input = dialog.querySelector('#win-dialog-input');
                if (input) {
                    input.focus();
                    input.select();
                    input.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            closeDialog(input.value);
                        }
                    });
                }
            } else {
                const okBtn = dialog.querySelector('#win-dialog-ok');
                if (okBtn) okBtn.focus();
            }

            const closeDialog = (result) => {
                overlay.style.opacity = '0';
                dialog.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    overlay.remove();
                    resolve(result);
                }, 150);
            };

            dialog.querySelector('#win-dialog-ok').onclick = () => {
                if (type === 'prompt') {
                    closeDialog(dialog.querySelector('#win-dialog-input').value);
                } else if (type === 'confirm') {
                    closeDialog(true);
                } else {
                    closeDialog(undefined);
                }
            };

            const cancelBtn = dialog.querySelector('#win-dialog-cancel');
            if (cancelBtn) {
                cancelBtn.onclick = () => closeDialog(type === 'prompt' ? null : false);
            }

            const closeBtn = dialog.querySelector('#win-dialog-close');
            if (closeBtn) {
                closeBtn.onclick = () => closeDialog(type === 'prompt' ? null : (type === 'confirm' ? false : undefined));
            }

            const escHandler = (e) => {
                if (e.key === 'Escape') {
                    document.removeEventListener('keydown', escHandler);
                    closeDialog(type === 'prompt' ? null : (type === 'confirm' ? false : undefined));
                }
            };
            document.addEventListener('keydown', escHandler);
        });
    }

    // Assign globally and override native window dialog APIs
    window.showCustomDialog = showCustomDialog;
    
    window.alert = function(message, title = 'System Notification') {
        return showCustomDialog({
            type: 'alert',
            title: title,
            message: message
        });
    };

    window.confirm = function(message, title = 'Confirm Action') {
        return showCustomDialog({
            type: 'confirm',
            title: title,
            message: message
        });
    };

    window.prompt = function(message, defaultValue = '', title = 'User Input Required') {
        return showCustomDialog({
            type: 'prompt',
            title: title,
            message: message,
            defaultValue: defaultValue
        });
    };

    exports.escapeHtml = escapeHtml;
    exports.setSafeInnerHTML = setSafeInnerHTML;
    exports.safeUrl = safeUrl;
    exports.sanitizeHtml = sanitizeHtml;
})(window.utils);
