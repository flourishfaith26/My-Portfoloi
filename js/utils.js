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

    exports.escapeHtml = escapeHtml;
    exports.setSafeInnerHTML = setSafeInnerHTML;
    exports.safeUrl = safeUrl;
    exports.sanitizeHtml = sanitizeHtml;
})(window.utils);
