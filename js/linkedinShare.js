// js/linkedinShare.js

window.apps = window.apps || {};

window.apps.linkedinShare = {
    title: "LinkedIn Post Assistant",
    icon: '<i class="bi bi-linkedin" style="color: #0A66C2;"></i>',
    width: 980,
    height: 680,
    html: `
        <div class="d-flex h-100 text-white li-container flex-column flex-md-row" style="background: #111; overflow: hidden; height: 100%;">
            <!-- Custom Styles -->
            <style>
                .li-container {
                    font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
                }
                
                /* Custom Scrollbar for Windows 11 Fluent UI style */
                .li-scroll::-webkit-scrollbar {
                    width: 6px;
                    height: 6px;
                }
                .li-scroll::-webkit-scrollbar-track {
                    background: rgba(0, 0, 0, 0.1);
                }
                .li-scroll::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.12);
                    border-radius: 10px;
                }
                .li-scroll::-webkit-scrollbar-thumb:hover {
                    background: rgba(255, 255, 255, 0.25);
                }
                
                .li-sidebar {
                    width: 44%;
                    border-right: 1px solid rgba(255, 255, 255, 0.08);
                    background: rgba(20, 20, 20, 0.45);
                    display: flex;
                    flex-direction: column;
                }
                .li-workspace {
                    width: 56%;
                    background: rgba(14, 14, 14, 0.85);
                    display: flex;
                    flex-direction: column;
                }
                
                /* Fluent Segment Control (Pill switcher) */
                .li-segment {
                    display: flex;
                    background: rgba(0, 0, 0, 0.3);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 20px;
                    padding: 3px;
                    gap: 2px;
                    width: 100%;
                }
                .li-segment-btn {
                    flex: 1;
                    background: transparent;
                    border: 0;
                    color: rgba(255, 255, 255, 0.6);
                    padding: 6px 12px;
                    border-radius: 17px;
                    font-size: 0.8rem;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    text-align: center;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .li-segment-btn:hover {
                    color: #fff;
                    background: rgba(255, 255, 255, 0.04);
                }
                .li-segment-btn.active {
                    background: rgba(255, 255, 255, 0.1);
                    color: #fff;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
                }
                .theme-light .li-segment-btn.active {
                    background: rgba(0, 0, 0, 0.08);
                    color: #000;
                }
                
                /* Tone selector styling */
                .li-tone-selector {
                    display: flex;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.06);
                    border-radius: 10px;
                    padding: 4px;
                    gap: 4px;
                }
                .li-tone-pill {
                    flex: 1;
                    cursor: pointer;
                    padding: 8px 6px;
                    border-radius: 8px;
                    text-align: center;
                    font-size: 0.78rem;
                    color: rgba(255, 255, 255, 0.7);
                    transition: all 0.15s ease;
                    border: 1px solid transparent;
                    white-space: nowrap;
                }
                .li-tone-pill:hover {
                    color: #fff;
                    background: rgba(255, 255, 255, 0.05);
                }
                .li-tone-pill.active {
                    background: rgba(10, 102, 194, 0.15);
                    border-color: rgba(10, 102, 194, 0.4);
                    color: #70b5f9;
                    font-weight: 600;
                }
                
                /* Input Textarea */
                .li-input-textarea {
                    background: rgba(0, 0, 0, 0.4) !important;
                    border: 1px solid rgba(255, 255, 255, 0.12) !important;
                    color: #fff !important;
                    border-radius: 10px;
                    resize: none;
                    font-size: 0.85rem;
                    line-height: 1.5;
                    font-family: inherit;
                    width: 100%;
                }
                .li-input-textarea:focus {
                    border-color: #0A66C2 !important;
                    box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.25) !important;
                }
                
                /* LinkedIn Card Mockup Styles */
                .li-mock-card {
                    border-radius: 8px;
                    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
                    transition: background-color 0.3s, border-color 0.3s, color 0.3s;
                    max-width: 480px;
                    width: 100%;
                }
                .li-mock-card.theme-dark {
                    background: #1d2226;
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    color: #eef3f8;
                }
                .li-mock-card.theme-light {
                    background: #ffffff;
                    border: 1px solid #e0e0e0;
                    color: #1d2226;
                }
                .li-mock-header img {
                    border-radius: 50%;
                    width: 48px;
                    height: 48px;
                    object-fit: cover;
                }
                .li-mock-name {
                    font-weight: 600;
                    font-size: 0.9rem;
                }
                .li-mock-card.theme-dark .li-mock-name { color: #fff; }
                .li-mock-card.theme-light .li-mock-name { color: #000; }
                
                .li-mock-title {
                    font-size: 0.75rem;
                    opacity: 0.7;
                }
                .li-mock-text {
                    font-size: 0.85rem;
                    white-space: pre-wrap;
                    line-height: 1.45;
                }
                .li-mock-media {
                    border-radius: 4px;
                    min-height: 250px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    position: relative;
                }
                .li-mock-card.theme-dark .li-mock-media {
                    background: #09090b;
                    border: 1px solid rgba(255, 255, 255, 0.08);
                }
                .li-mock-card.theme-light .li-mock-media {
                    background: #f4f5f7;
                    border: 1px solid #e0e0e0;
                }
                
                .li-mock-media img, .li-mock-media canvas {
                    max-width: 100%;
                    max-height: 320px;
                    object-fit: contain;
                }
                
                /* Feed Actions */
                .li-mock-actions {
                    border-top: 1px solid rgba(255, 255, 255, 0.08);
                    padding: 8px 0 0 0;
                    display: flex;
                    justify-content: space-around;
                    font-size: 0.8rem;
                    opacity: 0.8;
                }
                .li-mock-card.theme-light .li-mock-actions {
                    border-top: 1px solid #e0e0e0;
                }
                .li-mock-actions-item {
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 6px 12px;
                    border-radius: 4px;
                }
                .li-mock-actions-item:hover {
                    background: rgba(255, 255, 255, 0.06);
                }
                .li-mock-card.theme-light .li-mock-actions-item:hover {
                    background: rgba(0, 0, 0, 0.04);
                }
                
                /* Layout Wizard steps */
                .li-wizard-step {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    background: rgba(255,255,255,0.02);
                    border: 1px solid rgba(255,255,255,0.05);
                    border-radius: 8px;
                    padding: 10px 12px;
                    margin-bottom: 8px;
                }
                .li-step-number {
                    width: 24px;
                    height: 24px;
                    background: rgba(255,255,255,0.1);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: #fff;
                }
                .li-wizard-step.active {
                    background: rgba(10, 102, 194, 0.08);
                    border-color: rgba(10, 102, 194, 0.2);
                }
                .li-wizard-step.active .li-step-number {
                    background: #0A66C2;
                }
                
                /* Glowing one-click post button */
                .li-btn-magic {
                    background: linear-gradient(135deg, #0A66C2, #8A2BE2) !important;
                    border: 0 !important;
                    box-shadow: 0 0 15px rgba(10, 102, 194, 0.4);
                    font-weight: 600 !important;
                    animation: pulse-border 2s infinite alternate;
                }
                .li-btn-magic:hover {
                    background: linear-gradient(135deg, #0073b1, #9d4edd) !important;
                    box-shadow: 0 0 20px rgba(10, 102, 194, 0.6);
                }
                @keyframes pulse-border {
                    0% { box-shadow: 0 0 8px rgba(10, 102, 194, 0.4); }
                    100% { box-shadow: 0 0 16px rgba(138, 43, 226, 0.6); }
                }
                
                .li-spinner {
                    border: 3px solid rgba(255, 255, 255, 0.1);
                    border-left-color: #0A66C2;
                    border-radius: 50%;
                    width: 32px;
                    height: 32px;
                    animation: spin 0.8s linear infinite;
                }
                @keyframes spin { 100% { transform: rotate(360deg); } }
            </style>

            <!-- Sidebar (44% Width) -->
            <div class="li-sidebar p-4 h-100 li-scroll" style="overflow-y: auto;">
                <div class="mb-4">
                    <h5 class="fw-bold mb-1 d-flex align-items-center gap-2">
                        <i class="bi bi-linkedin text-info" style="color: #0A66C2 !important; font-size: 1.4rem;"></i>
                        LinkedIn Share Assistant
                    </h5>
                    <p class="small text-white-50 mb-0">Format, capture, and post your project to LinkedIn in under a minute.</p>
                </div>

                <!-- Wizard Steps Tracker -->
                <div class="mb-4">
                    <div class="li-wizard-step active" id="li-step-1">
                        <div class="li-step-number">1</div>
                        <div class="small">
                            <div class="fw-bold">Adjust Tone & Design</div>
                            <div class="text-white-50" style="font-size: 0.75rem;">Configure the post text and layout below.</div>
                        </div>
                    </div>
                    <div class="li-wizard-step" id="li-step-2">
                        <div class="li-step-number">2</div>
                        <div class="small">
                            <div class="fw-bold">Launch One-Click Post</div>
                            <div class="text-white-50" style="font-size: 0.75rem;">One button copies copy and gets visual file.</div>
                        </div>
                    </div>
                </div>

                <!-- Tone Selector Segment -->
                <div class="mb-3">
                    <label class="small text-white-50 fw-bold mb-2 d-block">1. Select Post Tone</label>
                    <div class="li-tone-selector" id="li-tones-container">
                        <div class="li-tone-pill active" data-tone="prof"><i class="bi bi-briefcase-fill me-1"></i>Professional</div>
                        <div class="li-tone-pill" data-tone="launch"><i class="bi bi-rocket-takeoff-fill me-1"></i>Launch</div>
                        <div class="li-tone-pill" data-tone="engaging"><i class="bi bi-chat-left-quote-fill me-1"></i>Engaging</div>
                    </div>
                </div>

                <!-- Share Card Design Selector -->
                <div class="mb-3" id="li-template-select-container">
                    <label class="small text-white-50 fw-bold mb-2 d-block">2. Choose Card Design Theme</label>
                    <select id="li-card-template-select" class="form-select form-select-sm win-input text-white border-secondary">
                        <option value="gradient">🌌 Modern Tech Gradient</option>
                        <option value="cyber">🟢 Cyber Terminal (Neon)</option>
                        <option value="minimal">🌑 Minimalist Charcoal</option>
                    </select>
                </div>

                <!-- Text Area Editor -->
                <div class="mb-3 d-flex flex-column" style="min-height: 160px; flex-grow: 1;">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <label class="small text-white-50 fw-bold">3. Edit Post Description</label>
                        <span class="small text-white-50" id="li-char-count" style="font-size: 0.75rem;">0 characters</span>
                    </div>
                    <textarea id="li-text-input" class="li-input-textarea flex-grow-1 p-3 form-control" placeholder="Post content..."></textarea>
                </div>

                <!-- Single Click Magic Button -->
                <div class="mt-auto pt-2">
                    <button class="btn btn-primary w-100 py-3 li-btn-magic d-flex align-items-center justify-content-center gap-2 rounded-3" id="li-btn-magic-share">
                        <i class="bi bi-rocket-takeoff-fill fs-5"></i>
                        <span>Copy Post & Launch LinkedIn</span>
                    </button>
                    <div class="text-center text-white-50 small mt-2" style="font-size: 0.7rem;">
                        Copies post text, downloads visual PNG, and opens LinkedIn automatically.
                    </div>
                </div>
            </div>

            <!-- Workspace Panel (56% Width) -->
            <div class="li-workspace p-4 h-100 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <label class="small text-white-50 fw-bold">Select Post Media Visual</label>
                    <div class="d-flex align-items-center gap-2">
                        <span class="small text-white-50" style="font-size: 0.75rem;">Preview Theme:</span>
                        <button id="li-toggle-theme-btn" class="btn btn-sm btn-outline-secondary p-1 px-2 text-white" style="font-size: 0.7rem; border-radius: 4px;">
                            <i class="bi bi-sun-fill"></i> Light
                        </button>
                    </div>
                </div>

                <!-- Tab Segment Control -->
                <div class="mb-4">
                    <div class="li-segment" id="li-media-segment">
                        <button class="li-segment-btn active" data-media="mockup">🎨 Share Card Mockup</button>
                        <button class="li-segment-btn" data-media="screenshot">🖥️ Live Demo Capture</button>
                        <button class="li-segment-btn" data-media="thumbnail" id="li-tab-thumb">🖼️ Project Thumbnail</button>
                    </div>
                </div>

                <!-- LinkedIn Feed Card Mockup Scroll Area -->
                <div class="flex-grow-1 d-flex align-items-center justify-content-center li-scroll py-2" style="overflow-y: auto;">
                    <div class="li-mock-card theme-dark p-3" id="li-feed-card">
                        <!-- Mock Header -->
                        <div class="li-mock-header d-flex gap-3 align-items-center mb-3">
                            <img id="li-mock-avatar" src="https://ui-avatars.com/api/?name=Developer&background=0A66C2&color=fff" alt="Avatar">
                            <div>
                                <div class="li-mock-name" id="li-mock-author">Developer Name</div>
                                <div class="li-mock-title" id="li-mock-role">Frontend Engineer</div>
                                <div class="li-mock-title text-muted" style="font-size: 0.65rem;">Just now • 🌐</div>
                            </div>
                        </div>

                        <!-- Mock Body text -->
                        <div class="li-mock-text mb-3 text-break" id="li-mock-body-preview" style="max-height: 95px; overflow-y: auto; font-size: 0.8rem; line-height: 1.4;">
                            Loading post text...
                        </div>

                        <!-- Mock Visual Frame -->
                        <div class="li-mock-media rounded mb-3">
                            <canvas id="li-canvas-preview" width="1200" height="630" style="display: none;"></canvas>
                            <img id="li-img-preview" src="" alt="Post Visual" style="display: none;">
                            
                            <!-- Internal Loader Spinner -->
                            <div class="li-media-loader d-flex flex-column align-items-center justify-content-center text-center p-4 position-absolute w-100 h-100 bg-dark bg-opacity-75" style="z-index: 5; display: none !important;">
                                <div class="li-spinner mb-3"></div>
                                <div class="small text-white-50" id="li-loader-text">Generating visual...</div>
                            </div>

                            <!-- Error fallback indicator -->
                            <div class="li-media-error d-flex flex-column align-items-center justify-content-center text-center p-4 position-absolute w-100 h-100 bg-dark bg-opacity-95 text-warning" style="z-index: 6; display: none;">
                                <i class="bi bi-exclamation-triangle-fill fs-3 mb-2"></i>
                                <div class="small fw-bold" id="li-error-title">No Custom Thumbnail</div>
                                <div class="small text-white-50" id="li-error-text">Falling back to dynamic card mockup...</div>
                            </div>
                        </div>

                        <!-- Mock Reactions/Stats Bar -->
                        <div class="d-flex justify-content-between align-items-center mb-2 px-1 text-muted" style="font-size: 0.72rem;">
                            <span>👍 42 likes</span>
                            <span>3 comments • 1 repost</span>
                        </div>

                        <!-- Mock Actions Buttons -->
                        <div class="li-mock-actions">
                            <div class="li-mock-actions-item"><i class="bi bi-hand-thumbs-up"></i> Like</div>
                            <div class="li-mock-actions-item"><i class="bi bi-chat-text"></i> Comment</div>
                            <div class="li-mock-actions-item"><i class="bi bi-repeat"></i> Repost</div>
                            <div class="li-mock-actions-item"><i class="bi bi-send"></i> Send</div>
                        </div>
                    </div>
                </div>

                <!-- Work Space Action Row -->
                <div class="d-flex gap-2 mt-3 pt-3 border-top border-secondary">
                    <button class="btn btn-outline-light li-action-pill px-4 flex-grow-1 justify-content-center" id="li-btn-download-img">
                        <i class="bi bi-download"></i> Save Image File (PNG)
                    </button>
                    <button class="btn btn-outline-info li-action-pill px-4 flex-grow-1 justify-content-center text-white" id="li-btn-copy-img">
                        <i class="bi bi-clipboard-data"></i> Copy Image to Clipboard
                    </button>
                    <button class="btn btn-secondary li-action-pill p-2 px-3 justify-content-center" id="li-btn-refetch-screenshot" title="Re-fetch Live Screenshot" style="display: none;">
                        <i class="bi bi-arrow-clockwise"></i>
                    </button>
                </div>
            </div>
        </div>
    `,
    init: function(winEl, project) {
        if (!project) return;

        // --- DOM Elements Binding ---
        const textInput = winEl.querySelector('#li-text-input');
        const charCount = winEl.querySelector('#li-char-count');
        const btnMagicShare = winEl.querySelector('#li-btn-magic-share');
        const tonesContainer = winEl.querySelector('#li-tones-container');
        const templateSelect = winEl.querySelector('#li-card-template-select');
        const templateContainer = winEl.querySelector('#li-template-select-container');
        const mediaSegment = winEl.querySelector('#li-media-segment');
        const toggleThemeBtn = winEl.querySelector('#li-toggle-theme-btn');
        const feedCard = winEl.querySelector('#li-feed-card');
        const tabThumbBtn = winEl.querySelector('#li-tab-thumb');

        // Right side assets
        const mockAuthor = winEl.querySelector('#li-mock-author');
        const mockRole = winEl.querySelector('#li-mock-role');
        const mockAvatar = winEl.querySelector('#li-mock-avatar');
        const mockBody = winEl.querySelector('#li-mock-body-preview');
        const canvas = winEl.querySelector('#li-canvas-preview');
        const imgPreview = winEl.querySelector('#li-img-preview');
        const loader = winEl.querySelector('.li-media-loader');
        const loaderText = winEl.querySelector('#li-loader-text');
        const errorArea = winEl.querySelector('.li-media-error');
        const errorTitle = winEl.querySelector('#li-error-title');
        const errorText = winEl.querySelector('#li-error-text');
        const btnDownloadImg = winEl.querySelector('#li-btn-download-img');
        const btnCopyImg = winEl.querySelector('#li-btn-copy-img');
        const btnRefetch = winEl.querySelector('#li-btn-refetch-screenshot');
        
        // Wizard Steps
        const step1 = winEl.querySelector('#li-step-1');
        const step2 = winEl.querySelector('#li-step-2');

        // --- State variables ---
        let currentTone = 'prof';
        let currentMediaMode = 'mockup';
        let currentTemplate = 'gradient';
        let isLightPreviewTheme = false;
        
        let screenshotImg = null;
        let screenshotLoaded = false;
        let screenshotLoading = false;
        let thumbnailImg = null;
        let thumbnailLoaded = false;
        let thumbnailLoading = false;

        // Auto-disable thumbnail tab if project has no thumbnail
        if (!project.thumbnail || project.thumbnail === '#' || project.thumbnail === '') {
            tabThumbBtn.style.opacity = '0.4';
            tabThumbBtn.title = "No thumbnail available for this project.";
        }

        // --- Bind profile details ---
        const authorName = window.portfolioData ? window.portfolioData.name : "Developer";
        const authorRole = window.portfolioData ? window.portfolioData.title : "Frontend Engineer";
        const authorAvatar = window.portfolioData ? window.portfolioData.avatar : "https://ui-avatars.com/api/?name=Developer";
        
        mockAuthor.textContent = authorName;
        mockRole.textContent = authorRole;
        if (authorAvatar) {
            mockAvatar.src = authorAvatar;
        }

        // --- Templates for Post Text copies ---
        const getPostTemplates = (p) => {
            const name = p.name || 'Untitled Project';
            const desc = p.description || 'No description provided.';
            const techList = p.tech || [];
            const githubUrl = p.github || 'https://github.com';
            const demoUrl = (p.demo && p.demo !== '#') ? p.demo : 'https://odeiran-blosson.dev';

            return {
                prof: `🚀 Excited to share my latest development project: ${name}! \n\n${desc}\n\n🛠️ Key technologies used:\n${techList.map(t => `• ${t}`).join('\n')}\n\nCheck out the source code and documentation on GitHub:\n🔗 ${githubUrl}\n\nExplore the live project demo:\n🔗 ${demoUrl}\n\nWould love to hear your feedback on the architecture and UI layout! 👇\n\n#webdevelopment #softwareengineering #javascript #react #frontend #programming`,
                
                launch: `🔥 PROJECT LAUNCH: ${name} is officially live! 🚀\n\nI'm thrilled to share this project with my network. ${desc}\n\nWhat I focused on during building:\n⚡ Core performance and responsive structure\n💻 Clean code separation\n🎨 Slick user experience and interface details\n\nTech Stack:\n${techList.map(t => `- ${t}`).join('\n')}\n\n👉 GitHub Repo: ${githubUrl}\n👉 Live Demonstration: ${demoUrl}\n\nLet's connect or discuss the build in the comments! 👇\n\n#launch #buildinpublic #webdev #frontenddeveloper #github #reactjs`,
                
                engaging: `What if you could build ${name} from scratch? 🛠️\n\nI recently set out to build this exact solution, focusing on solving key UI and performance challenges. \n\nHere is a quick summary of the project:\n${desc}\n\nPowered by a robust stack of: ${techList.join(' + ')}\n\nExplore details, read the codebase, or interact with the live build:\n📦 Code: ${githubUrl}\n🌐 Live Demo: ${demoUrl}\n\nLet me know your thoughts or suggestions! What would you have built differently? 💬\n\n#coding #webdev #portfolio #developer #challenge #learning`
            };
        };

        const postTemplates = getPostTemplates(project);

        const updatePostText = (toneId) => {
            const text = postTemplates[toneId];
            textInput.value = text;
            updatePreviewText();
        };

        const updatePreviewText = () => {
            const text = textInput.value;
            charCount.textContent = `${text.length} characters`;
            
            // Sync with preview card body HTML
            mockBody.innerHTML = window.utils.escapeHtml(text)
                .replace(/\n/g, '<br>')
                .replace(/(#[a-zA-Z0-9_]+)/g, '<span style="color: #0A66C2;">$1</span>')
                .replace(/(https?:\/\/[^\s]+)/g, '<span style="color: #0A66C2;">$1</span>');
        };

        textInput.addEventListener('input', updatePreviewText);

        // Switch tone selector
        tonesContainer.querySelectorAll('.li-tone-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                tonesContainer.querySelectorAll('.li-tone-pill').forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                currentTone = pill.getAttribute('data-tone');
                updatePostText(currentTone);
            });
        });

        // Initialize Post Text
        updatePostText(currentTone);

        // Card design template select change
        templateSelect.addEventListener('change', (e) => {
            currentTemplate = e.target.value;
            renderVisualPreview();
        });

        // Toggle Preview theme light/dark
        toggleThemeBtn.addEventListener('click', () => {
            isLightPreviewTheme = !isLightPreviewTheme;
            if (isLightPreviewTheme) {
                feedCard.classList.remove('theme-dark');
                feedCard.classList.add('theme-light');
                toggleThemeBtn.innerHTML = '<i class="bi bi-moon-fill"></i> Dark';
            } else {
                feedCard.classList.remove('theme-light');
                feedCard.classList.add('theme-dark');
                toggleThemeBtn.innerHTML = '<i class="bi bi-sun-fill"></i> Light';
            }
        });

        // Helper: wraps text on Canvas
        const wrapTextOnCanvas = (ctxEl, txt, xPos, yPos, maxW, lineH) => {
            const words = txt.split(' ');
            let line = '';
            let currY = yPos;
            for (let n = 0; n < words.length; n++) {
                let testLine = line + words[n] + ' ';
                let metrics = ctxEl.measureText(testLine);
                let testWidth = metrics.width;
                if (testWidth > maxW && n > 0) {
                    ctxEl.fillText(line, xPos, currY);
                    line = words[n] + ' ';
                    currY += lineH;
                } else {
                    line = testLine;
                }
            }
            ctxEl.fillText(line, xPos, currY);
            return currY;
        };

        // --- Render Visual Templates ---
        const drawMockupCard = () => {
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // 1. Draw base themes background
            if (currentTemplate === 'cyber') {
                // Cyber Neon Green Theme
                ctx.fillStyle = '#060709';
                ctx.fillRect(0, 0, 1200, 630);
                
                // Draw tech scan lines
                ctx.strokeStyle = 'rgba(0, 255, 100, 0.03)';
                ctx.lineWidth = 2;
                for (let y = 0; y < 630; y += 12) {
                    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1200, y); ctx.stroke();
                }
                
                // Cyber matrix glow circles
                const matrixGrad = ctx.createRadialGradient(900, 250, 40, 900, 250, 500);
                matrixGrad.addColorStop(0, 'rgba(0, 255, 128, 0.18)');
                matrixGrad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = matrixGrad;
                ctx.fillRect(0, 0, 1200, 630);
            } else if (currentTemplate === 'minimal') {
                // Minimalist Dark Charcoal
                ctx.fillStyle = '#141416';
                ctx.fillRect(0, 0, 1200, 630);
                
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.015)';
                ctx.lineWidth = 1;
                for (let x = 0; x < 1200; x += 100) {
                    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 630); ctx.stroke();
                }
            } else {
                // Default: Modern Tech Gradient
                ctx.fillStyle = '#090a10';
                ctx.fillRect(0, 0, 1200, 630);

                const gradRadial1 = ctx.createRadialGradient(250, 200, 20, 250, 200, 500);
                gradRadial1.addColorStop(0, 'rgba(10, 102, 194, 0.28)'); // LinkedIn Blue
                gradRadial1.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = gradRadial1;
                ctx.fillRect(0, 0, 1200, 630);

                const gradRadial2 = ctx.createRadialGradient(950, 400, 20, 950, 400, 500);
                gradRadial2.addColorStop(0, 'rgba(138, 43, 226, 0.28)'); // Purple
                gradRadial2.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = gradRadial2;
                ctx.fillRect(0, 0, 1200, 630);

                // Tech Grid lines
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
                ctx.lineWidth = 1;
                for (let x = 0; x < 1200; x += 50) {
                    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 630); ctx.stroke();
                }
                for (let y = 0; y < 630; y += 50) {
                    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1200, y); ctx.stroke();
                }
            }

            // 2. Draw Browser Device Card Container
            const bx = 110;
            const by = 75;
            const bw = 980;
            const bh = 480;
            const br = 12;

            // Box shadow styling
            ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
            ctx.shadowBlur = 35;
            ctx.shadowOffsetY = 15;

            // Frame color fills
            if (currentTemplate === 'cyber') {
                ctx.fillStyle = 'rgba(10, 16, 12, 0.9)';
            } else if (currentTemplate === 'minimal') {
                ctx.fillStyle = '#1e1e22';
            } else {
                ctx.fillStyle = 'rgba(17, 18, 24, 0.8)';
            }
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, br);
            ctx.fill();

            // Outline borders
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;
            if (currentTemplate === 'cyber') {
                ctx.strokeStyle = 'rgba(0, 255, 128, 0.3)';
                ctx.lineWidth = 2;
            } else if (currentTemplate === 'minimal') {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
                ctx.lineWidth = 1;
            } else {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
                ctx.lineWidth = 1.5;
            }
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, br);
            ctx.stroke();

            // 3. Browser Header Navigation row
            const hHeight = 44;
            if (currentTemplate === 'cyber') {
                ctx.fillStyle = 'rgba(0, 255, 128, 0.04)';
            } else {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
            }
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, hHeight, [br, br, 0, 0]);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(bx, by + hHeight);
            ctx.lineTo(bx + bw, by + hHeight);
            if (currentTemplate === 'cyber') {
                ctx.strokeStyle = 'rgba(0, 255, 128, 0.2)';
            } else if (currentTemplate === 'minimal') {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            } else {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
            }
            ctx.stroke();

            // Window dots (Red, Yellow, Green)
            const cy = by + hHeight / 2;
            if (currentTemplate === 'cyber') {
                // Cyber theme gets green system dots
                ctx.fillStyle = 'rgba(0, 255, 128, 0.6)';
                ctx.beginPath(); ctx.arc(bx + 24, cy, 5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(bx + 40, cy, 5, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(bx + 56, cy, 5, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillStyle = '#ff5f56';
                ctx.beginPath(); ctx.arc(bx + 24, cy, 5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ffbd2e';
                ctx.beginPath(); ctx.arc(bx + 40, cy, 5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#27c93f';
                ctx.beginPath(); ctx.arc(bx + 56, cy, 5, 0, Math.PI * 2); ctx.fill();
            }

            // Browser url mockup bar
            const abw = 520;
            const abh = 24;
            const abx = bx + bw / 2 - abw / 2;
            const aby = by + hHeight / 2 - abh / 2;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.beginPath();
            ctx.roundRect(abx, aby, abw, abh, 12);
            ctx.fill();
            ctx.beginPath();
            ctx.roundRect(abx, aby, abw, abh, 12);
            ctx.stroke();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            if (currentTemplate === 'cyber') ctx.fillStyle = 'rgba(0, 255, 128, 0.6)';
            ctx.font = '11px monospace';
            ctx.textAlign = 'center';
            const safeNameSlug = (project.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-');
            ctx.fillText(`https://odeiran-blosson.dev/projects/${safeNameSlug}`, bx + bw / 2, aby + 16);

            // 4. Render main layout contents
            const contentY = by + hHeight;
            const contentH = bh - hHeight;

            // Draw Category pill badge
            const cat = project.category || 'Web Application';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'left';
            const catW = ctx.measureText(cat.toUpperCase()).width;
            const badgeW = catW + 24;
            const badgeH = 26;
            const badgeX = bx + 48;
            const badgeY = contentY + 44;

            if (currentTemplate === 'cyber') {
                ctx.fillStyle = 'rgba(0, 255, 128, 0.08)';
                ctx.beginPath(); ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4); ctx.fill();
                ctx.strokeStyle = 'rgba(0, 255, 128, 0.5)';
                ctx.stroke();
                ctx.fillStyle = '#00ff80';
            } else if (currentTemplate === 'minimal') {
                ctx.fillStyle = 'rgba(255,255,255,0.04)';
                ctx.beginPath(); ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 6); ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.15)';
                ctx.stroke();
                ctx.fillStyle = '#ffffff';
            } else {
                ctx.fillStyle = 'rgba(10, 102, 194, 0.15)';
                ctx.beginPath(); ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 13); ctx.fill();
                ctx.strokeStyle = 'rgba(10, 102, 194, 0.5)';
                ctx.stroke();
                ctx.fillStyle = '#6ab3ff';
            }
            ctx.fillText(cat.toUpperCase(), badgeX + 12, badgeY + 17);

            // Draw main project title (Below category badge)
            ctx.fillStyle = '#ffffff';
            if (currentTemplate === 'cyber') {
                ctx.fillStyle = '#00ff80';
                ctx.font = 'bold 36px monospace';
            } else {
                ctx.font = 'bold 36px sans-serif';
            }
            ctx.fillText(project.name || 'Untitled Project', bx + 48, contentY + 110);

            // Draw Description block
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            if (currentTemplate === 'cyber') {
                ctx.fillStyle = 'rgba(0, 255, 100, 0.85)';
                ctx.font = '15px monospace';
            } else {
                ctx.font = '16px sans-serif';
            }
            const descMaxWidth = 440;
            const descX = bx + 48;
            const descY = contentY + 160;
            const rawDesc = project.description || 'A highly interactive responsive portfolio project showcasing engineering practices and modern frameworks.';
            wrapTextOnCanvas(ctx, rawDesc, descX, descY, descMaxWidth, 24);

            // Draw Tech Tags
            const techY = contentY + 345;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            if (currentTemplate === 'cyber') ctx.fillStyle = 'rgba(0, 255, 128, 0.5)';
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText('POWERED BY', bx + 48, techY - 12);

            let currentTechX = bx + 48;
            const techs = project.tech || [];
            ctx.font = '13px monospace';
            techs.slice(0, 5).forEach(tech => {
                const tW = ctx.measureText(tech).width;
                const pillW = tW + 18;
                const pillH = 26;

                if (currentTemplate === 'cyber') {
                    ctx.fillStyle = 'rgba(0, 255, 128, 0.05)';
                    ctx.beginPath(); ctx.roundRect(currentTechX, techY, pillW, pillH, 4); ctx.fill();
                    ctx.strokeStyle = 'rgba(0, 255, 128, 0.2)';
                    ctx.stroke();
                    ctx.fillStyle = '#00ff80';
                } else {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
                    ctx.beginPath(); ctx.roundRect(currentTechX, techY, pillW, pillH, 6); ctx.fill();
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
                    ctx.stroke();
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                }
                ctx.fillText(tech, currentTechX + 9, techY + 17);

                currentTechX += pillW + 8;
            });

            // 5. Draw Right Column: Template-Specific Visual Graphic
            const rx = bx + 530;
            const ry = contentY + 40;
            const rw = 400;
            const rh = 340;

            if (currentTemplate === 'cyber') {
                // Cyber Terminal mockup
                ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
                ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 6); ctx.fill();
                ctx.strokeStyle = 'rgba(0, 255, 128, 0.15)';
                ctx.stroke();
                
                // Terminal Header
                ctx.fillStyle = 'rgba(0, 255, 128, 0.08)';
                ctx.beginPath(); ctx.roundRect(rx, ry, rw, 32, [6, 6, 0, 0]); ctx.fill();
                ctx.fillStyle = 'rgba(0, 255, 128, 0.6)';
                ctx.font = '11px monospace';
                ctx.fillText('bash - terminal preview', rx + 16, ry + 20);
                
                // Code output lines
                ctx.fillStyle = '#00ff80';
                ctx.font = '12px monospace';
                ctx.fillText(`$ npm run compile --prod`, rx + 16, ry + 60);
                ctx.fillStyle = 'rgba(0, 255, 128, 0.5)';
                ctx.fillText(`> compiling files in bundle...`, rx + 16, ry + 84);
                ctx.fillText(`> loading components... done`, rx + 16, ry + 104);
                ctx.fillText(`> assets optimizing [40% savings]`, rx + 16, ry + 124);
                ctx.fillStyle = '#ffbd2e';
                ctx.fillText(`✓ compiled successfully [1.2s]`, rx + 16, ry + 154);
                
                // Terminal prompt cursor
                ctx.fillStyle = '#00ff80';
                ctx.fillText(`$ run ${safeNameSlug}_`, rx + 16, ry + 200);
                ctx.fillRect(rx + 16 + ctx.measureText(`$ run ${safeNameSlug}_`).width + 2, ry + 188, 8, 14);

            } else if (currentTemplate === 'minimal') {
                // Minimalist structural shapes & tags list
                ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
                ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 8); ctx.fill();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
                ctx.stroke();
                
                // Visual block lines representing code skeleton
                ctx.fillStyle = 'rgba(255,255,255,0.03)';
                for (let i = 0; i < 6; i++) {
                    ctx.fillRect(rx + 24, ry + 24 + (i * 48), rw - 48, 32);
                    ctx.fillStyle = 'rgba(10, 102, 194, 0.4)';
                    ctx.fillRect(rx + 36, ry + 36 + (i * 48), 8, 8);
                    ctx.fillStyle = 'rgba(255,255,255,0.2)';
                    ctx.fillRect(rx + 56, ry + 36 + (i * 48), 120 + (Math.random() * 80), 8);
                    ctx.fillStyle = 'rgba(255,255,255,0.03)';
                }
            } else {
                // Default: Tech Gradient Line Chart Widget
                ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
                ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 8); ctx.fill();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.stroke();

                ctx.fillStyle = '#0A66C2';
                ctx.beginPath(); ctx.roundRect(rx + 24, ry + 24, 76, 24, 4); ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 11px sans-serif';
                ctx.fillText('ANALYTICS', rx + 32, ry + 40);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(rx + 24, ry + 120); ctx.lineTo(rx + rw - 24, ry + 120);
                ctx.moveTo(rx + 24, ry + 200); ctx.lineTo(rx + rw - 24, ry + 200);
                ctx.moveTo(rx + 24, ry + 280); ctx.lineTo(rx + rw - 24, ry + 280);
                ctx.stroke();

                // Curved blue line chart
                ctx.strokeStyle = 'rgba(106, 179, 255, 0.9)';
                ctx.lineWidth = 3.5;
                ctx.shadowColor = 'rgba(106, 179, 255, 0.4)';
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.moveTo(rx + 40, ry + 220);
                ctx.bezierCurveTo(rx + 100, ry + 100, rx + 170, ry + 260, rx + 240, ry + 130);
                ctx.lineTo(rx + 310, ry + 95);
                ctx.lineTo(rx + rw - 40, ry + 240);
                ctx.stroke();
                ctx.shadowColor = 'transparent';
                ctx.shadowBlur = 0;

                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(rx + 240, ry + 130, 5, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#6ab3ff';
                ctx.beginPath(); ctx.arc(rx + 310, ry + 95, 5, 0, Math.PI * 2); ctx.fill();

                // Small card metrics
                ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
                ctx.beginPath(); ctx.roundRect(rx + rw - 130, ry + 24, 106, 60, 6); ctx.fill();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.stroke();

                ctx.fillStyle = '#28a745';
                ctx.font = 'bold 15px sans-serif';
                ctx.fillText('+42.8%', rx + rw - 118, ry + 48);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
                ctx.font = '9px sans-serif';
                ctx.fillText('OPTIMIZED LOAD', rx + rw - 118, ry + 68);
            }

            // Ambient Watermark (Bottom right)
            ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
            if (currentTemplate === 'cyber') ctx.fillStyle = 'rgba(0, 255, 128, 0.2)';
            ctx.font = 'italic bold 13px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText('🚀 DEV_PORTFOLIO_OS', bx + bw - 24, by + bh - 20);
        };

        const drawCanvasWithImage = (imgObj) => {
            const ctx = canvas.getContext('2d');
            if (!ctx || !imgObj) return;

            // Clear
            ctx.fillStyle = '#090a10';
            ctx.fillRect(0, 0, 1200, 630);

            // Subtle gradients
            const gradRadial1 = ctx.createRadialGradient(250, 200, 20, 250, 200, 500);
            gradRadial1.addColorStop(0, 'rgba(10, 102, 194, 0.22)');
            gradRadial1.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = gradRadial1;
            ctx.fillRect(0, 0, 1200, 630);

            const gradRadial2 = ctx.createRadialGradient(950, 400, 20, 950, 400, 500);
            gradRadial2.addColorStop(0, 'rgba(138, 43, 226, 0.22)');
            gradRadial2.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = gradRadial2;
            ctx.fillRect(0, 0, 1200, 630);

            // Draw Browser Frame
            const bx = 90;
            const by = 55;
            const bw = 1020;
            const bh = 520;
            const br = 12;

            ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
            ctx.shadowBlur = 40;
            ctx.shadowOffsetY = 15;
            ctx.fillStyle = 'rgba(20, 20, 24, 0.95)';
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, br);
            ctx.fill();

            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, bh, br);
            ctx.stroke();

            // Title Bar
            const hHeight = 44;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
            ctx.beginPath();
            ctx.roundRect(bx, by, bw, hHeight, [br, br, 0, 0]);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(bx, by + hHeight);
            ctx.lineTo(bx + bw, by + hHeight);
            ctx.stroke();

            // Window dots
            const cy = by + hHeight / 2;
            ctx.fillStyle = '#ff5f56';
            ctx.beginPath(); ctx.arc(bx + 24, cy, 5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffbd2e';
            ctx.beginPath(); ctx.arc(bx + 40, cy, 5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#27c93f';
            ctx.beginPath(); ctx.arc(bx + 56, cy, 5, 0, Math.PI * 2); ctx.fill();

            // Address bar URL
            const abw = 560;
            const abh = 24;
            const abx = bx + bw / 2 - abw / 2;
            const aby = by + hHeight / 2 - abh / 2;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
            ctx.beginPath();
            ctx.roundRect(abx, aby, abw, abh, 12);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
            ctx.beginPath();
            ctx.roundRect(abx, aby, abw, abh, 12);
            ctx.stroke();

            ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
            ctx.font = '11px sans-serif';
            ctx.textAlign = 'center';
            const demoUrl = (project.demo && project.demo !== '#') ? project.demo : 'https://odeiran-blosson.dev';
            ctx.fillText(demoUrl, bx + bw / 2, aby + 16);

            // Draw image inside browser container (fitted/centered)
            const imgX = bx + 1.5;
            const imgY = by + hHeight + 1.5;
            const imgW = bw - 3;
            const imgH = bh - hHeight - 3;

            // Draw image inside browser frame
            ctx.drawImage(imgObj, imgX, imgY, imgW, imgH);

            // Watermark logo (bottom right)
            ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
            ctx.beginPath();
            ctx.roundRect(bx + bw - 190, by + bh - 38, 178, 28, 6);
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(currentMediaMode === 'screenshot' ? '🖥️ Live Demo Preview' : '🖼️ Project Thumbnail', bx + bw - 100, by + bh - 20);
        };

        const renderVisualPreview = () => {
            // Hide error and show loader if necessary
            errorArea.style.display = 'none';

            if (currentMediaMode === 'mockup') {
                templateContainer.style.display = 'block';
                canvas.style.display = 'block';
                imgPreview.style.display = 'none';
                drawMockupCard();
                updateStaticImgSrc();
            } else if (currentMediaMode === 'screenshot') {
                templateContainer.style.display = 'none';
                if (screenshotLoaded && screenshotImg) {
                    canvas.style.display = 'block';
                    imgPreview.style.display = 'none';
                    drawCanvasWithImage(screenshotImg);
                    updateStaticImgSrc();
                } else if (screenshotLoading) {
                    showLoader("Taking real screenshot of live demo via API...");
                } else {
                    fetchScreenshot();
                }
            } else if (currentMediaMode === 'thumbnail') {
                templateContainer.style.display = 'none';
                if (thumbnailLoaded && thumbnailImg) {
                    canvas.style.display = 'block';
                    imgPreview.style.display = 'none';
                    drawCanvasWithImage(thumbnailImg);
                    updateStaticImgSrc();
                } else if (thumbnailLoading) {
                    showLoader("Loading project thumbnail...");
                } else {
                    loadThumbnail();
                }
            }
        };

        // Convert canvas image data to imgPreview so users can easily save it or drag/paste it
        const updateStaticImgSrc = () => {
            try {
                imgPreview.src = canvas.toDataURL('image/png');
                canvas.style.display = 'none';
                imgPreview.style.display = 'block';
            } catch(e) {
                console.error("Canvas export blocked:", e);
            }
            hideLoader();
        };

        const showLoader = (text) => {
            loaderText.textContent = text;
            loader.style.setProperty('display', 'flex', 'important');
        };

        const hideLoader = () => {
            loader.style.setProperty('display', 'none', 'important');
        };

        const showLoadingErrorFallback = (title, text) => {
            hideLoader();
            
            // Switch tabs segment back to mockup automatically
            if (window.showToast) {
                window.showToast({ 
                    icon: '⚠️', 
                    title: 'Asset Loading Failed', 
                    message: `${title}: ${text}. Automatically falling back to Share Card Mockup.` 
                });
            }
            
            // Flash a quick notice on the visual container
            errorTitle.textContent = title;
            errorText.textContent = `${text}. Selecting dynamic card instead...`;
            errorArea.style.display = 'flex';
            
            setTimeout(() => {
                errorArea.style.display = 'none';
                switchMediaTab('mockup');
            }, 2500);
        };

        // Fetch Live Demo Screenshot via Microlink API
        const fetchScreenshot = () => {
            const demoUrl = project.demo;
            if (!demoUrl || demoUrl === '#') {
                showLoadingErrorFallback("No Demo Link Available", "This project does not have an active live demonstration URL.");
                return;
            }

            screenshotLoading = true;
            showLoader("Connecting to Microlink API...");

            const img = new Image();
            img.crossOrigin = 'anonymous';
            const screenshotApiUrl = `https://api.microlink.io?url=${encodeURIComponent(demoUrl)}&screenshot=true&embed=screenshot.url`;
            
            img.src = screenshotApiUrl;

            img.onload = () => {
                screenshotImg = img;
                screenshotLoaded = true;
                screenshotLoading = false;
                hideLoader();
                renderVisualPreview();
            };

            img.onerror = () => {
                screenshotLoading = false;
                showLoadingErrorFallback("Capture Failed", "Failed to capture the live demo webpage screenshot.");
            };
        };

        // Load project thumbnail
        const loadThumbnail = () => {
            const thumbUrl = project.thumbnail;
            if (!thumbUrl || thumbUrl === '#' || thumbUrl === '') {
                showLoadingErrorFallback("No Thumbnail Image", "This project does not have a thumbnail configuration.");
                return;
            }

            thumbnailLoading = true;
            showLoader("Loading project thumbnail...");
            
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = thumbUrl;

            img.onload = () => {
                thumbnailImg = img;
                thumbnailLoaded = true;
                thumbnailLoading = false;
                hideLoader();
                renderVisualPreview();
            };

            img.onerror = () => {
                thumbnailLoading = false;
                showLoadingErrorFallback("Load Failed", "Could not fetch the project thumbnail.");
            };
        };

        // Swapping media segments
        const switchMediaTab = (mode) => {
            currentMediaMode = mode;
            mediaSegment.querySelectorAll('.li-segment-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-media') === mode) {
                    btn.classList.add('active');
                }
            });
            if (mode === 'screenshot') {
                btnRefetch.style.display = 'block';
            } else {
                btnRefetch.style.display = 'none';
            }
            renderVisualPreview();
        };

        mediaSegment.querySelectorAll('.li-segment-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                switchMediaTab(btn.getAttribute('data-media'));
            });
        });

        // Re-fetch screenshot
        btnRefetch.addEventListener('click', () => {
            screenshotLoaded = false;
            fetchScreenshot();
        });

        // Initialize visual load
        renderVisualPreview();

        // Save Image PNG helper
        const triggerImageDownload = () => {
            // Draw visual to canvas to ensure we export high-res canvas
            if (currentMediaMode === 'mockup') {
                drawMockupCard();
            } else if (currentMediaMode === 'screenshot' && screenshotImg) {
                drawCanvasWithImage(screenshotImg);
            } else if (currentMediaMode === 'thumbnail' && thumbnailImg) {
                drawCanvasWithImage(thumbnailImg);
            }

            const link = document.createElement('a');
            const safeNameSlug = (project.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-');
            link.download = `${safeNameSlug}-linkedin.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        };

        btnDownloadImg.addEventListener('click', () => {
            triggerImageDownload();
            if (window.showToast) {
                window.showToast({ icon: '💾', title: 'Image Saved', message: 'Share graphic downloaded successfully!' });
            }
        });

        // Copy Visual image to clipboard
        const triggerImageClipboardCopy = () => {
            if (currentMediaMode === 'mockup') {
                drawMockupCard();
            } else if (currentMediaMode === 'screenshot' && screenshotImg) {
                drawCanvasWithImage(screenshotImg);
            } else if (currentMediaMode === 'thumbnail' && thumbnailImg) {
                drawCanvasWithImage(thumbnailImg);
            }

            return new Promise((resolve, reject) => {
                canvas.toBlob(blob => {
                    if (!blob) {
                        reject(new Error("Could not construct PNG Blob from Canvas."));
                        return;
                    }
                    try {
                        navigator.clipboard.write([
                            new ClipboardItem({ [blob.type]: blob })
                        ]).then(() => {
                            resolve(true);
                        }).catch(err => {
                            reject(err);
                        });
                    } catch(e) {
                        reject(e);
                    }
                }, 'image/png');
            });
        };

        btnCopyImg.addEventListener('click', () => {
            triggerImageClipboardCopy()
                .then(() => {
                    if (window.showToast) {
                        window.showToast({ icon: '📋', title: 'Image Copied', message: 'Visual graphic copied to clipboard! You can paste it on LinkedIn.' });
                    }
                })
                .catch(err => {
                    console.error("Clipboard copy failed:", err);
                    if (window.showToast) {
                        window.showToast({ icon: '⚠️', title: 'Copy Failed', message: 'Clipboard API not supported. Try downloading the PNG.' });
                    }
                });
        });

        // --- One-Click Magic Posting Flow ---
        btnMagicShare.addEventListener('click', () => {
            // Activate Step 2 wizard state
            step1.classList.remove('active');
            step2.classList.add('active');

            // 1. Copy the post copy text
            navigator.clipboard.writeText(textInput.value)
                .then(() => {
                    // 2. Trigger automatic visual download
                    triggerImageDownload();

                    // 3. Open LinkedIn
                    window.open('https://www.linkedin.com/feed/?shareActive=true', '_blank');

                    // 4. Notify user with custom details toast
                    if (window.showToast) {
                        window.showToast({
                            icon: '🚀',
                            title: 'LinkedIn Post Prepared!',
                            message: 'Text copied to clipboard & image downloaded! Focus LinkedIn, paste (Ctrl+V), and upload the PNG.',
                            duration: 7000
                        });
                    }
                })
                .catch(err => {
                    console.error("Magic posting process interrupted:", err);
                    // fallback to just copy text and open
                    window.open('https://www.linkedin.com/feed/?shareActive=true', '_blank');
                    if (window.showToast) {
                        window.showToast({ icon: '⚠️', title: 'One-Click Post', message: 'Failed to access clipboard. Direct share opened instead.' });
                    }
                });

            // reset step display back after 3 seconds
            setTimeout(() => {
                step2.classList.remove('active');
                step1.classList.add('active');
            }, 4000);
        });
    }
};

window.openLinkedInShareApp = function(project) {
    if (!window.wm) return;
    window.wm.openWindow({
        id: 'linkedinShare',
        title: 'LinkedIn Post Assistant',
        icon: '<i class="bi bi-linkedin" style="color: #0A66C2;"></i>',
        contentHTML: window.apps.linkedinShare.html,
        width: 980,
        height: 680,
        init: (winEl) => window.apps.linkedinShare.init(winEl, project)
    });
};
