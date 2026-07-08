const portfolioData = {
    name: "Odeiran Blosson T.",
    title: "Frontend Engineer",
    bio: "Results-driven Frontend Engineer with 4+ years of professional experience building responsive, accessible, and high-performance web applications. Specialized in React, TypeScript, Next.js, and modern CSS frameworks. Proven track record of improving performance metrics, optimizing asset delivery, and developing reusable component libraries that scale.",
    avatar: "https://ui-avatars.com/api/?name=Odeiran+Blosson+T.&background=0078D4&color=fff&size=150",
    skills: [
        { category: "Frontend", items: [ { name: "React / Next.js", level: 90 }, { name: "TypeScript", level: 85 }, { name: "JavaScript (ES6+)", level: 90 }, { name: "HTML5 / CSS3 / Sass", level: 95 }, { name: "Tailwind CSS", level: 90 } ] },
        { category: "Tools & Methods", items: [ { name: "Git & Version Control", level: 92 }, { name: "REST APIs & GraphQL", level: 85 }, { name: "Jest & React Testing Library", level: 80 }, { name: "Vite / Webpack", level: 80 } ] }
    ],
    experience: [
        { company: "Tech Solutions Inc.", role: "Senior Frontend Engineer", period: "2023 - Present", description: "Lead developer for core SaaS user management dashboard, boosting application performance by 40% and increasing user satisfaction. Spearheaded transition from legacy codebase to modern React and TypeScript architecture. Mentored junior engineers on frontend best practices and ensured strict compliance with WCAG accessibility guidelines.", techUsed: ["React", "TypeScript", "Tailwind CSS", "Jest"] },
        { company: "Creative Agency", role: "Web Developer", period: "2020 - 2023", description: "Built custom interactive marketing web platforms and dashboards for mid-market clients, focusing on fluid CSS transitions, GSAP animations, and device responsiveness. Optimized delivery bundles, resulting in a 25% reduction in asset load times across standard mobile browsers.", techUsed: ["JavaScript", "CSS3", "GSAP", "Sass", "Git"] }
    ],
    education: [
        { school: "Ladoke Akintola University of Technology (LAUTECH)", degree: "B.Tech in Computer Science & Engineering", year: "Present", honors: "Undergraduate Study" },
        { school: "SQI College of ICT", degree: "Advanced Diploma in Software Engineering", year: "Present", honors: "Specialization in Application Development" }
    ],
    projects: [
        { id: "proj-1", name: "E-Commerce Dashboard", description: "A comprehensive admin dashboard frontend for managing online stores, featuring live sales charts, sales forecasting widgets, and real-time inventory management tables.", tech: ["React", "TypeScript", "Tailwind CSS", "Chart.js"], thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80", github: "https://github.com/flourishfaith26", demo: "#", category: "Web" },
        { id: "proj-2", name: "Weather Hub", description: "A minimal, highly accurate weather forecast application featuring location detection, radar charts, and interactive widgets.", tech: ["JavaScript", "API", "CSS", "Tailwind CSS"], thumbnail: "https://images.unsplash.com/photo-1561484930-998b6a7b22e8?auto=format&fit=crop&w=400&q=80", github: "https://github.com/flourishfaith26", demo: "#", category: "Mobile" },
        { id: "proj-3", name: "OS Shell Portfolio", description: "An interactive, fully functional Windows 11-themed web portfolio featuring multiple window management, dragging/snapping mechanisms, custom notepad editing, and personalization menus.", tech: ["HTML5", "CSS3", "Vanilla JS", "Mica Styles"], thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80", github: "https://github.com/flourishfaith26", demo: "#", category: "Open Source" }
    ],
    gallery: [
        { 
            src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80", 
            caption: "Workspace Setup", 
            date: "May 2026", 
            category: "Workspaces", 
            description: "A clean, dual-monitor desktop environment featuring ergonomic lighting, high-contrast editor themes, and essential developer hardware configured for maximum productivity.",
            tags: ["Workspace", "Hardware", "Productivity", "Setup"]
        },
        { 
            src: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80", 
            caption: "Code Structure", 
            date: "June 2026", 
            category: "Source Code", 
            description: "Modular React and TypeScript application directory structure illustrating clean separation of concerns, custom hooks, reusable components, and robust types.",
            tags: ["React", "TypeScript", "Clean Code", "Architecture"]
        },
        { 
            src: "https://images.unsplash.com/photo-1522199755839-a2bacb67c546?auto=format&fit=crop&w=800&q=80", 
            caption: "Brainstorming Session", 
            date: "July 2026", 
            category: "Collaboration", 
            description: "UI/UX mapping session illustrating user flows, state diagrams, and low-fidelity structural sketches designed to clarify complex customer onboarding journeys.",
            tags: ["UI/UX", "Wireframe", "Planning", "Product Design"]
        }
    ],
    blog: [
        { title: "Why Vanilla JS Still Matters in 2026", date: "May 10, 2026", content: "# Why Vanilla JS Still Matters\n\nFrameworks come and go, but the core language remains. Understanding the DOM, native events, and modern Javascript APIs (like fetch, modules, and custom elements) is crucial for any developer.\n\n### Performance\nWithout the overhead of a framework, your code can run incredibly fast.\n\n### Stability\nYour code won't break when a library updates to a new major version." },
        { title: "Building a Window Manager from Scratch", date: "April 22, 2026", content: "# Building a Window Manager\n\nCreating a custom window manager for a web application involves careful handling of *mousedown*, *mousemove*, and *mouseup* events to simulate dragging and resizing. Snap features require calculating the window's position relative to the viewport boundaries." }
    ],
    contact: {
        email: "odeiran.blosson@example.com",
        github: "https://github.com/flourishfaith26",
        linkedin: "https://linkedin.com/in/odeiran-blosson",
        twitter: "https://twitter.com/odeiran_blosson"
    }
};

window.portfolioData = portfolioData;

// Profile persistence: load saved profile from localStorage and expose save API
(function() {
    const STORAGE_KEY = 'portfolio_profile';

    function loadProfile() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                window.portfolioData = portfolioData;
                return portfolioData;
            }
            const saved = JSON.parse(raw);
            // Shallow merge top-level, but merge contact specifically
            const merged = { ...portfolioData, ...saved };
            merged.contact = { ...portfolioData.contact, ...(saved.contact || {}) };
            // For arrays/objects like skills, experience, projects, prefer saved if provided
            ['skills','experience','education','projects','gallery','blog'].forEach(k => {
                if (saved[k]) merged[k] = saved[k];
            });
            window.portfolioData = merged;
            return merged;
        } catch (e) {
            console.error('[Profile] Failed to load saved profile', e);
            window.portfolioData = portfolioData;
            return portfolioData;
        }
    }

    function saveProfile(data) {
        try {
            // store all overrides including blog so notes survive page reloads
            const toSave = {
                name: data.name,
                title: data.title,
                bio: data.bio,
                avatar: data.avatar,
                contact: data.contact,
                skills: data.skills,
                experience: data.experience,
                education: data.education,
                projects: data.projects,
                gallery: data.gallery,
                blog: data.blog
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
            window.portfolioData = { ...window.portfolioData, ...data };
            return true;
        } catch (e) {
            console.error('[Profile] Failed to save profile', e);
            return false;
        }
    }

    window.portfolioStorage = { loadProfile, saveProfile };

    // Auto-load saved profile on script load
    loadProfile();
})();
